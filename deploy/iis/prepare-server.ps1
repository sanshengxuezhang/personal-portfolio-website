# Run only on the approved ECS, through Cloud Assistant as Administrator/System.
# This prepares a loopback-only site. Uploading and public bindings are separate steps.
$ErrorActionPreference = 'Stop'
Import-Module ServerManager
if ((Get-WindowsFeature Web-Server).Installed) {
    throw 'IIS already exists; review existing sites before changing this server.'
}
if (Test-Path -LiteralPath 'C:\sites\sansheng') {
    throw 'Target directory already exists; review its contents before proceeding.'
}
if (Get-NetTCPConnection -State Listen -LocalPort 8080 -ErrorAction SilentlyContinue) {
    throw 'Port 8080 is already in use.'
}
$installResult = Install-WindowsFeature Web-Server,Web-Static-Content,Web-Default-Doc,Web-Filtering,Web-Http-Logging,Web-Stat-Compression,Web-Scripting-Tools
if (-not $installResult.Success) { throw 'IIS installation failed.' }
$appcmd = Join-Path $env:SystemRoot 'System32\inetsrv\appcmd.exe'
& $appcmd stop site 'Default Web Site'
if ($LASTEXITCODE -ne 0) { throw 'Could not stop the newly installed default site.' }
if ($installResult.RestartNeeded -eq 'Yes') {
    throw 'Windows reports a restart is required. Review before restarting.'
}
New-Item -ItemType Directory -Path 'C:\sites\sansheng\staging' | Out-Null
Set-Content -LiteralPath 'C:\sites\sansheng\staging\index.html' -Value '<!doctype html><title>Staging ready</title><p>IIS staging ready.</p>' -Encoding UTF8
& $appcmd add site '/name:Sansheng-Staging' '/physicalPath:C:\sites\sansheng\staging' '/bindings:http/127.0.0.1:8080:'
if ($LASTEXITCODE -ne 0) { throw 'Could not create loopback staging site.' }
& $appcmd start site 'Sansheng-Staging'
if ($LASTEXITCODE -ne 0) { throw 'Could not start staging site.' }
$response = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8080/'
if ($response.StatusCode -ne 200) { throw 'Loopback check failed.' }
& $appcmd list site
Write-Output "Loopback staging HTTP status: $($response.StatusCode)"
