$ErrorActionPreference = 'Stop'
$release = [IO.Path]::GetFullPath('C:/sites/sansheng/releases/c56b489')
$manifest = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText('C:/sites/sansheng/incoming/local-release-files.json'))
if ($manifest.PSObject.Properties['value'] -and !$manifest.PSObject.Properties['path']) { $manifest = $manifest.value }
$manifest = @($manifest | ForEach-Object { $_ })
if ($manifest.Count -ne 1021 -or @($manifest | Where-Object { !$_.path }).Count) { throw 'Invalid release manifest records' }
$releasePrefix = $release.TrimEnd('\') + '\'
$count = @(Get-ChildItem -LiteralPath $release -File -Recurse).Count
if ($count -ne $manifest.Count) { throw "File count mismatch: $count versus $($manifest.Count)" }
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
Write-Output "RELEASE_MANIFEST_VERIFIED files=$count"
