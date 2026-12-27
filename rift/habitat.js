'use strict'
const parentSlot=location.search==='?story'?'meridian.story.ii-iii':'meridian.rift.level1.fold',slot=parentSlot+'.habitat.1'
let unlocked=false
try{unlocked=JSON.parse(localStorage.getItem(parentSlot))?.passed===true}catch{}
if(!unlocked){location.replace('./');throw Error('Return to the far bank')}
function fresh(){return {x:0,z:20.5,yaw:0,pitch:.09,matter:{},past:{},items:Array(9).fill(0),gravity:false,cast:false,archive:false,impulse:false,arrival:false,seen:[],cargo:[0,0,0],locked:[0,0,0],seam:0,complete:false}}
let s=fresh(),volatile=false
try{
 const raw=JSON.parse(localStorage.getItem(slot))
 if(raw&&raw.items?.length===9&&raw.locked?.length===3&&Number.isFinite(raw.x+raw.z))s=raw
}catch{volatile=true}
function save(){try{localStorage.setItem(slot,JSON.stringify(s))}catch{volatile=true}}
const T=THREE,V=(...a)=>new T.Vector3(...a),$=id=>document.getElementById(id)
const {sin,cos,abs,max,min,hypot,sqrt,atan2,PI}=Math,clamp=(a,l=0,h=1)=>max(l,min(h,a))
let seed=8369
function rnd(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
const canvas=document.querySelector("canvas"),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,2,.025,180)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.21
scene.fog=new T.FogExp2(0x647184,.024)
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(...a)=>add(a[0],new T.Group(),...a.slice(1)),world=group(scene)
function mesh(p,g,m,...a){
 const o=add(p,new T.Mesh(g,m),...a)
 o.castShadow=o.receiveShadow=!!m.isMeshStandardMaterial
 return o
}
function tile(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const worn=tile(512,512,(c,w,h)=>{
 c.fillStyle='#c6c6c6';c.fillRect(0,0,w,h)
 for(let i=0;i<55000;i++){
 c.fillStyle=i%2?'#191b2470':'#ffffff42'
 c.fillRect(rnd()*w,rnd()*w,1+rnd()**9*32,1+rnd()*2)}
})
const rockmap=tile(512,512,(c,w,h)=>{
 c.fillStyle='#686773';c.fillRect(0,0,w,h)
 for(let k=40;k>=1;k/=2)for(let j=0;j<55000/k;j++){
 c.fillStyle=rnd()<.5?'#0f101957':'#e9e4e543';c.fillRect(rnd()*w,rnd()*w,k*rnd(),k*3*rnd())}
})
const mat=(color,metalness=.72,roughness=.38,map=worn)=>new T.MeshStandardMaterial({color,metalness,roughness,map,roughnessMap:map})
const steel=mat(0x9faabd),edge=mat(0xf2f4ff,.83,.29),carbon=mat(0x384153,.53),armor=mat(0x5b6271),onyx=mat(0x101321,.42),rubber=mat(0x080910,.06,.86),bronze=mat(0xc18146),deck=mat(0x717986,.32,.81),basalt=mat(0x484853,.07,.94,rockmap)
basalt.bumpMap=rockmap;basalt.bumpScale=.036
deck.bumpMap=worn;deck.bumpScale=.008
const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false})
const ion=glow(0x2275ff),cold=glow(0x89dfff),amber=glow(0xff893e),white=glow(0xfff3db),jade=glow(0x49efd7)
const ghost=new T.MeshBasicMaterial({color:0x377eff,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending})
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16)
function box(p,m,x,y,z,w,h,d){const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
function beam(o,a,b){const v=b.clone().sub(a);o.position.lerpVectors(a,b,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
const bar=(p,m,a,b,w,d=w)=>beam(box(p,m,0,0,0,w,1,d),V(...a),V(...b))
function pin(p,m,x,y,z,w,d){const o=mesh(p,cyl,m,x,y,z);o.scale.set(w,d,w);o.rotation.x=PI/2;return o}
const shapes={}
function panel(p,m,x,y,z,w,h,d,b=.07){
 const id=[w,h,d,b].join()
 if(!shapes[id]){
 const path=new T.Shape(),u=w/2-b/3,v=h/2-b/3
 path.moveTo(-u+b,-v);path.lineTo(u,-v);path.lineTo(u,v-b);path.lineTo(u-b,v);path.lineTo(-u,v);path.lineTo(-u,-v+b);path.closePath()
 shapes[id]=new T.ExtrudeGeometry(path,{depth:d-b*.4,bevelSegments:1,bevelSize:b*.26,bevelThickness:b*.2}).translate(0,0,b*.2-d/2)
 }
 return mesh(p,shapes[id],m,x,y,z)
}
function label(p,x,y,z,w,h,str){
 const map=tile(768,128,c=>{c.font='bold 97px monospace';c.fillStyle='#ebeef8';c.textAlign='center';c.fillText(str,384,98,744)})
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);o.castShadow=false;return o
}
const sun=add(scene,new T.DirectionalLight(0xffe7d0,3.64),12,21,-10)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
Object.assign(sun.shadow.camera,{left:-23,right:23,top:21,bottom:-21,near:.5,far:64});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.016
add(scene,new T.HemisphereLight(0xe2edff,0x887969,2.08))
add(scene,new T.DirectionalLight(0xb0d7ff,1.12),-4,6,9)
const skyMap=new T.TextureLoader().load('rift.webp')
skyMap.colorSpace=T.SRGBColorSpace
skyMap.mapping=T.EquirectangularReflectionMapping
const reflection=tile(512,256,c=>{
 const g=c.createLinearGradient(0,0,0,256)
 for(const [v,color] of [[0,'#bfcde6'],[.4,'#667086'],[.53,'#262933'],[1,'#484a59']])g.addColorStop(v,color)
 c.fillStyle=g;c.fillRect(0,0,512,256)
 for(let x of [12,132,256,305,410]){
 c.fillStyle='#171c27';c.fillRect(x,52,44,162)
 c.fillStyle='#eef6ff';c.fillRect(x,56,42,52);c.fillRect(x,108,5,66)
 c.fillStyle='#4e9aff';c.fillRect(x+41,100,2,67)
 }
})
reflection.mapping=T.EquirectangularReflectionMapping
scene.environment=reflection
const taskLight=add(scene,new T.PointLight(0xc4deff,16,8),0,0,0)
const sky=mesh(scene,new T.SphereGeometry(121,80,40),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,fog:false,toneMapped:false}))
sky.rotation.y=PI/2
// Faceted columns are deep foundations. Galleries occupy actual voids between strata.
function rock(x,y,z,w,h,d){
 const geo=new T.CylinderGeometry(.66,1,1,7,4,false),a=geo.attributes.position
 const slope=(rnd()-.5)*.55
 for(let i=0;i<a.count;i++){
  const t=a.getY(i)+.5,k=.85+rnd()*.24
  a.setXYZ(i,a.getX(i)*k+slope*t,a.getY(i)+t*(rnd()-.5)*(y+h<4?.022:.17),a.getZ(i)*k)
 }
 geo.computeVertexNormals()
 const o=mesh(world,geo,basalt,x,y+h/2,z);o.scale.set(w,h,d);return o
}
const dust=new T.BufferGeometry(),dustPos=new Float32Array(1200*3)
for(let i=0;i<dustPos.length;i++)dustPos[i]=rnd()*40-20
dust.setAttribute('position',new T.BufferAttribute(dustPos,3))
const ash=add(scene,new T.Points(dust,new T.PointsMaterial({size:.026,color:0xc8c6c5,transparent:true,opacity:.62})))
function fall(dt){
 for(let i=0;i<dustPos.length;i+=3){
 dustPos[i]+=dt*.54;dustPos[i+1]-=dt*(.29+.12*sin(i))
 if(dustPos[i]>20)dustPos[i]-=40
 if(dustPos[i+1]<-12)dustPos[i+1]+=36
 }
 dust.attributes.position.needsUpdate=true
}
// Batch repeated rigid sections on the same parent, preserving moving joints.
function batch(parent){
 const map=new Map()
 for(const m of parent.children){
 if(!m.isMesh||m.material.transparent)continue
 const id=m.geometry.uuid+m.material.uuid
 if(!map.has(id))map.set(id,[])
 map.get(id).push(m)
 }
 for(const ms of map.values())if(ms.length>3){
 const inst=new T.InstancedMesh(ms[0].geometry,ms[0].material,ms.length)
 inst.castShadow=inst.receiveShadow=ms[0].castShadow
 ms.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);parent.remove(o)})
 parent.add(inst)
 }
}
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
const ring=(p,m,x,y,z,r,d)=>mesh(p,new T.TorusGeometry(r,d,10,64),m,x,y,z)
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
function shard(p,m,x,y,z,w,h,d){
 const q=mesh(p,new T.OctahedronGeometry(1),m,x,y,z)
 q.scale.set(w,h,d);return q
}
function hand(f,o,enabled,gesture,radius=.085){
 const c=control(f,o,[1,0,0],()=>0,()=>{},enabled)
 c.gesture=gesture;c.radius=radius
 return c
}
let clock=0
function orb(p,m,x,y,z,a,b,d){
 const o=mesh(p,new T.SphereGeometry(1,32,20),m,x,y,z)
 o.scale.set(a,b,d);return o
}
function sweep(p,m,x,y,z,r,d,start,len){
 const o=mesh(p,new T.TorusGeometry(r,d,10,58,len),m,x,y,z)
 o.rotation.z=start;return o
}
// Collision and the walking mesh use the same gallery footprints.
const floors=[[0,18,12,12],[0,12,40,6],[0,-12,40,6],[-24,0,12,38],[24,0,12,38]]
function legal(x,z){
 const onDeck=floors.some(([u,v,w,d])=>abs(x-u)<=w/2-.27&&abs(z-v)<=d/2-.27)
 const joint=abs(x)<21&&(abs(z-12)<2.6||abs(z+12)<2.6)
 return (onDeck||joint||unfold===1&&abs(x)<2.04&&z>=5.31&&z<=10)&&abs(x)<26.12&&
  !fixtures.some(f=>hypot(x-f.p.position.x,z-f.p.position.z)<1.16)
}
function mount(x,y,z,a=0){
 const f=station(x,y,z,6.6,4.3,a)
 f.camera=[0,.25,6];f.aim=[0,0,0];f.angle=47
 return f
}
const foundry=mount(-28,2,12,PI/2),orchard=mount(28,2,12,-PI/2),
 archive=mount(-28,2,-12,PI/2),transit=mount(28,2,-12,-PI/2),well=mount(0,1.76,1.7)
