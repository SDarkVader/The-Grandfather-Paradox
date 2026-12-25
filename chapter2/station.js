'use strict'
;(()=>{
const T=THREE, canvas=document.querySelector('canvas'),main=canvas.parentNode,msg=document.querySelector('output')
const journey=window.journey||{sourceSlot:'study',sourceCycle:0,routeId:'SH',routeVersion:1}
let store,angle,recording,complete,age=99,reveal=99,focus=false,zoom=0,clock=0,quiet=false,audio
const leave=()=>{if(parent!==window)parent.postMessage('meridian:close',location.origin==='null'?'*':location.origin)}
document.querySelector('#back').onclick=()=>{if(focus){focus=false;release()}else leave()}
function save(patch){
 try{store.write(patch);return true}
 catch{msg.textContent='Save interrupted. Check storage or reopen the journey.';return false}
}
try{
 store=checkpoint(localStorage,'meridian.II.SH.'+journey.sourceSlot,journey)
 if(!store.state.revision)store.write({})
 ;({shoe:angle,recording,complete}=store.state)
 if(store.state.pendingReveal)reveal=0
}catch{msg.textContent='Journey unavailable. Your original crossing is safe.';return}
const sound=document.querySelector('#sound')
sound.onclick=()=>{quiet=!quiet;sound.textContent=quiet?'◖×':'◖))';if(quiet)audio?.suspend();else audio?.resume()}
function strike(){
 if(age<1.5||complete)return
 const won=matches(angle)
 if(!save({shoe:angle,recording:angle,complete:won,pendingReveal:won}))return
 recording=angle;complete=won;age=0
 if(won)reveal=-1.5
 if(quiet||!window.AudioContext)return
 audio??=new AudioContext();audio.resume()
 const t=audio.currentTime
 weights(angle).forEach((a,i)=>{
  const o=audio.createOscillator(),g=audio.createGain()
  o.frequency.value=142+modes[i].w*7.2
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.023*Math.abs(a)+.001,t+.012)
  g.gain.exponentialRampToValueAtTime(.00001,t+1.5)
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+1.6)
 })
}
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,2,.1,60)
scene.background=new T.Color(0x06141a);scene.fog=new T.FogExp2(0x071c22,.064)
const {sin,cos,PI,abs,min,max}=Math, tau=2*PI
function light(x,y,z,color,power){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
}
light(-4,5,3,0xe0ffff,2);light(4,1,-3,0x61ffff,2);light(3,-1,4,0xffb477,.66)
scene.add(new T.HemisphereLight(0xc1e9ef,0x50433a,.8))
function material(color,shine=.34){return new T.MeshStandardMaterial({color,metalness:shine,roughness:.33})}
const brass=material(0xb98a4a),gold=material(0xf6ce84),iron=material(0x18383f),black=material(0x07151b),ivory=material(0xe7e0cb,.12),copper=material(0xaf4924),steel=material(0x81999b)
const glow=c=>new T.MeshBasicMaterial({color:c}),cyan=glow(0xa2f3e8),amber=glow(0xffa351)
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,64).rotateX(PI/2)
function mesh(geo,mat,x,y,z,p=scene){
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o
}
function box(x,y,z,w,h,d,m,p){let o=mesh(cube,m,x,y,z,p);o.scale.set(w,h,d);return o}
function disk(x,y,z,r,d,m,p){let o=mesh(cyl,m,x,y,z,p);o.scale.set(r,r,d);return o}
function rim(x,y,z,r,d,m,p){return mesh(new T.TorusGeometry(r,d,10,96),m,x,y,z,p)}
function group(x,y,z,p=scene){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function paper(w,h,x,y,z){
 const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*h/w)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z)
 return {o,ctx:c.getContext('2d'),tex,w:c.width,h:c.height}
}
function plate(x,y,z,w,h,text){
 const a=paper(w,h,x,y,z),c=a.ctx
 c.fillStyle='#10282b';c.fillRect(0,0,a.w,a.h)
 c.textAlign='center';c.fillStyle='#f0d7a3';c.font='bold '+a.h*.55+'px Georgia'
 c.fillText(text,320,a.h*.69,595);a.tex.needsUpdate=true
}
// The gallery. Deep window mullions, sea glass and ceramic pipe collars.
const sea=paper(30,12,0,1,-8),s=sea.ctx
let gradient=s.createLinearGradient(0,0,0,sea.h)
;['#06121c','#486876','#79b5b5','#145767','#021421'].forEach((c,i)=>gradient.addColorStop(i/4,c))
s.fillStyle=gradient;s.fillRect(0,0,640,sea.h)
for(let i=0;i<1200;i++){
 s.fillStyle=i%2?'#bceeee33':'#00152033'
 s.fillRect(320+330*sin(77*i),sea.h*.51+72*abs(sin(i*3.2)),12*sin(i),1)
}
for(let i=-6;i<=6;i++){
 box(i*2,0,-5,.19,12,.6,iron)
 box(i*2+.12,0,-4.85,.024,12,.2,brass)
 box(i*2,-2.51,-1,1.98,.14,12,iron)
}
for(const y of [-2,-1.85,2.38,2.6])box(0,y,-4.65,28,.11,.3,steel)
for(const k of [-1,1]){
 const x=k*4.5
 box(x,0,-2,.72,10,1.2,black)
 for(let j=0;j<3;j++){
  const u=x+k*(j*.35-.32)
  disk(u,0,-1.3,.1,10,j===1?brass:iron).rotation.x=PI/2
  for(const y of [-2,-1.8,1.8,2])disk(u,y,-1.3,.147,.1,ivory).rotation.x=PI/2
 }
 box(x-k*.54,0,-1.6,.06,3.6,.1,cyan)
}
for(const y of [-1.68,-1.45,1.46]){
 box(0,y,-.52,6.7,.15,.4,iron)
 box(0,y+.075,-.32,6.68,.024,.06,brass)
}
for(const x of [-2.31,2.51]){
 box(x,-.9,-.64,.3,3.3,.49,black)
 box(x,-2.31,-.64,.78,.26,.93,steel)
 for(let i=0;i<6;i++)box(x,-1.85-.055*i,-.64,.42,.035,.6,brass)
}
const X=-.65
disk(X,0,-.32,1.77,.48,iron)
for(const [r,d,z,m] of [[1.78,.05,-.08,steel],[1.69,.033,0,brass],[1.33,.083,.07,black],[1.28,.036,.16,gold],[1.23,.021,.158,steel]])
 rim(X,0,z,r,d,m)
