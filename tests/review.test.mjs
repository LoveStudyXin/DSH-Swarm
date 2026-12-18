import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {stage} from '../vendor/tests/fixtures/room-stage.mjs'
import {createEngine,sessionTrace} from '../engine.js'

test('按轮次独立派题、切换汇总人、普通群聊单独汇总',async t=>{
  const agents=['acp:dsh','codex'], prompts=[]
  const gate=Promise.withResolvers()
  const f=await stage(t,agents,async({text,agent,call})=>{
    if(text.startsWith('Everybody in')){prompts.push({agent,text});return '合并结果'}
    if(text.startsWith('Summarize ONLY')){prompts.push({agent,text});await gate.promise;return '补充汇总'}
    if(text.startsWith('The person says'))return '跟进 '+agent
    await call('work',{done:(text.includes('第二题')?'第二份':'第一份')+agent+'x'.repeat(4200)})
    return 'PASS'
  })
  const engine=createEngine(f.dataRoot,{work:f.dataRoot,makeHub:()=>({rooms:f.rooms,list:async()=>agents.map(id=>({id,installed:true})),dispose:async()=>{}})})
  const send=(op,p)=>engine.request({op,nonce:randomUUID(),...p})
  const {selected:room}=await send('create',{agents,goal:'第一题',each:true,leader:'codex',focus:'维度一',confirm:true})
  const state=async()=>{await f.settle();return (await send('state')).rooms[0]}
  const first=await state()
  assert.ok(first.completed)
  assert.equal(prompts[0].agent,'codex')
  assert.match(prompts[0].text,/维度一/)
  assert.ok(first.tasks.every(t=>t.result.length>4200))
  await assert.rejects(send('review',{room,leader:'other',confirm:true}))
  await send('review',{room,leader:'dsh',focus:'维度二',confirm:true})
  await send('round',{room,round:1,text:'第二题'})
  const second=await state()
  assert.equal(second.round,2)
  assert.equal(second.tasks.length,2)
  assert.equal(second.events.filter(e=>e.summary).length,2)
  assert.equal(prompts[1].agent,'acp:dsh')
  assert.match(prompts[1].text,/维度二/)
  assert.doesNotMatch(prompts[1].text,/第一份/)
  await assert.rejects(send('round',{room,round:1,text:'重复'}))
  await send('say',{room,text:'另外的问题'})
  const chat=await state()
  assert.equal(prompts.length,2)
  const question=chat.events.find(e=>e.message==='另外的问题').id
  const replies=chat.events.filter(e=>e.message.startsWith('跟进')).map(e=>e.id)
  assert.equal(replies.length,2)
  const body={room,question,leader:'codex',replies,confirm:true}
  await assert.rejects(send('recap',{...body,replies:[question]}))
  const live=await send('recap',body)
  gate.resolve()
  const active=live.rooms[0].reviews.at(-1)
  assert.equal(active.state,'doing')
  assert.equal(active.who,'codex')
  assert.equal(live.rooms[0].tasks.length,2)
  const end=await state()
  assert.equal(prompts.length,3)
  const review=end.reviews.at(-1)
  assert.equal(review.id,active.id)
  assert.equal(review.state,'done')
  assert.equal(review.event,end.events.at(-1).id)
  assert.equal(review.round,2)
  assert.deepEqual(review.source.replies,replies)
  assert.ok(end.events.find(e=>e.message==='补充汇总'&&e.summary&&e.recap.replies.length===2))
  await engine.close()
})
test('活动只传回工具名和状态，排除原始输入输出和推理',()=>{
  assert.deepEqual(sessionTrace([{type:'tool.call',name:'read',argsJson:'secret',callId:'a'},{type:'tool.result',callId:'a',output:'secret'},{type:'assistant.delta',text:'secret'}]),['调用 · read','返回 · read'])
})

test('没有正文不标记为已汇总，允许更换汇总人后明确重试',async t=>{
  const agents=['acp:dsh','codex']
  const f=await stage(t,agents,async({text,agent,call})=>{
    if(text.startsWith('Everybody in'))return agent==='codex'?'有效总结':'PASS'
    await call('work',{done:'ok'})
    return 'PASS'
  })
  const engine=createEngine(f.dataRoot,{work:f.dataRoot,makeHub:()=>({rooms:f.rooms,list:async()=>agents.map(id=>({id,installed:true})),dispose:async()=>{}})})
  const send=(op,p)=>engine.request({op,nonce:randomUUID(),...p})
  const {selected:room}=await send('create',{agents,goal:'问题',each:true,confirm:true})
  await f.settle()
  assert.equal((await send('state')).rooms[0].completed,false)
  assert.equal((await send('state')).rooms[0].reviews.at(-1).state,'failed')
  await send('review',{room,leader:'codex',confirm:true})
  await f.settle()
  assert.equal((await send('state')).rooms[0].completed,false)
  await send('retryReview',{room,round:1,confirm:true})
  await f.settle()
  assert.equal((await send('state')).rooms[0].completed,true)
  await assert.rejects(send('retryReview',{room,round:1,confirm:true}))
  await engine.close()
})
