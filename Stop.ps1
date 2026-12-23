$ErrorActionPreference='Stop'
$link=Join-Path ([Environment]::GetFolderPath('Startup')) 'Personal Telegram Codex.lnk'
if(Test-Path -LiteralPath $link){Remove-Item -LiteralPath $link}
$lock=Join-Path $env:LOCALAPPDATA 'TgPersonalCodex\running.pid'
if(Test-Path -LiteralPath $lock){
 $idBot=[int](Get-Content -LiteralPath $lock)
 $proc=Get-CimInstance Win32_Process -Filter "ProcessId=$idBot"
 if($proc.Name -eq 'node.exe' -and $proc.CommandLine -match 'bot\.mjs'){
  & taskkill.exe /PID $idBot /T /F
 }
}
