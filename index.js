import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {homedir} from 'node:os'
import {join,dirname,isAbsolute,delimiter} from 'node:path'
import {accessSync,constants} from 'node:fs'
import {bundledClaude} from './vendor/agent-host/lib/agents/claude-sdk.js'

export const name='dsh-local-hive'
export const inject=['webServer']
const urlPath='/local-hive/v1'
export function launch() {
  const root=join(homedir(),'.dsh','local-plugins',name,'runtime')
  const dirs=['/usr/local/bin','/opt/homebrew/bin',join(homedir(),'.local','bin'),join(homedir(),'.volta','bin'),'/usr/bin',...(process.env.PATH||'').split(delimiter)].filter(isAbsolute)
  const node=dirs.map(d=>join(d,process.platform==='win32'?'node.exe':'node')).find(p=>{try{accessSync(p,constants.X_OK);return true}catch{return false}})
  if(!node)throw Error('需要安装 Node.js 22 或更高版本')
  const env={...process.env}
  // The older CLI on PATH does not answer the SDK's effort control request.
  const cli=bundledClaude(root)
  if(cli)env.CLAUDE_CODE_EXECUTABLE=cli
  for (const k of ['ELECTRON_RUN_AS_NODE','NODE_OPTIONS','NODE_PATH','NODE_CHANNEL_FD','DSH_PROFILE'])delete env[k]
  env.PATH=[dirname(node),...dirs,'/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin','/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS','/Applications/Codex.app/Contents/Resources','/bin'].join(delimiter)
  const proc=fork(fileURLToPath(new URL('worker.js',import.meta.url)),[root],{
    execPath:node,execArgv:[],cwd:homedir(),env,stdio:['ignore','ignore','ignore','ipc']
  })
  const pending=new Map()
  let seq=0
  const stop=()=>{for(const p of pending.values())p.reject(Error('蜂巢进程已停止，请刷新。'));pending.clear()}
  proc.on('exit',stop);proc.on('error',stop)
  proc.on('message',({id,result,error})=>{
    const p=pending.get(id);if(!p)return
    pending.delete(id);if(error)p.reject(Error(error));else p.resolve(result)
  })
  return {
    get alive(){return proc.connected},
    async request(body){
      if(pending.size>=12)throw Error('蜂巢正在处理其他请求')
      const id=++seq
      let timer
      try{return await new Promise((resolve,reject)=>{
        pending.set(id,{resolve,reject})
        timer=setTimeout(()=>reject(Error('响应超时，请刷新检查结果，避免重复发起。')),45000)
        proc.send({id,body},err=>{if(err)reject(Error('无法连接本机蜂巢'))})
      })}finally{clearTimeout(timer);pending.delete(id)}
    },
    dispose(){if(proc.connected)proc.disconnect();stop()}
  }
}
const isLoopback=addr=>!addr||addr==='127.0.0.1'||addr==='::1'||addr==='::ffff:127.0.0.1'
const hasSessionCookie=cookie=>/(?:^|;\s*)(?:dsh-desktop-session|dsh-auth-[A-Za-z0-9_-]+)=/.test(cookie||'')
const sameOrigin=(origin,host)=>{
  if(!origin)return true
  try{return !host||new URL(origin).host===host}catch{return false}
}
export function route(request){
  return {kind:'exact',path:urlPath,auth:'required',async handler(req,res,peer){
    const send=(status,payload)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(payload))}
    const peerOk=peer?.principal?peer.principal.kind==='owner':isLoopback(req.socket?.remoteAddress)&&sameOrigin(req.headers.origin,req.headers.host)&&req.headers['sec-fetch-site']!=='cross-site'
    if(!peerOk||peer?.signal?.aborted||!hasSessionCookie(req.headers.cookie))return send(403,{error:'仅支持已登录的 DSH 桌面端'})
    if(req.method!=='POST'||req.headers['x-local-hive']!=='1'||req.headers['content-type']?.split(';')[0]!=='application/json')return send(400,{error:'无效请求'})
    try{
      const chunks=[];let n=0
      for await(const c of req){n+=c.length;if(n>4*1024*1024)return send(413,{error:'消息太长，请分段发送'});chunks.push(Buffer.from(c))}
      const body=JSON.parse(Buffer.concat(chunks).toString('utf8'))
      if(typeof body?.op!=='string')return send(400,{error:'请选择操作'})
      const value=await request(body);send(200,value)
    }catch(e){send(400,{error:e instanceof SyntaxError?'请求格式错误':String(e.message||'操作失败').slice(0,450)})}
  }}
}
export function apply(ctx){
  let child
  ctx.effect(()=>{
    const unregister=ctx.webServer.register(route(body=>{
      if(!child?.alive)child=launch()
      return child.request(body)
    }))
    return ()=>{unregister();child?.dispose()}
  },'蜂巢 · 本机桌面连接')
}
