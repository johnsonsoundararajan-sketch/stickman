param([switch]$HD)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$arguments=@('render.cjs')
if($HD){$arguments+='--hd'}
$old=@(Get-Process chrome,node,ffmpeg -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
$p=Start-Process node -ArgumentList $arguments -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput "$PSScriptRoot/data/render.log" -RedirectStandardError "$PSScriptRoot/data/error.log"
$peak=0
while(!$p.HasExited){
 $sum=(Get-Process chrome,node,ffmpeg -ErrorAction SilentlyContinue | Where-Object {$_.Id -notin $old} | Measure-Object WorkingSet64 -Sum).Sum
 $peak=[math]::Max([double]$peak,[double]$sum)
 Start-Sleep -Milliseconds 350
}
Get-Content data/render.log
Get-Content data/error.log
if($p.ExitCode){throw 'Render failed'}
"HD=$HD peak sampled aggregate working set $peak bytes" | Tee-Object -FilePath docs/memory.txt -Append
