import * as React from 'react'
import {name,clock,holding} from './model.js'
import {chronicle,blockers,jobName,phase,duration} from './board.js'
import {Markdown} from './markdown.jsx'
import {download} from './controls.jsx'
const {useState,useRef,useEffect}=React
export const MemberName=(r,id)=>name(r.members.find(m=>m.id===id)?.agent||id)
export function ReviewLine({r,x,details}){
  return <button data-review={x.id} className={'row full go-job '+x.state} onClick={()=>details(x.who,null,x.id)}>
    <span className="go-jobmark"/><span className="cut grow">{MemberName(r,x.who)} · {jobName(x)}</span><small>{phase(x)} ›</small>
  </button>
}
export function ReviewRecord({r,x,jump,focus}){
  const event=r.events.find(e=>e.id===x.event)
  const sources=x.source?[x.source.question,...x.source.replies].map(id=>r.events.find(e=>e.id===id)).filter(Boolean):
    r.each?r.events.filter(e=>e.round===x.round&&(e.start||e.submission)):[]
  return <section className="go-record glass">
    <div className="row"><b className="grow">{jobName(x)} · {phase(x)}</b><small>{clock(x.time||Date.now())}</small></div>
    {x.source?.focus&&<p>{x.source.focus}</p>}
    {!!sources.length&&<details><summary>本次问题和 {sources.length-1} 条回复</summary>
      {sources.map(e=><button key={e.id} className="line cut full go-ref" onClick={()=>jump(e.id)}>{MemberName(r,e.by)} · {(e.submission||e.message).slice(0,110)}</button>)}</details>}
    <div className="row wrap">
      {x.round===r.round&&<button className="chip on" onClick={focus}>定位看板</button>}
      {(event||x.extra)&&<button className="chip" onClick={()=>jump(event?.id||x.id)}>定位消息</button>}
    </div>
    {event&&<Markdown text={event.message}/>}
  </section>
}
export function RoomDigest({r,now,locate,openFile}){
  const [all,more]=useState(false),[copied,set]=useState('')
  const entries=chronicle(r.events)
  const held=blockers(r,now)
  const need=r.tasks.filter(t=>t.state==='need').map(t=>t.question||t.title).concat(r.members.flatMap(m=>m.asks.map(a=>name(m.agent)+' · '+a.title)))
  const outputs=[...r.tasks,...r.past||[]].flatMap(t=>(t.files||[]).map(path=>({task:t.id,path})))
  const attachments=r.events.flatMap(e=>e.attachments||[])
  const done=r.tasks.filter(t=>t.state==='done')
  const copy=async()=>{try{await navigator.clipboard.writeText(r.folder);set('已复制')}catch{set('请手动复制')}}
  return <div className="go-form">
    <b>{r.each?'各想各的':'分工做'} · {r.members.length} 位成员</b>
    <div className="go-figures">{[[done.length+'/'+r.tasks.length,'本轮完成'],[r.events.filter(e=>e.kind==='say').length,'发言'],[duration(r.created,now),'建群时长']].map(([v,k])=><div key={k}><b>{v}</b><small>{k}</small></div>)}</div>
    {need.length>0&&<div className="go-record glass"><b className="blue">等你决定</b>{need.map((q,i)=><p key={i}>{q}</p>)}</div>}
    {held.length>0&&<div className="go-record glass"><b>受阻</b>{held.map((v,i)=><p key={i}>{v}</p>)}</div>}
    {done.length>0&&<><h3>已完成</h3>{done.map(t=><details className="go-receipt" key={t.id}><summary>{MemberName(r,t.who)} · {t.title}</summary><Markdown text={t.result||t.title}/></details>)}</>}
    {(outputs.length+attachments.length)>0&&<><h3>附件和产物</h3>
      {attachments.map(f=><button className="go-ref cut" key={f.id} disabled={f.away} onClick={()=>openFile({file:f.id})}>{f.name}{f.away?' · 保存在对方设备':''}</button>)}
      {outputs.map(f=><button className="go-ref cut" key={f.task+f.path} onClick={()=>openFile(f)}>{f.path}</button>)}</>}
    {r.folder&&<div className="row"><small className="grow pre">{r.folder}</small><button className="chip" onClick={copy}>{copied||'复制目录'}</button></div>}
    {!!entries.length&&<h3>时间脉络</h3>}
    {(all?entries:entries.slice(0,8)).map(g=><div className="go-burst" key={g.items[0].id}>
      <details><summary><span className={g.talk?'talk':''}/>{new Date(g.start).toLocaleDateString('zh-CN')} {clock(g.start)}　{g.talk?'发言':'工作'} · {g.items.length} 条</summary>
        {g.items.map(e=><button key={e.id} className="go-ref full line cut" onClick={()=>locate(e)}>{MemberName(r,e.by)} · {e.message}</button>)}
      </details>{g.gap&&<small>间隔 {g.gap}</small>}
    </div>)}
    {entries.length>8&&<button className="chip" onClick={()=>more(!all)}>{all?'收起':'查看全部 '+entries.length+' 组动态'}</button>}
  </div>
}
export function FilePreview({file}){
  const ext=file.name.split('.').pop()?.toLowerCase()
  const image=/^image\/(png|jpeg|gif|webp)$/.test(file.mediaType)
  const text=!image&&(file.mediaType?.startsWith('text/')||['txt','md','json','yaml','csv','yml'].includes(ext))
  const raw=text?new TextDecoder().decode(Uint8Array.from(atob(file.data.slice(0,128000)),c=>c.charCodeAt(0))):''
  return <div className="go-form">
    {image?<img className="go-file-image" alt={file.name} src={'data:'+file.mediaType+';base64,'+file.data}/>:text?
      (ext==='md'?<Markdown text={raw}/>:<pre className="pre">{raw}</pre>):<p>此类型请下载后查看。</p>}
    {text&&file.data.length>128000&&<small>仅预览开头，下载可查看完整文件。</small>}
    <button className="go-action" onClick={()=>download(file)}>下载 · {Math.ceil(file.size/1024)} KB</button>
  </div>
}
// HiveLiveMemory: remember the two preceding actions while the same session is active.
export function useLive(r,now){
  const ref=useRef(new Map())
  const rows=r.members.filter(m=>m.busy||m.waiting||m.asks.length||r.reviews?.some(x=>x.who===m.id&&x.state==='doing'))
  const jobs=rows.map(m=>{
    const last=ref.current.get(m.id)
    const review=r.reviews?.findLast(x=>x.who===m.id&&x.state==='doing')
    const t=holding(r,m.id)
    const action=m.doing||last?.action||''
    const prev=last?.action&&action!==last.action?[...last.prev,last.action].slice(-2):last?.prev||[]
    return {m,t,review,prev,action,since:last?.since||review?.time||t?.since||now,changed:action!==last?.action?now:last?.changed||now}
  }).sort((a,b)=>b.changed-a.changed)
  useEffect(()=>{ref.current=new Map(jobs.map(j=>[j.m.id,j]))})
  return jobs
}
export function LiveBar({jobs,expanded,expand,details,now}){
  const first=jobs[0]
  return <div className="lift grow go-doing scroll">
    <button className="row full" aria-expanded={expanded} onClick={()=>expand(!expanded)}>
      <b>{name(first.m.agent)}</b><span className="grow cut">{first.review?jobName(first.review):first.action||first.t?.title||'工作中'}</span>
      <small>{jobs.length>1?jobs.length+' 位成员':duration(first.since,now)}</small>{expanded?'⌄':'⌃'}
    </button>
    {expanded&&jobs.map(({m,t,review,action,prev,since})=><button className="full go-live" key={m.id} onClick={()=>details(m.id,review?null:t?.id,review?.id)}>
      <span className="row"><b>{name(m.agent)}</b><span className="grow cut">{m.waiting?'等你决定':action||t?.title||'工作中'}</span><small>{duration(since,now)} ›</small></span>
      {!!t?.steps?.length&&<small className="line cut">第 {Math.min(t.step+1,t.steps.length)} / {t.steps.length} 步 · {t.steps[t.step]}</small>}
      {!!prev.length&&<small className="line cut">{prev.join(' → ')}</small>}
    </button>)}
  </div>
}

