'use strict'
// Front elevation of the pressure carriage. Contact centres stay in the same
// 1000 x 600 working plane through the full strokes of all three mechanisms.
function paintCradle(c,s,imprint,time){
 const {sin,cos,PI,min,max}=Math,tau=PI*2,open=s.canopy,wrap=s.wrap,run=s.lever
 const night='#041015',ink='#101b20',salt='#f3e6c8',aqua='#a3ffeb',ochre='#f5bd7d'
 const brass=['#351a10','#b57943','#ffe4a2','#c4864e','#79432b','#402014']
 const steel=['#0a151c','#42626a','#d5e7db','#749295','#3e5760','#1c2a33','#070f16']
 const dark=['#030c11','#18323c','#42626a','#1c333a','#0f1b23','#020b10']
 const porcelain=['#41392d','#af9a79','#fff4d5','#e9debb','#bfad8e','#534532']
 const paint=['#081b23','#28646a','#468384','#1c4f57','#12323e','#041015']
 const fire=['#4e180c','#c5441b','#fa9f4e','#ea5a22','#9a2918','#39140b']
 function mix(g,p){p.forEach((v,i)=>g.addColorStop(i/(p.length-1),v));return g}
 const grad=(x,y,u,v,p)=>mix(c.createLinearGradient(x,y,u,v),p)
 const glow=(x,y,r,p)=>mix(c.createRadialGradient(x,y,0,x,y,r),p)
 function box(x,y,w,h,m,r=0,vert=w>h){
  c.fillStyle=Array.isArray(m)?grad(x,y,x+(vert?0:w),y+(vert?h:0),m):m
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
 }
 function disk(x,y,r,m){
  c.fillStyle=Array.isArray(m)?grad(x-r*.7,y-r*.7,x+r*.7,y+r*.7,m):m
  c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function line(x,y,u,v,w,m){
  c.lineWidth=w;c.strokeStyle=m;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function text(v,x,y,size,m=ochre,font='Georgia'){
  c.fillStyle=m;c.font='bold '+size+'px '+font;c.textAlign='center';c.fillText(v,x,y)
 }
 function bolt(x,y,r=4){
  disk(x,y+1,r+1,night);disk(x,y,r,steel)
  const a=x*3+y*.7;line(x-.77*r*cos(a),y-.77*r*sin(a),x+.77*r*cos(a),y+.77*r*sin(a),r*.32,ink)
 }
 function lamp(x,y,r,on=true){
  disk(x,y,r+3,brass);disk(x,y,r+1,night);disk(x,y,r,on?aqua:'#341f14')
  if(on)disk(x,y,r*5,glow(x,y,r*5,['#6affee84','#35ffd700']))
 }
 function spring(x,y,h,n,w){
  box(x-9,y,18,h,steel)
  for(let j=0;j<n;j++){
   const v=y+h*j/n
   line(x-w,v+4,x+w,v+12,6,night)
   line(x-w,v+3,x+w,v+10,5,grad(x-w,0,x+w,0,steel))
  }
  for(const v of [y-7,y+h-4])box(x-w-5,v,2*w+10,13,brass,4)
 }
 function grip(x,y,w,m,enabled){
  box(x-w/2-6,y-16,w+12,36,night,9)
  box(x-w/2,y-12,w,24,m,8)
  for(const d of [-1,1]){
   box(x+d*(w/2-5)-6,y-15,12,30,steel,3)
   for(let i=0;i<4;i++)box(x+d*(w/2-17-i*5)-1,y-12,2,24,'#25181577')
  }
  if(enabled){
   box(x-17,y-3,34,6,aqua,3)
   disk(x,y,40,glow(x,y,40,['#81ffe555','#72ffee00']))
  }
 }
 function weight(x,y,d){
  disk(x,y,57,night);disk(x,y,54,steel);disk(x,y,47,ink)
  c.save();c.translate(x,y);c.rotate(d*(.55+wrap*3.6+run*1.6+(s.phase==='flight'?time*6:0)))
  for(let i=0;i<3;i++){
   box(-6,-41,12,44,brass,5)
   box(-16,-43,32,16,steel,6);bolt(0,-36)
   c.rotate(tau/3)
  }
  disk(0,0,15,brass);bolt(0,0,8);c.restore()
 }
 c.save();c.beginPath();c.rect(0,0,1000,600);c.clip()
 box(0,0,1000,600,glow(500,190,575,['#47727a','#11232d','#02080d']))
 // Wet bulkhead, external steam feeds and overhead berth lamps.
 for(const d of [-1,1]){
  const at=n=>500+d*n
  for(let j=0;j<3;j++){
   const x=at(387+j*39)
   box(x-18,0,36,600,dark)
   box(x-9,0,18,600,j===1?brass:steel)
   for(let v=80;v<600;v+=136){box(x-18,v,36,16,steel,4);bolt(x,v+7)}
  }
  for(const v of [29,542]){
   box(at(260)-170,v,340,21,dark,6)
   box(at(260)-165,v+6,330,8,steel,3)
  }
  const x=at(408)
  box(x-28,150,56,296,night,16);box(x-22,161,44,270,brass,12)
  box(x-19,164,38,264,ink,10);box(x-7,182,14,228,'#ffda97',6)
  for(let j=0;j<6;j++)box(x-17,190+j*41,34,6,dark)
  disk(x,298,154,glow(x,298,154,['#ffc57156','#f9942700']))
 }
 box(299,18,402,40,dark,9)
 box(306,24,388,27,ink,5)
 text('T H E    S O U N D I N G    H O U S E',500,43,15,salt)
 box(0,510,1000,90,grad(0,510,0,600,['#071013','#243338','#03090c']))
 for(let i=-8;i<=8;i++)line(500+i*68,510,500+i*92,600,2,'#010708')
 // Compression bed, side returns and suspension springs.
 box(95,525,810,37,dark,14)
 box(135,521,730,18,steel,6)
 for(const d of [-1,1]){
  for(const offset of [84,212,306])spring(500+d*offset,474,47,5,22)
  const x=500+d*158
  box(x-20,472,40,58,dark,4)
  box(x-12,475,24,52,steel,4)
 }
 box(374,478,252,48,night,8);box(379,481,242,42,brass,6);box(382,484,236,36,ink,5)
 text('P R E S S U R E   B E D',500,507,15,salt)
 // A common waterline for the aged hull and retracting shell.
 function hull(){
  c.beginPath();c.moveTo(135,445)
  c.bezierCurveTo(118,292,143,156,289,90)
  c.bezierCurveTo(379,49,621,49,711,90)
  c.bezierCurveTo(857,156,882,292,865,445)
  c.quadraticCurveTo(500,493,135,445);c.closePath()
 }
 hull();c.fillStyle=grad(125,0,875,0,steel);c.fill()
 c.save();c.clip()
 box(125,49,750,429,grad(0,60,0,446,['#47707b','#172d35','#041217','#02090c']))
 for(let j=0;j<32;j++)box(138+j*23,92,11,338,dark,4)
 for(let j=0;j<3;j++)box(121,152+j*109,753,10,brass,3)
 for(const d of [-1,1]){
  weight(500+d*143,196,d)
  box(500+d*252-45,145,90,90,dark,9)
  for(let i=0;i<7;i++)box(500+d*252-32,154+i*10,64,6,steel,2)
 }
 box(150,245,557,143,dark,15)
 box(155,249,547,134,night,12)
 for(const y of [263,364])box(167,y,524,9,steel,4)
 // The recording ribbon is pulled off the left spindle. Its last section
 // turns away around the receiver, with the pitch compressed by projection.
 for(const [x,w] of [[211,40],[551,100]]){
  box(x-w-6,225,w*2+12,180,night,15)
  box(x-w,227,w*2,170,steel,13,false)
  for(const v of [220,381]){
   box(x-w-7,v,2*w+14,26,brass,8,false)
   for(let j=0;j<14;j++)box(x+w*.95*sin((j/13-.5)*PI),v+4,2,18,'#2e171496')
  }
  for(const v of [253,274,352,371])box(x-w,v,w*2,3,'#071215b0')
 }
 box(457,281,188,69,ink,4)
 for(const y of [284,347]){
  line(227,y,451,y,5,steel[2]);line(227,y+2,451,y+2,2,ink)
  for(const x of [259,333,422])bolt(x,y,6)
 }
 for(let j=0;j<23;j++)box(467+j*7.6,292,2,47,'#475b57')
 const handle=280+275*wrap
 const start=max(175,handle-212)
 box(start,284,handle-start,63,grad(0,284,0,347,['#ffe8b1','#81512d','#cf9356','#b7753b','#69371d','#f5ce8a']),3)
 const values=imprint||[]
 for(let j=0;j<values.length;j++){
  const x=handle-31-(values.length-1-j)*5.3
  if(x<start+3)continue
  const h=2+max(0,values[j])*.022
  line(x+1,315-h,x+1,315+h,3,'#ffe2a7')
  line(x-1,315-h,x-1,315+h,3,'#482613')
 }
 if(wrap>.61){
  const width=(646-handle)*(wrap-.61)/.39
  box(handle,284,width,63,brass,3,false)
  for(let i=0;i<16;i++){
   const x=handle+width*sin(i*PI/32)
   const h=2+(values[31-i]||0)*.019
   line(x,315-h,x,315+h,2,'#31150c')
  }
 }
 c.save();c.translate(handle,315);c.rotate(PI/2);grip(0,0,82,porcelain,open===1&&wrap<1);c.restore()
 box(179,392,145,40,brass,5);box(182,395,139,34,ink,5);text('1 9 1 2',251,419,21,salt)
 // The return slide is shielded until the band reaches the chuck.
 box(720,161,140,286,steel,19);box(727,168,126,273,ink,14)
 text('RETURN',768,193,15,wrap===1?salt:'#897765')
 box(769,205,42,223,night,16);box(783,207,14,216,brass,6)
 for(let j=0;j<12;j++)for(const d of [-1,1])box(790+d*32-6,220+j*17,12,3,steel)
 const lever=222+190*run
 box(761,lever-20,58,40,steel,6);grip(790,lever,100,fire,wrap===1)
 if(wrap<1){
  box(727,198,126,232,'#061318ba',9)
  for(let j=0;j<7;j++)box(727,206+j*33,126,9,dark,3)
  box(749,290,82,47,steel,7);box(753,294,74,39,ink,4)
  lamp(790,313,7,false)
 }
 // Curved glass rolling into the crown. Keep the lip and hand rail together.
 const lip=420-308*open
 c.save();c.beginPath();c.rect(120,0,760,lip+4);c.clip()
 box(118,57,765,395,grad(120,40,873,142,['#07161c','#316269','#0d333c','#092131','#133842','#0b242d','#020912']))
 for(const d of [-1,1]){
  c.save();c.translate(500,0);c.scale(d,1)
  c.beginPath();c.moveTo(215,60);c.quadraticCurveTo(291,173,282,460);c.lineTo(410,457);c.lineTo(399,43);c.closePath()
  c.fillStyle=grad(217,50,365,90,steel);c.fill()
  c.lineWidth=7;c.strokeStyle=night;c.stroke()
  c.save();c.clip()
  for(let j=0;j<8;j++)box(302,lip-137+j*10,60,6,dark)
  c.restore()
  c.beginPath();c.moveTo(110,48);c.quadraticCurveTo(240,213,211,470)
  c.lineWidth=19;c.strokeStyle=night;c.stroke()
  c.lineWidth=8;c.strokeStyle=grad(0,90,0,444,steel);c.stroke()
  c.beginPath();c.moveTo(52,46);c.lineTo(68,47);c.lineTo(167,443);c.lineTo(50,439);c.closePath()
  c.fillStyle='#92dde411';c.fill()
  c.restore()
 }
 box(352,lip-216,296,82,brass,9);box(355,lip-213,290,76,night,8)
 text('M E R I D I A N',500,lip-175,25,salt);text('W O R K S     /     0 1',500,lip-150,13)
 for(const d of [-1,1])for(const y of [lip-204,lip-146])bolt(500+d*135,y,3)
 for(let j=0;j<6;j++)box(421,lip-117+j*10,158,5,dark,3)
 c.restore()
 box(123,lip-23,754,29,steel,9);box(124,lip-12,752,4,'#a2eadb')
 for(let j=0;j<8;j++)bolt(163+j*96,lip-19,3)
 c.restore()
 hull();c.lineWidth=19;c.strokeStyle=grad(0,54,0,455,steel);c.stroke()
 hull();c.lineWidth=4;c.strokeStyle='#9a764a';c.stroke()
 for(const d of [-1,1]){
  box(500+d*77-11,lip-17,22,44,brass,5)
  bolt(500+d*77,lip+20,5)
 }
 grip(500,lip,160,porcelain,open<1)
 for(const y of [447,462])box(116,y,768,16,steel,6)
 box(123,457,754,4,'#619997')
 for(let i=0;i<12;i++)bolt(146+i*64,466)
 // Salt streaks follow the wetted seams rather than the camera.
 for(let i=1;i<80;i++){
  const x=149+702*((i*119)%83)/83
  line(x,453,x+1,453+8*(1+sin(i*14)),1,'#ddba7d5a')
 }
 if(run>0){
  const blink=.45+.35*sin(time*7)
  box(131,457,738,4,aqua);c.globalAlpha=blink*run
  disk(500,450,256,glow(500,450,256,['#9fffe86b','#7fffee00']))
 }
 c.restore()
}
