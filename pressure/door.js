'use strict'
const T=THREE,C=Coffin,V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,sqrt,abs,min,max}=Math
const canvas=document.querySelector('canvas'),out=document.querySelector('output'),key='meridian.lab.seadoor.1'
let s=C.fresh(),audio,fx,muted=false,drag=null,tilt=.06,yaw=-.13,close=true,film=0
try{if(localStorage[key])s=C.restore(localStorage[key])}catch{}
function save(){try{localStorage[key]=JSON.stringify(s)}catch{out.value='Session only'}}
function wake(){
 if(muted||!window.AudioContext)return
 if(!audio){audio=new AudioContext();fx=mechanismAudio(audio,audio.destination)}
 audio.resume()
}
const r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.04,55)
scene.background=new T.Color(0x061115);scene.fog=new T.FogExp2(0x102025,.048)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const env=texture(512,256,c=>{
 c.fillStyle='#172527';c.fillRect(0,0,512,256)
 for(const [x,y,w,h,color] of [[0,0,512,90,'#687b80'],[55,45,50,100,'#ffe6bc'],[336,20,86,105,'#ddf7ff'],[0,153,512,15,'#405967'],[211,48,7,155,'#fbd9ac']]){
 c.fillStyle=color;c.fillRect(x,y,w,h)}
})
env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
const grime=texture(512,512,c=>{
 c.fillStyle='#bcb8af';c.fillRect(0,0,512,512)
 for(let i=0;i<42000;i++){c.fillStyle=i%2?'#28170b26':'#ffffef38';c.fillRect(Math.random()*512,Math.random()*512,Math.random()*3,Math.random()**6*48+1)}
})
function mat(color,metalness=.66,roughness=.36){return new T.MeshStandardMaterial({color,metalness,roughness,map:grime,roughnessMap:grime})}
const iron=mat(0x254b52),dark=mat(0x121c22,.45,.6),black=mat(0x06090c,.1),bronze=mat(0xbb6337),gold=mat(0xffbd60),silver=mat(0xb5c5c8,.86),red=mat(0xb93515,.31),paint=mat(0x487478,.32,.56)
const lamp=new T.MeshBasicMaterial({color:0xffdaa0}),ice=new T.MeshBasicMaterial({color:0x93dcdf})
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>add(p,new T.Group(),...a)
const mesh=(p,g,m,...a)=>add(p,new T.Mesh(g,m),...a)
const box=(p,m,x,y,z,a,b,d)=>mesh(p,new T.BoxGeometry(a,b,d),m,x,y,z)
function disc(p,m,x,y,z,a,d,n=40){const o=mesh(p,new T.CylinderGeometry(a,a,d,n),m,x,y,z);o.rotation.x=pi/2;return o}
const ring=(p,m,x,y,z,a,d)=>mesh(p,new T.TorusGeometry(a,d,8,72),m,x,y,z)
function join(o,a,b){const v=b.clone().sub(a);o.position.lerpVectors(a,b,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
const rod=(p,m,a,b,d)=>join(mesh(p,new T.CylinderGeometry(d,d,1,16),m),V(...a),V(...b))
function pin(p,x,y,z,d=.075){
 disc(p,black,x,y,z,d*1.27,.035,16)
 disc(p,silver,x,y,z+.036,d,.063,6)
}
function plate(p,x,y,z,w,h,str){
 const map=texture(1024,160,c=>{
 c.fillStyle='#131c1b';c.fillRect(0,0,1024,160);c.strokeStyle=c.fillStyle='#ead3a2';c.lineWidth=6;c.strokeRect(9,9,1006,142)
 c.font='bold 94px Georgia';c.textAlign='center';c.fillText(str,512,112,920)
 })
 mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
scene.add(new T.HemisphereLight(0xc9edff,0x261e1b,1.05))
add(scene,new T.DirectionalLight(0xc7efff,1.6),-4,6,4)
const light=(x,y,z,col,pow)=>add(scene,new T.PointLight(col,pow,9),x,y,z)
light(-2,2,2.4,0xff9947,14);light(3,1,1.8,0x67cfff,9)
const rig=group(scene)
box(scene,dark,0,0,-2.9,28,12,.3)
box(scene,iron,0,-2.6,1,24,.25,15)
for(let i=-10;i<=10;i++){
 box(scene,black,i,-2.47,1,.027,.02,15)
 box(scene,iron,i*1.3,0,-2.55,.14,10,.48)
}
for(let j=-2;j<=3;j++)box(scene,dark,0,j*1.27,-2.55,26,.09,.36)
for(const x of [-1,1]){
 for(let i=0;i<5;i++){
  const a=x*(3.72+i*.32)
  rod(scene,i%2?bronze:iron,[a,-2.5,-1],[a,4,-1],.12)
  for(let y of [-1.84,.21,2.07])rod(scene,silver,[a,y,-1],[a,y+.11,-1],.155)
 }
 for(let i=0;i<8;i++)box(scene,ice,x*6,i*.45-1.5,-2.28,1.2,.29,.04)
 for(let j of [-1,1]){
  box(rig,dark,x*2.12,j*1.69,-.53,2.63,.29,.54)
  box(rig,silver,x*2.12,j*1.69,-.23,2.63,.036,.08)
 }
 box(rig,iron,x*2.21,-.16,-.86,.52,4.53,.59)
 box(rig,black,x*2.21,-2.23,-.5,1,.4,1.4)
 rod(rig,bronze,[x*3.23,-2.45,-.72],[x*3.23,2.5,-.72],.125)
 box(rig,black,x*2.21,1.98,-.22,1.91,.24,.4)
 box(rig,lamp,x*2.21,1.94,.005,1.44,.059,.065)
}
for(let y of [-1.15,1.15]){
 rod(rig,silver,[0,y*1.067,-.39],[4.26,y*1.067,-.39],.065)
 box(rig,iron,4.3,y,-.42,.22,.42,.36)
}
disc(rig,black,0,0,-1.17,1.9,.35)
for(const [a,d,z,m] of [[1.75,.18,-.88,iron],[1.59,.05,-.8,bronze],[1.43,.106,-.76,black],[1.27,.055,-.85,gold],[.91,.03,-.93,iron],[.72,.02,-.95,silver]])ring(rig,m,0,0,z,a,d)
for(let i=0;i<32;i++)pin(rig,1.76*cos(i*pi/16),1.76*sin(i*pi/16),-.7,.064)
const foil=group(rig,0,0,-.8)
box(foil,bronze,0,0,0,1.1,.79,.12)
box(foil,gold,0,0,.07,.95,.63,.03)
for(let i=0;i<32;i++)box(foil,dark,(i-15.5)*.027,0,.09,.013,.075+.42*C.envelope[i],.015)
plate(foil,0,-.43,.1,.93,.16,'E. M.   /   1912')
const door=group(rig)
disc(door,paint,0,0,-.36,1.16,.24,80)
for(const [a,d,z,m] of [[1.11,.055,-.22,silver],[.99,.068,-.215,iron],[.88,.012,-.21,gold],[.52,.045,-.21,bronze]])ring(door,m,0,0,z,a,d)
for(let i=0;i<16;i++){
 const p=group(door);p.rotation.z=i*pi/8
 pin(p,0,.99,-.144,.045)
 if(i%2===0)box(p,iron,0,.695,-.201,.095,.33,.1)
}
disc(door,dark,0,0,-.187,.49,.15)
plate(door,0,.71,-.125,1.02,.185,'SEA   DOOR')
plate(door,0,-.695,-.125,.82,.142,'M • 1912')
for(let y of [-.31,.31]){
 disc(door,bronze,0,y,-.105,.119,.23)
 pin(door,0,y,.014)
}
const handle=rod(door,red,[0,-.31,.014],[0,.31,.014],.072)
for(let i=-4;i<=4;i++)rod(door,i%2?gold:bronze,[0,i*.049,.014],[0,i*.049+.012,.014],.078)
const seal=group(rig)
for(const [a,z,d,m] of [[1.46,-.041,.113,black],[1.46,0,.124,bronze],[1.39,.074,.036,gold],[1.54,.064,.046,silver]])ring(seal,m,0,0,z,a,d)
for(let j=0;j<28;j++){
 const g=group(seal);g.rotation.z=j*pi/14
 box(g,iron,0,1.46,.124,.088,.26,.047)
 pin(g,0,1.46,.153,.036)
}
const springCurve=[]
for(let j=0;j<=96;j++)springCurve.push(V(j/96,.084*cos(j*pi/6),.084*sin(j*pi/6)))
const coil=new T.TubeGeometry(new T.CatmullRomCurve3(springCurve),112,.016,6,false)
const arms=C.seats.map(([x,y],i)=>{
 const p=group(rig,0,.82*y,0)
 p.scale.set(x,y,1)
 // Cantilever each bearing off the crossbeam, clear of the sliding leaf.
 box(p,iron,2.21,.865,-.018,.33,.22,.68)
 box(p,iron,2.21,.442,.247,.28,.88,.16)
 box(p,bronze,2.21,.509,.338,.082,.617,.031)
 pin(p,2.21,.85,.354)
 disc(p,iron,2.21,0,.267,.35,.244)
 for(const [a,z,m] of [[.36,.33,bronze],[.32,.38,black],[.265,.39,silver]])ring(p,m,2.21,0,z,a,.035)
 for(let k=-8;k<=8;k++){
  const g=group(p,2.21,0,0);g.rotation.z=k*.098
  box(g,k%4?bronze:gold,.38,0,.399,k%4?.06:.11,.018,.034)
 }
 const lever=group(p,2.21,0,.58)
 box(lever,iron,.414,0,0,.82,.133,.114)
 box(lever,bronze,.42,0,.061,.56,.034,.013)
 box(lever,bronze,0,.16,0,.117,.32,.085)
 disc(lever,iron,0,0,0,.188,.25)
 ring(lever,gold,0,0,.123,.141,.017)
 pin(lever,0,0,.145,.092)
 disc(lever,silver,0,.31,-.047,.074,.21)
 pin(lever,0,.31,.06,.047)
 disc(lever,bronze,.85,0,0,.142,.19)
 const grip=disc(lever,red,.85,0,.23,.12,.32)
 for(let k=0;k<6;k++)ring(lever,k%5?bronze:gold,.85,0,.105+k*.059,.117,.01)
 disc(lever,gold,.85,0,.397,.094,.018)
 pin(lever,.85,0,.413,.043)
 const link=rod(p,silver,[0,0,0],[1,0,0],.049)
 const slide=group(p)
 disc(slide,bronze,0,0,.48,.111,.13)
 pin(slide,0,0,.56,.068)
 box(p,black,1.73,0,.335,.79,.16,.118)
 for(let k of [-1,1])rod(p,silver,[1.38,.096*k,.4],[2.03,.096*k,.4],.021)
 const spring=mesh(p,coil,gold)
 const shoe=group(p)
 box(shoe,iron,0,0,0,.23,.315,.125)
 disc(shoe,bronze,0,0,.072,.11,.142)
 pin(shoe,0,0,.155)
 const spindle=rod(p,silver,[0,0,0],[1,0,0],.038)
 // Dial spindle follows the local deflection of the seal.
 const gauge=group(p,1.89,.575,.24);gauge.scale.set(x,y,1)
 rod(p,iron,[1.89,.57,.22],[2.21,.57,.22],.083)
 disc(gauge,bronze,0,0,0,.244,.128)
 disc(gauge,mat(0xffedbc,.03),0,0,.066,.217,.018)
 ring(gauge,silver,0,0,.087,.223,.014)
 for(let k=-12;k<=12;k++){
  const g=group(gauge);g.rotation.z=-k*.168
  box(g,k>6?red:black,0,.168,.08,.013,k%3?.034:.065,.011)
 }
 const needle=group(gauge)
 box(needle,black,0,.065,.101,.023,.217,.018)
 pin(gauge,0,0,.12,.027)
 return {grip,p,update(m){
  const a=lever.rotation.z=-.75+.5*s.travel[i]
  const ax=2.21-.31*sin(a),ay=.31*cos(a),bx=ax-sqrt(.58**2-ay**2)
  slide.position.x=bx
  join(link,V(ax,ay,.48),V(bx,0,.48))
  const z=.19-.085*(m.z+x*m.a+y*m.b)
  shoe.position.set(1.21,0,z+.136)
  const toe=V(1.21,0,z+.209),end=V(bx,0,.48)
  join(spindle,toe,end)
  spring.position.copy(toe)
  spring.scale.x=toe.distanceTo(end)
  spring.quaternion.setFromUnitVectors(V(1,0,0),end.sub(toe).normalize())
  needle.rotation.z=-max(-2,min(2,(m.seal[i]-.53)*1.72))
 }}
})
const latch=group(rig,1.1,-.516,0)
box(latch,bronze,.18,0,.001,.48,.113,.105)
box(latch,red,0,0,-.077,.102,.113,.187)
box(rig,iron,1.42,-.516,.126,.38,.22,.18)
pin(rig,1.42,-.516,.221)
const mount=createMount(),leaks=createLeaks()
function knock(f=185,amp=.048){if(!muted)fx?.knock(f,amp)}
function camera(){
 const d=close?8:11
 cam.aspect=innerWidth/innerHeight
 cam.fov=2*Math.atan(max(5.12,8.12/cam.aspect)/16)*180/pi
 cam.position.set(d*sin(yaw),d*tilt,d*cos(yaw))
 cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function resize(){r.setPixelRatio(min(1.75,devicePixelRatio));r.setSize(innerWidth,innerHeight);camera()}
resize();window.onresize=resize
function projectPoint(v){v.project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}
function project(obj){return projectPoint(obj.getWorldPosition(V()))}
function pose(v,i){
 const [x,y]=C.seats[i],a=-.75+.5*v
 return projectPoint(V(x*(2.21+.85*cos(a)),y*(.82+.85*sin(a)),.81))
}
function travel(i,y){
 let l=0,h=3
 for(let j=0;j<16;j++){
  const v=(l+h)/2
  if((pose(v,i)[1]-y)*C.seats[i][1]>0)l=v
  else h=v
 }
 return (l+h)/2
}
canvas.onpointerdown=e=>{
 if(drag)return
 wake()
 const {clientX:x,clientY:y,pointerId:id}=e
 canvas.setPointerCapture(id)
 const d=drag={x,y,id,yaw,tilt}
 const distance=obj=>{const [u,v]=project(obj);return Math.hypot(x-u,y-v)}
 const reach=max(28,abs(pose(0,0)[1]-pose(3,0)[1])*.34)
 const closest=arms.map(({grip},i)=>({i,d:distance(grip)})).sort((a,b)=>a.d-b.d)[0]
 if(!s.media&&closest.d<reach&&closest.d<distance(handle)){
  d.i=closest.i;d.origin=pose(s.travel[d.i],d.i)[1]
 }else if(!s.media&&distance(handle)<reach*1.3){
  d.i=4;d.gate=s.gate
  d.start=project(handle)[0]
 }else d.pick=mount.pick(x,y)
}
canvas.onpointermove=e=>{
 const d=drag
 if(!d||d.id!==e.pointerId)return
 const x=e.clientX,y=e.clientY,dx=x-d.x,dy=y-d.y
 if(d.pick)return mount.move(d.pick,x,y)
 if(d.i!==undefined){
  const i=d.i,get=()=>i===4?s.gate:s.travel[i],old=get()
  if(i===4){
   let lo=0,hi=1
   for(let n=0;n<16;n++){
    const g=(lo+hi)/2
    if(projectPoint(V(g*2.89,0,.014))[0]<d.start+dx)lo=g
    else hi=g
   }
   C.move(s,i,lo)
  }else C.move(s,i,travel(i,d.origin+dy))
  if(Math.floor(old*8)!==Math.floor(get()*8))knock(242+42*get(),.021)
  if(i===4&&s.gate<=.035&&dx>8&&!d.hit){knock(124,.08);d.hit=true}
 }else{
  yaw=max(-.48,min(.48,d.yaw-dx*2/innerWidth))
  tilt=max(-.25,min(.34,d.tilt+dy/innerHeight))
  camera()
 }
}
function release(e){
 if(!drag||e&&e.pointerId!==drag.id)return
 if(drag.pick)mount.release()
 drag=null;save()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
window.onpagehide=()=>{release();save()}
document.onvisibilitychange=()=>{if(document.hidden){release();save();audio?.suspend()}}
document.querySelector('#lens').onclick=()=>{close=!close;tilt=.04;yaw=0;camera()}
document.querySelector('#sound').onclick=e=>{
 muted=!muted;e.currentTarget.textContent=muted?'◖×':'◖))'
 if(muted)audio?.suspend();else wake()
}
let last=performance.now(),unlatched=false
function frame(now){
 const dt=min(.15,max(0,(now-last)/1000));last=now
 C.tick(s,dt)
 if(s.pending&&(film+=dt)>.54){s.pending=false;save()}
 const m=C.solve(s)
 seal.position.z=.19-.085*m.z
 seal.rotation.set(-.085*m.b/.82,.085*m.a/1.21,0)
 for(const arm of arms)arm.update(m)
 door.position.x=2.89*s.gate
 const free=m.stable&&s.water<=.065&&!s.catch
 if(free!==unlatched){unlatched=free;knock(free?385:145,.072)}
 latch.position.z+=((free?.315:0)-latch.position.z)*(1-Math.exp(-dt*17))
 leaks(m,dt);mount.update(dt)
 fx?.airflow(780+1350*m.leak,m.leak*.085)
 if(s.media&&!out.value){
  const again=document.querySelector('#again')
  again.hidden=false
  again.onclick=()=>{s=C.fresh();save();location.reload()}
  out.value='E. M.   ·   Sounding House, 1912'
 }
 r.render(scene,cam);requestAnimationFrame(frame)
}
frame(last)
