import fs from 'node:fs'
import path from 'node:path'
import {home,workspace} from './codex.mjs'
import {randomUUID} from 'node:crypto'
export function ownerOnly(m,id){
 return !!m&&m.chat?.type==='private'&&m.chat.id===id&&m.from?.id===id&&!m.from.is_bot
}
export function incoming(name){
 const base=path.win32.basename(name).replace(/[<>:"/\\|?*\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'_').replace(/[ .]+$/,'').slice(-110)
 return path.join(workspace,randomUUID().slice(0,12)+'-'+(base||'upload.bin'))
}
export function outgoing(file){
 if(!path.isAbsolute(file)||file.startsWith('\\')||file.slice(2).includes(':'))throw Error('path')
 const p=fs.realpathSync.native(file)
 const rel=path.relative(home,p)
 if((!rel.startsWith('..')&&!path.isAbsolute(rel))&&!p.toLowerCase().startsWith(workspace.toLowerCase()+path.sep))throw Error('private')
 if(/(?:^|[\\/])(?:AppData[\\/](?:Roaming|LocalLow)|\.codex|\.ssh|\.aws|\.gnupg|\.env[^\\/]*|User Data|Credentials|Cookies|Login Data|SAM|NTUSER.DAT|auth\.json|[^\\/]*(?:password|secret|token)[^\\/]*)($|[\\/])|\.(?:key|pem|pfx|kdbx|session)$/i.test(p))throw Error('private')
 const s=fs.statSync(p)
 if(!s.isFile()||s.nlink>1)throw Error('file')
 return {p,size:s.size,mtime:s.mtimeMs}
}
export function splitReply(text){
 const files=[]
 const answer=text.replace(/^SEND_FILE:\s*([^\r\n]+)$/gm,(_,s)=>{files.push(s.trim());return ''}).trim()
 return {files:files.slice(0,8),answer}
}
