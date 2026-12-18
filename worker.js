import {createEngine} from './engine.js'
import {cleanAgentDiagnostic} from './vendor/agent-host/lib/agents/diagnostics.js'
process.umask(0o077)
let engine,closing=false
function shutdown(){
  if(closing)return
  closing=true
  const timer=setTimeout(()=>process.exit(0),5500);timer.unref()
  Promise.resolve(engine?.close()).finally(()=>process.exit(0))
}
process.on('disconnect',shutdown)
process.on('SIGTERM',shutdown)
process.on('SIGINT',shutdown)
process.on('message',async({id,body})=>{
  if(closing)return
  try{
    engine??=createEngine(process.argv[2])
    const result=await engine.request(body)
    if(process.connected)process.send({id,result})
  }catch(e){if(process.connected)process.send({id,error:cleanAgentDiagnostic(String(e.message||'操作未完成')).slice(0,390)})}
})
