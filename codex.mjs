import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import path from 'node:path'
import fs from 'node:fs'
export const home=path.join(process.env.LOCALAPPDATA,'TgPersonalCodex')
export const workspace=path.join(home,'Tasks')
export const exe=path.join(process.env.LOCALAPPDATA,'Programs','OpenAI','Codex','bin','codex.exe')
export function clean(){
 const env={...process.env}
 for(const k in env)if(/API_KEY|TOKEN|OPENAI_|AZURE_OPENAI|^CODEX_/i.test(k))delete env[k]
 return env
}
export class Client {
 constructor(event=()=>{},cwd=workspace){
  this.event=event
  this.pending=new Map()
  this.id=0
  this.p=spawn(exe,['app-server','--stdio','-c','forced_login_method="chatgpt"','-c','model_provider="openai"','-c','service_tier="default"'],{cwd,env:clean(),windowsHide:true})
  this.p.stderr.resume()
  this.p.stdin.on('error',()=>{})
  this.p.on('error',()=>this.close())
  this.p.on('close',()=>this.close())
  createInterface({input:this.p.stdout}).on('line',line=>{
   let m
   try{m=JSON.parse(line)}catch{return}
   if(m.method)return this.event(m)
   const f=this.pending.get(m.id)
   if(f){this.pending.delete(m.id);f(m)}
  })
 }
 close(){
  if(this.dead)return
  this.dead=true
  this.p.kill()
  for(const f of this.pending.values())f({error:{message:'Codex остановлен'}})
  this.event({method:'closed'})
 }
 send(obj){if(!this.dead)this.p.stdin.write(JSON.stringify(obj)+'\n')}
 call(method,params={}){
  return new Promise((ok,no)=>{
   if(this.dead)return no(Error('Codex offline'))
   const id=++this.id
   const timer=setTimeout(()=>{this.pending.delete(id);no(Error('timeout '+method))},60000)
   this.pending.set(id,m=>{clearTimeout(timer);m.error?no(Error(m.error.message)):ok(m.result)})
   this.send({id,method,params})
  })
 }
 async check(){
  const {account}=await this.call('account/read',{refreshToken:false})
  if(account?.type!=='chatgpt')throw Error('ChatGPT login required')
 }
 async init(){
  await this.call('initialize',{clientInfo:{name:'personal_telegram',title:'Personal Telegram',version:'1.0.0'}})
  this.send({method:'initialized'})
  await this.check()
  const {data}=await this.call('model/list',{limit:100})
  return data.filter(m=>!m.hidden)
 }
}
if(process.argv.includes('--check')){
 const c=new Client(undefined,process.cwd())
 try{console.log('ChatGPT:',(await c.init()).map(m=>m.model+' '+m.supportedReasoningEfforts.map(e=>e.reasoningEffort).join('/')))}
 finally{c.close()}
}
