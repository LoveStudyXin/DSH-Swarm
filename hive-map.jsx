import * as React from 'react'
import {layout,traceHex} from './geometry.js'
import {name,mapEvents,matesOf} from './model.js'
import {createMotion,RING_SPAN} from './motion.js'
const {useEffect,useLayoutEffect,useMemo,useRef,useState}=React

const clamp=(a,n,b)=>Math.max(a,Math.min(n,b))
const rgba=([r,g,b],a)=>`rgba(${r},${g},${b},${clamp(0,a,1).toFixed(4)})`

function tintFor(dark){
  return dark?{
    dark:true,
    honey:[240,181,72],
    accent:[158,184,255],
    ink:[194,199,211],
    ghost:[190,205,255],
    cell:'rgba(62,70,94,0.96)',
    plate:'rgba(255,255,255,0.055)',
    rim:'rgba(255,255,255,0.13)',
    shadow:'rgba(0,0,0,0.36)',
    solid:'#2e3340'
  }:{
    dark:false,
    honey:[217,147,26],
    accent:[73,104,187],
    ink:[81,89,106],
    ghost:[66,90,160],
    cell:'rgba(255,255,255,0.97)',
    plate:'rgba(255,255,255,0.52)',
    rim:'rgba(80,100,160,0.18)',
    shadow:'rgba(50,70,144,0.16)',
    solid:'#f9faff'
  }
}

function sizeCanvas(canvas,w,h){
  if(!canvas)return null
  const dpr=Math.min(window.devicePixelRatio||1,3)
  const cw=Math.max(1,Math.round(w*dpr)),ch=Math.max(1,Math.round(h*dpr))
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  const ctx=canvas.getContext('2d')
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  return ctx
}

function strokePolyline(ctx,pts){
  if(!pts||pts.length<2)return
  ctx.beginPath()
  ctx.moveTo(pts[0][0],pts[0][1])
  for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
  ctx.stroke()
}

function paintGround(canvas,model,tint){
  const ctx=sizeCanvas(canvas,model.width,model.height)
  if(!ctx)return
  const r=model.r
  for(const nest of model.nests){
    const grad=ctx.createRadialGradient(nest.x,nest.y,0,nest.x,nest.y,nest.reach)
    grad.addColorStop(0,rgba(tint.honey,tint.dark?.13:.17))
    grad.addColorStop(.55,rgba(tint.honey,tint.dark?.05:.07))
    grad.addColorStop(1,rgba(tint.honey,0))
    ctx.fillStyle=grad
    ctx.beginPath()
    ctx.arc(nest.x,nest.y,nest.reach,0,Math.PI*2)
    ctx.fill()
  }
  ctx.lineWidth=.9
  for(const g of model.ghosts){
    const alpha=(tint.dark?.085:.11)*g.fade
    if(alpha<=.01)continue
    traceHex(ctx,g.x,g.y,r-3)
    ctx.strokeStyle=rgba(tint.ghost,alpha)
    ctx.stroke()
  }
  if(model.links.length){
    ctx.lineWidth=2
    ctx.lineCap='round'
    ctx.lineJoin='round'
    ctx.strokeStyle=rgba(tint.ghost,tint.dark?.22:.24)
    for(const link of model.links)strokePolyline(ctx,link.points)
  }
  for(const pos of model.cells.values()){
    traceHex(ctx,pos.x,pos.y,r+2.5,.2)
    ctx.fillStyle=tint.plate
    ctx.fill()
    ctx.save()
    ctx.shadowColor=tint.shadow
    ctx.shadowBlur=9
    ctx.shadowOffsetY=3
    traceHex(ctx,pos.x,pos.y,r-3)
    ctx.fillStyle=tint.cell
    ctx.fill()
    ctx.restore()
  }
}

