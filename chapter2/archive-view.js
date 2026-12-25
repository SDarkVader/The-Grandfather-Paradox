'use strict'
;(()=>{
 const A=Archive,T=THREE,$=id=>document.getElementById(id)
 const canvas=document.querySelector('canvas'),main=canvas.parentNode,msg=document.querySelector('output')
 const ctx=canvas.getContext('2d',{alpha:false})
 const origin={rack:[0,0],bed:[0,3.65],liner:[-5.08,0],keeper:[5.08,0]}
 const draw=archiveArt(ctx,A,origin),key='meridian.II.SH02.study.v1'
 const cam=new T.OrthographicCamera(-1,1,1,-1,.01,20),ray=new T.Raycaster()
 const plane=new T.Plane(new T.Vector3(0,0,1),0)
 let W,H,D,k,view,transition,pose=0,face='',quiet=false,audio,warning='',cue=false
 let note="",until=0,store,s,clock=0,reveal=0,drag=null,suppress=false,acc=0,last=0,settled=false
 const fingers=new Set()
 try{
  store=A.checkpoint(localStorage,key);s=store.read()
  if(!s.revision)store.write(s)
 }catch{
  s=store?.read()||A.initial()
  warning='Archive unavailable. Check storage and reopen. Your crossing is safe.'
 }
 if(s.pendingReveal)face='rack'
 else if(s.event)reveal=4
 function save(){
  try{store.write(s);return true}
  catch{
   s=store.read();drag=null
   warning='Save interrupted. Reopen the archive to resume the last secure position.'
   return false
  }
 }
 function sound(f,d=.16,volume=.04,drop=.56,delay=0){
  if(quiet||!audio)return
  const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay
  o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(f*drop,now+d)
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.007)
  g.gain.exponentialRampToValueAtTime(.0001,now+d)
  o.connect(g).connect(audio.destination);o.start(now);o.stop(now+d+.01)
 }
 function click(){sound(355);sound(792,.28,.016,.89,.036)}
 // A breath on wax, not recorded speech. One turn of the durable
 // amplitude profile gates two resonances of a cracked reed.
 let reed=null
 function ringOut(){
  if(!audio||quiet)return
  const t=audio.currentTime,curve=A.recording(s).envelope
  const o=audio.createOscillator(),g=audio.createGain()
  reed=o;o.type='sawtooth'
  for(const [i,level] of curve.entries()){
   o.frequency.linearRampToValueAtTime(158+71*level+4*Math.sin(i*3),t+i*.1)
   g.gain.linearRampToValueAtTime(.048*level,t+i*.1)
  }
  for(const hz of [615,1350]){
   const f=audio.createBiquadFilter()
   f.type='bandpass';f.frequency.value=hz;f.Q.value=5
   o.connect(f).connect(g)
  }
  g.connect(audio.destination);o.start(t);o.stop(t+3.2)
  o.onended=()=>{reed=null}
 }
 function frameFor(active){
  const [x,y]=origin[active]||[pose*.4,.76]
  const wide=active==='rack'?6.6:active==='bed'?6.23:active?4.9:14.7
  const tall=active==='rack'?3.58:active?3.7:8.1
  const left=parseFloat(getComputedStyle($('back')).left)||0,right=parseFloat(getComputedStyle($('sound')).right)||0
  const w=Math.max(wide*W/Math.max(W-left-right,1),tall*W/Math.max(H-16,1))
  return {x:x+(active==='rack'?.24:0)+(right-left)*w/(2*W),y,w}
 }
 function project(x,y){
  const v=new T.Vector3(x,-y,0).project(cam)
  return [(1+v.x)*W*.5,(1-v.y)*H*.5]
 }
 function point([x,y]){
  ray.setFromCamera(new T.Vector2(2*x/W-1,1-2*y/H),cam)
  const a=ray.ray.intersectPlane(plane,new T.Vector3())
  return [a.x,-a.y]
 }
 function local(e){
  const r=canvas.getBoundingClientRect()
  return innerHeight>innerWidth?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]
 }
 function targets(){
  if(!settled||s.pendingReveal||warning||!$('book').hidden)return []
  if(!face)return Object.entries(origin).map(([id,[x,y]])=>({
   id,x,y,kind:'select',w:id==='rack'||id==='bed'?2.58:1.4,h:1.5
  }))
  const [u,v]=origin[face]
  return A.grips(s,face).map(g=>({...g,x:g.x+u,y:g.y+v,cx:g.cx+u,cy:g.cy+v}))
 }
 function pick(p){
  const [x,y]=point(p)
  // Orthographic front layer: jaws and covers withhold occluded grips
  // in the model. The nearest visible boss owns overlapping touch halos.
  return targets().map(g=>({g,d:Math.hypot(x-g.x,y-g.y)}))
   .filter(({g,d})=>g.w?Math.abs(x-g.x)<=g.w&&Math.abs(y-g.y)<=g.h:d<=Math.max(g.r,22/k))
   .sort((a,b)=>a.d-b.d)[0]?.g
 }
 function aim(next){
  if(drag||s.pendingReveal)return
  transition={before:view,t:0};face=next;settled=false;cue=false;click()
  ui()
 }
 function ui(){
  const playing=s.pendingReveal,free=!playing&&$('book').hidden
  for(const name of ['back','sound','journal'])$(name).hidden=!free
  $('skip').hidden=!playing
  $('back').textContent=face?'←':'‹ Resonator'
  $('prev').hidden=$('next').hidden=!free||!!face
  $('switch').hidden=!free||!['bed','rack'].includes(face)
  $('switch').textContent=face==='rack'?'Bearings':'Archive'
  $('cue').hidden=!free||!!s.event||!!face
 }
 function finish(){
  if(A.acknowledge(s)&&save()){reed?.stop();reveal=4;ui()}
 }
 function action(id){
  if(drag||suppress||fingers.size||!settled)return
  if(s.pendingReveal){if(id==='skip'&&!warning)finish();return}
  if(id==='close'){$('book').hidden=true;ui();return}
  if(!$('book').hidden)return
  if(id==='sound'){
   quiet=!quiet
   $('sound').textContent=quiet?'◖×':'◖))'
   if(quiet)audio?.suspend();else audio?.resume()
  }else if(id==='back'){
   if(face)aim('')
   else location.href='station.html'
  }else if(id==='prev'||id==='next'){
   pose=id==='prev'?-1:1;aim('')
  }else if(id==='switch')aim(face==='bed'?'rack':'bed')
  else if(id==='cue')cue=!cue
  else if(id==='journal'){
   const notes=['The crossing held. Her voice was still a child’s when the line went dead.']
   for(const {part,owner} of A.journal(s)){
    const name=part==='liner'?'Split journal liner · three scores':'Sprung keeper · bent tips'
    notes.push(name+' — '+(owner==='mounted'?'seated':'in hand'))
   }
   if(s.event)notes.push('Wax, 1912. The same laugh. Twenty years older.')
   $('book').querySelector('div').replaceChildren(...notes.map(n=>{
    const p=document.createElement('p');p.textContent=n;return p
   }))
   $('book').hidden=false;ui()
  }
 }
 // Use the captured release, not a browser-synthesized click after a drag.
 let button=null
 for(const b of document.querySelectorAll('button')){
  b.onpointerdown=e=>{
   if(fingers.size!==1||suppress||!settled)return
   b.setPointerCapture(e.pointerId)
   button={b,id:e.pointerId,p:local(e)}
  }
  b.onpointerup=e=>{
   const owner=button;button=null
   if(owner?.id===e.pointerId&&owner.b===b&&Math.hypot(...local(e).map((n,i)=>n-owner.p[i]))<=12)action(b.id)
  }
  b.onlostpointercapture=b.onpointercancel=()=>{button=null}
  b.onclick=e=>{if(e.detail===0)action(b.id)}
 }
 function resize(){
  drag=null;W=main.clientWidth;H=main.clientHeight;D=Math.min(devicePixelRatio,2)
  canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)
  transition=null;settled=true;updateCamera(0)
 }
 function updateCamera(dt){
  view=frameFor(face)
  if(transition){
   const tr=transition
   tr.t=A.clamp(tr.t+dt/.43)
   const f=tr.t*tr.t*(3-2*tr.t)
   for(const n of ['x','y','w'])view[n]=tr.before[n]+(view[n]-tr.before[n])*f
   if(tr.t===1){transition=null;settled=true;view=frameFor(face)}
  }
  k=W/view.w
  cam.position.set(view.x,-view.y,6)
  cam.right=-(cam.left=-W/(2*k));cam.top=-(cam.bottom=-H/(2*k))
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 ui();resize();new ResizeObserver(resize).observe(main)
 const theta=(g,[x,y])=>Math.atan2(y-g.cy,x-g.cx)
 document.addEventListener('pointerdown',e=>{
  fingers.add(e.pointerId)
  if(fingers.size>1){suppress=true;button=null;drag=null;return}
  if(!quiet&&window.AudioContext&&!s.pendingReveal&&e.target!==$('sound')){
   try{audio??=new AudioContext();audio.resume()}catch{audio=null}
  }
  if(e.target!==canvas||suppress)return
  canvas.setPointerCapture(e.pointerId)
  const p=local(e),g=pick(p)
  if(!g)return
  const start=point(p)
  drag={g,p,start,prev:start,id:e.pointerId,t:theta(g,start),moved:false,
   to:s.dog&&g.kind==='sled'?s.dog.to:null}
 },true)
 function move(e){
  const z=drag
  if(!z||z.id!==e.pointerId||suppress)return
  const {g}=z,p=local(e),v=point(p)
  if(!z.moved&&Math.hypot(p[0]-z.p[0],p[1]-z.p[1])<(g.kind==="select"?12:6))return
  z.moved=true
  const x=v[0]-z.prev[0],y=v[1]-z.prev[1]
  z.prev=v
  if(g.kind==='select')return
  if(g.kind==='sled'){
   if(z.to===null){
    const a=Math.abs(x)>=Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]
    z.to=A.neighbours(g.i).find(j=>A.axis(g.i,j).every((n,l)=>n===a[l]))
    if(z.to===undefined){drag=null;return}
   }
   const [u,w]=A.axis(g.i,z.to),was=A.contact(s),prior=s.dog?.travel||0
   const delta=x*u+y*w
   if(!A.drive(s,g.i,z.to,delta))return
   // Fine end detents pull through the last few millimetres. Always
   // re-sweep the remaining stroke; a lip never jumps a hard obstacle.
   if(s.dog&&!A.contact(s)){
    if(delta>0&&s.dog.travel>A.pitch-.025)A.drive(s,g.i,z.to,.025)
    if(delta<0&&s.dog.travel<.025)A.drive(s,g.i,z.to,-.025)
   }
   if(!save())return
   if(!s.dog){
    drag=null;click()
    if(s.event){reveal=0;ringOut();ui()}
   }else if(!was&&A.contact(s)){sound(116,.37,.13);sound(783,.21,.027)}
   else if(Math.floor(prior*12)!==Math.floor(s.dog.travel*12))sound(212,.069,.028)
  }else{
   let dq=(x*g.u+y*g.v)/(g.u*g.u+g.v*g.v)
   if(g.arc){
    const t=theta(g,v),diff=t-z.t
    z.t=t;dq=Math.atan2(Math.sin(diff),Math.cos(diff))/g.arc
   }
   const old=s.parts[g.p][g.kind]
   let q=A.clamp(old+dq)
   if(q>.976&&dq>0)q=1
   if(q===old||!A.movePart(s,face,g.id,q)||!save())return
   if(q===1){
    drag=null;click()
    if(g.kind!=='cover'){
     note=(g.p==='liner'?'Split journal liner':'Sprung keeper')+(g.kind==='fit'?' · seated':' · in hand')
     until=clock+2.15
    }
   }
   else if(Math.floor(old*10)!==Math.floor(q*10))sound(g.arc?446:176,.11,.027)
  }
 }
 canvas.onpointermove=move
 function release(e){
  if(!fingers.delete(e.pointerId))return
  if(drag?.id===e.pointerId){
   const z=drag;drag=null
   if(e.type==='pointerup'&&!suppress&&!z.moved&&z.g.kind==='select'&&
    pick(local(e))?.id===z.g.id&&Math.hypot(...local(e).map((n,i)=>n-z.p[i]))<12)aim(z.g.id)
  }
  if(!fingers.size)suppress=false
 }
 for(const name of ['pointerup','pointercancel'])document.addEventListener(name,release,true)
 canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
 document.addEventListener('visibilitychange',()=>{
  drag=null;last=0;fingers.clear();suppress=false
  if(document.hidden)audio?.suspend();else if(!quiet)audio?.resume()
 })
 for(const name of ['wheel','gesturestart','gesturechange','contextmenu'])
  document.addEventListener(name,e=>e.preventDefault(),{passive:false})
 function render(now){
  requestAnimationFrame(render)
  if(document.hidden)return
  const dt=last?Math.min((now-last)*.001,4/60):0;last=now
  acc+=dt
  let dirty=false
  while(acc>=1/60){
   acc-=1/60;clock+=1/60
   if(!warning&&A.step(s,drag?.g.kind==='sled'))dirty=true
   if(s.pendingReveal&&!warning){
    reveal+=1/60
    if(reveal>=4)finish()
   }
  }
  if(dirty)save()
  updateCamera(dt)
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle='#031019';ctx.fillRect(0,0,W,H)
  ctx.save();ctx.translate(...project(0,0));ctx.scale(k/100,k/100)
  draw(s,clock+acc,A.clamp((reveal+acc-.12)/1.4))
  ctx.restore()
  const vignette=ctx.createRadialGradient(W/2,H/2,H*.27,W/2,H/2,Math.hypot(W,H)/2)
  vignette.addColorStop(0,'#00101800');vignette.addColorStop(1,'#010810b5')
  ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H)
  if(cue&&!face&&!s.event){
   const [x,y]=project(0,-1.54)
   ctx.fillStyle='white';ctx.font='bold 27px Georgia';ctx.textAlign='center'
   ctx.fillText('↓',x,y+3*Math.sin(clock*4))
  }
  msg.textContent=warning||(clock<until&&!s.event?note:s.event&&face==='rack'&&reveal>1.35?'Her laugh. Twenty years older.':
   !face&&clock<6?'The train crossed. She kept calling.':'')
 }
 requestAnimationFrame(render)
 // Read-only projection probe, only on the development test URL.
 if(location.search==='?probe'||window.archiveProbe)window.projection=()=>({face,pose,settled,k,centre:[view.x,view.y],
  grips:targets().map(g=>({id:g.id,xy:project(g.x,g.y),r:Math.max(g.r*k||0,22),
   pivot:g.arc?project(g.cx,g.cy):null})),phase:reveal})
})()
