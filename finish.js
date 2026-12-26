"use strict"
{
 const hub=window.tideHall
 // Sample a soft continuous skylight by elevation. Painted lamp strips
 // repeated on every cube face slid across the glass as the eye moved.
 const cubeMap=new T.CubeTexture(Array.from({length:6},(_,side)=>tex((c,n)=>{
   const data=c.createImageData(n,n),pixels=data.data
   for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
     const u=2*(x+.5)/n-1,v=2*(y+.5)/n-1
     const h=(side===2?1:side===3?-1:-v)/Math.sqrt(1+u*u+v*v)
     const sky=Math.max(h,0),deck=Math.max(-h,0)
     pixels[k++]=19+183*sky+77*deck
     pixels[k++]=33+190*sky+49*deck
     pixels[k++]=41+182*sky+26*deck
     pixels[k++]=255
   }
   c.putImageData(data,0,0)
 },256).image))
 cubeMap.colorSpace=T.SRGBColorSpace;cubeMap.needsUpdate=true
 const brushing=tex((c,n)=>{
   c.fillStyle='#e6e5df';c.fillRect(0,0,n,n)
   for(let j=0;j<7500;j++){
     c.fillStyle=j%3?'#24272009':'#ffffff29';c.fillRect(rnd()*n,rnd()*n,rnd()*195,.26+rnd())
   }
   for(let j=0;j<620;j++){
     c.fillStyle=j%2?'#613a201f':'#ffffff7a'
     c.fillRect(n*rnd(),n*rnd(),.25+1.1*rnd(),2+9*rnd())
   }
   const p=c.getImageData(0,0,n,n),a=p.data
   for(let i=0;i<n*n;i++){
     let x=i%n,y=Math.floor(i/n),j=i*4
     const v=sin(.023*x+.05*y+sin(.121*y)+1.5*sin(.037*x))*4+sin(.08*x+.08*y)*2+24*(rnd()-.5)
     a[j]+=v;a[j+1]+=v;a[j+2]+=v
   }
   c.putImageData(p,0,0)
 })
 const seen=new Set()
 scene.traverse(o=>{
   if(!o.isMesh)return
   let m=o.material
   if(!m?.isMeshPhongMaterial)return
   if(!m.transparent){
     o.receiveShadow=true
     const ws=o.getWorldScale(V());o.castShadow=(o.parent.userData.architecture?m===hub.seam||o.userData.sunshade===true:o.parent!==hall&&o.parent!==scene&&Math.abs(o.getWorldPosition(V()).z)<10)&&Math.max(Math.abs(ws.x),Math.abs(ws.y),Math.abs(ws.z))>.075
   }
   if(m.userData.coating!==undefined){
     m.envMap=cubeMap;m.reflectivity=m.userData.coating;m.combine=T.MixOperation
     if(!m.transparent){m.map=brushing;m.bumpMap=brushing;m.bumpScale=.00023}
     return
   }
   if(seen.has(m)||m.map)return
   seen.add(m)
   if(m.transparent){m.envMap=cubeMap;m.reflectivity=.275;m.combine=T.MixOperation;return}
   m.map=brushing;m.bumpMap=brushing;m.bumpScale=.00078
   const rim=m===steel||m===brass||m===gold
   m.shininess=rim?91:43;m.specular.setHex(rim?0xc4d4d8:0x576969)
   m.envMap=cubeMap;m.reflectivity=rim?.205:.067;m.combine=T.MixOperation
 })
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;const shadowSize=tabletSurface?1024:denseDisplay?2048:1536;sun.shadow.mapSize.set(shadowSize,shadowSize)
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:11,bottom:-12,near:.3,far:48})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.012;sun.shadow.bias=-.00012
 // Contact is baked in two deck-sized transparencies. The ice lies above
 // the steel deck and needs its own contact layer to keep the shoes grounded.
 function contact(works,modern=false){
   const map=tex((c,n)=>{
     c.scale(n/20,n/16);c.translate(10,8)
     function print(x,z,w,d,k,a=0){
       c.save();c.translate(x,z);c.rotate(a);c.scale(w,d)
       const shadow=c.createRadialGradient(0,0,.24,0,0,1)
       for(const [u,alpha] of [[0,k],[.44,.62*k],[.78,.12*k],[1,0]])
         shadow.addColorStop(u,'rgba(2,12,24,'+alpha+')')
       c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
     }
     for(const side of [-1,1]){
       for(let j=-9;j<=9;j++){
         print(j,side*8,2.18,1.47,.44)
         print(side*9.7,j,1.23,2.18,.59)
       }
     }
     if(works){
       for(const [x,z,w,d] of [[-6.58,-5.1,2.28,1],[0,-6.2,2.24,.88],[6.2,-5.3,1.98,1.46],[-6.73,1.82,2.54,1.19]]){
         print(x,z,w*2.04,d*2.38,.71)
         for(let a of [-1,1])for(let b of [-1,1])print(x+a*(w-.149),z+b*(d-.08),.78,.69,.78)
       }
       for(let z of [.24,1.76])print(3.74,z,.73,.55,.98)
       print(0,1,3.36,3.36,.93)
     }else if(modern){
       for(let s of [-1,1]){
         print(5.35+s*1.73,-3.76,1.02,.82,.68)
         print(-5.55+s*1.77,-3.08,1.16,1,.56)
         print(s*5.49,-3.36,3.56,1.21,.43)
       }
     }else{
       for(let a of [-1,1])for(let b of [-1,1]){
         print(a*.643,1+b*.643,.442,.431,.98)
         print(a*.691,1+b*.691,.531,.37,.73)
       }
       print(0,1,1.97,1.93,.94)
       print(1.66,1.86,3.22,1.33,.43,.51)
       print(.78,1.51,2.33,1.29,.46,.51)
       for(let j=0;j<10;j++)print(-8+.49*j,-.31,.84,.44,.4)
       for(let j=0;j<7;j++)for(let a of [-8.1,-3.46])print(a,-.31-.49*j,.42,.94,.43)
       c.clearRect(-8.09,-3.4,4.62,3.07)
     }
   },768)
   const q=mesh(scene,new T.PlaneGeometry(20,16),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,works?.013:.037,0)
   q.rotation.x=-pi/2;q.renderOrder=works?-1:1
   return q
 }
 const worksDeck=contact(true),iceDeck=contact(false),cityDeck=contact(false,true)
 const hemi=scene.children.find(o=>o.isHemisphereLight)
 const skyMat=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false})
 const sky=mesh(scene,new T.SphereGeometry(45,54,28),skyMat,0,0,0)
 sky.renderOrder=-99
 const horizon={
   now:['#4c819d','#a5d1db','#fff5d3','#819fa9','#15728a','#0a3347'],
   future:['#060620','#1d2450','#6d76b6','#193267','#135269','#071523'],
   solar:['#3b6181','#ffac63','#fff1be','#ce7247','#a35637','#6e3331'],
   past:['#335778','#93b7de','#fffcf0','#8798ba','#c5d9e6','#718b9b'],
   home:['#20234c','#c15d64','#ffb966','#94504c','#693e56','#231928']
 }
 // The open horizon is a cylindrical survey panorama, with an independent
 // headland in front of it. Neither the terrain nor the glass can be picked.
 const skies={}
 function drawSea(era){
   if(skies[era])return skies[era]
   let c=document.createElement('canvas');const w=c.width=2048,h=c.height=1024,g=c.getContext('2d')
   let seed=29215,noise=()=>((seed=seed*16807%2147483647)/2147483647)
   const pal=horizon[era]
   const sky=g.createLinearGradient(0,210,0,512)
   sky.addColorStop(0,pal[0]);sky.addColorStop(.73,pal[1]);sky.addColorStop(1,pal[2])
   g.fillStyle=sky;g.fillRect(0,0,w,513)
   for(let j=0;j<2100;j++){
     const x=w*noise(),y=286+224*noise(),length=4+51*noise()
     g.fillStyle=era==='future'?'#363f6419':era==='solar'?'#ffc47516':'#fffbe716'
     g.beginPath();g.ellipse(x,y,length,noise()*4.3,.018,0,tau);g.fill()
   }
   // Distant headlands keep their coordinates through the years.
   for(let i=0;i<3;i++){
     g.globalAlpha=.33+i*.16;g.fillStyle=i===2?pal[5]:pal[3]
     g.beginPath();g.moveTo(0,513)
     for(let x=0;x<=w;x++){
       let a=x/w*tau,d=(sin(7*a+i)+.28*sin(23*a+.116*i)+.081*sin(71*a)+.024*sin(316*a)+noise()*.039)
       g.lineTo(x,509+i*2-(1.07+d)*(15-i*4))
     }
     g.lineTo(w,513);g.closePath();g.fill()
   }
   g.globalAlpha=1
   const sea=g.createLinearGradient(0,512,0,678)
   sea.addColorStop(0,pal[3]);sea.addColorStop(.17,pal[4]);sea.addColorStop(1,pal[5])
   g.fillStyle=sea;g.fillRect(0,512,w,520)
   for(let j=0;j<12600;j++){
     let d=noise()**2*229
     g.fillStyle=era==='solar'?'#ffb56324':j%3?'#0e374e39':'#ffffe84a'
     g.fillRect(w*noise(),512+d,noise()*(d*.128+9),.18+noise()*1.3)
   }
   if(era==='home'||era==='now'){
     for(let j=0;j<54;j++){
       let x=w*noise(),y=406+noise()*83,r=1+noise()*3
       g.strokeStyle='#223546a6';g.lineWidth=.83;g.beginPath()
       g.moveTo(x-r,y);g.quadraticCurveTo(x-r*.56,y-r*.6,x,y);g.quadraticCurveTo(x+r*.56,y-r*.6,x+r,y-r*.14);g.stroke()
     }
   }
   if(era==='future'){
     // A distant electrical storm caught behind the crest of the breakwater.
     for(let x of [267,947,1368,1580,1704]){
       let y=330+noise()*54
       let g1=g.createRadialGradient(x,y+64,6,x,y+64,109)
       g1.addColorStop(0,'#68bcf89e');g1.addColorStop(1,'#24578000')
       g.fillStyle=g1;g.fillRect(x-110,y-46,220,220)
       g.strokeStyle='#c0f5ffcc';g.lineWidth=1.05;g.beginPath();g.moveTo(x,y)
       for(let i=0;i<13;i++){x+=13*noise()-4;y+=4+noise()*7;g.lineTo(x,y)}
       g.stroke()
     }
   }
   if(era==='home'||era==='past'){
     const w=era==='past',x=w?1387:1666,y=w?421:474
     let g1=g.createRadialGradient(x,y,0,x,y,w?107:164)
     g1.addColorStop(0,'#fffaef');g1.addColorStop(.11,w?'#f9fbffc7':'#ffea94ee');g1.addColorStop(1,w?'#eaf2fa00':'#f7834d00')
     g.fillStyle=g1;g.fillRect(x-165,y-164,330,328)
     g.fillStyle=w?'#ffffff':'#ffefad';g.beginPath();g.arc(x,y,w?11:16,0,tau);g.fill()
     for(let i=0;i<280;i++){g.fillStyle='#fce9ae61';g.fillRect(x+noise()*42-21,513+noise()*90,noise()*13,.7)}
   }
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
   return skies[era]=t
 }
 // A diffuse sheet of mist and narrow pools on the decking simulate the
 // grazing light through the mullions, without a mobile postprocessing pass.
 const rays=tex((g,n)=>{
   for(let x=0;x<n;x++){
     const f=x/n
     const mullion=cl((Math.abs(sin(f*pi*4))-.126)/.27,0,1)
     const k=sin(pi*f)**1.25*(.77+.096*cos(36*f)+.061*cos(49*f)+.068*rnd())*(.14+.86*mullion)
     const grad=g.createLinearGradient(0,0,0,n)
     for(const [u,t] of [[0,0],[.095,.98],[.32,.87],[.7,.33],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+k*t+')')
     g.fillStyle=grad;g.fillRect(x,0,1,n)
   }
 },256)
 const sunbeam=new T.MeshBasicMaterial({map:rays,color:0xfff3cb,blending:T.AdditiveBlending,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,fog:false})
 const projection=sunbeam.clone(),shafts=group(scene)
 // Sheets run across the sightline, tilted from the rear clerestory to
 // match the long shadows under the cradle. They thin out upon approach.
 for(const [x,y,z,w,h] of [[-2.35,3.36,-4.75,3.36,12.4],[-4.07,3.01,-1.27,1.68,10.93],[-4.93,2.72,1.48,2.68,9.5]]){
   const q=mesh(shafts,new T.PlaneGeometry(w,h),sunbeam,x,y,z)
   q.rotation.order='YXZ';q.rotation.y=-.498;q.rotation.z=.97
   q.onBeforeRender=()=>{
     sunbeam.opacity=(last==='home'?.284:.243)*cl((cam.position.distanceTo(q.position)-2)/4,0,1)*(focus<0?1:.18)
   }
   const r=mesh(shafts,new T.PlaneGeometry(w*1.44,8.4),projection,x+3.23,.037,z+2.01)
   r.rotation.order='YXZ';r.rotation.y=-.498+pi/2;r.rotation.x=-pi/2
 }
 // Weather belongs to the exterior. Rain streaks fall behind the
 // holding wall, snow drifts directly into the open construction yard.
 const snow=new T.BufferGeometry(),rain=new T.BufferGeometry()
 const flakes=[],drops=[]
 for(let i=0;i<1650;i++){
   const x=rnd()*33-16.5,y=rnd()*19,z=-24+rnd()*28
   flakes.push(x,y,z)
   drops.push(x,y,z-3,x+.067,y-.47,z-3.01)
 }
 snow.setAttribute('position',new T.Float32BufferAttribute(flakes,3))
 rain.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 const drift=new T.Points(snow,new T.PointsMaterial({map:soft,size:.139,transparent:true,opacity:.83,depthWrite:false,color:0xf8fcff}))
 const squall=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xb0dffc,transparent:true,opacity:.385,depthWrite:false}))
 scene.add(squall,drift)
 for(let o of [squall,drift])o.onBeforeRender=()=>{
   const p=o.geometry.attributes.position
   const t=typeof clock==='number'?clock:performance.now()*.001
   const fast=o===squall,raw=fast?drops:flakes
   for(let i=0;i<p.count;i++){
     const k=i*3,r=fast?6*(i>>1):k
     p.array[k+1]=(raw[r+1]+19-(t*(fast?9.18:.973))%19)%19-1+(raw[k+1]-raw[r+1])
     p.array[k]=raw[k]+sin(t*(fast?1.15:.5)+r)*.288
   }
   p.needsUpdate=true
 }
 // Wind-driven spray above the marine deck and heated dust in the dry city.
 const veil=tex((c,n)=>{
   for(let k=0;k<490;k++){
     const x=rnd()*n,y=n*(.5+.23*(rnd()-.5)),w=14+rnd()*41
     const g=c.createRadialGradient(x,y,0,x,y,w)
     g.addColorStop(0,'#ffffff24');g.addColorStop(1,'#ffffff00')
     c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2)
   }
 })
 const fogBank=new T.MeshBasicMaterial({map:veil,color:0x88b9f2,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 const spray=mesh(scene,new T.PlaneGeometry(24,4.63),fogBank,0,1.27,-6.93)
 spray.onBeforeRender=()=>{
   const t=typeof clock==='number'?clock:performance.now()*.001
   veil.offset.x=t*.017
   spray.position.y=(last==='past'?.12:last==='solar'?.56:1.12-S.pastWater)+.079*sin(t)
 }
 // The laminated glazing and electroceramic deck replace the old steel
 // plates in both futures. Wind deposits sand along the expansion joints.
 const legacyDeck={map:floor.map,bump:floor.bumpMap,scale:floor.bumpScale,shine:floor.shininess}
 function futureDeck(dry){
   const map=tex((c,n)=>{
     c.fillStyle=dry?'#d4b494':'#33576a';c.fillRect(0,0,n,n)
     for(let i=-1;i<6;i++)for(let j=-1;j<7;j++){
       let x=i*n/4+(j%2)*n/8,y=j*n/6
       c.beginPath();c.moveTo(x+1,y+2);c.lineTo(x+n/4-21,y+2)
       c.lineTo(x+n/4-2,y+22);c.lineTo(x+n/4-2,y+n/6-2)
       c.lineTo(x+18,y+n/6-2);c.lineTo(x+1,y+n/6-19);c.closePath()
       c.fillStyle=dry?(rnd()>.5?'#eed6b9':'#f2dcbe'):'#12394c';c.fill()
       c.strokeStyle=dry?'#fff0d8':'#508497';c.lineWidth=1.2;c.stroke()
       c.fillStyle=dry?'#9c6242':'#69eaff'
       c.fillRect(x+18,y+12,22,2)
       for(let k=0;k<5;k++)c.fillRect(x+47+5*k,y+12,2,2)
     }
     if(dry){
       for(let i=0;i<75000;i++){
         let x=rnd()*n,y=rnd()*n,w=sin(x*.025+.19*sin(y*.09)+y*.048)
         c.fillStyle=w<0?'#99521c12':'#f9c6793c';c.fillRect(x,y,.5+rnd()*3,.44+rnd())
       }
       for(let j=0;j<7;j++){
         let x=n*rnd(),y=n*rnd()
         const g=c.createRadialGradient(x,y,2,x,y,144)
         g.addColorStop(0,'#e496479b');g.addColorStop(1,'#d2974700')
         c.fillStyle=g;c.fillRect(x-145,y-145,290,290)
       }
     }
   },768)
   map.repeat.set(2,1.75)
   return map
 }
 const deckMaps={}
 // Place the sun on the far side of the city, with a separate broad halo
 // so the much closer collector and deck bisect its disc at the right depth.
 const disk=tex((c,n)=>{
   const white=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
   for(const [k,color] of [[0,'#fffffe'],[.807,'#ffffe8'],[.914,'#fff8c1'],[.966,'#fff2a97c'],[1,'#ffe58a00']])white.addColorStop(k,color)
   c.fillStyle=white;c.fillRect(0,0,n,n)
 })
 const daylight=group(scene,-12.62,13.38,-34.8)
 function flare(map,size,hex,blend){
   const o=add(daylight,new T.Sprite(new T.SpriteMaterial({map,color:hex,transparent:true,depthWrite:false,fog:false,blending:blend})))
   o.scale.set(size,size,1)
   return o.material
 }
 const corona=flare(soft,28,0xffab4d,T.AdditiveBlending)
 const disc=flare(disk,5.83,0xffffff,T.NormalBlending)
 const scatter=flare(soft,12.4,0xffdc76,T.AdditiveBlending)
 const grit=new T.BufferGeometry(),swirl=[]
 for(let i=0;i<2200;i++)swirl.push(26*rnd(),rnd()**2*7,22*rnd()-13)
 grit.setAttribute('position',new T.Float32BufferAttribute(swirl,3))
 const sandstorm=new T.Points(grit,new T.PointsMaterial({map:soft,color:0xffffb7,size:.078,transparent:true,opacity:.72,depthWrite:false}))
 sandstorm.frustumCulled=false;scene.add(sandstorm)
 sandstorm.onBeforeRender=()=>{
   const p=grit.attributes.position
   for(let j=0;j<swirl.length;j+=3){
     const z=swirl[j+2]
     p.array[j]=(swirl[j]+clock*(1.82+.44*sin(z)))%26-13
     p.array[j+1]=swirl[j+1]+.23*sin(clock*1.59+z+p.array[j]*.67)
   }
   p.needsUpdate=true
 }
 let cover=0,previous=0
 const before=scene.onBeforeRender
 scene.onBeforeRender=function(...args){
   before.apply(this,args)
   if(last!=='solar')return
   const dt=cl(clock-previous,0,.15)
   previous=clock
   cover+=((S.shadeFit||!inSolar()?1:0)-cover)*(1-Math.exp(-dt*2.51))
   window.trackSolarShade(cover)
   sun.intensity=3.51-cover*1.61
   sun.color.setRGB(1,.651+cover*.189,.36+cover*.42)
   hemi.color.setRGB(.85-.32*cover,.69+.09*cover,.56+.43*cover)
   hemi.groundColor.setRGB(.62-cover*.31,.31,.17+cover*.17)
   corona.opacity=.86-.54*cover
   scatter.opacity=.67-.46*cover
   disc.opacity=1-cover*.18
   fogBank.opacity=.326-.171*cover
   sandstorm.material.opacity=.7-cover*.47
 }
 const palettes={
   now:[0x1b3645,0x8ba4ae,0xa4bec2,0x9bafb9,0xc74d23,0x677169,0x105567,0xffe5a6,0xb7cccf,0x788e93,0x163444,0x2e4350,0x7c949b,0x314c5a],
   future:[0x25345c,0x94c4e0,0xc5dfec,0x9fceef,0xdb395b,0x2b577f,0xe2e7ef,0xc8edfd,0xa3bdc5,0xcdd4d3,0x3a555f,0x9abcd4,0xb5c3cb,0x142447],
   solar:[0x27213c,0xa6a4af,0xb9cadd,0xcddef1,0xc32217,0x51445e,0xf1e9e2,0xffecdb,0xffefe1,0xd5c4bb,0x514255,0xf8e8df,0xf0c0a2,0xffbd7a],
   past:[0x212f36,0x897c65,0xac7547,0x977964,0xb64016,0x74452c,0x614637,0xffc174,0xc6d9eb,0xa2a4a1,0x293338,0x839799,0x829da7,0xabc4d4],
   home:[0x1b3948,0x91a5b0,0xbdc9c8,0xacb7bd,0xc44c22,0x826d54,0x116274,0xffeba3,0xffdfb3,0xffeac6,0x193a41,0x505856,0xadc4cc,0xc0776a]
 }
 let last=''
 window.shiftLight=era=>{
   era=(era||'now').toLowerCase()
   if(!palettes[era]||era===last)return
   const time=palettes[era],past=era==='past',future=era==='future',dawn=era==='home',solar=era==='solar'
   ;[iron,steel,brass,gold,red,oak,green,lit,ice,hub.shell,hub.seam,floor,brick].forEach((m,i)=>m.color.setHex(time[i]))
   hub.sill.color.setHex(future?0xdae8eb:past?0x5f4837:0x0a586c)
   hub.rock.color.setHex(past?0x9dadba:0x405360)
   hub.lime.color.setHex(future?0x758189:0xf2e8d9)
   hub.signal.color.setHex(future?0x5f413c:0xc34022)
   glass.color.setHex(future?0x95d5ee:0x85bcc4)
   for(let m of [brass,gold,steel,green]){
     m.shininess=past?17:future?113:76; m.reflectivity=future?.093:past?.046:.173
     m.bumpScale=past?.006:.00086
   }
   const modern=solar||future
   if(modern&&!deckMaps[era])deckMaps[era]=futureDeck(solar)
   floor.map=modern?deckMaps[era]:legacyDeck.map
   floor.bumpMap=modern?deckMaps[era]:legacyDeck.bump
   floor.bumpScale=modern?.002:legacyDeck.scale
   floor.shininess=solar?4:future?89:legacyDeck.shine
   daylight.visible=solar;sandstorm.visible=solar&&inSolar()
   skyMat.map=drawSea(era);skyMat.needsUpdate=true
   scene.fog.color.setHex(time[13]);scene.fog.density=future?.026:solar?.033:past?.03:.022
   scene.background.setHex(time[13]);hemi.color.setHex(past?0xe2eafa:future?0x73a7ff:0xabcbdc)
   hemi.groundColor.setHex(dawn?0x9d616a:past?0x8ea5bc:0x39475d);hemi.intensity=future?.73:past?1.18:dawn?.91:.78
   sun.color.setHex(past?0xf9fcff:future?0x7dbeff:dawn?0xff9860:0xffe6bb)
   sun.position.set(future?5:-13,future?14:past?7.6:dawn?4.2:10,-7.08)
   sun.intensity=future?.93:past?3.22:dawn?2.59:3.31
   renderer.shadowMap.needsUpdate=true
   iceDeck.visible=past;cityDeck.visible=modern;cityDeck.renderOrder=-2
   iceDeck.renderOrder=past?1:-2
   worksDeck.visible=shafts.visible=!past&&!modern&&!dawn
   spray.visible=past||modern
   fogBank.opacity=past?.29:.38
   fogBank.color.setHex(past?0xb6d4e8:solar?0xffb368:0x6eacea)
   sunbeam.color.copy(sun.color);sunbeam.opacity=dawn?.284:.243
   projection.color.copy(sun.color);projection.opacity=sunbeam.opacity*1.51
   bedFill.intensity=past?18:21;stationFill.intensity=past?20:21;astroFill.intensity=22
   motes.material.map=soft;motes.material.depthWrite=false;motes.material.size=.047;motes.material.opacity=future?.22:.58
   motes.material.color.setHex(past?0xcdf0ff:0xffefd7)
   drift.visible=past
   squall.visible=future
   window.architecturalAge(era)
   const utility=future?0x9fdafa:dawn?0xffad8b:past?0xafe0ff:0xadd5ee
   stationFill.color.setHex(utility);bedFill.color.setHex(future?0x93ccff:past?0xf6faff:dawn?0xffb679:0xf0f9ff)
   astroFill.color.setHex(utility)
   astroFill.position.set(1,4,-4)
   if(era==='now'){
     astroFill.position.set(5.8,4.2,3.96);astroFill.intensity=13
     astroFill.color.setHex(0x89d7ef)
     sun.intensity=1.74;sun.color.setHex(0xcad8e6)
     hemi.intensity=.59;hemi.groundColor.setHex(0x263a4a)
     bedFill.color.setHex(0xc4f4ff);bedFill.intensity=29
     stationFill.intensity=14
     scene.fog.density=.025;sunbeam.opacity=.166
   }
   if(future){bedFill.intensity=37;astroFill.intensity=24;stationFill.intensity=31}
   if(solar){
     cover=(!inSolar()||S.shadeFit)?1:0;previous=clock
     sun.position.set(-7.4,12.9,-14.68)
     hemi.intensity=1.16;stationFill.intensity=12;bedFill.intensity=13;astroFill.intensity=9
     hub.rock.color.setHex(0x89563d);hub.signal.color.setHex(0xa94231)
     stationFill.color.setHex(0xe2ebff);bedFill.color.setHex(0xffeee2)
     window.trackSolarShade(cover)
   }
   if(past){astroFill.intensity=26}
   if(solar&&!inSolar()){
     skyMat.map=drawSea('past');skyMat.color.setHex(inSignal()?0xc9bdff:0xe0ffff)
     scene.fog.color.setHex(inSignal()?0x797cab:0x82bdbd)
     hub.shell.color.setHex(inSignal()?0x666cbf:0x89c9bb)
     corona.color.setHex(0x7fffff);scatter.color.setHex(0x8ae8ff)
   }else{
     skyMat.color.setHex(0xffffff)
     corona.color.setHex(0xffab4d);scatter.color.setHex(0xffdc76)
   }
   window.lightBeacon(dawn)
   window.WorksSound?.era?.(era)
   last=era
 }
 window.shiftLight('now')
}
