import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sample,scene,activity,rewind,pending} from '../model.js'
import {layout} from '../geometry.js'
const now=2000000000000
const ref=sample(now)
test('作者的两个示例群与本机数据分离',()=>{
  assert.ok(ref.every(r=>r.demo&&r.sample))
  assert.deepEqual(ref.map(r=>r.title),['登录重构','发版检查'])
  assert.equal(ref[0].tasks.filter(t=>t.state==='done').length,2)
  assert.equal(ref.filter(pending).length,1)
  assert.equal(activity(ref)[0].by,'codex')
  assert.equal(scene(ref,[],true).length,2)
  const mac=scene([],['acp:dsh','codex','claude'].map(id=>({id,installed:true})),false)
  assert.equal(mac.length,1)
  assert.equal(mac[0].cells.length,4)
})
test('时间轴按事件还原任务，不提前展示未来结果',()=>{
  const at=m=>rewind(ref,now-m*60000)
  assert.equal(at(60).length,0)
  assert.equal(at(50).length,1)
  assert.equal(at(50)[0].tasks[0].state,'doing')
  assert.equal(at(50)[0].tasks[0].result,undefined)
  assert.equal(at(35)[0].tasks[0].state,'done')
  assert.equal(at(8)[0].tasks[2].step,2)
  assert.equal(at(8).filter(pending).length,0)
  assert.equal(at(3).filter(pending).length,1)
  assert.equal(ref[0].tasks[2].step,3)
})
test('不同宽度下设备连线连续，蜂窝位于可见区',()=>{
  for(const [w,h] of [[345,634],[480,360],[255,430],[195,299],[640,700],[880,640],[260,270],[315,515]]){
    const {groups,link,r}=layout(w,h,scene(ref,[],true))
    assert.ok(link.startsWith('M')&&!link.includes('NaN'))
    assert.ok(groups.every(g=>g.y+12<h))
    const cells=groups.flatMap(g=>g.cells)
    assert.equal(new Set(cells.map(p=>[p.x.toFixed(2),p.y.toFixed(2)].join(':'))).size,7)
    assert.ok(cells.every(p=>p.x>r&&p.x<w-r&&p.y>r&&p.y<h-r))
  }
})
