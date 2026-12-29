param([switch]$NoBrowser)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
if(!(Test-Path node_modules/playwright-core/package.json)){throw 'Run setup.ps1 once first.'}
$url='http://127.0.0.1:7741/'
function Test-TripleCircuitLocal {
 try{return (Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 -Uri $url).Content -match 'Triple Circuit.*Video Engine V1'}catch{return $false}
}
if(!(Test-TripleCircuitLocal)){
 $p=Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'server.cjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru
 for($i=0;$i -lt 16;$i++){Start-Sleep -Milliseconds 350;if((Test-TripleCircuitLocal) -or $p.HasExited){break}}
 if(!(Test-TripleCircuitLocal)){throw 'Local server did not start. Check port 7741 and run doctor.ps1.'}
 Write-Output "Local server PID $($p.Id). Stop it when idle with Stop-Process -Id $($p.Id)"
}
Write-Output $url
if(!$NoBrowser){Start-Process $url}
