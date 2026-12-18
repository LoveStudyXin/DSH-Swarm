// Port of DSH Go's hive_layout.dart. Axial coordinates keep cells aligned
// to one grid, including the vertices used for routing device links.
const clamp=(a,n,b)=>Math.max(a,Math.min(n,b))
const positions=[[[.5,.44]],[[.3,.74],[.64,.26]]]
const comb=[[0,0],[1,0],[0,1],[1,1],[-1,1],[2,0],[1,-1],[0,-1],[2,-1],[-1,0]]
const corners=(x,y,r)=>Array.from({length:6},(_,k)=>[x+r*Math.sin(Math.PI*k/3),y-r*Math.cos(Math.PI*k/3)])
const mid=(a,b,t=.5)=>a.map((x,i)=>x*(1-t)+b[i]*t)
const curve=(a,closed)=>a.map((p,i)=>{
  if(!closed&&!i)return 'M'+p
  if(!closed&&i===a.length-1)return 'L'+p
  const t=closed?.28:.42
  return (i?'L':'M')+mid(p,a[(i+a.length-1)%a.length],t)+' Q'+p+' '+mid(p,a[(i+1)%a.length],t)
}).join(' ')+(closed?'Z':'')
function connect(points,groups,r){
  if(groups.length<2)return ''
  const graph=new Map()
  const key=p=>p.map(Math.round).join(',')
  const node=p=>{if(!graph.has(key(p)))graph.set(key(p),{p,edges:new Set()});return graph.get(key(p))}
  for(const {x,y} of points){
    const six=corners(x,y,r).map(node)
    six.forEach((a,k)=>{const b=six[(k+1)%6];a.edges.add(b);b.edges.add(a)})
  }
  const edge=g=>g.cells.flatMap(({x,y})=>corners(x,y,r).map(node))
  const queue=edge(groups[0]),end=new Set(edge(groups[1]))
  queue.forEach(q=>q.seen=true)
  for(const a of queue){
    if(end.has(a)){const path=[];for(let t=a;t;t=t.prev)path.unshift(t.p);return curve(path,false)}
    for(const b of a.edges)if(!b.seen){
      const [x,y]=mid(a.p,b.p)
      if(groups.some(g=>Math.abs(g.x-x)<48&&Math.abs(g.y-y)<12))continue
      b.prev=a;b.seen=true;queue.push(b)
    }
  }
  return ''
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
  const taken=[]
  const groups=devices.map((dev,i)=>{
    const angle=2*Math.PI*i/devices.length
    const [a,b]=positions[devices.length-1]?.[i]||[.5+.48*Math.cos(angle),.5+.48*Math.sin(angle)]
    const offsets=pattern.slice(0,dev.cells.length).map(([q,t])=>({x:dx*(q+t/2),y:dy*t}))
    const avg=k=>offsets.reduce((s,p)=>s+p[k],0)/offsets.length
    const tx=(.5+(a-.5)*.62)*w-avg('x'),ty=(.5+(b-.5)*.62)*h-avg('y')
    const dist=p=>Math.hypot(p.x-tx,p.y-ty)
    const inside=({x,y})=>x>r+3&&x<w-r-3&&y>r&&y<h-r-30
    const free=({x,y})=>taken.every(p=>Math.hypot(x-p.x,y-p.y)>r*2.6&&(Math.abs(y-p.y)>r*2.5||Math.abs(x-p.x)>r*3))
    const order=[...all].sort((a,b)=>dist(a)-dist(b))
    const cellsAt=p=>offsets.map(t=>({x:p.x+t.x,y:p.y+t.y}))
    const pick=order.find(p=>cellsAt(p).every(t=>inside(t)&&free(t)))||order.find(p=>cellsAt(p).every(inside))||order[0]
    const cells=cellsAt(pick)
    taken.push(...cells)
    const low=Math.max(...cells.map(c=>c.y)),lower=cells.filter(c=>c.y===low)
    return {cells,x:clamp(66,lower.reduce((s,p)=>s+p.x,0)/lower.length,w-66),y:low+r+14}
  })
  const ghosts=[]
  for(const {x,y} of all){
    const d=Math.min(...taken.map(c=>Math.hypot(c.x-x,c.y-y)))
    if(d>1&&d<6*r)ghosts.push({x,y,fade:(1-d/(6*r))*clamp(0,(y+6)/60,1)*clamp(0,(h+4-y)/60,1)})
  }
  return {r,groups,ghosts,link:groups.slice(1).map(g=>connect(all,[groups[0],g],r)).join(' '),unit:curve(corners(0,0,21.5),true),hex:curve(corners(0,0,r*.94),true)}
}