function paintUnder(canvas,model,tint,motion,devices,pickedKey,mates,hoverKey){
  const ctx=sizeCanvas(canvas,model.width,model.height)
  if(!ctx)return
  const r=model.r,now=motion.now
  if(motion.rings.length&&!motion.still){
    ctx.lineWidth=1
    for(const g of model.ghosts){
      let glow=0
      for(const ring of motion.rings){
        const from=model.cells.get(ring.cell)
        if(!from)continue
        const age=(now-ring.start)/RING_SPAN
        if(age<0||age>1)continue
        const off=(Math.hypot(g.x-from.x,g.y-from.y)-age*r*6)/r
        glow+=Math.exp(-off*off)*(1-age)*.55*g.edge
      }
      if(glow<.02)continue
      traceHex(ctx,g.x,g.y,r-3)
      ctx.fillStyle=rgba(tint.honey,Math.min(1,glow*.22))
      ctx.fill()
      ctx.strokeStyle=rgba(tint.honey,Math.min(.7,glow*.8))
      ctx.stroke()
    }
  }
  ctx.lineWidth=2.2
  ctx.lineCap='round'
  ctx.lineJoin='round'
  for(const [index,heat] of motion.heat){
    if(heat>.02&&model.links[index]){
      ctx.strokeStyle=rgba(tint.honey,heat*.55)
      strokePolyline(ctx,model.links[index].points)
    }
  }
  if(pickedKey&&model.cells.has(pickedKey)&&mates.size){
    ctx.lineWidth=2
    ctx.strokeStyle=rgba(tint.honey,.5)
    const shift=motion.still?0:(now/60)%9
    for(const mate of mates){
      if(!model.cells.has(mate))continue
      const way=model.route(pickedKey,mate)
      if(!way||way.length<=0)continue
      for(let at=shift;at<way.length;at+=9)strokePolyline(ctx,way.part(at,Math.min(at+2,way.length)))
    }
  }
  for(let d=0;d<model.groups.length;d++){
    const group=model.groups[d],dev=devices[d]
    if(!dev)continue
    for(let i=0;i<group.cells.length;i++){
      const pos=group.cells[i],c=dev.cells[i]
      if(!c)continue
      const clear=motion.shown(c.key),mine=pickedKey===c.key,hovered=hoverKey===c.key
      const outer=r-3+motion.kick(c.key)*2.6+(mine?1.5:hovered?1.2:0)
      ctx.save()
      ctx.globalAlpha=clear
      traceHex(ctx,pos.x,pos.y,outer)
      ctx.fillStyle=tint.cell
      ctx.fill()
      const level=motion.level(c.key),full=motion.finish(c.key)
      if(level>.01||full>0){
        ctx.save()
        ctx.clip()
        if(level>.01){
          const top=pos.y+outer-level*outer*2
          ctx.beginPath()
          ctx.moveTo(pos.x-outer,pos.y+outer)
          for(let x=-outer;x<=outer+4;x+=4){
            const wave=motion.still?0:Math.sin(x/8+now/520+pos.x)*1.5
            ctx.lineTo(pos.x+Math.min(outer,x),top+wave)
          }
          ctx.lineTo(pos.x+outer,pos.y+outer)
          ctx.closePath()
          ctx.fillStyle=rgba(tint.honey,.28)
          ctx.fill()
        }
        if(full>0){
          traceHex(ctx,pos.x,pos.y,outer)
          ctx.fillStyle=rgba(tint.honey,.75*full)
          ctx.fill()
        }
        ctx.restore()
      }
      traceHex(ctx,pos.x,pos.y,outer)
      ctx.lineWidth=mine?2:.9
      ctx.lineCap='round'
      ctx.strokeStyle=mine?rgba(tint.accent,1):tint.rim
      ctx.stroke()
      if(c.busy&&!c.waiting){
        const perim=outer*5.739,from=motion.still?0:(now/26)%perim
        traceHex(ctx,pos.x,pos.y,outer)
        ctx.setLineDash([perim*.2,perim*.8])
        ctx.lineDashOffset=-from
        ctx.lineWidth=2
        ctx.strokeStyle=rgba(tint.honey,.95)
        ctx.stroke()
        ctx.setLineDash([])
      }
      ctx.restore()
    }
  }
}

