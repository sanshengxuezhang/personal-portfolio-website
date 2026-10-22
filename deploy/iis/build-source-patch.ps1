param(
 [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{7}$')][string]$Version,
 [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{40}$')][string]$SourceCommit,
 [Parameter(Mandatory=$true)][ValidateRange(1,20)][int]$PartCount,
 [ValidatePattern('^[a-z0-9-]+$')][string]$PatchPrefix='perf'
)
$ErrorActionPreference='Stop'
$source="C:/sites/sansheng/build-$($SourceCommit.Substring(0,7))/sanshengxuezhang-personal-portfolio-website-$SourceCommit"
if(!(Test-Path "$source/package-lock.json")){throw 'Expected source missing'}
$release="C:/sites/sansheng/releases/$Version"
if(Test-Path -LiteralPath $release){throw 'Release already exists; inspect before retry'}
$b64=(0..($PartCount-1) | ForEach-Object {[IO.File]::ReadAllText("C:/sites/sansheng/incoming/$PatchPrefix-part-$_.b64")}) -join ''
$stream=[IO.MemoryStream]::new([Convert]::FromBase64String($b64))
$gzip=[IO.Compression.GZipStream]::new($stream,[IO.Compression.CompressionMode]::Decompress)
$reader=[IO.StreamReader]::new($gzip)
$items=ConvertFrom-Json $reader.ReadToEnd()
$reader.Dispose()
$backup="C:/sites/sansheng/incoming/source-backup-$Version"
if(Test-Path -LiteralPath $backup){throw 'Source backup exists; inspect before retry'}
foreach($item in $items){
    if($item.path -match '\.\.' -or $item.path -notmatch '^(src/|deploy/iis/web.config$)'){throw 'Unexpected source patch path'}
    $target=Join-Path $source $item.path
    $saved=Join-Path $backup $item.path
    New-Item -ItemType Directory -Path (Split-Path $saved -Parent) -Force|Out-Null
    if(Test-Path -LiteralPath $target){Copy-Item -LiteralPath $target -Destination $saved}
    New-Item -ItemType Directory -Path (Split-Path $target -Parent) -Force | Out-Null
    [IO.File]::WriteAllBytes($target,[Convert]::FromBase64String($item.data))
    if((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant() -ne $item.sha256){throw 'Patch hash mismatch'}
}
Write-Output "PERF_SOURCE_VERIFIED files=$($items.Count)"
$node='C:/sites/sansheng/tools/node-v24.19.0-win-x64'
$env:PATH="$node;"+$env:PATH
$env:NODE_OPTIONS='--max-old-space-size=1536'
Push-Location $source
try{
    & "$node/node.exe" --test src/hooks/useIntroVideo.test.mjs scripts/release-assets.test.mjs src/components/Masonry/animatedImages.test.mjs
    if($LASTEXITCODE -ne 0){throw 'Performance regression checks failed'}
    & "$node/npm.cmd" run build
    if($LASTEXITCODE -ne 0){throw 'Performance build failed'}
    Copy-Item -LiteralPath "$source/deploy/iis/web.config" -Destination "$source/dist/web.config"
    $distFull=[IO.Path]::GetFullPath("$source/dist")
    $releaseFull=[IO.Path]::GetFullPath($release)
    $baseFull=[IO.Path]::GetFullPath('C:/sites/sansheng/').TrimEnd('\')+'\'
    if(!$distFull.StartsWith($baseFull,[StringComparison]::OrdinalIgnoreCase) -or !$releaseFull.StartsWith($baseFull,[StringComparison]::OrdinalIgnoreCase)){throw 'Unexpected move path'}
    Move-Item -LiteralPath $distFull -Destination $releaseFull
    # Old open tabs may still ask for their old hashed chunks after publication.
    Import-Module WebAdministration
    $oldRelease=(Get-Website -Name 'Sansheng-Staging').physicalPath
    if(![IO.Path]::GetFullPath($oldRelease).StartsWith([IO.Path]::GetFullPath('C:/sites/sansheng/releases/'),[StringComparison]::OrdinalIgnoreCase)){throw 'Unexpected previous release path'}
    Get-ChildItem (Join-Path $oldRelease 'assets') -File | ForEach-Object {
        $target=Join-Path "$release/assets" $_.Name
        if(!(Test-Path -LiteralPath $target)){Copy-Item -LiteralPath $_.FullName -Destination $target}
    }
    Write-Output "RELEASE_BUILT $Version"
}finally{Pop-Location}
