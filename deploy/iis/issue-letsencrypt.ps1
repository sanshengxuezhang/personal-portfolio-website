$ErrorActionPreference = 'Stop'
Import-Module WebAdministration
$site = Get-Website -Name 'Sansheng-Staging'
$wacs = 'C:/sites/sansheng/tools/win-acme-v2.2.9.1701/wacs.exe'
if (!(Test-Path -LiteralPath $wacs)) { throw 'Pinned win-acme client missing' }
foreach ($domain in @('sansheng.art', 'www.sansheng.art')) {
    $ips = @(Resolve-DnsName $domain -Type A -Server 223.5.5.5 | Where-Object Type -eq 'A' | Select-Object -ExpandProperty IPAddress)
    if ($ips -notcontains '121.196.193.142') { throw "DNS not ready: $domain" }
}
# Run only after the owner has accepted the Let's Encrypt Subscriber Agreement.
& $wacs --source iis --siteid $site.id --host 'sansheng.art,www.sansheng.art' --validation filesystem --validationsiteid $site.id --store certificatestore --certificatestore My --installation iis --installationsiteid $site.id --friendlyname 'sansheng.art' --accepttos
if ($LASTEXITCODE -ne 0) { throw "Certificate issuance failed: $LASTEXITCODE" }
Get-WebBinding -Name 'Sansheng-Staging' | Select-Object protocol,bindingInformation,certificateHash,sslFlags
Get-ChildItem Cert:/LocalMachine/My | Where-Object Subject -Match 'sansheng.art' | Select-Object Subject,NotAfter,Thumbprint
Get-ScheduledTask | Where-Object TaskName -Match 'win-acme' | Select-Object TaskName,State
Write-Output 'LETSENCRYPT_SETUP_COMPLETE'