const fixtures=[mount(-13,1.04,14.76,PI),mount(13,.88,14.76,PI),mount(-22,1.18,-18.45)]
const places={foundry,orchard,archive,transit,well,nest:fixtures[0],root:fixtures[1],husk:fixtures[2]}
const apron=group(world)
for(const [x,z,w,d] of floors){
 box(apron,onyx,x,-.48,z,w,.87,d)
 const nx=Math.round(w/3),nz=Math.round(d/3)
 for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
  const a=x-w/2+(j+.5)*w/nx,b=z-d/2+(k+.5)*d/nz
  box(apron,(j+k)%4?carbon:armor,a,-.065,b,w/nx-.019,.128,d/nz-.02)
  for(let i=0;i<3;i++)box(apron,onyx,a-.91+.13*i,.003,b+.94,.078,.006,.34)
 }
}
for(const k of sides){
 for(const u of sides){
  const x=k*9,z=u*9
  for(const y of [.018,.77])box(apron,y>.1?steel:ion,x+(u===1?1.2*k:0),y,z,u===1?15.6:18,.049,.055)
  for(let i=u===1?2:0;i<12;i++)box(apron,onyx,k*(i+.5)*1.5,.39,z,.061,.78,.081)
  for(let i=0;i<9;i++)box(apron,ion,k*18,.014,(i-4)*2,.038,.02,1.3)
 }
 box(apron,ion,k*6,.01,19,.065,.022,8)
 for(let i=-3;i<=3;i++){
  const root=group(world,k*30,0,i*5.1)
  for(let a=0;a<8;a++)shard(root,a%3?basalt:onyx,k*rnd(),rnd()*2.5-1,rnd()*2-1,.32+rnd(),1.3+rnd()*5,.49+rnd()).rotation.z=-k*.24
 }
}
batch(apron)
for(const [i,f] of [foundry,orchard,archive,transit].entries()){
 const p=f.p
 label(p,0,2.63,-.47,4.12,.41,['01   /   MEMORY FOUNDRY','02   /   GRAVITY ORCHARD','03   /   DISPLACED ARCHIVE','04   /   TRANSIT'][i])
 for(const k of sides){
  for(let j=0;j<[5,0,7,3][i];j++){
   const fin=group(p,k*(3.72+.36*j),-2,-.74)
   if(i===2){fin.rotation.z=k*.29;fin.scale.y=.52+j*.077}
   if(i===3){fin.scale.y=1.65;fin.rotation.x=.48}
   ribbon(fin,j%2?carbon:i===2?bronze:armor,t=>V(-k*t**3*2.5,6*t,.56*sin(PI*t)),.39,k*2)
   ribbon(fin,ion,t=>V(-k*t**3*2.5,6*t,.56*sin(PI*t)+.08),.018,k*2)
  }
 }
}
const passage=[]
for(let j=0;j<12;j++){
 const q=group(scene,0,0,9.2-j*.35)
 box(q,armor,0,-.13,0,4.55,.247,.345)
 for(const k of sides)box(q,cold,2*k,.002,0,.04,.022,.341)
 passage.push(q)
}
let unfold=Number(s.gravity)
updates.push(dt=>{
 unfold=clamp(unfold+(s.gravity?1:-1)*dt*.37)
 for(let j=0;j<12;j++){
  const t=clamp(2*unfold-j/12)
  passage[j].position.y=-6*(1-t);passage[j].rotation.z=PI*(1-t)
 }
})
// Salvage retains its silhouette in focus. Each setting has its own release.
fixtures.forEach((f,i)=>{
 const p=f.p
 f.camera=[0,.36,3.29];f.angle=45
 const shell=group(p)
 for(let j=0;j<13;j++){
  const a=j*2.4
  const r=shard(shell,j%2?basalt:carbon,cos(a)*.69,-.54+.11*cos(j),-.24+.41*sin(a),.29,.32+.56*rnd(),.24)
  r.rotation.z=-.51*cos(a)
 }
 const part=group(p,0,0,.16)
 if(i===0){
  for(let j=0;j<4;j++)ribbon(part,j%2?edge:steel,t=>V(.44*cos(4*t),.26*sin(4*t),.24*t),.089,PI).rotation.z=j*1.57
 }else if(i===1){
  for(const k of sides)ribbon(part,edge,t=>V(k*.27*sin(4*t),t-.5,.28*t),.147,2)
 }else{
  for(let j=0;j<6;j++)shard(part,j%2?steel:edge,(j-2.5)*.089,.065*sin(j),0,.07,.36,.1)
 }
 const keep=group(p,0,0,.37)
 for(let j=0;j<7;j++){
  const tooth=shard(keep,j===3?steel:onyx,(j-3)*.166,.037*j,0,.114,.43-.04*abs(j-3),.09)
  tooth.rotation.z=-.5+.12*j
 }
 const axis=[[.92,.33,0],[0,-.75,0],[-1,.16,0]][i]
 s.cargo[i]=s.items[i]?1:s.cargo[i]
 control(f,keep,axis,()=>s.cargo[i],v=>s.cargo[i]=v,()=>!s.items[i])
 let lift=0
 control(f,part,[0,.74,.47],()=>lift,v=>{
  lift=s.cargo[i]>.89?v:min(.11,v)
  if(lift===1){s.items[i]=1;pulse(270,.46,.058,1.7);save()}
 },()=>!s.items[i])
 f.tick.push(()=>{
  keep.position.set(axis[0]*s.cargo[i],axis[1]*s.cargo[i],.37+.12*sin(PI*s.cargo[i]))
  keep.rotation.z=(i===2?-1:1)*s.cargo[i]*1.4
  part.visible=!s.items[i];part.position.set(0,.74*lift,.16+.47*lift)
 })
})

