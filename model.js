// Snapshot and timings adapted from DSH Go v2.1.0 app/test/hive/hive_sample.dart.
// The reference-scene data never enters a real AgentHub or a model request.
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
export function sample(now){
  const at=m=>now-m*60000
  function group(id,title,agents){
    const members=agents.map(agent=>({id:agent,agent,asks:[],busy:false}))
    const tasks=[],events=[],history=[]
    const r={id,title,members,tasks,events,history,updated:0,device:'公司电脑',demo:true,sample:true}
    const log=(m,by,message,more={})=>{
      const time=at(m)
      events.push({id:id+'-'+events.length,time,by,kind:'say',message,...more})
      if(!more.direct)r.updated=Math.max(r.updated,time)
    }
    function add(m,title,steps){
      const id='t'+(tasks.length+1)
      tasks.push({id,title,steps,step:0,state:'open'})
      history.push({time:at(m),id,change:{state:'open',step:0}})
    }
    function update(m,i,who,state,step=0,result='',files=[]){
      const t=tasks[i-1]
      const change={state,step,who}
      Object.assign(t,change,{result,time:at(m),files})
      history.push({time:at(m),id:t.id,change})
      r.updated=Math.max(r.updated,at(m))
      if(state==='doing'&&step>0)return
      log(m,who,({doing:'认领了',done:'做完了',need:'等你决定'})[state]+'「'+t.title+'」',{task:t.id,state,kind:'note',files})
    }
    return {r,log,add,update}
  }
  const a=group('sample-login','登录重构',['claude','codex','dsh'])
  a.log(57,'you','登录重做一下，重点是别重复提交')
  a.log(55.6,'claude','看完了，分成五件事，谁有空谁认领。')
  ;[['找出重复提交',['读登录代码','找调用它的地方','复现一次']],['给提交按钮上锁',['加锁','出错时解开']],['补登录测试',['搭好测试','测连点','测超时','测出错重试','全部跑一遍']],['改接口超时',['改超时','加重试提示','试一次']],['写更新说明',['写草稿','定稿']]].forEach(([title,steps])=>a.add(55.5,title,steps))
  a.update(54,1,'codex','doing')
  a.update(53,4,'dsh','doing')
  a.log(46,'codex','只看 lib/auth 就够吗？',{to:['claude']})
  a.log(45.4,'claude','够，别的地方没调用它。',{to:['codex'],quote:'Codex：只看 lib/auth 就够吗？'})
  a.update(40,1,'codex','done',3,'连点两次会发出两个请求',['notes/duplicate-submit.md','lib/auth/submit.dart','test/submit_twice_test.dart','notes/trace.png'])
  a.log(39.6,'codex','找到了：连点两次会发出两个请求。\n\n复现：慢网下连点「登录」，能看到两个一样的请求，间隔约 180 毫秒。\n原因：submit() 等返回时没有挡住第二次点击，按钮只是变灰，点击照样进来。\n影响：第二个请求会让第一个的登录状态失效，登录后马上被退出。\n建议：进入 submit() 就记下正在提交，返回或出错时再放开。\n\n没有改任何代码。')
  a.update(38,2,'claude','doing')
  a.update(21,2,'claude','done',2,'锁好了，出错也会解开。',['lib/auth/submit_button.dart'])
  a.log(20.8,'claude','锁好了，出错也会解开。')
  a.update(19,3,'codex','doing')
  a.log(12,'dsh','超时从 60 秒改成 15 秒，测试要跟着改。',{to:['codex']})
  a.log(11.4,'codex','好，我这边一起改。',{to:['dsh'],quote:'DSH：超时从 60 秒改成 15 秒，测试要跟着改。'})
  a.update(9,3,'codex','doing',2)
  a.update(1,3,'codex','doing',3)
  a.log(.05,'codex','锁放在 submit 里，还是放在按钮上？',{to:['claude'],direct:true})
  Object.assign(a.r.members[1],{busy:true,doing:'编辑 login_test.dart'})
  Object.assign(a.r.members[2],{busy:true,doing:'读取 api.dart'})
  const b=group('sample-ship','发版检查',['dsh','agy'])
  b.log(35,'you','今晚想发版，帮我过一遍')
  b.add(34.4,'查安装包大小',['打包','和上一版比'])
  b.add(34.4,'选签名密钥',[])
  b.update(33,1,'agy','doing')
  b.update(24,1,'agy','done',2,'小了 1.2 MB')
  b.log(23.8,'agy','安装包小了 1.2 MB，没有异常。')
  b.update(6,2,'dsh','doing')
  b.update(5.8,2,'dsh','need')
  Object.assign(b.r.tasks[1],{question:'这次用哪一把签名密钥？',options:['正式密钥','测试密钥']})
  b.r.events.at(-1).message='问你：这次用哪一把签名密钥？'
  b.r.members[0].waiting=true
  return [a.r,b.r]
}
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
export const scene=(rooms,catalog,example)=>{
  const people=rooms.flatMap(r=>r.members.map(m=>({...m,room:r.id,task:holding(r,m.id)})))
  const local={label:example?'这台电脑':'这台 Mac',cells:[{id:'you',agent:'you'}]}
  if(example){
    local.cells.push({id:'dsh-local',agent:'dsh'})
    return [local,{label:'公司电脑',cells:['claude','codex','dsh','dsh','agy'].map((agent,i)=>people.find(m=>m.agent===agent&&m.room===(i<3?'sample-login':'sample-ship'))||{id:agent,agent})}]
  }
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
