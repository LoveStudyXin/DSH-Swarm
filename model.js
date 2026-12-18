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
export function headlineOf(text){
  if(!text)return ''
  const lines=String(text).replace(/\r/g,'').split('\n')
  let inCode=false
  for(const raw of lines){
    const line=raw.trim()
    if(line.startsWith('```')){inCode=!inCode;continue}
    if(inCode||!line)continue
    const clean=line.replace(/^#+\s*/,'').replace(/^[-*+]\s+/,'').replace(/^>\s*/,'').replace(/[`*_~]+/g,'').replace(/\s+/g,' ').trim()
    if(clean)return clean.length>96?clean.slice(0,95)+'…':clean
  }
  return ''
}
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
    return [{id:r.id,title:r.title,each:r.each,tasks,events,history,members,done:!!history.at(-1)?.finished,paused:log.paused,
      failed:tasks.filter(t=>t.state==='failed').length,updated:Math.max(events.at(-1).time,history.at(-1)?.time||0)}]
  })
}
function openAsks(rooms){
  const set=new Set()
  for(const r of rooms){
    const asked=new Set()
    for(const e of r.events||[]){
      if(e.kind==='say'&&e.ask&&e.to?.length)for(const t of e.to)asked.add(t)
      else if(e.kind==='say'&&e.by)asked.delete(e.by)
    }
    for(const id of asked)set.add(r.id+'\0'+id)
  }
  return set
}
export const scene=(rooms,catalog)=>{
  const asks=openAsks(rooms)
  const people=rooms.flatMap(r=>r.members.map(m=>({...m,room:r.id,task:holding(r,m.id),asked:Boolean(m.busy&&!m.waiting&&asks.has(r.id+'\0'+m.id))})))
  const local={label:'本机',cells:[{id:'you',agent:'you',key:'you'}]}
  const groups=new Map([['local',local]])
  for(const a of catalog.filter(x=>x.installed)){
    const key=a.host||'local'
    if(!groups.has(key))groups.set(key,{label:a.on||key,cells:[]})
    const group=groups.get(key)
    const all=people.filter(m=>(m.host||'local')===key&&aid(m.agent)===aid(a.id))
    const active=all.filter(m=>m.busy||m.waiting)
    const picked=active.length?active:[all[0]||{id:a.id,agent:a.id}]
    picked.forEach((m,idx)=>group.cells.push({...m,catalogId:a.id,key:key+'/'+aid(a.id)+(idx?'#'+m.room:'')}))
  }
  return [...groups.values()]
}
export function resolveCell(devices,room,seatId){
  if(!seatId)return null
  if(seatId==='you')return 'you'
  const cells=devices.flatMap(d=>d.cells)
  const member=room?.members?.find(m=>m.id===seatId)
  const host=member?.host||'local'
  const agent=aid(member?.agent||seatId)
  const exact=room&&cells.find(c=>c.room===room.id&&(c.id===seatId||aid(c.agent)===agent)&&(c.host||'local')===host)
  if(exact)return exact.key
  const sameHost=cells.find(c=>c.agent!=='you'&&(c.host||'local')===host&&aid(c.agent)===agent)
  if(sameHost)return sameHost.key
  return cells.find(c=>c.agent!=='you'&&aid(c.agent)===agent)?.key||null
}
export function matesOf(rooms,devices,cellKey){
  const mates=new Set()
  if(!cellKey)return mates
  for(const r of rooms){
    const keys=new Set(['you'])
    for(const m of r.members||[]){
      const k=resolveCell(devices,r,m.id)
      if(k)keys.add(k)
    }
    if(keys.has(cellKey))for(const k of keys)if(k!==cellKey)mates.add(k)
  }
  return mates
}
export function mapEvents(rooms,devices){
  const out=[]
  for(const r of rooms){
    const cellOf=id=>resolveCell(devices,r,id)
    const roomKeys=new Set(['you'])
    for(const m of r.members||[]){const k=cellOf(m.id);if(k)roomKeys.add(k)}
    for(const e of r.events||[]){
      if(e.added||e.hidden)continue
      const id=r.id+':'+(e.id??e.time)
      if(e.kind==='say'){
        const from=cellOf(e.by)
        if(!from)continue
        const rawTo=e.to?.length?e.to.map(cellOf):[...roomKeys]
        const to=[...new Set(rawTo.filter(k=>k&&k!==from))]
        out.push({id,time:e.time||0,kind:'say',from,to,headline:headlineOf(e.message),ask:!!e.ask,room:r.id})
      }else if(e.kind==='note'&&e.to?.length&&e.by===e.to[0]&&String(e.message||'').startsWith('收到追加汇总请求')){
        const to=[cellOf(e.to[0])].filter(k=>k&&k!=='you')
        if(to.length)out.push({id,time:e.time||0,kind:'say',from:'you',to,headline:headlineOf(e.message),ask:true,room:r.id})
      }else if(e.kind==='note'&&e.state==='done'){
        const from=cellOf(e.by)
        if(!from)continue
        if(r.each)out.push({id,time:e.time||0,kind:'say',from,to:from==='you'?[]:['you'],headline:headlineOf(e.submission||e.message),ask:false,room:r.id})
        else out.push({id,time:e.time||0,kind:'done',from,to:[],headline:headlineOf(e.message),ask:false,room:r.id})
      }else if(e.kind==='note'&&e.message==='完成汇总'){
        const from=cellOf(e.by)
        if(from)out.push({id,time:e.time||0,kind:'done',from,to:[],headline:headlineOf(e.message),ask:false,room:r.id})
      }else if(e.kind==='note'&&e.state==='doing'){
        const from=cellOf(e.by)
        if(from&&!r.each)out.push({id,time:e.time||0,kind:'claim',from,to:[],headline:headlineOf(e.message),ask:false,room:r.id})
      }else if(e.kind==='note'&&e.state==='need'){
        const from=cellOf(e.by)
        if(from)out.push({id,time:e.time||0,kind:'need',from,to:[],headline:headlineOf(e.message),ask:false,room:r.id})
      }else if(e.kind==='note'&&e.state==='open'){
        const from=cellOf(e.by)
        if(from)out.push({id,time:e.time||0,kind:'back',from,to:[],headline:headlineOf(e.message),ask:false,room:r.id})
      }else if(e.kind==='error'||e.state==='failed'){
        const from=cellOf(e.by)
        if(from)out.push({id,time:e.time||0,kind:'trouble',from,to:[],headline:headlineOf(e.message),ask:false,room:r.id})
      }
    }
    const meta=new Map()
    for(const h of r.history||[]){
      if(h.add)meta.set(h.add.id,{title:h.add.title,who:h.add.for,steps:h.add.steps||[]})
      if(h.change&&h.task){
        const t=meta.get(h.task)||{title:'',steps:[]}
        if(h.change.who)t.who=h.change.who
        if(h.change.steps)t.steps=h.change.steps
        meta.set(h.task,t)
        if(typeof h.change.step==='number'&&!h.change.state){
          const from=cellOf(h.by||t.who)
          const label=t.steps?.[h.change.step]||t.title
          if(from&&label)out.push({id:r.id+':step:'+h.id,time:h.time||0,kind:'step',from,to:[],headline:headlineOf(label),ask:false,room:r.id})
        }
      }
    }
  }
  return out.sort((a,b)=>a.time-b.time)
}