// Desktop adaptation of hive_recipient.dart. A short press keeps the ordinary menu.
export function Recipient({r,to,popup,pop,onChoose,icon}){
  const [dial,show]=useState(null),[hover,setHover]=useState(null)
  const press=useRef({}),root=useRef()
  const choices=['',...r.members.map(m=>m.id)]
  const label=id=>id?MemberName(r,id):'大家'
  const cancel=()=>{clearTimeout(press.current.timer);show(null);setHover(null);pop(false)}
  useEffect(()=>{
    const outside=e=>{if(!root.current?.contains(e.target))cancel()}
    const key=e=>{if(e.key==='Escape')cancel()}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',key)
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);clearTimeout(press.current.timer)}
  },[])
  function start(e){
    if(e.button!==0)return
    e.currentTarget.setPointerCapture(e.pointerId)
    const x=e.clientX,y=e.clientY
    const radius=Math.min(210,Math.max(138,choices.length*23),innerWidth-162,innerHeight-96)
    const left=Math.min(innerWidth-radius-106,Math.max(57,x)),top=Math.max(radius+56,y)
    press.current={timer:setTimeout(()=>{
      press.current.held=true;pop(false)
      show(choices.map((id,i)=>{
        const angle=Math.PI*i/(2*(choices.length-1))
        return {id,x:left+radius*Math.sin(angle),y:top-radius*Math.cos(angle)}
      }))
    },360)}
  }
  function move(e){
    if(!dial||!e.buttons)return
    const distance=p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)
    const item=dial.reduce((a,b)=>distance(a)<distance(b)?a:b)
    press.current.target=distance(item)<48?item.id:null
    setHover(press.current.target)
  }
  const choose=id=>{cancel();onChoose(id)}
  return <div ref={root} className="go-recipient">
    <button className="go-to" title="点击选择收件人，长按滑选" aria-label="选择收件人" aria-expanded={!!dial||popup}
      onContextMenu={e=>e.preventDefault()} onPointerDown={start} onPointerMove={move} onPointerCancel={cancel}
      onPointerUp={()=>{clearTimeout(press.current.timer);if(dial&&press.current.target!=null)choose(press.current.target)}}
      onClick={e=>{if(!e.detail||!press.current.held){show(null);pop(!popup)}}}>@{to?label(to):''}</button>
    {popup&&<div className="go-menu lift">{choices.map(id=><button key={id} className="row" onClick={()=>choose(id)}>{id&&icon(id)}{label(id)}</button>)}</div>}
    {dial&&<div className="go-dial"><div className="go-dial-mask" onClick={cancel}/>{dial.map(p=><button key={p.id} style={{left:p.x,top:p.y}} className="lift" aria-pressed={hover===p.id} onClick={()=>choose(p.id)}>{p.id?icon(p.id):'@'}<small>{label(p.id)}</small></button>)}</div>}
  </div>
}
