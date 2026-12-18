import {Recipient,ReviewLine,FilePreview,useLive,LiveBar} from './room-tools.jsx'
import {activeMember,latestReview,duration,blockers} from './board.js'
import {Markdown} from './markdown.jsx'
import {ReviewFields,ReviewDialog,Activity,SecondLook} from './review.jsx'
import * as React from 'react'
import {modelText,ModelPicker,Defaults,Summary,Mode,Member,Assign,Files,Network,download,modeTitle} from './controls.jsx'
import css from './panel.css'
import {aid,name,initialMembers,clock,ago,rewind,pending,busy,activity,visibleEvents,holding,scene} from './model.js'
import {layout} from './geometry.js'
const {useEffect,useLayoutEffect,useMemo,useRef,useState}=React
const paths={
  hive:'M9 9 12 7l3 2v4l-3 2-3-2zM12 15v2H6m6 0h6M12 7V5M6 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M9 10 6 8m0-1a2 2 0 1 1-4 0 2 2 0 1 1 4 0m9 3 3-2m4-1a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  chat:'M3 4h14v11H7l-4 4zM17 9h5v12l-4-4h-7v-2',
  device:'M4 16V5h16v11M2 17h20v2H2zm8-9h4',
  agent:'M2 10h5v5H2zm13-7h6v6h-6zm0 12h6v6h-6zM7 12h4m4-6h-4v12h4',
  user:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 11a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 19q7-8 14 0',
  panel:'M3 4h18v16H3zm5 0v16',search:'M17 17l4 4M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  plus:'M4 12h16M12 4v16',back:'M20 12H4m7-7-7 7 7 7',cross:'M6 6l12 12m0-12L6 18',
  settings:'M10 2h4l1 3 3 1 2-1 2 4-2 2v3l2 2-2 3-3-1-2 1-1 3h-4l-1-3-3-1-2 1-2-3 2-2v-3L2 9l2-4 3 1 2-1zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  edit:'M12 4H4v16h16v-8M10 14l1-4 8-8 3 3-8 8z',down:'m5 9 7 7 7-7',right:'m9 5 7 7-7 7',up:'m5 15 7-7 7 7',send:'M12 20V4m-7 7 7-7 7 7',stop:'M6 6h12v12H6z',
  file:'M5 3h9l5 5v13H5zM14 3v6h5',check:'m5 12 5 5 9-10',shield:'m12 2 8 3v6q0 6-8 11-8-5-8-11V5z',dots:'M5 12h.3m6.5 0h.3m6.5 0h.3',
  folder:'M2 6h7l2 2h11v12H2z',refresh:'M20 8V3m0 5h-5m5 0a9 9 0 1 0 0 9'
}
function I({k,size=17}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={k==='dots'?3:1.75} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[k]}/></svg>
}
function Btn({k,title,size,...rest}){return <button aria-label={title} title={title} {...rest}><I k={k} size={size}/></button>}
function A({id,size=19,plain=false}){
  const [abbr,tone]=({dsh:['D','#2458c6'],codex:['C','#157466'],claude:['Cl','#ae532e'],agy:['A','#6949ba'],pi:['π','#1c6283'],workbuddy:['W','#9b5618']})[aid(id)]||[]
  return <span aria-hidden="true" className={'go-av'+(plain?' bare':'')} style={{width:size,height:size,background:tone,color:abbr?'white':undefined,fontSize:size*.55,fontWeight:700}}>{abbr||<I k="user" size={size*.86}/>}</span>
}
const useBox=()=>{
  const ref=useRef(null),[box,set]=useState({width:345,height:630})
  useLayoutEffect(()=>{const ro=new ResizeObserver(([entry])=>set(entry.contentRect));ro.observe(ref.current);return()=>ro.disconnect()},[])
  return [ref,box]
}
function Meter({tasks}){
  if(!tasks.length)return null
  return <div className="go-meter">{tasks.map(t=><span key={t.id} data-kind={t.state}><i style={{width:(t.state==='done'||t.state==='need'?100:t.state==='doing'?Math.max(10,100*(t.step||0)/(t.steps?.length||1)):0)+'%'}}/></span>)}</div>
}
function StepList({t}){
  return <div className="go-steps">{t.steps?.map((s,i)=><span key={i} className={i<t.step?'past':i===(t.step||0)&&t.state==='doing'?'active':''}>{s}</span>)}</div>
}
function Events({rows,enter,now}){
  return rows.map(e=><button className="go-event" key={e.room+e.id} onClick={()=>enter(e.room)} title={e.message}>
    <A id={e.by}/>{!!e.to?.length&&e.to[0]!=='you'&&<><I k="right" size={12}/><A id={e.to[0]}/></>}<span className="cut grow">{e.roomTitle&&<b>{e.roomTitle} · </b>}{e.message}</span><small>{ago(e.time,now)}</small>
  </button>)
}
function Timeline({events,now,head,setHead}){
  const counts=Array(44).fill(0)
  for(const e of events){const i=Math.min(43,Math.floor(44*(1-(now-e.time)/3600000)));if(i>=0)counts[i]++}
  const active=useRef(false)
  useEffect(()=>{
    if(!head)return
    const tick=setInterval(()=>{if(!active.current)setHead(t=>!t||t+10000>=now?0:t+10000)},100)
    return()=>clearInterval(tick)
  },[!!head,now])
  function seek(e){
    const box=e.currentTarget.getBoundingClientRect()
    const p=Math.max(0,Math.min(1,(e.clientX-box.x)/box.width))
    setHead(p>.985?0:now-(1-p)*3600000)
  }
  return <div className="go-timeline glass"><div className="row"><b>最近 1 小时</b><span className="grow"/>{head?<button className="chip on" onClick={()=>setHead(0)}>{ago(head,now)} · 回到现在</button>:<small>{counts.reduce((a,b)=>a+b,0)} 条动态</small>}</div>
    <div className="go-bars" title="拖动回看，松开播放" role="slider" aria-label="回看最近一小时" aria-valuemin={0} aria-valuemax={60} aria-valuenow={head?Math.round(60-(now-head)/60000):60} tabIndex={0}
      onPointerDown={e=>{active.current=true;e.currentTarget.setPointerCapture(e.pointerId);seek(e)}} onPointerMove={e=>{if(active.current)seek(e)}} onLostPointerCapture={()=>active.current=false}
      onKeyDown={e=>{if(e.key==='ArrowLeft')setHead(Math.max(now-3600000,(head||now)-60000));if(e.key==='ArrowRight'||e.key==='End')setHead(e.key==='End'||head+60000>=now?0:head+60000)}}>
      {counts.map((v,i)=><i key={i} style={{height:v?Math.min(26,5+v*5):3,background:v?'var(--gold)':'var(--track)',opacity:head&&i/44>1-(now-head)/3600000?.22:i===43?1:.59}}/>)}{head>0&&<em style={{left:(1-(now-head)/3600000)*100+'%'}}/>}
    </div>
  </div>
}
function Honey({devices,rows,allEvents,rooms,enter,now,head,setHead,newGroup,pick,setPick}){
  const [ref,{width:w,height:h}]=useBox()
  const geometryKey=devices.map(d=>d.cells.length).join(',')
  const model=useMemo(()=>layout(w,h,devices),[w,h,geometryKey])
  const selected=pick?devices[pick.d]?.cells[pick.i]:null
  const device=pick&&devices[pick.d]
  const related=selected?.room?rooms.find(r=>r.id===selected.room):null
  const target=selected?.catalogId||selected?.agent
  const close=()=>setPick(null)
  return <div className="go-center">
    <div ref={ref} className="go-map" onClick={close}>
      <svg width="100%" height="100%" className="go-net" aria-hidden="true">
        {model.ghosts.map((g,i)=><path key={i} d={model.hex} transform={'translate('+g.x+' '+g.y+')'} opacity={g.fade} fill="none" stroke="var(--net)" strokeWidth=".85"/>)}
        {model.link&&<path d={model.link} stroke="var(--blue)" opacity=".23" strokeWidth="2.2" fill="none"/>}
        {model.link&&head>0&&<path d={model.link} stroke="var(--gold)" strokeWidth="2.25" fill="none" strokeDasharray="3 10" strokeLinecap="round" className="pulse"/>}
      </svg>
      {model.groups.map(({cells,x,y},d)=>{
        const dev=devices[d],n=dev.cells.filter(c=>c.busy).length
        return <React.Fragment key={d}>
          {cells.map(({x,y},i)=>{
            const c=dev.cells[i],r=model.r,hot=c.busy,task=c.task,is=pick&&pick.d===d&&pick.i===i,progress=task?.step/(task?.steps?.length||1)||0
            const title=name(c.agent)+' · '+dev.label+ (c.room?' · '+rooms.find(item=>item.id===c.room)?.title:'')+(task?' · '+task.title:'')
            return <button key={i} className={'go-cell'+(hot?' hot':'')+(is?' picked':'')} aria-label={title} title={title}
              onClick={e=>{e.stopPropagation();if(is&&related)enter(related.id);else setPick(is?null:{d,i})}} style={{left:x,top:y,width:2*r,height:2*r,opacity:selected&&!is?.51:1}}>
              <svg className="go-net" viewBox="-23 -23 46 46"><path d={model.unit} fill="var(--cell)" stroke={is?'var(--blue)':'var(--rim)'} strokeWidth={is?2:1}/>
                {task&&<path d={model.unit} fill="var(--gold)" opacity=".25" style={{clipPath:'inset('+(90-progress*80)+'% 0 0)'}}/>}
                {hot&&<path className="go-spin" d={model.unit} fill="none" stroke="var(--gold)" strokeWidth="1.8" pathLength={100} strokeDasharray="24 76"/>}
              </svg>
              <A id={c.agent} size={r*.96} plain/>{c.waiting&&<sup>?</sup>}
            </button>
          })}
          <button className="go-device" style={{left:x,top:y}} onClick={e=>{e.stopPropagation();setPick({d})}}><I k="device" size={14}/>{dev.label}{n>0&&<><strong>{n} 在忙</strong><i className="dot"/></>}</button>
        </React.Fragment>
      })}
    </div>
    {allEvents.length>0&&<Timeline {...{events:allEvents,now,head,setHead}}/>}
    {device&&<div className="go-float glass">
      <div className="row">{selected?<A id={target} size={36}/>:<I k="device" size={24}/>}<div className="grow"><b>{selected?name(target):device.label}</b><small className="line">{selected?device.label+' · '+(selected.waiting?'等你决定':selected.busy?'在忙':'空闲'):device.cells.filter(c=>c.agent!=='you').length+' 个 Agent'}</small></div>
      {related?<button className="chip on" onClick={()=>enter(related.id)}>进入对话 <I k="right" size={12}/></button>:target!=='you'&&<button className="chip" onClick={()=>newGroup(target)}>拉一个群</button>}
      <Btn k="cross" title="关闭详情" onClick={close}/></div>
      {selected?.task&&<div className="go-inset"><b>{selected.task.title}</b><StepList t={selected.task}/></div>}
      {selected?.doing&&<p>{selected.doing}</p>}
      {!selected&&<div className="row wrap">{device.cells.map((c,i)=><button key={i} className="chip" onClick={()=>setPick({d:pick.d,i})}><A id={c.agent}/>{name(c.agent)}</button>)}</div>}
      <Events rows={rows.filter(e=>!selected||(!related||e.room===related.id)&&(e.by===selected.id||e.to?.includes(selected.id))).slice(0,3)} {...{enter,now}}/>
    </div>}
  </div>
}
function Overview({rooms,catalog,enter,newGroup,now,act,waiting}){
  const [head,setHead]=useState(0),[pick,setPick]=useState(null)
  const at=rewind(rooms,head),rows=activity(at),devices=scene(at,catalog)
  const cells=devices.flatMap(d=>d.cells).filter(c=>c.agent!=='you')
  const count=cells.filter(c=>c.busy).length
  return <div className="go-overview">
    <section className="go-groups">
      <div className="go-heading"><h2>蜂巢</h2><small>{devices.length} 台设备 · {cells.length} 个 Agent{count?' · '+count+' 个在忙':''}</small></div>
      <div className="row go-label"><b className="grow">群</b><small>{at.length||''}</small></div>
      <div className="scroll">
        {at.map(r=>{
          const need=r.tasks.find(t=>t.state==='need'),last=visibleEvents(r).findLast(e=>e.kind!=='note'&&!e.direct)
          return <button key={r.id} className="glass go-group" onClick={()=>enter(r.id)}>
            <div className="row"><b className="grow cut">{r.title}</b><small>{ago(r.updated,now)}</small></div>
            <Meter tasks={r.tasks}/>
            {r.members.map(m=><div key={m.id} className="row go-seat"><A id={m.agent} size={17}/>{name(m.agent)}<span className="cut">{m.offline?'离线':m.asks.length||m.waiting?'等你决定':r.paused?'暂停':holding(r,m.id)?.title||(m.busy?'在忙':'空闲')}</span></div>)}
            <div className="go-last cut">{pending(r)?<b className="blue">等你：{need?.title||'有请求待处理'}</b>:last?<><b>{name(last.by)}</b>  {last.message}</>:r.failed?'有成员未提交':r.done?'已复核':r.empty?'等待首条任务':'准备中'}</div>
          </button>
        })}
        {!at.length&&<div className="go-empty">{head?'这个时间还没有群':'还没有群'}</div>}
        <button className="go-add" onClick={()=>newGroup()}><I k="plus" size={20}/>拉一个群</button>

      </div>
    </section>
    <Honey {...{devices,rooms:at,pick,setPick,rows,enter,now,head,setHead,newGroup,allEvents:activity(rooms)}}/>
    <section className="go-news"><div className="go-label"><b>动态</b></div><div className="scroll">
      {!head&&at.filter(pending).map(r=><section key={r.id}>
        <button className="go-ref full cut" onClick={()=>enter(r.id)}>{r.title} ›</button>
        <Pending r={r} busy={waiting} send={(op,b)=>act(op,{room:r.id,...b})}/>
      </section>)}
      {at.flatMap(r=>r.members.filter(m=>m.busy||m.waiting).map(m=><button key={r.id+'-'+m.id} className="go-live full" onClick={()=>{
        const match=c=>c.room===r.id&&c.id===m.id
        const d=devices.findIndex(device=>device.cells.some(match))
        if(d<0)enter(r.id)
        else setPick({d,i:devices[d].cells.findIndex(match)})
      }}>
        <span className="row"><A id={m.agent}/><b>{name(m.agent)}</b><small className="cut">{r.title}</small></span>
        <small className="line cut">{m.waiting?'等你决定':m.doing||holding(r,m.id)?.title||'工作中'}</small>
      </button>))}
      <Events {...{rows,enter,now}}/>{!rows.length&&<small>还没有动态</small>}
    </div></section>
  </div>
}
function Answer({q,options=[],free=true,send,busy}){
  const [v,set]=useState('')
  return <div className="go-inset"><div className="pre">{q}</div><div className="row wrap">{options.map(o=><button className="chip" key={o.id??o} disabled={busy} onClick={()=>send(o.id!=null?{option:o.id}:{text:o})}>{o.kind==='allow-once'?'允许这一次':o.kind==='reject'?'拒绝':o.label||o}</button>)}</div>
    {free&&<div className="row"><input className="grow" value={v} placeholder="输入回复" onChange={e=>set(e.target.value)}/><button className="chip on" disabled={busy||!v.trim()} onClick={()=>send({text:v})}>回复</button></div>}
  </div>
}
function Pending({r,send,busy}){
  const questions=r.tasks.filter(t=>t.state==='need')
  const asks=r.members.flatMap(m=>m.asks.map(a=>({m,a})))
  if(!questions.length&&!asks.length)return null
  return <div className="go-pending glass scroll">
    <b className="blue">等你决定 · {asks.length+questions.length}</b>
    {asks.map(({m,a})=><Answer key={m.id+a.id} q={[name(m.agent),a.title,a.text].filter(Boolean).join('\n')} options={a.options} free={a.free} busy={!!busy} send={body=>send('ask',{...body,member:m.id,ask:a.id})}/>)}
    {questions.map(t=><Answer key={t.id} q={name(t.who)+' · '+t.question} options={t.options} busy={!!busy} send={body=>send('answer',{...body,task:t.id})}/>)}
  </div>
}
function TaskBoard({r,send,busy,openTask,setTask,setTarget,onAdd,collapsed,toggle,details,now}){
  const done=r.tasks.filter(t=>t.state==='done').length
  return <div className="go-board glass scroll">
    <button className="row full" aria-expanded={!collapsed} onClick={toggle}><b className="grow">看板</b><small>{r.each?'独立作答':'任务'} {done}/{r.tasks.length}{r.failed?' · '+r.failed+' 未提交':''}</small><I k={collapsed?'up':'down'} size={14}/></button>
    <Meter tasks={r.tasks}/>
    {(collapsed?r.reviews.filter(x=>x.round===r.round).slice(-1):r.reviews.filter(x=>x.round===r.round).reverse()).map(x=><ReviewLine key={x.id} {...{r,x,details}}/>)}
    {collapsed&&r.tasks.filter(t=>['need','doing'].includes(t.state)).slice(0,1).map(t=><button className="go-ref full cut" key={t.id} onClick={()=>details(t.who,t.id)}>{name(t.who)} · {t.state==='need'?'等你决定':'进行中'} · {t.title}</button>)}
    {blockers(r,now).map((note,i)=><small className="line" key={i}>{note}</small>)}
    {!collapsed&&<>
      {r.tasks.map(t=>{
        const finished=t.state==='done',who=r.members.find(m=>m.id===t.who)
        return <div key={t.id} data-task={t.id} className="go-task">
          <button className="row full" aria-expanded={t.id===openTask} title={t.title} onClick={()=>setTask(openTask===t.id?null:t.id)}>
            <span className={'go-status '+t.state}>{t.state==='failed'?'!':finished?<I k="check" size={11}/>:t.state==='need'?'?':''}</span>
            <span className={'grow cut '+(finished?'strike':'')}>{r.each?name(who?.agent||t.who)||t.title:t.title}</span>
            <small className="cut">{t.state==='failed'?'未提交':finished?ago(t.time||r.updated):t.state==='need'?'等你决定':t.step?t.step+'/'+t.steps.length:who?.doing||(!t.who?'没人认领':'')}</small>
            {t.who&&<A id={who?.agent||t.who}/>}
          </button>
          {(openTask===t.id||t.state==='need')&&<div className="go-taskbody">
            <div className="row wrap">
              {t.who&&<button className="chip on" onClick={()=>details(t.who,t.id)}>处理详情</button>}
              {t.since&&<small>{duration(t.since,t.state==='doing'?now:t.time)}</small>}
            </div>
            {!!t.steps?.length&&<StepList t={t}/>}
            {!!(t.result||t.details)&&<Markdown text={t.result||t.details}/>}
            {!!t.files?.length&&<div className="pre small">{t.files.map(path=><button className="chip" key={path} disabled={!!busy} onClick={()=>send('file',{task:t.id,path})}>查看 {path}</button>)}</div>}
            {!finished&&t.state!=='failed'&&<Assign {...{r,t,send,busy}}/>}
            {t.who&&<button className="chip on" onClick={()=>setTarget(t.who)}>补一句给 {name(t.who)}</button>}
            {!t.who&&!t.details&&<small>等待成员认领</small>}
          </div>}
        </div>
      })}
      {!r.tasks.length&&<small className="line">等待成员添加任务</small>}
      {!r.each&&<button className="row go-addtask" onClick={onAdd}><I k="plus"/>加一件事</button>}
    </>}
  </div>
}
function repliesAfter(events,question){
  const replies=[]
  for(const a of events.slice(events.indexOf(question)+1)){
    if(a.by==='you'&&a.kind==='say')break
    if(a.kind==='say'&&!a.summary&&a.to?.includes('you'))replies.push(a)
  }
  return replies
}
function Speech({e,r,now,pick,send,catalog,showDialog,details,force}){
  const body=(r.each&&e.submission)||e.message
  const long=!e.summary&&body.length>600
  const [expanded,expand]=useState(false)
  useEffect(()=>{if(force)expand(true)},[force])
  const member=r.members.find(m=>m.id===e.by)
  const stamp=e.selection&&modelText(catalog.find(a=>a.id===member?.agent),e.selection,true)
  const to=[].concat(e.to||[]).filter(v=>v!=='you'),mine=e.by==='you'
  const replies=mine&&e.kind==='say'&&!to.length&&r.members.length>1?repliesAfter(r.events,e):[]
  const answer=r.each&&e.submission
  if(e.kind==='note'&&!answer)return <div className="go-note">
    <button disabled={!e.task&&!r.reviews.some(x=>x.id===e.id)} onClick={()=>e.task?pick(e.task,true):details(e.by,null,e.id)}><A id={e.by} size={17}/>{name(e.by)} {e.message}{stamp&&<small> · {stamp}</small>}
      {e.state==='done'&&<span> · {ago(e.time,now)}</span>}
    </button>
    {e.submission&&<details className="go-receipt"><summary>查看提交内容</summary><Markdown text={e.submission}/></details>}
    {!!e.files?.length&&<div className="row wrap">{e.files.slice(0,3).map((f,i)=><button className="chip" key={i} title={f} onClick={()=>pick(e.task)}><I k="file" size={13}/>{f.split('/').pop()}</button>)}{e.files.length>3&&<button className="chip" onClick={()=>pick(e.task)}>+{e.files.length-3}</button>}</div>}
  </div>
  return <div className={'go-speech'+(mine?' mine':'')+(e.summary?' synthesis':'')}>
    {answer&&<button className="go-original" onClick={()=>pick(e.task,true)}>第 {e.round} 轮 · 独立提交 ›</button>}
    {e.start&&r.each&&<small>第 {e.round} 轮 · 独立作答</small>}
    {!mine&&<div className="row">{e.summary&&<b className="blue">{e.recap?'所选回复汇总':r.each?'第 '+e.round+' 轮汇总':'任务汇总'}</b>}<button className="row go-speaker" title="查看成员会话" onClick={()=>details(e.by,e.task,r.reviews.find(x=>x.event===e.id)?.id)}><A id={e.by} size={19}/><b>{name(e.by)}</b></button>{stamp&&<small className="go-modelstamp cut" title={stamp}>{stamp}</small>}<small>{r.members.find(m=>m.id===e.by)?.device||r.device||'本机'} · {ago(e.time,now)}</small></div>}
    <div className={'go-bubble'+(e.kind==='error'?' error':'')}>{e.quote&&<div className="go-quote cut">{e.quote}</div>}
      {to.map(id=><span key={id} className="mention">@ <A id={id} size={16}/> {name(id)}</span>)}
      <Markdown text={long&&!expanded?body.split('\n')[0].slice(0,148):body}/>
      {long&&<button className="go-original" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?'收起':'看原文 · '+body.length+' 字'}<I k={expanded?'up':'down'} size={12}/></button>}
      {body.includes('(cut here:')&&<small className="line">原记录已截断，缺失部分无法从群记录恢复。</small>}
      {e.attachments?.map(f=><button key={f.id} className="chip" disabled={f.away} onClick={()=>send('file',{file:f.id})}>查看 {f.name}</button>)}
      {!!replies.length&&<button className="go-original" onClick={()=>showDialog({kind:'review',question:e,replies})}>汇总回复 · {replies.length} 条 <I k="right" size={13}/></button>}
    </div>
  </div>
}
function Room({r,catalog,enter,act,waiting,newGroup,now,showDialog,drafts}){
  const draft=drafts.current[r.id]
  const [to,target]=useState(draft?.to||''),[op,mode]=useState(draft?.op||'say'),[msg,type]=useState(draft?.msg||''),[openTask,setTask]=useState(null),[collapsed,collapse]=useState(false),[popup,pop]=useState(false),[expanded,expand]=useState(false)
  const [files,set]=useState(draft?.files||[]),[reading,loading]=useState(false)
  const [nextRound,setRound]=useState(draft?.nextRound||false)
  useEffect(()=>{drafts.current[r.id]={msg,to,op,files,nextRound}},[msg,to,op,files,nextRound])
  const startRound=nextRound&&!to&&op==='say'&&r.each&&r.completed
  const log=useRef(),follow=useRef(true),input=useRef()
  const [spot,highlight]=useState(null)
  const events=visibleEvents(r).filter(e=>!e.direct)
  const jobs=useLive(r,now)
  const latest=latestReview(r)
  const running=r.reviews.some(x=>x.state==='doing')
  const live=jobs.length>0&&!r.paused
  const doing=r.members.filter(m=>m.busy)
  const question=r.events.findLast(e=>e.kind==='say'&&e.by==='you')
  const replies=question&&!question.to?.length&&!question.start&&r.members.length>1?repliesAfter(r.events,question):[]
  const awaiting=!r.completed&&r.tasks.length>0&&r.tasks.every(t=>['done','failed'].includes(t.state))
  function pick(id,scroll=false){
    if(id&&!r.tasks.some(t=>t.id===id)){
      const earlier=r.past.find(t=>t.id===id)
      if(earlier?.rev)jump(earlier.rev)
      return
    }
    setTask(id)
    if(id)collapse(false)
    if(scroll&&id)requestAnimationFrame(()=>document.querySelector('.gohive [data-task="'+CSS.escape(id)+'"]')?.scrollIntoView({block:'nearest'}))
  }
  function jump(id){
    const e=r.events.find(x=>x.id===id)
    if(!e)return
    if(!events.some(x=>x.id===id)){
      if(e.task&&r.tasks.some(t=>t.id===e.task))pick(e.task,true)
      else if(e.task&&r.past.some(t=>t.id===e.task&&t.rev!==id))jump(r.past.find(t=>t.id===e.task).rev)
      return
    }
    follow.current=false;highlight({id})
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const el=log.current?.querySelector('[data-event="'+CSS.escape(id)+'"]')
      el?.scrollIntoView({block:'center'})
      el?.animate([{backgroundColor:'var(--active)'},{backgroundColor:'transparent'}],{duration:1700})
    }))
  }
  // The dialog can outlive this snapshot while a member submits their answer.
  const actions=useRef()
  useLayoutEffect(()=>{actions.current={jump,pick}})
  function details(who,task,job,group=false){
    const member=who||activeMember(r)
    if(!task&&!job&&!group){
      job=r.reviews.findLast(x=>x.who===member&&x.round===r.round)?.id
      if(!job)task=r.tasks.find(t=>t.who===member)?.id
    }
    if(task||job)pick(task||null)
    function focusReview(id){
      collapse(false);setTask(null)
      requestAnimationFrame(()=>{
        const row=document.querySelector('.gohive [data-review="'+CSS.escape(id)+'"]')
        row?.scrollIntoView({block:'nearest'});row?.focus()
      })
    }
    showDialog({kind:'activity',member,task,job,group,pick:(...args)=>actions.current.pick(...args),jump:id=>actions.current.jump(id),focusReview,target:setTarget,second:id=>showDialog({kind:'second',member:id,fill:draft=>{
      setTarget(id);update([msg,draft].filter(Boolean).join('\n\n'))
    }})})
  }
  const send=(op,body={})=>act(op,{room:r.id,...body})
  useLayoutEffect(()=>{if(follow.current&&log.current)log.current.scrollTop=log.current.scrollHeight},[events.at(-1)?.id,doing.length])
  function setTarget(id='',kind='say'){

    setRound(false);mode(kind);target(id);pop(false);input.current?.focus()
  }
  const go=()=>enter(null)
  const update=type
  async function submit(){
    if((!msg.trim()&&!(op==="say"&&files.length))||waiting||reading)return
    if(await send(startRound?'round':op,{text:msg,to,round:r.round,files:op==='say'?files:undefined})){if(op==='say')set([]);update('');setRound(false);mode('say');target('');follow.current=true;if(log.current)log.current.scrollTop=log.current.scrollHeight}
  }
  return <div className="go-room">
    <div className="go-chat">
      <header className="row"><Btn className="round lift" k="back" size={22} title="返回蜂巢" onClick={go}/>
        <button className="go-name lift" onClick={()=>details(null,null,null,true)}><b className="cut">{r.title}</b><small className="cut">{r.members.length} 个 Agent 和你 · {r.device||(r.members.some(m=>m.host)?'跨设备':'本机')}</small></button>
        <span className="grow"/>
        <button className="chip go-process" onClick={()=>running?details():details(openTask?r.tasks.find(t=>t.id===openTask)?.who:null,openTask)}>处理详情{running&&<i className="go-jobmark"/>}</button>
      </header>
      <div className="go-log scroll grow" ref={log} onScroll={e=>{const x=e.currentTarget;follow.current=x.scrollHeight-x.clientHeight-x.scrollTop<65}}>
        {r.empty&&<div className="go-blank"><I k="chat" size={26}/><b>等待首条任务</b><small>项目已创建。发送消息后，成员才会开始{r.each?'独立作答':'协作'}。</small></div>}
        {events.map(e=><div key={e.id} data-event={e.id}><Speech force={spot?.id===e.id?spot:null} {...{e,r,now,pick,send,catalog,showDialog,details}}/></div>)}
      </div>
      <div className="go-dock">
        <Pending {...{r,send,busy:waiting}}/>
        {live&&<div className="row">
          <LiveBar {...{jobs,expanded,expand,details,now}}/>
          <Btn k="stop" className="round lift" title={'全部暂停'} disabled={!!waiting} onClick={()=>send('stop')}/>
        </div>}


        {op==="say"&&<div className="row wrap go-tools">
          {r.each&&!r.empty&&!to&&<div className="row go-switch">
            <button aria-pressed={!startRound} onClick={()=>setRound(false)}>群聊</button>
            <button aria-pressed={startRound} disabled={!r.completed||live} title={r.completed?'全员重新独立作答并汇总':'等待本轮汇总完成'} onClick={()=>setRound(true)}>新一轮</button>
          </div>}
          <Files {...{files,set,loading}} disabled={!!waiting||reading}/>
        </div>}
        <div className="go-compose row lift">

            <Recipient {...{r,to,popup,pop}} onChoose={id=>setTarget(id,op)} icon={id=><A id={id}/>}/>
            {op==='add'&&<button className="chip on" onClick={()=>mode('say')}>加任务 ×</button>}
            <textarea disabled={!!waiting} ref={input} rows={1} value={msg} onChange={e=>update(e.target.value)} onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.nativeEvent.isComposing)submit()}} placeholder={startRound?'输入新问题，全员独立作答后汇总…':op==='add'?'任务标题，最多 180 字':r.paused?'发送后继续协作…':to?'对 '+name(to)+' 说…':r.empty?'输入首条任务，发送后开始…':r.each?'群聊补充，不自动汇总…':'对大家说…'}/>

          <Btn className="round" k="send" size={21} title={op==='add'?'确认添加任务':'发送消息'} disabled={!!waiting||reading||(!msg.trim()&&!(op==="say"&&files.length))} onClick={()=>submit()}/>
        </div>
      </div>
    </div>
    <div className="go-boardcol scroll">
      {r.members.length>1&&<button className="go-review row full glass" onClick={()=>showDialog({kind:'review'})}>
        <span className="grow cut">{r.each?'独立作答':'分工做'} · {r.review.leader?name(r.review.leader)+' 汇总':'自动选汇总人'}</span>
        <span className="blue">汇总设置</span><I k="right" size={13}/>
      </button>}
      {!!replies.length&&!running&&<button className="chip on go-recent-recap" onClick={()=>showDialog({kind:'review',question,replies})}>{latest?.extra&&latest.source.question===question.id?'重新汇总':'汇总最近的'} {replies.length} 条回复</button>}
      {awaiting&&!r.paused&&!running&&<button className="chip on" disabled={!!waiting||!!doing.length} onClick={()=>send('retryReview',{round:r.round,confirm:true})}>{doing.length?'等待汇总':'重新发起汇总'}</button>}
      <button className="go-members lift go-roster scroll" aria-label="群成员" onClick={()=>showDialog({kind:'room',r})}>{r.members.map(m=>{
        const a=catalog.find(a=>a.id===m.agent)
        const text=m.host?'对方设备':(m.live?'':m.previous?'上次 · ':'预设 · ')+modelText(a,m.selection||a?.defaults)
        return <span className="row" key={m.id} title={name(m.agent)+' · '+text}><A id={m.agent} size={19}/><span className="cut">{name(m.agent)}</span><small className="cut grow">{text}</small><I k="right" size={13}/></span>
      })}</button>
      <TaskBoard {...{r,send,details,now,busy:waiting,openTask,setTask,setTarget,collapsed,toggle:()=>collapse(!collapsed),onAdd:()=>setTarget('','add')}}/>
    </div>
  </div>
}
function Dialog({title,close,children,waiting}){
  const box=useRef()
  useLayoutEffect(()=>{
    const previous=document.activeElement
    const node=box.current
    node.showModal()
    const focus=node.querySelector('input[aria-label="项目名称"],textarea,input[type=search]')
    if(focus)focus.focus({preventScroll:true})
    node.scrollTop=0
    return()=>{node.close();if(previous?.isConnected)previous.focus({preventScroll:true})}
  },[])
  return <dialog className="go-dialog" aria-label={title} ref={box} onCancel={e=>{e.preventDefault();if(!waiting)close()}} onClick={e=>{if(!waiting&&e.target===box.current){const b=box.current.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}}>
    <div className="go-dialogtop row"><h2 className="grow cut">{title}</h2><Btn k="cross" title="关闭弹窗" onClick={close} disabled={!!waiting}/></div>
    {children}
  </dialog>
}
function Diagram({each}){
  const hex=(x,y,s,lit)=><path key={x+'-'+y} transform={'translate('+x+' '+y+') scale('+s+')'} d="M0-12 10.4-6V6L0 12-10.4 6V-6Z" fill={lit?'var(--gold)':'var(--soft)'} fillOpacity={lit?.5:1} stroke="var(--sub)" strokeWidth="1.3"/>
  return <svg width="102" height="54" viewBox="0 0 102 54" aria-hidden="true">
    <g stroke={each?'var(--sub)':'var(--gold)'} strokeWidth={each?1:1.9}><path d={each?'M27 17 62 24M38 27H62M27 37 62 30':'M29 24 59 16M29 27H71M29 30 59 38'}/></g>
    {each?<>{hex(11,12,.75,true)}{hex(26,27,.75,true)}{hex(11,42,.75,true)}{hex(80,27,1,false)}</>:<>{hex(13,27,1.08,false)}{hex(70,12,.75,true)}{hex(84,27,.75,true)}{hex(70,42,.75,true)}</>}
  </svg>
}
const auth=a=>a?.remote?'已连接':!a?.installed?'未安装':a.auth==='unavailable'?'连接失败':!a.ready?'需要登录':a.auth==='ok'?'已用账号登录':'已检测到'
function NewRoom({init,data,act,waiting,error}){
  const [project,rename]=useState(''),[selections,pick]=useState({})
  const [each,how]=useState(!!init.each),[goal,edit]=useState(''),[confirm,review]=useState(false)
  const all=data.catalog,ready=all.filter(a=>a.ready).map(a=>a.id)
  const [folder,path]=useState(''),[files,set]=useState([]),[reading,loading]=useState(false),[modes,permit]=useState({})
  const local=all.filter(a=>a.ready&&!a.remote).map(a=>a.id)
  const leadId=ready.find(id=>id===init.lead)||local.find(x=>aid(x)===aid(init.lead))||local[0]
  const [ids,setIds]=useState(()=>initialMembers(local,leadId,init.solo))
  const [reviewer,configure]=useState({leader:'',focus:''})
  const [first,lead]=useState([leadId].filter(Boolean))
  const tool=id=>all.find(a=>a.id===id)
  const title=id=>name(id)+(tool(id)?.on?' · '+tool(id).on:'')
  const access=id=>modes[id]||tool(id)?.defaults?.mode||tool(id)?.modes?.[0]
  const ordered=[...first,...ids.filter(x=>!first.includes(x))]
  function toggle(id){
    const next=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]
    setIds(next)
    if(!next.includes(reviewer.leader))configure({...reviewer,leader:''})
    const kept=first.filter(x=>next.includes(x))
    lead(kept.length?kept:next.slice(0,1))
  }
  const empty=!goal.trim()
  const choice=id=>selections[id]||tool(id)?.defaults||{}
  const eligible=(!empty||!!project.trim()&&!files.length)&&ids.length>=(init.solo?1:2)&&ids.length<=8&&ids.some(id=>local.includes(id))&&ids.every(id=>ready.includes(id))&&!waiting&&!reading
  const top=useRef()
  useLayoutEffect(()=>{top.current.closest('dialog').scrollTop=0},[confirm])
  return <div className="go-form" ref={top}>
    {confirm?<><h3>{empty?'确认创建空项目':'确认运行任务'}</h3>{project.trim()&&<b className="pre">{project.trim()}</b>}
      {!init.solo&&<small>汇总人 · {reviewer.leader?title(reviewer.leader):'自动选择首位在线成员'}{reviewer.focus&&' · '+reviewer.focus}</small>}
      {empty?<p>只保存项目和成员设置。不会发送消息或派发任务。</p>:<div className="glass pre go-confirm">{goal}</div>}
      <div className="row wrap">{ordered.map(id=><span className="chip" key={id}><A id={id}/>{title(id)} {tool(id)?.remote?'':modelText(tool(id),choice(id))} · {tool(id)?.remote?'对方设备权限':modeTitle(access(id))}</span>)}{init.solo?'单独对话':each?'各想各的':'分工做'}</div>
      {!empty&&<p>任务会发给所选工具，可能多轮调用模型并消耗各自的额度。成员按各自权限使用本机工具。工作目录不限制它们访问其他文件。</p>}
      {ids.some(id=>tool(id)?.remote)&&<p>任务会发往选中的受信设备。各设备使用各自文件，附件仅保存在本机。</p>}
      {files.length>0&&<div className="go-inset">将复制到工作目录并供成员读取 · {files.map(f=>f.name).join('、')}</div>}
      <div className="go-inset">{folder.trim()||data.work+' / 任务-…'}</div>
      <div className="row"><button className="chip" onClick={()=>review(false)} disabled={!!waiting}>返回修改</button><span className="grow"/>
        <button className="go-action" disabled={!eligible} onClick={()=>act('create',{...reviewer,each,agents:ordered,first,title:project.trim(),empty,selections,goal,confirm:true,files,modes,solo:!!init.solo,folder:folder.trim(),folderConfirm:!!folder.trim()})}>{waiting?'处理中…':empty?'只创建项目':'确认并开始'}</button></div>
    </>:<>
      <h3>项目名称 <small>只填名称即可创建空项目</small></h3>
      <input className="go-path" aria-label="项目名称" value={project} onChange={e=>rename(e.target.value)} maxLength={120} placeholder="例如，季度复盘"/>
      <h3>首条任务 <small>可选，确认开始后才会发送</small></h3>
      <textarea rows={2} placeholder="留空，稍后在项目里发送需求" aria-label="首条任务"  value={goal} onChange={e=>edit(e.target.value)} maxLength={10000}/>
      <Files {...{files,set,loading}} disabled={!!waiting||reading}/>
      {!init.solo&&<><h3>怎么做</h3><div className="go-modes">{[false,true].map(x=><button key={''+x} aria-pressed={x===each} onClick={()=>how(x)}><Diagram each={x}/><b>{x?'各想各的':'分工做'}</b><span>{x?'都答一遍，再合成结论':'拆成几件，各做一份'}</span></button>)}</div>
      <h3>叫上谁 <small>2 至 8 位，至少一位来自本机</small></h3>
      <div className="row wrap">{all.map(a=><button className="chip" aria-pressed={ids.includes(a.id)} key={a.id} disabled={!a.ready} onClick={()=>toggle(a.id)}><A id={a.id} size={22}/>{title(a.id)}{!a.ready?' · '+auth(a):''}</button>)}</div></>}
      {ids.length>0&&<><h3>成员设置 <small>仅用于本项目</small></h3><div className="go-choices">{ids.map(id=><div className="go-choicecard glass" key={id}><div className="row"><A id={id} size={22}/><span className="grow cut">{title(id)}</span>{tool(id)?.remote?<small>对方设备权限</small>:<Mode id={id} modes={tool(id)?.modes} value={access(id)} change={v=>permit({...modes,[id]:v})}/>}</div>
        {tool(id)&&!tool(id).remote&&<ModelPicker agent={tool(id)} value={choice(id)} change={v=>pick({...selections,[id]:v})} disabled={!!waiting}/>}</div>)}</div></>}
      {!init.solo&&!each&&ids.length>0&&<><h3>由谁开头</h3><div className="row wrap">{ids.map(id=><button className="chip" key={id} aria-pressed={first.includes(id)} onClick={()=>lead(first.includes(id)?first.length>1?first.filter(x=>x!==id):[id]:[id,...first])}><A id={id}/>{title(id)}</button>)}</div></>}
      {!init.solo&&ids.length>1&&<ReviewFields members={ordered.map(id=>({id,label:title(id)}))} value={reviewer} set={configure}/>}
      <h3>在哪个文件夹</h3><input className="go-path" value={folder} onChange={e=>path(e.target.value)} aria-label="工作目录" placeholder="留空在 ~/DSH-蜂巢 下新建，或填绝对路径"/>
      <div className="row go-bottom"><small>{ids.length>8?'最多选择 8 位成员':!ids.some(id=>local.includes(id))?'请至少选择一位本机成员':empty?files.length?'附件需要首条任务':'不启动任务':'下一步核对任务与成员'}</small><span className="grow"/><button className="go-action" onClick={()=>review(true)} disabled={!eligible}>下一步</button></div>
    </>}
    {error&&<p role="alert" className="error">{error}</p>}
  </div>
}
function Search({rooms,enter,now}){
  const [q,set]=useState('')
  const word=q.trim().toLowerCase()
  return <><input type="search" value={q} onChange={e=>set(e.target.value)} placeholder="搜索群名、消息或任务" aria-label="搜索对话"/>
    <div className="go-results">{rooms.filter(r=>!word||[r.title,...r.tasks.map(t=>t.title),...r.events.map(e=>e.message)].join(' ').toLowerCase().includes(word)).map(r=><button className="row full" key={r.id} onClick={()=>enter(r.id)}><I k="chat"/><b className="grow cut">{r.title}</b><small>{ago(r.updated,now)}</small></button>)}</div>
    <small className="go-none">没有匹配的对话</small></>
}
function Extras({page,net,catalog,act,waiting,showDialog,rooms,enter,now,newGroup}){
  if(page==='chat')return <div className="go-extra scroll"><h1>对话</h1><div className="glass"><Search {...{rooms,enter,now}}/></div><button className="go-add" onClick={()=>newGroup()}><I k="plus"/>拉一个群</button></div>
  if(page==='device')return <Network {...{net,act,waiting}}/>


  return <div className="go-extra scroll"><h1>Agent</h1><div className="row"><span className="grow">当前蜂巢 · {catalog.filter(a=>a.ready).length} 个可用</span><button className="chip" disabled={!!waiting} onClick={()=>act('refresh')}><I k="refresh" size={14}/>{waiting?'检测中…':'重新检测'}</button></div><div className="glass">
    {catalog.map(a=><button className="row go-info full" key={a.id} onClick={()=>showDialog({kind:'agent',agent:a.id})}><A id={a.id} size={30}/><div className="grow">{a.id==='claude'?'Claude Code':name(a.id)}<small className="line">{a.on||a.version} · {auth(a)}</small></div>{a.ready&&<span className="go-modelstamp cut" title={modelText(a)}>{a.checking?'检测中…':a.modelError||modelText(a)}</span>}<i className={'dot '+(a.ready?'good':'')}/><I k="right"/></button>)}
    </div><small className="line">Agent 在各自所在设备上运行，使用各自的账号和额度。标为「已检测到」的工具会在运行时验证账号。首次使用请点「重新检测」读取模型列表。</small></div>
}
function Sidebar({page,net,navigate,rooms,selected,enter,showDialog,newGroup,read,catalog}){
  const [filter,set]=useState(0)
  const shown=rooms.filter(r=>[true,busy(r),pending(r),(read[r.id]||0)<r.updated][filter])
  const labels={chat:'对话',hive:'蜂巢',device:'设备',agent:'Agent'}
  const count=1+(net?.devices||[]).filter(d=>d.online).length
  const rows=catalog.filter(x=>x.installed).map(x=>x.id)
  return <aside className="go-side">
    <nav>{Object.entries(labels).map(([k,v])=><button className={'row full '+(page===k?'selected':'')} key={k} onClick={()=>navigate(k)}><I k={k} size={18}/><span className="grow">{v}</span><small>{k==='hive'?rooms.filter(pending).length||'':k==='device'?count:''}</small></button>)}</nav>
    <div className="go-tools row wrap">{rows.map((id,i)=><button key={id} className={'chip '+(i===0?'ink':'')} onClick={()=>showDialog({kind:'agent',agent:id})}><A id={id} size={15} plain/>{id==='claude'?'Claude Code':name(id)}{catalog.find(a=>a.id===id)?.on?' · '+catalog.find(a=>a.id===id).on:''}</button>)}</div>
    <div className="row go-recent"><b className="grow">最近</b><Btn k="edit" title="新建群" onClick={()=>newGroup()}/></div>
    <div className="row go-filters">{['全部','运行中','待确认','未读'].map((title,i)=><button key={i} className={'chip '+(filter===i?'ink':'')} onClick={()=>set(i)}>{title}</button>)}</div>
    <div className="scroll grow">{[['今天',0,1],['昨天',1,2],['更早',2,Infinity]].map(([title,a,b])=>{
      const rows=shown.filter(r=>{const age=Math.floor((new Date().setHours(24,0,0,0)-r.updated)/86400000);return age>=a&&age<b})
      return rows.length?<div key={title}><small className="line">{title}</small>{rows.map(r=><button className={'row full go-recentrow '+((selected===r.id||(!selected&&page==='hive'&&r.id===shown[0].id))?'selected':'')} key={r.id} onClick={()=>enter(r.id)}><span className="grow cut">{r.title}</span>{(read[r.id]||0)<r.updated&&<i className="dot"/>}</button>)}</div>:null
    })}{!shown.length&&<small className="line">暂无对话</small>}</div>
    <div className="row go-foot"><i className="dot good"/><div className="grow">本机<small className="line">{count+' 台设备在线'}</small></div><Btn k="settings" title="蜂巢设置" onClick={()=>showDialog({kind:'settings'})}/></div>
  </aside>
}
async function request(op,fields){
  const nonce=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(16).slice(2)
  const res=await fetch('/local-hive/v1',{method:'POST',headers:{'Content-Type':'application/json','X-Local-Hive':'1'},body:JSON.stringify({op,nonce,...fields}),signal:AbortSignal.timeout(48000)})
  const result=await res.json().catch(()=>{throw Error('未连接到蜂巢服务（'+res.status+'）')})
  if(!res.ok||(!result.catalog&&!result.file&&!result.preview))throw Error(result.error||'无法读取本机状态')
  return result
}

