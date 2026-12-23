$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$root=Join-Path $env:LOCALAPPDATA TgPersonalCodex
New-Item -ItemType Directory -Force -Path $root | Out-Null
$node=(Get-Command node.exe).Source
$tokenFile=Join-Path $root token.xml
$ownerFile=Join-Path $root owner.txt
$ErrorActionPreference='Stop'
try {
 & $node codex.mjs --check
 if($LASTEXITCODE){throw 'Sign in with ChatGPT in Codex first.'}
 Write-Host 'Use a NEW dedicated Telegram bot. Never send this token to a chat.' -ForegroundColor Cyan
 $secure=Read-Host 'Paste token from @BotFather here (hidden)' -AsSecureString
 $token=[Net.NetworkCredential]::new('bot',$secure).Password.Trim()
 if($token -notmatch '^\d+:[a-zA-Z0-9_-]{30,}$'){throw 'Invalid token format'}
 $uri="https://api.telegram.org/bot$token/"
 $me=(Invoke-RestMethod -Uri ($uri+'getMe')).result
 if((Invoke-RestMethod -Uri ($uri+'getWebhookInfo')).result.url){throw 'Choose a dedicated bot without a webhook.'}
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
 $bytes=New-Object byte[] 16
 $rng.GetBytes($bytes)
 $code=[BitConverter]::ToString($bytes).Replace('-','')
 Write-Host "Open https://t.me/$($me.username) and send this command in private within 10 minutes:" -ForegroundColor Cyan
 Write-Host "/start $code" -ForegroundColor Yellow
 $deadline=(Get-Date).AddMinutes(10)
 $offset=0
 $owner=$null
 while(!$owner -and (Get-Date) -lt $deadline){
  $updates=(Invoke-RestMethod -Uri ($uri+"getUpdates?timeout=15&offset=$offset") -TimeoutSec 35).result
  foreach($u in $updates){
   $offset=[long]$u.update_id+1
   $m=$u.message
   if($m.chat.type -eq 'private' -and !$m.from.is_bot -and $m.from.id -eq $m.chat.id -and $m.text -ceq "/start $code"){$owner=$m.from.id;break}
  }
 }
 if(!$owner){throw 'Pairing expired'}
 if((Read-Host "Telegram ID $owner. Type YES to allow this account and enable startup") -cne 'YES'){throw 'Cancelled'}
 $secure | Export-Clixml -LiteralPath $tokenFile
 Set-Content -LiteralPath $ownerFile -Value "$owner $offset" -Encoding ASCII
 $link=Join-Path ([Environment]::GetFolderPath('Startup')) 'Personal Telegram Codex.lnk'
 $shortcut=(New-Object -ComObject WScript.Shell).CreateShortcut($link)
 $shortcut.TargetPath=$node
 $shortcut.Arguments='"'+(Join-Path $PSScriptRoot 'bot.mjs')+'"'
 $shortcut.WorkingDirectory=$PSScriptRoot
 $shortcut.WindowStyle=7
 $shortcut.Save()
 Start-Process -FilePath $node -WorkingDirectory $PSScriptRoot -ArgumentList 'bot.mjs' -WindowStyle Hidden
 Write-Host 'Paired. Send /menu in Telegram.'
} catch {
 if($_.Exception.Message -match 'token format|dedicated bot|Pairing expired|Cancelled|Sign in with ChatGPT'){Write-Host $_.Exception.Message}
 else{Write-Host 'Setup failed. Check Telegram access, token and whether another bot is polling.'}
 exit 1
}
