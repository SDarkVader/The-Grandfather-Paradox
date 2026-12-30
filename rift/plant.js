'use strict'
const host=window.frameElement?.hasAttribute('srcdoc')?parent.foldHost:null
const connected=!!host||(location.search==='?story'||!location.hash.match(/^#(bank|arrival)$/))&&!location.pathname.endsWith('chapter3.html')
const slot=host?.key||(connected?'meridian.story.ii-iii':location.pathname.endsWith('chapter3.html')?'meridian.sandbox.iii':'meridian.rift.level1.fold')
function fresh(){return {transmission:3,braid:0,fin:0,clip:0,cover:0,weave:365,bearing:0,peel:0,ax:1,ay:2,az:3,clasp:0,asked:false,answered:false,passed:false,trace:0,throw:0,run:0,done:false,x:connected?0:-1.81,z:connected?14:13.83,yaw:connected?Math.PI:-.045,pitch:connected?0:.09,seenTwist:false,ron:{ap:.18,vn:.82,br:.24,stress:0,refractory:0,part:0,secondary:0,heldSel:''},ch2:{eprA:.22,eprB:.71,eprGate:.4,vane:0,fold:.15,res:.78,tine:0,dil:.3,obs:.62,ring:0,lockRing:0,lockPart:0,done:0,ash:0,sel:''},ch3:{}}}
let s=fresh(),volatile=false,restored=false
try{
 const raw=JSON.parse(localStorage.getItem(slot))
 if(raw&&typeof raw==='object'){
  const def=fresh()
  for(const[k,v]of Object.entries(def)){
   if(Array.isArray(v)){if(Array.isArray(raw[k])&&raw[k].length===v.length)s[k]=raw[k]}
   else if(v&&typeof v==='object'){if(raw[k]&&typeof raw[k]==='object')s[k]={...v,...raw[k]}}
   else if(typeof v==='boolean'){if(typeof raw[k]==='boolean')s[k]=raw[k]}
   else if(Number.isFinite(raw[k]))s[k]=raw[k]
  }
  // Pin each chapter's tuning at its first use. A partially solved older
  // machine must not jump under the player's hand after an update.
  if(![0,2,3].includes(raw.transmission)){
   if(s.ch3.done&&s.ch3.carry===2)s.ch3.legacyComplete=1
   s.transmission=s.ch3.gate||s.ch3.done?0:s.ron.part>=2||s.ch2.done?2:3
  }
  restored=true
 }
}catch{volatile=true}
// The parent validates the witnessed crossing. Never take a load or
// damage history from a different timeline, or from a copied child flag.
const loadFor=bit=>Object.freeze({...host?.trace,active:!!(host?.trace&&(s.transmission&bit))})
const bridgeLoad=loadFor(1),causewayLoad=loadFor(2)
function save(){try{localStorage.setItem(slot,JSON.stringify(s))}catch{volatile=true}}
// The old valley shared the landing with the Fold. A save on its far
// bank (even mid-crossing) must return with its own later chapters intact.
if(connected&&restored){
 if(s.z<13.8||s.z<15.75&&abs(s.x)>1.15)
  Object.assign(s,{x:0,z:14,yaw:PI,pitch:0})
 if(s.ron.heldSel!=='ronPart')s.ron.heldSel=''
}
const crossingValley=()=>!connected&&s.run>0&&!s.done
const stations=[],updates=[],sides=[-1,1]
function station(x,y,z,w,h,angle=0){
 const p=group(scene,x,y,z);p.rotation.y=angle
 const f={p,w,h,parts:[],tick:[],point:(...v)=>p.localToWorld(V(...v))}
 stations.push(f)
 return f
}
function control(f,o,move,read,write,enabled=()=>true){
 const c={o,move,read,write,enabled}
 f.parts.push(c);return c
}
const ringCache={}
const ring=(p,m,x,y,z,r,d)=>{const id=r+','+d;if(!ringCache[id])ringCache[id]=new T.TorusGeometry(r,d,10,64);return mesh(p,ringCache[id],m,x,y,z)}
function pipe(p,m,path,r=.05){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>V(...a))),40,r,8),m)
}
// A continuous, tapered ribbon with a torsion along its length.
function ribbon(p,m,curve,width,twist=0){
 const points=[],tri=[]
 for(let i=0;i<=48;i++){
  const t=i/48,v=curve(t),u=curve(t+.001).sub(v).normalize()
  const n=V(-u.y,u.x,0).normalize().applyAxisAngle(u,twist*t)
  for(const k of sides)points.push(...v.clone().addScaledVector(n,k*width*(.025+sin(PI*t)**.72)).toArray())
  const j=2*i
  if(i)tri.push(j-2,j-1,j,j,j-1,j+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(tri);g.computeVertexNormals()
 const mat=m.clone();mat.side=T.DoubleSide
 return mesh(p,g,mat)
}
function seedBody(p,kind){
 const g=group(p)
 mesh(g,new T.IcosahedronGeometry(.168,1),kind==='fork'?cold:amber)
 for(let i=0;i<5;i++){
  const a=i*PI*.4
  const q=ribbon(g,i%2?steel:carbon,t=>{
   const r=.31+.21*sin(t*PI),b=t*(kind==='fork'?2.5:-2.5)
   return V(r*cos(b),r*sin(b),t-.5)
  },.147,1.8)
  q.rotation.z=a
 }
 return g
}
const shardGeo=new T.OctahedronGeometry(1)
function shard(p,m,x,y,z,w,h,d){
 const q=mesh(p,shardGeo,m,x,y,z)
 q.scale.set(w,h,d);return q
}
function hand(f,o,enabled,gesture,radius=.085){
 const c=control(f,o,[1,0,0],()=>0,()=>{},enabled)
 c.gesture=gesture;c.radius=radius
 return c
}
let clock=0
const wreck=station(-4.48,1.62,1.72,6.1,3.42,.16)
{
 // Each vortex rolls its outer skin around the other two. The outside
 // sheet of the next well becomes the inner sheet of the previous well.
 const f=wreck,p=f.p
 f.camera=[0,.12,5.84];f.aim=[0,.12,0];f.angle=48
 const kernel=seedBody(p,'fork')
 const free=()=>s.weave===0
 control(f,kernel,[0,-1.22,0],()=>s.bearing,v=>s.bearing=v,()=>free()&&s.clip===2&&s.bearing<1)
 const collar=split(p)
 control(f,collar,[2.43,0,0],()=>s.clip-1,v=>s.clip=1+v,()=>(s.clip===1||s.clip>1&&s.clip<2)&&s.ron.heldSel==='clip')
 f.tick.push(()=>{
  collar.visible=s.clip>=1&&s.bearing<1
  collar.position.set(-2.43*(2-s.clip),-.34,.66)
  kernel.visible=s.bearing<1;kernel.position.set(0,-.34-s.bearing*1.22,.34+.74*s.bearing)
  kernel.rotation.y=clock*.78
 })
 const sites=[[-1.64,.12],[0,1.32],[1.64,.12]]
 const wells=sites.map(([x,y],i)=>{
  const w=group(p,x,y,0)
  mesh(w,new T.SphereGeometry(.39,32,24),rubber)
  const disk=group(w)
  const seams=[]
  for(let j=0;j<2;j++){const seam=mesh(w,new T.TorusGeometry(.395,.016,6,40),edge);seam.rotation.y=j*PI/2;seams.push(seam)}
  for(let j=0;j<9;j++){
   const r=ribbon(disk,j%3===0?ion:j%3===1?steel:carbon,t=>{
    const a=t*2.8,l=.37+.54*t*t
    return V(l*cos(a),l*sin(a),.19*sin(a*2))
   },j%3===0?.032:.085,1.8)
   r.rotation.z=j*PI*2/9
  }
  const petals=[]
  for(let j=0;j<3;j++){
   const a=j*PI*2/3
   const q=group(w);q.rotation.z=a
   const blade=ribbon(q,edge,t=>V(.5*cos(t*1.99),.5*sin(t*1.99),.46+.16*sin(PI*t)),.152,PI)
   const scar=mesh(q,new T.SphereGeometry(.075,14,10),amber,.28,.423,.632)
   const socket=mesh(q,new T.TorusGeometry(.105,.018,6,20),ghost,.28,.423,.60)
   petals.push({q,blade,scar,socket})
  }
  return {w,disk,petals,seams}
 })
 // Nine leaves are carried by overlapping orbits. A turn sends one
 // leaf each way across the two seams and wraps the third underneath.
 const seams=[[0,1,2,3,7],[3,4,5,6,1],[6,7,8,0,4]]
 function twist(i,d){
  const path=seams[i],old=s.weave
  path.forEach((bit,j)=>{
   const prev=path[(j+5-d)%5]
   s.weave=(s.weave&~(1<<bit))|(((old>>prev)&1)<<bit)
  })
 }
 // One missing surface is a drain once the recovered collar is installed.
 const currents=[]
 wells.forEach(({w,disk,petals,seams},i)=>{
  let recoil=0
  hand(f,w,()=>!free(),(h,x,y)=>{
   const [a,b]=screenPoint(w.getWorldPosition(V()))
   const angle=atan2(y-b,x-a)
   if(hypot(x-a,y-b)<H*.037){h.angle=null;return}
   if(h.angle!=null){
    const delta=angle-h.angle
    h.arc=(h.arc||0)+atan2(sin(delta),cos(delta))
   }
   h.angle=angle
   if(abs(h.arc||0)<PI*.89)return
   const dir=Math.sign(h.arc);h.arc=0
   const old=s.weave;s.seenTwist=true
   twist(i,dir);recoil+=dir*2.1
   if(s.clip===2&&(s.weave&16)){s.weave&=~16;pulse(155,.44,.095,2.1)}
   else pulse(85,.28,.055,1.6)
   seams[i].forEach((b,j)=>{
    if(!(old&(1<<b)))return
    const dest=seams[i][(j+dir+5)%5]
    const point=k=>wells[Math.floor(k/3)].petals[k%3].scar.getWorldPosition(V())
    currents.push({a:point(b),b:dest===4&&s.clip===2?kernel.getWorldPosition(V()):point(dest),age:0,o:shard(scene,amber,0,0,0,.09,.09,.09)})
   })
  },.164)
  updates.push(dt=>{
   recoil*=Math.exp(-8*dt)
   disk.rotation.z=clock*(free()?.16:.72)*(i===1?-1:1)+recoil
   disk.rotation.x=.36*sin(clock*.58+i)
   seams.forEach((seam,j)=>{seam.rotation.z=disk.rotation.z;seam.rotation.x=disk.rotation.x})
   petals.forEach(({q,scar,blade,socket},j)=>{
    const full=!!(s.weave&(1<<(3*i+j)))
    scar.visible=full;socket.visible=!full;blade.material.color.copy(full?steel.color:carbon.color)
    q.rotation.z=j*2*PI/3+recoil
    q.position.z=.08*sin(clock*1.5+j)+.21*full
   })
  })
 })
 updates.push(dt=>{
  for(let j=currents.length-1;j>=0;j--){
   const q=currents[j],t=clamp(q.age+=dt*2.8)
   q.o.position.lerpVectors(q.a,q.b,t);q.o.position.z+=sin(PI*t)*.78
   if(t===1){scene.remove(q.o);q.o.geometry.dispose();currents.splice(j,1)}
  }
 })
 // Black vanes part as each captive surface escapes.
 for(let j=0;j<42;j++){
  const a=j*PI*2/42
  const q=shard(p,j%4?carbon:armor,0,0,0,.195,.81,.29);q.userData.keep=true
  q.rotation.z=a-PI/2+.39
  updates.push(dt=>{
   const r=1.23+.39*sin(a*3+1.5)+.11*cos(j*7)
   q.position.x=2.26*r*cos(a);q.position.y=.33+1.08*r*sin(a)
   q.position.z=-.73+.12*cos(clock+j)
   q.rotation.x=.13*sin(clock+j)+.51*(1-s.weave.toString(2).split('1').length/7)
  })
 }
}
function split(p){
 const g=group(p)
 sweep(g,edge,0,0,0,.173,.049,.41,PI*1.74)
 for(let k of sides)bar(g,steel,[.14,k*.079,0],[.284,k*.084,0],.048)
 return g
}
// A sprung retainer survives on the inner face of the old footrest.
const cache=station(-4.4,0,11,3.3,2.52,1.14)
{
 const f=cache,p=f.p
 f.camera=[1.31,1.87,2.53];f.aim=[0,.59,.481];f.angle=48
 const lid=group(p,0,.62,.74)
 panel(lid,bronze,0,.26,0,1.58,.55,.105,.092)
 panel(lid,carbon,0,.26,.065,1.46,.44,.051,.062)
 for(let i=0;i<5;i++)box(lid,steel,0,.11+i*.076,.104,1.29,.02,.019)
 const loop=pipe(lid,edge,[[.31,.47,.088],[.29,.567,.151],[-.29,.567,.151],[-.31,.47,.088]],.029)
 const lug=group(lid,0,.56,.13)
 const band=split(p)
 control(f,lug,[0,-.74,.3],()=>s.cover,v=>s.cover=v)
 control(f,band,[.73,.04,0],()=>s.clip,v=>s.clip=v,()=>s.cover>.85&&s.clip<1)
 f.tick.push(()=>{
 lid.rotation.x=s.cover*1.64
 band.position.set(.13+.73*s.clip,.879,.468)
 band.visible=s.clip<1
 })
 pin(p,armor,.13,.879,.36,.217,.162)
}
// Each skin keeps its local polarity as the whole seed turns.
const field=station(5.022,1.86,7.23,4.14,3.64,-PI/2)
const orbGeo=new T.SphereGeometry(1,32,20)
function orb(p,m,x,y,z,a,b,d){
 const o=mesh(p,orbGeo,m,x,y,z)
 o.scale.set(a,b,d);return o
}
function sweep(p,m,x,y,z,r,d,start,len){
 const o=mesh(p,new T.TorusGeometry(r,d,10,58,len),m,x,y,z)
 o.rotation.z=start;return o
}
{
 const f=field,p=f.p
 f.camera=[.12,.35,5.63];f.aim=[0,.12,.39];f.angle=49
 const heart=group(p,0,.12,.38),body=seedBody(heart,'coil')
 const skins=[],keys=[[2,-3],[-1,2],[3,-1]]
 function pose(){
  const m=new T.Matrix4()
  ;[s.ax,s.ay,s.az].forEach((a,i)=>{for(let j=0;j<3;j++)m.elements[j*4+i]=abs(a)===j+1?Math.sign(a):0})
  return new T.Quaternion().setFromRotationMatrix(m)
 }
 let turn
 const roll=control(f,heart,[.51,0,0],()=>0,()=>{},()=>!turn&&s.peel<3)
 roll.radius=.22
 roll.roll=(x,y)=>{
  const [a,b,c]=[s.ax,s.ay,s.az]
  turn={t:clock,axis:V(-y,x,0),q:pose()}
  ;[s.ax,s.ay,s.az]=x?[x*c,b,-x*a]:[a,y*c,-y*b]
  return true
 }
 control(f,body,[-1.29,.31,0],()=>s.clasp,v=>s.clasp=v,()=>s.peel===3&&s.clasp<1)
 const fin=vane(p)
 control(f,fin,[-1.9,.18,0],()=>s.fin-1,v=>s.fin=1+v,()=>s.fin>=1&&s.fin<2&&s.ron.heldSel==='fin')
 function axis(n){return V(...[1,2,3].map(i=>abs(n)===i?Math.sign(n):0))}
 for(const [i,[front,up]] of keys.entries()){
  const skin=group(heart),r=1.38-i*.29
  const z=axis(front),y=axis(up)
  skin.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
  const petals=[]
  for(let j=0;j<13;j++){
   const leaf=group(skin);leaf.rotation.z=j*PI*2/13
   const curve=t=>{
    const a=t*2.55+.28
    return V(r*sin(a)*cos(t*1.47),r*sin(a)*sin(t*1.47),r*cos(a))
   }
   ribbon(leaf,j%2?armor:carbon,curve,.223*r,2.25)
   ribbon(leaf,j%3?ion:cold,t=>curve(t).multiplyScalar(1.024),.014,2.25)
   petals.push(leaf)
  }
  const tip=shard(skin,amber,0,.344*r,.985*r,.095,.24,.084)
  shard(skin,cold,0,0,r,.174,.166,.21)
  skins.push({skin,tip,petals})
 }
 const cusp=group(p,0,1.86,.48)
 for(const k of sides)shard(cusp,edge,k*.136,0,0,.074,.36,.13).rotation.z=-.38*k
 shard(cusp,amber,0,.084,0,.04,.164,.072)
 const key=()=>s.peel<3&&s.az===keys[s.peel][0]&&s.ay===keys[s.peel][1]
 let flare=0
 const peel=hand(f,cusp,()=>s.peel<3&&!turn,(h,x,y)=>{
  if(h.used||y-h.y<H*.28)return
  h.used=true
  if(key()&&s.fin===2){s.peel++;pulse(365,.62,.085,.32)}
  else{flare=clock+.42;pulse(96,.22,.07)}
 })
 updates.push(dt=>{
  if(turn){
   const t=clamp((clock-turn.t)/.34)
   heart.quaternion.setFromAxisAngle(turn.axis,PI*.5*t*t*(3-2*t)).multiply(turn.q)
   if(t===1)turn=null
  }else heart.quaternion.copy(pose())
  body.visible=s.clasp<1
  body.position.copy(V(-1.29*s.clasp,.31*s.clasp,0).applyQuaternion(heart.quaternion.clone().invert()))
  cusp.visible=s.peel<3;cusp.position.y=1.86-.27*s.peel-.23*max(0,sin((flare-clock)*7))*Number(clock<flare)
  fin.visible=s.fin>=1;fin.position.set(1.9*(2-s.fin),cusp.position.y-.18*(2-s.fin),.687)
  skins.forEach(({skin,petals},i)=>{
   skin.visible=i>=s.peel||petals[0].position.z<2.99
   if(!skin.visible)return
   for(const [j,leaf] of petals.entries()){
    const a=i<s.peel?min(3,leaf.position.z+dt*2.65):0
    leaf.position.z=a;leaf.position.x=a*.87*cos(j*.483);leaf.position.y=a*.87*sin(j*.483)
    leaf.rotation.z=j*.483+a*1.17
    leaf.scale.setScalar((1+.027*sin(clock*2+j))*(1-a/3))
   }
   if(i<s.peel)skin.children.slice(-2).forEach(o=>o.visible=false)
  })
 })
}
// A route laid from both banks at once. Every step is mirrored in the
// opposite direction by the returning imprint. A reversed stroke erases it.
const drive=station(-4,3.6,-7,20,9)
const receiver=station(-5.8,3.6,-7,6.76,4.76)
const car=group(scene,-5.8,4.21,-7)
const span=(i,l)=>V(-1.8+i*2.5,.61+1.53*sin(PI*i/8),l*2.51)
let pathCacheKey=-1,pathCache=[0]
const pathOf=()=>{
 if(s.trace===pathCacheKey)return pathCache
 let n=s.trace,a=[0]
 while(n){a.push(a.at(-1)+(n%4)-2);n=Math.floor(n/4)}
 pathCacheKey=s.trace;pathCache=a;return a
}
const waterline=()=>pathOf().length===5
const route=()=>{
 const a=pathOf()
 return new T.CatmullRomCurve3([...a,...a.slice(0,-1).reverse().map(l=>-l)].map((l,i)=>span(i,l).add(drive.p.position)))
}
{
 const f=drive,p=f.p
 f.camera=[7.6,16,14];f.aim=[7.6,0,0];f.angle=43
 const fork=seedBody(p,'fork'),coil=seedBody(p,'coil')
 for(const [i,o] of [fork,coil].entries()){
  const k=sides[i],id=['bearing','clasp'][i]
  o.scale.setScalar(1.42)
  control(f,o,[1.34,0,k*3.31],()=>s[id]-1,v=>s[id]=1+v,()=>s[id]>=1&&s[id]<2)
  f.tick.push(()=>{
   const u=max(0,s[id]-1)
   o.visible=s[id]>=1&&cut?.kind!==['fork','coil'][i]&&!s.run
   o.position.set(-2.54+1.34*u,.69+u*.38,-k*(3.31-2.65*u))
   o.rotation.z=k*clock
  })
 }
 const wire=braid(p);wire.scale.setScalar(2.32)
 control(f,wire,[2.24,0,0],()=>s.braid-1,v=>s.braid=1+v,()=>s.braid>=1&&s.braid<2&&s.ron.heldSel==='braid')
 f.tick.push(()=>{
  wire.visible=s.braid>=1&&!s.run;wire.position.set(-.44-2.24*(2-s.braid)+20*s.run,.64,0)
 })
 const forbidden=[[1,0],[2,-1],[3,1],[5,0],[6,-2],[7,1]]
 const blocked=(i,l)=>forbidden.some(([r,c])=>i===r&&l===c)
 const banks=[]
 for(let i=0;i<=8;i++)for(let l=-2;l<=2;l++){
  if(abs(l)>min(i,8-i,2)||i===4&&l!==0)continue
  const g=group(p);g.position.copy(span(i,l))
  const bad=blocked(i,l)
  g.userData.noChoose=true
  const seed=shard(g,(bad?amber:cold).clone(),0,0,0,.185,.48,.185)
  seed.material.transparent=true
  const flakes=[]
  for(let j=0;j<9;j++){
   const a=j*PI*2/9
   const q=shard(g,j%2?carbon:steel,.65*cos(a),0,.65*sin(a),.135,.64,.135);q.userData.keep=true
   flakes.push(q)
  }
  banks.push({i,l,seed,flakes,bad})
 }
 const tip=group(p),echo=group(p)
 for(const [i,g] of [tip,echo].entries()){
  mesh(g,new T.IcosahedronGeometry(.49,1),i?ghost:ion)
  for(let j=0;j<6;j++)shard(g,cold,.58*cos(j*PI/3),.58*sin(j*PI/3),0,.064,.132,.08)
 }
 let shock=-1
 hand(f,tip,()=>s.throw===0&&s.bearing===2&&s.clasp===2&&s.braid===2,(h,x,y)=>{
  const a=pathOf(),i=a.length-1
  for(const b of banks){
   if(abs(b.i-i)!==1||abs(b.l-a[i])>1||b.i>4)continue
   const [u,v]=screenPoint(f.point(...span(b.i,b.l).toArray()))
   if(hypot(x-u,y-v)>min(H*.048,W*.026))continue
   if(b.i<i){
    if(a[i-1]!==b.l)continue
    s.trace%=4**(i-1)
   }else if(b.bad||blocked(8-b.i,-b.l)){
    shock=clock;pulse(72,.28,.055);return
   }else s.trace+=(b.l-a[i]+2)*4**i
   pulse(170+43*b.i,.29,.07,1.47);return
  }
 },.075)
 const merge=control(f,tip,[0,0,3],()=>s.throw,v=>s.throw=v,()=>waterline()&&s.throw<1)
 // The two fronts must be pulled up out of the common seam.
 merge.move=[0,3.23,0]
 f.parts[3].enabled=()=>!waterline()&&s.bearing===2&&s.clasp===2&&s.braid===2
 const matter=new T.InstancedMesh(new T.OctahedronGeometry(1),armor,8*54)
 matter.frustumCulled=false;p.add(matter)
 const q=new T.Object3D(),rise=Array(8).fill(0)
 let driveTick=0
 updates.push(dt=>{
  driveTick++
  const nearDrive=cam.position.distanceToSquared(drive.p.position)<420||s.run>0
  if(!nearDrive&&driveTick%6)return
  const a=pathOf(),n=a.length-1
  tip.visible=s.bearing===2&&s.throw<1;echo.visible=s.clasp===2&&s.throw<1
  tip.position.copy(span(n,a[n]));echo.position.copy(span(8-n,-a[n]))
  tip.position.y+=s.throw*3.23
  tip.rotation.z=clock;echo.rotation.z=-clock
  echo.scale.setScalar(1+max(0,1-(clock-shock)*2))
  for(const {i,l,seed,flakes,bad} of banks){
   const present=i<4?s.bearing>=1&&cut?.kind!=="fork":i>4?s.clasp>=1&&cut?.kind!=="coil":s.clasp>=1&&s.bearing>=1
   seed.parent.visible=present
   const live=i<=n?a[i]===l:i>=8-n&&a[8-i]===-l
   seed.visible=!live
   seed.material.opacity=(s.bearing===2&&s.clasp===2&&s.braid===2)?.95:.38
   flakes.forEach((o,j)=>{
    o.rotation.z=cos(j*.698)*(bad?-.64:1.18)
    o.rotation.x=-sin(j*.698)*(bad?-.64:1.18)
    o.position.y=live?-.45:.14*sin(clock*2+j)
    o.scale.y=live?.14:bad?1.13:.55
   })
  }
  for(let i=0;i<8;i++){
   const j=i<4?i:7-i,k=i<4?1:-1
   rise[i]=clamp(rise[i]+dt*(j<n?1.5:-3))
   const start=span(i,k*(a[i<4?j:j+1]||0)),end=span(i+1,k*(a[i<4?j+1:j]||0))
   for(let b=0;b<54;b++){
    const t=(b%18)/18,u=clamp(1.6*rise[i]-.6*(k>0?t:1-t)),v=u*u*(3-2*u)
    q.position.lerpVectors(start,end,t)
    q.position.y-=(s.bearing<1&&i<4||s.clasp<1&&i>=4?12:0)+.61+(1-v)*(6+sin(b*3+i)+cos(clock+b))
    q.position.z+=(Math.floor(b/18)-1)*.49+(1-v)*sin(clock+b)*1.18
    q.rotation.set((1-v)*b,atan2(start.z-end.z,2.5),(1-v)*5)
    q.scale.set(.29,.12+.23*v,.356);q.updateMatrix()
    matter.setMatrixAt(i*54+b,q.matrix)
   }
  }
  matter.instanceMatrix.needsUpdate=true
 })
}
{
 const f=receiver
 f.camera=[-4,2.4,2.88];f.aim=[0,.8,0];f.angle=54
 const nucleus=seedBody(car,'fork')
 const petals=[]
 for(let i=0;i<21;i++){
  const g=group(car);g.rotation.x=i*2*PI/21
  const leaf=ribbon(g,i%3?carbon:edge,t=>V(3.2*t-1.6,sin(t*PI)*.91,.35*sin(2*PI*t)),.16,PI)
  petals.push(leaf)
 }
 let spin=0
 hand(f,nucleus,()=>!s.run,(h,x,y)=>{
  const [a,b]=screenPoint(nucleus.getWorldPosition(V()))
  const t=atan2(y-b,x-a)
  if(h.angle!=null)spin=clamp(spin+atan2(sin(t-h.angle),cos(t-h.angle)),0,PI*2)
  h.angle=t
  if(spin>=PI*2){s.run=.001;save();pulse(63,1.42,.11,3.2)}
 },.32)
 updates.push(dt=>{
  if(!s.run)car.position.copy(span(0,0)).add(drive.p.position)
  else car.position.copy(route().getPointAt(s.run))
  car.visible=s.throw===1&&cut?.kind!=='rail'
  car.rotation.x=spin+clock*(s.run?2.5:.25)
  petals.forEach((q,i)=>{
   q.rotation.z=(1-spin/(2*PI))*(s.run?0:.98)
   q.position.y=.05*sin(clock*2+i)
  })
 })
}
function simulate(dt){
 clock+=dt
 if(crossingValley()){
 s.run=clamp(s.run+dt/8)
 if(s.run===1){
 s.done=true;s.x=16.86;s.z=-7;s.yaw=-PI/2;s.pitch=.03
 focusStation(null);save();$('caption').textContent='2361   /   FAR BANK'
 $('saveInfo').textContent='LEVEL ONE   /   CROSSING COMPLETE'
 save();askAgain()
 }
 }
 for(const f of stations)for(const tick of f.tick)tick()
 for(const u of updates)u(dt)
 fall(dt)
}
// Two other loose finds are part of damaged infrastructure, never marked by the eye.
function vane(p){
 const g=group(p)
 for(let k of sides){
 const b=orb(g,edge,.094*k,0,0,.085,.342,.077)
 b.rotation.z=-k*.34
 }
 pin(g,steel,0,-.216,0,.128,.19)
 return g
}
function braid(p){
 const g=group(p)
 for(let j=0;j<3;j++){
 const path=[]
 for(let i=0;i<=40;i++){
 const a=2*PI*i/40,b=a*6+j*2*PI/3
 path.push([(.296+.034*sin(b))*cos(a),(.218+.034*sin(b))*sin(a),.034*cos(b)])
 }
 pipe(g,j===0?bronze:steel,path,.026)
 }
 return g
}
const niche=station(2.91,.74,2.31,2.16,1.63,-.21)
const conduit=station(-12.62,4.21,-5.46,2.42,1.87,PI/2)
for(const [f,id,build] of [[niche,'fin',vane],[conduit,'braid',braid]]){
 const p=f.p
 f.camera=[.96,1.08,2.29];f.aim=[0,0,.24];f.angle=44
 for(let j=0;j<6;j++){
 const x=(j-2.5)*.341
 const g=group(p,x,-.53,-.2)
 g.rotation.x=.09*j
 g.rotation.z=.12*sin(j)
 const height=1.05+.25*cos(1.53*j)
 panel(g,carbon,0,.15,0,.326,height,.716,.13)
 box(g,steel,-.107,.168,.361,.021,height*.78,.022)
 }
 pipe(p,armor,[[-1,-.31,.43],[-.48,-.23,.39],[-.18,-.09,.29]],.115)
 pipe(p,armor,[[.21,-.034,.26],[.69,.059,.42],[1.04,.28,.22]],.139)
 const item=build(p)
 control(f,item,[0,.747,0],()=>s[id],v=>s[id]=v,()=>s[id]<1)
 f.tick.push(()=>{
 item.visible=s[id]<1;item.position.set(.056,.05+.747*s[id],.344+.27*s[id])
 })
}
const routes={
 fork:[[-4.48,.57,2.5],[-3,1.38,3.17],[-1.33,2.6,1.16],[-2.42,4.57,-1.06],[-5.31,5.33,-3.66],[-6.54,4.04,-3.84]],
 coil:[[2.83,.61,7.42],[2.39,1.5,6.49],[1.71,2.49,2.18],[.52,2.73,-2],[-1.43,2.55,-7.38],[-3,4.78,-10.5],[-6.59,4.36,-10.18]],
 rail:[[-4.75,4.36,-7],[-3,3.65,-7],[12.48,3.65,-7],[12.67,3.59,-5.15],[7,3.68,-4.89],[-4,3.68,-4.89],[-5.8,4.24,-7]]
}
const loads={}
for(const [kind,path] of Object.entries(routes)){
 const curve=new T.CatmullRomCurve3(path.map(a=>V(...a)))
 const g=group(scene)
 if(kind==='rail')shard(g,cold,0,0,0,.36,.36,.36)
 else seedBody(g,kind)
 add(g,new T.PointLight(0x226bff,4,2.5))
 g.visible=false
 loads[kind]={g,curve}
 const fragments=[]
 for(let i=0;i<39;i++)fragments.push(shard(scene,i%4?carbon:ion,0,0,0,.052,.143,.061))
 updates.push(()=>{
  fragments.forEach((q,j)=>{
   q.visible=cut?.kind===kind
   if(!q.visible)return
   const a=j*2.4+clock*4,r=.47*sin(j*PI/39)
   q.position.copy(loads[kind].curve.getPointAt(clamp(cut.t-j*.003)))
   q.position.add(V(r*cos(a),r*sin(a),0));q.rotation.z=a
  })
 })
}
// A bifurcated intelligence with one projection on either shore.
const terminal=station(.14,1.56,9.86,3.1,3.41)
terminal.camera=[0,.03,3.97];terminal.aim=[0,.04,0];terminal.angle=51
const filaments=[]
for(let j=0;j<46;j++){
 const a=j*2.39996
 const q=shard(terminal.p,j%5?carbon:ion,0,0,0,.043,.36,.063);q.userData.keep=true
 q.rotation.z=.18*sin(a*3)
 filaments.push(q)
}
for(let i=0;i<6;i++){
 const g=ribbon(terminal.p,i%2?steel:onyx,t=>{
  const a=PI*t*1.24
  return V(1.01*cos(a),1.32*sin(a),.45*cos(3*a))
 },.139,3.2)
 g.rotation.y=i*PI/3;g.rotation.z=i*PI
}
const voiceCore=mesh(terminal.p,new T.IcosahedronGeometry(.142,2),cold)
updates.push(()=>{
 const amp=voiceEnergy()
 voiceCore.scale.setScalar(1+amp)
 terminal.p.position.set(...(s.done?[19.54,5.2,-7]:[.14,1.56,9.86]))
 terminal.p.rotation.y=s.done?-PI/2:0
 filaments.forEach((q,j)=>{
  const a=j*2.39996+clock*.32
  const t=j/45*2-1,r=.53*sqrt(max(0,1-t*t))+.14*amp
  q.position.set(r*cos(a),t*.88+.037*sin(a*4),r*sin(a))
  q.scale.y=.091+.17*(1+sin(a*2+clock))+.28*amp
  q.material=j%5?carbon:s.done||j%2?ion:amber
  q.visible=s.done||j%3!==0
 })
})
// The separate Fracture playtest owns these stations, vehicles and ticks.
// Keep station indices stable for both builds without animating or picking
// old machinery on the connected landing.
if(connected){
 for(const f of stations){f.p.visible=false;f.tick.length=0}
 updates.length=0
 car.visible=false
}
