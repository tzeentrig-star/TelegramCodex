import {Client,workspace} from './codex.mjs'
import fs from 'node:fs'
fs.mkdirSync(workspace,{recursive:true})
const c=new Client(m=>{
 if(m.method==='turn/completed'){console.log(m.params.turn.status,m.params.turn.error?.message);c.close()}
 if(m.method==='item/completed'&&m.params.item.type==='agentMessage')console.log(m.params.item.text.slice(0,100))
 if(m.id!=null)c.send({id:m.id,error:{code:-32601,message:'unsupported'}})
})
const timer=setTimeout(()=>c.close(),90000); timer.unref()
try{
 const models=await c.init()
 const model=models.find(m=>m.isDefault)||models[0]
 console.log(model.model)
 const a=await c.call('thread/start',{cwd:workspace,approvalPolicy:'untrusted',approvalsReviewer:'user',model:model.model,modelProvider:'openai',sandbox:'read-only',ephemeral:true})
 await c.call('turn/start',{threadId:a.thread.id,input:[{type:'text',text:'Reply only OK. No tools.',text_elements:[]}],effort:'low'})
}catch(e){console.error(e.message);c.close();process.exitCode=1}
