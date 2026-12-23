// Coordinates are in the artwork's 1672 × 941 plane. Match the CSS cover
// crop exactly, including when a phone switches from portrait to landscape.
function illuminate(){
 const canvas=el('clock'),ctx=canvas.getContext('2d'),pi=Math.PI
 const dust=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random()])
 let raf,last=0,scale,x,y
 function size(){
  let {width:w,height:h}=canvas.getBoundingClientRect()
  const d=Math.min(devicePixelRatio,1.6)
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  scale=Math.max(canvas.width/1672,canvas.height/941)
  x=(canvas.width-scale*1672)*(matchMedia('(max-aspect-ratio:1/1)').matches?.84:.74)
  y=(canvas.height-scale*941)/2
  loop(true)
 }
 function glow(x,y,r,c,a,stretch=1){
  ctx.save();ctx.translate(x,y);ctx.scale(stretch,1)
  let g=ctx.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,'rgba('+c+','+a+')');g.addColorStop(1,'rgba('+c+',0)')
  ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
 }
 function paint(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(scale,0,0,scale,x,y);ctx.globalCompositeOperation='screen'
  const gold='255,171,53',ice='168,215,255'
  const fire=.76+.1*Math.sin(t*3.3)+.08*Math.cos(t*6.24)+.06*Math.sin(12.7*t)
  glow(985,583,94,gold,.59*fire);glow(985,583,33,gold,fire)
  glow(1001,812,54,gold,.34*fire,.69)
  glow(1345,344,164,gold,.14+.06*Math.cos(t*.82))
  // Clockwork escapement. Most of a second is spent on the detent.
  const f=(t%1),a=(Math.floor(t)+1-Math.pow(1-Math.min(f*4,1),4))*pi/30-1.12
  ctx.save()
  ctx.translate(1220,342);ctx.scale(1,.993)
  for(const [r,phase] of [[327,a],[300,-t*pi/56+1.1]]){
   ctx.save();ctx.rotate(phase)
   for(let i=0;i<36;i++){
    ctx.strokeStyle='rgba(255,200,113,'+(.84*(1-i/36)**2)+')';ctx.lineWidth=r===327?4:1.8
    ctx.beginPath();ctx.arc(0,0,r,-(i+1)*.021,-i*.021);ctx.stroke()
   }
   glow(r,0,31,gold,.83);glow(r,0,11,'255,233,168',1)
   ctx.fillStyle='#fff5d3';ctx.fillRect(r-11,-1.3,22,2.6)
   ctx.restore()
  }
  ctx.restore()
  // A thin mist over the estuary, steam from the locomotive and ripples
  // below the sun. The original landscape never moves.
  for(let j=0;j<6;j++){
   let u=(t*.022+j/6)%1
   glow(768+u*850,471+17*Math.cos(j*5+t*.2),45,ice,.11*Math.sin(pi*u),5.9)
  }
  for(let j=0;j<11;j++){
   let u=(t*.17+j/11)%1
   glow(1316-u*133,416-38*u-7*Math.sin(u*8),5+23*u,ice,.17*(1-u),1.45)
  }
  for(let [i,j,k] of dust){
   const life=(i+t*(.032+.027*j))%1
   glow(580+j*1050+life*127,955-life*815+k*25,1+k*2.4,gold,.75*Math.sin(life*pi)**2)
   let v=(j+t*.13)%1
   glow(1352+Math.sin(i*98+t*.72)*43,474+v*182,1.6,gold,.42*Math.sin(v*pi)**2,2+7*k)
  }
 }
 function draw(ms){
  if(ms-last>=40){paint(ms*.001);last=ms}
  raf=requestAnimationFrame(draw)
 }
 function loop(reset){
  cancelAnimationFrame(raf)
  if(document.hidden||frame)return
  if(reset||!library.motion)paint(library.motion?performance.now()*.001:0)
  if(library.motion)raf=requestAnimationFrame(draw)
 }
 new ResizeObserver(size).observe(canvas)
 document.addEventListener('visibilitychange',()=>loop(true))
 size()
 return loop
}
