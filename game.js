"use strict";
const paths={
home:'M4 11a8 8 0 1 0 3-5M4 4v7h7M12 9v6M9 12h6',
marks:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
sound:'M3 9v6h4l5 4V5L7 9ZM16 9q3 3 0 6M19 5q7 7 0 14',
mute:'M3 9v6h4l5 4V5L7 9ZM16 9l6 6M16 15l6-6',
notes:'M3 4q5-1 9 2q4-3 9-2v15q-5-1-9 2q-4-3-9-2ZM12 6v15M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1',
back:'M20 12H4M12 4l-8 8 8 8',closer:'M5 12h14m-7-7v14',farther:'M5 12h14',close:'M5 5l14 14M19 5 5 19',
wide:'M3 10V4h6M15 4h6v6m0 4v6h-6M9 20H3v-6M9 12h6'}
function glyph(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
for(let k of ['marks','sound','notes','back','close']){$(k).innerHTML=glyph(k);$(k).title=$(k).getAttribute('aria-label')}
let keys={},stick=[0,0],walking=false,show=false,longTimer,showTimer,look=null,walkTo=null,muteChoice=window.storyHost?.sound===false
let audioTicket=0
function speaker(){
 let yes=WorksSound.isActive?.()
 $('sound').innerHTML=glyph(yes?'sound':'mute');$('sound').setAttribute('aria-pressed',String(!!yes))
 $('sound').title=yes?'Mute workshop':'Enable sound'
 $('wake').hidden=yes||muteChoice
}
function wakeAudio(e){
 if(window.halted||muteChoice||e?.target===$('sound')||e?.target?.closest?.('#sound')||WorksSound.isActive?.())return
 const ticket=++audioTicket
 WorksSound.unlock?.().then(()=>{if(ticket===audioTicket)speaker()}).catch(speaker)
}
for(let k of ['pointerdown','pointerup','keydown','touchend'])document.addEventListener(k,wakeAudio,{capture:true})
$('sound').onclick=()=>{
 if(WorksSound.isActive()){audioTicket++;muteChoice=true;WorksSound.mute()}
 else {muteChoice=false;wakeAudio()}
 window.storyHost?.onSound(!muteChoice)
 speaker()
}
$('wake').onclick=()=>{muteChoice=false;wakeAudio()}
speaker()
const vec=a=>V(...(typeof a==='function'?a():a)),ray=new T.Raycaster
const project=v=>{let a=v.clone().project(cam);return new T.Vector2((1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2)}
const origin=c=>c.origin?vec(c.origin):c.objs[0].getWorldPosition(V())
const visible=o=>!o||o.visible&&visible(o.parent)
const gripPositions={feed:()=>[-4.29,1.31,-3.57],ladle:()=>[4.83,2.34,-2.61],clevis:()=>[S.travel/2+.96,S.cable+.84,1.86],traverse:()=>[S.travel/2,5.11,2.14],reset:()=>[-4.3,3.66+(S.trip?.35:0),-3.8]}
function grip(c){return c.hit?vec(c.hit):gripPositions[c.id]?vec(gripPositions[c.id]):origin(c)}
function allowed(i){
 if(S.boarded)return i===cabinIndex
 if(i===cabinIndex)return false
 if(S.era==='now')return S.coreFit?i===4:[0,1,2,3,4,5,coreIndex,window.assemblyIndex].includes(i)
 if(S.era==='past')return i===window.tideIndex||i===4&&S.pastFixed
 if(S.era==='home')return i===window.presentIndex
 return i===window.archiveIndex||inSolar()&&[window.shadeIndex,window.cellIndex].includes(i)||inSignal()&&i===window.opticsIndex||inFlood()&&i===window.tideIndex
}
function validControl(c){return allowed(c.station)&&(!S.coreFit||c.station!==4||c.id==='enter')&&(!c.enabled||c.enabled())&&c.objs.some(visible)}
const range=c=>c.station===3?7.7:c.id==='enter'?3.8:5.9
const pickedRoots=[...stations,...partitions]
function cast(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)}
function rayHits(x,y){
 cast(x,y)
 return ray.intersectObjects(pickedRoots.filter(g=>g.visible),true).filter(h=>visible(h.object)&&!h.object.isSprite&&!(h.object.material?.transparent&&h.object.geometry.type==='PlaneGeometry'))
}
// Screen-space tolerance helps fingers on small parts. An opaque divider,
// a different machine or a part several metres behind the first hit blocks it.
function pick(x,y,hits){
 if(jump||previewing)return
 hits=hits||rayHits(x,y)
 let best,limit=Infinity,wall=false
 for(const h of hits){
   let o=h.object
   while(o){let c=o.userData.grab
    if(c&&validControl(c)&&h.distance<range(c)){best=c;break}
    if(o.userData.baffle)wall=true
    o=o.parent}
   if(best||!h.object.material?.transparent){limit=h.distance;break}
 }
 if(wall)return
 let min=innerWidth<560?20:14
 for(let c of controls)if(validControl(c)){
  let u=grip(c),r=u.distanceTo(eye)
  if(r>Math.min(limit+.48,range(c))||u.clone().project(cam).z>1)continue
  let d=project(u).distanceTo(new T.Vector2(x,y))
  if(d<min&&(!best||c.hit&&d<9)){min=d;best=c}
 }
 return best
}
function peekName(name){$('hover').textContent=name||'';$('hover').hidden=!name}
function announce(s){peekName(s);clearTimeout(showTimer);showTimer=setTimeout(()=>peekName(),3400)}
const markerPool=[]
for(let c of controls){c.dot=document.createElement('i');c.dot.hidden=true;$('dots').append(c.dot)}
function markerUpdate(){
 for(let c of controls)c.dot.hidden=true
 if(drag||jump||!$('info').hidden)return
 const near=[]
 for(let [j,c] of controls.entries())if(validControl(c)){
   if(!show&&S.used[c.id]||c.id==='reset'&&!S.trip||c.id==='feed'&&!pressureOK()||c.id==='ladle'&&!hot()||
     c.id==='receiver'&&!S.primed||c.id==='throat'&&S.primed||c.id==='clutch'&&S.glassDraw<.337||
     c.id==='ram'&&S.coreSpin<tau||c.station===3&&!S.keelFit&&!S.weightHung)continue
   const u=grip(c),dist=u.distanceTo(eye)
   if(dist>range(c))continue
   const q=u.project(cam)
   if(Math.abs(q.x)>.94||Math.abs(q.y)>.84||q.z<0||q.z>1)continue
   near.push({c,j,q,dist})
 }
 near.sort((a,b)=>a.dist-b.dist)
 for(let {c,j,q} of near.slice(0,show?9:3)){
  let dot=c.dot,t=(.41*clock+j*.27)%1
  if(!show&&t>.31)continue
  dot.hidden=false;dot.style.left=(q.x+1)*50+'%';dot.style.top=(1-q.y)*50+'%'
  dot.style.opacity=show?.78:Math.pow(sin(pi*t/.31),2)*.8
 }
}
function syncLens(){$('back').hidden=zoom<=1.005&&!look&&!S.boarded}
function resetLook(){look=null;zoom=1;focus=-1;syncLens()}
function aimAt(point,w,h){
 const a=point.clone().sub(eye),l=a.length()
 if(l<.2)return
 let z=w?l*2*Math.tan(basicFov()*.5*pi/180)/Math.max(h,w/cam.aspect):Math.min(3,zoom*1.55)
 look={yaw:yaw+Math.atan2(sin(Math.atan2(-a.x,-a.z)-yaw),cos(Math.atan2(-a.x,-a.z)-yaw)),pitch:Math.atan2(a.y,Math.hypot(a.x,a.z)),zoom:cl(z,1,5)}
 syncLens()
}
function arrive(){
 resetLook();walkTo=null;drag=null;stick=[0,0];keys={};touches.clear();pinch=null
 const bench=S.era==='now'&&S.shellFit&&S.canopyFit&&S.ringTrue
 if(assemblyOpen()){eye.set(0,1.68,cam.aspect<.6?7.28:6.56);yaw=0;pitch=-.04}
 else if(bench){eye.set(0,1.68,cam.aspect<.59?7.19:6.33);yaw=0;pitch=cam.aspect<.59?-.163:-.192}
 else if(S.era==='now'){eye.set(-5.79,1.68,1.41);yaw=-.242;pitch=.006}
 else if(S.era==='past'){eye.set(-4,1.68,3.72);yaw=.31;pitch=-.108}
 else if(S.era==='home'){eye.set(0,1.68,5.65);yaw=0;pitch=.015}
 else{
   const [,x,z]=destination()
   eye.set(x*.42,1.68,z>0?-1.35:4.76)
   yaw=Math.atan2(eye.x-x,eye.z-z);pitch=.091
 }
 enterCaption()
 $('info').hidden=true
}
function back(){
 if(!$('info').hidden){$('info').hidden=true;return}
 if(S.boarded){S.boarded=false;S.throttle=S.dwell=S.beltL=S.beltR=S.glassDraw=0}
 resetLook()
}
$('back').onclick=back
$('marks').onclick=()=>{show=!show;$('marks').classList.toggle('on',show);if(show)setTimeout(()=>{show=false;$('marks').classList.remove('on')},6500)}
window.vision=()=>announce('A train, a second bell and an empty span.')
$('notes').onclick=showNotebook
$('close').onclick=()=>$('info').hidden=true
let replacing=false
function confirmReset(id,label,action){
 let key=$(id),sure=false
 key.onclick=()=>{if(!sure){sure=true;key.textContent='Confirm '+label;setTimeout(()=>{sure=false;key.textContent=label},3100);return}
 sure=false;key.textContent=label;action()}
}
confirmReset('reset','Restart chapter',()=>{replacing=true;try{localStorage.removeItem(storageKey)}catch{}location.reload()})
window.onkeydown=e=>{if(window.halted)return;keys[e.code]=1;if(e.key==='Escape'){if(window.storyHost&&$('info').hidden&&zoom<=1.005&&!S.boarded)window.storyHost.pause();else back()};if(e.code==='KeyF'&&!e.repeat)zoom>1.01?resetLook():aimAt(eye.clone().addScaledVector(cam.getWorldDirection(V()),2))}
window.onkeyup=e=>keys[e.code]=0
window.onblur=()=>{drag?.c?.end?.();keys={};stick=[0,0];drag=null;touches.clear();if(!replacing)save()}
let joystick=$('pad')
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);joystick.onpointermove(e)}
joystick.onpointermove=e=>{if(!joystick.hasPointerCapture(e.pointerId))return;let r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(r.width*.33,Math.hypot(x,y));stick=[x/l,y/l];$('nub').style.transform='translate('+stick[0]*r.width*.31+'px,'+stick[1]*r.width*.31+'px)'}
joystick.onlostpointercapture=()=>{stick=[0,0];$('nub').style.transform=''}
const touches=new Map()
function coord(e){return new T.Vector2(e.clientX,e.clientY)}
function angleVec(d,x,y){cast(x,y);let p=ray.ray.intersectPlane(d.plane,V());if(!p)return null;return p.sub(d.center).normalize()}
let pinch,lastHover=0
canvas.onpointerdown=e=>{
 if(jump)return
 if(!$('info').hidden){back();return}
 walkTo=null;look=null
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,coord(e))
 if(touches.size===2){drag?.c?.end?.();drag=null;let [a,b]=[...touches.values()];pinch={l:a.distanceTo(b),zoom};return}
 const x=e.clientX,y=e.clientY,h=rayHits(x,y),c=e.button===2?null:pick(x,y,h)
 let d=drag={x,y,yaw,pitch,h:h[0],c,button:e.button,moved:false}
 if(!c)return
 clearTimeout(longTimer);longTimer=setTimeout(()=>{if(c.kind!=='hold'&&drag===d&&!d.moved){peekName(c.name);d.reading=true}},460)
 c.start?.()
 if(c.kind==='tap'||c.kind==='hold')return
 d.center=origin(c);d.axis=vec(c.axis||[0,0,1]).normalize();d.value=c.get();d.original=d.value
 if(c.kind==='pull'){
  d.direction=project(d.center.clone().addScaledVector(d.axis,.25)).sub(project(d.center)).multiplyScalar(4)
  if(d.direction.length()<28)d.direction.set(0,-Math.sign(d.axis.z||1)*95)
 }else{
  d.plane=new T.Plane().setFromNormalAndCoplanarPoint(d.axis,d.center)
  if(c.kind==='plane')d.startPoint=ray.ray.intersectPlane(d.plane,V())
  else d.prev=angleVec(d,x,y)
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=e=>{
 let x=e.clientX,y=e.clientY
 if(touches.has(e.pointerId))touches.set(e.pointerId,coord(e))
 if(pinch&&touches.size>=2){let [a,b]=[...touches.values()];zoom=cl(pinch.zoom*a.distanceTo(b)/Math.max(1,pinch.l),1,5);syncLens();return}
 let d=drag
 if(!d){if(e.pointerType==='mouse'&&clock-lastHover>.05){lastHover=clock;let c=pick(x,y);canvas.style.cursor=c?'grab':'move';if(show)peekName(c?.name)}return}
 let dx=x-d.x,dy=y-d.y
 if(Math.hypot(dx,dy)>4){d.moved=true;if(d.reading){d.reading=false;peekName()}}
 if(!d.c){yaw=d.yaw-dx*.0042/zoom;pitch=cl(d.pitch-dy*.0042/zoom,-1.41,1.41);return}
 let c=d.c
 if(c.kind==='tap'||c.kind==='hold')return
 if(c.kind==='plane'){
   d.finger={x,y}
   cast(x,y);let v=ray.ray.intersectPlane(d.plane,V())
   if(v&&d.startPoint)c.move(v.sub(d.startPoint))
 }else if(c.kind==='pull'){
   d.finger={x,y}
   let distance=new T.Vector2(dx,dy).dot(d.direction)/Math.max(1,d.direction.lengthSq())
   c.set(d.value+distance)
 }else{
   let u=angleVec(d,x,y)
   if(u&&d.prev){let delta=Math.atan2(d.axis.dot(V().crossVectors(d.prev,u)),d.prev.dot(u));if(Math.abs(delta)<1.72){d.value+=delta;c.set(d.value);d.value=c.get()}}
   d.prev=u
 }
}
// A long piece can run off a narrow screen mid-stroke. Keep the contact
// point under the finger while looking along the travel at the screen edge.
function followContact(dt){
 const d=drag
 if(!dt||!d?.finger||!d.moved||pinch||walking||jump)return
 const {x,y}=d.finger
 const axis=(v,w,from)=>{
  const margin=Math.min(32,w*.068)
  if(v<from-10)return -cl(1-v/margin,0,1)
  if(v>from+10)return cl(1-(w-v)/margin,0,1)
  return 0
 }
 let u=axis(x,innerWidth,d.x),v=axis(y,innerHeight,d.y)
 if(d.direction){u*=Math.abs(d.direction.x)/d.direction.length();v*=Math.abs(d.direction.y)/d.direction.length()}
 if(!u&&!v)return
 const heading=yaw,tilt=pitch
 yaw=cl(yaw-u*.89*dt/zoom,d.yaw-.86,d.yaw+.86)
 pitch=cl(cl(pitch-v*.89*dt/zoom,d.pitch-.75,d.pitch+.75),-1.41,1.41)
 if(heading===yaw&&tilt===pitch)return
 cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 if(d.direction){
   const scale=innerHeight*.5/Math.tan(cam.fov*pi/360)
   d.x+=(yaw-heading)*scale*cos(pitch);d.y+=(pitch-tilt)*scale
 }
 canvas.onpointermove({clientX:x,clientY:y})
}
function remember(i){if(!S.seen)S.seen=[];if(!S.seen.includes(i))S.seen.push(i);focus=i}
function release(e){
 touches.delete(e.pointerId);if(!touches.size)pinch=null
 let d=drag;drag=null;clearTimeout(longTimer);peekName()
 if(!d)return
 let c=d.c,tap=!d.moved&&!d.reading&&e.type!=='pointercancel'
 if(c){
   remember(c.station)
   if(tap)c.tap?.()
   c.end?.()
   if(c.get&&Math.abs(c.get()-d.original)>.01||c.tap||c.kind==='hold')S.used[c.id]=true
   if(tap&&c.kind!=='tap'&&c.kind!=='hold')aimAt(grip(c))
   save()
 }else if(tap&&d.button!==2){
   let o=d.h?.object
   while(o&&o.userData.id===undefined)o=o.parent
   if(o){if(d.h.distance<6.2)remember(o.userData.id);aimAt(d.h.point)}
   else if(!d.h){
    cast(d.x,d.y)
    if(ray.ray.direction.y<-.09){
     const hit=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
     if(hit)walkTo=hit
    }
   }
 }
}
canvas.onpointerup=canvas.onpointercancel=release
canvas.onwheel=e=>{look=null;zoom=cl(zoom*Math.exp(-e.deltaY*.00165),1,5);syncLens()}
function valid(a,b){
 if(Math.abs(a)>8.54||Math.abs(b)>7.34)return false
 if(S.era==='home')return window.presentFloor(a,b)
 if(S.era==='future'){
   if(Math.abs(a+5.35)<2.35&&b>-4.85&&b< -3.16)return false
   if(inSolar()&&a>2.45&&a<8.35&&b< -2.69&&b> -4.52)return false
   if((inFlood()||inSolar())&&a< -2.88&&b>5.42)return false
   if((inSignal()||inSolar()&&inFlood())&&a>2.45&&b>5.42)return false
   return true
 }
 if(S.era==='past')return Math.hypot(a,b-1)>1.31&&!(a< -3.17&&a> -8.34&&b<.12&&b> -4.17)
 if(partitions.some(o=>o.visible&&o.userData.intersects?.(a,b)))return false
 if((a< -3.21&&b>5.96)||(a>3.04&&b>5.49))return false
 if((stations[coreIndex].visible||assemblyOpen())&&Math.abs(a)<1.49&&b>2.03&&b<4.36)return false
 if(S.canopyFit&&S.visor>.8&&a>.27&&a<1.67&&b>1.7&&b<3.51)return false
 if(S.cast&&!S.ringTrue&&a> -4.12&&a<-.61&&b>1.76&&b<2.84)return false
 return !((b<-3.02&&a< -3.2)||(b<-2.14&&a>3.66)||Math.hypot(a,b-1)<2.09||
  !S.dock&&(Math.hypot(a-3.74,Math.abs(b-1)-.76)<.57||Math.hypot(a-S.travel*.5,b-1)<1.28))
}
function walk(dt){
 let x=stick[0]+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),z=stick[1]+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
 if(x||z)walkTo=null
 let dx=x*cos(yaw)+z*sin(yaw),dz=z*cos(yaw)-x*sin(yaw)
 if(walkTo){dx=walkTo.x-eye.x;dz=walkTo.z-eye.z;let n=Math.hypot(dx,dz);if(n<.15){walkTo=null;dx=dz=0}else{dx/=n;dz/=n}}
 const pace=dt*(keys.ShiftLeft?5.65:3.82)/Math.max(1,Math.hypot(dx,dz))
 let old=eye.clone()
 if(!jump){
   let n=Math.max(1,Math.ceil(pace/.14))
   for(let i=0;i<n;i++){
    const a=eye.x+dx*pace/n,b=eye.z+dz*pace/n
    // A load or a newly deployed workbench can overlap the player.
    // Allow a manual walk out, without ever moving the camera on deployment.
    if(!valid(eye.x,eye.z)){
     eye.x=cl(a,-8.54,8.54);eye.z=cl(b,-7.34,7.34);continue
    }
    if(valid(a,eye.z))eye.x=a
    if(valid(eye.x,b))eye.z=b
   }
 }
 walking=old.distanceTo(eye)>.0001
 if(walking){focus=-1;look=null;if(!S.boarded)zoom=Math.max(1,zoom-dt*4)}
 else if(dt>0)walkTo=null
 if(S.boarded&&eye.distanceTo(V(0,1.71,2.26))>4.3)back()
 if(restored()&&!jump&&walking&&Math.hypot(eye.x,eye.z-1)<.86)eraShift('home')
}
const basicFov=()=>Math.min(63,100/cam.aspect)
function view(dt){
 walk(dt)
 followContact(dt)
 if(look){
  const q=1-Math.exp(-dt*17)
  yaw+=(look.yaw-yaw)*q;pitch+=(look.pitch-pitch)*q;zoom+=(look.zoom-zoom)*q
  if(Math.abs(look.zoom-zoom)+Math.abs(look.pitch-pitch)+Math.abs(look.yaw-yaw)<.0005)look=null
 }
 syncLens()
 cam.fov=360/pi*Math.atan(Math.tan(basicFov()*pi/360)/zoom)
 cam.position.copy(eye);cam.rotation.set(pitch,yaw,0,'YXZ')
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 markerUpdate()
}
let sampleTime=0,sampleN=0,lightMode=false,fastWindows=0
function adapt(dt){
 if(document.hidden||dt<=0||dt>.6)return
 sampleTime+=dt;sampleN++
 if(sampleTime<1.6)return
 const average=sampleTime/sampleN,old=renderLevel
 // Keep headroom for fast touches. Raise detail only after several good windows.
 if(average>1/28)renderLevel=Math.max(0,renderLevel-(average>.064?2:1))
 fastWindows=average<1/49?fastWindows+1:0
 if(fastWindows>=4){renderLevel=Math.min(topLevel,renderLevel+1);fastWindows=0}
 if(old!==renderLevel){
   renderer.setPixelRatio(renderScale())
   lightMode=renderLevel<=1
   renderer.shadowMap.autoUpdate=!lightMode;renderer.shadowMap.needsUpdate=true
 }
 sampleTime=sampleN=0
}
let last=performance.now(),lastSave=0,lastThroat=S.throat
function frame(now){
 if(window.halted){last=now;requestAnimationFrame(frame);return}
 adapt((now-last)/1000);if(lightMode&&Math.trunc(clock*6)!==Math.trunc((clock+(now-last)/1000)*6))renderer.shadowMap.needsUpdate=true
 let dt=cl((now-last)/1000,0,.18);last=now;clock+=dt
 for(let spec of specs)spec.tick(dt)
 tickTime(dt);tickHall(dt)
 motes.rotation.y=sin(clock*.1)*.035
 view(dt);annotations()
 WorksSound.update(dt,{...soundState,roll:S.era==='now'&&S.stage<3?Math.abs(S.bv):0,field:Math.abs(S.throat-lastThroat)/Math.max(dt,.01),clutch:S.throttle,tide:inFlood()?1-S.pastWater:0,shadeFit:S.shadeFit,cellFit:S.cellFit,eye:cam.position,forward:cam.getWorldDirection(V()),flow:water.visible?S.inlet*.1:0,power:Number(water.visible&&driven()),beam:S.era==='future'&&S.beamPower,heat:hot()?1:.22,walking,spin:Math.max(S.rpm,S.run||S.coreSpin>0?1:0),proofRate:S.fabricated&&S.coreSpin?Math.sqrt(2.5956/currentBuild().inertia):1,relay:focus===window.opticsIndex,archive:focus===window.archiveIndex,focus})
 lastThroat=S.throat;renderer.render(scene,cam)
 if(clock-lastSave>2&&!drag){lastSave=clock;save()}
 requestAnimationFrame(frame)
}
window.onpagehide=()=>{if(!replacing)save()}
S.boarded=false;S.run=false;S.throttle=S.beltL=S.beltR=S.glassDraw=S.rpm=S.dwell=0
zone();arrive()
if(window.storyHost){
 const host=window.storyHost
 document.body.classList.add('hosted')
 $('reset').hidden=true
 $('pause').hidden=false
 $('pause').onclick=()=>host.pause()
 const q=S.pose
 if(q?.era===S.era&&[q.x,q.z,q.pitch,q.yaw,q.zoom].every(Number.isFinite)&&valid(q.x,q.z)){
  eye.set(q.x,1.68,q.z);yaw=q.yaw;pitch=cl(q.pitch,-1.5,1.5);zoom=cl(q.zoom,1,5)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!window.halted)window.onblur()})
 save()
}
window.haltGame=on=>{
  if(on){
   window.halted=true;walkTo=null;window.onblur();$('nub').style.transform='';WorksSound.mute?.()
  }else{
   last=performance.now();window.halted=false;wakeAudio();speaker()
  }
 }
frame(last)
window.storyHost?.ready()