function Panel({exit,openSession}){
  const [data,show]=useState(),[selected,go]=useState(null),[waiting,setBusy]=useState(''),[error,warn]=useState(''),[init,dialog]=useState(null)
  const [page,setPage]=useState('hive'),[fold,foldUp]=useState(()=>window.innerWidth<=810),[theme,setTheme]=useState(()=>localStorage.getItem('hive.palette')||'auto')
  const [now,setNow]=useState(Date.now),[read,mark]=useState({})
  const writing=useRef(false),reading=useRef(false),rev=useRef(0),drafts=useRef({})

  const rooms=data?.rooms||[]
  const room=rooms.find(r=>r.id===selected)
  const showDialog=d=>{if(!writing.current){warn('');dialog(d)}}
  const close=()=>showDialog(null)
  function enter(id){
    go(id);setPage('hive');dialog(null);if(window.innerWidth<=810)foldUp(true)
    if(id)mark(v=>({...v,[id]:Date.now()}))
  }
  useEffect(()=>{if(room?.updated)mark(v=>v[room.id]>=room.updated?v:{...v,[room.id]:room.updated})},[room?.id,room?.updated])
  function navigate(k){enter(null);setPage(k)}

  function newGroup(lead,solo=false){showDialog({kind:'new',lead,solo})}
  async function act(op,fields){
    const polling=op==='state'
    if(writing.current||(polling&&reading.current))return
    if(polling)reading.current=true
    else{writing.current=true;setBusy(op);warn('')}
    const token=++rev.current
    try{
      const response=await request(op,fields)
      if(token!==rev.current)return
      if(op==='file'){dialog({kind:'file',file:response.file});return true}
      show(response);setNow(Date.now())
      if(response.selected){enter(response.selected)}
      if(polling)warn(v=>v.startsWith('连接中断')?'':v)
      return true
    }catch(e){if(token===rev.current)warn((polling?'连接中断 · ':'')+e.message)}
    finally{if(polling)reading.current=false;else{writing.current=false;setBusy('')}}
  }
  useEffect(()=>{act('state')},[])
  const interval=data?.catalog.some(a=>a.checking)?900:rooms.some(busy)||room?.reviews.some(x=>x.state==='doing')?700:3000
  useEffect(()=>{const id=setInterval(()=>{if(!document.hidden)act('state')},interval);return ()=>clearInterval(id)},[interval])
  useEffect(()=>{
    function key(e){
      if(e.isComposing||init||!data)return
      if(e.key==='Escape'&&document.querySelector('.gohive .go-recipient [aria-expanded=true]'))return
      if(e.key==='Escape'&&room){e.stopPropagation();enter(null)}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopPropagation();showDialog({kind:'search'})}
    }
    window.addEventListener('keydown',key,true)
    return()=>window.removeEventListener('keydown',key,true)
  },[!!init,!!room,!!data])

  const catalog=data?.catalog||[]
  const props={net:data?.network,catalog,rooms,enter,act,showDialog,newGroup,now,waiting}
  const agent=init&&(catalog.find(a=>a.id===init.agent)||catalog.find(a=>!a.remote&&aid(a.id)===aid(init.agent)))
  const title=init&&({new:init.solo?'单独对话':'拉一个群',settings:'蜂巢设置',agent:name(init.agent),search:'搜索对话',review:init.question?'汇总回复':'汇总设置',activity:'处理详情',second:'请其他成员复核',file:init.file?.name,room:init.r?.title})[init.kind]
  return <div className="gohive" data-palette={theme}>
    <style>{css}</style>
    <div className="go-titlebar row">
      <Btn className="go-fold" k="panel" size={20} aria-expanded={!fold} title={fold?'展开侧栏':'收起蜂巢侧栏'} onClick={()=>foldUp(!fold)}/>
      <button className="go-find row" onClick={()=>showDialog({kind:'search'})}><I k="search" size={16}/><span className="grow cut">搜索对话</span><small>⌘ K</small></button>
      <span className="grow"/>

      <button className="row go-exit" onClick={exit} aria-label="返回 DSH"><I k="back" size={14}/>DSH</button>
    </div>
    {data?<div className={'go-surface '+(fold?'fold':'')}>
      {!fold&&<Sidebar {...props} {...{navigate,page,selected,read}}/>}
      <main>{room?<Room key={room.id} r={room} {...props} drafts={drafts}/>:page==='hive'?<Overview {...props}/>:<Extras {...props} page={page}/>}</main>
    </div>:<div className="go-loader"><I k="hive" size={28}/>正在连接本机蜂巢…</div>}
    {error&&!init&&<div role="alert" className="go-error">{error}<button className="chip" onClick={()=>{warn('');act('state')}}>刷新</button></div>}
    {init&&<Dialog key={init.kind} {...{title,close,waiting}}>
      {init.kind==='review'&&room&&<ReviewDialog r={room} {...{init,act,waiting,error,close}}/>}
      {init.kind==='file'&&<FilePreview file={init.file}/>}
      {init.kind==='second'&&room&&<SecondLook r={room} nav={init} close={close}/>}
      {init.kind==='activity'&&room&&<Activity r={room} nav={init} now={now} close={close} openFile={fields=>act('file',{...fields,room:room.id})} initial={init.member} preview={member=>request('preview',{room:room.id,member})} openSession={openSession}/>}
      {init.kind==='search'&&<Search {...props}/>}
      {init.kind==='activity'&&error&&<p role="alert">{error}</p>}
      {init.kind==='new'&&data&&<NewRoom {...{init,data,act,waiting,error}}/>}



      {init.kind==='settings'&&<><h3>外观</h3><div className="row wrap">{['auto','light','dark'].map((k,i)=><button className="chip" aria-pressed={theme===k} key={k} onClick={()=>{setTheme(k);localStorage.setItem('hive.palette',k)}}>{['跟随系统','浅色','深色'][i]}</button>)}</div>

        </>}
      {init.kind==='agent'&&<><div className="row"><A id={init.agent} size={48}/><div>{agent?(agent.on||'本机')+' · '+auth(agent):'未检测到工具'}<small className="line">{agent?.version}</small></div></div>
        <div className="go-results">{rooms.filter(r=>r.members.some(m=>aid(m.agent)===aid(init.agent))).map(r=><button key={r.id} className="row full" onClick={()=>enter(r.id)}><I k="chat"/>{r.title}</button>)}</div>
        {agent?.id==='acp:workbuddy'&&!agent.remote&&<p>使用腾讯 WorkBuddy Code CLI 的账号与额度。它与 WorkBuddy 桌面应用的登录状态可能不同。</p>}
        {agent?.id==='acp:workbuddy'&&agent.installed&&!agent.ready&&<>
          <p>{agent.auth==='unavailable'?'未连上 CLI，请先重新检测。':'请在终端运行下面的命令，按提示登录或输入 /login。完成后重新检测。'}</p>
          <input className="go-path" readOnly aria-label="WorkBuddy 登录命令" onFocus={e=>e.target.select()} value="codebuddy"/>
          <button disabled={!!waiting} className="go-add" onClick={()=>act('refresh')}>{waiting?'检测中…':'重新检测登录状态'}</button>
          {error&&<p role="alert">{error}</p>}
        </>}
        {agent?.id==='acp:pi'&&<p>使用本机 Pi 的扩展和权限。可在下方「新会话默认设置」中选择模型。蜂巢工具只在通过此插件启动的 Pi 会话内加载。</p>}
        {agent?.id==='acp:agy'&&<p>通过 Antigravity CLI 连接。{agent.installed?'使用 CLI 的账号与额度。若提示需要登录，请按插件说明完成 CLI 登录后重新检测。':'请安装支持 agy acp 的 CLI 后重新检测。'}</p>}
        {agent?.ready&&!agent.remote&&agent.defaults&&<Defaults {...{agent,act,waiting,error}}/>}
        {agent?.ready&&!agent.remote&&<button className="go-add" onClick={()=>newGroup(agent.id,true)}>单独对话</button>}
        {agent?.ready&&<button className="go-add" onClick={()=>newGroup(agent.id)}>由 {name(init.agent)} 牵头建群</button>}</>}
      {init.kind==='room'&&<><p>{init.r.folder}</p>
        <Summary r={room||init.r} act={act}/>
        {(room||init.r).members.map(m=><Member {...{m,catalog}} key={m.id} busy={!!waiting} apply={v=>act('member',{room:init.r.id,member:m.id,model:v.model,effort:v.effort,confirm:true})} save={mode=>act('mode',{room:init.r.id,member:m.id,mode,confirm:true})}/>)}
        {error&&<p role="alert" className="error">{error}</p>}
        {<button className="go-add" disabled={!!waiting||(room||init.r).paused} onClick={()=>act('stop',{room:init.r.id}).then(ok=>{if(ok)close()})}>全部暂停</button>}</>}
    </Dialog>}
  </div>
}
export const inject=['slots','layout']
export function apply(ctx){
  const openSession=id=>{
    const workspace=ctx.get?.('uiWorkspace')
    const sessions=ctx.get?.('sessions')
    if(!workspace?.openSession||!sessions?.list?.getSnapshot()?.byId?.[id])return false
    workspace.openSession(id)
    return true
  }
  ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:'local-hive'},()=> <Panel openSession={openSession} exit={()=>ctx.layout.selectPanel(null)}/>))
  ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:'local-hive',order:16,label:'蜂巢'},({size})=><I k="hive" size={size}/>))
}
