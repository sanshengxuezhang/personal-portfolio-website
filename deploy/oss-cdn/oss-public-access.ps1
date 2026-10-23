# Query or update OSS Block Public Access (bucket or account scope).
# Uses OSS V1 signature; credentials are read from the local ossutil config and never printed.
# Usage:
#   powershell -File oss-public-access.ps1 -Method Get -Scope Bucket
#   powershell -File oss-public-access.ps1 -Method Get -Scope Account
#   powershell -File oss-public-access.ps1 -Method Put -Scope Bucket -Block false
param(
  [ValidateSet('Get','Put')][string]$Method = 'Get',
  [ValidateSet('Bucket','Account')][string]$Scope = 'Bucket',
  [string]$Bucket = 'sansheng-site',
  [ValidateSet('true','false')][string]$Block = 'false'
)
$ErrorActionPreference = 'Stop'
$cfg = Get-Content "$env:USERPROFILE\.ossutilconfig"
function Get-Cfg([string]$key) { ($cfg | Where-Object { $_ -match "^$key=" } | Select-Object -First 1) -replace "^$key=", '' }
$id = Get-Cfg 'accessKeyID'
$secret = Get-Cfg 'accessKeySecret'
$endpoint = Get-Cfg 'endpoint'
if (-not $id -or -not $secret -or -not $endpoint) { throw 'ossutil config is incomplete' }

if ($Scope -eq 'Bucket') {
  $hostName = "$Bucket.$endpoint"
  $resource = "/$Bucket/?publicAccessBlock"
} else {
  $hostName = $endpoint
  $resource = "/?publicAccessBlock"
}
$url = "https://$hostName/?publicAccessBlock"
$contentType = if ($Method -eq 'Put') { 'application/xml' } else { '' }
$body = if ($Method -eq 'Put') {
  '<?xml version="1.0" encoding="UTF-8"?><PublicAccessBlockConfiguration><BlockPublicAccess>' + $Block + '</BlockPublicAccess></PublicAccessBlockConfiguration>'
} else { '' }
$date = (Get-Date).ToUniversalTime().ToString('r')
$verb = $Method.ToUpper()
$md5 = if ($body) { [Convert]::ToBase64String([System.Security.Cryptography.MD5]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($body))) } else { '' }
$stringToSign = "$verb`n$md5`n$contentType`n$date`n$resource"
$hmac = New-Object System.Security.Cryptography.HMACSHA1
$hmac.Key = [Text.Encoding]::UTF8.GetBytes($secret)
$signature = [Convert]::ToBase64String($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes($stringToSign)))

$req = [System.Net.HttpWebRequest]::Create($url)
$req.Method = $verb
$req.Date = [DateTime]::Parse($date).ToUniversalTime()
$req.Headers.Add('Authorization', "OSS ${id}:${signature}")
if ($Method -eq 'Put') {
  $req.ContentType = $contentType
  $req.Headers.Add('Content-MD5', $md5)
  $bytes = [Text.Encoding]::UTF8.GetBytes($body)
  $req.ContentLength = $bytes.Length
  $stream = $req.GetRequestStream()
  $stream.Write($bytes, 0, $bytes.Length)
  $stream.Close()
}
try {
  $resp = $req.GetResponse()
  $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
  $text = $reader.ReadToEnd()
  $reader.Close()
  $resp.Close()
  Write-Host "HTTP $([int]$resp.StatusCode) $($resp.StatusDescription)"
  Write-Host $text
} catch [System.Net.WebException] {
  $errResp = $_.Exception.Response
  if ($errResp) {
    $reader = New-Object System.IO.StreamReader($errResp.GetResponseStream())
    $text = $reader.ReadToEnd()
    $reader.Close()
    Write-Host "HTTP $([int]$errResp.StatusCode)"
    Write-Host $text
  } else {
    Write-Host $_.Exception.Message
  }
  exit 1
}
