import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {Readable} from 'node:stream'
import {setTimeout as sleep} from 'node:timers/promises'
import {createEngine,roomState} from '../engine.js'
import {demo} from './driver.mjs'
import {stage} from '../vendor/tests/fixtures/room-stage.mjs'
import {route} from '../index.js'

for(const each of [true,false])test(each?'各想各的':'分工做',async t=>{
  const d=await demo(each,0)
  t.after(()=>d.close())
  let r
  for(let i=0;i<120;i++){[r]=roomState(d.rooms);if(r.done)break;await sleep(10)}
  assert.equal(r.done,true)
  assert.equal(r.each,each)
  assert.equal(r.tasks.length,3)
  assert.equal(new Set(r.tasks.map(t=>t.who)).size,3)
  assert.ok(r.tasks.every(t=>t.result&&t.state==='done'))
  assert.ok(r.events.some(e=>e.message.includes(each?'按渠道对比流量':'建议先按渠道排查')))
  const takes=r.events.filter(e=>e.message.includes(each?'开始独立作答':'认领'))
  assert.deepEqual(takes.map(e=>e.by).sort(),['claude','codex','dsh'])
})
test('模拟成员走真实建群、暂停与继续接口，拦截未确认、重复与越界操作',async t=>{
  const ids=['acp:dsh','codex','claude']
  const fake=await stage(t,ids,async()=> '收到')
  const engine=createEngine(fake.dataRoot,{work:fake.dataRoot,makeHub:()=>({
    rooms:fake.rooms,list:async()=>ids.map(id=>({id,auth:id==='claude'?'missing':'ok',installed:true})),dispose:async()=>{}
  }),speed:0})
  const send=(op,p)=>engine.request({op,nonce:randomUUID(),...p})
  const fields={agents:ids.slice(0,2),goal:'写个周报',confirm:true}
  await assert.rejects(send('create',{...fields,confirm:false}))
  await assert.rejects(send('create',{...fields,agents:ids}))
  await assert.rejects(send('create',{...fields,agents:['codex','codex']}))
  assert.equal(fake.sessions.size,0)
  const nonce=randomUUID()
  const [a,b]=await Promise.all([send('create',{...fields,nonce}),send('create',{...fields,nonce})])
  const room=a.selected
  assert.equal(room,b.selected)
  await fake.settle()
  assert.equal((await send('state')).rooms.length,1)
  await assert.rejects(send('say',{room,to:'stranger',text:'hi'}))
  assert.equal((await send('stop',{room})).rooms[0].paused,true)
  assert.equal((await send('say',{room,text:'继续'})).rooms[0].paused,false)
  await fake.settle()
  await assert.rejects(send('demo',{each:true}))
  await sleep(100)
  await engine.close()
})
test('必须从已认证桌面端提交',async()=>{
  let count=0
  const r=route(async b=>{count++;return {op:b.op}})
  const check=async(peer,cookie,header='1',extra={})=>{
    const req=Readable.from([Buffer.from('{"op":"state"}')])
    req.method='POST'
    req.headers={cookie,'x-local-hive':header,'content-type':'application/json',host:'127.0.0.1:3080',...extra.headers}
    if(extra.remoteAddress)req.socket={remoteAddress:extra.remoteAddress}
    let status
    await r.handler(req,{writeHead:v=>{status=v},end:()=>{}},peer)
    return status
  }
  assert.equal(await check({principal:{kind:'owner'}},''),403)
  assert.equal(await check({principal:{kind:'guest'}},'dsh-desktop-session=test'),403)
  assert.equal(await check({principal:{kind:'owner'}},'dsh-desktop-session=test','0'),400)
  assert.equal(await check({principal:{kind:'owner'}},'dsh-desktop-session=test'),200)
  assert.equal(await check({principal:{kind:'owner'}},'dsh-auth-a1b2c3=test'),200)
  assert.equal(await check(undefined,'dsh-auth-a1b2c3=test','1',{remoteAddress:'127.0.0.1',headers:{origin:'http://127.0.0.1:3080','sec-fetch-site':'same-origin'}}),200)
  assert.equal(await check(undefined,'dsh-auth-a1b2c3=test','1',{remoteAddress:'192.168.1.9'}),403)
  assert.equal(await check(undefined,'dsh-auth-a1b2c3=test','1',{remoteAddress:'127.0.0.1',headers:{origin:'https://evil.example'}}),403)
  assert.equal(await check(undefined,'','1',{remoteAddress:'127.0.0.1'}),403)
  assert.equal(count,3)
})

