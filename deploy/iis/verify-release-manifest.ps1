param(
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{7}$')][string]$Version,
    [string]$ManifestPath = '',
    [switch]$Generate
)
$ErrorActionPreference = 'Stop'
$release = [IO.Path]::GetFullPath("C:/sites/sansheng/releases/$Version")
if (!(Test-Path -LiteralPath $release)) { throw 'Release directory missing' }
if (!$ManifestPath) {
    # Never overwrite the manifest of another version by default.
    $ManifestPath = if ($Generate) { "C:/sites/sansheng/incoming/release-$Version-files.json" }
                    else { 'C:/sites/sansheng/incoming/local-release-files.json' }
}
$releasePrefix = $release.TrimEnd('\') + '\'
$files = @(Get-ChildItem -LiteralPath $release -File -Recurse)

if ($Generate) {
    $records = @($files | ForEach-Object {
        [pscustomobject]@{
            path   = $_.FullName.Substring($releasePrefix.Length).Replace('\', '/')
            bytes  = $_.Length
            sha256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        }
    } | Sort-Object path)
    $json = ConvertTo-Json -InputObject @($records) -Depth 4
    if ($json.TrimStart().StartsWith('{')) { $json = "[$json]" }
    [IO.File]::WriteAllText($ManifestPath, $json, [Text.UTF8Encoding]::new($false))
    Write-Output "RELEASE_MANIFEST_WRITTEN version=$Version files=$($records.Count) path=$ManifestPath"
    return
}

$manifest = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($ManifestPath))
if ($manifest.PSObject.Properties['value'] -and !$manifest.PSObject.Properties['path']) { $manifest = $manifest.value }
$manifest = @($manifest | ForEach-Object { $_ })
if (@($manifest | Where-Object { !$_.path -or !$_.sha256 }).Count) { throw 'Invalid release manifest records' }
if ($files.Count -ne $manifest.Count) { throw "File count mismatch: $($files.Count) versus $($manifest.Count)" }
$mismatches = @()
foreach ($entry in $manifest) {
    $file = [IO.Path]::GetFullPath((Join-Path $release $entry.path))
    if (!$file.StartsWith($releasePrefix, [StringComparison]::OrdinalIgnoreCase)) { throw 'Unexpected manifest path' }
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { $mismatches += $entry.path; continue }
    if ((Get-Item -LiteralPath $file).Length -ne $entry.bytes -or
        (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.sha256) {
        $mismatches += $entry.path
    }
}
if ($mismatches.Count) {
    $mismatches | Select-Object -First 20 | Write-Output
    throw "Release manifest mismatch in $($mismatches.Count) files"
}
Write-Output "RELEASE_MANIFEST_VERIFIED version=$Version files=$($manifest.Count)"
