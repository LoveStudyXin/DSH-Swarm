// One AgentHub for the desktop, the upstream Noise gateway, and paired devices.
// No sockets or identities are created until a person explicitly enables pairing.
import {networkInterfaces} from 'node:os'
import {createServer} from 'node:http'
import {isIPv4} from 'node:net'
import {once} from 'node:events'
import {randomBytes,timingSafeEqual} from 'node:crypto'
import {Gateway,parseLink} from './vendor/agent-host/lib/gateway/gateway.js'
import {createAgentRoutes,AGENTS_CHANNEL_PATH} from './vendor/agent-host/lib/agents/routes.js'
const privateIP=s=>isIPv4(s)&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(s)
const interfaces=()=>Object.entries(networkInterfaces()).flatMap(([name,rows])=>rows.filter(x=>!x.internal&&privateIP(x.address)).map(x=>({name,ip:x.address})))
export function devices(root,getHub,{loopback=false}={}){
  let gate,server,routes,host
  function state(){
    const g=gate?.state()
    return {enabled:!!gate,host,interfaces:loopback?[{name:'test',ip:'127.0.0.1'}]:interfaces(),listening:!!g?.listening,addresses:g?.addresses||[],devices:g?.devices||[],pairing:g?.pairing||null}
  }
  function close(){
    gate?.close();routes?.dispose();server?.closeAllConnections();server?.close()
    gate=server=routes=host=undefined
  }
  async function start(ip){
    if(!state().interfaces.some(i=>i.ip===ip))throw Error('请选择当前可用的局域网地址')
    const token=randomBytes(32).toString('base64url')
    const valid=req=>{
      const buf=Buffer.from(req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1] || (req.headers.cookie||'').match(/(?:^|;\s*)dsh-go-agents-auth=([^;]+)/)?.[1]||'')
      return buf.length===token.length&&timingSafeEqual(buf,Buffer.from(token))&&(!req.headers.origin||req.headers.origin==='http://'+req.headers.host)
    }
    function send(res,status,body){
      const bytes=Buffer.from(JSON.stringify(body))
      res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','content-length':bytes.length})
      res.end(bytes)
    }
    routes=createAgentRoutes({send,getHub})
    server=createServer(async(req,res)=>{
      try{
        if(!valid(req))return send(res,401,{})
        const url=new URL(req.url,'http://localhost')
        if(url.pathname==='/')return send(res,200,{name:'dsh-go-agent-host',version:'0.1.0'})
        if(!await routes.handle(req,res,url.pathname,url))send(res,404,{})
      }catch{res.destroy()}
    })
    server.on('upgrade',(req,socket,head)=>{
      if(!valid(req)||req.url.split('?')[0]!==AGENTS_CHANNEL_PATH)return socket.destroy()
      routes.upgrade(req,socket,head)
    })
    server.listen(0,'127.0.0.1')
    await once(server,'listening')
    host=ip
    gate=new Gateway({dataRoot:root,version:'0.1.0',token:()=>token,node:()=>getHub().node,
      dsh:{endpoint:async()=>null},target:()=>({host:'127.0.0.1',port:server.address().port}),
      discovery:loopback?{targets:[]}:{},listen:{host,discoveryPort:loopback?null:47115}})
    getHub().rooms.look()
  }
  async function apply(b){
    if(b.action==='off'){close();return}
    if(!gate){
      if(b.confirm!==true||!['pair','join','enable'].includes(b.action))throw Error('请先确认开启局域网连接')
      try{await start(b.ip)}catch(e){close();throw e}
    }
    if(b.action==='pair'){
      if(b.confirm!==true)throw Error('请确认生成一次性配对码')
      gate.cancel()
      const result=await gate.pair()
      if(!result.listening||!result.addresses.length){gate.cancel();throw Error('当前地址无法监听，请切换网络后重试')}
    }else if(b.action==='cancel')gate.cancel()
    else if(b.action==='remove')gate.remove(b.id)
    else if(b.action==='join'){
      if(b.confirm!==true||typeof b.link!=='string'||b.link.length>2048)throw Error('请确认加入受信任的电脑')
      const {addresses}=parseLink(b.link)
      const safe=addresses.filter(a=>{const [ip,p,...rest]=a.split(':');return !rest.length&&(loopback?ip==='127.0.0.1':privateIP(ip))&&/^\d{1,5}$/.test(p)&&+p>0&&+p<=65535})
      if(!safe.length)throw Error('配对链接没有可用的内网地址')
      const url=new URL(b.link);url.searchParams.set('a',safe.slice(0,5).join(','))
      await gate.join(url.href)
    }else if(b.action!=='enable')throw Error('不支持的设备操作')
  }
  async function control(b){
    const active=!!gate
    try{await apply(b)}catch(error){if(!active)close();throw error}
  }
  return {state,control,close}
}
