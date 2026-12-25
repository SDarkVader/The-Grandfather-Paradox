'use strict'
// A textured perspective renderer for the orthogonal cliff gallery. Cast
// once per screen column, using world-space floor and ceiling coordinates.
function galleryArt(canvas,A){
 const G=Gallery,ctx=canvas.getContext('2d',{alpha:false})
 const {sin,cos,abs,max,min,PI}=Math
 const tex={},tau=PI*2,ink='#030d13',mint='#b9fff1',gold='#e5ba76',ivory='#f3e5c2'
 const steel=['#0c181f','#809799','#3b5b62','#162932','#06131c']
 const brass=['#42281d','#f0cb93','#ba8950','#714028','#2a1d18']
 const px=2
 let c,w,h
 function create(name,width,height=480,scale=px){
  const a=document.createElement('canvas')
  a.width=width*scale;a.height=height*scale
  c=a.getContext('2d',{alpha:false,willReadFrequently:true});c.scale(scale,scale)
  tex[name]={c,width:a.width,height:a.height};w=width;h=height
 }
 function store(name){
  const t=tex[name]
  t.pixels=new Uint32Array(t.c.getImageData(0,0,t.width,t.height).data.buffer)
 }
 let seed=1912
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tint(g,m){m.forEach((a,i)=>g.addColorStop(i/(m.length-1),a));return g}
 const grad=(x,y,v,u,m)=>tint(c.createLinearGradient(x,y,v,u),m)
 function box(x,y,a,b,m){c.fillStyle=Array.isArray(m)?grad(x,y,x+(a<b?a:0),y+(a<b?0:b),m):m;c.fillRect(x,y,a,b)}
 function line(x,y,a,b,n,m){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=m;c.lineWidth=n;c.stroke()}
 function disk(x,y,r,m){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=m;c.fill()}
 function glow(x,y,r,color){disk(x,y,r,tint(c.createRadialGradient(x,y,0,x,y,r),[color+'aa',color+'22',color+'00']))}
 function arc(x,y,r,n,m,a=0,b=tau){c.strokeStyle=m;c.lineWidth=n;c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
 function type(v,x,y,n,m=ivory,style='bold'){
  c.font=style+' '+n+'px Georgia';c.textAlign='center';c.fillStyle=m;c.fillText(v,x,y)
 }
 function bolt(x,y){disk(x,y+1,2.8,ink);disk(x,y,2,grad(x-2,y-2,x+2,y+2,steel));line(x-1,y,x+1,y,.8,ink)}
 function noise(n){
  for(let i=0;i<n;i++)box(rand()*w,rand()*h,rand()*3,.6+rand()*3,i%4?'#0002':'#d0fff617')
 }
 function concrete(){
  box(0,0,w,h,grad(0,0,0,h,['#030a10','#283d42','#162931','#24383c','#030a10']))
  for(let j=0;j<280;j++)box(w*rand(),0,rand()*6,h*rand(),'#0309170e')
  noise(w*h/9)
  for(let i=22;i<h;i+=81){box(0,i,w,1,ink);box(0,i+1,w,1,'#ffffff15')}
  for(const x of [0,w-10]){
   box(x,0,10,h,steel)
   for(let y=9;y<h;y+=24)bolt(x+5,y)
  }
  for(const y of [20,42,452,468])box(0,y,w,10,steel)
 }
 function pipe(x,r){
  box(x-r+5,0,2*r+3,h,'#0007');box(x-r,0,2*r,h,brass)
  for(let y=64;y<480;y+=122){
   box(x-r-4,y,r*2+8,18,ink)
   for(let j=0;j<3;j++)box(x-r-3,y+6*j,2*r+6,5,['#45555a',ivory,'#4c5755'])
  }
 }
 function light(x,y){
  line(x,0,x,y-12,2,ink);box(x-16,y-14,32,6,brass)
  box(x-8,y-8,16,19,'#ffca78')
  for(let n=-1;n<=1;n++)box(x+n*7,y-8,1.4,20,ink)
  box(x-10,y+10,20,4,brass);glow(x,y,60,'#ff9c38');glow(x,y,21,'#ffdd92')
 }
 for(const name of ['glass','seaL','seaR']){
  create(name,300);concrete()
  c.save()
  c.beginPath();c.roundRect(16,47,268,372,[132,132,8,8]);c.clip()
  box(0,0,w,h,grad(0,43,0,430,['#194457','#99cec6','#528c98','#346575','#0e3746','#03151f']))
  for(let j=0;j<35;j++){
   const x=rand()*460
   line(x,0,x-170,420,rand()*26,'#efffff0b')
  }
  for(let j=0;j<1100;j++)box(w*rand(),127+rand()*180,rand()*33,.3+rand(),j%2?'#dcfff533':'#14283829')
  for(let j=0;j<80;j++)line(w*rand(),420,170+rand()*120,340+rand()*66,3,'#041c2590')
  for(let j=0;j<90;j++){
   const x=w*rand(),y=h*rand()
   arc(x,y,rand()*1.8,.7,'#d1fff77a');line(x,y,x+.6,y+rand()*19,.55,'#d0fff740')
  }
  for(const x of [72,146,220])box(x,0,7,h,steel)
  for(const y of [172,343,386])box(0,y,w,8,steel)
  c.restore()
  for(const r of [136,128]){
   arc(150,181,r,6,r===136?ink:gold,PI,tau)
   for(const k of [-1,1])box(147+k*r,180,6,242,steel)
  }
  for(const x of [26,274])pipe(x,5)
  for(let j=0;j<6;j++){box(34,408+j*6,232,4,steel)}
  store(name)
 }
 for(const name of ['column','side','vault','return']){
  create(name,name==='vault'?250:name==='return'?310:86);concrete()
  for(const x of [17,w-17])pipe(x,7)
  if(w<100){
   for(let j=0;j<3;j++)box(29,200+j*7,w-58,3,brass)
   box(33,264,w-66,77,ink);box(40,269,w-80,66,mint);glow(w/2,300,54,'#69ddd8')
   for(let j=0;j<7;j++)box(32,269+j*11,w-64,2,steel)
   if(name==='column'){
    for(const [year,y] of [[1890,389],[1893,369],[1897,343],[1900,322],[1903,313],[1912,312]]){
     line(25,y,55,y-1,1.6,'#030b13')
     line(25,y+1,54,y,.75,'#f9c881')
     if(year!==1903)type(year,38,y-3,6,'#f1d7a8','italic')
    }
   }
  }else{
   const x=w/2
   for(const r of [88,80,72,64,53])arc(x,260,r,8,grad(0,165,0,353,r===80?brass:steel))
   for(let n=0;n<14;n++)box(x-44,217+n*6,88,5,steel)
   for(let j=0;j<24;j++)bolt(x+84*sin(j*tau/24),260+84*cos(j*tau/24))
   light(x,99)
   if(name==='return'){
    box(34,200,w-68,132,ink);box(36,202,w-72,128,brass);box(38,204,w-76,124,'#112026')
    type('M E R I D I A N',x,233,17,gold)
    type('THE SOUNDING HOUSE',x,264,16)
    type('1 9 1 2',x,289,16,gold)
    type('ACOUSTIC   •   GALLERY',x,311,10)
   }
   for(const x of [40,w-40])pipe(x,4)
  }
  store(name)
 }
 for(const name of ['floor','roof']){
  create(name,512,512,1)
  box(0,0,w,h,name==='floor'?'#233942':'#142630')
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*128,y=j*128
   box(x,y,128,128,'#ffffff09');box(x,y,127,127,ink);box(x+3,y+3,123,123,'#23343a')
   for(const a of [9,119])for(const b of [9,119])bolt(x+a,y+b)
   if(name==='roof')for(let n=0;n<6;n++)box(x+12+n*19,y,15,128,n===1?brass:steel)
  }
  noise(27000)
  for(const y of [1,115])box(0,y,512,9,steel)
  for(let i=0;i<128;i++)box(i*4,10,2,105,'#06101885')
  if(name==='roof')box(0,243,w,35,steel)
  store(name)
 }
 const origin={rack:[0,0],bed:[0,3.65],liner:[-5.08,0],keeper:[5.08,0]}
 const panel=document.createElement('canvas');panel.width=2600;panel.height=700
 const pc=panel.getContext('2d')
 const paint=archiveArt(pc,A,origin)
 const lamps={}
 for(const [id,x,width] of G.bays){
  create(id,width*100);concrete()
  const j=w/2
  for(const k of [-1,1])pipe(j+k*(w/2-21),9)
  if(w>200){
   for(const k of [-1,1])light(j+k*117,142)
   type(id==='drum'?'I':'II',j,137,57,gold,'normal')
   box(41,158,w-82,39,brass);box(43,160,w-86,35,ink)
   type(id==='drum'?'SUSPENDED  RESONATOR':'RECORDING  ARCHIVE',j,184,18)
   for(let i=0;i<21;i++)box(29+i*17,429,12,18,steel)
  }else{
   light(j,155)
   for(let i=0;i<9;i++)box(41+i*10,202,7,224,steel)
  }
  const b=document.createElement('canvas');b.width=c.canvas.width;b.height=c.canvas.height
  b.getContext('2d').drawImage(c.canvas,0,0)
  lamps[id]=b
 }
 let last=-1,prior1,prior2,floor
 function landing(l){
  create('lift',198);concrete()
  for(let i=0;i<9;i++){
   line(9+i*20,112,30+i*20,475,7,steel[2])
   line(30+i*20,112,9+i*20,475,4,steel[1])
  }
  for(const x of [4,181])box(x,0,13,480,brass)
  box(20,255,158,134,brass);box(24,259,150,126,ink)
  type(l.floor?'↑':'↓',99,318,54,mint)
  type(l.floor?'UPPER':'LOWER',99,352,27,gold);type('G A L L E R Y',99,374,15)
  store('lift')
  if(!l.floor)return
  for(const [id,x,width] of G.bays){
   c=tex[id].c;w=width*100;c.drawImage(lamps[id],0,0,w,480)
   if(w>200){
    const left=id==='drum'
    box(70,75,260,80,ink);type(left?'III':'IV',200,137,55,gold)
    box(43,160,314,35,ink);type(left?'PRESSURE  COFFIN':'LISTENING  MACHINE',200,184,18)
    if(left){
     for(let i=0;i<5;i++)arc(200,320,95-i*8,7,steel[i])
     disk(200,320,60,'#154654');line(200,320,311,320,13,gold)
     for(const a of [-1,1])for(const b of [-1,1])box(191+a*83,298+b*73,18,44,brass)
    }else{
     for(const d of [-1,1]){
      disk(200+d*123,288,38,gold);disk(200+d*123,288,30,ink)
      line(200+d*123,288,200+d*60,220,10,gold);line(200+d*60,220,200,288,10,gold)
     }
     box(98,335,204,62,ivory)
     for(let i=0;i<94;i++)box(106+i*2,364,1,22*sin(i*.6)*sin(i*.19),ink)
    }
    box(178,438,44,6,(left?l.hatch.media:l.ear.relief)?gold:mint)
   }
   store(id)
  }
 }
 function refresh(a,b,t,force){
  if(!force&&(!a.complete&&!b.event||t-last<.15))return
  last=t
  if(force||b.event){pc.setTransform(2,0,0,2,1300,350);paint(b,t,b.event?1:0)}
  for(const [id,x,width] of G.bays){
   if(!force&&!(id==='drum'?a.complete:id==='rack'&&b.event))continue
   c=tex[id].c;w=width*100
   c.drawImage(lamps[id],0,0,w,480)
   c.save();c.translate(w/2,322)
   if(id==='drum'){
    c.scale(.535,.535);drumFace(c,a,99,a.complete?1:0,t)
   }else{
    const large=id==='rack',sw=large?516:280,sh=large?302:320,k=large?.68:.50
    c.drawImage(panel,1300+200*origin[id][0]-sw,350-sh,sw*2,sh*2,-sw*k/2,-sh*k/2,sw*k,sh*k)
   }
   c.restore()
   const done=id==='drum'?a.complete:id==='rack'?b.event:b.parts[id].owner!=='world'
   box(w/2-20,440,40,5,done?brass:mint)
   if(!done)glow(w/2,442,35,'#57ebda')
   store(id)
  }
 }
 const plate=tex.return.c.canvas,oldPlate=document.createElement('canvas')
 oldPlate.width=plate.width;oldPlate.height=plate.height
 oldPlate.getContext('2d').drawImage(plate,0,0)
 function dock(l,a,b,t){
  c=tex.return.c
  c.drawImage(oldPlate,0,0,310,480)
  if(!l?.floor){
   const enabled=Lower.ready(l,a,b)
   box(5,190,300,220,steel);box(8,193,294,214,ink)
   c.save();c.translate(10,219);c.scale(.29,.29)
   paintCradle(c,l?.pod||Lower.podStart(),l?.ear.relief?.imprint||[],t)
   c.restore()
   if(!enabled)box(9,218,292,175,'#03080c99')
   type('M E R I D I A N   /   R E T U R N',155,211,11,enabled?mint:gold)
   box(133,398,44,4,enabled?mint:steel)
   if(enabled)glow(155,400,32,'#57ebda')
  }
  store('return')
 }
 let image,out,W,H,f
 const unpack=(v,n)=>((v>>>n)&255)
 function render(p,a,b,t,force,pulse,l){
  if(floor!==l?.floor){floor=l?.floor;force=true}
  if(!tex.lift||force||prior2!==b){landing(l||{floor:0});dock(l,a,b,t)}
  if(!floor)refresh(a,b,t,force||last<0||prior1!==a||prior2!==b)
  prior1=a;prior2=b
  if(W!==canvas.width||H!==canvas.height){
   W=canvas.width;H=canvas.height;f=max(W*.50,H*.84)
   image=ctx.createImageData(W,H);out=new Uint32Array(image.data.buffer)
  }
  const s=sin(p.yaw),co=cos(p.yaw),mid=H/2,eye=G.eye
  const deck=tex.floor.pixels,roof=tex.roof.pixels
  // Horizontal planes: one perspective divide per row.
  for(let j=0;j<H;j++){
   const down=j+.5-mid,low=down>0
   const d=f*(low?eye:eye-G.height)/down
   if(d>22)continue
   const dx=d*co/f,dz=d*s/f,src=low?deck:roof
   let x=p.x+s*d-dx*(W-1)/2,z=p.z-co*d-dz*(W-1)/2
   for(let i=0,k=j*W;i<W;i++,k++,x+=dx,z+=dz){
    let v=src[((Math.floor(z*128)&511)<<9)+(Math.floor((x+10)*128)&511)]
    if(low){
     const u=abs(x)
     if(abs(z-4.3)<.036&&((u>.35&&u<5.65)||(u>5.78&&u<8.35)))v=0xff88cebd
     if(abs(u-5.8)<.025||abs(u-1.1)<.025)v=0xff508bb0
     if(z<4.3&&z>1.1&&abs(z*6%1-.5)<.11&&abs(u-5)<.14)v=0xff5187a8
    }
    if(low&&pulse){
     // Conduction in the wet floor, radiating from a sea-loaded sill.
     const age=t-pulse
     if(age>0&&age<1.2&&abs(z-age*8)<.12)v=0xff9a9681
    }
    out[k]=v
   }
  }
  for(let i=0;i<W;i++){
   const {wall,d,u}=G.ray(p,(i+.5-W*.5)/f)
   const m=tex[wall.tex],col=min(m.width-1,Math.floor(u*m.width))
   const begin=max(0,Math.ceil(mid-(G.height-eye)*f/d-.5)),end=min(H,Math.ceil(mid+eye*f/d-.5))
   const dy=m.height*d/(G.height*f)
   let row=(begin+.5-mid)*dy+m.height*(1-eye/G.height)
   const haze=min(.46,.039*d+(wall.tex==='side'?.15:0)),mul=1-haze
   for(let j=begin,k=i+W*begin;j<end;j++,k+=W,row+=dy){
    // Water shifts behind the mullions, not with the walking camera.
    let y=row|0
    if((wall.tex==='glass'||wall.tex.startsWith('sea'))&&row>365&&row<659&&
       col>66&&col<532&&(col-144+148)%148>15){
     y+=Math.floor(4*sin(t*.95+u*4)+2*sin(row*.036-t*1.3))
    }
    const v=m.pixels[col+m.width*y]
    out[k]=0xff000000|(unpack(v,0)*mul+6*haze)|((unpack(v,8)*mul+35*haze)<<8)|((unpack(v,16)*mul+44*haze)<<16)
   }
   // Broken reflections sample the actual surface above the water film.
   for(let j=end,k=i+W*end;j<H;j++,k+=W){
    const q=(j-end)*dy,warp=sin(q*.17+t+u)*3+sin(q*.62+t)*2
    const v=m.pixels[col+m.width*max(0,min(m.height-1,Math.floor(m.height-1-q*1.09+warp)))],g=out[k]
    const r=max(0,.48-q*.00087)
    out[k]=0xff000000|((g&255)*.72+(v&255)*r)|((unpack(g,8)*.75+unpack(v,8)*r)<<8)|((unpack(g,16)*.81+unpack(v,16)*r)<<16)
   }
   // Guard tube and ceramic saddles sit between the viewer and cabinet.
   const hit=G.railHit(p,(i+.5-W*.5)/f,d)
   if(!hit)continue
   const top=mid+(eye-G.rail.top)*f/hit.d,span=f*G.rail.thickness/hit.d
   if(top>H)continue
   const shade=hit.post?[0xff191009,0xffcecbb5,0xff85816f,0xff59564d,0xff2a2924]:
    [0xff161512,0xff95c7db,0xff5681a4,0xff264765,0xff11202a]
   for(let j=Math.ceil(top);j<min(top+span,H);j++)out[j*W+i]=shade[Math.min(4,Math.floor((j-top)*5/span))]
   if(hit.post)for(let j=Math.ceil(top+span);j<min(H,mid+eye*f/hit.d);j++)
    out[j*W+i]=j<top+span*2?0xffa9c7d8:0xff19232b
  }
  ctx.putImageData(image,0,0)
  if(floor){
   const pool=ctx.createLinearGradient(0,0,0,H)
   pool.addColorStop(0,'#000616ad');pool.addColorStop(.56,'#06485022');pool.addColorStop(1,'#00151e99')
   ctx.fillStyle=pool;ctx.fillRect(0,0,W,H)
  }
  // The two porcelain edges catch light at arm's reach, not through
  // a column. Spent discoveries have no active inlay.
  for(const [id,x,span] of G.bays){
   if(!G.reachable(p,id)||(floor?(id==='drum'?l.hatch.media:id==='rack'?l.ear.relief:true):id==='drum'?a.complete:id==='rack'?b.event:b.parts[id].owner!=='world'))continue
   for(const sign of [-1,1]){
    const xx=x+sign*(span*.5-.105),{side,depth}=G.project(p,xx,1.1)
    if(depth<=0||abs(side)>1||G.ray(p,side).wall?.id!==id)continue
    const X=W/2+side*f,len=min(H*.5,f*.83/depth)
    ctx.fillStyle='#9df1df8a';ctx.fillRect(X-1.8,mid-len,3.6,len*2)
    ctx.fillStyle='#b4f7eb';ctx.fillRect(X-3,mid-5,6,10)
   }
  }
  const delay=t-pulse
  if(pulse&&delay>.68&&delay<1.7){
   const l=G.project(p,0,0)
   if(l.depth>0&&abs(l.side)<1&&G.ray(p,l.side).wall.tex.startsWith('sea')){
    const x=W/2+l.side*f,y=mid-.35*f/l.depth
    const fog=ctx.createRadialGradient(x,y,0,x,y,1.24*f/l.depth)
    fog.addColorStop(0,'rgba(201,255,238,'+(.45*(1.7-delay))+')')
    fog.addColorStop(1,'rgba(131,235,248,0)')
    ctx.fillStyle=fog;ctx.fillRect(0,0,W,H)
   }
  }
  const vignette=ctx.createRadialGradient(W/2,mid,H*.29,W/2,mid,Math.hypot(W,H)*.53)
  vignette.addColorStop(0,'#02121900');vignette.addColorStop(.74,'#020c161b');vignette.addColorStop(1,'#01080ed6')
  ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H)
 }
 return render
}
