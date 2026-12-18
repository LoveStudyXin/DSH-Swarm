import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
import {existsSync} from 'node:fs'
import {devices} from '../network.js'
import {stage} from '../vendor/tests/fixtures/room-stage.mjs'
import QR from '../vendor/qr/QRCode/index.js'

test('仅回环地址，两台独立主机使用原版协议配对、发现成员和撤销信任', {timeout:12000},async t=>{
  const play=async({agent,text,call})=>{
    if(/has an answer of their own/.test(text))return 'both ready'
    await call('work',{done:agent+' ready'})
    return 'PASS'
  }
  const a=await stage(t,['codex'],play,undefined,'node1')
  const b=await stage(t,['claude'],play,undefined,'node2')
  const [x,y]=[a,b].map(s=>devices(s.dataRoot,()=>s,{loopback:true}))
  const ip='127.0.0.1', opt={ip,confirm:true}
  try{
    await assert.rejects(x.control({ip,action:'pair'}))
    assert.equal(x.state().enabled,false)
    assert.equal(existsSync(a.dataRoot+'/gateway'),false)
    await assert.rejects(x.control({...opt,action:'join',link:'invalid'}))
    assert.equal(x.state().enabled,false)
    await x.control({...opt,action:'pair'})
    const {link}=x.state().pairing
    const q=new QR(-1,1);q.addData(link);q.make()
    assert.ok(q.getModuleCount()>20)
    await y.control({...opt,action:'join',link})
    for(let i=0;i<50&&!a.rooms.others.agents().length;i++)await sleep(60)
    assert.ok(x.state().devices[0].online)
    assert.equal(x.state().pairing,null)
    assert.ok(a.rooms.others.agents().some(m=>m.agent==='claude'))
    const remote=a.rooms.others.agents().find(m=>m.agent==='claude')
    const room=await a.rooms.open({agents:['codex',remote.id],title:'loopback',text:'status',cwd:a.dataRoot,each:true})
    const tasks=()=>[...a.room(room).board().values()]
    for(let i=0;i<70&&tasks().filter(t=>t.state==='done').length<2;i++)await sleep(60)
    assert.deepEqual(tasks().map(t=>t.result).sort(),['claude ready','codex ready'])
    assert.ok(b.sessions.size>0)
    await x.control({action:'remove',id:x.state().devices[0].id})
    assert.equal(x.state().devices.length,0)
    await y.control({action:'off'})
    await x.control({action:'off'})
    assert.equal(x.state().enabled,false)
  }finally{x.close();y.close()}
})

import {dialGateway,parseLink} from '../vendor/agent-host/lib/gateway/gateway.js'
import {generateKey} from '../vendor/agent-host/lib/gateway/noise.js'
test('模拟移动客户端走原版加密通道，验证访问令牌和后端接口', {timeout:9000},async t=>{
  const hub=await stage(t,['codex'],async()=> 'ok')
  hub.liveSessions=()=>[]
  hub.list=async()=>[{id:'codex'}]
  const svc=devices(hub.dataRoot,()=>hub,{loopback:true})
  let wire
  try{
    await svc.control({ip:'127.0.0.1',action:'pair',confirm:true})
    const {addresses,secret,publicKey}=parseLink(svc.state().pairing.link)
    const reply=await dialGateway({addresses,hostKey:Buffer.from(publicKey,'base64url'),identity:generateKey(),hello:{name:'test client',platform:'test',kind:'app',pair:secret}})
    wire=reply.wire
    const read=async token=>{
      const stream=wire.open('agents')
      stream.write('GET /dsh-go/v1/agent-backends HTTP/1.1\r\nHost: localhost\r\nAuthorization: Bearer '+token+'\r\nConnection: close\r\n\r\n')
      let data=''
      await new Promise((resolve,reject)=>{
        stream.on('data',buf=>data+=buf.toString())
        stream.once('error',reject);stream.once('close',resolve)
      })
      const [head,body]=data.split('\r\n\r\n')
      assert.equal(Buffer.byteLength(body),Number(/content-length: (\d+)/i.exec(head)[1]))
      return data
    }
    assert.match(await read('bad'),/^HTTP\/1.1 401/)
    assert.match(await read(reply.reply.token),/"id":"codex"/)
  }finally{wire?.close('done');svc.close()}
})
