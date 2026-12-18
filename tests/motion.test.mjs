import {test} from 'node:test'
import assert from 'node:assert/strict'
import {layout} from '../geometry.js'
import {scene,mapEvents,matesOf,headlineOf} from '../model.js'
import {createMotion} from '../motion.js'

const catalog=[
  {id:'acp:dsh',installed:true},
  {id:'claude',installed:true},
  {id:'codex',installed:true},
  {id:'codex@studio',installed:true,host:'studio',on:'Mac Studio'}
]

test('蜂窝路径在相邻格、同设备远格和跨设备格间连续可达并记录经过的连线',()=>{
  const devices=scene([],catalog)
  const model=layout(640,560,devices)
  assert.equal(model.nests.length,2)
  assert.equal(model.links.length,1)

  const touching=model.route('you','local/dsh')
  assert.ok(touching&&touching.length>10)
  assert.equal(touching.links.size,0)
  const mid=touching.pointAt(touching.length/2)
  assert.ok(Number.isFinite(mid[0])&&Number.isFinite(mid[1]))
  const seg=touching.part(2,touching.length-2)
  assert.ok(seg.length>=2)

  const cross=model.route('local/claude','studio/codex')
  assert.ok(cross&&cross.length>touching.length)
  assert.ok(cross.links.has(0))
  assert.equal(model.route('you','you'),null)
})

test('群消息、追问、独立作答提交与步骤更新准确映射到地图单元格',()=>{
  const rooms=[
    {
      id:'r1',title:'分工群',each:false,
      members:[
        {id:'claude',agent:'claude',busy:false},
        {id:'codex',agent:'codex',busy:true},
        {id:'codex@studio',agent:'codex',host:'studio',busy:false}
      ],
      tasks:[],
      events:[
        {id:'e1',by:'you',time:100,kind:'say',message:'# 标题\n请两位协作'},
        {id:'e2',by:'claude',to:['codex'],time:200,kind:'say',ask:true,message:'接口返回什么结构？'},
        {id:'e3',by:'codex',time:300,kind:'note',state:'doing',message:'认领了「实现接口」'},
        {id:'e4',by:'codex@studio',time:400,kind:'note',state:'done',message:'完成了「校对」'}
      ],
      history:[
        {id:'h1',time:250,add:{id:'t1',title:'实现接口',for:'codex',steps:['设计','编码']}},
        {id:'h2',time:350,by:'codex',task:'t1',change:{step:1}}
      ]
    },
    {
      id:'r2',title:'各想各的',each:true,
      members:[{id:'acp:dsh',agent:'acp:dsh',busy:false}],
      tasks:[],
      events:[
        {id:'e5',by:'acp:dsh',time:500,kind:'note',state:'done',message:'提交了独立答案',submission:'**结论**：方案可行'},
        {id:'e6',by:'acp:dsh',to:['acp:dsh'],time:600,kind:'note',message:'收到追加汇总请求 · 2 条回复'}
      ],
      history:[]
    }
  ]
  const devices=scene(rooms,catalog)
  const codexCell=devices[0].cells.find(c=>c.key==='local/codex')
  assert.equal(codexCell.asked,true)

  const mates=matesOf(rooms,devices,'local/claude')
  assert.deepEqual([...mates].sort(),['local/codex','studio/codex','you'])
  assert.equal(mates.has('local/dsh'),false)

  const events=mapEvents(rooms,devices)
  const byId=id=>events.find(e=>e.id===id)
  assert.deepEqual(byId('r1:e1').to.sort(),['local/claude','local/codex','studio/codex'])
  assert.equal(byId('r1:e1').headline,'标题')
  assert.deepEqual(byId('r1:e2').to,['local/codex'])
  assert.equal(byId('r1:e2').ask,true)
  assert.equal(byId('r1:e3').kind,'claim')
  assert.equal(byId('r1:step:h2').kind,'step')
  assert.equal(byId('r1:step:h2').headline,'编码')
  assert.equal(byId('r1:e4').kind,'done')
  assert.equal(byId('r2:e5').kind,'say')
  assert.deepEqual(byId('r2:e5').to,['you'])
  assert.equal(byId('r2:e5').headline,'结论：方案可行')
  assert.equal(byId('r2:e6').kind,'say')
  assert.equal(byId('r2:e6').from,'you')
  assert.deepEqual(byId('r2:e6').to,['local/dsh'])
  assert.equal(headlineOf('```\ncode\n```\n> 第一句正文'), '第一句正文')
})

test('飞行动画驱动拖尾、连线加热、抵达涟漪、气泡和减动效模式',()=>{
  const devices=scene([],catalog)
  const model=layout(640,560,devices)
  const captionLog=[]
  const motion=createMotion({onCaptions:list=>captionLog.push(list.map(c=>c.text))})

  motion.show({id:'m1',kind:'say',from:'local/claude',to:['studio/codex','local/dsh'],headline:'同步一下进展',ask:true},model)
  assert.equal(motion.drops.length,2)
  assert.equal(motion.drops[0].caption,'同步一下进展')
  assert.equal(motion.drops[1].caption,null)
  assert.equal(motion.moving(),true)

  const filled=new Map([...model.cells.keys()].map(k=>[k,0]))
  for(let t=32;t<=2000;t+=32)motion.tick(t,filled,null)
  assert.equal(motion.drops.length,0)
  assert.ok(motion.rings.length>=1)
  assert.ok(captionLog.some(texts=>texts.includes('同步一下进展')))
  assert.ok((motion.heat.get(0)||0)>0)

  // note is suppressed while a caption is still active
  motion.note('local/dsh','调用工具')
  assert.equal(motion.captions.some(c=>c.text==='调用工具'),false)

  // clear resets live motion for timeline rewind
  motion.clear()
  assert.equal(motion.drops.length,0)
  assert.equal(motion.rings.length,0)
  assert.equal(motion.captions.length,0)

  // reduced motion delivers immediately without leaving in-flight drops
  motion.still=true
  motion.show({id:'m2',kind:'say',from:'you',to:['local/claude'],headline:'直接抵达'},model)
  assert.equal(motion.drops.length,0)
  assert.equal(motion.captions.at(-1)?.text,'直接抵达')
})
