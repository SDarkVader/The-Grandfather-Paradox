'use strict'
// Sounding House, upper hall. Metres; yaw 0 looks north (-Z).
// The same vertical planes determine the texture, the reach ray and contact.
const Gallery=(()=>{
 const {abs,sin,cos,min,max,PI,hypot}=Math
 const radius=.32, height=4.8,eye=1.58
 // Continuous waist rail keeps feet outside the full working envelope,
 // including an extended tracing drawer and the extreme winding bail.
 const rail={z:2.12,top:.94,thickness:.095}
 const start=()=>({version:1,x:0,z:7.46,yaw:0})
 const bays=[['liner',-6.9,1.6],['drum',-3,4],['rack',3,4],['keeper',6.9,1.6]]
 const station=id=>id==='drum'?'SH-01':'SH-02'
 const work=id=>id==='pod'?[id,0,3.1]:id==='lift'?[id,0,1.98]:bays.find(b=>b[0]===id)
 const walls=[],blocks=[]
 function plane(x,z,dx,dz,tex,id){
  const span=hypot(dx,dz)
  walls.push({x,z,dx,dz,tex,id,span})
 }
 function box(x,z,w,d,front,back=front,id){
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
  blocks.push({l,r,a,b})
  plane(l,b,w,0,front,id)
  plane(r,a,-w,0,back,back==='return'?'pod':undefined)
  plane(l,a,0,d,'side')
  plane(r,b,0,-d,'side')
 }
 for(let i=-9;i<9;i+=3){
  plane(i,0,3,0,i===-3?'seaL':i===0?'seaR':'glass')
  plane(-i,10,-3,0,'glass')
 }
 for(let j=0;j<10;j+=2.5){
  plane(-9,10-j,0,-2.5,'vault')
  plane(9,j,0,2.5,'vault')
 }
 plane(-.99,1.1,1.98,0,'lift','lift')
 for(const [id,x,w] of bays)box(x,.55,w,1.1,id,'side',id)
 for(const k of [-1,1])box(k*5,5.35,.84,.84,'column')
 box(0,9,3.1,2,'side','return')
 const clamp=(x,l,r)=>min(r,max(l,x))
 const inside=(x,z,b)=>x>b.l-radius&&x<b.r+radius&&z>b.a-radius&&z<b.b+radius
 function valid(p){
  return p&&p.version===1&&Object.keys(p).length===4&&[p.x,p.z,p.yaw].every(Number.isFinite)&&
   abs(p.yaw)<=PI&&abs(p.x)<=9-radius&&p.z>=rail.z+radius&&p.z<=10-radius&&!blocks.some(b=>inside(p.x,p.z,b))
 }
 function restore(p){
  if(!valid(p))throw Error('Invalid gallery position')
  return {...p}
 }
 const turn=yaw=>Math.atan2(sin(yaw),cos(yaw))
 // Fixed 1/60. Slide tangentially along an expanded footprint. The maximum
 // step is <5 cm, smaller than the narrowest inflated solid by >25x.
 function step(p,right,forward,rotate=0){
  if(![right,forward,rotate].every(Number.isFinite))throw Error('Invalid movement')
  const yaw=turn(p.yaw+clamp(rotate,-1,1)*.034)
  const scale=2.85/60/max(1,hypot(right,forward))
  const dx=(right*cos(yaw)+forward*sin(yaw))*scale
  const dz=(right*sin(yaw)-forward*cos(yaw))*scale
  let x=clamp(p.x+dx,-9+radius,9-radius),z=clamp(p.z+dz,rail.z+radius,10-radius)
  for(const b of blocks)if(inside(x,p.z,b))x=dx>0?b.l-radius:b.r+radius
  for(const b of blocks)if(inside(x,z,b))z=dz>0?b.a-radius:b.b+radius
  return {version:1,x,z,yaw}
 }
 // Only front-facing planes. Parameter d is forward depth (not ray length).
 function cast(p,rx,rz){
  let d=Infinity,u,wall
  for(const w of walls){
   const cross=rx*w.dz-rz*w.dx
   if(cross<=1e-9)continue
   const x=w.x-p.x,z=w.z-p.z,t=(x*w.dz-z*w.dx)/cross
   if(t<=0||t>=d)continue
   const q=(x*rz-z*rx)/cross
   if(q< -1e-8||q>1+1e-8)continue
   d=t;u=clamp(q,0,1);wall=w
  }
  return {wall,d,u}
 }
 function ray(p,side){
  return cast(p,sin(p.yaw)+side*cos(p.yaw),-cos(p.yaw)+side*sin(p.yaw))
 }
 function railHit(p,side,far){
  const rz=-cos(p.yaw)+side*sin(p.yaw)
  if(rz>=0)return null
  const d=(rail.z-p.z)/rz
  if(d>=far)return null
  const x=p.x+d*(sin(p.yaw)+side*cos(p.yaw))
  return {d,post:abs(x/2-Math.round(x/2))<.024}
 }
 function project(p,x,z){
  const dx=x-p.x,dz=z-p.z,depth=dx*sin(p.yaw)-dz*cos(p.yaw)
  return {depth,side:(dx*cos(p.yaw)+dz*sin(p.yaw))/depth}
 }
 function reachable(p,id){
  if(id==='pod')return p.z>=4.85&&p.z<=7.68&&abs(p.x)<=1.95&&cast(p,-p.x,8-p.z).wall?.id==='pod'
  const b=work(id)
  if(!b||p.z<rail.z+radius||p.z>4.3||abs(p.x-b[1])>b[2]/2+.65)return false
  return cast(p,b[1]-p.x,1.1-p.z).wall?.id===id
 }
 function pick(p,side,slope){
  const {wall,d,u}=ray(p,side)
  if(!wall?.id||!reachable(p,wall.id))return null
  const guard=railHit(p,side,d)
  if(guard){
   const drop=rail.top-eye+slope*guard.d
   if(drop>=0&&(drop<rail.thickness||guard.post))return null
  }
  const y=eye-slope*d
  return u>=.016&&u<=.984&&abs(y-eye)<(wall.span>2?1.06:.93)?wall.id:null
 }
 function anchor(id){
  if(id==='pod')return {version:1,x:0,z:5.35,yaw:PI}
  return {version:1,x:work(id)[1],z:id==='drum'||id==='rack'?3.75:3.1,yaw:0}
 }
 function cue(p,a,b){
  return bays.filter(([id])=>id==='drum'?!a.complete:id==='rack'?!b.event:b.parts[id].owner==='world')
   .sort((l,r)=>hypot(l[1]-p.x,1.1-p.z)-hypot(r[1]-p.x,1.1-p.z))[0]?.[0]
 }
 return {height,eye,rail,railHit,start,bays,blocks,station,work,valid,restore,step,turn,cast,ray,project,reachable,pick,anchor,cue,clamp}
})()
if(typeof module!=='undefined')module.exports=Gallery
