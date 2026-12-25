'use strict'
// Front hall, after the second crossing. The still layer is cached separately
// from the box, its imprint, and the moving receiver and its cloth lead.
function paintHouse(c,s,imprint,time=0,elapsed=0){
 const {sin,cos,PI,max,min}=Math,ink='#090d11',warm='#ffdb99',brass=['#352018','#bc7841','#ffdc8c','#865633','#342016','#d79a54','#301a11'],
 ebony=['#030708','#325053','#152427','#0e1417','#020408','#141b1d'],oak=['#26100d','#9c5631','#532114','#371b14','#66311f','#1f0f0b']
 const gradient=(g,a)=>{a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
 const v=(y,h,a)=>gradient(c.createLinearGradient(0,y,0,y+h),a)
 const u=(x,w,a)=>gradient(c.createLinearGradient(x,0,x+w,0),a)
 const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
 function path(p,m,weight=0){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  if(weight){c.lineWidth=weight;c.strokeStyle=m;c.stroke()}else{c.closePath();c.fillStyle=m;c.fill()}
 }
 function oval(x,y,w,h,m){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=m;c.fill()}
 function glow(x,y,r,m){oval(x,y,r,r,gradient(c.createRadialGradient(x,y,0,x,y,r),[m,m.slice(0,7)+'00']))}
 function inscribe(str,x,y,n,m=warm){c.font=n+'px Georgia';c.fillStyle=m;c.textAlign='center';c.fillText(str,x,y)}
 function cap(x,y,r){oval(x,y,r,r,v(y-r,r*2,brass));path([x-r*.63,y+r*.4,x+r*.63,y-r*.4],ink,1)}
 function garland(x,y,w,d){
  for(let i=-1;i<=1;i+=2){
   const p=[]
   for(let j=0;j<36;j++){
    const t=j/35,b=y+sin(t*2*PI)*d,a=x+i*w*t
    p.push(a,b)
    if(j%5===3){oval(a,b+4,2,5,'#c08749');oval(a,b-4,2,5,'#c08749')}
   }
   path(p,'#e6b167',1)
  }
 }
 if(!paintHouse.still){
  const scene=document.createElement('canvas'),live=c
  scene.width=1500;scene.height=900;c=scene.getContext('2d')
  c.scale(1.5,1.5)
  let seed=1912
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  rect(0,0,1000,600,u(0,1000,['#060d11','#263336','#14242a','#433934','#0f191c']))
  for(let i=0;i<55;i++)for(let j=0;j<6;j++){
   const x=i*19-9,y=j*38+12+(i%2)*19
   path([x-8,y,x,y-17,x+8,y,x,y+17,x-8,y],'#0a0a0c52',2)
   oval(x,y,2,6,'#c2986130')
  }
  rect(0,179,1000,135,ink)
  for(let i=0;i<12;i++)rect(i*88,187,84,132,u(i*88,84,['#221916','#120f10','#150f0d','#41281d']))
  rect(0,170,1000,15,v(170,15,oak))
  // Wooden lintel and fanlight. The ocean-blue light only enters through the glass.
  rect(315,0,362,324,u(315,362,['#301c17','#0e1012','#38271c']))
  rect(322,0,348,326,ink)
  for(const x of [344,612]){
   rect(x,0,40,257,v(0,257,['#1e3749','#adc7c1','#39768a','#20313e']))
   for(let j=0;j<6;j++){
    const y=j*44
    path([x,y+20,x+20,y,x+40,y+20,x+20,y+44,x,y+20],'#243032',2)
    oval(x+20,y,4,5,'#d79f58')
   }
  }
  rect(403,0,191,331,u(403,191,['#2d2520','#12161b','#42332b']))
  oval(499,68,73,82,v(0,152,['#3c6782','#90c4ca','#5a858a','#283d41']))
  for(let i=0;i<12;i++){
   const a=i*PI/6;path([499,68,499+74*cos(a),68+83*sin(a)],'#213033',3)
  }
  for(const r of [39,35,29])oval(499,68,r,r,r===35?'#72969e':'#141e26')
  oval(499,68,12,12,'#aaa172')
  for(const x of [385,594])rect(x,0,17,311,u(x,17,ebony))
  for(const x of [420,504]){
   rect(x,165,73,122,u(x,73,ebony))
   rect(x+4,169,65,115,'#151517')
  }
  oval(568,190,8,17,ink);cap(568,190,8)
  for(const x of [327,652])rect(x,0,16,324,u(x,16,oak))
  glow(427,110,270,'#5fbdd02e')
  // The stair descends into shadow beside a portrait in profile.
  for(let i=0;i<9;i++){
   const x=i*30,y=78+i*18
   rect(x,y+95,38,154,ink)
   rect(x-3,y+94,42,6,'#38291e')
   rect(x+13,y,8,97,u(x+13,8,oak))
   for(const q of [18,53,76])oval(x+17,y+q,6,10,u(x+11,12,oak))
  }
  path([0,68,284,237],'#080c0c',18);path([0,63,284,232],'#664834',3)
  rect(260,214,25,88,u(260,25,oak));oval(272,205,17,17,u(255,34,oak))
  for(const [r,m] of [[67,ink],[63,u(152,126,brass)],[58,ink],[53,'#72583b'],[51,v(19,138,['#424541','#af8d65'])]])oval(216,86,r,r*1.22,m)
  oval(214,78,22,29,ink);oval(195,76,13,18,ink)
  path([231,67,241,83,234,84,231,98,222,101,225,112,249,133,231,144,198,144,182,132,208,110,205,93],ink)
  path([211,104,222,110,230,105],'#ba965f',2)
  // Gas sconce and diffuse throw on damask.
  glow(852,69,202,'#ff93236e')
  rect(848,96,8,66,u(848,8,brass))
  oval(851,138,14,21,u(837,28,brass))
  oval(852,80,23,38,v(42,76,['#ffca74','#fff9cc','#c16135']))
  for(const y of [42,109])rect(832,y,40,9,u(832,40,brass))
  glow(852,80,79,'#ffca6590')
  rect(0,0,1000,322,v(0,322,['#0004063c','#03121915','#050d12ae']))
  rect(0,298,1000,302,v(298,302,['#28191a','#805137','#583322','#170f12','#050911']))
  for(let i=0;i<3300;i++){
   const x=rnd()*1000,y=300+rnd()*295
   rect(x,y,rnd()*138,1,rnd()>.5?'#1807072b':'#f4b7780c')
  }
  for(let i=0;i<5;i++)rect(0,312+i*56,1000,2,'#12090b66')
  path([324,298,392,298,135,599,20,599],'#a7eaed15')
  glow(822,345,153,'#ffb73124')
  oval(350,477,238,30,'#070809bd');oval(733,448,217,30,'#070809cc')
  for(let i=0;i<8000;i++)rect(rnd()*1000,rnd()*595,1,.7,rnd()>.5?'#c2ded416':'#090d101b')
  paintHouse.still=scene;c=live
 }
 c.save();c.beginPath();c.rect(0,0,1000,600);c.clip()
 c.drawImage(paintHouse.still,0,0,1000,600)
 for(let i=0;i<40;i++)oval(335+(73*i)%329+8*sin(time*.38+i),(i*83+time*4)%297,.75,.75,'#c9ede788')
 const lift=s.object
 // A walnut comb box with steel teeth and an embossed brass strip.
 for(const x of [153,504])oval(x,475,27,17,v(458,34,brass))
 rect(119,395,422,80,u(119,422,oak))
 for(const y of [402,461])rect(115,y,430,12,v(y,12,oak))
 for(const x of [128,512]){
  rect(x,413,20,49,u(x,20,brass));cap(x+10,420,4);cap(x+10,456,4)
 }
 rect(304,419,52,34,u(304,52,brass));oval(330,432,6,6,ink);rect(327,434,6,13,ink)
 for(const x of [225,435])garland(x,437,62,6)
 path([120,401,151,301,509,301,540,401],v(301,100,oak))
 path([135,394,162,308,498,308,525,394],ink)
 for(const x of [172,455])rect(x,308,32,80,u(x,32,brass))
 rect(204,311,251,71,v(311,71,['#442715','#db9b58','#f3d697','#bb7940','#6c3c19','#331c15']))
 if(imprint?.length){
  const points=[]
  imprint.forEach((n,i)=>points.push(214+i*7.42,362-n*.042))
  path(points,'#ffdb87',5);path(points,'#3e231f',3.4)
 }
 for(let j=0;j<29;j++)rect(215+j*8,370,7,24-j%3,u(215+j*8,7,ebony))
 rect(175,385,313,10,v(385,10,brass))
 const y=400-180*lift,wide=215-45*lift
 const panel=(d,m)=>path([149+d,300,511-d,300,330+wide-d,y-10,330-wide+d,y-10],m)
 panel(0,u(130,390,oak));panel(9,'#bb804c');panel(12,u(146,368,lift>.5?ebony:oak))
 c.save();c.translate(330,300+(y-310)*.5);c.scale(1,max(.015,Math.abs(y-310)/96))
 garland(0,0,151,10)
 oval(0,0,74,35,'#ad743c');oval(0,0,71,33,'#131418')
 inscribe(lift>.5?'1 9 1 2':'M E R I D I A N',0,6,lift>.5?24:15)
 if(lift>.60){
  // The clipped return stub is tucked into the inside of the lid.
  c.save();c.translate(-112,3);c.rotate(-.13)
  rect(-49,-22,101,50,'#040507aa');rect(-50,-24,100,48,u(-50,100,['#a57245','#f4d49b','#c89963']))
  rect(-47,-21,94,42,'#5d321c');rect(-46,-20,92,40,'#dfbb84')
  inscribe('RETURN',0,-3,14,'#452819');inscribe('03 · 17',0,14,13,'#412516')
  oval(37,-14,5,5,ink);oval(-49,0,4,4,ink);rect(-39,-26,7,14,v(-26,14,brass))
  c.restore()
 }
 c.restore()
 rect(330-wide,y-10,wide*2,18,v(y-10,18,oak))
 for(const x of [330-wide,300,330+wide-25])rect(x,y-10,25,17,v(y-10,17,brass))
 rect(278,y-7,104,17,v(y-7,17,brass))
 rect(295,y+7,70,7,ink);rect(273,y-8,12,22,u(273,12,brass));rect(374,y-8,12,22,u(374,12,brass))
 if(s.phase==='house')glow(330,y,48,'#ffe4a448')
 // Brass subscriber instrument. A spring hammer shuttles between the two bells.
 const ring=s.phase==='ring',up=s.phase==='call'?min(1,elapsed*2.4):s.phase==='end'?1:0
 const strike=ring&&elapsed%2.45<.92?sin(elapsed*53):0
 rect(621,157,250,249,u(621,250,oak))
 rect(630,166,232,237,u(630,232,ebony))
 rect(638,171,216,228,'#132327')
 for(const x of [648,844])for(const yy of [182,389])cap(x,yy,5)
 for(const x of [695,797]){
  const b=x+strike
  oval(b,210,45,39,ink)
  oval(b,205,44,38,gradient(c.createRadialGradient(b-13,187,1,b,201,45),['#fdf8cd','#d69a5a','#693a1e','#281a11','#d4974f']))
  cap(b,205,7)
 }
 path([746,232,746+strike*10,187],warm,4);oval(746+strike*10,187,9,9,u(737+strike*10,18,brass))
 oval(746,429,169,40,v(389,80,ebony));oval(746,419,167,36,v(383,72,brass));oval(746,412,165,39,v(373,78,ebony))
 rect(667,391,158,34,u(667,158,brass));rect(672,394,148,27,'#121c1c');inscribe('M E R I D I A N',746,413,14)
 oval(746,337,59,50,u(687,118,brass));oval(746,337,52,43,v(294,86,ebony))
 oval(746,340,47,37,ink);oval(746,347,25,18,u(721,50,ebony))
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)oval(731+i*5,340+j*6,2,2,ink)
 for(const x of [676,816])rect(x-9,245,18,59,u(x-9,18,brass))
 c.beginPath();c.moveTo(845,382);c.bezierCurveTo(954,475,962,244-120*up,860+34*up,260-220*up)
 c.strokeStyle='#080e11';c.lineWidth=11;c.stroke();c.strokeStyle='#554232';c.lineWidth=2;c.stroke()
 c.save();c.translate(746+34*up,277-209*up+strike);c.rotate(-up*.27)
 rect(-105,-16,210,32,v(-16,32,ebony))
 for(const i of [-1,1]){
  const x=104*i
  rect(i*71-6,-21,12,42,v(-21,42,brass))
  oval(x,-5,31,26,v(-31,52,ebony))
  rect(x-26,-7,52,30,u(x-26,52,ebony))
  rect(x-31,14,62,9,u(x-31,62,brass))
  oval(x,24,33,10,v(14,20,ebony))
 }
 if(ring)glow(0,-12,83,'#e698313a')
 c.restore()
 const shade=gradient(c.createRadialGradient(500,320,212,500,320,570),['#01040b00','#00050b36','#01040bdb'])
 rect(0,0,1000,600,shade)
 rect(0,490,1000,110,v(490,110,['#01040b00','#01040bd9','#01040b']))
 c.restore()
}
