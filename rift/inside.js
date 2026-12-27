'use strict'
let opening=s.arrival?1:0
const pad=$('shPad'),stick=pad.querySelector('b'),back=$('shExit'),arrow=$('shArrow'),menu=$('menu'),pages=$('shPages'),volume=$('shVolume')
let cut=null,inspect=null,hands=new Map(),keys={},W,H,portrait,paused=false,guide=0,bob=0,steps=0,last=performance.now(),avoid=false
let soundCtx,bus,air,muted=false

const host=null,say=$('shNote')
const dialogue=[
 'There were forty-three thousand people here.',
 'There are forty-three thousand people here. I’m sorry. I keep getting that wrong.',
 'When the last train came through, we left the lights on. Nobody could bear to turn them off.',
 'I remember your daughter. She asked me if it would still be raining when she got home.',
 'Would you mind standing very still? I thought I heard someone breathing.'
]
let captionEnd=0,sourcePoint=null
let speech,analyser,pan,token=0
const bins=new Uint8Array(32)
function voiceEnergy(){
 if(!analyser||!speech)return 0
 analyser.getByteFrequencyData(bins)
 return bins.slice(0,8).reduce((a,b)=>a+b,0)/1350
}
function silence(){
 token++
 if(speech){speech.stop();speech.disconnect();speech=null}
}
async function speak(i){
 captionEnd=clock+[3,5,5.5,5.2,5][i];silence();say.textContent=dialogue[i]
 if(muted)return
 wake()
 if(!soundCtx)return
 const n=token
 try{
  const response=await fetch('city'+i+'.mp3')
  const decoded=await soundCtx.decodeAudioData(await response.arrayBuffer())
  if(n!==token)return
  if(!analyser){analyser=soundCtx.createAnalyser();analyser.fftSize=64;pan=soundCtx.createStereoPanner();analyser.connect(pan);pan.connect(bus)}
  pan.pan.value=clamp(((sourcePoint?.x||0)-s.x)*cos(s.yaw)/40-((sourcePoint?.z||0)-s.z)*sin(s.yaw)/40,-.75,.75)
  speech=soundCtx.createBufferSource();speech.buffer=decoded
  speech.connect(analyser);speech.onended=()=>{if(n===token)speech=null};speech.start()
 }catch{if(n===token)say.textContent=dialogue[i]}
}
try{volume.value=localStorage.getItem('meridian.II.volume.1')??'65';muted=host?!host.sound:localStorage.getItem(parentSlot+'.mute')==='1'}catch{}
function level(){
 volume.style.setProperty('--fill',volume.value+'%')
 $('shMute').textContent=muted?'◖×':'◖))'
 if(bus)bus.gain.setTargetAtTime(muted||paused?0:(volume.valueAsNumber/100)**2,soundCtx.currentTime,.02)
}
function wake(){
 if(!window.AudioContext)return
 if(!soundCtx){
 const ctx=soundCtx=host?.audio||new AudioContext()
 bus=ctx.createGain();bus.connect(ctx.destination);level()
 const src=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()-.5
 src.buffer=b;src.loop=true;air=ctx.createBiquadFilter();air.type='lowpass';air.frequency.value=240
 const g=ctx.createGain();g.gain.value=.26
 src.connect(air).connect(g).connect(bus);src.start()
 }
 if(soundCtx.state!=='running')soundCtx.resume().catch(()=>{})
}
function pulse(hz,d=.16,amp=.05,end=.53){
 if(muted||!bus)return
 const c=soundCtx,t=c.currentTime,o=c.createOscillator(),g=c.createGain()
 o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*end,t+d)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(bus);o.start();o.stop(t+d+.02)
}
volume.oninput=()=>{wake();level();try{localStorage.setItem('meridian.II.volume.1',volume.value)}catch{}}
$('shMute').onclick=()=>{muted=!muted;wake();level();try{localStorage.setItem(parentSlot+'.mute',muted?'1':'0')}catch{}}
level()
function screenPoint(a){
 const v=a.clone().project(cam)
 return [(1+v.x)*W/2,(1-v.y)*H/2,v.z]
}
function local(e){return portrait?[e.clientY,H-e.clientX]:[e.clientX,e.clientY]}
function clearHands(){
 hands.clear();stick.style.transform='';keys={};avoid=false
}
function resize(){
 clearHands()
 portrait=innerWidth<innerHeight;W=max(innerWidth,innerHeight);H=min(innerWidth,innerHeight)
 renderer.setPixelRatio(min(devicePixelRatio,1.6,1430/W));renderer.setSize(W,H,false)
 cam.aspect=W/H;view()
}

