param(
    [Parameter(Mandatory=$true)][string]$WebConfigBase64,
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{40}$')][string]$Commit
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$base = 'C:/sites/sansheng'
$commit = $Commit
$version = $commit.Substring(0, 7)
$archive = "$base/incoming/source-$commit.zip"
$work = "$base/build-$version"
$release = "$base/releases/$version"
$tools = "$base/tools"
$nodeName = 'node-v24.19.0-win-x64'
$nodeDir = "$tools/$nodeName"
if (!(Test-Path -LiteralPath $archive)) { throw 'Source archive missing' }
if ((Test-Path -LiteralPath $work) -or (Test-Path -LiteralPath $release)) { throw 'Build or release directory exists; inspect before retrying' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    $root = "sanshengxuezhang-personal-portfolio-website-$commit"
    if ($zip.Entries.Count -eq 0) { throw 'Empty source archive' }
    foreach ($entry in $zip.Entries) {
        if ($entry.FullName -notlike "$root/*" -or
            $entry.FullName -match '(^|/)\.\.(/|$)|\\|:') { throw 'Unexpected source archive entry' }
    }
    Write-Output "SOURCE_VALIDATED commit=$commit entries=$($zip.Entries.Count)"
} finally { $zip.Dispose() }
New-Item -ItemType Directory -Path $tools -Force | Out-Null
if (!(Test-Path -LiteralPath "$nodeDir/node.exe")) {
    $nodeZip = "$tools/$nodeName.zip"
    if (Test-Path -LiteralPath $nodeZip) { throw 'Node ZIP already exists; inspect before retrying' }
    & curl.exe --silent --show-error --fail --connect-timeout 15 --max-time 900 --output $nodeZip "https://nodejs.org/dist/v24.19.0/$nodeName.zip"
    if ($LASTEXITCODE -ne 0) { throw 'Node download failed' }
    $checksums = (& curl.exe --silent --show-error --fail --connect-timeout 15 --max-time 30 'https://nodejs.org/dist/v24.19.0/SHASUMS256.txt') -join "`n"
    if ($LASTEXITCODE -ne 0) { throw 'Node checksum download failed' }
    $line = @($checksums -split "`n" | Where-Object { $_ -match "\s+$([regex]::Escape($nodeName)).zip\s*$" })
    if ($line.Count -ne 1) { throw 'Node checksum unavailable' }
    $expected = ($line[0] -split '\s+')[0]
    if ((Get-FileHash $nodeZip -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected.ToLowerInvariant()) { throw 'Node checksum mismatch' }
    Expand-Archive -LiteralPath $nodeZip -DestinationPath $tools
}
Expand-Archive -LiteralPath $archive -DestinationPath $work
$source = "$work/$root"
if (!(Test-Path -LiteralPath "$source/package-lock.json")) { throw 'Source root missing' }
$env:PATH = "$nodeDir;" + $env:PATH
$env:NODE_OPTIONS = '--max-old-space-size=1536'
Push-Location $source
try {
    & "$nodeDir/node.exe" --version
    & "$nodeDir/npm.cmd" ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'npm ci failed' }
    & "$nodeDir/node.exe" --test scripts/release-assets.test.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Release tests failed' }
    & "$nodeDir/npm.cmd" run build
    if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
    $config = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($WebConfigBase64))
    [xml]$config | Out-Null
    [IO.File]::WriteAllText("$source/dist/web.config", $config, [Text.UTF8Encoding]::new($false))
    New-Item -ItemType Directory -Path "$base/releases" -Force | Out-Null
    $baseFull = [IO.Path]::GetFullPath($base).TrimEnd('\') + '\'
    $distFull = [IO.Path]::GetFullPath("$source/dist")
    $releaseFull = [IO.Path]::GetFullPath($release)
    if (!$distFull.StartsWith($baseFull, [StringComparison]::OrdinalIgnoreCase) -or
        !$releaseFull.StartsWith($baseFull, [StringComparison]::OrdinalIgnoreCase)) { throw 'Unexpected move paths' }
    Move-Item -LiteralPath $distFull -Destination $releaseFull
    $files = @(Get-ChildItem -LiteralPath $release -File -Recurse)
    if (!(Test-Path -LiteralPath "$release/index.html")) { throw 'Release index missing' }
    Write-Output "RELEASE_BUILT version=$version files=$($files.Count) bytes=$(($files | Measure-Object Length -Sum).Sum)"
} finally { Pop-Location }
# IIS still points to the original loopback staging directory.
