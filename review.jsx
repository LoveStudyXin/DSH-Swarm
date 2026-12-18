import {ReviewRecord,RoomDigest,MemberName} from './room-tools.jsx'
import {duration} from './board.js'
import * as React from 'react'
import {name,clock} from './model.js'
import {Markdown} from './markdown.jsx'
const {useState}=React
export function ReviewFields({members,value,set,manual=false}){
  return <>
    <h3>汇总人</h3>
    <div className="row wrap">
      {!manual&&<button className="chip" aria-pressed={!value.leader} onClick={()=>set({...value,leader:''})}>自动 · 首位在线</button>}
      {members.map(m=><button key={m.id} className="chip" disabled={m.offline} aria-pressed={value.leader===m.id} onClick={()=>set({...value,leader:m.id})}>{m.label||name(m.agent)}{m.device?' · '+m.device:''}</button>)}
    </div>
    <h3>汇总要求 <small>可选</small></h3>
    <textarea aria-label="汇总要求" rows={2} maxLength={600} placeholder="默认比较共识和分歧，核实依据，给出建议" value={value.focus||''} onChange={e=>set({...value,focus:e.target.value})}/>
  </>
}
export function ReviewDialog({r,init,act,waiting,error,close}){
  const manual=!!init.question
  const members=r.members.filter(m=>!manual||!m.host)
  const [value,set]=useState(()=>({...r.review,leader:manual?members.find(m=>m.id===r.review.leader)?.id||members[0]?.id:r.review.leader}))
  const [ids,select]=useState(()=>init.replies?.map(e=>e.id)||[])
  async function save(){
    if(await act(manual?'recap':'review',{room:r.id,confirm:true,...value,question:init.question?.id,replies:ids}))close()
  }
  return <div className="go-form">
    {manual&&<>
      <h3>选择要汇总的回复</h3>
      <div className="go-question">{init.question.message}</div>
      {init.replies.map(e=><button key={e.id} className="go-source" aria-pressed={ids.includes(e.id)} onClick={()=>select(ids.includes(e.id)?ids.filter(id=>id!==e.id):[...ids,e.id])}>
        <b>{ids.includes(e.id)?'✓ ':''}{name(e.by)} · {clock(e.time)}</b>{e.message.includes('(cut here:')&&<small> · 原记录已截断</small>}<span className="line cut">{e.message.slice(0,120)}</span>
      </button>)}
    </>}
    <ReviewFields {...{members,value,set,manual}}/>
    {error&&<p role="alert" className="error">{error}</p>}
    <div className="row go-bottom"><small className="grow">{manual?'仅调用所选本机成员，会使用模型额度。':'用于待汇总的任务和后续轮次。'}</small>
      <button className="go-action" disabled={!!waiting||manual&&(!value.leader||!ids.length||ids.length>8)} onClick={save}>{manual?'汇总 '+ids.length+' 条回复':'保存设置'}</button>
    </div>
  </div>
}
export function Activity({r,initial,preview,openSession,nav,now,close,openFile}){
  const [group,viewGroup]=useState(!!nav.group)
  const [selected,select]=useState(nav.task)
  const [job,chooseJob]=useState(nav.job)
  const jump=event=>{close();nav.jump(event)}
  const locate=e=>jump(e.id)
  const [id,choose]=useState(initial||r.members[0]?.id)
  const [saved,show]=useState(null)
  const [issue,warn]=useState('')
  const [loading,wait]=useState(false)
  const m=r.members.find(m=>m.id===id)
  if(!m)return null
  async function read(){
    wait(true);warn('')
    try{
      const {preview:data}=await preview(id)
      show(data)
      if(!data.trace.length&&!data.replies.length)warn('工具未提供可预览的会话记录，下方保留群内消息。')
    }catch(e){warn(e.message)}finally{wait(false)}
  }
  const trace=m.trace?.length?m.trace:saved?.trace
  const tasks=r.tasks.filter(t=>t.who===id)
  const t=tasks.find(t=>t.id===selected)
  const reviews=r.reviews.filter(x=>x.who===id&&(x.round===r.round||x.id===job))
  const review=reviews.find(x=>x.id===job)||(job?.startsWith('review-')&&reviews.findLast(x=>!x.extra&&x.round===+job.slice(7)))
  const switchTo=member=>{
    const current=r.reviews.findLast(x=>x.who===member&&x.round===r.round)
    const task=r.tasks.find(t=>t.who===member&&t.state==='doing')||r.tasks.find(t=>t.who===member)
    choose(member);viewGroup(false);show(null);warn('')
    chooseJob(current?.id);select(current?null:task?.id);nav.pick(current?null:task?.id)
  }
  const rows=r.events.filter(e=>e.by===id||e.to?.includes(id)||e.by==='you'&&e.kind==='say'&&(!e.to?.length||e.to.includes(id)))
  return <div className="go-form">
    <div className="row wrap go-tabs"><button className="chip" aria-pressed={group} onClick={()=>viewGroup(true)}>全群</button>{r.members.map(a=><button key={a.id} className="chip" aria-pressed={!group&&id===a.id} disabled={loading} onClick={()=>switchTo(a.id)}>{name(a.agent)}{a.busy?' · 忙':''}</button>)}</div>
    {group?<RoomDigest {...{r,now,locate,openFile}}/>:<>
    <div className="row wrap">{reviews.map(x=><button className="chip" key={x.id} aria-pressed={review?.id===x.id} onClick={()=>{chooseJob(x.id);select(null);nav.pick(null)}}>{x.extra?'追加汇总 · '+clock(x.time):'本轮汇总'}</button>)}{tasks.map(x=><button className="chip" key={x.id} aria-pressed={selected===x.id} onClick={()=>{chooseJob(null);select(x.id);nav.pick(x.id)}}>{r.each?'本轮独立作答':x.title}</button>)}</div>
    {review&&<ReviewRecord {...{r,x:review,jump}} focus={()=>{close();nav.focusReview(review.id)}}/>}
    {t&&<div className="go-record glass">
      <b>{t.title} · {({done:'已完成',failed:'未提交',doing:'进行中',need:'等你决定',open:'待认领'})[t.state]}</b> <small>{duration(t.since,t.state==='doing'?now:t.time)}</small>
      {t.details&&<details><summary>原始任务</summary><Markdown text={t.details}/></details>}
      <div className="row wrap">
        <button className="chip on" onClick={()=>{close();nav.pick(t.id,true)}}>定位看板</button>
        {r.events.some(e=>e.id===t.rev)&&<button className="chip" onClick={()=>jump(t.rev)}>定位消息</button>}
      </div>
      {t.result&&<Markdown text={t.result}/>}</div>}
    <div className="row wrap">
      <button className="chip" onClick={()=>{close();nav.target(m.id)}}>补一句给 {name(m.agent)}</button>
      <button className="chip" onClick={()=>nav.second(m.id)}>请其他成员复核</button>
    </div>
    {m.sessionId&&<>
      <small className="go-session-id">会话 ID · {m.sessionId}</small>
      <div className="row wrap">
        {m.agent==='acp:dsh'&&<button className="chip on" onClick={()=>{if(!openSession(m.sessionId))warn('DSH 未列出此会话，可在未分组中检查。')}}>在 DSH 打开原会话</button>}
        <button className="chip" disabled={loading} onClick={read}>{loading?'读取中…':'读取会话记录'}</button>
      </div>
      {issue&&<small role="status">{issue}</small>}
    </>}
    {saved?.replies.map((text,i)=><details className="go-receipt" key={i}><summary>会话回复 {i+1} · {text.length} 字</summary><Markdown text={text}/></details>)}
    <h3>工具活动 <small>{m.doing|| (m.busy?'处理中':'空闲')}</small></h3>
    {trace?.length?<ol className="go-trace scroll">{trace.map((x,i)=><li key={i}>{x}</li>)}</ol>:<small>当前没有可用的工具事件。只展示本机活动会话返回的记录。</small>}
    <h3>群内记录</h3>
    {rows.slice().reverse().map(e=><details className="go-receipt" key={e.id}>
      <summary>{clock(e.time)} · {e.summary?'汇总':e.by==='you'?'你的消息':e.kind==='say'?'回复':e.message.slice(0,65)}</summary>
      <Markdown text={e.submission||e.message}/><button className="chip on" onClick={()=>jump(e.id)}>定位消息</button>
    </details>)}</>}
  </div>
}

