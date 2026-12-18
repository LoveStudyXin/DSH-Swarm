import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {mkdtemp,symlink,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {AgentHub} from './vendor/agent-host/lib/agents/hub.js'
import {hiveBackends} from './adapters.js'

function load(file){
  try{return JSON.parse(readFileSync(file,'utf8'))}
  catch(e){if(e.code==='ENOENT')return {};throw e}
}
function write(file,value){
  const tmp=file+'.'+randomUUID()
  writeFileSync(tmp,JSON.stringify(value),{mode:0o600,flag:'wx'})
  renameSync(tmp,file)
}
const pair=v=>({model:v?.model||'',effort:v?.effort||''})
const levels=rows=>(rows||[]).map(({id,label})=>({id,label:label||id}))
export async function describe(hub,key,id){
  const c=await hub.capabilities(key)
  if(!c.models?.options?.length)throw Error('工具没有返回模型列表')
  const models=c.models.options.map(({id:model,label,description})=>{
    if(id==='claude'){
      const named=description?.match(/(?:currently )?((?:Sonnet|Opus|Haiku|Fable) [0-9.]+)/i)?.[1]
      if(named)label=named+(/default/i.test(label)?'（默认）':'')
    }
    if(id==='acp:dsh'){
      try{const [source]=JSON.parse(model);label+=' · '+({'deepseek-official':'官方 API','deepseek-account':'账号'}[source]||source)}catch{}
    }
    const opts=hub.levelsFor?.(key,model)
    return {id:model,label:label||model,...(opts?{levels:levels(opts)}:{})}
  })
  return {model:c.models.current||'',models:models.filter((x,i)=>models.findIndex(y=>y.id===x.id)===i),effort:c.effort?.current||'',levels:levels(c.effort?.levels),at:Date.now()}
}
// Probe away from chat history. No prompt, permissions or project files.
export async function probe(root,id,defaults={}){
  const base=await mkdtemp(join(tmpdir(),'hive-options-'))
  let hub
  try{
    for(const dir of ['pi-adapter','workbuddy-cli','bin','claude-sdk']){
      if(existsSync(join(root,dir)))await symlink(join(root,dir),join(base,dir))
    }
    const cwd=await mkdtemp(join(base,'blank-'))
    hub=new AgentHub({peers:[],dataRoot:base,appVersion:'2.1.0',load:()=>hiveBackends(base)})
    await hub.rooms.ready
    if(id==='acp:pi'&&defaults.model)await hub.keepPeerDefaults({[id]:pair(defaults)})
    const key=await hub.start({backendId:id,target:{kind:'create',cwd}})
    return await describe(hub,key,id)
  }finally{
    await hub?.dispose()
    await rm(base,{recursive:true,force:true})
  }
}

export function validate(options,value){
  if(!value.model&&!value.effort)return
  const model=options?.models.find(x=>x.id===(value.model||options.model))
  if(!model)throw Error('模型不可用，请重新检测后选择')
  if(value.effort&&!(model.levels||options.levels).some(x=>x.id===value.effort))throw Error('这个模型不支持所选推理等级')
}
export async function applySelection(hub,key,value){
  const prev=hub.selection(key)
  if(!prev||prev.busy)throw Error('会话尚未就绪或正在工作')
  const set=async next=>{
    if(next.model&&hub.selection(key)?.model!==next.model){
      const result=await hub.setModel(key,next.model)
      if(result?.kind==='refused')throw Error(result.reason||'工具拒绝切换模型')
    }
    const after=hub.selection(key)
    if(next.model&&after?.model!==next.model)throw Error('工具未确认所选模型')
    if(next.effort&&after.effort!==next.effort){
      if(!after.levels.some(x=>x.id===next.effort))throw Error('该模型不支持所选推理等级，请更改等级或选择自动')
      await hub.setEffort(key,next.effort)
    }
    const now=hub.selection(key)
    if(!now||next.effort&&now.effort!==next.effort||next.model&&now.model!==next.model)throw Error('工具未确认新的设置')
    return pair(now)
  }
  try{return await set(value)}
  catch(e){
    try{
      await set(prev)
      if(!prev.effort&&hub.selection(key)?.effort)await hub.setEffort(key,null)
    }catch{throw Error(e.message+'。原设置未完全恢复，请核对成员当前值')}
    throw e
  }
}

export function localChoices(root,hub){
  const file=join(root,'hive','selections.json'), cache=join(root,'hive','options.json')
  const rows=load(file), catalog=load(cache), pending=new Map(), errors=new Map(), keys=new Map()
  const addr=(room,member)=>room+'/'+member
  function save(k,update){
    const next={...rows[k],...update}
    write(file,{...rows,[k]:next})
    rows[k]=next
  }
  const get=k=>hub.selection?.(keys.get(k))
  // ACP may change both the model menu and the effort menu after a switch.
  function merge(id,opts){
    const old=catalog[id]?.models||[]
    return opts.models.map(m=>({...m,levels:m.id===opts.model?opts.levels:m.levels||old.find(o=>o.id===m.id)?.levels}))
  }
  async function selectedModels(key,id,model){
    const opts=await describe(hub,key,id)
    if(model&&opts.model!==model)throw Error('会话模型已经变化，请重新确认')
    return merge(id,opts)
  }
  function refresh(id,defaults){
    if(pending.has(id))return pending.get(id)
    errors.delete(id)
    const p=probe(root,id,defaults).then(v=>{
      catalog[id]={...v,models:merge(id,v)}
      write(cache,catalog)
    }).catch(()=>errors.set(id,'读取失败，请检查登录后重试')).finally(()=>pending.delete(id))
    pending.set(id,p)
    return p
  }
  return {
    refresh,close:()=>Promise.allSettled([...pending.values()]),
    options:id=>({options:catalog[id],checking:pending.has(id),modelError:errors.get(id)}),
    create(room,seats,selections){
      if(!selections)return
      for(const seat of seats)rows[addr(room,seat.id)]={want:pair(selections[seat.agent])}
      write(file,rows)
    },
    async connect(room,seat,key){
      if(!hub.selection)return
      const k=addr(room,seat.id), row=rows[k]
      const want=row?.want||(!seat.handle?pair(await hub.peerDefaults.of(seat.agent)):{})
      try{
        const opts=await describe(hub,key,seat.agent)
        const last=await applySelection(hub,key,want)
        const models=last.model===opts.model?merge(seat.agent,opts):await selectedModels(key,seat.agent,last.model)
        keys.set(k,key)
        save(k,{want:pair(want),last,queued:false,issue:'',models})
      }catch(e){
        await hub.close(key).catch(()=>{})
        save(k,{issue:'模型设置未生效，请调整后再发送'})
        throw e
      }
    },
    async edit(room,seat,want){
      const k=addr(room,seat.id), live=seat.key&&hub.selection?.(seat.key)
      if(live){
        keys.set(k,seat.key)
        try{
          const last=await applySelection(hub,seat.key,want)
          const models=await selectedModels(seat.key,seat.agent,last.model)
          save(k,{want,last,queued:false,issue:'',models})
        }catch(error){
          const now=hub.selection(seat.key)
          if(now)save(k,{last:pair(now),models:await selectedModels(seat.key,seat.agent).catch(()=>rows[k]?.models)})
          throw error
        }
      }else save(k,{want,issue:'',queued:true})
    },
    note(room,seat,event){
      if(!seat?.key)return
      const k=addr(room,seat.id), v=hub.selection?.(seat.key)
      if(!v?.model)return
      const last=pair(v)
      const events=Object.fromEntries([...Object.entries(rows[k]?.events||{}),[event,last]].slice(-300))
      try{save(k,{last,events})}catch{ /* A full disk must not interrupt the upstream event log. */ }
    },
    decorate(room){
      for(const m of room.members){
        if(m.host)continue
        const k=addr(room.id,m.id), row=rows[k], live=get(k)
        m.selection=live?pair(live):row?.queued?row.want:row?.last||row?.want
        m.live=!!live
        m.previous=!live&&!row?.queued&&!!row?.last
        m.issue=row?.issue
        if(live){m.levels=levels(live.levels);m.busy||=live.busy}
        if(live&&row?.models)m.models=row.models
        for(const e of room.events)if(e.by===m.id&&row?.events?.[e.id])e.selection=row.events[e.id]
      }
      return room
    }
  }
}