for(let i=0;i<96;i++){
 const t=i*tau/96
 box(X+1.61*cos(t),1.61*sin(t),.004,i%4?.055:.12,.016,.018,i%4?steel:gold).rotation.z=t
 if(!(i%6)){
  const x=X+1.44*cos(t),y=1.44*sin(t)
  disk(x,y,.06,.079,.14,black);disk(x,y,.15,.055,.09,brass)
  box(x,y,.197,.08,.012,.01,black).rotation.z=t
 }
}
// Six sampled drum modes. Dust follows those exact vertices.
const skin=new T.RingGeometry(.001,1.22,96,34),pos=skin.attributes.position
const shapes=modes.map(({order,band},i)=>Float32Array.from({length:pos.count},(_,j)=>{
 const x=pos.getX(j),y=pos.getY(j),r=Math.hypot(x,y)/1.22
 return sin(PI*band*(1-r))*cos(order*Math.atan2(y,x)+i*.45)
}))
const membrane=material(0x407477,.19);membrane.vertexColors=true
const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);skin.setAttribute('color',colors)
mesh(skin,membrane,X,0,.12)
const dust=new T.BufferGeometry();dust.setAttribute('position',pos)
dust.setIndex(Array.from({length:520},(_,i)=>(i*1037)%pos.count))
const grains=new T.Points(dust,new T.PointsMaterial({size:.015,color:0xffdda0}))
grains.position.set(X,0,.128);scene.add(grains)
function vibrate(t){
 const q=weights(recording??angle).map((a,i)=>a*sin(modes[i].w*t)*Math.exp(-1.35*t))
 for(let j=0;j<pos.count;j++){
  let v=0
  for(let i=0;i<6;i++)v+=q[i]*shapes[i][j]
  pos.setZ(j,.075*v)
  colors.setXYZ(j,1+v*.4,1+v*.6,1+v*.52)
 }
 colors.needsUpdate=pos.needsUpdate=true;skin.computeVertexNormals()
}
const shoe=group(X,0,.23),clamp=group(0,0,0,shoe)
box(1.35,0,.02,.58,.24,.08,brass,shoe)
box(1.24,0,.1,.43,.16,.08,ivory,clamp)
disk(1.51,0,.13,.18,.16,black,shoe)
disk(1.51,0,.24,.145,.1,copper,shoe)
rim(1.51,0,.295,.117,.013,gold,shoe)
for(let i=-1;i<=1;i++)box(1.51+i*.045,0,.3,.016,.12,.02,amber,shoe)
const ram=group(-2.73,0,.42)
box(.36,0,0,.99,.095,.11,steel,ram)
disk(.86,0,0,.137,.15,ivory,ram)
disk(-.23,0,0,.38,.18,iron,ram);rim(-.23,0,.12,.31,.04,brass,ram)
disk(-.23,0,.14,.249,.12,copper,ram);disk(-.23,0,.21,.129,.04,amber,ram)
plate(-2.95,-.57,.28,.86,.22,'IMPULSE')
const chart=paper(1.94,1.56,2.36,.16,.22)
box(2.36,0,-.12,2.34,2.91,.54,iron)
for(const k of [-1,1]){
 box(2.36+k*1.1,0,.17,.056,2.9,.08,brass)
 disk(2.36,.16+k*.86,.24,.094,2.15,steel).rotation.y=PI/2
 for(const y of [-1.3,1.3])disk(2.36+k*.99,y,.19,.04,.08,gold)
}
plate(2.36,1.22,.19,1.79,.255,'S O U N D I N G   •   0 3')
const pen=group(1.41,0,.3)
box(0,-.02,0,.03,1.62,.03,brass,pen);disk(0,-.86,0,.093,.1,copper,pen)
const drawer=group(2.36,-1.16,.28)
box(0,0,0,1.72,.32,.25,black,drawer);box(0,0,.15,1.58,.24,.08,brass,drawer)
for(let i=0;i<20;i++)box((i-9.5)*.064,0,.201,.026,.05+.112*abs(trace(.52,i*.064)),.04,black,drawer)
function drawTrace(){
 const {ctx:c,tex,w,h}=chart
 c.fillStyle='#e4d7b4';c.fillRect(0,0,w,h)
 c.fillStyle='#96795b44'
 for(let i=0;i<w;i+=24){c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}
 for(let i=0;i<2;i++){
  const y=(i+.55)*h/2
  c.fillStyle=i?'#9b3b21':'#16464c';c.font='bold 32px Georgia'
  c.fillText(i?'LIVE':'03 : 17',23,y-81)
  c.fillRect(0,y,w,1)
  if(i&&recording===null)continue
  c.beginPath();c.strokeStyle=c.fillStyle;c.lineWidth=5
  for(let j=0;j<=180&&(!i||j<=age*120);j++)
   c.lineTo(j*w/180,y-43*trace(i?recording:.52,j/120))
  c.stroke()
 }
 tex.needsUpdate=true
}
drawTrace();vibrate(99)
let W,H,drag=null,blocked=false,last=0,acc=0
const fingers=new Set()
function release(){
 if(drag?.part==='shoe'&&!save({shoe:angle}))angle=store.state.shoe
 drag=null
}
function resize(){
 release()
 W=main.clientWidth;H=main.clientHeight
 renderer.setPixelRatio(min(devicePixelRatio,1.6));renderer.setSize(W,H,false)
 cam.aspect=W/H;cam.updateProjectionMatrix()
}
resize();new ResizeObserver(resize).observe(main)
function local(e){
 const r=canvas.getBoundingClientRect()
 return innerHeight>innerWidth?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]
}
function screen(x,y,z){
 const v=new T.Vector3(x,y,z).project(cam)
 return [(1+v.x)*W/2,(1-v.y)*H/2]
}
const grip=()=>screen(X+1.51*cos(angle),1.51*sin(angle),.53)
const hit=([x,y],[a,b],r)=>Math.hypot(x-a,y-b)<=r
function theta([x,y]){
 const [u,v]=screen(X,0,.53)
 return Math.atan2(v-y,x-u)
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 fingers.add(e.pointerId)
 if(fingers.size>1){blocked=true;release();return}
 if(blocked||age<1.5||complete)return
 const p=local(e)
 let part
 if(!focus&&zoom===0){
  if(hit(p,screen(X,0,0),H*.32)||hit(p,grip(),27)||hit(p,screen(-2.96,0,.63),27))part='select'
 }else if(zoom===1){
  if(hit(p,grip(),max(25,H*.052)))part='shoe'
  else if(hit(p,screen(-2.96,0,.63),max(26,H*.083)))part='ram'
 }
 if(part)drag={part,p,offset:angle-theta(p)}
}
canvas.onpointermove=e=>{
 if(!drag||blocked||!fingers.has(e.pointerId))return
 const p=local(e)
 if(drag.part==='shoe'){
  const a=theta(p)+drag.offset
  if(abs(a-angle)<PI)angle=max(-1.35,min(1.35,a))
 }else if(!hit(p,drag.p,13))drag=null
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(!fingers.delete(e.pointerId))return
 if(e.type==='pointerup'&&!blocked&&drag&&hit(local(e),drag.p,13)){
  if(drag.part==='select')focus=true
  else if(drag.part==='ram')strike()
 }
 release()
 if(!fingers.size)blocked=false
}
document.addEventListener('visibilitychange',()=>{
 release();fingers.clear();blocked=false;last=0
 if(document.hidden)audio?.suspend()
 else if(!quiet)audio?.resume()
})
document.onwheel=e=>e.preventDefault()
const skip=document.querySelector('#skip')
skip.onclick=()=>{
 if(!complete||openFinished())return
 age=5;reveal=1.25;vibrate(99);drawTrace()
}
function openFinished(){return reveal>=1.25}
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden)return
 acc+=last?min(.0666667,(now-last)/1000):0;last=now
 const before=age
 while(acc>=1/60){
  acc-=1/60;clock+=1/60;age+=1/60;reveal+=1/60
  zoom=max(0,min(1,zoom+(focus?1:-1)/30))
 }
 const f=zoom*zoom*(3-2*zoom)
 const z=.59+max(2.02,3.83/cam.aspect)/Math.tan(cam.fov*PI/360)
 cam.position.set(-1.55*(1-f),.48*(1-f),z+3.1*(1-f))
 cam.lookAt(0,0,0);cam.updateMatrixWorld()
 sea.o.position.y=1+.14*sin(clock*.67)
 shoe.rotation.z=angle
 clamp.position.z=.22*min(1,max(0,(abs(angle)-1.04)*5))
 clamp.position.x=clamp.position.z*.91
 clamp.children[0].material=clamp.position.z>.15?amber:ivory
 ram.position.x=-2.73+.32*max(0,1-age*6)
 if(before<4||age<4)vibrate(age>4?99:age)
 if(before<1.51||age<1.51)drawTrace()
 pen.position.x=1.41+1.9*min(1,age/1.5)
 const open=complete?max(0,min(1,reveal/1.25)):0
 drawer.position.z=.28+.51*open;drawer.position.y=-1.16-.21*open
 skip.hidden=!complete||openFinished()
 const link=document.querySelector("#archiveLink");if(link)link.hidden=parent!==window||!!drag||!openFinished()||age<1.5
 if(open===1&&store.state.pendingReveal&&reveal<2){
  if(!save({pendingReveal:false}))reveal=3
 }
 if(!msg.textContent.startsWith('Save'))msg.textContent=complete&&open===1?'The second strike came from inside the archive.':!focus&&clock<6?'The train made it across. Then she called again.':''
 renderer.render(scene,cam)
}
requestAnimationFrame(frame)
})()
