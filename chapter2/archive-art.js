'use strict'
// Orthographic cutaway. Drawing units are centimetres, with the same +y as
// the guide plane. Cache the permanent gallery, not any contact geometry.
function archiveArt(ctx,A,origin){
 let c=ctx
 const {sin,cos,PI,abs}=Math,tau=PI*2
 const ink='#031016',iron='#18363d',chalk='#e4dfc9',hot='#ff8549',mint='#a2f3e8',gold='#edc682'
 const brass=['#795032','#f2cf90','#ab7540','#68452c','#cf9b55']
 const steel=['#254249','#b8d4d0','#587c81','#192f38','#77959a']
 const wax=['#092028','#457077','#1a353d','#081921','#22414b']
 const copper=['#673322','#f9a461','#b64d2a','#642317','#bf6340']
 function tint(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function paint(m,x,y,w,h,vertical=false){
  return Array.isArray(m)?tint(c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0)),m):m
 }
 function box(x,y,w,h,m,r=0){
  c.fillStyle=paint(m,x,y,w,h,w>h)
  if(!r)c.fillRect(x,y,w,h)
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function disk(x,y,r,m){
  c.fillStyle=paint(m,x-r,y-r,r*2,r*2);c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function ring(x,y,r,w,m,a=0,b=tau){
  c.strokeStyle=paint(m,x-r,y-r,r*2,r*2)
  c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 function line(x,y,u,v,w,m){
  c.lineWidth=w;c.strokeStyle=m;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function at(x,y,t,f){c.save();c.translate(x,y);c.rotate(t);f();c.restore()}
 function type(str,x,y,size,color=gold,style='bold'){
  c.font=style+' '+size+'px Georgia';c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y+size*.32)
 }
 function halo(x,y,r,color){disk(x,y,r,tint(c.createRadialGradient(x,y,0,x,y,r),[color+'88',color+'00']))}
 function bolt(x,y,r=4){
  disk(x,y+2,r+1,ink);disk(x,y,r,steel);line(x-r*.66,y+r*.5,x+r*.66,y-r*.5,1.6,ink)
 }
 function knob(x,y,r=16){
  disk(x,y+3,r+3,ink);disk(x,y,r+1,brass);disk(x,y,r-2,copper)
  for(let i=-1;i<=1;i++)box(x+i*r*.34-1.5,y-r*.46,3,r*.92,gold,1)
 }
 function casework(w,h){
  box(-w/2-6,-h/2+8,w+12,h+10,'#0009',23)
  box(-w/2,-h/2,w,h,steel,18)
  for(const [d,m] of [[3,ink],[7,brass],[9,iron],[17,ink],[20,['#152a30','#09191f','#1c393a']]])
   box(-w/2+d,-h/2+d,w-2*d,h-2*d,m,Math.max(2,18-d))
  for(const i of [-1,1])for(const j of [-1,1])bolt(i*(w/2-13),j*(h/2-13),6)
 }
 const wall=document.createElement('canvas');wall.width=3600;wall.height=2800
 c=wall.getContext('2d');c.scale(2,2);c.translate(900,700)
 box(-900,-700,1800,1400,['#021119','#244853','#578890','#0e4652','#06222b','#030b10'],0)
 for(let i=0;i<4000;i++)box(890*sin(i*7),-164+680*abs(sin(i*3.3)),47*cos(i*4),1,i%2?'#07191c48':'#bdf8ff21')
 for(let i=-8;i<=8;i++){
  const x=i*117
  box(x,-700,17,1400,ink);box(x,-700,3,1400,steel)
  for(const y of [-370,-237,155,310]){box(x,y,117,16,ink);box(x,y,117,2,steel);bolt(x+8,y+7)}
 }
 for(let k of [-1,1]){
  at(508*k,0,0,()=>{
   box(-145,-700,290,1400,['#08151b','#263d40','#0b1b21'])
   for(let i=0;i<4200;i++)box(141*sin(i*23),690*cos(i*4.1),2,i%11,i%3?'#0002':'#fff1')
   for(const x of [-119,-81,90,126]){
    box(x-12,-700,24,1400,x===-81?brass:steel)
    for(let y=-570;y<=570;y+=190){
     box(x-16,y,32,28,ink,4)
     for(let j=0;j<3;j++)box(x-18,y+j*9,36,7,['#52676a',chalk,'#9a9c87'],3)
    }
   }
  })
  box(k*236-24,-512,48,1120,wax)
  box(k*236-4,-512,8,1120,brass)
  for(const y of [-347,-196,164,439])box(k*236-31,y,62,15,steel,2)
 }
 for(const y of [-178,177,533]){
  box(-900,y-11,1800,34,ink);box(-900,y-8,1800,5,brass)
  for(let x=-850;x<860;x+=66)bolt(x,y+9)
 }
 box(-286,-287,572,79,ink,9);box(-280,-281,560,67,iron,7)
 type('T H E   S O U N D I N G   H O U S E',0,-249,24,chalk,'normal')
 for(const k of [-1,1]){bolt(257*k,-248,6);halo(313*k,-186,113,mint);box(310*k,-250,6,126,mint)}
 for(const [face,[x,y]] of Object.entries(origin))at(x*100,y*100,0,()=>{
  if(face==='rack')casework(516,302)
  else if(face==='bed')casework(520,305)
  else casework(280,320)
 })
 c=ctx
 function liner(x,y,ghost=false){
  at(x,y,0,()=>{
   ring(0,-19,37,23,ghost?ink:brass,.07,PI-.07)
   ring(0,-19,28,4,ghost?'#876447':chalk,.07,PI-.07)
   for(const k of [-1,1]){
    box(k*37-12,-21,24,10,ghost?ink:steel,2)
    for(let i=0;i<3;i++)line(27*k+i*3*k,4,31*k+i*3*k,-1,2,ghost?gold:'#572e18')
   }
   box(-14,9,28,16,ghost?ink:copper,4)
   if(!ghost)for(let i=-1;i<=1;i++)box(i*6-1,11,2,11,gold)
  })
 }
 function keeper(x,y,t=0,ghost=false,flex=0){
  at(x,y,t,()=>{
   for(const k of [-1,1]){
    const a=k*(27+flex)
    line(k*14,-12,a,19,10,ghost?ink:chalk)
    line(a,19,k*17,25,10,ghost?ink:brass)
    line(k*21,14,a,11,3,ghost?gold:'#7f4a25')
   }
   box(-29,-21,58,16,ghost?ink:steel,4)
   if(!ghost)knob(0,-13,13)
   else ring(0,-13,12,1,gold)
  })
 }
 function parts(s,time){
  const l=s.parts.liner,b=s.parts.keeper
  at(-508,0,0,()=>{
   disk(0,0,115,ink);ring(0,0,117,6,brass)
   for(let n=0;n<32;n++)at(0,0,n*tau/32,()=>box(-1,-113,2,n%4?5:11,n%4?steel:gold))
   box(-53,10,106,99,wax,6)
   for(const i of [-1,1])box(50*i-3,12,6,130,steel)
   liner(0,45,true)
   if(l.owner==='world')liner(0,45+79*l.pull)
   at(0,0,PI*l.cover,()=>{
    ring(0,0,63,102,wax,0,PI)
    ring(0,0,85,5,brass,0,PI)
    for(let i=1;i<10;i++)at(0,0,i*PI/10,()=>box(23,-4,53,8,steel,4))
    box(-109,-7,218,14,brass,6)
    knob(-99,0,17)
   })
   disk(0,0,20,steel);bolt(0,0,11)
   type('G U L L Y    /    4',0,-135,13)
  })
  at(508,0,0,()=>{
   type('R E L I E F   •   6',0,-135,13)
   box(-107,-104,39,225,wax,9);box(-92,-94,10,201,steel)
   for(let i=-4;i<=5;i++)box(-112,i*19,11,2,gold)
   for(let i=0;i<11;i++)box(-47,-92+i*18,156,11,steel,4)
   disk(12,48,39,ink);ring(12,48,34,4,brass)
   ring(12,48,92,4,ink,-PI/2,0)
   const tongue=()=>at(12,48,b.pull*PI/2,()=>{
    box(-9,-90,18,94,brass,5);bolt(0,0,14)
    keeper(0,-79,0,true)
    if(b.owner==='world')keeper(0,-79,0,false,4*(1-b.cover))
   })
   if(!b.pull)tongue()
   const y=-58+138*b.cover
   box(-101,y-27,28,54,brass,7)
   // Inclined cam on the sliding weight parts the two shield jaws.
   line(-83,y,-49,-38+55*b.cover,10,gold)
   for(const k of [-1,1]){
    const x=12+k*(23+53*b.cover)
    box(x-23,-83,46,91,wax,6)
    box(x-k*19-3,-80,6,85,brass)
    for(const j of [-66,-12])bolt(x,j)
   }
   if(b.pull)tongue()
   knob(-87,y)
   box(-88,123,176,3,brass)
  })
 }
 function bed(s,time){
  const hit=A.contact(s),d=s.dog
  at(0,365,0,()=>{
   type('B E A R I N G    B E D     /     I I',0,-133,11)
   box(-2,-109,4,216,brass)
   for(const side of [-1,1]){
    for(let i=0;i<12;i++){
     const x=side*(223-i%3*4),y=-98+i*17
     line(x,y,x-6*side,y+2,1,'#77959a')
    }
    for(const x of [178*side,70*side]){
     box(x-3,-111,6,222,wax)
     bolt(x,-112);bolt(x,112)
    }
   }
   for(const p of A.parts){
    const a=s.parts[p],left=p==='liner',k=left?1:-1
    const [x,y,u,v]=A.seats[p].map(n=>100*n)
    const load=A.deflection(s,p)/A.guides[p].clearance
    at(x,y,0,()=>{
     type(left?'J   /   1':'J   /   2',0,-80*k,13)
     for(const sign of [-1,1]){
      box(sign*54-5,-32,10,88,steel,3)
      bolt(sign*54,-22,4)
      box(sign*54-6,69*k-6,12,12,brass,3)
     }
     if(left){
      box(-97,-34,194,27,steel,5)
      liner(0,0,true)
      disk(0,-19+load*13,26,steel);disk(0,-19+load*13,17,ink);bolt(0,-19+load*13,11)
      if(a.owner!=='world')liner(0,v*(1-a.fit))
     }else{
      box(-91,-9,182,24,steel,7)
      disk(load*18,4,21,brass);disk(load*18,4,13,ink)
      keeper(0,0,0,true)
      if(a.owner!=='world')keeper(0,v*(1-a.fit),0,false,6*sin(PI*a.fit))
     }
     if(load)halo(0,0,64,hot)
     if(a.owner==='carried')halo(0,v*(1-a.fit),44,hot)
    })
   }
  })
 }
 function carrier(s,id,i,time){
  const [x,y]=A.position(s,i),v=id===A.voice,d=s.dog,active=d?.id===id,hit=active&&A.contact(s)
  at(x*100,y*100,0,()=>{
   const phase=s.event&&v?time*tau/3.2:0
   box(-36,-30,73,75,'#0009',10)
   if(id===A.lever){
    for(const [u,b,w,h] of A.bail)box((u-w)*100,(b-h)*100,200*w,h*200,brass,2)
    box(84,57,46,10,copper,3)
    for(let j=0;j<6;j++)box(89+j*7,57,2,10,gold)
    bolt(62,26);bolt(62,62)
   }
   A.pads.forEach(([a,b],j)=>at(0,0,Math.atan2(b,a),()=>{
    const press=hit&&j+1===hit.pad?d.spring/A.stroke:0
    box(30,-32,16,64,ink,2)
    box(42,-32,4,64,press?hot:steel,1)
    box(30+press*7,-30,4,60,brass)
    for(const h of [-20,20])for(let n=0;n<4;n++)box(41-n*(2.5-1.8*press),h-6,1.6,12,press?gold:steel)
   }))
   box(-34,-34,68,68,active?brass:steel,6)
   for(const a of [-28,28])for(const b of [-28,28])bolt(a,b,3)
   disk(0,0,34,ink)
   // Recessed grooved barrel behind the forward index flange.
   for(let h=8;h>=-7;h-=2){
    disk(0,h,26,v?copper:wax)
    ring(0,h,25.6,.85,'#020e17be',0,PI)
   }
   c.save();c.translate(0,-7);c.scale(.91,.78)
   ring(0,0,31,5,v?brass:steel)
   disk(0,0,28,v?copper:wax)
   for(let n=0;n<6;n++)ring(0,0,28-n*1.35,.7,'#0009')
   at(0,0,phase,()=>{
    for(let n=0;n<12;n++)at(0,0,n*PI/6,()=>box(23,-1,4,2,n?chalk:hot))
    disk(0,-15,4,v?gold:chalk)
   })
   c.restore()
   box(-24,-13,48,20,v?'#ffe0a5':chalk,4)
   type(id,0,-3,15,ink)
   for(let n=-1;n<=1;n++)box(n*6-1,9,3,7,v?gold:hot,1)
   if(d&&!active)disk(0,0,34,'#04131b66')
   if(active)ring(0,0,37,2,hit?hot:mint)
  })
 }
 function bore(open,time){
  at(186,62,0,()=>{
   disk(0,0,49,ink)
   for(let n=0;n<5;n++)ring(0,0,46-n*5,3,steel)
   // The final trip retracts the nested sleeves into the stack.
   const lens=1+.89*open
   c.scale(lens,lens)
   disk(0,0,24,'#35757c')
   c.save();c.beginPath();c.arc(0,0,23,0,tau);c.clip()
   box(-24,-24,48,48,['#132734','#99e7df','#215163'])
   for(let i=-2;i<=2;i++)box(-27,i*3+12+3*sin(time+i),60,1,mint)
   // A distant hall, a small coat still hanging beside a grown one.
   line(-16,-13,15,-13,2,ink)
   for(const k of [-1,1]){
    line(k*9,-13,k*9,-8,2,ink)
    box(k*9-6,-9,12,k===1?24:13,k===1?ink:'#792f1e',4)
   }
   for(const k of [-1,1]){
    const length=k===1?21:11
    line(k*12,-7,k*17,length-14,3,k===1?ink:'#792f1e')
    line(k*9,-7,k*9,length-8,.65,'#c79465')
    for(let i=0;i<3;i++)disk(k*9+1,-6+i*3,.6,gold)
   }
   box(-24,49*open-24,48,48,wax)
   c.restore()
  })
 }
 function rack(s,time,open){
  const hit=A.contact(s),d=s.dog
  for(const [i,j] of A.edges){
   const [x,y]=A.nodes[i],[a,b]=A.axis(i,j)
   at(100*x,100*y,Math.atan2(b,a),()=>{
    for(const k of [-1,1]){
     box(0,k*18-8,124,16,ink)
     box(0,k*18-5,124,10,steel)
     for(let n=1;n<13;n++)box(n*9,k*18-2,2,5,'#07111398')
    }
    if(i===5&&j===6||i===6&&j===7){
     const p=i===5?'liner':'keeper',fit=A.mounted(s,p),load=A.deflection(s,p)/A.guides[p].clearance
     at(62,0,i===5?0:PI/2,()=>{
      c.scale(.55,.55)
      if(i===5){
       disk(0,load*12,26,steel);liner(0,19,!fit)
      }else{
       disk(load*14,2,19,brass);keeper(0,0,0,!fit)
      }
     })
     type(i===5?'J1':'J2',62,37,11,fit?mint:gold)
    }
   })
  }
  for(const [i,[x,y]] of A.nodes.entries())at(100*x,100*y,0,()=>{
   if(i!==6){
    disk(0,0,39,ink);ring(0,0,36,5,i===7?brass:steel)
    ring(0,0,26,2,'#375157')
    if(i===7){
     type('03:17',0,-3,16,gold)
     type('VOX',0,13,10,chalk)
    }else bolt(0,0,13)
   }
   if(d&&(i===d.from||i===d.to))ring(0,0,41,2,mint)
  })
  bore(open,time)
  // Scarf heels and indicators are in front of the fixed pocket rims.
  for(const p of A.parts){
   const g=A.guides[p],[x,y]=A.nodes[g.from]
   at(x*100,y*100,p==='liner'?0:-PI/2,()=>{
    const run=A.deflection(s,p),q=46+100*g.clearance/g.slope
    if(!A.mounted(s,p)){
     box(q,-25,8,50,ink)
     box(q,-23,6,46,hit?.kind===p?hot:copper)
    }
    box(44,-48,36,8,ink)
    box(46,-46,29,4,steel)
    box(72,-49,3,10,hot)
    box(45+26*run/g.clearance,-50,4,12,chalk)
   })
  }
  type('A R C H I V E    •    1 9 1 2',0,-131,13,chalk)
  type('M E R I D I A N    W O R K S',0,132,10)
  if(d){
   const [x,y]=A.nodes[d.from],[u,v]=A.nodes[d.to]
   line(x*100,y*100,u*100,v*100,3,mint)
  }
  s.seats.forEach((id,i)=>{if(id)carrier(s,id,i,time)})
  if(hit){
   const [x,y]=hit.at.map(n=>100*n),p=d.spring/A.stroke
   halo(x,y,34+p*12,hot);ring(x,y,10+p*5,3,hot)
   for(let i=0;i<6;i++)at(x,y,i*PI/3,()=>box(13+p*6,-1,6,2,chalk))
   disk(x,y,4,chalk)
   // A projecting winding bail can load the dog before a nose touches.
   // Show that spring at the actual point, normal to the contact plane.
   if(hit.pad>4){
    const [a,b]=A.axis(d.from,d.to)
    at(x,y,Math.atan2(b,a),()=>{
     box(-25,-7,24,14,ink)
     for(let j=0;j<6;j++)line(-3-j*(3-p*2),j%2?5:-5,-3-(j+1)*(3-p*2),j%2?-5:5,2,gold)
     box(-24+12*p,-8,3,16,hot)
    })
   }
  }
  if(s.event){
   const f=A.recording(s).envelope
   for(let i=0;i<32;i++){
    const h=f[(Math.floor(time*10)+i)%32]*25*open
    box(91+i*4,-122-h/2,2,h+1,mint)
   }
   ring(186,-62,52,3,mint,time,time+2.5)
   // Index the trace to the same angular phase as the turning flange.
   const level=f[Math.floor(time*10)%f.length]
   ring(186,62,46,2+level*3,mint,PI*.4,PI*.4+.18+level)
   halo(186,62,43+level*16,'#97cebc')
  }
 }
 return (s,time,open)=>{
  c.drawImage(wall,-900,-700,1800,1400)
  for(const k of [-1,1])for(let i=0;i<23;i++){
   const y=150-((i*61+time*18)%310)
   ring(314*k+41*sin(i*7+time*.5),y,1+i%4,.7,'#b8fff768')
  }
  parts(s,time);bed(s,time);rack(s,time,open)
 }
}