import {readFile, readdir} from 'node:fs/promises'
import {join} from 'node:path'
test('真实读写临时附件，模拟模型，检查单聊、权限、任务指派与目录确认',async t=>{
  const ids=['acp:dsh','codex']
  const fake=await stage(t,ids,async()=> '收到')
  const engine=createEngine(fake.dataRoot,{work:fake.dataRoot,makeHub:()=>({
    rooms:fake.rooms,list:async()=>ids.map(id=>({id,auth:'ok',installed:true})),dispose:async()=>{}
  })})
  const send=(op,p)=>engine.request({op,nonce:randomUUID(),...p})
  const files=[{name:'../测试.txt',mediaType:'text/plain',data:Buffer.from('附件内容').toString('base64')}]
  const fields={agents:ids,goal:'附件校验',confirm:true,files,folder:fake.dataRoot}
  try{
    await assert.rejects(send('create',fields),/工作目录/)
    fields.folderConfirm=true
    await assert.rejects(send('create',{...fields,modes:{codex:'full-access'}}),/权限/)
    await assert.rejects(send('create',{...fields,files:[...files,...files,...files,...files,...files,...files,...files]}))
    const group=await send('create',fields)
    const room=group.selected
    await fake.settle()
    assert.equal(group.network.enabled,false)
    const dir=(await readdir(fake.dataRoot)).find(name=>name.startsWith('蜂巢附件-'))
    assert.equal(await readFile(join(fake.dataRoot,dir,'1-测试.txt'),'utf8'),'附件内容')
    assert.ok(group.rooms[0].events.some(e=>e.start&&e.attachments?.length))
    const post=await send('say',{room,text:'',files})
    assert.ok(post.rooms[0].events.some(e=>e.message==='请查看附件。'&&e.attachments?.length))
    const file=post.rooms[0].events.findLast(e=>e.attachments?.length)?.attachments[0]
    assert.ok(file?.id)
    assert.equal((await send('file',{room,file:file.id})).file.data,files[0].data)
    await assert.rejects(send('file',{room,file:'unknown'}))
    await assert.rejects(send('file',{room,path:'../测试.txt',task:'bad'}))
    const add=await send('add',{room,text:'检查数据'})
    const task=add.rooms[0].tasks.find(t=>t.title==='检查数据')
    const to=add.rooms[0].members.find(m=>m.id!==task.who).id
    const assign=await send('assign',{room,to,task:task.id})
    assert.equal(assign.rooms[0].tasks.find(t=>t.id===task.id).who,to)
    await assert.rejects(send('mode',{room,member:'codex',mode:'auto'}))
    await fake.settle()
    const single=await send('create',{...fields,agents:['acp:dsh'],solo:true,files:[]})
    assert.equal(single.rooms.find(r=>r.id===single.selected).members.length,1)
    await fake.settle()
  }finally{await engine.close()}
})

import {PeerDefaults} from '../vendor/agent-host/lib/agents/peer-defaults.js'
test('本机成员的默认设置需确认并在重新读盘后保留，拒绝免审批',async t=>{
  const fake=await stage(t,['codex'],async()=> '收到')
  const peerDefaults=new PeerDefaults(fake.dataRoot)
  const e=createEngine(fake.dataRoot,{makeHub:()=>({rooms:fake.rooms,peerDefaults,keepPeerDefaults:x=>peerDefaults.keep(x),list:async()=>[{id:'codex',installed:true,auth:'ok'}],dispose:async()=>{}})})
  const save=fields=>e.request({op:'defaults',agent:'codex',nonce:randomUUID(),mode:'plan',model:'test',effort:'low',...fields})
  try{
    await assert.rejects(save({}))
    await assert.rejects(save({confirm:true,mode:'full-access'}))
    const s=await save({confirm:true})
    const actual=await new PeerDefaults(fake.dataRoot).of('codex')
    assert.equal(actual.mode,'plan')
    assert.deepEqual(actual,s.catalog.find(a=>a.id==='codex').defaults)
  }finally{await e.close()}
})