function ground(){return 0}
function view(){
 if(opening<1)entering(opening)
 else if(cut)film(cut)
 else if(inspect){
  const f=inspect
  cam.fov=max(f.angle,f.angle*1.65/cam.aspect)
  cam.position.copy(f.point(...f.camera));cam.lookAt(f.point(...f.aim))
 }else{
 cam.fov=max(61,2*180/PI*Math.atan(1.045/cam.aspect))
 cam.position.set(s.x,1.68+ground(s.x,s.z)+.019*sin(bob),s.z)
 cam.rotation.set(s.pitch,s.yaw,0,'YXZ')
 }
 taskLight.position.copy(inspect?inspect.point(-1.69,2.01,2.36):cam.position);cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(cam.position)
}

function focusStation(f){
 clearHands();inspect=f;guide=0;arrow.hidden=true;pad.hidden=!!f
 back.textContent=f?'←':'II';back.setAttribute('aria-label',f?'Leave focus':'Pause')
 $('shGuide').hidden=!!f;view()
 if(!cut&&f===archive)narrate(2,archive)
 if(!cut&&!s.complete&&f===well&&s.cast&&s.archive)narrate(3,well)
}
function narrate(i,f){
 if(s.seen.includes(i)||captionEnd>clock)return
 s.seen.push(i);sourcePoint=f?.p.position;speak(i);save()
}
function setPause(v){
 paused=v;clearHands();level()
 if(v){save();$('saveInfo').textContent=volatile?'SESSION ONLY':s.complete?'STAGE TWO COMPLETE   /   POD RECOVERED':'STAGE TWO   /   LOCAL SAVE'}
}
$('titleBack').onclick=()=>{save();location.assign(location.search==='?story'?'./?story#bank':'./#bank')}
back.onclick=()=>{if(inspect)focusStation(null);else{menu.hidden=false;setPause(true)}}
$('resume').onclick=()=>{menu.hidden=true;setPause(false);$('reset').textContent='RESTART STAGE';wake()}
$('reset').onclick=()=>{
 if($('reset').textContent!=='CONFIRM RESTART'){$('reset').textContent='CONFIRM RESTART';return}
 s=fresh();save();location.reload()
}
$('shBook').onclick=()=>{
 setPause(true);pages.hidden=false

 pages.querySelector('div').innerHTML='<p>There’s a school coat caught in the branches above me. Both sleeves are full of ash.</p>'+(s.archive?'<p>She used to draw houses on the steamed glass of the train.</p>':'')+(s.complete?'<p>I heard the seat leather creak before the hull came back.</p>':'')
}
$('shClose').onclick=()=>{pages.hidden=true;setPause(false)}
$('shGuide').onclick=()=>{guide=clock+3.2}
function direction(){
 arrow.hidden=clock>=guide||!!inspect||paused||s.complete||!!cut||opening<1
 if(arrow.hidden)return
 const candidates=[!s.cast&&foundry,!s.gravity&&orchard,!s.impulse&&transit,!s.archive&&archive].filter(Boolean)
 const distance=f=>f.p.position.distanceTo(cam.position)
 const pos=(candidates.sort((a,b)=>distance(a)-distance(b))[0]||well).p.position
 const [a,b,z]=screenPoint(pos),x=z>1?(a<W/2?W:0):a,y=z>1?H*.53:b
 arrow.style.left=clamp(x,32,W-32)-17+'px';arrow.style.top=clamp(y-42,84,H-58)+'px'
 arrow.style.transform='rotate('+(x>W-32?-90:x<32?90:0)+'deg)'
}
function travel(dt){
 if(opening<1||inspect||cut)return
 let a=Number(!!keys.KeyD)-Number(!!keys.KeyA),b=Number(!!keys.KeyS)-Number(!!keys.KeyW)
 for(const h of hands.values())if(h.pad){a=h.a;b=h.b}
 const speed=dt*5.25/max(1,hypot(a,b)),dx=speed*(a*cos(s.yaw)+b*sin(s.yaw)),dz=speed*(b*cos(s.yaw)-a*sin(s.yaw))
 const x=s.x,z=s.z
 if(legal(s.x+dx,s.z))s.x+=dx
 if(legal(s.x,s.z+dz))s.z+=dz
 const dist=hypot(s.x-x,s.z-z)
 steps+=dist;bob+=dist*4.7
 if(steps>1.52){steps=0;pulse(98+Math.random()*13,.136,.056);save()}
}
function anchor(c){return c.anchor?c.anchor():c.o.getWorldPosition(V())}
function pick(x,y){
 let best=Infinity,part
 for(const c of inspect.parts){
 if(!c.enabled())continue
 const [a,b]=screenPoint(anchor(c))
 const r=hypot(x-a,y-b)
 if(r<max(25,H*(c.radius||.07))&&r<best){part=c;best=r}
 }
 return part
}
function stroke(c){
 const pos=anchor(c),[x,y]=screenPoint(pos),v=V(...c.move).applyQuaternion(inspect.p.quaternion)
 const [a,b]=screenPoint(pos.add(v));return [a-x,b-y]
}

