param([string]$Voice,[string]$Destination)
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[System.Text.Encoding]::UTF8
[Console]::InputEncoding=[System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Speech
$synth=New-Object System.Speech.Synthesis.SpeechSynthesizer
try{
 if(!$Voice){
  $list=@($synth.GetInstalledVoices() | Where-Object Enabled | ForEach-Object { @{ id=$_.VoiceInfo.Name;gender=$_.VoiceInfo.Gender.ToString();locale=$_.VoiceInfo.Culture.Name } })
  ConvertTo-Json -InputObject $list -Compress
 }else{
  $synth.SelectVoice($Voice)
  if($synth.Voice.Name -ne $Voice){throw "Voice mismatch"}
  $synth.SetOutputToWaveFile($Destination)
  $synth.Speak([Console]::In.ReadToEnd())
 }
}finally{$synth.Dispose()}
