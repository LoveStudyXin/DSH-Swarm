// Port of DSH Go's hive_layout.dart. Axial coordinates keep cells aligned
// to one grid, including the vertices used for routing device links and flying messages.
const clamp=(a,n,b)=>Math.max(a,Math.min(n,b))
const positions=[
  [[.5,.44]],
  [[.3,.74],[.64,.26]],
  [[.24,.76],[.34,.3],[.78,.5]],
  [[.22,.8],[.32,.38],[.8,.56],[.72,.1]],
  [[.2,.82],[.3,.42],[.8,.66],[.78,.22],[.36,.06]],
  [[.18,.84],[.26,.46],[.62,.86],[.8,.5],[.72,.1],[.26,.08]]
]
const comb=[[0,0],[1,0],[0,1],[1,1],[-1,1],[2,0],[1,-1],[0,-1],[2,-1],[-1,0]]
const corners=(x,y,r)=>Array.from({length:6},(_,k)=>[x+r*Math.sin(Math.PI*k/3),y-r*Math.cos(Math.PI*k/3)])
const mid=(a,b,t=.5)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t]
const curve=(a,closed)=>a.map((p,i)=>{
  if(!closed&&!i)return 'M'+p
  if(!closed&&i===a.length-1)return 'L'+p
  const t=closed?.28:.42
  return (i?'L':'M')+mid(p,a[(i+a.length-1)%a.length],t)+' Q'+p+' '+mid(p,a[(i+1)%a.length],t)
}).join(' ')+(closed?'Z':'')
const ckey=p=>Math.round(p[0]+.013)+','+Math.round(p[1]+.013)
const ekey=(a,b)=>a<b?a+'|'+b:b+'|'+a

export function traceHex(ctx,x,y,r,soft=.26){
  const pts=corners(x,y,r)
  ctx.beginPath()
  for(let k=0;k<6;k++){
    const c=pts[k],from=mid(c,pts[(k+5)%6],soft),to=mid(c,pts[(k+1)%6],soft)
    if(k===0)ctx.moveTo(from[0],from[1])
    else ctx.lineTo(from[0],from[1])
    ctx.quadraticCurveTo(c[0],c[1],to[0],to[1])
  }
  ctx.closePath()
}

