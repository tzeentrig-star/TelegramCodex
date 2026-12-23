import {OggOpusDecoder} from 'ogg-opus-decoder'
import {pipeline,env} from '@huggingface/transformers'
import fs from 'node:fs'
env.cacheDir=new URL('./models/',import.meta.url).pathname.replace(/^\/(.:)/,'$1')
env.allowRemoteModels=process.argv.includes('--install')
const listen=await pipeline('automatic-speech-recognition','Xenova/whisper-base',{dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:3}})
if(env.allowRemoteModels)console.log('Whisper ready')
else{
 const d=new OggOpusDecoder({sampleRate:16000})
 await d.ready
 const audio=await d.decodeFile(fs.readFileSync(process.argv[2]))
 d.free()
 const result=await listen(audio.channelData[0],{language:'russian',task:'transcribe',chunk_length_s:30,stride_length_s:5})
 console.log(result.text)
}
await listen.dispose()
