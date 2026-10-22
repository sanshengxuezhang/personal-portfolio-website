param([Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{7}$')][string]$Version)
$ErrorActionPreference='Stop'
Import-Module WebAdministration
Add-Type -Path "$env:windir/System32/inetsrv/Microsoft.Web.Administration.dll"
$manager=[Microsoft.Web.Administration.ServerManager]::new()
try{
    $section=$manager.GetApplicationHostConfiguration().GetSection('system.webServer/httpCompression')
    $section['staticCompressionIgnoreHitFrequency']=$true
    $collection=$section.GetCollection('staticTypes')
    # Keep the catch-all after the explicit WASM/JSON entries.
    $wildcard=$collection | Where-Object {$_['mimeType'] -eq '*/*'} | Select-Object -First 1
    if($wildcard){$collection.Remove($wildcard)}
    $entry=$collection.CreateElement('add');$entry['mimeType']='*/*';$entry['enabled']=$false;$collection.Add($entry)
    $manager.CommitChanges()
}finally{$manager.Dispose()}
$release="C:/sites/sansheng/releases/$Version"
$files=@(Get-ChildItem "$release/assets" -File | Where-Object Extension -In '.js','.css','.wasm')
function Request-Gzip([string]$Name){
    $req=[Net.HttpWebRequest]::Create("http://127.0.0.1:8080/assets/$Name")
    $req.Headers['Accept-Encoding']='gzip'
    $req.Timeout=30000
    $reply=$req.GetResponse()
    try{
        $reply.GetResponseStream().CopyTo([IO.Stream]::Null)
        return [pscustomobject]@{Name=$Name;Encoding=$reply.Headers['Content-Encoding'];Bytes=$reply.ContentLength}
    }finally{$reply.Dispose()}
}
foreach($file in $files){$null=Request-Gzip $file.Name}
foreach($name in @($files | Where-Object Name -Match '^(index-.+\.js|LanyardBadge-.+\.js|physics-.+\.wasm)$' | Select-Object -ExpandProperty Name)){
    $ready=$false
    for($try=0;$try -lt 15;$try++){
        $result=Request-Gzip $name
        if($result.Encoding -eq 'gzip'){$ready=$true;break}
        Start-Sleep -Milliseconds 500
    }
    if(!$ready){throw "Compression not ready: $name"}
    $result | ConvertTo-Json -Compress
}
Write-Output "COMPRESSION_WARMED version=$Version assets=$($files.Count)"
