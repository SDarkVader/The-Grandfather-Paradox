'use strict'
;(()=>{
 const host=parent.claimMeridianStudy(window,'MW-10')
 const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
 const {hypot,min,max,sin,cos,PI}=Math,clamp=v=>max(0,min(v,1)),tau=2*PI
 let s=host.record,drag=null,failed=false,k,left,top,dpr,seconds=0,last=0,elapsed=0,frame
 let audio,bus,foley,voice,clip,bell=-1,played=false,beat=-1
 const fingers=new Set()
 const movie=()=>s.phase==='flight'||s.phase==='call'
 function wake(){
  if(!host.sound||!window.AudioContext)return
  try{
   if(!audio){
    audio=new AudioContext();bus=host.output(audio)
    foley=mechanismAudio(audio,bus)
    const raw=atob('CALL_PCM'),buffer=audio.createBuffer(1,raw.length/2,12000),data=buffer.getChannelData(0)
    for(let j=0;j<data.length;j++)data[j]=((raw.charCodeAt(j*2)|raw.charCodeAt(j*2+1)<<8)<<16>>16)/32768
    clip=buffer
   }
   audio.resume().catch(()=>{})
  }catch{audio=null}
 }
 function strike(freq,amp,len,ratio=1,delay=0){
  if(!host.sound||!audio||!bus)return
  const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay
  o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*ratio,now+len)
  g.gain.setValueAtTime(.00001,now);g.gain.linearRampToValueAtTime(amp,now+.009)
  g.gain.exponentialRampToValueAtTime(.00001,now+len)
  o.connect(g).connect(bus);o.start(now);o.stop(now+len+.01)
 }
 function sound(){
  if(!host.sound||!audio||audio.state!=='running')return
  if(s.phase==='flight'){
   // The rush of air opens with the shutter. Each copper ring crossing
   // the focal plane excites the carriage in proportion to its relief.
   const n=Math.floor(elapsed*3.4),lift=clamp((elapsed-.58)/.96)*clamp((4.85-elapsed)/1.2)
   foley.airflow(213+804*lift,.14*lift+.056*clamp(1-elapsed/.94))
   if(n!==beat){
    beat=n
    const cut=host.imprint[(2*n)%32]/1000
    if(elapsed<.94)strike(147,.049,.27,.58)
    if(lift>0){
     strike(84+elapsed*14,lift*(.046+.034*cut),.5,.52)
     strike(363+99*cut,lift*.012,.23,.82)
    }
   }
  }else if(s.phase==='call'){
   // Telephone line opens before the voice and falls away afterwards.
   const line=clamp(elapsed/.32)*clamp((6.4-elapsed)/1.1)
   foley.airflow(1130,line*(elapsed<.56?.033:.012))
  }
  if(s.phase==='ring'&&elapsed%2.45<.92&&bell!==Math.floor(elapsed*9)){
   bell=Math.floor(elapsed*9)
   for(const f of [817,1258,2240])strike(f+(bell%2)*72,f>2000?.014:.031,.38)
  }
  if(s.phase==='call'&&!played&&elapsed>=.56&&clip&&elapsed-.56<clip.duration){
   played=true;voice=audio.createBufferSource();voice.buffer=clip
   voice.connect(bus);voice.start(0,elapsed-.56)
  }
 }
 function controls(){
  $('sound').textContent=host.sound?'◖))':'◖×'
  $('sound').hidden=s.phase==='end'
  $('back').hidden=s.phase!=='dock'
  $('skip').hidden=!movie()||failed
  $('shelf').hidden=!host.story||s.phase!=='end'
  canvas.setAttribute('aria-label',s.phase==='dock'?'Meridian return carriage':'The Empty House · 1890')
 }
 function save(next){
  if(failed)return
  try{host.save(next)}
  catch{
   failed=true;document.querySelector('output').value='Save interrupted. Reopen the last saved journey.'
   controls();return
  }
  if(s.phase!==next.phase){
   foley?.airflow(240,0)
   elapsed=0
   if(voice){voice.stop();voice=null}
   if(next.phase==='call')strike(374,.036,.125,.53)
   else if(next.phase==='end')strike(218,.025,.28,.64)
   else strike(108,.082,.46,.5)
  }
  s=next;controls()
 }
 function finish(){
  if(movie())save({...s,phase:s.phase==='flight'?'house':'end'})
 }
 function close(){cancelAnimationFrame(frame);audio?.close()}
 $('sound').onclick=()=>{
  if(fingers.size)return
  host.sound=!host.sound;host.setSound(host.sound);controls()
  if(host.sound)wake()
  else{
   if(voice){voice.stop();voice=null;played=false}
   audio?.close();audio=bus=foley=clip=null
  }
 }
 $('skip').onclick=()=>{if(!fingers.size)finish()}
 $('back').onclick=()=>{if(!fingers.size&&s.phase==='dock'){close();host.leave()}}
 $('shelf').onclick=()=>{if(s.phase==='end'){close();host.finish()}}
 function resize(){
  drag=null;dpr=min(devicePixelRatio||1,2,1800/innerWidth)
  canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr)
  k=min(innerWidth/1000,innerHeight/600);left=(innerWidth-1000*k)/2;top=(innerHeight-600*k)/2
  c.setTransform(k*dpr,0,0,k*dpr,left*dpr,top*dpr)
 }
 const position=e=>[(e.clientX-left)/k,(e.clientY-top)/k]
 function grip(){
  if(s.phase==='house')return ['object',330,400-180*s.object,0,-180,80]
  if(s.phase==='ring')return ['receiver',746,277,0,0,88]
  if(s.phase!=='dock')return null
  if(s.canopy<1)return ['canopy',500,420-308*s.canopy,0,-308,85]
  if(s.wrap<1)return ['wrap',280+275*s.wrap,315,275,0,48]
  return ['lever',790,222+190*s.lever,0,190,64]
 }
 canvas.onpointerdown=e=>{
  wake();canvas.setPointerCapture(e.pointerId);fingers.add(e.pointerId)
  if(fingers.size!==1||failed){drag=null;return}
  const g=grip()
  if(!g)return
  const [name,x,y,u,v,w]=g,[a,b]=position(e),r=max(41,23/k)
  if(Math.abs(a-x)>max(w,r)||Math.abs(b-y)>r)return
  drag={id:e.pointerId,name,a,b,u,v,value:s[name],tick:Math.round(10*s[name])}
  strike(319,.032,.13,.67)
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return
  const {a,b,u,v,name}=drag,[x,y]=position(e)
  if(name==='receiver'){
   if(hypot(x-a,y-b)*k>14)drag=null
   return
  }
  const value=clamp(s[name]+((x-a)*u+(y-b)*v)/(u*u+v*v))
  drag.value=value
  const tick=Math.round(value*10)
  if(tick!==drag.tick){strike(240+tick*12,.024,.096,.58);drag.tick=tick}
 }
 canvas.onpointermove=move
 canvas.onpointerup=e=>{
  move(e)
  if(!fingers.delete(e.pointerId)||!drag||drag.id!==e.pointerId)return
  const {name,value}=drag;drag=null
  if(name==='receiver'){save({...s,phase:'call'});return}
  if(Math.abs(value-s[name])<.006)return
  const next={...s,[name]:value>.965?1:value<.02?0:value}
  if(next.lever===1&&name==='lever')next.phase='flight'
  if(next.object===1)next.phase='ring'
  if(next[name]===1){strike(155,.11,.31,.5);strike(830,.025,.21,.94,.052)}
  save(next)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(fingers.delete(e.pointerId))drag=null}
 function cancel(){drag=null;fingers.clear();last=0}
 window.onresize=resize;window.onblur=cancel
 document.onvisibilitychange=()=>{cancel();if(document.hidden)audio?.suspend();else if(host.sound)audio?.resume().catch(()=>{})}
 for(const type of ['wheel','gesturestart','gesturechange','contextmenu'])window.addEventListener(type,e=>e.preventDefault(),{passive:false})
 function caption(t,y=558,size=27,color='#fae8c4'){
  c.save();c.font=size+'px Georgia';c.textAlign='center';c.shadowColor='#000';c.shadowBlur=8;c.fillStyle=color;c.fillText(t,500,y);c.restore()
 }
 function transit(){
  const t=elapsed
  if(t<1.55)paintCradle(c,{...s,canopy:1-clamp(t/.94)},host.imprint,seconds)
  if(t>3.65)paintHouse(c,{...s,phase:'house'},host.imprint,seconds,0)
  c.save();c.globalAlpha=clamp((t-.58)/.96)*clamp((4.85-t)/1.2)
  const tunnel=c.createRadialGradient(500,300,2,500,300,565)
  tunnel.addColorStop(0,'#fff3ce');tunnel.addColorStop(.035,'#85c8c3');tunnel.addColorStop(.20,'#143947');tunnel.addColorStop(1,'#02080e')
  c.fillStyle=tunnel;c.fillRect(0,0,1000,600)
  c.translate(500,300)
  // Rings cross a fixed focal plane. The copper cuts carry the same relief.
  for(let j=11;j>=0;j--){
   const z=(j+1-(t*3.4)%1),r=289/z
   c.save();c.rotate(j*.097+t*.37)
   c.lineWidth=r*.043;c.strokeStyle='#060d17';c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   c.lineWidth=r*.009;c.strokeStyle='#81c7c5';c.stroke()
   for(const v of host.imprint){
    c.rotate(tau/32);c.fillStyle='#f2c58f';c.fillRect(r*.945,0,r*(.028+v*.00019),r*.025)
   }
   c.restore()
  }
  c.restore()
 }
 function draw(){
  const current=drag&&drag.name!=='receiver'?{...s,[drag.name]:drag.value}:s
  c.save();c.beginPath();c.rect(0,0,1000,600);c.clip()
  if(s.phase==='dock')paintCradle(c,current,host.imprint,seconds)
  else if(s.phase==='flight')transit()
  else{
   paintHouse(c,current,host.imprint,seconds,elapsed)
   if(s.phase==='house')caption('1 8 9 0     /     T H E   E M P T Y   H O U S E',561,23)
   if(s.phase==='call'&&elapsed>.56&&elapsed<4.65)caption(elapsed<2.59?'“Dad? I kept your ticket.”':'“I am older than you now.”',558,30)
   if(s.phase==='end'){
    caption('The train crossed.  Her ticket is still warm.',542,27)
    caption('C H A P T E R   I I     /     1 8 9 0',582,18,'#a0c1b9')
   }
  }
  c.restore()
 }
 function loop(now){
  frame=requestAnimationFrame(loop)
  if(document.hidden)return
  const dt=last?min(.1,(now-last)/1000):0;last=now
  seconds+=dt;elapsed+=dt
  if(!failed&&movie()&&elapsed>=(s.phase==='flight'?5:7))finish()
  sound();draw()
 }
 if(movie()||s.phase==='ring')wake()
 resize();controls();draw();frame=requestAnimationFrame(loop)
})()