function choose(x,y){
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*x/W-1,1-2*y/H),cam)
 let best=Infinity,chosen
 for(const f of stations){
  if(f===well&&unfold<1)continue
  const d=f.p.position.distanceTo(cam.position)
  if(d>7.2)continue
  const [a,b,z]=screenPoint(f.p.position)
  if(z>1)continue
  const hit=ray.intersectObject(f.p,true).some(h=>h.object.visible&&h.object.parent.visible)
  const dist=hypot(x-a,y-b)
  if((dist<max(31,H*.117)||hit)&&dist<best){best=dist;chosen=f}
 }
 if(chosen)focusStation(chosen)
}
function down(e){
 if(opening<1){wake();return}
 if(paused||cut)return
 wake()
 const [x,y]=local(e),h={x,y,a:0,b:0,pad:e.currentTarget===pad,yaw:s.yaw,pitch:s.pitch}
 e.currentTarget.setPointerCapture(e.pointerId)
 hands.set(e.pointerId,h)
 if(hands.size>1&&(inspect||![...hands.values()].some(h=>h.pad))){avoid=true;return}
 if(h.pad){
 const rect=pad.getBoundingClientRect()
 ;[h.x,h.y]=local({clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2})
 move(e)
 }else if(inspect&&!inspect.closed){
 h.part=pick(x,y)
 if(h.part){h.from=h.part.read();h.axis=stroke(h.part);pulse(308,.09,.031)}
 }
}
function move(e){
 const h=hands.get(e.pointerId)
 if(!h||avoid)return
 const [x,y]=local(e),dx=x-h.x,dy=y-h.y
 if(h.pad){
 const r=pad.offsetWidth*.33,scale=max(r,hypot(dx,dy))
 h.a=dx/scale;h.b=dy/scale
 stick.style.transform='translate('+h.a*r+'px,'+h.b*r+'px)'
 return
 }
 if(hypot(dx,dy)<4&&!h.drag)return
 h.drag=true
 if(!inspect){
 s.yaw=h.yaw-dx*3.6/W;s.pitch=clamp(h.pitch-dy*2.28/H,-1.21,1.21)
 }else if(h.part&&h.part.enabled()){
 const c=h.part,[u,v]=h.axis
 if(c.gesture){c.gesture(h,x,y);return}
 if(c.roll){
 if(!h.rolled&&max(abs(dx),abs(dy))>max(11,hypot(u,v)*.46)){
 h.rolled=true;const moved=c.roll(...(abs(dx)>abs(dy)?[Math.sign(dx),0]:[0,-Math.sign(dy)]))
 pulse(moved?236:78,.24,.07)
 }return
 }
 let n=clamp(h.from+(u*dx+v*dy)/(u*u+v*v))
 if(c.path){
 let score=Infinity
 for(let j=0;j<=100;j++){
 const [u,v]=screenPoint(c.path(j/100)),dist=hypot(x-u,y-v)
 if(dist<score){score=dist;n=j/100}
 }
 }
 if(n>.956)n=1
 if(n<.044)n=0
 const prev=c.read()
 c.write(n)
 const next=c.read()
 if(next!==prev){
 if(next===1||next===0)pulse(194,.264,.098)
 else if(Math.floor(prev*13)!==Math.floor(next*13))pulse(102+next*58,.095,.04,1.2)

 }else if(!h.hit&&abs(next-n)>.03){pulse(92,.29,.09);h.hit=true}
 }
}
function up(e){
 const h=hands.get(e.pointerId);if(!h)return
 hands.delete(e.pointerId)
 if(h.pad)stick.style.transform=''
 if(!avoid&&!h.pad&&!h.drag&&!inspect&&e.type==='pointerup')choose(h.x,h.y)
 if(!hands.size)avoid=false
 save()
}
for(const element of [canvas,pad]){
 element.onpointerdown=down;element.onpointermove=move
 element.onpointerup=element.onpointercancel=element.onlostpointercapture=up
}
onkeydown=e=>{keys[e.code]=true;if(e.code==='Escape'&&!paused&&!cut)back.click()}
onkeyup=e=>delete keys[e.code]
onblur=()=>{clearHands();save()}
onpagehide=()=>{clearHands();save()}
document.onvisibilitychange=()=>{
 if(document.hidden){
  clearHands();save()
  if(soundCtx?.state==='running')soundCtx.suspend().catch(()=>{})
 }else if(soundCtx?.state==='suspended')soundCtx.resume().catch(()=>{})
}
onresize=resize

