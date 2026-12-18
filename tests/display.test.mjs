import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scene,activity,rewind} from '../model.js'
import {layout} from '../geometry.js'
const now=2000000000000
const catalog=Array.from({length:6},(_,i)=>({id:'a'+i,installed:true,host:i?'other':undefined}))
const ref=[{id:'r',events:[{by:'codex',time:now-50}],tasks:[{id:'t',result:'answer'}],members:[],
 history:[{time:now-50,id:'a',at:[1,'a'],add:{id:'t',title:'T'}},
 {time:now-45,id:'b',at:[2,'a'],task:'t',on:'a',change:{state:'doing'}},
 {time:now-5,id:'c',at:[3,'a'],task:'t',on:'b',change:{state:'done',result:'answer'}}]}]
test('空蜂巢只有本机和已安装工具',()=>{
 const mac=scene([],catalog.slice(0,1))
 assert.equal(mac.length,1)
 assert.equal(mac[0].cells.length,2)
 assert.deepEqual(activity([]),[])
})
test('时间轴只在提交后展示答案',()=>{
 assert.equal(rewind(ref,now-60).length,0)
 assert.equal(rewind(ref,now-10)[0].tasks[0].result,undefined)
 assert.equal(rewind(ref,now-1)[0].tasks[0].result,'answer')
})
test('不同宽度下设备连线连续，蜂窝位于可见区',()=>{
  for(const [w,h] of [[345,634],[480,360],[255,430],[195,299],[640,700],[880,640],[260,270],[315,515]]){
    const {groups,link,r}=layout(w,h,scene(ref,catalog))
    assert.ok(link.startsWith('M')&&!link.includes('NaN'))
    assert.ok(groups.every(g=>g.y+12<h))
    const cells=groups.flatMap(g=>g.cells)
    assert.equal(new Set(cells.map(p=>[p.x.toFixed(2),p.y.toFixed(2)].join(':'))).size,7)
    assert.ok(cells.every(p=>p.x>r&&p.x<w-r&&p.y>r&&p.y<h-r))
  }
})
