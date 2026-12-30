'use strict'
let opening=(!restored&&(host||location.hash==="#arrival"))?0:1
const pad=$('shPad'),stick=pad.querySelector('b'),back=$('shExit'),arrow=$('shArrow'),menu=$('menu'),pages=$('shPages'),volume=$('shVolume')
let cut=null,inspect=null,pinch=null,hands=new Map(),keys={},W,H,portrait,paused=false,guide=0,bob=0,steps=0,last=performance.now(),avoid=false,frameEMA=.016,pixelScale=1
let soundCtx,bus,air,airGain,muted=false
const link=$('link'),say=$('spoken'),ask=$('ask'),form=$('passage')
const dialogue=[
 "Oh, thank God. I thought I’d gone deaf. I can hear you, but half of me is still over there.",
 "I’m sorry. I’ve lost the end of your question. Would you ask me again when you get across?",
 "There you are. Go on. Ask me again.",
 "I remember now. The words are… The ash remembers rain."
]
let speech,analyser,token=0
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
 silence();say.textContent=dialogue[i]
 if(muted)return
 wake()
 if(!soundCtx)return
 const n=token
 try{
  const response=await fetch('echo'+i+'.mp3')
  const decoded=await soundCtx.decodeAudioData(await response.arrayBuffer())
  if(n!==token)return
  if(!analyser){analyser=soundCtx.createAnalyser();analyser.fftSize=64;analyser.connect(bus)}
  speech=soundCtx.createBufferSource();speech.buffer=decoded
  speech.connect(analyser);speech.onended=()=>{if(n===token)speech=null};speech.start()
 }catch{if(n===token)say.textContent=dialogue[i]}
}
function requestAnswer(){
 focusStation(terminal);link.hidden=false;form.hidden=!s.answered||s.passed
 ask.textContent=s.passed?'Return to the crossing':s.answered?'Repeat the words':s.asked?'Ask again':'What are the words?'
 if(s.passed){say.textContent='Passage granted.';return}
 if(s.asked&&!s.done){say.textContent='…';return}
 if(s.answered){say.textContent='…';return}
 if(s.ron.part>=1&&!s.done){say.textContent='The deck is quieter now. Whatever you settled, it is still settling.';return}
 if(!s.done&&(s.bearing>=1||s.clasp>=1)){say.textContent='You are carrying pieces of it now. Carrying is not the same as placing.';return}
 if(s.done){if(s.asked)speak(2);else say.textContent="…";return}
 speak(0)
}
function askAgain(){requestAnswer()}
ask.onclick=()=>{
 if(s.passed){focusStation(null);return}
 if(!s.done){
  s.asked=true;speak(1);ask.textContent='Ask again'
 }else{
  s.asked=true;s.answered=true;speak(3);ask.textContent='Repeat the words';form.hidden=false
 }
 save()
}
const plain=t=>t.toLowerCase().replace(/[^a-z ]/g,'').trim().replace(/ +/g,' ')
$('enterPhrase').onclick=()=>form.requestSubmit()
form.onsubmit=e=>{
 e.preventDefault()
 if(connected)return
 const good=s.done&&s.answered&&plain($('phrase').value)===plain(dialogue[3].split('…')[1])
 $('phrase').value='';$('phrase').blur()
 if(!good){pulse(84,.24,.054);say.textContent='…';return}
 s.passed=true;save();focusStation(null);pulse(184,.55,.082,1.5)
 menu.hidden=false;setPause(true)
 $('caption').textContent='2361　/　PASSAGE GRANTED'
 if(!volatile)$('saveInfo').textContent='LEVEL ONE COMPLETE　 /　 STAGE TWO UNLOCKED'
}
try{volume.value=localStorage.getItem('meridian.II.volume.1')??'65';muted=host?!host.sound:localStorage.getItem(slot+'.mute')==='1'}catch{}
function level(){
 volume.style.setProperty('--fill',volume.value+'%')
 $('shMute').textContent=muted?'◖×':'◖))'
 if(host)host.musicLevel=muted||paused?0:(volume.valueAsNumber/100)**2
 if(bus)bus.gain.setTargetAtTime(muted||paused?0:(volume.valueAsNumber/100)**2,soundCtx.currentTime,.02)
}
function wake(){
 if(!window.AudioContext)return
 if(!soundCtx){
 const ctx=soundCtx=host?.audio||new AudioContext()
 bus=ctx.createGain()
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-14;limiter.knee.value=18;limiter.ratio.value=8
 limiter.attack.value=.004;limiter.release.value=.18
 bus.connect(limiter).connect(ctx.destination);level()
 const src=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()-.5
 src.buffer=b;src.loop=true;air=ctx.createBiquadFilter();air.type='lowpass';air.frequency.value=240
 airGain=ctx.createGain();airGain.gain.value=.025
 src.connect(air).connect(airGain).connect(bus);src.start()
 }
 if(soundCtx.state!=='running')soundCtx.resume().catch(()=>{})
}
function pulse(hz,d=.16,amp=.05,end=.53){
 if(s.ch3?.introSeen&&s.z>40&&window.ch3Phys){ /* Chapter III: physical sounds only, no beeps */
  window.ch3Phys(s.z>46&&hz<120?'stepWet':hz<100?'clunk':hz<190?'detent':'shutter',Math.min(.14,amp*1.6));return}
 if(muted||!bus)return
 const c=soundCtx,t=c.currentTime,o=c.createOscillator(),g=c.createGain()
 o.type='triangle';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*end,t+d)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(bus);o.start();o.stop(t+d+.02)
}
volume.oninput=()=>{wake();level();try{localStorage.setItem('meridian.II.volume.1',volume.value)}catch{}}
$('shMute').onclick=()=>{muted=!muted;host?.setSound(!muted);wake();level();try{localStorage.setItem(slot+'.mute',muted?'1':'0')}catch{}}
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
 renderer.setPixelRatio(min(devicePixelRatio,1.45,1280/W));renderer.setSize(W,H,false)
 cam.aspect=W/H;view()
}
function ground(x,z){
 if(x< -9&&x>=-13&&z>=-2&&z<=8.75){const step=Math.max(0,Math.min(21,Math.floor((8.75-z)/.512)));return step*3.6/21}
 if(z<=-2&&x<=-4||z<0&&x>=-4)return 3.6
 return 0
}
function legal(x,z){
 if(s.ch3&&s.ch3.gate){
  if((abs(x)<5.65&&z>67.2&&z<70.35)||hypot(x+11,z-56)<2.7||hypot(x-11,z-56)<2.7||hypot(x-3.6,z-61)<.4||hypot(x+3.6,z-61)<.4)return false
  if(x>=2.6&&x<=3.25&&z>=59.7&&z<=62.3)return true
  if(x>=-3.25&&x<=-2.6&&z>=59.7&&z<=62.3)return true
  if((z>=48||clock-s.ch3.gateT>=2)&&abs(x)<(z<48?1.92:2.6)&&z>=46.5&&z<=73)return true
  if(z>=52.5&&z<=59.5&&x>=-14.5&&x<=14.5&&hypot(x+11,z-56)>2.7&&hypot(x-11,z-56)>2.7)return true
  if(z>=63.5&&z<=72.5&&abs(x)<=7.25)return true
 }
 if(z>22.16&&z<23.48&&abs(x)<2.97&&!stations[8]?.clear)return false
 // Legacy saves beyond the closed gate can still walk back for the component.
 if(z>=24.65&&z<25.4&&(abs(x)>1.28||(!stations[8]?.clear&&z>s.z)))return false
 if(s.ron.part>=1&&x>=-1.3&&x<=1.3&&z>=20.5&&z<=30)return true
 if(s.ron.part>=1&&x>=-15&&x<=15&&z>=29&&z<=47){
  if(hypot(x+10,z-37)<2.6||hypot(x-10,z-37)<2.6||(abs(x)<4.3&&z>43.4&&z<45.5)||hypot(x,z-33.5)<2.4)return false
  return true}
 if(hypot(x,z-20.5)<4.75)return true
 if(x>=-1.15&&x<=1.15&&z>=13.8&&z<=20.5)return true
 if(connected)return false
 if(s.done&&s.x>15)return x>15.6&&x<19&&z< -3&&z> -10
 if(x>=-12.68&&x<=3.41&&z>=3.63&&z<=14.49&&hypot(x+4.67,z-11.16)>1.94&&(x>=-9||z>=8.3))return true
 if(x>=-12.68&&x<=-9.11&&z>=-2.5&&z<8.7)return true
 if(x>=-13.3&&x<=-4.29&&z>=-10.35&&z<=-2.24&&(z>=-5.03||x< -9.87))return true
 if(x>=-5.26&&x<=-4.26&&z>=-7.84&&z<=-4.05)return true
 return false
}
function view(){
 if(window.stationView)window.stationView()
 else if(opening<1)arriving(opening)
 else if(cut){
 const {curve,g}=loads[cut.kind],t=cut.t,k=cut.kind
 g.visible=true
 g.position.copy(curve.getPointAt(t))
 g.rotation.x=t*12;g.scale.setScalar(1+.42*t)
 if(k==='coil')g.rotation.y=(t-1)*PI/2
 cam.fov=59
 const follow=g.position.clone().add(k==='rail'?V(-2.1,2.8,3.78):k==='fork'?V(2.1,1.51,2.56):V(-1.86,1.97,3.15))
 cam.position.lerpVectors(cut.start,follow,clamp(t*7))
 cam.lookAt(g.position)

 }else if(crossingValley()){
 const t=s.run,x=-5.8+20*t
 cam.fov=64+10*sin(PI*t)
 cam.position.set(x-3.51*cos(t*PI*.86),5.4+1.94*sin(PI*t),-7+4.2*sin(PI*t*.96))
 cam.position.add(car.position.clone().sub(V(x,4.21,-7)))
 cam.lookAt(car.position.clone().add(V(1.4,0,0)))
 }else if(inspect){
 const f=inspect,d=4.88,h=max(f.h*1.53,f.w*1.4/cam.aspect)
 cam.fov=2*180/PI*Math.atan(h/(2*d))
 if(f.camera){
 cam.fov=max(f.angle,f.angle*1.82/cam.aspect)
 cam.position.copy(f.point(...f.camera))
 cam.lookAt(f.point(...f.aim))
 }else{
 cam.position.copy(f.point(f===field?.88:-.68,.99,d+.395))
 cam.lookAt(f.point(0,.328,.37))
 }
 }else{
 cam.fov=max(61,2*180/PI*Math.atan(1.045/cam.aspect))
 cam.position.set(s.x,1.68+ground(s.x,s.z)+.019*sin(bob),s.z)
 cam.rotation.set(s.pitch,s.yaw,0,'YXZ')
 }
 taskLight.position.copy(inspect?inspect.point(-1.69,2.01,2.36):cam.position);cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(cam.position)
}
function focusStation(f){
 if(f!==terminal){silence();link.hidden=true;say.textContent=""}
 if(connected)canvas.setAttribute('aria-label',s.ch3.introSeen?'The Causeway':'The Fold')
 clearHands();inspect=f;pad.classList.toggle('parked',!!f);guide=0;arrow.hidden=true;pad.hidden=false
 if(f&&f.baseCam){f.camera=f.baseCam;f.aim=f.baseAim;f.baseCam=null}
 if(f&&f.camera){if(!f._cam){f._cam=f.camera;f._aim=f.aim;f._angle=f.angle}
  else{f.camera=f._cam;f.aim=f._aim;f.angle=f._angle}}
 back.textContent=f?'←':'II';back.setAttribute('aria-label',f?'Leave focus':'Pause')
 $('shGuide').hidden=(!!f||s.done&&s.x>15)&&!(s.ch3?.introSeen&&s.z>40);view()
}
$('cityGate').onclick=()=>{if(!connected&&s.passed){save();location.assign('habitat.html')}}
const toPost=document.createElement('button')
toPost.textContent='RETURN TO OUTPOST'
$('resume').before(toPost);toPost.hidden=true
toPost.onclick=()=>{
 if(!s.passed)return
 Object.assign(s,{x:0,z:14,yaw:PI,pitch:0});save()
 $('resume').click();focusStation(null)
}
// Keep the final award visible in the world and in the pause menu, including on resume.
const thirdComplete=()=>s.ch3.done&&(s.ch3.now&&s.ch3.carry===3||s.ch3.legacyComplete&&s.ch3.carry===2)
function setPause(v){
 toPost.hidden=connected||!s.passed||s.x<=15
 if(v){
  menu.querySelector('h1').textContent=s.ch3.introSeen?'THE CAUSEWAY':s.z>=13.8?'THE FOLD':'THE FRACTURE'
  $('caption').textContent=s.ch3.now?'NOW　/　03:18':thirdComplete()?'2361　/　CHAPTER THREE COMPLETE':s.ch3.introSeen?'2361　/　CHAPTER III':'2361　/　CHAPTER II'
 }
 $('cityGate').hidden=connected||!s.passed

 paused=v;clearHands();level()
 if(v){save();$('saveInfo').textContent=volatile?'SESSION ONLY':'LOCAL SAVE'}
}
back.onclick=()=>{wake();if(inspect)focusStation(null);else{menu.hidden=false;setPause(true)}}
$('resume').onclick=()=>{menu.hidden=true;setPause(false);$('reset').textContent=host?'RESTART FROM II':'RESTART JOURNEY';wake()}
$('reset').onclick=()=>{
 if($('reset').textContent!=='CONFIRM RESTART'){$('reset').textContent='CONFIRM RESTART';return}
 s=fresh();save();if(host){host.close();return}location.reload()
}
$('shBook').onclick=()=>{
 wake();setPause(true);pages.hidden=false
 pages.querySelector('h2').textContent=s.ch3.introSeen?'The Causeway':'The Fold'
 const entries=['The first thing I saw was snow. Then a flake landed on my sleeve and left a black streak.',
  'At 03:18 she told me she still had the boat. How did it end up behind the glass of a memorial to the 03:17?']
 if(bridgeLoad.active)entries.push('The same uneven beat that shook the carriage on the bridge. I can feel it in the floor here, centuries later.')
 if(s.ch2.ring)entries.push('I used to set my watch by the train. Tonight I watched two clocks part company without either of them stopping.')
 if(s.ch3.introSeen)entries.push('I heard her voice through the metal in my hand. She sounded cross with me. I had forgotten what that sounded like.')
 if(s.ch3.tide)entries.push('At low tide the station steps come out of the water. We used to sit on the bottom one and get our shoes wet.')
 if(s.ch3.arch)entries.push('In the archive I caught my own reflection. I have grown older since the crash. She hasn’t.')
 if(s.ch3.done)entries.push('She turned and raised her hand. I put mine against the glass.')
 if(s.ch3.envelope)entries.push('The envelope is still on the bench. She tied the string twice, just as she always did.')
 if(s.ch3.now)entries.push('03:18. No glass. She’s standing in front of me with the little boat. The clock struck twice. It never used to do that.')
 pages.querySelector('div').replaceChildren(...entries.map(text=>{const p=document.createElement('p');p.textContent=text;return p}))
}
$('shClose').onclick=()=>{pages.hidden=true;setPause(false)}
$('shGuide').onclick=()=>{wake();if(inspect&&s.ch3?.introSeen&&s.z>40)focusStation(null);guide=clock+3.2}
function direction(){
 arrow.hidden=clock>=guide||!!inspect||paused||(s.done&&s.x>15)
 if(arrow.hidden)return
 let pos
 if(s.ch3?.introSeen){
  pos=window.ch3GuideTarget?V(...window.ch3GuideTarget()):V(0,1.8,61)
  // The archive spans the path. Sight the open side of the deck until
  // the player has a clear line to the next era, in either direction.
  const side=s.x<0?-1:1
  const forward=pos.z>70.35&&s.z<71,returning=pos.z<=68.5&&s.z>66.6
  if(forward||returning){
   if(s.z<63.5)pos=V(0,1,65)
   else if(s.z>72.5)pos=V(0,1,71.6)
   else if(abs(s.x)<6.12)pos=V(side*6.53,1,forward?65.7:71.58)
   else pos=V(side*6.53,1,forward?71.58:65.7)
  }else if(s.z>63.5&&abs(s.x)>2.1&&pos.z<63.5)pos=V(0,1,65)
 }
 else if(s.z>=13.8){
  const c=s.ch2
  pos=s.ron.part<2?V(0,1,22):s.z<29?V(0,1,30):c.vane<2&&(c.tine>=2||s.x<=0)?V(-10,1,37):c.tine<2?V(10,1,37):c.ring<2?V(0,1,44.5):V(0,1,33.5)
 }
 else if(s.throw===1)pos=receiver.point(0,.7,0)
 else if(s.bearing>=1&&s.clasp>=1){
 pos=s.z>8.23||s.z>0&&s.x>-9?V(-10.25,1.45,8.54):s.x< -9&&s.z>-2.6?V(-10.62,5,-3.78):drive.point(0,0,0)
 }else pos=(s.bearing<1?wreck:field).point(0,0,.2)
 const [a,b,z]=screenPoint(pos),x=z>1?(a<W/2?W:0):a,y=z>1?H*.53:b
 arrow.style.left=clamp(x,32,W-32)-17+'px';arrow.style.top=clamp(y-42,84,H-58)+'px'
 arrow.style.transform='rotate('+(x>W-32?-90:x<32?90:0)+'deg)'
}
function legalBody(x,z){
 if(!(s.ch3&&s.z>40))return legal(x,z)
 const r=.34
 return legal(x,z)&&legal(x+r,z)&&legal(x-r,z)&&legal(x,z+r)&&legal(x,z-r)
}
function travel(dt){
 if(window.stationView)return
 if(opening<1||cut||crossingValley()||window.ronLock?.on)return
 let a=Number(!!keys.KeyD)-Number(!!keys.KeyA),b=Number(!!keys.KeyS)-Number(!!keys.KeyW)
 for(const h of hands.values())if(h.pad){a=h.a;b=h.b}
 if(inspect&&(hypot(a,b)>.28)){focusStation(null)}
 if(inspect)return
 const speed=dt*3.26/max(1,hypot(a,b)),dx=speed*(a*cos(s.yaw)+b*sin(s.yaw)),dz=speed*(b*cos(s.yaw)-a*sin(s.yaw))
 const x=s.x,z=s.z,stepsN=Math.max(1,Math.ceil(hypot(dx,dz)/.05))
 for(let i=0;i<stepsN;i++){
  const sx=dx/stepsN,sz=dz/stepsN
  if(legalBody(s.x+sx,s.z+sz)){s.x+=sx;s.z+=sz}
  else if(legalBody(s.x+sx,s.z))s.x+=sx
  else if(legalBody(s.x,s.z+sz))s.z+=sz
  else break
 }
 const dist=hypot(s.x-x,s.z-z)
 steps+=dist;bob+=dist*4.7
 if(steps>1.52){steps=0;pulse(98+Math.random()*13,.136,.056);save()}
}
function anchor(c){return c.anchor?c.anchor():c.o.getWorldPosition(V())}
function pick(x,y){
 const ch3Pick=window.ch3Stations&&Object.values(window.ch3Stations).includes(inspect)
 if(ch3Pick){
  const cast=new T.Raycaster()
  cast.setFromCamera(new T.Vector2(2*x/W-1,1-2*y/H),cam)
  let best=Infinity,part
  for(const c of inspect.parts){
   if(!c.enabled()||!c.o)continue
   const hit=cast.intersectObject(c.o,true).find(h=>h.object.visible)
   if(hit&&hit.distance<best){part=c;best=hit.distance}
  }
  if(part)return part
  best=Infinity
  for(const c of inspect.parts){
   if(!c.enabled())continue
   const [a,b]=screenPoint(anchor(c)),r=hypot(x-a,y-b)
   if(r<max(34,H*.105)&&r<best){part=c;best=r}
  }
  return part
 }
 let best=Infinity,part
 for(const c of inspect.parts){
 if(!c.enabled())continue
 const [a,b]=screenPoint(anchor(c))
 const r=hypot(x-a,y-b)
 if(r<max(34,H*(c.radius||.1))&&r<best){part=c;best=r}
 }
 if(part)return part
 const cast=new T.Raycaster()
 cast.setFromCamera(new T.Vector2(2*x/W-1,1-2*y/H),cam)
 for(const c of inspect.parts){
  if(!c.enabled()||!c.o)continue
  const hit=cast.intersectObject(c.o,true).find(h=>h.object.visible)
  if(hit&&hit.distance<best){part=c;best=hit.distance}
 }
 return part
}
function stroke(c){
 const pos=anchor(c),[x,y]=screenPoint(pos),v=V(...c.move).applyQuaternion(inspect.p.quaternion)
 const [a,b]=screenPoint(pos.add(v));return [a-x,b-y]
}
function choose(x,y){
 if(s.done&&s.x>15){requestAnswer();return}
 const cast=new T.Raycaster()
 cast.setFromCamera(new T.Vector2(2*x/W-1,1-2*y/H),cam)
 // The rear wall of the outpost is further away than its front deck.
 const reach=connected&&s.z<16.5?9.7:6.8
 let best=reach,sel
 for(const f of stations){
 if(!f.p.visible||!s.ch3.introSeen&&f===window.ch3Stations?.gateSt)continue
 if(f===receiver&&s.throw<1||f===drive&&s.throw===1||(f===drive||f===receiver||f===conduit)!==(ground(s.x,s.z)>3.5))continue
 const hit=cast.intersectObjects(f===cache?[f.p,pod]:f===drive||f===receiver?[f.p,car]:[f.p],true).find(h=>{if(!(h.distance<best&&h.object.visible&&h.object.parent.visible))return false;let o=h.object;while(o){if(o.userData.noChoose)return false;o=o.parent}return true})
 if(hit){best=hit.distance;sel=f}
 }
 // The centre of the open annulus is empty space.
 if(!sel&&window.ch2Stations&&s.z>=29){
  const f=window.ch2Stations.lockSt,centre=f.point(0,2.15,0)
  if(cam.position.distanceTo(centre)<6.8&&cast.ray.distanceToPoint(centre)<1.55)sel=f
 }
 if(sel===terminal)requestAnswer();else if(sel)focusStation(sel)
}
// A short press operates discrete actions. Calibration still requires travel.
for(const f of stations)for(const c of f.parts)if(c.gesture&&f.camera)c.tapAction=!c.gesture.continuous
function down(e){
 if(opening<1){wake();return}
 if(window.stationView||paused||cut||crossingValley()||window.ronLock?.on)return
 wake()
 const [x,y]=local(e),h={x,y,a:0,b:0,pad:e.currentTarget===pad,yaw:s.yaw,pitch:s.pitch}
 // One walking thumb and one looking finger can run independently.
 if(h.pad&&(inspect||[...hands.values()].some(t=>t.pad)))return
 if([...hands.values()].some(t=>t.part&&t.drag))return
 try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
 hands.set(e.pointerId,h)
 if(hands.size>1&&inspect?.camera){
  const hs=[...hands.values()];pinch={d:hypot(hs[0].x-hs[1].x,hs[0].y-hs[1].y),a:inspect.angle};avoid=true;return}
 if(hands.size>1&&(inspect||![...hands.values()].some(h=>h.pad))){avoid=true;return}
 if(h.pad){
 const rect=pad.getBoundingClientRect()
 ;[h.x,h.y]=local({clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2})
 move(e)
 }else if(inspect&&!inspect.closed){
 h.part=pick(x,y)
 if(h.part){h.from=h.part.read();h.axis=stroke(h.part);pulse(308,.09,.031)}
  else pulse(72,.18,.05)
 }
}
function move(e){
 const h=hands.get(e.pointerId)
 if(!h)return
 if(pinch&&inspect){const[x,y]=local(e);h.x=x;h.y=y
  const hs=[...hands.values()]
  if(hs.length>1){const d=hypot(hs[0].x-hs[1].x,hs[0].y-hs[1].y)
   if(d>8)inspect.angle=clamp(pinch.a*pinch.d/d,24,66);view()}
  return}
 if(avoid)return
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
 if(s.bearing===1&&inspect===wreck||s.bearing===2&&prev<1&&inspect===drive)save()
 }else if(!h.hit&&abs(next-n)>.03){pulse(92,.29,.09);h.hit=true}
 }
}
let lastTap={t:0,x:0,y:0}
function up(e){
 const h=hands.get(e.pointerId);if(!h)return
 hands.delete(e.pointerId)
 if(h.pad)stick.style.transform=''
 if(!avoid&&!h.pad&&!h.drag&&e.type==='pointerup'&&!window.ronLock?.on){
  const now=performance.now(),dbl=now-lastTap.t<380&&hypot(h.x-lastTap.x,h.y-lastTap.y)<56
  lastTap={t:now,x:h.x,y:h.y}
  if(h.part?.gesture&&h.part.tapAction){
   h.part.gesture(h,h.x,h.y)
   lastTap.t=0
  }else if(dbl&&inspect){
   const part=pick(h.x,h.y)
   if(part&&part.view&&!inspect.baseCam){inspect.baseCam=inspect.camera;inspect.baseAim=inspect.aim;inspect.baseAngle=inspect.angle;inspect.camera=part.view.camera;inspect.aim=part.view.aim;inspect.angle=part.view.angle;view()}
   else if(inspect.baseCam){inspect.camera=inspect.baseCam;inspect.aim=inspect.baseAim;inspect.angle=inspect.baseAngle;inspect.baseCam=null;view()}
   // Leave inspection only through Back, even on a rapid double tap.
  }else if(!inspect)choose(h.x,h.y)
 }
 if(h.part&&inspect){
 if(inspect===wreck&&s.bearing<1)s.bearing=0
 if(inspect===drive&&s.bearing<2&&s.bearing>1)s.bearing=1
 for(const k of ['clip','braid','fin'])s[k]=Math.floor(s[k])
 if(s.clasp<1)s.clasp=0
 if(s.throw<1)s.throw=0
 if(s.clasp>1&&s.clasp<2)s.clasp=1
 if(s.clip%1)s.clip=Math.floor(s.clip)
 if(inspect===wreck&&s.bearing===1&&h.from===0&&h.part===wreck.parts[0])chase('fork')
 if(inspect===field&&s.clasp===1&&h.from===0&&h.part===field.parts[1])chase('coil')
 if(s.throw===1&&inspect===drive)chase('rail')
 }
 if(hands.size<2)pinch=null
 if(!hands.size)avoid=false
 save()
}
for(const element of [canvas,pad]){
 element.onpointerdown=down;element.onpointermove=move
 element.onpointerup=element.onpointercancel=element.onlostpointercapture=up
}
onkeydown=e=>{keys[e.code]=true;wake()
 if(e.code==='Escape'&&!cut&&!crossingValley()&&!window.ronLock?.on){
  if(!pages.hidden)$('shClose').click() /* journal layer first */
  else if(paused&&!menu.hidden)$('resume').click()
  else if(!paused)back.click()}}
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
addEventListener('wheel',e=>{if(window.ronLock?.on)return
 if(inspect?.camera){
  inspect.angle=clamp(inspect.angle*(e.deltaY>0?1.09:.92),24,66);view();return}
 if(inspect&&e.deltaY>24){if(inspect.baseCam){inspect.camera=inspect.baseCam;inspect.aim=inspect.baseAim;inspect.angle=inspect.baseAngle;inspect.baseCam=null;view()}else focusStation(null)}},{passive:true})
