'use strict'
// Same walking client for the standalone hall and an eligible ledger slot.
// Station pages only ever receive one scoped, revocable storage handle.
function walkHall({read,walk,enter,leave,sound=true,volatile=false}){
 const G=Gallery,A=Archive,root=document.createElement('section')
 root.id='shHall';root.innerHTML=hallUI
 const $=id=>root.querySelector('#sh'+id)
 const canvas=$('Scene'),pad=$('Pad'),view=$('View'),pages=$('Pages')
 const render=galleryArt(canvas,A),signal=new AbortController()
 const on=(node,name,fn,opts={})=>node.addEventListener(name,fn,{...opts,signal:signal.signal})
 let snap=read(),pose=G.restore(snap.hall||G.start()),s1,s2,dirty=false,force=true
 let lower
 function sync(){
  snap=read();lower=snap.lower||Lower.fresh()
  canvas.setAttribute('aria-label',lower.floor?'Lower acoustic gallery':'Upper acoustic gallery')
  s1=snap.mechanisms['SH-01'];s2=snap.mechanisms['SH-02']
  force=true
 }
 sync()
 document.body.classList.add('shWalking');document.body.append(root)
 let W,H,f,last=0,acc=0,clock=0,dist=0,frameId,painted=0,nextSave=0,held=null,locked=false
 let arc=null,active=null,stopped=false,audio=null,warning='',guideUntil=0,impact=0,foot=0
 let pulse=0,answered=false
 const keys=new Set(),fingers=new Set(),{min,max,abs,hypot,PI}=Math
 let note='The train crossed. I heard her take a breath.',expires=5
 const say=(text,seconds)=>{note=text;expires=clock+seconds}
 const level=$('Volume'),volumeKey='meridian.II.volume.1',buses=new WeakMap()
 try{level.value=localStorage.getItem(volumeKey)??'100'}catch{}
 function output(context){
  if(!buses.has(context)){
   const node=context.createGain()
   node.gain.value=(level.valueAsNumber/100)**2
   node.connect(context.destination);buses.set(context,node)
  }
  return buses.get(context)
 }
 function updateLevel(){
  level.style.setProperty('--fill',level.value+'%')
  level.setAttribute('aria-valuetext',level.value+' percent')
  if(audio)output(audio).gain.setTargetAtTime((level.valueAsNumber/100)**2,audio.currentTime,.012)
 }
 updateLevel()
 on(level,'input',()=>{
  try{localStorage.setItem(volumeKey,level.value)}catch{}
  updateLevel()
 })
 on(level,'change',()=>{wake();tone(406,.16,.033)})
 function refreshButtons(){
  $('Mute').textContent=sound?'◖))':'◖×'
  $('Exit').hidden=!leave
  $('Guide').hidden=!cue()
 }
 function fault(){
  warning='Save interrupted. Reopen the gallery to use the last secure position.'
  dirty=false;arc=null;cancel();$('Veil').style.opacity=0
 }
 function flush(){
  if(!dirty||warning)return !warning
  try{walk({...pose});dirty=false;nextSave=clock+.55;return true}
  catch{fault();return false}
 }
 // Keep the same air moving through the gallery and its inspection views.
 let draft,wall
 function perspective(close){
  if(!draft)return
  wall.frequency.setTargetAtTime(close?190:lower.floor?340:630,audio.currentTime,.19)
  draft.gain.setTargetAtTime(close?.024:lower.floor?.063:.044,audio.currentTime,.24)
 }
 function room(){
  const air=audio.createBufferSource(),buf=audio.createBuffer(1,144000,24000)
  const d=buf.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.72+.14*Math.sin(2*PI*i/d.length))
  air.buffer=buf;air.loop=true
  wall=audio.createBiquadFilter();wall.Q.value=.48
  draft=audio.createGain();draft.gain.value=0
  air.connect(wall).connect(draft).connect(output(audio))
  air.start();perspective(!!active)
 }
 function wake(){
  if(!sound||!window.AudioContext)return
  try{if(!audio){audio=new AudioContext();room()}audio.resume().catch(()=>{})}catch{audio=null;draft=null}
 }
 function tone(freq,len,gain,ratio=.53,delay=0){
  if(!audio||!sound)return
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*ratio,t+len)
  v.gain.setValueAtTime(.00001,t);v.gain.linearRampToValueAtTime(gain,t+.012)
  v.gain.exponentialRampToValueAtTime(.00001,t+len)
  o.connect(v).connect(output(audio));o.start(t);o.stop(t+len+.02)
 }
 // A short filtered heel and a delayed scuff leave the gallery's pitched
 // sounds exclusively for the resonators and their replies.
 const soles=[]
 function footfall(){
  if(!sound||!audio)return
  const index=Math.floor(Math.random()*5)
  if(!soles[index]){
   const b=audio.createBuffer(1,6000,24000),d=b.getChannelData(0)
   let heel=0,rub=0
   const offset=.063+.036*Math.random()
   for(let i=0;i<d.length;i++){
    const t=i/24000,x=t-offset
    heel+=.062*(Math.random()*2-1-heel)
    rub+=.235*(Math.random()*2-1-rub)
    d[i]=(heel*Math.min(1,t/.009)*Math.exp(-t/.041)
      +(x>0?(.36*heel+.075*rub)*Math.min(1,x/.022)*Math.exp(-x/.048):0))
      *Math.min(1,(d.length-i)/256)
   }
   soles[index]=b
  }
  const src=audio.createBufferSource(),gain=audio.createGain()
  src.buffer=soles[index];src.playbackRate.value=.94+Math.random()*.12
  gain.gain.value=.135+.045*Math.random()
  src.connect(gain).connect(output(audio));src.start()
 }
 function local(e){
  const r=canvas.getBoundingClientRect()
  return innerHeight>innerWidth?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]
 }
 function cancel(){
  held=null;keys.clear()
  pad.querySelector('b').style.transform=''
 }
 function resize(){
  cancel();flush()
  W=view.clientWidth;H=view.clientHeight
  const d=min(1.55,1250/W,720/H)
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
  f=max(W*.5,H*.84);force=true
 }
 const observer=new ResizeObserver(resize)
 observer.observe(view);resize()
 const pick=([x,y])=>G.pick(pose,(x-W/2)/f,(y-H/2)/f)
 const unlocked=()=>Lower.ready(lower,s1,s2)
 function offset(x,y=1.58,id){
  const {side,depth}=G.project(pose,x,id==='pod'?8:1.1)
  return [W*.5+f*side,H*.5+(G.eye-y)*f/depth,depth]
 }
 function cue(){
  if(lower.floor)return !lower.hatch.media?'drum':!s2.event?'lift':!lower.ear.relief?'rack':'lift'
  return G.cue(pose,s1,s2)||(unlocked()?'pod':'lift')
 }
 function update(patch){
  const next={...lower,...patch,revision:lower.revision+1}
  try{walk({...pose},next);sync()}catch(e){fault();throw e}
 }
 function stationStorage(key){
  const field=key==='SH-03'?'hatch':'ear'
  let closed=false
  function check(){if(closed||active?.key!==key)throw Error('Inactive station')}
  return {instrument:Lower,sources:Lower.sources(lower,s2),storage:{
   getItem(){check();return JSON.stringify(lower[field])},
   setItem(_,raw){check();update({[field]:JSON.parse(raw)})}
  },close(){closed=true}}
 }
 function available(id){
  if(id==='pod')return !lower.floor&&unlocked()
  if(id==='lift')return true
  if(lower.floor)return id==='drum'||id==='rack'
  return id==='rack'||id==='drum'||s2.parts[id].owner==='world'
 }
 function guide(){
  const id=cue(),el=$('Arrow')
  el.hidden=clock>=guideUntil||!id||!!arc||!pages.hidden
  if(el.hidden)return
  const target=G.work(id),[x,y,d]=offset(target[1],2.1,id)
  const visible=d>0&&G.ray(pose,(x-W/2)/f).wall.id===id
  const left=(d>0?x<W/2:x>W/2)
  if(!visible||x<34||x>W-34||y<60){
   el.style.left=(left?12:W-54)+'px';el.style.top=H*.46+'px'
   el.textContent=left?'←':'→'
   if(visible&&x>34&&x<W-34){el.style.left=x-11+'px';el.textContent='↓'}
  }else{
   el.textContent='↓';el.style.left=x-11+'px';el.style.top=y-34+Math.sin(clock*5)*4+'px'
  }
 }
 function journal(){
  const lines=[
   'I used to lift her so she could see over the sill. There are marks in the iron now, all the way up to my shoulder.',
   'Walk with the round pad. Drag the room to turn. Tap a fitting within reach. Back returns to where you stood.'
  ]
  lines.unshift(lower.floor?'LOWER GALLERY · Below the tide':'UPPER GALLERY · Above the tide')
  if(s1.complete)lines.push('There’s another strike on the paper. I never touched the hammer twice.')
  for(const part of A.journal(s2))lines.push((part.part==='liner'?'Split journal liner':'Sprung keeper')+' · '+(part.owner==='mounted'?'seated':'in hand'))
  if(s2.event)lines.push('I know that laugh. I don’t know the woman laughing.')
  lines.push('The cage between the machines joins both floors. Tap its brass plate within reach.')
  if(lower.hatch.media)lines.push('Pressure foil · 1912 · recovered')
  if(lower.ear.relief)lines.push(s1.complete?'The strip bears her second call. My pod is still on the upper landing.':'A second call. The tracing is still waiting upstairs.')
  if(volatile)lines.push('Session only. Storage is unavailable.')
  pages.querySelector('div').replaceChildren(...lines.map(v=>{
   const p=document.createElement('p');p.textContent=v;return p
  }))
  pages.hidden=false;pages.scrollTop=0
 }
 const priorClaim=window.claimMeridianStudy
 window.claimMeridianStudy=(win,key)=>{
  if(!active||active.frame.contentWindow!==win||active.key!==key)throw Error('Inactive gallery station')
  return {...active.lease,face:active.id,sound,output,leave:release,setSound:v=>{sound=v;if(v)wake();else audio?.suspend()}}
 }
 function release(){
  if(!active)return
  const {frame,lease,id}=active
  active=null;lease.close();frame.remove()
  last=acc=0;cancel();fingers.clear();locked=false
  sync();refreshButtons()
  if(sound){wake();perspective(false)}
  if(lower.ear.relief&&s1.complete)say('1912  ·  The second call is cut into the metal.',4)
  else if(s1.complete&&s2.event)say('She waited here. I was only gone a minute.',6)
  else if(!available(id))say('The worn metal is still warm.',2.7)
  if(snap.pendingReveal){
   warning='Presentation interrupted. Reopen the gallery to resume.'
   arc=null
  }else arc={id,time:0,back:true}
  force=true
 }
 function podLease(){
  let closed=false
  return {record:structuredClone(lower.pod||Lower.podStart()),imprint:lower.ear.relief.imprint.slice(),
   story:!!leave,close(){closed=true},
   save(value){
    if(closed||active?.id!=='pod'||warning||!unlocked())throw Error('Inactive return')
    Lower.transition(lower.pod,value)
    update({pod:structuredClone(value)})
   },
   finish(){
    if(closed||!leave||lower.pod?.phase!=='end')return
    closed=true;active.frame.remove();active=null;quit()
   }}
 }
 function inspect(id){
  if(id==='lift'){
   update({floor:1-lower.floor});refreshButtons()
   say(lower.floor?'Lower gallery  ·  The tide is inside the walls.':'Upper gallery  ·  The Sounding House',4)
   perspective(false);tone(86,.7,.056);arc={id,time:0,back:true};return
  }
  const key=id==='pod'?'MW-10':lower.floor?(id==='drum'?'SH-03':'SH-04'):G.station(id)
  if(!snap.pendingReveal&&(!available(id)||!G.reachable(pose,id)))return
  try{
   const lease=id==='pod'?podLease():lower.floor?stationStorage(key):enter(key),frame=document.createElement('iframe')
   frame.title=id==='pod'?'Meridian · Return to Now':lower.floor?(id==='drum'?'Pressure Coffin':'Listening Machine'):id==='drum'?'Suspended resonator':id==='rack'?'Recording archive':'Service bay'
   active={frame,lease,id,key};perspective(true)
   frame.srcdoc=hallStations[key];(lower.floor||id==='pod'?view:root).append(frame)
  }catch{active=null;fault()}
 }
 function select(id){
  if(!id||warning||!available(id)||!G.reachable(pose,id)||!flush())return
  arc={id,time:0,back:false};guideUntil=0;cancel()
  perspective(true)
 }
 function quit(){
  if(!leave||active||stopped)return
  flush();stopped=true
  signal.abort();observer.disconnect();cancelAnimationFrame(frameId)
  audio?.close();window.claimMeridianStudy=priorClaim
  if(window.hallProbe)delete window.hallProbe
  document.body.classList.remove('shWalking');root.remove();leave()
 }
 function command(target){
  if(target===$('Exit')){quit();return}
  if(target===$('Close')){pages.hidden=true;return}
  if(!pages.hidden)return
  if(target===$('Mute')){
   sound=!sound;refreshButtons()
   if(sound){wake();tone(406,.2,.04)}else audio?.suspend()
  }else if(target===$('Guide')){guideUntil=clock+5;guide()}
  else if(target===$('Book'))journal()
 }
 function steer(v){
  const radius=pad.offsetWidth/2
  const dx=(v[0]-pad.offsetLeft-radius)/radius,dy=(v[1]-pad.offsetTop-radius)/radius
  const len=hypot(dx,dy),scale=G.clamp((len-.1)/.62,0,1)/max(.001,len)
  held.right=dx*scale;held.forward=-dy*scale
  pad.querySelector('b').style.transform='translate('+held.right*radius*.52+'px,'+(-held.forward*radius*.52)+'px)'
 }
 on(root,'pointerdown',e=>{
  if(active||arc||stopped||e.target.closest('#shLevel'))return
  fingers.add(e.pointerId)
  if(fingers.size>1){locked=true;cancel();flush();return}
  const button=e.target.closest('button')
  if(locked||!pages.hidden&&!button)return
  const start=local(e),kind=button?'button':pad.contains(e.target)?'walk':'scene'
  if(kind!=='button'&&warning)return
  if(button!==$('Mute'))wake()
  const owner=button||root
  owner.setPointerCapture(e.pointerId)
  held={kind,start,button,prev:start,moved:false,id:e.pointerId,target:pick(start)}
  if(kind==='walk')steer(start)
 })
 on(root,'pointermove',e=>{
  if(!held||held.id!==e.pointerId||locked)return
  const v=local(e)
  if(held.kind==='walk'){steer(v);return}
  if(hypot(v[0]-held.start[0],v[1]-held.start[1])>12)held.moved=true
  if(held.kind==='scene'&&held.moved){
   pose={...pose,yaw:G.turn(pose.yaw-(v[0]-held.prev[0])*PI/W)}
   held.prev=v;dirty=force=true
  }
 })
 function up(e){
  if(!fingers.delete(e.pointerId))return
  const h=held;held=null
  if(!fingers.size)locked=false
  force=true
  pad.querySelector('b').style.transform=''
  flush()
  if(h&&h.id===e.pointerId&&e.type==='pointerup'&&!h.moved&&!locked){
   if(h.kind==='button'&&hypot(...local(e).map((n,i)=>n-h.start[i]))<=12)command(h.button)
   if(h.kind==='scene'&&pick(local(e))===h.target){
    if(h.target)select(h.target)
    else{
     const hit=G.ray(pose,(h.start[0]-W/2)/f)
     if(hit.wall.id&&available(hit.wall.id)&&!G.reachable(pose,hit.wall.id))say('Too far to reach.',1.5)
    }
   }
  }
 }
 for(const name of ['pointerup','pointercancel'])on(window,name,up,true)
 on(root,'lostpointercapture',e=>{if(held?.id===e.pointerId){cancel();flush()}})
 on(root,'click',e=>{if(!e.detail&&e.target.closest('button')&&!arc&&!active)command(e.target.closest('button'))})
 for(const name of ['wheel','gesturestart','gesturechange','contextmenu'])on(root,name,e=>e.preventDefault(),{passive:false})
 on(window,'keydown',e=>{
  if(active||arc||warning||!pages.hidden||e.ctrlKey||e.altKey||e.metaKey)return
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
   keys.add(e.code);wake();e.preventDefault()
  }
 })
 on(window,'keyup',e=>{keys.delete(e.code);if(!keys.size)flush()})
 function suspend(){cancel();flush();fingers.clear();locked=false;last=acc=0}
 on(window,'blur',suspend);on(window,'pagehide',suspend)
 on(document,'visibilitychange',()=>{
  suspend()
  if(document.hidden)audio?.suspend();else if(sound)audio?.resume()
 })
 const down=k=>Number(keys.has(k))
 function step(){
  clock+=1/60
  if(arc){arc.time+=1/60;return}
  if(locked)return
  if(clock-pulse>12&&pages.hidden){
   pulse=clock;answered=false;tone(89,.56,.12)
  }
  if(pulse&&!answered&&clock-pulse>=.68){
   answered=true
   for(const hz of [126,252,378])tone(hz,1.05,.023,.97)
  }
  if(!pages.hidden||warning||held?.kind==='scene'||held?.kind==='button')return
  const u=held?.right??(down('KeyD')-down('KeyA')),v=held?.forward??(down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown'))
  const rot=down('ArrowRight')-down('ArrowLeft')
  if(u||v||rot){
   const next=G.step(pose,u,v,rot),len=hypot(next.x-pose.x,next.z-pose.z)
   if(len||rot){
    pose=next;dirty=true;dist+=len
    if(dist>foot){foot=dist+.79+.092*Math.random();footfall()}
   }else if(clock>impact){
    impact=clock+.55;tone(81,.17,.06)
    pad.querySelector('b').animate([{boxShadow:'0 0 16px #ffac63'},{boxShadow:'none'}],260)
   }
  }
  if(clock>=nextSave)flush()
 }
 function frame(now){
  frameId=requestAnimationFrame(frame)
  if(active||document.hidden){last=0;return}
  acc+=last?min(4/60,(now-last)/1000):0;last=now
  const before=pose
  let prev=pose
  while(acc>=1/60){prev=pose;acc-=1/60;step()}
  const blend=acc*60
  let camera={x:prev.x+(pose.x-prev.x)*blend,z:prev.z+(pose.z-prev.z)*blend,
   yaw:prev.yaw+G.turn(pose.yaw-prev.yaw)*blend}
  if(arc){
   const f=min(1,(arc.time+acc)/.49),u=arc.back?1-f:f,t=u*u*(3-2*u)
   const aim=G.anchor(arc.id)
   camera={x:pose.x+(aim.x-pose.x)*t,z:pose.z+(aim.z-pose.z)*t,yaw:pose.yaw+G.turn(aim.yaw-pose.yaw)*t}
   $('Veil').style.opacity=G.clamp((u-.63)*2.7)
   if(f===1){
    const {id,back}=arc;arc=null;force=true
    $('Veil').style.opacity=0
    if(!back){inspect(id);if(active)return}
    perspective(false)
    camera=pose
   }
  }
  if(force||before!==pose||arc||now-painted>=85){
   render(camera,s1,s2,clock+acc,force&&painted===0,pulse,lower);force=false;painted=now
  }
  guide()
  $('Note').textContent=warning||(arc?'':clock<expires?note:clock<11?'Walk with the pad. Drag to look around.':volatile?'Session only · storage unavailable':'')
 }
 wake()
 refreshButtons()
 if(lower.pod&&lower.pod.phase!=='dock')inspect('pod')
 else if(lower.hatch.pending&&lower.floor)inspect('drum')
 else if(snap.pendingReveal)inspect(snap.pendingReveal==='SH-01'?'drum':'rack')
 frameId=requestAnimationFrame(frame)
 if(window.galleryProbe||location.search==='?probe')window.hallProbe=()=>({
  pose:{...pose},pad:[pad.offsetLeft+pad.offsetWidth/2,pad.offsetTop+pad.offsetHeight/2],
  active:active?.id,arc:!!arc,warning,width:W,height:H,clock,
  floor:lower.floor,bays:[...G.bays,G.work('lift'),G.work('pod')].map(([id,x])=>{
   const [u,v,d]=offset(x,G.eye,id)
   return {id,x:u,y:v,visible:d>0&&u>0&&u<W,eligible:available(id)&&pick([u,v])===id}
  })
 })
}
