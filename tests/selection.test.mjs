import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {writeFile,readFile} from 'node:fs/promises'
import {stage} from '../vendor/tests/fixtures/room-stage.mjs'
import {createEngine} from '../engine.js'
import {applySelection,validate} from '../choices.js'
const ids=['acp:dsh','codex','claude','acp:agy','acp:workbuddy','acp:pi']
const levels=[{id:'low'},{id:'high'}]
const opts={models:[{id:'first'},{id:'second'}],model:'first',levels,effort:'low'}
const selected={model:'second',effort:'high'}
function fixture(f){
 const active=new Map()
 const hub={rooms:f.rooms,peerDefaults:{of:async()=>({})},list:async()=>ids.map(id=>({id,installed:true})),dispose:async()=>{},
  selection:key=>{
    if(!f.sessions.has(key))return
    if(!active.has(key))active.set(key,{model:'first',effort:'low',levels})
    return active.get(key)
  },
  capabilities:async key=>({models:{current:hub.selection(key).model,options:opts.models},effort:{current:hub.selection(key).effort,levels}}),
  setModel:async(k,v)=>{hub.selection(k).model=v},
  setEffort:async(k,v)=>{hub.selection(k).effort=v}}
 const engine=createEngine(f.dataRoot,{work:f.dataRoot,makeHub:()=>hub})
 return {hub,engine,send:(op,p={})=>engine.request({op,nonce:randomUUID(),...p})}
}
for(const each of [false,true])test('空项目保存后重开，不唤醒任何成员，首次发送保留'+(each?'独立作答':'分工'),async t=>{
 const agents=ids.slice(0,2), f=await stage(t,agents,async()=> 'PASS')
 await writeFile(f.dataRoot+'/hive/options.json',JSON.stringify(Object.fromEntries(agents.map(id=>[id,opts]))))
 const {send,engine}=fixture(f)
 const base={title:'项目甲',goal:'',agents,empty:true,first:['codex'],confirm:true,each,selections:{codex:selected}}
 await assert.rejects(send('create',{...base,goal:'hidden task'}))
 await assert.rejects(send('create',{...base,title:' '}))
 const {selected:room,rooms}=await send('create',base)
 assert.equal(rooms[0].empty,true)
 assert.equal(rooms[0].events.length,0)
 assert.equal(rooms[0].tasks.length,0)
 await f.settle()
 assert.equal(f.sessions.size,0)
 await engine.close()
 await f.rooms.dispose()
 const called=[]
 const again=await stage(t,agents,async({agent,call,text})=>{
   called.push(agent)
   if(each&&!text.includes('has an answer of their own'))await call('work',{done:'ok'})
   return 'OK'
 },f.dataRoot)
 const x=fixture(again)
 let state=await x.send('state')
 assert.equal(state.rooms[0].title,'项目甲')
 assert.equal(state.rooms[0].empty,true)
 assert.deepEqual(state.rooms[0].members.find(m=>m.id==='codex').selection,selected)
 await x.send('member',{room,member:'dsh',confirm:true,...selected})
 await again.settle()
 assert.equal(again.sessions.size,0)
 await x.send('say',{room,text:'首条需求'})
 await again.settle()
 state=await x.send('state')
 assert.equal(state.rooms[0].empty,false)
 assert.equal(state.rooms[0].events.filter(e=>e.by==='you'&&e.kind==='say').length,1)
 if(each)assert.equal(new Set(called).size,2)
 else assert.equal(called[0],'codex')
 await x.engine.close()
})
test('六个成员独立选择，本群切换不改历史消息、其他群或全局设置',async t=>{
 const f=await stage(t,ids,async()=> '回复')
 await writeFile(f.dataRoot+'/hive/options.json',JSON.stringify(Object.fromEntries(ids.map(id=>[id,opts]))))
 const {engine,send}=fixture(f)
 const base={goal:'任务',agents:ids,first:ids,confirm:true,selections:Object.fromEntries(ids.map(id=>[id,selected]))}
 const {selected:room}=await send('create',base)
 await f.settle()
 const first=(await send('state')).rooms[0]
 assert.equal(first.members.filter(m=>m.live&&m.selection.model==='second'&&m.selection.effort==='high').length,6)
 assert.ok(first.events.some(e=>e.by==='codex'&&e.selection?.model==='second'))
 const req={room,member:'codex',model:'first',effort:'low',confirm:true}
 await assert.rejects(send('member',{...req,confirm:false}))
 await assert.rejects(send('member',{...req,effort:'invalid'}))
 const after=(await send('member',req)).rooms[0]
 assert.equal(after.members.find(m=>m.id==='codex').selection.model,'first')
 assert.ok(after.events.some(e=>e.by==='codex'&&e.selection?.model==='second'))
 const second=await send('create',{...base,empty:true,title:'另一项目',goal:''})
 assert.equal(second.rooms.find(x=>x.id===second.selected).members.find(m=>m.id==='codex').selection.model,'second')
 await assert.rejects(readFile(f.dataRoot+'/hive/defaults.json'),{code:'ENOENT'})
 await engine.close()
})
test('切换遇到拒绝、忙碌或推理不兼容时不误报成功',async()=>{
 const current={model:'first',effort:'low',levels}
 const h={selection:()=>({...current}),setModel:async(_,id)=>{current.model=id},setEffort:async()=>{}}
 await assert.rejects(applySelection(h,'s',selected),/未确认/)
 assert.equal(current.model,'first')
 current.busy=true
 await assert.rejects(applySelection(h,'s',selected),/工作/)
 assert.throws(()=>validate({...opts,models:[{id:'second',levels:[]}]},selected))
})