// Orchard roots span the precipice. The same field that accelerates the
// free pods reorients its hanging fruit and the displaced service passage.
{
 const grove=group(orchard.p)
 const fruit=[]
 for(const k of sides)for(let j=0;j<5;j++){
  const x=k*(4.4+j*1.08)
  const line=t=>V(x+sin(t*5+j)*.98,t*11-2.6,j*.49-.4-1.93*sin(PI*t))
  ribbon(grove,carbon,line,.53,4)
  ribbon(grove,j%3?steel:cold,t=>line(t).add(V(.12,0,.1)),.026,2)
  for(let a=0;a<5;a++){
   const t=.27+.13*a,stem=group(grove,...line(t).toArray())
   const r=1.56+.55*sin(j*5+a)
   ribbon(stem,armor,t=>V(k*r*t,-t*t,.44*sin(t*3.7)),.118,3.46)
   const pod=group(stem,k*r,-1.31,0)
   shard(pod,a%4?carbon:ion,0,0,0,.16,.47,.16)
   fruit.push({pod,stem,k})
  }
 }
 updates.push(dt=>{
  fruit.forEach(({stem,pod,k},j)=>{
   const field=s.matter.fields?.[j%2]||0
   const a=s.gravity?1.56*k:.29*field+.08*sin(clock*.72+j)
   stem.rotation.z+=(a-stem.rotation.z)*min(1,dt*2)
   pod.position.y=-1.43+.12*sin(clock+j)
  })
 })
 // One small coat among the cultivation branches.
 const coat=group(grove,-4.45,.005,1.1)
 const cloth=mat(0x885029,.1,.84)
 mesh(coat,new T.CylinderGeometry(.145,.294,.64,7),cloth)
 for(const k of sides){
  const arm=mesh(coat,new T.CylinderGeometry(.079,.094,.5,7),cloth,k*.224,.04,0)
  arm.rotation.z=k*.26
  pin(coat,bronze,k*.046,.14,.19,.026,.02)
 }
 pipe(grove,steel,[[-4.45,.31,1.1],[-4.45,.63,1.1],[-4.6,.74,1.1],[-4.82,.94,.63]],.029)
}
// The transit catch feeds the suspended railway. Each recovered impulse
// returns a carriage to service on the same continuous elevated guide.
{
 const route=new T.CatmullRomCurve3([V(27,5,-12),V(25,7,-17),V(9,8,-19),V(-13,7,-18),V(-24,6,-12),V(0,7,-9),V(23,5,-7)],true)
 for(const k of sides)mesh(scene,new T.TubeGeometry(route,130,.068,6),k>0?ion:steel,0,k*.114,0)
 for(let i=0;i<2;i++){
  const car=group(scene)
  orb(car,armor,0,0,0,.51,.57,2.54)
  for(const k of sides){
   box(car,onyx,k*.43,.04,0,.097,.39,2.53)
   for(let j=-3;j<=3;j++)box(car,i?cold:amber,k*.492,.04,.335*j,.046,.241,.26)
  }
  batch(car)
  let t=.067*i
  updates.push(dt=>{
   if(s.past.caught>i)t=(t+dt*.043)%1
   car.position.copy(route.getPointAt(t));car.lookAt(car.position.clone().add(route.getTangentAt(t)))
  })
 }
}
