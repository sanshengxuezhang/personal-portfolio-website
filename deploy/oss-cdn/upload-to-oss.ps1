# 上传 dist/ 到 OSS，并修正关键 Content-Type。
#
# 前置：
#   1. 安装 ossutil（阿里云官方）：https://help.aliyun.com/zh/oss/developer-reference/ossutil
#   2. 在本机执行一次 ossutil config（AccessKey 保存在本机，不要发到聊天或提交 Git）
#   3. 已运行 npm run build
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File deploy/oss-cdn/upload-to-oss.ps1 -Bucket sansheng-site
#   powershell ... -Bucket sansheng-site -DryRun
#   powershell ... -Bucket sansheng-site -Delete
param(
  [Parameter(Mandatory = $true)][string]$Bucket,
  [string]$DistDir = "dist",
  [string]$Ossutil = "ossutil",
  [switch]$Delete,
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$distPath = Join-Path $repoRoot $DistDir

if (-not (Test-Path $distPath)) {
  throw "找不到 $DistDir，请先运行 npm run build"
}

$ossutilCmd = Get-Command $Ossutil -ErrorAction SilentlyContinue
if (-not $ossutilCmd) {
  # 本机默认安装位置（由部署脚本安装的 ossutil v1）
  $candidate = Join-Path $env:LOCALAPPDATA "ossutil\ossutil-v1.7.19-windows-amd64\ossutil.exe"
  if (Test-Path $candidate) { $Ossutil = $candidate; $ossutilCmd = Get-Item $candidate }
}
if (-not $ossutilCmd) {
  throw "找不到 ossutil。请先安装并完成 ossutil config（凭据只保存在本机）"
}

$local = $distPath.TrimEnd([char]92)
$remote = "oss://$Bucket/"

Write-Host "源目录: $local"
Write-Host "目标:   $remote"
if ($DryRun) { Write-Host "(DryRun: 只打印，不执行)" }
Write-Host ""

$syncArgs = @("sync", $local, $remote, "--update")
if ($Delete) { $syncArgs += "--delete" }

Write-Host "[1/3] 同步文件"
Write-Host "$Ossutil $($syncArgs -join ' ')"
if (-not $DryRun) {
  & $Ossutil @syncArgs
  if ($LASTEXITCODE -ne 0) { throw "ossutil sync 失败" }
  # sync 默认只比较大小；index.html 每次构建长度相同但内容会变，强制覆盖一次。
  $htmlEntries = Get-ChildItem -LiteralPath $distPath -Filter *.html -File
  foreach ($htmlEntry in $htmlEntries) {
    $index = $htmlEntry.FullName
    & $Ossutil cp $index "oss://$Bucket/$($htmlEntry.Name)" -f --meta "Cache-Control:no-cache, no-store, must-revalidate"
    if ($LASTEXITCODE -ne 0) { throw "index.html 覆盖失败" }
  }
}

# OSS 通常能按扩展名推断常见类型；以下类型必须显式确认。
$metaMap = @{
  ".svg"        = "image/svg+xml" # image/svg 会导致 iOS/WebKit 中的图标无法解码
  ".wasm"       = "application/wasm"
  ".glb"        = "model/gltf-binary"
  ".splinecode" = "application/octet-stream"
  ".woff2"      = "font/woff2"   # OSS 不会按扩展名推断字体类型，缺省会变成 octet-stream
  ".woff"       = "font/woff"
}

Write-Host ""
Write-Host "[2/3] 修正关键 Content-Type"
$targets = Get-ChildItem -Path $distPath -Recurse -File |
  Where-Object { $metaMap.ContainsKey($_.Extension.ToLower()) }

foreach ($file in $targets) {
  $rel = $file.FullName.Substring($distPath.Length).TrimStart([char]92) -replace '\\', '/'
  $key = "oss://$Bucket/$rel"
  $mime = $metaMap[$file.Extension.ToLower()]
  Write-Host "$Ossutil set-meta $key Content-Type:$mime --update"
  if (-not $DryRun) {
    & $Ossutil set-meta $key "Content-Type:$mime" --update
    if ($LASTEXITCODE -ne 0) {
      Write-Warning "设置失败，请手动检查: $key"
    }
  }
}

Write-Host ""
Write-Host "[3/3] 核对体积"
if (-not $DryRun) {
  & $Ossutil du $remote
  Write-Host ""
  Write-Host "与本机清单对比：node deploy/oss-cdn/make-manifest.mjs 会输出总字节数。"
}

Write-Host ""
Write-Host "完成。下一步：node deploy/oss-cdn/verify-site.mjs https://test.sansheng.art"
