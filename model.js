export const aid=id=>{
  const key=id?.split('@')[0]
  return key?.replace(/^acp:(dsh|agy|pi|workbuddy)$/,'$1')
}
export const name=id=>({dsh:'DSH',codex:'Codex',claude:'Claude',agy:'Antigravity',pi:'Pi',workbuddy:'WorkBuddy',you:'我'})[aid(id)]||id
// Adding a new provider should not send existing groups' prompts to it by default.
export const initialMembers=(local,lead,solo)=>solo?[lead]:[...new Set([...local.filter(id=>['acp:dsh','claude','codex'].includes(id)),lead].filter(Boolean))]
export const clock=t=>new Date(t).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
export const ago=(t,now=Date.now())=>{
  const m=Math.floor((now-t)/60000)
  return m<1?'刚刚':m<60?m+' 分钟前':m<1440?Math.floor(m/60)+' 小时前':new Date(t).toLocaleDateString('zh-CN')
}
export const pending=r=>r.tasks.some(t=>t.state==='need')||r.members.some(m=>m.waiting||m.asks.length)
export const busy=r=>!r.paused&&r.members.some(m=>m.busy)
export const visibleEvents=r=>r.events.filter(e=>!e.added&&!e.hidden)
export const activity=rooms=>rooms.flatMap(r=>visibleEvents(r).map(e=>({...e,room:r.id}))).sort((a,b)=>b.time-a.time)
export const holding=(r,id)=>r.tasks.find(t=>aid(t.who)===aid(id)&&['doing','need'].includes(t.state))
export function rewind(rooms,head){
  if(!head)return rooms
  return rooms.flatMap(r=>{
    const events=r.events.filter(e=>e.time<=head)
    if(!events.length)return []
    const hist=(r.history||[]).filter(h=>h.time<=head)
    const tasks=r.tasks.flatMap(t=>{
      const rows=hist.filter(h=>h.id===t.id)
      if(!rows.length)return []
      const item={id:t.id,title:t.title,steps:t.steps,state:'open',step:0}
      for(const h of rows)Object.assign(item,h.change,{time:h.time})
      if(item.state==='done')Object.assign(item,{result:t.result,files:t.files})
      return [item]
    })
    const members=r.members.map(m=>({...m,asks:[],doing:undefined,waiting:tasks.some(t=>t.who===m.id&&t.state==='need'),busy:tasks.some(t=>t.who===m.id&&t.state==='doing')}))
    return [{...r,tasks,events,members,done:false,paused:false,updated:Math.max(events.at(-1).time,hist.at(-1)?.time||0)}]
  })
}
export const scene=(rooms,catalog)=>{
  const people=rooms.flatMap(r=>r.members.map(m=>({...m,room:r.id,task:holding(r,m.id)})))
  const local={label:'本机',cells:[{id:'you',agent:'you'}]}
  const groups=new Map([['local',local]])
  for(const a of catalog.filter(x=>x.installed)){
    const key=a.host||'local'
    if(!groups.has(key))groups.set(key,{label:a.on||key,cells:[]})
    const group=groups.get(key)
    const all=people.filter(m=>(m.host||'local')===key&&aid(m.agent)===aid(a.id))
    const active=all.filter(m=>m.busy||m.waiting)
    group.cells.push({...active[0]||all[0]||{id:a.id,agent:a.id},catalogId:a.id})
  }
  return [...groups.values()]
}
