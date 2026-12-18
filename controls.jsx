import {Markdown} from './markdown.jsx'
import * as React from 'react'
import QR from './vendor/qr/QRCode/index.js'
import {name} from './model.js'
const {useState,useRef,useMemo}=React
export const modeTitle=m=>({'read-only':'只读',auto:'自动编辑',plan:'仅规划',default:'工具默认',acceptEdits:'允许编辑','accept-edits':'允许编辑'})[m]||m||'工具默认'
export function Mode({id,modes=[],value,change,disabled}){
  if(modes.length<2)return <small>{modeTitle(value)}</small>
  return <select disabled={disabled} value={value} aria-label={name(id)+' 权限'} onChange={e=>change(e.target.value)}>
    {!modes.includes(value)&&<option disabled value={value}>{modeTitle(value)}</option>}
    {modes.map(m=><option key={m} value={m}>{modeTitle(m)}</option>)}
  </select>
}
export function Member({m,catalog,save,busy,apply}){
  const [mode,choose]=useState('')
  const agent=catalog.find(a=>a.id===m.agent)
  const modes=agent?.modes||[]
  const [draft,edit]=useState(),[ok,done]=useState('')
  const value=m.selection||agent?.defaults||{}
  const currentChoice={model:value.model||agent?.options?.model||'',effort:value.effort||''}
  const locked=busy||m.busy||m.waiting||!!m.asks.length
  const current=m.mode||modes[0]
  return <div className="row wrap go-info"><b className="grow">{name(m.agent)} · {m.device||'本机'}</b><small>{m.offline?'离线':m.doing||(m.busy?'工作中':'空闲')}</small>
    {!m.host&&<Mode id={m.agent} modes={modes} value={mode||current} disabled={busy} change={choose}/>}
    {mode&&mode!==current&&<button disabled={busy} className="chip on" onClick={async()=>{if(await save(mode))choose('')}}>确认更改权限</button>}
    {!m.host&&agent&&<div className="go-choicebox">
      <ModelPicker agent={agent} value={draft||currentChoice} member={m} disabled={locked} change={v=>{edit(v);done('')}}/>
      <div className="row wrap"><small className="grow">{m.issue||ok||(locked?'本轮结束后可切换':m.live?'当前会话':m.previous?'上次使用':'下次启动时应用')}</small>
        {draft&&<><button className="chip" disabled={busy} onClick={()=>edit()}>取消</button>
        <button className="chip on" disabled={locked||!draft.model} onClick={async()=>{if(await apply(draft)){edit();done(m.live?'已应用到本会话':'已保存，下次启动时应用')}}}>仅更改本群</button></>}
      </div>
    </div>}
  </div>
}
export function Assign({t,r,send,busy}){
  const [to,pick]=useState('')
  const choices=r.members.filter(m=>m.id!==t.who&&!m.offline)
  if(!choices.length)return null
  return <div className="row wrap"><select value={to} aria-label="改派给" disabled={!!busy} onChange={e=>pick(e.target.value)}><option value="">选择成员</option>
    {choices.map(m=><option key={m.id} value={m.id}>{name(m.agent)} {m.device||''}</option>)}</select>
    <button className="chip on" disabled={!choices.some(c=>c.id===to)||!!busy} onClick={async()=>{if(await send('assign',{task:t.id,to}))pick('')}}>{r.paused?'改派并继续':'确认指派'}</button></div>
}
function read(f){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onerror=()=>reject(Error('文件读取失败'))
    reader.onload=()=>resolve({name:f.name,size:f.size,mediaType:f.type||'application/octet-stream',data:reader.result.split(',')[1]})
    reader.readAsDataURL(f)
  })
}
export function Files({files,set,disabled,loading}){
  const ref=useRef(),[error,warn]=useState('')
  async function add(e){
    const input=[...e.target.files];e.target.value=''
    if(!input.length)return
    const all=[...files,...input]
    if(all.length>6||all.some(f=>!f.size||f.size>2097152)||all.reduce((a,f)=>a+f.size,0)>2621440)return warn('最多 6 个非空文件，每个不超过 2 MiB，合计不超过 2.5 MiB')
    loading(true);warn('')
    try{set([...files,...await Promise.all(input.map(read))])}catch{warn('未能读取附件，请重新选择')}finally{loading(false)}
  }
  return <div className="row wrap go-files">
    <input hidden ref={ref} type="file" multiple onChange={add}/>
    <button className="chip" disabled={disabled} onClick={()=>ref.current.click()}>＋ 附件</button>
    {files.map((f,i)=><button key={i} className="chip cut" title={'移除 '+f.name} disabled={disabled} onClick={()=>{set(files.filter((_,j)=>j!==i));warn('')}}>{f.name} ×</button>)}
    {error&&<small role="alert" className="error">{error}</small>}
  </div>
}
export function download(file){
  const blob=new Blob([Uint8Array.from(atob(file.data),x=>x.charCodeAt(0))],{type:'application/octet-stream'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=file.name.split(/[/\\]/).pop()
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function PairCode({pair,stop,disabled}){
  const [reveal,show]=useState(false)
  const {d,n}=useMemo(()=>{
    const q=new QR(-1,1);q.addData(pair.link);q.make()
    const n=q.getModuleCount()
    let d=''
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+='M'+x+' '+y+'h1v1h-1Z'
    return {n,d}
  },[pair.link])
  return <div className="go-pair">
    <svg aria-label="一次性配对二维码" width="232" height="232" viewBox={'-4 -4 '+(n+8)+' '+(n+8)} shapeRendering="crispEdges"><rect x="-4" y="-4" width={n+8} height={n+8} fill="white"/><path fill="black" d={d}/></svg>
    <p>用 DSH Go 扫码，或在另一台电脑中粘贴链接。仅限本人使用，有效至 {new Date(pair.expires).toLocaleTimeString()}。</p>
    <div className="row"><button className="chip" onClick={()=>show(!reveal)}>{reveal?'隐藏':'查看'}配对链接</button><button disabled={disabled} className="chip on" onClick={stop}>作废配对码</button></div>
    {reveal&&<textarea readOnly rows={4} onFocus={e=>e.target.select()} value={pair.link}/>}
  </div>
}
export function Network({net,act,waiting}){
  const [checked,check]=useState(false),[pick,select]=useState(''),[link,type]=useState(''),[remove,ask]=useState(null)
  const ip=net.host||pick||net.interfaces[0]?.ip,locked=!!waiting,blocked=locked||!ip||!checked
  async function run(action,id){
    if(await act('network',{action,id,ip,confirm:checked,link:action==='join'?link.trim():undefined})){
      check(false);type('');ask(null)
    }
  }
  return <div className="go-extra scroll"><h1>设备</h1>
    <div className="row"><b className="grow">这台 Mac · {net.enabled?net.listening?'局域网已开启':'已启用，等待连接':'跨设备连接已关闭'}</b>
    {net.enabled&&<button className="chip" disabled={locked} onClick={()=>run('off')}>关闭连接</button>}</div>
    {net.devices.length>0&&<div className="glass">{net.devices.map(d=><div className="row go-info" key={d.id}>
      <span className="grow">{d.name} · {d.platform}<small className="line">{d.online?'在线':'离线'} · {d.id.slice(0,10)}</small></span>
      {remove===d.id?<><button className="chip" onClick={()=>ask(null)}>取消</button><button disabled={locked} className="chip on" onClick={()=>run('remove',d.id)}>确认撤销信任</button></>:<button className="chip" onClick={()=>ask(d.id)}>移除</button>}
    </div>)}</div>}
    <div className="glass">
      <h3>在同一局域网配对</h3>
      <p>受信设备可以查看会话、调用本机 Agent、审批工具请求，并可能读写文件和消耗额度。仅在可信网络与自己的设备配对。关闭连接会断开设备，保留信任记录。重新启用时会尝试重连。</p>
      {net.pairing?<PairCode key={net.pairing.expires} pair={net.pairing} stop={()=>run('cancel')} disabled={locked}/>:<>
        {net.interfaces.length?<div className="row">本机地址 <select aria-label="本机地址" value={ip} disabled={net.enabled||locked} onChange={e=>{select(e.target.value);check(false)}}>{net.interfaces.map(i=><option key={i.ip} value={i.ip}>{i.name} · {i.ip}</option>)}</select></div>:<p>未找到可用的局域网 IPv4 地址。请先连接可信网络。</p>}
        <label className="row go-trust"><input type="checkbox" disabled={locked||!ip} checked={checked} onChange={e=>check(e.target.checked)}/>我了解上述权限，允许受信设备访问</label>
        <div className="row wrap"><button className="go-action" disabled={blocked} onClick={()=>run('pair')}>{net.enabled?'生成一次性配对码':'开启并生成配对码'}</button>
        {!net.enabled&&<button className="chip" disabled={blocked} onClick={()=>run('enable')}>仅重连受信设备</button>}</div>
        <h3>加入另一台电脑</h3>
        <div className="row"><input className="grow go-path" aria-label="一次性配对链接" type="password" autoComplete="off" placeholder="粘贴 dshgo://pair 链接" value={link} onChange={e=>type(e.target.value)}/>
        <button className="chip on" disabled={blocked||!link.trim()} onClick={()=>run('join')}>确认加入</button></div>
      </>}
    </div>
    <small>退出 DSH 后连接关闭。作废配对码不会断开已连接的设备。关闭前请先暂停需要停止的任务。</small>
  </div>
}

export function Summary({r,act}){
  const lines=r.events.filter(e=>e.kind==='say')
  const done=r.tasks.filter(t=>t.state==='done')
  const need=r.tasks.filter(t=>t.state==='need')
  const files=r.events.flatMap(e=>e.attachments||[])
  return <div className="glass go-summary">
    <b>{r.paused?'暂停中':r.failed?'有成员未提交':r.done?'已复核':r.each?'各想各的':'分工做'}</b> · {lines.length} 条发言 · 完成 {done.length}/{r.tasks.length} 件
    {r.tasks.filter(t=>t.state==='failed').map(t=><p key={t.id} className="error">{name(t.who)} · {t.result}</p>)}
    {need.map(t=><p key={t.id}>等你决定 · {t.question||t.title}</p>)}
    {done.map(t=><details key={t.id} className="go-receipt"><summary>{name(t.who)} · 查看提交内容</summary><Markdown text={t.result||t.title}/></details>)}
    {r.tasks.filter(t=>!t.who&&t.state==='open').map(t=><p key={t.id}>待认领 · {t.title}</p>)}
    {files.map(f=><button className="chip" key={f.id} disabled={f.away} onClick={()=>act('file',{room:r.id,file:f.id})}>查看 {f.name}</button>)}
  </div>
}
const levels={off:'关闭',enabled:'模型默认',minimal:'最小',low:'低',medium:'中',high:'高',xhigh:'极高',max:'最高',ultra:'超高',persistent:'持续'}
const levelName=v=>levels[v]||v||'自动'
const agentName=id=>id==='claude'?'Claude Code':name(id)
const titleOf=(a,id)=>a?.options?.models?.find(m=>m.id===id)?.label||id||'工具默认'
export function modelText(a,choice=a?.defaults,exact=false){
  if(a?.remote)return '由对方设备管理'
  const o=a?.options
  const id=choice?.model||(!exact&&o?.model)||''
  if(!id)return a?.checking?'正在读取模型…':'待检测模型'
  const effort=choice?.effort||(!exact&&id===o?.model?o.effort:'')
  return titleOf(a,id)+' · '+levelName(effort)
}
export function ModelPicker({agent:a,value,change,disabled,member}){
  const opts=a?.options
  if(!opts)return <small>{a?.checking?'正在读取模型…':'暂无可用模型，请在 Agent 重新检测'}</small>
  const models=member?.models||opts.models
  const label=agentName(a.id)
  const id=value.model||opts.model
  const row=models.find(x=>x.id===id)
  const list=member?.live&&member.selection?.model===id?member.levels:row?.levels||opts.levels
  const auto=member?.live&&member.selection?.model===id?member.selection.effort:id===opts.model?opts.effort:''
  return <div className="go-choice">
    <label>模型<select aria-label={label+' 模型'} title={row?.label||id} value={value.model||''} disabled={disabled||!models.length}
      onChange={e=>change({...value,model:e.target.value,effort:''})}>
      {!member&&<option value="">跟随工具 · {titleOf(a,opts.model)}</option>}
      {member&&!value.model&&<option value="" disabled>选择模型</option>}
      {value.model&&!row&&<option value={value.model} disabled>不可用 · {value.model}</option>}
      {models.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
    </select></label>
    <label>推理等级<select aria-label={label+' 推理等级'} value={value.effort||''} disabled={disabled||!list?.length}
      onChange={e=>change({...value,effort:e.target.value})}>
      {(!member?.live||!value.effort||id!==member.selection.model)&&<option value="">{!list?.length?'工具未提供':member?.live?'沿用工具设置':auto?'自动 · '+levelName(auto):'自动'}</option>}
      {value.effort&&!list?.some(x=>x.id===value.effort)&&<option disabled value={value.effort}>{levelName(value.effort)}</option>}
      {list?.map(x=><option key={x.id} value={x.id}>{levels[x.id]||x.label}</option>)}
    </select></label>
  </div>
}
export function Defaults({agent,act,waiting,error}){
  const [draft,set]=useState(agent.defaults),[ok,saved]=useState(false)
  const update=d=>{set(d);saved(false)}
  const dirty=['model','mode','effort'].some(k=>draft[k]!==agent.defaults[k])
  return <section className="go-choicecard glass">
    <div className="row"><b className="grow">新会话默认设置</b><Mode id={agent.id} modes={agent.modes} value={draft.mode} change={mode=>update({...draft,mode})}/></div>
    <ModelPicker agent={agent} value={draft} change={update} disabled={!!waiting}/>
    <div className="row wrap"><small className="grow">{ok&&!dirty?'已保存 · 仅用于新会话':agent.modelError||'只影响蜂巢里的新会话'}</small>
      <button className="chip" disabled={!!waiting||agent.checking} onClick={()=>act('models',{agent:agent.id})}>{agent.checking?'检测中…':'刷新模型'}</button>
      <button className="chip on" disabled={!!waiting||!dirty} onClick={async()=>saved(!!await act('defaults',{agent:agent.id,confirm:true,...draft}))}>保存默认设置</button>
    </div>
    {error&&<p className="error">{error}</p>}
  </section>
}
