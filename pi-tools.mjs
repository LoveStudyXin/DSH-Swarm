// This extension exists only in Pi sessions opened by this plugin. Keep Pi's
// built-in file reader. The Hive reader uses a distinct name.
import {readFileSync} from 'node:fs'
import {PEER_TOOLS} from './vendor/agent-host/lib/agents/peer-tools.js'
export default function register(pi){
  const file=process.env.HIVE_PI_PEERS
  if(!file)return
  delete process.env.HIVE_PI_PEERS
  const {url,token}=JSON.parse(readFileSync(file,'utf8'))
  if(!/^http:\/\/127\.0\.0\.1:\d+\/$/.test(url)||!token)throw Error('Invalid local Hive session')
  for(const {name,description,inputSchema} of PEER_TOOLS){
    pi.registerTool({
      name:name==='read'?'hive_read':name,label:'蜂巢 · '+name,parameters:inputSchema,
      description:description.replaceAll('`read`','`hive_read`'),
      async execute(_id,args,signal){
        const response=await fetch(url,{method:'POST',redirect:'error',signal,
          headers:{authorization:'Bearer '+token,'content-type':'application/json'},
          body:JSON.stringify({tool:name,args})})
        const result=await response.json()
        if(!response.ok)throw Error(result.error||'蜂巢会话已关闭')
        return {content:[{type:'text',text:result.text||''}],details:{}}
      }
    })
  }
}