function chase(kind){
 pulse(73,1.8,.184,1.95)
 if(kind==="rail")loads.rail.curve=route()
 cut={kind,t:0,start:cam.position.clone()}
 clearHands()
}
$('skip').onclick=()=>{
 if(opening<1){opening=1;throat.visible=false;save()}
 else if(cut)cut.t=1
 else if(window.ronLock?.skip)window.ronLock.skip()
 else if(crossingValley())s.run=1
}
if(host){
 window.flushStory=()=>{save();return !volatile}
 window.pauseStory=()=>{if(!paused&&!$('ch3Intro')){menu.hidden=false;setPause(true)}}
 if(host.exit){
  const quit=document.createElement('button')
  quit.textContent='EXIT GAME';quit.onclick=host.exit
  menu.querySelector('nav').append(quit)
 }
 $('reset').textContent='RESTART FROM II'
 $('titleBack').hidden=false;$('titleBack').textContent='SAVE & TITLE'
 $('titleBack').onclick=()=>{save();if(soundCtx&&soundCtx!==host.audio)soundCtx.close().catch(()=>{});host.close()}
 if(host.audio){wake();if(opening<1){pulse(141,2.32,.124,1.96);pulse(218,1.78,.061,1.29)}}
}
s.done&&terminal.p.position.set(19.54,5.2,-7);resize();focusStation(!connected&&s.throw===1&&!s.done?receiver:null)
function frame(now){
 const elapsed=(now-last)/1000,dt=clamp(elapsed,0,.1);last=now
 frameEMA=frameEMA*.92+elapsed*.08
 if(frameEMA>.024&&pixelScale>.72){pixelScale-=.08;renderer.setPixelRatio(min(devicePixelRatio,1.45,1280/W)*pixelScale)}
 else if(frameEMA<.013&&pixelScale<1){pixelScale=min(1,pixelScale+.04);renderer.setPixelRatio(min(devicePixelRatio,1.45,1280/W)*pixelScale)}
 if(Math.floor(clock*2)!==Math.floor((clock+dt)*2))renderer.shadowMap.needsUpdate=true
 const overlay=!menu.hidden||!pages.hidden,filmingNow=opening<1||!!cut||!!window.ronLock?.skip||crossingValley()
 for(const id of ['shExit','shBook','shGuide','shMute','shLevel'])$(id).style.visibility=filmingNow||overlay?'hidden':''
 for(const id of ['ronTray','ch2Tray','ch3Tray','ronSky','ronWide']){
  const el=$(id);if(el)el.style.visibility=filmingNow||overlay?'hidden':''}
 if($('shComplete'))$('shComplete').hidden=overlay||filmingNow||!thirdComplete()
 if(overlay)pad.hidden=true
 if(!paused){
 if(cut){
 cut.t=clamp(cut.t+dt/5.8)
 if(cut.t>=1){
 const {kind}=cut;loads[kind].g.visible=false;cut=null
 pulse(176,.37,.12)
 focusStation(kind==='rail'?receiver:null)
 }
 }
 if(opening<1){
 const was=opening
 opening=clamp(opening+dt/6.2)
 if(was<.28&&opening>=.28)pulse(376,2.24,.092,.16)
 if(opening===1){throat.visible=false;save()}
 }
 const filming=opening<1||!!cut||!!window.ronLock?.skip||crossingValley()
 $('skip').hidden=!filming
 pad.hidden=filming||!!window.stationView;travel(dt);view();simulate(dt);direction()
 if(window.stationView){
  for(const id of ['shGuide','ronTray','ch2Tray','ch3Tray','ronSky','ronWide'])$(id).style.visibility='hidden'
  arrow.hidden=true
  if($('shComplete')&&!$('shComplete').dataset.now){$('shComplete').textContent='03:18　·　End of demo';$('shComplete').dataset.now='1'}
 }
 if(air){air.frequency.setTargetAtTime((cut?480+750*sin(PI*cut.t):0)+260+60*sin(clock*.46)+180*(inspect===field)+130*s.throw,soundCtx.currentTime,.09)
 if(airGain)airGain.gain.setTargetAtTime(s.z>40?.012:.025,soundCtx.currentTime,.4)}
 renderer.render(scene,cam)
 }
 requestAnimationFrame(frame)
}
frame(last)
if(!connected&&s.done&&s.x>15&&!s.passed)requestAnswer()
if(!connected&&s.passed&&s.x>15&&location.hash!=='#bank'){menu.hidden=false;setPause(true);$('caption').textContent='2361　/　PASSAGE GRANTED'}

// Trays rebuild on inventory changes. Use the same native click path for
// restored and newly created buttons, even when a tray exists at startup.
// Fixed buttons also handle pointerup after a captured drag.
for(const button of document.querySelectorAll('button')){
 if(button.closest('#ronTray,#ch2Tray,#ch3Tray'))continue
 const action=button.onclick
 if(!action)continue
 button.onclick=e=>{if(!e.pointerType||e.pointerType!=='touch')action(e)}
 button.onpointerup=e=>{
 if(e.pointerType==='touch'&&button.contains(document.elementFromPoint(e.clientX,e.clientY))){
 e.preventDefault();action(e)
 }
 }
}