function paintOver(canvas,model,tint,motion,devices){
  const ctx=sizeCanvas(canvas,model.width,model.height)
  if(!ctx)return
  const r=model.r,now=motion.now
  for(let d=0;d<model.groups.length;d++){
    const group=model.groups[d],dev=devices[d]
    if(!dev)continue
    for(let i=0;i<group.cells.length;i++){
      const pos=group.cells[i],c=dev.cells[i]
      if(!c)continue
      const clear=motion.shown(c.key)
      if(c.asked&&!c.waiting){
        for(let k=0;k<3;k++){
          const beat=((now/1400-k*.16)%1+1)%1
          const up=beat<.4&&!motion.still?Math.sin(beat/.4*Math.PI):0
          ctx.beginPath()
          ctx.arc(pos.x-6+k*6,pos.y+r*.52-up*2,1.8,0,Math.PI*2)
          ctx.fillStyle=rgba(tint.ink,clear*(.5+.5*up))
          ctx.fill()
        }
      }
      if(c.waiting){
        const cx=pos.x+r*.63,cy=pos.y-r*.53,beat=motion.still?1:(now%1800)/1800
        if(!motion.still){
          ctx.beginPath()
          ctx.arc(cx,cy,6+beat*7,0,Math.PI*2)
          ctx.fillStyle=rgba(tint.accent,clear*(1-beat)*.35)
          ctx.fill()
        }
        ctx.beginPath()
        ctx.arc(cx,cy,6.8,0,Math.PI*2)
        ctx.fillStyle=rgba(tint.accent,clear)
        ctx.fill()
        ctx.save()
        ctx.globalAlpha=clear
        ctx.fillStyle=tint.solid
        ctx.font='700 10px -apple-system,BlinkMacSystemFont,sans-serif'
        ctx.textAlign='center'
        ctx.textBaseline='middle'
        ctx.fillText('?',cx,cy+.5)
        ctx.restore()
      }
    }
  }
  ctx.lineCap='round'
  ctx.lineJoin='round'
  for(const drop of motion.drops){
    const dist=drop.at(now),head=drop.path.pointAt(dist)
    for(let i=0;i<9;i++){
      const to=Math.max(0,dist-i*4.6)
      if(to<=0)break
      const seg=drop.path.part(Math.max(0,to-4),to)
      if(seg.length<2)continue
      ctx.lineWidth=3.4-i*.2
      ctx.strokeStyle=rgba(tint.honey,.85*Math.pow(1-i/9,1.5))
      strokePolyline(ctx,seg)
    }
    const glow=ctx.createRadialGradient(head[0],head[1],1,head[0],head[1],10.5)
    glow.addColorStop(0,rgba(tint.honey,.6))
    glow.addColorStop(.48,rgba(tint.honey,.24))
    glow.addColorStop(1,rgba(tint.honey,0))
    ctx.fillStyle=glow
    ctx.beginPath()
    ctx.arc(head[0],head[1],10.5,0,Math.PI*2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(head[0],head[1],3.6,0,Math.PI*2)
    ctx.fillStyle='#ffffff'
    ctx.fill()
    ctx.lineWidth=1.6
    ctx.strokeStyle=rgba(tint.honey,1)
    ctx.stroke()
  }
}

function Captions({captions,model}){
  if(!captions.length)return null
  const r=model.r,w=model.width,h=model.height,width=168
  const positions=[...model.cells.values()]
  return <div className="go-captions" aria-hidden="true">
    {captions.map(c=>{
      const at=model.cells.get(c.cell)
      if(!at)return null
      const crowded=side=>positions.some(other=>{
        const dx=Math.abs(other.x-at.x),dy=(other.y-at.y)*side
        return dx<width/2+r*.6&&dy>r*.5&&dy<r*3
      })
      const below=at.y<r*2.6||(crowded(-1)&&!crowded(1))
      const left=clamp(4,at.x-width/2,Math.max(4,w-width-4))
      const align=clamp(0,(at.x-left)/width,1)
      const justify=align<.33?'flex-start':align>.67?'flex-end':'center'
      const style=below?{left,width,top:at.y+r+5,justifyContent:justify}:{left,width,bottom:h-at.y+r+3,justifyContent:justify}
      return <div key={c.id} className="go-capslot" style={style}>
        <span className={'go-caption'+(c.note?' note':'')} style={{'--cap-ms':c.duration+'ms'}}>{c.text}</span>
      </div>
    })}
  </div>
}

const useBox=()=>{
  const ref=useRef(null),[box,set]=useState({width:345,height:630})
  useLayoutEffect(()=>{const ro=new ResizeObserver(([entry])=>set(entry.contentRect));ro.observe(ref.current);return()=>ro.disconnect()},[])
  return [ref,box]
}

const fillFor=c=>c.task?clamp(0,((c.task.step||0)+.35)/(Math.max(1,c.task.steps?.length||1)+.35),1):0

export function HiveCanvas({devices,rooms,pick,setPick,enter,head,theme,A,I}){
  const [ref,{width:w,height:h}]=useBox()
  const groundRef=useRef(null),underRef=useRef(null),overRef=useRef(null)
  const [captions,setCaptions]=useState([])
  const [sysDark,setSysDark]=useState(()=>typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches)
  const motionRef=useRef(null)
  if(!motionRef.current)motionRef.current=createMotion({onCaptions:setCaptions})
  const motion=motionRef.current

  useEffect(()=>{
    if(typeof matchMedia!=='function')return
    const mqDark=matchMedia('(prefers-color-scheme: dark)')
    const mqMotion=matchMedia('(prefers-reduced-motion: reduce)')
    const onDark=()=>setSysDark(mqDark.matches)
    const onMotion=()=>{motion.still=mqMotion.matches;wakeRef.current?.()}
    motion.still=mqMotion.matches
    mqDark.addEventListener?.('change',onDark)
    mqMotion.addEventListener?.('change',onMotion)
    return()=>{mqDark.removeEventListener?.('change',onDark);mqMotion.removeEventListener?.('change',onMotion)}
  },[])

  const dark=theme==='dark'||(theme!=='light'&&sysDark)
  const tint=useMemo(()=>tintFor(dark),[dark])
  const geometryKey=devices.map(d=>d.cells.map(c=>c.key).join(',')).join('|')
  const model=useMemo(()=>layout(w,h,devices),[w,h,geometryKey])
  const events=useMemo(()=>mapEvents(rooms,devices),[rooms,devices])

  const selected=pick&&pick.i!=null?devices[pick.d]?.cells[pick.i]:null
  const pickedKey=selected?.key||null
  const mates=useMemo(()=>pickedKey?matesOf(rooms,devices,pickedKey):new Set(),[rooms,devices,pickedKey])
  const related=selected?.room?rooms.find(r=>r.id===selected.room):null

  const stateRef=useRef({})
  stateRef.current={model,tint,devices,pickedKey,mates}
  const hoverRef=useRef(null),rafRef=useRef(0),lastFrameRef=useRef(0),settledRef=useRef(900)
  const seenRef=useRef(null),prevHeadRef=useRef(head),prevDoingRef=useRef(new Map()),prevPickRef=useRef(null)

  const paintFrame=()=>{
    const s=stateRef.current
    paintUnder(underRef.current,s.model,s.tint,motion,s.devices,s.pickedKey,s.mates,hoverRef.current)
    paintOver(overRef.current,s.model,s.tint,motion,s.devices)
  }

  const wake=()=>{
    settledRef.current=motion.now+900
    if(rafRef.current)return
    lastFrameRef.current=performance.now()
    const loop=ts=>{
      const dt=Math.max(0,Math.min(64,ts-lastFrameRef.current))
      lastFrameRef.current=ts
      const s=stateRef.current
      const allCells=s.devices.flatMap(d=>d.cells)
      const filled=new Map(allCells.map(c=>[c.key,fillFor(c)]))
      const pickedSet=s.pickedKey?new Set([s.pickedKey,...s.mates]):null
      motion.tick(motion.now+dt,filled,pickedSet)
      paintFrame()
      const works=!motion.still&&allCells.some(c=>c.busy||c.waiting||c.asked)
      if(works||s.pickedKey||motion.moving()||motion.now<settledRef.current){
        rafRef.current=requestAnimationFrame(loop)
      }else{
        rafRef.current=0
      }
    }
    rafRef.current=requestAnimationFrame(loop)
  }
  const wakeRef=useRef(wake)
  wakeRef.current=wake

  useEffect(()=>()=>{if(rafRef.current)cancelAnimationFrame(rafRef.current);rafRef.current=0},[])

  useLayoutEffect(()=>{
    paintGround(groundRef.current,model,tint)
    const allCells=devices.flatMap(d=>d.cells)
    const filled=new Map(allCells.map(c=>[c.key,fillFor(c)]))
    const pickedSet=pickedKey?new Set([pickedKey,...mates]):null
    motion.tick(motion.now,filled,pickedSet)
    paintFrame()
  },[model,tint])

  useEffect(()=>{
    if(seenRef.current===null){
      seenRef.current=new Set(events.map(e=>e.id))
      for(const c of devices.flatMap(d=>d.cells))if(c.doing)prevDoingRef.current.set(c.key,c.doing)
      prevHeadRef.current=head
      wake()
      return
    }
    const seen=seenRef.current
    const fresh=events.filter(e=>!seen.has(e.id))
    const back=(head>0&&(prevHeadRef.current===0||head<prevHeadRef.current))||events.length<seen.size
    if(back)motion.clear()
    else if(fresh.length>0&&fresh.length<=6){
      for(const e of fresh)motion.show(e,model)
    }
    if(!back){
      const nextDoing=new Map()
      for(const c of devices.flatMap(d=>d.cells)){
        if(c.doing){
          nextDoing.set(c.key,c.doing)
          if(prevDoingRef.current.get(c.key)!==c.doing)motion.note(c.key,c.doing)
        }
      }
      prevDoingRef.current=nextDoing
    }
    if(back||fresh.length>0)seenRef.current=new Set(events.map(e=>e.id))
    prevHeadRef.current=head
    if(pickedKey&&pickedKey!==prevPickRef.current)motion.touch(pickedKey)
    prevPickRef.current=pickedKey
    wake()
  },[events,devices,head,pickedKey,model])

  const close=()=>setPick(null)
  return <div ref={ref} className="go-map" onClick={close}>
    <canvas ref={groundRef} className="go-layer" aria-hidden="true"/>
    <canvas ref={underRef} className="go-layer" aria-hidden="true"/>
    {model.groups.map(({cells,x,y},d)=>{
      const dev=devices[d],n=dev.cells.filter(c=>c.busy).length,wait=dev.cells.some(c=>c.waiting)
      return <React.Fragment key={d}>
        {cells.map(({x,y},i)=>{
          const c=dev.cells[i],r=model.r,hot=c.busy,task=c.task,is=pick&&pick.d===d&&pick.i===i
          const dim=pickedKey&&!is&&!mates.has(c.key)
          const title=name(c.agent)+' · '+dev.label+(c.room?' · '+rooms.find(item=>item.id===c.room)?.title:'')+(task?' · '+task.title:'')
          return <button key={c.key} className={'go-cell'+(hot?' hot':'')+(is?' picked':'')+(c.asked&&!c.waiting?' asked':'')} aria-label={title} title={title}
            onMouseEnter={()=>{hoverRef.current=c.key;wake()}}
            onMouseLeave={()=>{if(hoverRef.current===c.key){hoverRef.current=null;wake()}}}
            onClick={e=>{e.stopPropagation();motion.touch(c.key);wake();if(is&&related)enter(related.id);else setPick(is?null:{d,i})}}
            style={{left:x,top:y,width:2*r,height:2*r,opacity:dim?.32:1}}>
            <A id={c.agent} size={r*.92} plain/>
          </button>
        })}
        <button className="go-device" style={{left:x,top:y}} onClick={e=>{e.stopPropagation();setPick({d})}}><I k="device" size={14}/>{dev.label}{n>0&&<strong>{n} 在忙</strong>}{wait&&<i className="dot"/>}</button>
      </React.Fragment>
    })}
    <canvas ref={overRef} className="go-layer go-over" aria-hidden="true"/>
    <Captions captions={captions} model={model}/>
  </div>
}
