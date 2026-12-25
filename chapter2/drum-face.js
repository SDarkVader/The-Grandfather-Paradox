'use strict'
// Shared by the distant instrument and software projection of the SH–01
// inspection. Camera coordinates are supplied by the station, not guessed.
function drumFace(c,s,age,open,t,chart,surface){
 const tau=Math.PI*2,{sin,cos}=Math
 const black='#061319',mint='#9fe9dd',rust='#a94e2c',gold='#edc884',bone='#e6d9b8'
 function gradient(x,y,a,b,colors){
  const g=c.createLinearGradient(x,y,a,b)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function metal(x,y,w,h,m){
  c.fillStyle=gradient(x,y,x+(w<h?w:0),y+(w>=h?h:0),m||['#142832','#a0b5ac','#44616a',black]);c.fillRect(x,y,w,h)
 }
 function rect(x,y,w,h,m){c.fillStyle=m;c.fillRect(x,y,w,h)}
 function disc(x,y,r,m){
  c.fillStyle=m;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function ring(x,y,r,w,m,a=0,b=tau){
  c.strokeStyle=m;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 function text(v,x,y,n,col=bone){
  c.font='bold '+n+'px Georgia';c.fillStyle=col;c.textAlign='center';c.fillText(v,x,y)
 }
 const brass=['#553125','#f6d49a','#b77d45','#57351e']
 for(const x of [-229,225])metal(x,-163,21,365)
 for(const y of [-152,137,160])metal(-333,y,663,14)
 const accent=gradient(-160,-90,75,100,brass)
 disc(-65,3,185,'#010811');disc(-65,0,181,'#203b41')
 ring(-65,0,177,7,accent);ring(-65,0,167,2,bone)
 for(let i=0;i<96;i++){
  c.save();c.translate(-65,0);c.rotate(i*tau/96)
  rect(151,-.9,i%4?6:13,2,i%4?'#759998':gold)
  if(!(i%6)){disc(143,0,6,black);disc(143,-1,4,gold);rect(140,-2,6,2,black)}
  c.restore()
 }
 disc(-65,0,130,gradient(-155,-112,25,80,['#6b9a96','#32626b','#0d303a','#548580']))
 for(let j=1;j<19;j++)ring(-65,0,j*6.7,1,'#b2e4e322')
 if(surface)surface()
 ring(-65,0,128,9,black);ring(-65,0,124,3,gold);ring(-65,0,131,3,'#759594')
 c.save();c.translate(-65,0);c.rotate(-s.shoe)
 const slack=Math.min(1,Math.max(0,(Math.abs(s.shoe)-1.04)*5))
 metal(104,-12,64,24,brass);rect(104+22*slack,-8,39,16,slack>.75?'#ff934f':bone)
 disc(151,0,21,black);disc(151,0,17,rust);ring(151,0,14,2,gold)
 for(let i=-1;i<=1;i++)rect(150+i*5,-7,2,14,gold)
 c.restore()
 const x=-296+32*Math.max(0,1-age*6)
 metal(x,-6,108,12);disc(x+109,0,14,bone);disc(x,0,37,black)
 ring(x,0,32,6,accent);disc(x,0,24,rust);disc(x,0,14,'#ffab55')
 text('IMPULSE',-296,63,13)
 rect(120,-143,232,288,black);metal(124,-140,8,280,brass);metal(339,-140,8,280,brass)
 text('S O U N D I N G    •    0 3',235,-115,14)
 if(chart)c.drawImage(chart,139,-94,194,156)
 else{
  rect(139,-94,194,156,bone)
  for(let j=0;j<2;j++){
   if(j&&s.recording===null)continue
   c.beginPath();c.strokeStyle=j?'#8d412a':'#103f44';c.lineWidth=2
   for(let i=0;i<190;i++)c.lineTo(141+i,-55+j*77-trace(j?s.recording:.52,i/129)*8)
   c.stroke()
  }
 }
 for(const y of [-107,65])metal(129,y,213,14)
 const pen=141+190*Math.min(1,age/1.5)
 metal(pen-3,-96,6,161,brass);disc(pen,71,9,rust)
 const y=99+open*21
 metal(149,y,173,29,brass)
 for(let i=0;i<20;i++)rect(171+i*6.6,y+6,3,5+8*Math.abs(trace(.52,i*.064)),black)
 if(open)rect(154+80*(1+sin(t*1.5)),y,6,30,mint)
}
