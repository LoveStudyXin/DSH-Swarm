// Project the host log into the desktop board. Review turns are not work() tasks.
export function reviewRows(records, running={}) {
  const rows=[]
  let round=0,answer
  for(const e of records){
    if(e.say&&e.start){round++;answer=undefined}
    if(e.recapRequest&&e.to?.length&&Array.isArray(e.recapRequest.replies))rows.push({id:e.id,round,who:e.to[0],extra:true,time:e.time,source:e.recapRequest,state:'interrupted'})
    if(e.recap&&e.say){
      const row=rows.findLast(x=>x.extra&&!x.event&&x.who===e.by&&(e.recap.requestId?x.id===e.recap.requestId:
        x.source.question===e.recap.question&&JSON.stringify(x.source.replies)===JSON.stringify(e.recap.replies)))
      if(row)Object.assign(row,{event:e.id,state:'done',ended:e.time})
    }else if(e.say)answer=e
    if(e.reviewFailed)rows.push({id:e.id,round,who:e.by,time:e.time,event:e.id,state:'failed'})
    if(e.finished){
      const hit=answer&&answer.by===e.by&&answer.by!=='you'?answer:undefined
      rows.push({id:e.id,round,who:e.by,time:e.time,event:hit?.id,state:hit?'done':'missing'})
      answer=undefined
    }
    if(e.paused||e.trouble)for(const x of rows){
      if(x.extra&&x.state==='interrupted'&&(e.paused||e.by===x.who))Object.assign(x,{state:e.paused?'paused':'failed',event:e.id})
    }
  }
  for(const x of rows)if(x.state==='interrupted'&&running.recaps?.includes(x.id))x.state='doing'
  if(running.leader)rows.push({id:'review-'+round,who:running.leader,round,state:'doing',time:running.since})
  return rows
}

export const phase=x=>({done:'已完成',doing:'汇总中',paused:'已暂停',failed:'未成功',missing:'缺少正文',interrupted:'已中断'})[x.state]
export const jobName=x=>x.extra?'追加汇总':x.round?'第 '+x.round+' 轮汇总':'任务汇总'
export const latestReview=r=>(r.reviews||[]).findLast(x=>x.round===r.round)
export function activeMember(r){
  const live=latestReview(r)
  return (live?.state==='doing'&&live.who)||r.members.find(m=>m.waiting||m.asks.length)?.id||
    r.members.find(m=>m.busy)?.id||live?.who||r.tasks.find(t=>t.state==='doing')?.who||r.members[0]?.id
}
export function duration(start,end){
  if(!start||!end)return ''
  const s=Math.max(0,Math.floor((end-start)/1000))
  return s<60?s+' 秒':s<3600?Math.floor(s/60)+' 分钟':Math.floor(s/3600)+' 小时 '+Math.floor(s%3600/60)+' 分钟'
}
// room_chronicle.dart: consecutive work or speech within five minutes, newest burst first.
export function chronicle(events){
  const out=[]
  for(const e of events){
    const talk=e.kind==='say',last=out.at(-1)
    if(last&&last.talk===talk&&e.time-last.end<=300000){last.items.push(e);last.end=e.time}
    else out.push({talk,start:e.time,end:e.time,items:[e],gap:last&&e.time-last.end>=1800000?duration(last.end,e.time):''})
  }
  return out.reverse()
}
export function blockers(r,now){
  const items=[]
  if(r.paused)items.push('全群已暂停')
  for(const t of r.tasks){
    if(t.state==='failed')items.push(t.title+' · 未提交')
    if(t.state==='open')for(const id of t.needs||[]){
      const dep=r.tasks.find(x=>x.id===id)
      if(dep&&dep.state!=='done')items.push(t.title+' · 等待「'+dep.title+'」')
    }
  }
  if(!items.length&&now-r.updated>=90000&&!r.members.some(m=>m.busy||m.waiting||m.asks.length||m.offline)
    &&!r.tasks.some(t=>t.state==='need')&&r.tasks.some(t=>['doing','open'].includes(t.state)))items.push('还有未完成的任务，目前无人处理')
  return items
}
