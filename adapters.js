import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,rmdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {PeerDefaults} from './vendor/agent-host/lib/agents/peer-defaults.js'
import {workBuddyStatus} from './workbuddy.js'
import {accessSync,constants,readFileSync,realpathSync} from 'node:fs'
import {join,dirname,isAbsolute,delimiter} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'

const piSession=fileURLToPath(new URL('./pi-session.mjs',import.meta.url))
function executable(...paths){
  return paths.find(path=>{try{accessSync(path,constants.X_OK);return true}catch{return false}})
}
function installed(name){
  return executable(...[join(homedir(),'.local','bin'),...process.env.PATH.split(delimiter).filter(isAbsolute)].map(d=>join(d,name)))
}
// Read model identifiers only, in an empty directory, without project extensions.
async function piModels(command){
  const cwd=await mkdtemp(join(tmpdir(),'hive-pi-'))
  try{
    const {stdout}=await promisify(execFile)(command,['--list-models'],{cwd,timeout:8000,
      env:{...process.env,NO_COLOR:'1',PI_SKIP_VERSION_CHECK:'1',PI_OFFLINE:'1'}})
    return stdout.trim().split('\n').slice(1).flatMap(line=>{
      const [provider,model]=line.trim().split(/\s+/)
      return /^[\w.-]+$/.test(provider)&&model&&/^[\w.:/-]+$/.test(model)?[provider+'/'+model]:[]
    }).slice(0,300)
  }catch{return []}finally{await rmdir(cwd).catch(()=>{})}
}
function piVersion(file){
  if(!file)return
  try{
    for(let dir=dirname(realpathSync(file));dir!=='/';dir=dirname(dir)){
      let meta
      try{meta=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'))}catch{continue}
      if(meta.name?.endsWith('/pi-coding-agent'))return meta.version
    }
  }catch{}
}
export async function hiveBackends(root){
  const mod=await import('./vendor/agent-host/lib/vendor/agent-backends/agent-backends.mjs')
  const preset=key=>mod.ACP_PRESETS.find(spec=>spec.key===key)
  const agy=preset('agy'),pi=preset('pi')
  if(!agy||!pi)throw Error('蜂巢内核缺少 ACP 适配器')
  const piCommand=installed('pi')
  const piAdapter=executable(join(root,'pi-adapter/node_modules/.bin/pi-acp'))||pi.command
  const wb=executable(join(root,'workbuddy-cli/node_modules/.bin/codebuddy'))||installed('codebuddy')||'codebuddy'
  const specs=[
    {...agy,command:executable(join(root,'bin','agy'))||agy.command},
    {key:'workbuddy',label:'WorkBuddy',command:wb,args:['--acp'],versionArgs:['--version']},
    {...pi,command:piAdapter,env:{PI_ACP_PI_COMMAND:piSession,HIVE_PI_COMMAND:piCommand||'',PI_SKIP_VERSION_CHECK:'1'}}
  ]
  return {...mod,ACP_PRESETS:specs,createAcpBackend(spec){
    const backend=mod.createAcpBackend(spec)
    if(spec.key==='workbuddy')return {...backend,async detect(host){
      const row=await backend.detect(host)
      if(!row.installed)return row
      const status=await workBuddyStatus(spec.command,spec.args)
      return {...row,auth:status==='ok'?'ok':'missing',unavailable:status==='unavailable'}
    }}
    if(spec.key!=='pi')return backend
    return {...backend,
      async detect(host){
        if(!piCommand||!executable(piSession))return {installed:false}
        const row=await backend.detect(host)
        return {...row,version:piVersion(piCommand),modelChoices:row.installed?await piModels(piCommand):[]}
      },
      async open(target,host){
        const peer=host.mcpServers?.find(s=>s.name==='peers'&&s.trusted)
        if(!peer?.args?.[1])throw Error('Pi 未连接到当前蜂巢会话')
        // A session-specific environment keeps simultaneous rooms independent.
        const {model}=await new PeerDefaults(root).of('acp:pi')
        const env={...spec.env,HIVE_PI_PEERS:peer.args[1],HIVE_PI_MODEL:model||''}
        return mod.createAcpBackend({...spec,env}).open(target,host)
      }
    }
  }}
}