export function makePath(waypoints,links=new Set()){
  if(!waypoints.length)return {points:[[0,0]],at:[0],length:0,links,d:'',pointAt:()=>[0,0],part:()=>[]}
  const pts=[waypoints[0]]
  for(let i=1;i<waypoints.length-1;i++){
    const p=waypoints[i],from=mid(p,waypoints[i-1],.42),to=mid(p,waypoints[i+1],.42)
    for(let k=0;k<=5;k++){
      const t=k/5
      pts.push(mid(mid(from,p,t),mid(p,to,t),t))
    }
  }
  if(waypoints.length>1)pts.push(waypoints[waypoints.length-1])
  const at=[0]
  for(let i=1;i<pts.length;i++)at.push(at[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  const length=at[at.length-1]
  function pointAt(dist){
    if(pts.length<2)return pts[0]
    const d=clamp(0,dist,length)
    let lo=1,hi=pts.length-1
    while(lo<hi){
      const m=(lo+hi)>>1
      if(at[m]<d)lo=m+1
      else hi=m
    }
    const span=at[lo]-at[lo-1]
    return mid(pts[lo-1],pts[lo],span===0?0:(d-at[lo-1])/span)
  }
  function part(fromDist,toDist){
    const a=clamp(0,fromDist,length),b=clamp(0,toDist,length)
    if(b<=a)return [pointAt(a)]
    const out=[pointAt(a)]
    for(let i=0;i<pts.length;i++)if(at[i]>a&&at[i]<b)out.push(pts[i])
    out.push(pointAt(b))
    return out
  }
  return {points:pts,at,length,links,d:waypoints.length>1?curve(waypoints,false):'',pointAt,part}
}

function walk(graph,fromSet,toSet,cost){
  const far=new Map(),came=new Map(),open=new Set(fromSet)
  for(const k of fromSet)far.set(k,0)
  while(open.size){
    let at=null,best=Infinity
    for(const k of open){const d=far.get(k);if(d<best){best=d;at=k}}
    if(at==null)break
    if(toSet.has(at)){
      const way=[at]
      for(let p=came.get(at);p!=null;p=came.get(p))way.push(p)
      return way.reverse()
    }
    open.delete(at)
    const node=graph.get(at)
    if(!node)continue
    for(const next of node.edges){
      if(!graph.has(next))continue
      const d=best+cost(at,next)
      if(d<(far.get(next)??Infinity)){far.set(next,d);came.set(next,at);open.add(next)}
    }
  }
  for(const k of fromSet)return [k]
  return []
}

export function layout(w,h,devices){
  w=Math.max(140,w);h=Math.max(110,h)
  const capacity=Math.max(1,...devices.map(d=>d.cells.length))
  const pattern=comb.slice()
  for(let radius=2;pattern.length<capacity;radius++){
    for(let q=-radius;q<=radius;q++)for(let t=-radius;t<=radius;t++)
      if(Math.max(Math.abs(q),Math.abs(t),Math.abs(q+t))===radius&&!pattern.some(([a,b])=>a===q&&b===t))pattern.push([q,t])
  }
  const r=Math.min(capacity>10?Math.min(w,h-34)/(3*Math.sqrt(capacity)):Infinity,devices.length>2?Math.max(10,Math.min(w,h)/(6*Math.sqrt(devices.length))):Infinity,clamp(22,Math.min(w/15.2,h/10),50),Math.max(12,Math.min(w/8,h/15)))
  const dx=Math.sqrt(3)*r,dy=r*1.5,all=[]
  for(let j=-1;j<=h/dy+1;j++)for(let i=-1;i<=w/dx+1;i++)all.push({x:(i+Math.abs(j%2)*.5)*dx,y:j*dy})
  const graph=new Map()
  const ensure=p=>{const k=ckey(p);if(!graph.has(k))graph.set(k,{p,edges:new Set(),devices:new Set()});return k}
  for(const {x,y} of all){
    const six=corners(x,y,r).map(ensure)
    for(let k=0;k<6;k++){
      const a=six[k],b=six[(k+1)%6]
      graph.get(a).edges.add(b)
      graph.get(b).edges.add(a)
    }
  }
  const taken=[],cellMap=new Map(),cornersOf=new Map(),nests=[]
  const groups=devices.map((dev,i)=>{
    const angle=2*Math.PI*i/devices.length
    const [a,b]=positions[Math.min(devices.length,positions.length)-1]?.[i%Math.min(devices.length,positions.length)]||[.5+.48*Math.cos(angle),.5+.48*Math.sin(angle)]
    const offsets=pattern.slice(0,dev.cells.length).map(([q,t])=>({x:dx*(q+t/2),y:dy*t}))
    const avg=k=>offsets.reduce((s,p)=>s+p[k],0)/offsets.length
    const tx=(.5+(a-.5)*.62)*w-avg('x'),ty=(.5+(b-.5)*.62)*h-avg('y')
    const dist=p=>Math.hypot(p.x-tx,p.y-ty)
    const inside=({x,y})=>x>r+3&&x<w-r-3&&y>r&&y<h-r-30
    const free=({x,y})=>taken.every(p=>Math.hypot(x-p.x,y-p.y)>r*2.6&&(Math.abs(y-p.y)>r*2.5||Math.abs(x-p.x)>r*3))
    const order=[...all].sort((a,b)=>dist(a)-dist(b))
    const cellsAt=p=>offsets.map(t=>({x:p.x+t.x,y:p.y+t.y}))
    const pick=order.find(p=>cellsAt(p).every(t=>inside(t)&&free(t)))||order.find(p=>cellsAt(p).every(inside))||order[0]
    const cells=cellsAt(pick).map((pos,idx)=>{
      const key=dev.cells[idx]?.key??(i+':'+idx)
      const six=corners(pos.x,pos.y,r).map(ensure)
      for(const ck of six)graph.get(ck).devices.add(i)
      cornersOf.set(key,six)
      cellMap.set(key,{x:pos.x,y:pos.y,d:i,i:idx,key})
      return {...pos,key}
    })
    taken.push(...cells)
    const cx=cells.reduce((s,p)=>s+p.x,0)/cells.length,cy=cells.reduce((s,p)=>s+p.y,0)/cells.length
    const reach=Math.max(0,...cells.map(c=>Math.hypot(c.x-cx,c.y-cy)))+r*2.3
    nests.push({x:cx,y:cy,reach})
    const low=Math.max(...cells.map(c=>c.y)),lower=cells.filter(c=>c.y===low)
    return {cells,x:clamp(66,lower.reduce((s,p)=>s+p.x,0)/lower.length,w-66),y:low+r+14}
  })
  const ghosts=[]
  for(const {x,y} of all){
    const d=Math.min(...taken.map(c=>Math.hypot(c.x-x,c.y-y)))
    if(d>1&&d<8*r){
      const edge=clamp(0,(y+6)/60,1)*clamp(0,(h+4-y)/60,1)
      ghosts.push({x,y,edge,fade:Math.max(0,1-d/(6*r))*edge})
    }
  }
  const linkOf=new Map(),links=[]
  const named=(pa,pb)=>[0,.25,.5,.75,1].some(t=>{
    const [x,y]=mid(pa,pb,t)
    return groups.some(g=>Math.abs(g.x-x)<48&&Math.abs(g.y-y)<12)
  })
  const combOf=di=>new Set(groups[di].cells.flatMap(c=>cornersOf.get(c.key)||[]))
  for(let di=1;di<groups.length;di++){
    const idx=links.length
    const from=nests[0],to=nests[di],lx=to.x-from.x,ly=to.y-from.y,llen=Math.max(1,Math.hypot(lx,ly))
    const way=walk(graph,combOf(0),combOf(di),(v,u)=>{
      const nv=graph.get(v),nu=graph.get(u),ax=nu.p[0]-from.x,ay=nu.p[1]-from.y
      const off=Math.abs(lx*ay-ly*ax)/llen
      let c=1+off*.03
      if(named(nv.p,nu.p))c+=30
      if(linkOf.has(ekey(v,u)))c+=3
      for(const dev of nu.devices)if(dev!==0&&dev!==di){c+=5;break}
      if(nu.p[0]<6||nu.p[0]>w-6||nu.p[1]<2||nu.p[1]>h-2)c+=20
      return c
    })
    for(let k=1;k<way.length;k++){
      const ek=ekey(way[k-1],way[k])
      if(!linkOf.has(ek))linkOf.set(ek,idx)
    }
    links.push(makePath(way.map(k=>graph.get(k).p),new Set([idx])))
  }
  const routes=new Map()
  function route(fromKey,toKey){
    if(!fromKey||!toKey||fromKey===toKey)return null
    const rk=fromKey+'\0'+toKey
    if(routes.has(rk))return routes.get(rk)
    const a=cornersOf.get(fromKey),b=cornersOf.get(toKey)
    if(!a?.length||!b?.length)return null
    const bSet=new Set(b),touching=a.some(k=>bSet.has(k))
    const aSet=new Set(a)
    const startSet=touching?new Set(a.filter(k=>!bSet.has(k))):aSet
    const endSet=touching?new Set(b.filter(k=>!aSet.has(k))):bSet
    const way=walk(graph,startSet.size?startSet:aSet,endSet.size?endSet:bSet,(v,u)=>{
      if(linkOf.has(ekey(v,u)))return .25
      return graph.get(v).devices.size&&graph.get(u).devices.size?1:7
    })
    const usedLinks=new Set()
    for(let k=1;k<way.length;k++){
      const li=linkOf.get(ekey(way[k-1],way[k]))
      if(li!=null)usedLinks.add(li)
    }
    const path=makePath(way.map(k=>graph.get(k).p),usedLinks)
    routes.set(rk,path)
    return path
  }
  return {
    width:w,height:h,r,groups,ghosts,nests,cells:cellMap,links,route,
    link:links.map(l=>l.d).filter(Boolean).join(' '),
    unit:curve(corners(0,0,21.5),true),
    hex:curve(corners(0,0,r*.94),true)
  }
}
