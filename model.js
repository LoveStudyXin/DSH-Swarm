import {RoomLog} from './vendor/agent-host/lib/hive/room.js'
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
export const busy=r=>!r.paused&&(r.members.some(m=>m.busy)||r.reviews?.some(x=>x.state==='doing'))
export const visibleEvents=r=>{
  const settled=new Set(r.events.filter(e=>e.state==='done').map(e=>e.task))
  return r.events.filter(e=>!e.added&&!e.hidden&&!(e.state==='doing'&&settled.has(e.task)))
}
export const activity=rooms=>rooms.flatMap(r=>visibleEvents(r).map(e=>({...e,room:r.id,roomTitle:rooms.length>1?r.title:null}))).sort((a,b)=>b.time-a.time)
export const holding=(r,id)=>r.tasks.find(t=>aid(t.who)===aid(id)&&['doing','need'].includes(t.state))
export function rewind(rooms,head){
  if(!head)return rooms
  return rooms.flatMap(r=>{
    const events=r.events.filter(e=>e.time<=head)
    if(!events.length)return []
    const history=(r.history||[]).filter(h=>h.time<=head)
    const log=new RoomLog('replay')
    for(const record of history)log.know(record)
    const submissions=new Map(events.filter(e=>e.submission).map(e=>[e.id,e.submission]))
    const tasks=[...log.currentBoard().values()].map(t=>({...t,result:submissions.get(t.rev)??t.result,who:t.who||t.for,state:t.failed?'failed':t.state}))
    const members=r.members.map(m=>({id:m.id,agent:m.agent,device:m.device,host:m.host,asks:[],
      waiting:tasks.some(t=>t.who===m.id&&t.state==='need'),busy:!log.paused&&tasks.some(t=>t.who===m.id&&t.state==='doing')}))
    return [{id:r.id,title:r.title,each:r.each,tasks,events,members,done:!!history.at(-1)?.finished,paused:log.paused,
      failed:tasks.filter(t=>t.state==='failed').length,updated:Math.max(events.at(-1).time,history.at(-1)?.time||0)}]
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
    for(const m of active.length?active:[all[0]||{id:a.id,agent:a.id}])group.cells.push({...m,catalogId:a.id})
  }
  return [...groups.values()]
}
