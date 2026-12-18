import {spawn} from 'node:child_process'
import {mkdtemp,rmdir} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createInterface} from 'node:readline'

// WorkBuddy answers initialize even when signed out. A blank ACP session
// distinguishes auth-required (-32000) from a real connection. No prompt,
// MCP, project path, or login response is forwarded or saved by the plugin.
export async function workBuddyStatus(command,args){
  const cwd=await mkdtemp(join(tmpdir(),'hive-workbuddy-'))
  try{
    return await new Promise(resolve=>{
      const child=spawn(command,args,{cwd,stdio:['pipe','pipe','ignore']})
      const input=createInterface({input:child.stdout})
      const timer=setTimeout(()=>finish('unavailable'),11000)
      let settled=false
      function finish(status){
        if(settled)return
        settled=true;clearTimeout(timer);input.close()
        child.stdin.end()
        if(child.exitCode===null)child.kill()
        resolve(status)
      }
      function send(id,method,params){
        child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n')
      }
      child.once('error',()=>finish('unavailable'))
      child.stdin.on('error',()=>finish('unavailable'))
      child.once('exit',()=>finish('unavailable'))
      input.on('line',line=>{
        let message
        try{message=JSON.parse(line)}catch{return}
        if(message.id!==1&&message.id!==2)return
        if(message.error)return finish(message.error.code===-32000?'missing':'unavailable')
        if(message.id===1&&message.result?.protocolVersion)send(2,'session/new',{cwd,mcpServers:[]})
        if(message.id===2)finish(message.result?.sessionId?'ok':'unavailable')
      })
      send(1,'initialize',{protocolVersion:1,clientCapabilities:{},clientInfo:{name:'dsh-local-hive',version:'0.4.1'}})
    })
  }finally{await rmdir(cwd).catch(()=>{})}
}
