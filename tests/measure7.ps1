$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$test=(Get-Content data/current7 -Raw).Trim()
if($test -notmatch '^[a-f0-9-]{36}$'){throw 'Missing test identifier'}
$folder="data/release-$test"
$seen=@{}
for($iteration=0;$iteration -lt 450;$iteration++){
 $line=Get-Content "$folder/test.log" -Tail 1
 if($line -match 'Restart verified|AssertionError'){break}
 $all=Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,WorkingSetSize,CommandLine
 foreach($pr in $all){
 if($pr.CommandLine -notmatch 'voice/full\.cjs ([0-9a-f]{32})$'){continue}
 $job=$Matches[1]
 $tree=@{}
 $tree[[int]$pr.ProcessId]=1
 for($i=0;$i -lt 5;$i++){foreach($proc in $all){if($tree[[int]$proc.ParentProcessId]){$tree[[int]$proc.ProcessId]=1}}}
 $sum=[long]0;foreach($proc in $all){if($tree[[int]$proc.ProcessId]){$sum+=[long]$proc.WorkingSetSize}}
 $disk=(Get-ChildItem "data/episodes/$job" -File|Measure-Object Length -Sum).Sum
 "$job,$sum,$disk" | Add-Content "$folder/usage.csv"
 }
 Start-Sleep 4
}
