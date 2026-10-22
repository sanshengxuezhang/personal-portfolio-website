param(
    [Parameter(Mandatory=$true)][string]$ArchiveUrl,
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{40}$')][string]$Commit
)
$ErrorActionPreference = 'Stop'
$commit = $Commit
$uri = [uri]$ArchiveUrl
if ($uri.Scheme -ne 'https' -or $uri.Host -ne 'codeload.github.com' -or
    $uri.AbsolutePath -ne "/sanshengxuezhang/personal-portfolio-website/legacy.zip/$commit") {
    throw 'Unexpected source archive URL'
}
$incoming = 'C:/sites/sansheng/incoming'
$archive = Join-Path $incoming "source-$commit.zip"
if (Test-Path -LiteralPath $archive) { throw 'Source archive already exists; inspect before retrying' }
New-Item -ItemType Directory -Path $incoming -Force | Out-Null
try {
    & curl.exe --silent --fail --connect-timeout 15 --max-time 7200 --output $archive --url $ArchiveUrl 2>$null
    if ($LASTEXITCODE -ne 0) { throw 'curl source download failed' }
} catch {
    # Suppress the signed URL that network exceptions may contain.
    throw 'Source download failed. Inspect the partial archive before retrying.'
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    if ($zip.Entries.Count -eq 0) { throw 'Empty source archive' }
    $root = $zip.Entries[0].FullName.Split('/')[0]
    if ($root -ne "sanshengxuezhang-personal-portfolio-website-$commit") {
        throw 'Unexpected source archive root'
    }
    foreach ($entry in $zip.Entries) {
        if ($entry.FullName -notlike "$root/*" -or
            $entry.FullName -match '(^|/)\.\.(/|$)|\\|:') {
            throw 'Unexpected source archive entry'
        }
    }
    Write-Output "SOURCE_ARCHIVE_VALIDATED commit=$commit entries=$($zip.Entries.Count)"
} finally { $zip.Dispose() }
Get-FileHash -LiteralPath $archive -Algorithm SHA256 | Select-Object Hash
# Source stays outside the IIS document root. Building and activation are separate steps.
