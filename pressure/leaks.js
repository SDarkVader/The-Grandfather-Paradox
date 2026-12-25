'use strict'
// The receiver and its communicating glass. Droplets already in flight
// continue to fall when a shoe closes the leak.
function createLeaks(){
 const basin=group(rig,0,-1.93,0)
 basin.scale.z=.66
 box(basin,iron,0,-.06,.66,3.22,.47,1.15)
 box(basin,black,0,.18,.66,3.12,.02,1.07)
 for(const x of [-1,1]){
  box(basin,bronze,1.58*x,.2,.66,.07,.065,1.16)
  box(basin,dark,1.36*x,-.4,.65,.21,.32,.93)
  rod(basin,bronze,[x*.72,-.07,1.28],[x*1.53,-.07,1.28],.053)
  for(let j=0;j<9;j++)box(basin,silver,x*(.75+j*.085),.20,.66,.023,.025,1.04)
 }
 for(const z of [.12,1.21])box(basin,bronze,0,.2,z,3.21,.065,.064)
 const glass=group(basin,0,-.04,1.27)
 box(glass,bronze,0,0,0,1.52,.39,.1)
 box(glass,dark,0,0,.052,1.36,.335,.025)
 for(const x of [-.706,.706])pin(glass,x,0,.059,.033)
 for(let i=0;i<=8;i++)for(let side of [-1,1])
  box(glass,silver,side*.595,.032*i-.128,.099,i%4?.067:.129,.009,.012)
 const water=new T.MeshBasicMaterial({color:0x227e94})
 const fill=box(glass,water,0,0,.075,1.302,1,.012)
 const meniscus=box(glass,ice,0,0,.083,1.3,.013,.007)
 box(glass,new T.MeshBasicMaterial({color:0xdfffff,transparent:true,opacity:.24}),0,.108,.108,1.3,.022,.007)
 const count=840,geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage)
 const colors=new T.BufferAttribute(new Float32Array(count*6),3)
 geo.setAttribute('position',pos);geo.setAttribute('color',colors)
 const spray=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending}))
 spray.frustumCulled=false;rig.add(spray)
 const random=Math.random
 const drops=Array.from({length:count},(_,i)=>{
  const k=.24+random()*.76
  colors.setXYZ(i*2,.35*k,.79*k,k)
  colors.setXYZ(i*2+1,.03*k,.13*k,.23*k)
  return {alive:false}
 })
 const carry=[0,0,0,0]
 let next=0
 function emit(i,gap,age){
  const [x,y]=C.seats[i],d=drops[next]
  next=(next+1)%count
  const scatter=random()**4
  d.alive=true;d.bounced=false;d.age=age
  d.x=1.07*x+(random()-.5)*.046*gap;d.y=.73*y;d.z=.31
  d.vx=-x*(y>0?.4:-.38)*gap+(random()-.5)*(.13+.72*scatter)
  d.vy=.32*gap+(random()-.5)*(.31+scatter)
  d.vz=.16+.23*gap+random()*.13
  d.trail=.008+random()*.021
 }
 return (m,dt)=>{
  const high=.267*s.water
  fill.position.y=-.134+high/2;fill.scale.y=max(.001,high)
  meniscus.position.y=-.134+high;meniscus.visible=high>.001
  dt=min(dt,.1)
  for(let i=0;i<4;i++){
   const g=m.gaps[i]
   carry[i]+=dt*280*sqrt(g)
   while(carry[i]>=1){emit(i,g,random()*dt);carry[i]--}
  }
  let n=0
  for(const d of drops){
   if(!d.alive)continue
   const t=d.age+dt;d.age=0
   d.x+=d.vx*t;d.y+=(d.vy-5*t)*t;d.z+=d.vz*t;d.vy-=10*t
   if(d.y< -1.73){
    if(d.bounced||random()>.49){d.alive=false;continue}
    d.bounced=true;d.y=-1.73;d.vy=.34+random()*1.42
    d.vx=(random()-.5)*2;d.vz=(random()-.5)*.65;d.trail=.011
   }
   pos.setXYZ(n++,d.x,d.y,d.z)
   pos.setXYZ(n++,d.x-d.vx*d.trail,d.y-d.vy*d.trail,d.z-d.vz*d.trail)
  }
  geo.setDrawRange(0,n);pos.needsUpdate=true
 }
}
