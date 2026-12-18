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
export function Activity({r,initial,preview,openSession}){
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
  const rows=r.events.filter(e=>e.by===id||e.by==='you'&&e.kind==='say'&&(!e.to?.length||e.to.includes(id)))
  return <div className="go-form">
    <div className="row wrap">{r.members.map(a=><button key={a.id} className="chip" aria-pressed={id===a.id} disabled={loading} onClick={()=>{choose(a.id);show(null);warn('')}}>{name(a.agent)}</button>)}</div>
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
      <Markdown text={e.submission||e.message}/>
    </details>)}
  </div>
}
