import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createEngine,hiveBackends} from '../engine.js'
import {aid,name,scene,initialMembers} from '../model.js'
import {layout} from '../geometry.js'
import {PeerServer} from '../vendor/agent-host/lib/agents/peer-server.js'
import {stage} from '../vendor/tests/fixtures/room-stage.mjs'
import register from '../pi-tools.mjs'
const ids=['acp:workbuddy','acp:pi']
test('WorkBuddy 和 Pi 使用独立的命令，既有工具保留，新增成员默认不勾选',async t=>{
  const {dataRoot}=await stage(t,[],async()=> 'PASS')
  for(const [sub,exe] of [['workbuddy-cli','codebuddy'],['pi-adapter','pi-acp']]){
    const base=join(dataRoot,sub,'node_modules','.bin')
    await mkdir(base,{recursive:true})
    await writeFile(join(base,exe),'',{mode:0o700})
  }
  const {ACP_PRESETS:specs}=await hiveBackends(dataRoot)
  assert.deepEqual(specs.map(s=>s.key),['agy','workbuddy','pi'])
  assert.deepEqual(specs[1].args,['--acp'])
  assert.equal(specs[1].command,join(dataRoot,'workbuddy-cli/node_modules/.bin/codebuddy'))
  assert.equal(specs[2].command,join(dataRoot,'pi-adapter/node_modules/.bin/pi-acp'))
  assert.deepEqual(ids.map(name),['WorkBuddy','Pi'])
  const all=['acp:dsh','codex','claude','acp:agy',...ids]
  assert.deepEqual(initialMembers(all,all[0],false),all.slice(0,3))
  for(const id of ids){
    assert.deepEqual(initialMembers(all,id,true),[id])
    assert.deepEqual(initialMembers(all,id,false),[...all.slice(0,3),id])
    assert.equal(aid(id+'@host'),id.slice(4))
  }
  const devices=scene([],all.map(id=>({id,installed:true})),false)
  for(const [w,h] of [[195,299],[345,634],[490,570],[815,712]]){
    const {groups:[group],r}=layout(w,h,devices)
    assert.equal(group.cells.length,7)
    assert.ok(group.cells.every(p=>p.x>=r&&p.x<=w-r&&p.y>=r&&p.y<=h-r))
  }
})
test('Pi 扩展使用本次会话的本机通道，任务返回值可回传，旧会话失效',async t=>{
  const {dataRoot}=await stage(t,[],async()=> 'PASS')
  const server=new PeerServer({call:async(key,tool,args)=>[key,tool,args.done].join('/')},dataRoot)
  const lent=await server.lend()
  const tools=new Map()
  try{
    lent.bind('pi/first')
    process.env.HIVE_PI_PEERS=lent.server.args[1]
    register({registerTool:x=>tools.set(x.name,x)})
    assert.equal(process.env.HIVE_PI_PEERS,undefined)
    assert.deepEqual([...tools.keys()],['peers','send','wait','hive_read','work'])
    const call=()=>tools.get('work').execute('test',{done:'ok'})
    assert.equal((await call()).content[0].text,'pi/first/work/ok')
    lent.end()
    await assert.rejects(call(),/not found/)
  }finally{await server.close()}
})
test('两个模拟成员通过蜂巢提交独立结果，拒绝免审批模式',async t=>{
  const fake=await stage(t,ids,async({agent,text,call})=>{
    if(/has an answer of their own/.test(text))return 'both ready'
    await call('work',{done:agent+' ready'})
    return 'PASS'
  })
  const e=createEngine(fake.dataRoot,{work:fake.dataRoot,makeHub:()=>({
    rooms:fake.rooms,list:async({only})=>ids.filter(id=>only.includes(id)).map(id=>({id,installed:true,auth:'unknown'})),dispose:async()=>{}
  })})
  const create=modes=>e.request({op:'create',nonce:randomUUID(),agents:ids,goal:'status',each:true,modes,confirm:true})
  try{
    for(const id of ids)await assert.rejects(create({[id]:'bypassPermissions'}),/权限/)
    const s=await create({})
    assert.equal(s.network.enabled,false)
    await fake.settle()
    const r=(await e.request({op:'state'})).rooms[0]
    assert.deepEqual(r.tasks.map(t=>t.result).sort(),ids.map(id=>id+' ready').sort())
    const map=scene([r],s.catalog,false)
    for(const id of ids)assert.equal(map[0].cells.find(c=>c.catalogId===id).room,r.id)
  }finally{await e.close()}
})

