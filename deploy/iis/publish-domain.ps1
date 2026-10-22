$ErrorActionPreference = 'Stop'
Import-Module WebAdministration
$siteName = 'Sansheng-Staging'
$site = Get-Website -Name $siteName
if ([IO.Path]::GetFullPath($site.physicalPath) -ne 'C:\sites\sansheng\releases\775f457') { throw 'Expected verified release 775f457' }
$allowed = @('127.0.0.1:8080:', '*:80:sansheng.art', '*:80:www.sansheng.art')
foreach ($binding in $site.bindings.Collection) {
    if ($binding.protocol -ne 'http' -or $binding.bindingInformation -notin $allowed) { throw 'Unexpected existing bindings' }
}
foreach ($domain in @('sansheng.art', 'www.sansheng.art')) {
    if (!(Get-WebBinding -Name $siteName -Protocol http | Where-Object bindingInformation -eq "*:80:$domain")) {
        New-WebBinding -Name $siteName -Protocol http -Port 80 -HostHeader $domain
    }
}
if (!(Get-NetFirewallRule -Name 'Sansheng-Web-80-443' -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -Name 'Sansheng-Web-80-443' -DisplayName 'Sansheng website HTTP HTTPS' -Direction Inbound -Action Allow -Protocol TCP -LocalPort 80,443 | Out-Null
}
Start-Website -Name $siteName
Get-WebBinding -Name $siteName | Select-Object protocol,bindingInformation
Write-Output 'DOMAIN_HTTP_READY'
