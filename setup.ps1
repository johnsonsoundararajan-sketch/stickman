$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
foreach($exe in 'node','npm.cmd','python','ffmpeg','ffprobe'){
 if(!(Get-Command $exe -ErrorAction SilentlyContinue)){throw "Install $exe first. See README.md."}
}
python -c "import sys;assert (3,9)<=sys.version_info[:2]<(3,13)"
if($LASTEXITCODE){throw 'Use Python 3.9 through 3.12.'}
if(!(Test-Path node_modules/playwright-core/package.json) -or ((Get-Content node_modules/playwright-core/package.json -Raw|ConvertFrom-Json).version -ne (Get-Content package.json -Raw|ConvertFrom-Json).dependencies.'playwright-core')){
 npm.cmd install --ignore-scripts --no-fund --no-audit
 if($LASTEXITCODE){throw 'Could not install Playwright Core. Check npm and network access.'}
}
foreach($dir in 'data','data/voices','data/episodes','outputs','docs'){New-Item -ItemType Directory -Path $dir -Force | Out-Null}
python -X utf8 voice/initialize.py
if($LASTEXITCODE){throw 'Could not initialize profiles. Check folder permissions.'}
& ./doctor.ps1
