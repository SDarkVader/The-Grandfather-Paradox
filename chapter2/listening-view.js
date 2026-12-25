'use strict'
;(()=>{
const host=parent.claimMeridianStudy(window,'SH-04'),L=host.instrument,src=host.sources
const e=JSON.parse(host.storage.getItem()),canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const brass='#f0c181',ice='#8fe4db',dark='#08161b',paper='#e5cea3',tau=2*Math.PI
let k,x0,y0,drag,play=false,last=0,ctx,failed=false
let foley,nextTick=0
function wake(){
 if(!host.sound||!window.AudioContext)return
 try{
  if(!ctx){
   ctx=new AudioContext()
   foley=mechanismAudio(ctx,host.output(ctx))
  }
  ctx.resume().catch(()=>{})
 }catch{foley=null}
}
document.onvisibilitychange=()=>{
 if(document.hidden)ctx?.suspend()
 else ctx?.resume().catch(()=>{})
}
const save=()=>{try{host.storage.setItem('',JSON.stringify(e))}catch{failed=true;play=false;document.querySelector('output').value='Save interrupted · return to gallery'}}
document.querySelector('#back').onclick=()=>{play=false;ctx?.close();host.leave()}
function resize(){
 if(drag?.i!=null)e.bend[drag.i]=drag.old
 k=Math.min(innerWidth/1000,innerHeight/600);x0=innerWidth/2-500*k;y0=innerHeight/2-300*k
 const d=Math.min(2,devicePixelRatio)
 canvas.width=innerWidth*d;canvas.height=innerHeight*d;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'
 c.setTransform(k*d,0,0,k*d,x0*d,y0*d);drag=null;draw()
}
const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
const label=(v,x,y,n,m=paper)=>{c.font=n+'px Georgia';c.textAlign='center';c.fillStyle=m;c.fillText(v,x,y)}
function metal(x,y,u,v){
 const g=c.createLinearGradient(x,y,u,v)
 ;['#10191d','#976240','#ffdaa0','#915a39','#301f1a'].forEach((v,j)=>g.addColorStop(j/4,v))
 return g
}
function wheel(x,y,r,phase=0){
 for(const [a,m] of [[1,'#050b0d'],[.95,metal(x-r,y-r,x+r,y+r)],[.79,dark],[.61,metal(x-r,y,x+r,y)],[.25,dark]]){
  c.fillStyle=m;c.beginPath();c.arc(x,y,r*a,0,tau);c.fill()
 }
 for(let i=0;i<8;i++)rect(x+r*.87*Math.cos(phase+i*tau/8)-2,y+r*.87*Math.sin(phase+i*tau/8)-2,4,4,dark)
}
function pipe(x,y,u,v){
 const a=Math.atan2(v-y,u-x)
 c.save();c.translate(x,y);c.rotate(a);rect(0,-12,Math.hypot(u-x,v-y),24,metal(0,-12,0,12));c.restore()
}
function media(i,x,y){
 const m=i?ice:brass
 rect(x-37,y-23,74,46,m)
 for(let j=0;j<12;j++)rect(x-34+j*6,y-22,3,44,'#09141d66')
 rect(x-42,y-26,7,52,m);rect(x+35,y-26,7,52,m)
}
function draw(){
 const g=c.createRadialGradient(470,264,40,500,300,580)
 g.addColorStop(0,'#29444a');g.addColorStop(1,'#02090f')
 rect(0,0,1000,600,g)
 label('IV    /    T H E   L I S T E N I N G   M A C H I N E',500,43,21)
 for(const x of [33,967])rect(x,85,5,477,metal(x,0,x+5,0))
 const {traces}=L.read(e,src)
 for(let i=0;i<2;i++){
  const x=140+i*720,j=(x+500)/2,y=293-e.bend[i],m=i?ice:brass
  rect(x-61,78,122,78,'#030c11');label(i?'FOIL':'WAX',x,176,17,m)
  if(src[i]&&!e.ids[i]&&drag?.media!==i)media(i,x,117)
  else label(e.ids[i]?'FITTED':'EMPTY',x,124,16)
  rect(j-6,90,12,222,dark)
  for(let t=0;t<=8;t++)rect(j+11,293-Math.sqrt((180+10*t)**2-180**2),17,2,brass)
  pipe(x,293,j,y);pipe(j,y,e.bend[i]>175?500+(i?72:-72):500,293)
  wheel(j,y,34);label('↕',j,y+8,24,m)
  wheel(x,293,67,e.paper*tau/32);rect(x-47,264,94,58,dark)
  if(e.ids[i])media(i,x,293)
  else label('◇',x,303,31,m)
  label(e.bend[i]>175?'OPEN':traces[i]?'CONTACT':'PICKUP',x,389,18,m)
  if(traces[i])for(let n=0;n<32;n++)rect(x-64+n*4,437,3,-39*traces[i][n],m)
 }
 wheel(500,293,56,e.paper*tau/32)
 rect(245,350,510,184,metal(245,350,245,534));rect(260,361,480,160,paper)
 for(let n=0;n<33;n++)rect(267+n*14.5,361,1,160,'#69452235')
 for(let i=0;i<2;i++){
  const y=430+74*i
  rect(260,y,480,1,'#57341d77')
  c.beginPath();c.strokeStyle=i?'#125565':'#8f321c';c.lineWidth=3
  e.ink.forEach((pair,n)=>{if(pair[i]!=null)c.lineTo(267+14.5*n,y-pair[i]*67)})
  c.stroke()
  const n=e.ink.length-1
  const tip=267+14.5*Math.max(n,0),height=y-67*(e.ink[n]?.[i]||0)
  rect(tip-3,y-72,6,height-y+72,dark);wheel(tip,y-72,9)
 }
 if(e.relief){
  rect(215,536,570,58,metal(215,536,215,594))
  e.relief.imprint.forEach((a,j)=>rect(226+j*17,591,12,-a*.022,dark))
  label('1912   ·   HER SECOND CALL   /   POD RELIEF',500,562,21,dark)
 }else{
  wheel(860,514,52,e.paper*tau/32);label(play?'•••':e.paper?'▶':'↻',860,524,32,ice)
  label(play?'RECORDING':e.paper?'RESUME':'ONE TURN',860,586,17)
  label(e.ink.length===32?'The two pens fall apart.':'W A X    /    F O I L',500,568,19)
 }
 if(drag?.media!=null)media(drag.media,drag.x,drag.y)
}
const point=a=>[(a.clientX-x0)/k,(a.clientY-y0)/k]
canvas.onpointerdown=a=>{
 if(play||failed||e.relief||!a.isPrimary||drag)return
 const [x,y]=point(a),i=+(x>500),u=140+i*720
 wake();canvas.setPointerCapture(a.pointerId)
 if(Math.hypot(x-860,y-514)<65){
  foley?.airflow(832,.022);foley?.knock(172,.035)
  play=true;last=0;requestAnimationFrame(step);return
 }
 if(e.paper)return
 if(src[i]&&!e.ids[i]&&Math.hypot(x-u,y-117)<62)drag={media:i,x,y}
 else if(Math.hypot(x-(u+500)/2,y-293+e.bend[i])<53)drag={i,start:y,old:e.bend[i]}
}
canvas.onpointermove=a=>{
 if(!drag||!a.isPrimary)return
 const [x,y]=point(a)
 if(drag.media!=null)Object.assign(drag,{x,y})
 else{
  const prior=e.bend[drag.i]
  e.bend[drag.i]=Math.max(0,Math.min(193,drag.old+drag.start-y))
  if(foley&&ctx.currentTime>nextTick&&Math.floor(prior/14)!==Math.floor(e.bend[drag.i]/14)){
   nextTick=ctx.currentTime+.065;foley.knock(246+drag.i*53,.017,.086)
  }
 }
 draw()
}
function release(a){
 if(!drag||!a.isPrimary)return
 const i=drag.media,[x,y]=point(a)
 if(a.type==='pointerup'){
  if(i!=null&&Math.hypot(x-140-i*720,y-293)<84){e.ids[i]=src[i].mediaId;foley?.knock(i?341:178,.042,.2)}
  save()
 }else if(i==null)e.bend[drag.i]=drag.old
 drag=null;draw()
}
canvas.onpointerup=canvas.onpointercancel=release
function step(t){
 if(!play)return
 if(t-last>=85){
  last=t;L.sample(e,src);save();draw()
  // The two pickup envelopes drive different material resonances.
  if(foley)e.ink.at(-1).forEach((v,i)=>{
   if(v>0)foley.knock(i?311:146,.044*v,.17,.96)
  })
  if(!e.paper||failed){
   foley?.airflow(832,0)
   foley?.knock(e.relief?194:118,.039,.29)
   play=false
  }
 }
 if(play)requestAnimationFrame(step)
}
window.onresize=resize;resize()
})()
