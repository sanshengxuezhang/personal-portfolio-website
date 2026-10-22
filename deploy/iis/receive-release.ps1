# Upload all ZIP parts plus files.json to C:\sites\sansheng\incoming first.
# The expected archive hash is the local build package for this exact version.
param(
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{7}$')][string]$Version,
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{64}$')][string]$ArchiveSha256,
    [int]$PartCount = 8
)
$ErrorActionPreference = 'Stop'
$incoming = 'C:\sites\sansheng\incoming'
$release = "C:\sites\sansheng\releases\$Version"
$archive = Join-Path $incoming "sansheng-$Version-iis.zip"
if (Test-Path -LiteralPath $archive) { throw 'Archive already exists; review before overwriting.' }
if (Test-Path -LiteralPath $release) { throw 'Release directory already exists; review before overwriting.' }
$parts = 1..$PartCount | ForEach-Object { Join-Path $incoming ("sansheng-$Version-iis.zip.part{0:00}" -f $_) }
foreach ($part in $parts) {
    if (-not (Test-Path -LiteralPath $part -PathType Leaf)) { throw "Missing part: $part" }
}
if (-not (Test-Path -LiteralPath (Join-Path $incoming 'files.json'))) { throw 'Missing files.json.' }
$destination = [System.IO.File]::Open($archive, [System.IO.FileMode]::CreateNew)
try {
    foreach ($part in $parts) {
        $inputStream = [System.IO.File]::OpenRead($part)
        try { $inputStream.CopyTo($destination) } finally { $inputStream.Dispose() }
    }
} finally { $destination.Dispose() }
$expectedArchiveHash = $ArchiveSha256.ToLowerInvariant()
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expectedArchiveHash) {
    throw 'Archive hash mismatch. Keep incoming files for diagnosis; do not extract.'
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($archive)
try {
    $rootPrefix = [System.IO.Path]::GetFullPath($release).TrimEnd('\') + '\'
    foreach ($entry in $zip.Entries) {
        $target = [System.IO.Path]::GetFullPath((Join-Path $release $entry.FullName))
        if (-not $target.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
            throw "Unsafe ZIP entry: $($entry.FullName)"
        }
    }
} finally { $zip.Dispose() }
[System.IO.Compression.ZipFile]::ExtractToDirectory($archive, $release)
$manifest = Get-Content -LiteralPath (Join-Path $incoming 'files.json') -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($entry in $manifest) {
    $file = [System.IO.Path]::GetFullPath((Join-Path $release $entry.path))
    if (-not $file.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) { throw 'Unsafe manifest path.' }
    if ((Get-Item -LiteralPath $file).Length -ne $entry.bytes) { throw "Size mismatch: $($entry.path)" }
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.sha256) {
        throw "File hash mismatch: $($entry.path)"
    }
}
$count = @(Get-ChildItem -LiteralPath $release -File -Recurse).Count
if ($count -ne $manifest.Count) { throw 'Release file count mismatch.' }
Write-Output "Verified $count files in $release. Site switch is a separate step."
