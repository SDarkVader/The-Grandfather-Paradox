'use strict'
;(()=>{
const C=Coffin,canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),back=document.querySelector('#back'),skip=document.querySelector('#skip'),note=document.querySelector('output')
const key='meridian.II.pressure.study.1',tau=Math.PI*2
let s=C.fresh(),raw=null,storage,focus=false,d=null,pointers=new Set(),k,cx,cy,clock=0,film=0,last=0,elapsed=0
const host=window.parent.claimMeridianStudy?.(window,'SH-03')
let audio,foley,nextTick=0
function wake(){
 if(!host?.sound||!window.AudioContext)return
 try{
  if(!audio){
   audio=new AudioContext()
   foley=mechanismAudio(audio,host.output(audio))
  }
  audio.resume().catch(()=>{})
 }catch{foley=null}
}
try{storage=host?.storage||localStorage;raw=storage.getItem(key);if(raw)s=C.restore(raw)}
catch{storage=null;note.value='Temporary study · saved record unavailable'}
focus=!!host||s.pending||!!s.media
function save(){
 if(!storage)return
 try{
  if(storage.getItem(key)!==raw)throw Error()
  const v=JSON.stringify(s)
  if(v!==raw){storage.setItem(key,v);raw=v}
 }catch{storage=null;note.value='Storage changed or full · progress temporary'}
}
function size(){
 const r=Math.min(2,devicePixelRatio||1)
 canvas.width=innerWidth*r;canvas.height=innerHeight*r
 canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'
 g.setTransform(r,0,0,r,0,0)
 k=Math.min(innerWidth/1000,innerHeight/600)*(focus?1:.84)
 cx=innerWidth/2-138*k;cy=innerHeight/2
 d=null
}
window.addEventListener('resize',size);size()
function grad(x,y,w,h,colors){
 const z=g.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z
}
const iron=['#718b8e','#263f48','#142a35','#091924','#43565c'],gold=['#6d4023','#eabb77','#8e572c','#ffe4a3','#563527'],light='#c8f8ee'
function rect(x,y,w,h,c,r=0){
 g.fillStyle=Array.isArray(c)?grad(x,y,w*.16,h,c):c
 g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function disk(x,y,r,c){
 g.fillStyle=Array.isArray(c)?grad(x-r,y-r,r,2*r,c):c
 g.beginPath();g.arc(x,y,r,0,tau);g.fill()
}
function arc(x,y,r,start,end,c,w){
 g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function label(str,x,y,n,c='#eddfbd'){
 g.fillStyle=c;g.font='bold '+n+'px Georgia';g.textAlign='center';g.fillText(str,x,y)
}
function studs(x,y,r,n){
 for(let i=0;i<n;i++){let a=tau*(i+.5)/n,u=x+r*Math.cos(a),v=y+r*Math.sin(a)
 disk(u,v,5,'#02090a');disk(u,v-1,3.6,iron);rect(u-2,v-2,4,1,'#a8b3ac')}
}
function grip(i){
 const [x,y]=C.seats[i];return [x*115,y*(244-28*s.travel[i])]
}
function paint(){
 rect(0,0,innerWidth,innerHeight,['#0a2029','#020608'])
 const follow=s.pending?Math.sin(Math.PI*film/2.25)**2:0
 g.save();g.translate(cx+138*k*follow,cy-33*k*follow)
 g.scale(k*(1+.65*follow),k*(1+.65*follow))
 const m=C.solve(s),t=clock
 for(let x=-1200;x<1450;x+=94){
  rect(x,-700,93,1400,['#203b44','#0d1d26','#060e14'])
  for(let y=-380;y<420;y+=95)disk(x+6,y,3,iron)
 }
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   let x=side<0?-337+i*30:506+i*30
   rect(x,-650,23,1300,grad(x,0,23,0,i===1?gold:iron))
   for(let j=-2;j<3;j++)rect(x-4,j*164,31,21,iron,3)
  }
 }
 rect(-264,-293,752,586,iron,42);rect(-258,-287,740,574,'#09161e',38)
 rect(-250,-280,724,560,['#1a313c','#071119','#172929'],34)
 for(let y of [-1,1]){
  rect(-211,y*135-9,656,18,iron,5);rect(-211,y*135-2,656,3,gold)
  for(let j=0;j<23;j++)rect(169+j*12,y*135-5,3,10,'#071921')
 }
 // Sight glass and water retained in the sacrificial channel.
 label('S O U N D I N G   H O U S E',318,-233,14)
 label('LOWER  GALLERY     /     1912',318,-211,11,'#98bfbc')
 rect(183,-197,269,37,gold,10);rect(187,-193,261,29,'#05141d',8)
 rect(189,-191,257*s.water,25,['#9ce0d5','#23697c','#0b3444'],5)
 for(let i=0;i<=25;i++)rect(191+10*i,-193,1,i%5?6:15,'#f6e8c3')
 rect(167,-121,294,241,iron,28);rect(175,-113,278,225,['#38717b','#0a303e','#051725'],24)
 g.save();g.beginPath();g.roundRect(175,-113,278,225,24);g.clip()
 for(let i=0;i<45;i++){
   const a=i*92.17
   arc(192+i*31%245+6*Math.sin(t+a),120-(t*(6+i%8)+i*39)%237,1+i%4,3.4,5.6,'#c0fffb55',1)
 }
 const water=85-178*s.water
 for(let i=0;i<280;i+=2){
   const h=water+4*Math.sin(i*.04+t*1.5)+2*Math.sin(i*.09-t)
   rect(175+i,h,2,238,'#22738b99');rect(175+i,h,2,1.6,'#9bffffbb')
 }
 g.restore()
 // Each cutaway reads the solved local displacement. Bright seams carry water.
 disk(0,0,191,iron);disk(0,0,181,'#09151b');studs(0,0,185,40)
 disk(0,0,164,gold);disk(0,0,158,'#030c10');disk(0,0,134,iron);disk(0,0,129,'#02080b')
 if(!s.media){
   rect(-62,-88,124,176,iron,16);rect(-52,-80,104,160,gold,9)
   for(let j=-40;j<=40;j+=3)rect(j,-66,1,130,'#33160b80')
   for(let j=-60;j<60;j+=2)rect(-38,j,18+45*C.envelope[Math.floor((j+60)*32/120)],1,'#fff5c1')
   ringPull(0,62)
 }
 for(let i=0;i<4;i++){
   const [x,y]=C.seats[i],a=Math.atan2(y,x),u=m.seal[i],gap=m.gaps[i]
   arc(0,0,144+u*6,a-.74,a+.74,u>1.17?'#de7046':gap?'#488a96':'#bfdfb0',9)
   arc(0,0,140,a-.73,a+.73,'#152932',3)
   if(gap)for(let j=0;j<9;j++){
     const f=(t*1.05+j*.143)%1
     disk(101*x+Math.sin(j*145)*18,105*y+f*60,2.3*gap,'#a0f6ff')
   }
   const [X,Y]=grip(i)
   rect(X-28,-272*(y<0)+132*(y>0),56,140,iron,8)
   rect(X-12,y<0?-264:142,24,122,'#020a0f',6)
   rect(X-7,Math.min(Y,y*128),14,Math.abs(Y-y*128),gold)
   const seat=126+m.seal[i]*4
   rect(X-19,y*seat-4,38,9,gold,2)
   for(let j=0;j<11;j++)rect(X-13,y*(seat+j*(Math.abs(Y)-seat-12)/10),26,2.8,'#c0c8bc')
   rect(X-29,Y-17,58,34,gold,8);rect(X-24,Y-12,48,24,iron,6)
   for(let j=-2;j<=2;j++)rect(X+j*7,Y-9,2,18,'#030d12')
   rect(X+34*x,160*y,4,84*y,'#506870')
   for(let j=0;j<=6;j++)rect(X+32*x,y*(160+j*14),x*10,2,'#abae96')
 }
 const z=s.gate*320
 disk(z,1,129,iron);disk(z,0,120,gold);disk(z,0,116,'#091820');studs(z,0,108,24)
 disk(z,0,99,['#52737a','#1a353d','#0b1c25','#1b3038'])
 for(let j=-2;j<=2;j++)rect(z-69,j*22-6,132,11,iron,4)
 disk(z-16,0,58,iron);disk(z-16,0,52,'#061017')
 label('M  W',z-16,-21,13);label('III',z-16,12,31);label('FATHOMS',z-16,34,10,'#acb8ab')
 for(let y of [-41,41])disk(z+77,y,15,gold)
 rect(z+68,-46,18,92,grad(z+68,0,18,0,gold),7)
 for(let j=-5;j<=5;j++)rect(z+68,j*5,18,2,'#472718')
 // The inset safety glass travels with the door.
 g.save();g.beginPath();g.arc(z-16,0,48,0,tau);g.clip()
 const sea=26-53*s.water
 for(let x=-48;x<48;x+=2){
   const h=sea+2*Math.sin(x*.13+t*2)
   rect(z-16+x,h,2,84,'#2f899c77');rect(z-16+x,h,2,1,'#8ee6ef')
 }
 g.restore()
 // Witness lines on the load sections.
 for(let i=0;i<4;i++){
  let x=198+68*i
  rect(x-24,164,50,83,iron,8);rect(x-19,169,40,73,'#041018',5)
  rect(x-16,186,32,19,'#385247')
  const v=217-27*m.seal[i]
  rect(x-16,v,32,4,m.seal[i]>1.17?'#ff9056':light)
  label(['↖','↗','↙','↘'][i],x,263,17)
 }
 label(s.media?'FOIL  /  03     ·     RETAINED':s.catch?'ON CATCHES':'G A S K E T',322,155,12)
 for(let y of [-1,1]){
  rect(-37,187*y-34,74,68,iron,10)
  rect(-23,187*y-19,46,38,'#071017',6)
  rect(-10,187*y-13,20,26,s.catch?'#fa8457':m.stable&&s.water<.065?'#d3ffce':'#634028',4)
 }
 if(s.pending){
   const h=Math.sin(Math.min(1,film/2.25)*Math.PI)
   arc(0,0,135,0,tau,'rgba(175,244,236,'+h+')',4)
   g.save();g.beginPath();g.arc(0,0,129,0,tau);g.clip()
   for(let x=-130;x<130;x+=2){
    const level=-130+270*film/2.25+3*Math.sin(x*.08+t*5)
    rect(x,level,2,270,'#0c434bec');rect(x,level,2,2,'#b9f5e6')
   }
   g.restore()
 }
 g.restore()
 back.hidden=!focus||s.pending;skip.hidden=!s.pending
}
function ringPull(x,y){disk(x,y,17,iron);disk(x,y,11,'#061419')}
function pt(e){return [(e.clientX-cx)/k,(e.clientY-cy)/k]}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.add(e.pointerId)
 if(pointers.size>1||s.pending||(s.media&&focus)){d=null;return}
 wake()
 const [x,y]=pt(e),near=(u,v)=>Math.hypot(x-u,y-v)<Math.max(33,24/k)
 let id=C.seats.findIndex((_,i)=>near(...grip(i)))
 if(!focus)id=Math.abs(x-100)<380&&Math.abs(y)<285?6:-1
 else if(id<0&&Math.abs(x-s.gate*320-77)<42&&Math.abs(y)<68)id=4
 else if(id<0&&C.clear(s)&&Math.abs(x)<60&&Math.abs(y)<85)id=5
 if(id>=0&&id<6)foley?.knock(id===4?155:314,.021)
 if(id>=0)d={id,x,y,start:id===4?s.gate:s.travel[id],pointer:e.pointerId}
}
canvas.onpointermove=e=>{
 if(!d||e.pointerId!==d.pointer)return
 const [x,y]=pt(e),{id,start}=d
 const prior=id===4?s.gate:s.travel[id]
 if(id<4)C.move(s,id,start-(y-d.y)*C.seats[id][1]/28)
 else if(id===4){C.move(s,id,start+(x-d.x)/320);if(s.pending){d=null;save()}}
 else if(Math.hypot(x-d.x,y-d.y)*k>11)d=null
 if(!foley||id>4)return
 const after=id===4?s.gate:s.travel[id]
 if(s.pending)foley.knock(128,.066,.42)
 else if(id===4&&after===.035&&prior<.035)foley.knock(192,.052,.23)
 else if(clock>nextTick&&Math.floor(after*9)!==Math.floor(prior*9)){
  nextTick=clock+.067
  foley.knock(id===4?116:207+after*21,.019,.12)
 }
}
function release(e){
 if(!pointers.delete(e.pointerId))return
 if(d&&d.pointer===e.pointerId&&e.type==='pointerup'){
  if(d.id===6){focus=true;size()}
  else if(d.id===5&&C.take(s))foley?.knock(527,.034,.25,.93)
 }
 d=null;save()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
function finish(){if(s.pending){s.pending=false;film=0;save()}}
skip.onclick=finish;back.onclick=()=>{if(host){audio?.close();return host.leave()};focus=false;size()}
window.onpagehide=save
document.onvisibilitychange=()=>{last=0;d=null;pointers.clear();save()
 if(document.hidden)audio?.suspend()
 else audio?.resume().catch(()=>{})}
function frame(now){
 const dt=last?Math.min((now-last)/1000,4/60):0;last=now
 if(!document.hidden){
  clock+=dt;elapsed+=dt
  while(elapsed>=1/60){C.tick(s,1/60);elapsed-=1/60}
  if(s.pending&&!d){film+=dt;if(film>=2.25)finish()}
  if(!d&&Math.floor(clock*2)!==Math.floor((clock-dt)*2))save()
  if(foley){
   const leak=C.solve(s).leak
   foley.airflow(315+720*leak+140*s.water,s.media?0:.061*leak+.032*s.water)
  }
  paint()
 }
 requestAnimationFrame(frame)
}
size();requestAnimationFrame(frame)
})()
