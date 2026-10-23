# 创建 OSS Bucket、设为公共读、开启静态网站托管，然后调用上传脚本。
# 需要先在本机完成 ossutil config（凭据只保存在本机）。
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File deploy/oss-cdn/provision-oss.ps1 -Bucket sansheng-site
#   powershell ... -Bucket sansheng-site -DryRun
#   powershell ... -Bucket sansheng-site -SkipCreate     # Bucket 已存在时
param(
  [Parameter(Mandatory = $true)][string]$Bucket,
  [string]$DistDir = "dist",
  [string]$Ossutil = "ossutil",
  [switch]$SkipCreate,
  [switch]$Delete,
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$here = $PSScriptRoot
$repoRoot = Split-Path -Parent (Split-Path -Parent $here)
$distPath = Join-Path $repoRoot $DistDir
$websiteXml = Join-Path $here "website.xml"

if (-not (Test-Path $distPath)) { throw "找不到 $DistDir，请先运行 npm run build" }
if (-not (Test-Path $websiteXml)) { throw "找不到 website.xml" }

$ossutilCmd = Get-Command $Ossutil -ErrorAction SilentlyContinue
if (-not $ossutilCmd) {
  $candidate = Join-Path $env:LOCALAPPDATA "ossutil\ossutil-v1.7.19-windows-amd64\ossutil.exe"
  if (Test-Path $candidate) { $Ossutil = $candidate; $ossutilCmd = Get-Item $candidate }
}
if (-not $ossutilCmd) { throw "找不到 ossutil，请先安装并完成 ossutil config" }

function Invoke-Ossutil {
  param([string[]]$Arguments)
  Write-Host "$Ossutil $($Arguments -join ' ')"
  if ($DryRun) { return 0 }
  & $Ossutil @Arguments
  return $LASTEXITCODE
}

Write-Host "Bucket: oss://$Bucket"
Write-Host "Dist:   $distPath"
if ($DryRun) { Write-Host "(DryRun: 只打印，不执行)" }
Write-Host ""

if (-not $SkipCreate) {
  Write-Host "[1/4] 检查 Bucket"
  $code = Invoke-Ossutil @("stat", "oss://$Bucket")
  if ($code -ne 0) {
    Write-Host "Bucket 不存在，开始创建（公共读）"
    $code = Invoke-Ossutil @("mb", "oss://$Bucket", "--acl", "public-read")
    if ($code -ne 0) { throw "创建 Bucket 失败，请检查地域/权限/名称是否被占用" }
  } else {
    Write-Host "Bucket 已存在，跳过创建"
  }
} else {
  Write-Host "[1/4] 跳过创建（-SkipCreate）"
}

Write-Host ""
Write-Host "[2/4] 设置 Bucket 公共读"
$code = Invoke-Ossutil @("set-acl", "oss://$Bucket", "public-read", "-b")
if ($code -ne 0) { Write-Warning "设置 ACL 失败，请手动检查" }

Write-Host ""
Write-Host "[3/4] 开启静态网站托管（首页 index.html）"
$code = Invoke-Ossutil @("website", "--method", "put", "oss://$Bucket", $websiteXml)
if ($code -ne 0) { Write-Warning "静态网站托管设置失败，请手动检查" }

Write-Host ""
Write-Host "[4/4] 上传 dist 并修正 MIME"
$uploadArgs = @("-Bucket", $Bucket, "-DistDir", $DistDir, "-Ossutil", $Ossutil)
if ($Delete) { $uploadArgs += "-Delete" }
if ($DryRun) { $uploadArgs += "-DryRun" }
& (Join-Path $here "upload-to-oss.ps1") @uploadArgs

Write-Host ""
Write-Host "完成。下一步："
Write-Host "  1) 在控制台创建测试 CDN 域名（源站选 OSS: $Bucket）"
Write-Host "  2) node deploy/oss-cdn/verify-site.mjs https://test.sansheng.art"
Write-Host "  3) node deploy/oss-cdn/verify-browser.mjs https://test.sansheng.art"
