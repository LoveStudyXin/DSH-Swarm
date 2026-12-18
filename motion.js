// Port of DSH Go's hive_motion.dart. Tracks flying message drops, arrival
// ripples, heated cross-device links, cell fill/kick/finish states, and captions.
const clamp=(a,n,b)=>Math.max(a,Math.min(n,b))
export const RING_SPAN=1500
const FINISH_SPAN=1600
const KICK_SPAN=420
const NOTE_SPAN=2200
const SPEECH_SPAN=3000
const NOTE_COOLDOWN=6000

function makeDrop(path,to,start,span,caption,ask){
  return {
    path,to,start,span,caption,ask,
    at(now){
      const t=clamp(0,(now-start)/span,1)
      const eased=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2
      return eased*path.length
    }
  }
}

export function createMotion({onCaptions}={}){
  let now=0,still=false,seq=0
  let drops=[],rings=[],captions=[]
  const heat=new Map(),kicks=new Map(),finished=new Map(),levels=new Map(),shown=new Map(),captionEnds=new Map(),noted=new Map()

  function emitCaptions(){onCaptions?.(captions)}

  function addCaption(cell,text,note){
    if(!text)return
    const id=cell+'@'+Math.round(now)+'#'+(++seq)
    const kept=captions.filter(c=>c.cell!==cell)
    if(kept.length>1)kept.shift()
    const duration=note?NOTE_SPAN:SPEECH_SPAN
    captions=[...kept,{id,cell,text,note,start:now,duration}]
    const active=new Set(captions.map(c=>c.id))
    for(const k of captionEnds.keys())if(!active.has(k))captionEnds.delete(k)
    captionEnds.set(id,now+duration)
    emitCaptions()
  }

  function touch(cell){if(cell)kicks.set(cell,now)}

  function arrive(arrived){
    if(!arrived.length)return
    const doneSet=new Set(arrived)
    drops=drops.filter(d=>!doneSet.has(d))
    for(const drop of arrived){
      touch(drop.to)
      rings.push({cell:drop.to,start:now})
      if(drop.caption)addCaption(drop.to,drop.caption,false)
    }
  }

  function show(event,layout){
    if(!event||!layout)return
    touch(event.from)
    if(event.kind==='say'){
      const added=[]
      const targets=event.to||[]
      for(let i=0;i<targets.length;i++){
        const to=targets[i]
        if(!layout.cells.has(to)||!layout.cells.has(event.from))continue
        const path=layout.route(event.from,to)
        if(!path||path.length<=0)continue
        const drop=makeDrop(path,to,now,Math.min(1500,420+path.length*4.2),i===0?event.headline||null:null,!!event.ask)
        drops.push(drop)
        added.push(drop)
      }
      if(still&&added.length)arrive(added)
    }else if(event.kind==='done'){
      finished.set(event.from,now)
      rings.push({cell:event.from,start:now})
    }else if(event.kind==='step'||event.kind==='claim'){
      addCaption(event.from,event.headline,true)
    }else if(event.kind==='need'||event.kind==='back'||event.kind==='trouble'){
      addCaption(event.from,event.headline,false)
    }
  }

  function note(cell,text){
    if(!text||captions.length||drops.length||now-(noted.get(cell)??-1e9)<NOTE_COOLDOWN)return
    noted.set(cell,now)
    addCaption(cell,text,true)
  }

  function tick(time,filled,picked){
    const span=Math.max(0,Math.min(64,time-now))
    now=time
    for(const [key,value] of filled){
      const from=levels.get(key)
      levels.set(key,from==null||still?value:from+(value-from)*(1-Math.exp(-span/320)))
      const target=picked==null||picked.has(key)?1:.32
      const was=shown.get(key)??target
      shown.set(key,still?target:was+(target-was)*(1-Math.exp(-span/110)))
    }
    for(const drop of drops){
      for(const link of drop.path.links)heat.set(link,Math.min(1,(heat.get(link)??0)+span/400))
    }
    for(const [k,v] of heat){
      const nv=v*Math.exp(-span/1100)
      if(nv<.005)heat.delete(k)
      else heat.set(k,nv)
    }
    const arrived=drops.filter(d=>now-d.start>=d.span)
    if(arrived.length)arrive(arrived)
    rings=rings.filter(r=>now-r.start<=RING_SPAN)
    let expired=false
    for(const [id,end] of captionEnds)if(end<now){captionEnds.delete(id);expired=true}
    if(expired){
      captions=captions.filter(c=>captionEnds.has(c.id))
      emitCaptions()
    }
  }

  function clear(){
    drops=[]
    rings=[]
    captionEnds.clear()
    if(captions.length){captions=[];emitCaptions()}
  }

  function moving(){
    if(drops.length||rings.length||captionEnds.size)return true
    for(const v of heat.values())if(v>.02)return true
    for(const t of kicks.values())if(now-t<KICK_SPAN)return true
    for(const t of finished.values())if(now-t<FINISH_SPAN)return true
    return false
  }

  return {
    get now(){return now},
    set now(v){now=v},
    get still(){return still},
    set still(v){still=!!v},
    get drops(){return drops},
    get rings(){return rings},
    get heat(){return heat},
    get captions(){return captions},
    level:cell=>levels.get(cell)??0,
    shown:cell=>shown.get(cell)??1,
    kick:cell=>Math.sin(Math.PI*clamp(0,(now-(kicks.get(cell)??-1e9))/KICK_SPAN,1)),
    finish:cell=>Math.sin(Math.PI*Math.sqrt(clamp(0,(now-(finished.get(cell)??-1e9))/FINISH_SPAN,1))),
    moving,touch,show,note,tick,clear
  }
}
