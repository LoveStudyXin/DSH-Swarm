import {test} from 'node:test'
import assert from 'node:assert/strict'
import {activeMember,blockers,chronicle,reviewRows} from '../board.js'
import {scene,rewind} from '../model.js'
import {layout} from '../geometry.js'

test('旧版追加按来源匹配，中断、暂停和失败均不冒充已完成',()=>{
  const source={question:'p',replies:['a','b']}
  const req={id:'s',to:['codex'],recapRequest:source}
  const answer={id:'c',say:'reply',by:'codex',recap:source}
  assert.equal(reviewRows([req])[0].state,'interrupted')
  assert.equal(reviewRows([req,{paused:true}])[0].state,'paused')
  assert.equal(reviewRows([req,{trouble:'error',by:'codex'}])[0].state,'failed')
  assert.equal(reviewRows([req,answer])[0].event,'c')
  assert.equal(reviewRows([req,{...answer,recap:{...source,replies:['a']}}])[0].state,'interrupted')
  const rows=reviewRows([req,{...req,id:'t'},{...answer,recap:{...source,requestId:'s'}}],{recaps:['t']})
  assert.deepEqual(rows.map(x=>x.state),['done','doing'])
  assert.equal(activeMember({reviews:rows,members:[],round:0}),'codex')
})
test('同一工具同时在多群工作，保留各自会话并适配布局',()=>{
  const rooms=Array.from({length:12},(_,i)=>({id:String(i),tasks:[],members:[{agent:'codex',id:'codex',busy:true}]}))
  const devices=scene(rooms,[{id:'codex',installed:true}])
  assert.equal(devices[0].cells.length,13)
  const {cells}=layout(480,640,devices).groups[0]
  assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,13)
  assert.ok(layout(0,0,devices).r>0)
})
test('工作和发言分开聚合，长间隔和无人处理可见',()=>{
  const rows=chronicle([{time:1,kind:'say'},{time:300001,kind:'say'},{time:300002,kind:'note'},{time:2100002,kind:'note'}])
  assert.deepEqual(rows.map(r=>r.items.length),[1,1,2])
  assert.equal(rows[0].gap,'30 分钟')
  const room={tasks:[{state:'open'}],members:[],updated:1}
  assert.equal(blockers(room,90000).length,0)
  assert.equal(blockers(room,90001).length,1)
})
test('回放按指定时刻重建上一轮，不泄露后一轮任务和活动',()=>{
  const history=[{open:{each:true}},{say:true,start:true},{add:{id:'one',title:'1'}},{task:'one',on:'3',change:{state:'doing',who:'c'}},{task:'one',on:'4',change:{state:'done'}},{say:true,start:true},{add:{id:'two',title:'2'}}].map((e,i)=>({...e,at:[i+1,'local'],id:String(i+1),time:i+1}))
  const rooms=[{history,events:[{time:2},{time:6}],members:[{id:'c',agent:'codex',doing:'later'}]}]
  const earlier=rewind(rooms,4)[0]
  assert.equal(earlier.tasks[0].id,'one')
  assert.equal(earlier.members[0].doing,undefined)
  assert.equal(earlier.members[0].busy,true)
  assert.equal(rewind(rooms,5)[0].tasks[0].state,'done')
  assert.deepEqual(rewind(rooms,7)[0].tasks.map(t=>t.id),['two'])
})