import {workBuddyStatus} from '../workbuddy.js'
import {roomState} from '../engine.js'
test('WorkBuddy 握手成功仍需检查空会话认证，不发送 prompt',async()=>{
  for(const [response,status] of [[{error:{code:-32000}},'missing'],[{result:{sessionId:'test'}},'ok'],[{error:{code:-32603}},'unavailable']]){
    const script=`require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
      const {id,method}=JSON.parse(line)
      if(!['initialize','session/new'].includes(method))process.exit(1)
      console.log(JSON.stringify({id,...(id===1?{result:{protocolVersion:1}}:${JSON.stringify(response)})}))
    })`
    assert.equal(await workBuddyStatus(process.execPath,['-e',script]),status)
  }
})
test('独立作答时登录失败不会计作已交答案',async t=>{
  const fake=await stage(t,ids,async({agent,call})=>{
    if(agent===ids[1])throw Error('Login required')
    await call('work',{done:'ok'});return 'PASS'
  })
  await fake.rooms.open({agents:ids,each:true,text:'test',cwd:fake.dataRoot})
  await fake.settle()
  const [room]=roomState(fake.rooms)
  assert.equal(room.tasks.filter(x=>x.state==='failed').length,1)
  assert.equal(room.tasks.filter(x=>x.state==='done').length,1)
  assert.ok(room.events.some(e=>e.message==='未能提交答案'))
})
test('权限回复后立刻刷新不会重复显示同一请求，下一条仍要审批',async t=>{
  const fake=await stage(t,ids,async()=> 'ok')
  const room=await fake.rooms.open({agents:ids,text:'test',cwd:fake.dataRoot})
  await fake.settle()
  const member=roomState(fake.rooms)[0].members.find(m=>m.agent===ids[0]).id
  const key='workbuddy/test'
  const ask={kind:'permission',title:'DeferExecuteTool',id:'A',options:[{kind:'allow-once',id:'1'}]}
  const input={toolName:'mcp__peers__work',params:{done:'ok'}}
  fake.rooms.feedOf('s/'+key).append({type:'permission.request',request:{requestId:'A',input}})
  const publish=a=>fake.rooms.feedOf('hive').append({here:{sessions:[{room,key,seat:member,asks:[a]}]}})
  publish(ask)
  let count=0
  const e=createEngine(fake.dataRoot,{makeHub:()=>({rooms:fake.rooms,list:async()=>[],answerAsk:async()=>count++,dispose:async()=>{}})})
  const read=s=>s.rooms[0].members.find(m=>m.id===member).asks
  const send=()=>e.request({op:'ask',room,member,ask:'A',option:'1',nonce:randomUUID()})
  try{
    assert.match(read(await e.request({op:'state'}))[0].text,/mcp__peers__work/)
    assert.equal(read(await send()).length,0)
    assert.equal(read(await e.request({op:'state'})).length,0)
    await assert.rejects(send(),/已结束/)
    publish({...ask,id:'B'})
    assert.equal(read(await e.request({op:'state'}))[0].id,'B')
    assert.equal(count,1)
  }finally{await e.close()}
})

import {AgentHub} from '../vendor/agent-host/lib/agents/hub.js'
import {setTimeout as sleep} from 'node:timers/promises'
test('Pi 的启动信息不会占用回合，首条任务和后续文本均可抵达',async t=>{
  const {dataRoot}=await stage(t,[],async()=> 'PASS')
  const mod=await import('../vendor/agent-host/lib/vendor/agent-backends/agent-backends.mjs')
  const fake=String.raw`
    const send=x=>console.log(JSON.stringify({jsonrpc:'2.0',...x}))
    const sessionId='local-test', startupInfo='pi v1.9.1\n---\n'
    const chunk=text=>send({method:'session/update',params:{sessionId,update:{
      sessionUpdate:'agent_message_chunk',content:{type:'text',text}
    }}})
    require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
      const {id,method}=JSON.parse(line)
      if(method==='initialize')send({id,result:{protocolVersion:1,agentCapabilities:{}}})
      else if(method==='session/new'){
        send({id,result:{sessionId,_meta:{piAcp:{startupInfo}}}})
        chunk(startupInfo)
      }else if(method==='session/prompt'){
        chunk('local-only')
        chunk(startupInfo)
        send({id,result:{stopReason:'end_turn'}})
      }else if(id!==undefined)send({id,error:{code:-32601,message:'unknown'}})
    })`
  const hub=new AgentHub({peers:[],dataRoot,appVersion:'2.1.0',load:async()=>({...mod,
    ACP_PRESETS:[{key:'pi',label:'Pi',command:process.execPath,args:['-e',fake]}]})})
  try{
    await hub.rooms.ready
    await hub.rooms.open({agents:['acp:pi'],cwd:dataRoot,text:'offline'})
    let events=[]
    for(let i=0;i<100;i++){
      await sleep(25)
      const sess=hub.liveSessions()[0]
      if(!sess)continue
      events=[...hub.node.feed('s/'+sess.key).entries.values()].map(x=>x[1])
      if(events.some(e=>e.type==='turn.end'))break
    }
    assert.deepEqual(events.filter(e=>['turn.start','turn.end'].includes(e.type)).map(e=>e.type),['turn.start','turn.end'])
    assert.equal(events.filter(e=>e.type==='user.message').length,1)
    assert.match(JSON.stringify(events.filter(e=>e.type==='assistant.message')),/local-only.*pi v1\.9\.1/)
  }finally{await hub.dispose()}
})
