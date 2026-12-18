// Demo uses the upstream in-memory test driver. It has no model provider or network calls.
import {stage,offered,idOf} from '../vendor/tests/fixtures/room-stage.mjs'
import {setTimeout as delay} from 'node:timers/promises'
const names=['dsh','codex','claude']
const tasks=['核对收入变化','拆解订单量','复核客单价']
const proof=['收入从 100 万降至 90 万，减少 10%。','订单数从 1000 单降至 900 单，减少 100 单。','两天的客单价都是 1000 元，价格没有变化。']
const views=[
  '少了 100 单，每单 1000 元，少收 10 万元。建议先拆分各渠道的订单变化。',
  '订单量和收入都降了 10%，平均客单价没变。先看访客量和下单转化率，区分流量下滑和转化变差。',
  '订单减少能解释收入差额。只有两天数据，还要核对退款和统计截止时间，才能判断是否真的流失了客户。'
]
const synthesis='三位成员都认为，收入下降可以由少了 100 单解释。下一步先核对退款和统计时间，再按渠道对比流量与转化率。仅凭两天的数据还无法确定订单减少的原因。'
const summary='三项数据可以互相验证。客单价保持 1000 元，订单减少 100 单，正好解释 10 万元收入下降。建议先按渠道排查订单流失。'
export async function demo(each,speed=1){
  let cleanup
  const sleep=n=>delay(speed*n)
  const fake=await stage({after:f=>{cleanup=f}},names,async({text,agent,call})=>{
    await sleep(650)
    if(/Every task in|has an answer of their own/.test(text))return each?synthesis:summary
    if(each){
      await sleep(750*(names.indexOf(agent)+1))
      await call('work',{done:views[names.indexOf(agent)]})
      return 'PASS'
    }
    if(/opened a room/.test(text)){
      const list=await call('work',{add:tasks.map(title=>({title,steps:['对比两天数据','复算差异']}))})
      await call('work',{take:idOf(list,tasks[0])})
      await sleep(450)
      await call('work',{step:1})
      await sleep(950)
      await call('work',{done:proof[0]})
      return '我把问题拆成收入、订单量和客单价三项。'+proof[0]
    }
    const task=offered(text)
    if(!task)return 'PASS'
    const title=tasks.find(t=>text.includes('"'+t+'". Take it'))
    const result=proof[tasks.indexOf(title)]||proof[1]
    await call('work',{take:task})
    await sleep(600)
    await call('work',{step:1})
    await sleep(agent==='codex'?1150:1650)
    await call('work',{done:result})
    return result
  })
  try{
    const id=await fake.rooms.open({agents:names,cwd:'/demo',each,title:each?'日报分析 · 独立作答':'日报分析 · 分工复核',text:'昨天 1000 单、收入 100 万，今天 900 单、收入 90 万。请分析收入下降的原因。'})
    return {id,rooms:fake.rooms,async close(){await fake.rooms.stop({room:id});await cleanup()}}
  }catch(e){await cleanup();throw e}
}