export function SecondLook({r,nav,close}){
  const [ids,set]=useState([]),[focus,edit]=useState('')
  const choices=r.members.filter(m=>m.id!==nav.member&&!m.offline)
  const names=ids.map(id=>MemberName(r,id)).join('、')
  const draft='请 '+names+' 独立看一遍你刚才做的。'+(focus.trim()?'重点看'+focus.trim()+'。':'')+'告诉我它们提了什么，你同意哪些、改了哪些。'
  return <div className="go-form">
    <h3>请 {MemberName(r,nav.member)} 邀请谁复核</h3>
    <div className="row wrap">{choices.map(m=><button className="chip" key={m.id} aria-pressed={ids.includes(m.id)} onClick={()=>set(ids.includes(m.id)?ids.filter(x=>x!==m.id):[...ids,m.id])}>{name(m.agent)}</button>)}</div>
    <textarea value={focus} onChange={e=>edit(e.target.value)} placeholder="重点关注什么（可选）" maxLength={500}/>
    {ids.length>0&&<p>{draft}</p>}
    <small>将请求填到输入框，发送后由该成员发起。已有草稿会保留。</small>
    <button className="go-action" disabled={!ids.length} onClick={()=>{close();nav.fill(draft)}}>填入草稿</button>
  </div>
}
