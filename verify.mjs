import fs from 'node:fs'
import path from 'node:path'
import {home,workspace,Client} from './codex.mjs'
import {ownerOnly,incoming,splitReply,outgoing} from './files.mjs'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import cp from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
const fake=fs.mkdtempSync(path.resolve('../../work/verify-'))
const actual=cp.execFileSync
cp.execFileSync=(cmd,args,...rest)=>args?.at(-1)?.includes?.('Import-Clixml')?'123456:fake':actual(cmd,args,...rest)
syncBuiltinESMExports()
const m={from:{id:99},chat:{id:99,type:'private'},date:Math.floor(Date.now()/1000)}
assert(ownerOnly(m,99));assert(!ownerOnly(m,88));assert(!ownerOnly({...m,chat:{id:99,type:'group'}},99))
assert.equal(path.dirname(incoming('../../bad.psd')),workspace)
assert.deepEqual(splitReply('OK\nSEND_FILE: C:\\test'),{answer:'OK',files:['C:\\test']})
assert.throws(()=>outgoing(path.join(home,'token.xml')))
const source=fs.readFileSync('bot.mjs','utf8').replace('path.join(home,name)','path.join('+JSON.stringify(fake)+',name)').replaceAll("'./codex.mjs'","'../../outputs/TelegramCodex/codex.mjs'").replaceAll("'./files.mjs'","'../../outputs/TelegramCodex/files.mjs'")
fs.writeFileSync(path.join(fake,'bot.mjs'),source)
fs.writeFileSync(path.join(fake,'owner.txt'),'99 1')
let step=0,reply=''
global.fetch=async(url,{body})=>{
 if(url.endsWith('getUpdates')){
  await wait(600)
  const commands=['/menu','/models','/efforts','/pc','Ответь только словом ПРОВЕРЕНО. Не используй инструменты.']
  const text=commands[step++]
  if(step>90||reply.includes('ПРОВЕРЕНО')||reply.includes('Не удалось')){
   console.log('Result',reply.slice(0,120))
   process.exitCode=reply.includes('ПРОВЕРЕНО')?0:1
   return Response.json({ok:true,result:[{update_id:step,message:{...m,text:'/stop'}}]})
  }
  return Response.json({ok:true,result:text?[{update_id:step,message:{...m,text}}]:[]})
 }
 reply=JSON.parse(body).text
 console.log(reply.slice(0,60))
 if(reply.startsWith('Обработка остановлена'))setTimeout(()=>process.exit(),100)
 return Response.json({ok:true,result:true})
}
await import(new URL('./bot.mjs',new URL('file:///'+fake.replaceAll('\\','/')+'/')))
