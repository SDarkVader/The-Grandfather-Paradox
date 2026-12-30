// One transport across the launcher and both game frames. A cold web
// launch may require a gesture. Android permits playback from launch.
function titleRoom(landing){
 const score=new Audio('data:audio/mpeg;base64,@SCORE@')
 score.loop=true
 let pending=false,blocked=false
 function sync(event){
  const later=window.foldHost
  const title=!frame&&!later
  const gain=title?.51:later?(later.musicLevel??.42)*.52:.23
  if(document.hidden||!library.sound||paused||!gain){
   score.pause();return
  }
  // The title reprises the opening phrase. Let it continue into the game.
  if(title&&score.currentTime>=26)score.currentTime=0
  score.volume=gain*(title?Math.min(1,Math.max(0,(26-score.currentTime)/2)):1)
  if(event?.isTrusted)blocked=false
  if(score.paused&&!pending&&!blocked){
   pending=true
   score.play().catch(e=>{blocked=e.name==='NotAllowedError'}).finally(()=>pending=false)
  }
 }
 for(const e of ['pointerdown','touchend','keydown','visibilitychange'])document.addEventListener(e,sync,{capture:true,passive:true})
 setInterval(sync,150)
 return {sync}
}
// No extra time travel controls on the title. Reflect only the current save.
// Keep outcomes concealed until a crossing has actually been witnessed.
function backdrop(s){
 if(!s)return 'pod'
 if(s.era==='future')return 'glass'
 if(s.era==='home')return 'crossing'
 if(s.era==='past')return 'well'
 if(s.cycle&&s.records?.at(-1)?.wet&&!s.fabricated)return 'well'
 return s.canopyFit||s.coreFit?'pod':'works'
}
function illuminate(){
 const canvas=el('clock'),ctx=canvas.getContext('2d'),pi=Math.PI
 const scene=el('scene'),landing=el('landing')
 const room=titleRoom(landing)
 const plates={pod:[1600,761,.525,.5],glass:[1600,761,.5,.5],works:[1600,1067,.81,.47],
  well:[1600,900,.5,.5],crossing:[1672,941,.72,.48]}
 let raf,last=0,scale,x,y,bay,state,cleared
 function select(){
  state=playing()?.state||null
  const next=backdrop(state)
  cleared=!!(state?.records?.at(-1)?.witnessed&&state.records.at(-1).outcome==='saved')
  landing.classList.toggle('cleared',cleared)
  el('year').textContent=state?eras[state.era]:'03:16:57'
  el('place').textContent=state?progress(state):'Meridian Works'
  if(bay===next)return
  bay=next
  scene.src=BAYS[bay]
  landing.dataset.bay=bay
  const [w,h,px,py]=plates[bay]
  scene.style.objectPosition=(100*px)+'% '+(100*py)+'%'
  fit()
 }
 function fit(){
  const [w,h,px,py]=plates[bay]
  scale=Math.max(canvas.width/w,canvas.height/h)
  x=(canvas.width-w*scale)*px
  y=(canvas.height-h*scale)*py
 }
 function size(){
  const {width:w,height:h}=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,2.5,Math.sqrt(2120000/Math.max(w*h,1)))
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  loop(true)
 }
 function glow(x,y,r,c,a,stretch=1){
  ctx.save();ctx.translate(x,y);ctx.scale(stretch,1)
  const g=ctx.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,'rgba('+c+','+a+')');g.addColorStop(1,'rgba('+c+',0)')
  ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
 }
 function paint(t){

  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(scale,0,0,scale,x,y);ctx.globalCompositeOperation='screen'
  const gold='255,128,22',ice='87,226,255'
  // A thin wake runs out from the well or a leaking survey chamber.
  function water(cx,cy,w,h){
   for(let i=0;i<44;i++){
    const k=(i*.271+t*.12)%1,px=cx+Math.sin(i*128)*w*.9,py=cy+k*h
    const alpha=Math.sin(k*pi)*.53
    ctx.beginPath();ctx.ellipse(px,py,12+51*k,1+6*k,0,0.3,2.7)
    ctx.strokeStyle='rgba(95,230,255,'+alpha+')';ctx.lineWidth=1.4;ctx.stroke()
    glow(px,py+4,3,ice,.32*alpha,8)
   }
   for(let i=0;i<5;i++){
    const k=(t*.23+i*.2)%1
    ctx.beginPath();ctx.ellipse(cx,cy+25,w*(.16+.39*k),h*(.13+.39*k),0,0,2*pi)
    ctx.lineWidth=2;ctx.strokeStyle='rgba(114,249,255,'+(.55*(1-k))+')';ctx.stroke()
   }
  }
  if(bay==='well'){
   water(822,583,810,203)
   for(const [xx,yy] of [[552,270],[149,303],[1449,414],[488,175]]){
    for(let i=0;i<5;i++)glow(xx,yy+i*19,13,ice,.19+.16*Math.sin(i-4*t))
   }
   glow(815,464,66,gold,.28+.19*Math.sin(2*t))
   return
  }
  if(bay==='glass'){
   const {hot,wet,late}=state.incident||{}
   const heat=hot&&!state.cellFit
   const fault=late&&!state.beamPower
   if(heat){
    glow(299,98,820,'255,80,12',.83,1.4)
    glow(784,427,298,'255,61,4',.46+.2*Math.sin(t*3))
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#de430425';ctx.fillRect(0,0,1600,761);ctx.globalCompositeOperation='screen'
   }
   if(wet&&!state.futureDry){
    ctx.globalCompositeOperation='source-over'
    const wash=ctx.createLinearGradient(0,535,0,741)
    wash.addColorStop(0,'#004d6400');wash.addColorStop(.37,'#00586fab');wash.addColorStop(1,'#072831ed')
    ctx.fillStyle=wash;ctx.fillRect(0,535,1600,226);ctx.globalCompositeOperation='screen'
    water(800,574,814,170)
   }
   for(let i=-1;i<=1;i+=2){
    const u=(t*.36)%1
    glow(800+i*(90+125*u),79+176*u,42,ice,Math.sin(pi*u)*.9)
    glow(800+i*106,364,60,fault?gold:ice,fault?Math.max(0,Math.sin(t*5)):.38)
   }
   return
  }
  if(bay==='works'){
   for(let j=0;j<8;j++)for(let i=0;i<6;i++){
    const u=(j*3+i*13+Math.floor(t*.85))%19
    if(u<3)glow(79+41*i,66+j*44+i*10,23,gold,.76-u*.23)
   }
   glow(1127,330,156,gold,.4+.09*Math.sin(t*6))
   glow(1230,596,159,gold,.22+.09*Math.sin(t*3))
   for(let i=0;i<43;i++){
    const u=(i*.23+t*.12)%1
    glow(310+(i*377)%1121+13*Math.cos(i+u*4),859-u*630,2+i%3,gold,.68*Math.sin(pi*u))
   }
   return
  }
  if(bay==='crossing'){
   const cx=1196,cy=371
   for(let i=0;i<3;i++){
    const a=2*pi*(i/3+t*.037)
    glow(cx+314*Math.cos(a),cy+314*Math.sin(a),33,cleared?ice:gold,.64)
   }
   glow(1323,462,171,gold,.36+.09*Math.sin(t*1.5))
   return
  }
  for(let i=0;i<2;i++){
   const u=(t*.2+i*.4)%1,dx=663+355*u
   const dy=528+15*Math.sin(u*5)-67/(1+Math.exp(-18*(u-.56)))+i*24
   glow(dx,dy,35,i?gold:ice,.6*Math.sin(u*pi),1.7)
   glow(dx,dy,8,i?gold:ice,.91*Math.sin(u*pi),1.3)
  }
  glow(748,388,108,ice,.11+.09*Math.sin(1.76*t))
  glow(760,279,65,gold,.25+.13*Math.cos(3*t))
  glow(1110,280,100,gold,.16+.08*Math.cos(1.5*t))
  for(let k=0;k<6;k++){
   const a=t*.38+k*.21
   glow(840+414*Math.cos(a),646+69*Math.sin(a),11,ice,(.45-.065*k)*Math.max(0,Math.sin(a)),2)
  }
  for(let i=0;i<51;i++){
   const a=(t*.05+i*.131)%1
   glow(394+(i*353)%900+Math.sin(a*pi*2)*19,667-520*a,1+i%3,i%2?ice:gold,.6*Math.sin(pi*a))
  }
  // Brief intermittent welding sparks, launched from the lifted fairing.
  const cycle=t%7.7
  if(cycle<1.65){
   const freq=Math.max(0,Math.sin(cycle*34))
   glow(1070,318,62,ice,cycle<.79?freq*.72:0)
   for(let i=1;i<=36;i++){
    const u=cycle-i*.021
    if(u<0||u>.85)continue
    const a=i*2.33,v=48+4*i,dx=Math.sin(a)*v,dz=Math.cos(a)*v*.55
    const px=1070+dx*u,py=318+dz*u+266*u*u
    glow(px,py,4,gold,(1-u)*.9)
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-dx*.023,py-(dz+532*u)*.023)
    ctx.strokeStyle='rgba(255,196,91,'+(1-u)+')';ctx.stroke()
   }
  }
 }
 function draw(ms){
  if(ms-last>=45){paint(ms*.001);last=ms}
  raf=requestAnimationFrame(draw)
 }
 function loop(reset){
  cancelAnimationFrame(raf)
  document.body.classList.toggle('still',!library.motion)
  room.sync()
  if(document.hidden||frame)return
  select();fit()
  if(reset||!library.motion)paint(library.motion?performance.now()*.001:0)
  if(library.motion)raf=requestAnimationFrame(draw)
 }
 new ResizeObserver(size).observe(canvas)
 document.addEventListener('visibilitychange',()=>loop(true))
 size()
 return loop
}
