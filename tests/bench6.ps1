param([int]$Number,[switch]$Draft,[string]$ResumeFrom)
$ErrorActionPreference='Stop'
$env:TC_STORY_DB='data/rehearsal6.sqlite3'
$id=[guid]::NewGuid().ToString("N")
$path="data/episodes/$id"
New-Item -ItemType Directory -Path $path | Out-Null
$q=Get-Content "data/episodes/demo$Number/request.json" -Raw|ConvertFrom-Json
$q.draft=[bool]$Draft
[IO.File]::WriteAllText((Join-Path (Resolve-Path $path).Path 'request.json'),($q|ConvertTo-Json))
Set-Content "data/demo$Number.id" $id
$p=Start-Process node -ArgumentList @('voice/full.cjs',$id) -WindowStyle Hidden -PassThru -RedirectStandardError "$path/log.txt"
$watch=[Diagnostics.Stopwatch]::StartNew()
$peak=0;$disk=0;$samples=0
while(!$p.HasExited){
 $processes=Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,WorkingSetSize
 $tree=@{};$tree[[int]$p.Id]=1
 for($i=0;$i -lt 5;$i++){foreach($proc in $processes){if($tree[[int]$proc.ParentProcessId]){$tree[[int]$proc.ProcessId]=1}}}
 $sum=0;foreach($proc in $processes){if($tree[[int]$proc.ProcessId]){$sum+=[long]$proc.WorkingSetSize}}
 $peak=[Math]::Max([long]$peak,[long]$sum)
 $disk=[Math]::Max([long]$disk,[long](Get-ChildItem $path -File|Measure-Object Length -Sum).Sum)
 $samples++
 Start-Sleep 3
}
@{id=$id;peakBytes=$peak;diskBytes=$disk;samples=$samples;seconds=$watch.Elapsed.TotalSeconds}|ConvertTo-Json|Set-Content "$path/bench.json"
Get-Content "$path/status.json","$path/bench.json"
exit $p.ExitCode