$('skip').onclick=()=>{
 if(opening<1){wake();opening=1;s.arrival=true;save()}
 else if(cut)cut.t=1
}
buildCity()
if(typeof buildMatter==='function')buildMatter(foundry,orchard)
if(typeof buildPast==='function')buildPast(archive,transit)
if(typeof buildCradle==='function')buildCradle()
resize();focusStation(null)
if(s.seam===80&&!s.complete)finalFilm()
function frame(now){
 const dt=clamp((now-last)/1000,0,.1);last=now
 if(!paused){
  clock+=dt
  if(opening<1){
   opening=clamp(opening+dt/7)
   if(opening===1){s.arrival=true;save()}
  }
  if(cut){
   cut.t=clamp(cut.t+dt/cut.duration)
   if(cut.t===1)endFilm()
  }
  gate.visible=opening<1
  const filming=opening<1||!!cut
  $('skip').hidden=!filming
  for(const id of ['shExit','shBook','shGuide','shMute','shLevel'])$(id).style.visibility=filming?'hidden':''
  pad.hidden=filming||!!inspect
  travel(dt);view();direction()
  for(const f of stations)for(const fn of f.tick)fn()
  for(const fn of updates)fn(dt)
  fall(dt)
  if(clock>=captionEnd)say.textContent=''
  if(!filming&&bus&&!inspect){
   if(!s.seen.includes(0))narrate(0,foundry)
   else if((clock+22)%36<11&&clock>captionEnd+1&&!s.seen.includes(1))narrate(1,orchard)
  }
  if(air)air.frequency.setTargetAtTime(220+75*sin(clock*.27)+(cut?800*sin(PI*cut.t):0)+(s.gravity?90:0),soundCtx.currentTime,.08)
  if(Math.floor(clock*4)!==Math.floor((clock-dt)*4))renderer.shadowMap.needsUpdate=true
  renderer.render(scene,cam)
 }
 requestAnimationFrame(frame)
}
frame(last)
// Touch browsers can suppress the compatibility click after a captured drag.
for(const button of document.querySelectorAll('button')){
 const action=button.onclick
 if(!action)continue
 button.onclick=e=>{if(!e.pointerType||e.pointerType!=='touch')action(e)}
 button.onpointerup=e=>{
 if(e.pointerType==='touch'&&button.contains(document.elementFromPoint(e.clientX,e.clientY))){
 e.preventDefault();action(e)
 }
 }
}
