$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
foreach($exe in 'node','python','ffmpeg','ffprobe','powershell.exe'){
 if(!(Get-Command $exe -ErrorAction SilentlyContinue)){throw "Missing $exe. Follow README.md and reopen PowerShell."}
}
node -e "if(+process.versions.node.split('.')[0]<18)process.exit(1);require('playwright-core');console.log('Node '+process.version+' and Playwright Core ready')"
if($LASTEXITCODE){throw 'Use Node 18 or newer and run setup.ps1.'}
python -X utf8 -c "import sys,sqlite3,audioop,wave;assert (3,9)<=sys.version_info[:2]<(3,13);print('Python',sys.version.split()[0],'SQLite',sqlite3.sqlite_version)"
if($LASTEXITCODE){throw 'Use Python 3.9 through 3.12 for audioop.'}
$codecs=ffmpeg -hide_banner -encoders
foreach($codec in 'libx264','aac','mjpeg'){if(!($codecs | Select-String " $codec ")){throw "FFmpeg lacks $codec"}}
$filters=ffmpeg -hide_banner -filters
foreach($filter in 'signalstats','atempo','loudnorm'){if(!($filters|Select-String " $filter ")){throw "FFmpeg lacks $filter"}}
$probe=ffprobe -version
if($LASTEXITCODE){throw 'FFprobe failed'}
Write-Output $probe[0]
if(!(Test-Path "$env:ProgramFiles\Google\Chrome\Application\chrome.exe") -and !(Test-Path "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") -and !(Test-Path 'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe')){throw 'Install Google Chrome for rendering.'}
foreach($file in 'index.html','renderer\studio.css','renderer\actions.js','renderer\designs.js','renderer\rig.js','renderer\sets.js','renderer\cinema.js','voice\episode.py','voice\full.cjs','story\store.py','server.cjs'){
 if(!(Test-Path -LiteralPath $file -PathType Leaf)){throw "Missing project asset $file. Restore it before rendering."}
}
if(!(Get-Command rhubarb -ErrorAction SilentlyContinue) -and !(Get-ChildItem data\Rhubarb -Filter rhubarb.exe -Recurse -ErrorAction SilentlyContinue) -and !$env:TC_RHUBARB){Write-Warning 'Optional Rhubarb missing. Use word and energy timing.'}
$disk=Get-PSDrive -Name (Get-Location).Drive.Name
if($disk.Free -lt 1100MB){Write-Warning 'Free 1.1 GB before a three-minute render.'}
Get-CimInstance Win32_OperatingSystem | Select-Object Caption,TotalVisibleMemorySize,FreePhysicalMemory
Write-Output "Free project disk space $([math]::Round($disk.Free/1GB,1)) GB"
