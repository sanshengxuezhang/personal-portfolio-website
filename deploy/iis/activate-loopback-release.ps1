$ErrorActionPreference = 'Stop'
Import-Module WebAdministration
$release = [IO.Path]::GetFullPath('C:/sites/sansheng/releases/c56b489')
$site = Get-Website -Name 'Sansheng-Staging'
$bindings = @($site.bindings.Collection)
if ($bindings.Count -ne 1 -or $bindings[0].protocol -ne 'http' -or
    $bindings[0].bindingInformation -ne '127.0.0.1:8080:') { throw 'Unexpected staging bindings' }
$oldPath = [IO.Path]::GetFullPath($site.physicalPath)
if ($oldPath -ne [IO.Path]::GetFullPath('C:/sites/sansheng/staging') -and
    $oldPath -ne [IO.Path]::GetFullPath($release)) { throw 'Unexpected staging path' }
$manifest = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText('C:/sites/sansheng/incoming/local-release-files.json'))
if ($manifest.PSObject.Properties['value'] -and !$manifest.PSObject.Properties['path']) { $manifest = $manifest.value }
$manifest = @($manifest | ForEach-Object { $_ })
if ($manifest.Count -ne 1021 -or @($manifest | Where-Object { !$_.path }).Count) { throw 'Invalid release manifest records' }
if (@(Get-ChildItem -LiteralPath $release -Recurse -File).Count -ne $manifest.Count) { throw 'Release count changed' }
Stop-Website -Name 'Sansheng-Staging'
Set-ItemProperty 'IIS:/Sites/Sansheng-Staging' -Name physicalPath -Value $release
Start-Website -Name 'Sansheng-Staging'
function New-Request([string]$Path, [string]$Method = 'HEAD') {
    $encoded = (($Path -split '/') | ForEach-Object { [uri]::EscapeDataString($_) }) -join '/'
    $req = [Net.HttpWebRequest]::Create("http://127.0.0.1:8080/$encoded")
    $req.Method = $Method
    $req.Timeout = 10000
    return $req
}
try {
    $ready = $false
    $lastHomeError = ''
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        try {
            $taskHomeResponse = (New-Request '').GetResponse()
            try { $ready = [int]$taskHomeResponse.StatusCode -eq 200 } finally { $taskHomeResponse.Dispose() }
        } catch { $ready = $false; $lastHomeError = $_.Exception.Message }
        if ($ready) { break }
        Start-Sleep -Seconds 1
    }
    if (!$ready) { throw "IIS homepage did not become ready: $lastHomeError" }
    Write-Output 'HOMEPAGE_OK status=200'
    $checked = 0
    foreach ($entry in $manifest) {
        if ($entry.path -eq 'web.config') { continue }
        try { $response = (New-Request $entry.path).GetResponse() }
        catch { throw "HTTP HEAD failed for $($entry.path): $($_.Exception.Message)" }
        try {
            if ([int]$response.StatusCode -ne 200) { throw "Unexpected HTTP status: $($entry.path)" }
            if ($response.ContentLength -ne $entry.bytes) { throw "HTTP content length mismatch: $($entry.path)" }
            if ($entry.path.EndsWith('.webp') -and $response.ContentType -ne 'image/webp') { throw 'WebP MIME mismatch' }
            if ($entry.path.EndsWith('.woff2') -and $response.ContentType -ne 'font/woff2') { throw 'Font MIME mismatch' }
            if ($entry.path.EndsWith('.wasm') -and $response.ContentType -ne 'application/wasm') { throw 'WASM MIME mismatch' }
            if ($response.Headers['X-Content-Type-Options'] -ne 'nosniff') { throw 'Missing nosniff header' }
            $checked++
        } finally { $response.Dispose() }
    }
    $missing = New-Request '__missing-asset-check__.webp'
    try { $r = $missing.GetResponse(); $r.Dispose(); throw 'Missing file unexpectedly served' }
    catch [Net.WebException] {
        if (!$_.Exception.Response -or [int]$_.Exception.Response.StatusCode -ne 404) { throw }
        $_.Exception.Response.Dispose()
    }
    $video = $manifest | Where-Object { $_.path.EndsWith('.mp4') } | Select-Object -First 1
    if (!$video) { throw 'Video missing from manifest' }
    $range = New-Request $video.path 'GET'
    $range.AddRange(0, 1023)
    $r = $range.GetResponse()
    try {
        if ([int]$r.StatusCode -ne 206 -or $r.ContentLength -ne 1024 -or $r.ContentType -ne 'video/mp4') { throw 'Video Range check failed' }
        Write-Output "VIDEO_RANGE_OK $($r.Headers['Content-Range'])"
    } finally { $r.Dispose() }
    Write-Output "IIS_LOOPBACK_VERIFIED files=$checked missing=404"
    Get-Website -Name 'Sansheng-Staging' | Select-Object Name,State,physicalPath | Format-Table -AutoSize
} catch {
    Set-ItemProperty 'IIS:/Sites/Sansheng-Staging' -Name physicalPath -Value $oldPath
    Start-Website -Name 'Sansheng-Staging'
    throw
}
# Only the existing loopback site is activated. DNS and public bindings stay pending.
