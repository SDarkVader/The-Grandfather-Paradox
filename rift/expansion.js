'use strict'
/* Chapter II environmental expansion (2026-12-26): future outpost puzzle,
   dynamic weather/parallax, Phantom Easter egg, inventory tray.
   Additive only: existing stations, state and routes are untouched.
   Own PRNG: never consume rnd(), whose stream lays out the valley. */
const ronLock={on:false}
window.ronLock=ronLock
{
let seed=90210
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const R=()=>s.ron
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const lerp=(a,b,t)=>a+(b-a)*t

/* ---------- inventory tray + Wide + Sky controls (always visible) ---------- */
const tray=document.createElement('div')
tray.id='ronTray'
tray.style.cssText='position:absolute;right:var(--r);bottom:var(--b);display:flex;gap:8px;z-index:5'
$('shView').appendChild(tray)
const wideBtn=document.createElement('button')
wideBtn.id='ronWide';wideBtn.textContent='Wide'
wideBtn.style.cssText='top:calc(var(--t) + 62px);left:var(--l);z-index:5'
$('shView').appendChild(wideBtn)
wideBtn.onclick=()=>{if(ronLock.on)return;if(typeof inspect!=='undefined'&&inspect){if(inspect.baseCam){inspect.camera=inspect.baseCam;inspect.aim=inspect.baseAim;inspect.angle=inspect.baseAngle;inspect.baseCam=null;view()}else focusStation(null)}}
const skyBtn=document.createElement('button')
skyBtn.id='ronSky';skyBtn.textContent='Sky Dusk'
skyBtn.style.cssText='top:auto;bottom:calc(var(--b) + 62px);right:var(--r);z-index:5'
$('shView').appendChild(skyBtn)
const itemNames={braid:'Braid',fin:'Fin',clip:'Collar',ronPart:'Sealed component'}
let traySig=''
function refreshTray(){
 const held=[]
 for(const k of['braid','fin','clip'])if(s[k]>=1&&s[k]<2)held.push(k)
 if(R().part===2)held.push('ronPart')
 const sig=held.join()+':'+R().heldSel
 if(sig===traySig)return;traySig=sig
 tray.innerHTML=''
 for(const k of held){
  const b=document.createElement('button')
  b.textContent=itemNames[k];b.style.cssText='position:static;min-height:42px;font:13px space;letter-spacing:.05em;'+(R().heldSel===k?'border-color:#fff3db;color:#fff3db':'')
  b.onclick=()=>{R().heldSel=R().heldSel===k?'':k;traySig='';refreshTray();save()}
  tray.appendChild(b)
 }
 tray.style.display=held.length?'flex':'none'
}
updates.push(()=>refreshTray())

/* ---------- outpost deck over the southern drop ---------- */
const deckC={x:0,z:20.5,r:5.1}
const outpost=station(deckC.x,0,deckC.z,10.5,5.2,PI)
outpost.camera=[0,2.6,8.6];outpost.aim=[0,.7,-.6];outpost.angle=52
outpost.noChoose=false
const p=outpost.p
const glassMat=new T.MeshPhysicalMaterial({color:0x9fd4e8,transparent:true,opacity:.28,roughness:.12,metalness:.1,side:T.DoubleSide})
const darkPanel=mat(0x232a36,.62,.42),palePanel=mat(0x39434f,.58,.38)
const tealGlow=glow(0x2fd8c8),seaGlow=glow(0x3fae8a),amberGlow=glow(0xd98a3d)
/* curved deck: ring sectors, glass sector in the middle, walkway north */
for(let i=0;i<28;i++){
 const a=i/28*PI*2,x=sin(a)*4.55,z=cos(a)*4.55
 const seg=box(p,i%3?darkPanel:palePanel,x,-.16,z,1.12,.32,1.25);seg.rotation.y=a
 const lip=box(p,carbon,sin(a)*5.12,.28,cos(a)*5.12,.09,.62,.09)
 if(i%2===0)box(p,i%4?tealGlow:amberGlow,sin(a)*5.12,.62,cos(a)*5.12,.13,.07,.13)
}
const rail=mesh(p,new T.TorusGeometry(5.12,.035,6,64),edge,0,.62,0);rail.rotation.x=PI/2
const glass=mesh(p,new T.CircleGeometry(2.55,40),glassMat,0,.02,.2);glass.rotation.x=-PI/2;glass.castShadow=false
const glassRim=mesh(p,new T.TorusGeometry(2.55,.07,8,48),bronze,0,.03,.2);glassRim.rotation.x=PI/2
for(let i=0;i<8;i++){const a=i/8*PI*2;bar(p,carbon,[sin(a)*2.5,-.05,.2+cos(a)*2.5],[sin(a)*4.7,-2.6,.2+cos(a)*4.7],.11)}
/* walkway to existing floor (local +z is world north after PI rotation) */
for(let i=0;i<5;i++){
 box(p,i%2?darkPanel:palePanel,0,-.14,5.2+i*1.05,2.5,.28,1.1)
 box(p,tealGlow,-1.18,.04,5.2+i*1.05,.06,.05,1.0)
 box(p,amberGlow,1.18,.04,5.2+i*1.05,.06,.05,1.0)
}
/* sub-deck carriage + cradle, visible through glass */
const carriage=group(p,0,-1.15,.2)
box(carriage,carbon,0,0,0,2.6,.22,1.1)
for(const k of sides){const w=mesh(carriage,new T.TorusGeometry(.34,.07,8,24),steel,k*1.05,-.32,0);w.rotation.y=PI/2}
bar(carriage,steel,[-1.3,.1,0],[1.3,.1,0],.07)
const cradle=group(p,0,-.72,.2)
const cradleLidL=panel(cradle,palePanel,-.42,.34,0,.82,.16,.9,.08)
const cradleLidR=panel(cradle,palePanel,.42,.34,0,.82,.16,.9,.08)
box(cradle,carbon,0,-.05,0,1.5,.24,1.05)
const component=group(cradle,0,.22,0)
mesh(component,new T.TorusGeometry(.3,.09,10,36),bronze)
mesh(component,new T.IcosahedronGeometry(.17,1),cold)
for(let i=0;i<3;i++){const a=i/3*PI*2;box(component,edge,cos(a)*.3,sin(a)*.3,0,.16,.07,.2).rotation.z=a}
const flowGlow=box(p,tealGlow,0,-1.55,.2,3.4,.06,.5);flowGlow.material=tealGlow.clone();flowGlow.material.transparent=true;flowGlow.material.opacity=.5
/* mechanism spine: sliding aperture panels, thermal vanes, brake surface */
const spine=group(p,0,0,-2.35)
panel(spine,darkPanel,0,1.15,-.35,5.6,2.5,.5,.22)
const apertureL=panel(spine,palePanel,-1.15,1.35,.02,2.1,1.7,.22,.14)
const apertureR=panel(spine,palePanel,1.15,1.35,.02,2.1,1.7,.22,.14)
box(spine,tealGlow,0,1.35,.16,.07,1.7,.05)
const vanes=[]
for(let i=0;i<5;i++){
 const v=group(spine,-1.9+i*.95,.42,.25)
 panel(v,i%2?palePanel:darkPanel,0,.42,0,.72,.95,.09,.07)
 box(v,i%2?seaGlow:tealGlow,0,.86,.06,.6,.05,.04)
 vanes.push(v)
}
const brakePad=panel(p,darkPanel,2.9,.5,-1.2,1.5,1.0,.24,.12);brakePad.rotation.x=-.5
box(p,amberGlow,2.9,.78,-1.05,1.1,.06,.05).rotation.x=-.5
const touchA=panel(p,palePanel,-2.9,.5,-1.2,1.5,1.0,.24,.12);touchA.rotation.x=-.5
box(p,tealGlow,-2.9,.78,-1.05,1.1,.06,.05).rotation.x=-.5
/* indicator arcs: broken ring that becomes continuous at coherence */
const arcs=[]
for(let i=0;i<12;i++){
 const a=i/12*PI*2
 const arc=mesh(p,new T.TorusGeometry(3.25,.045,6,10,.42),i%3?tealGlow:amberGlow,0,.09,.2)
 arc.rotation.x=PI/2;arc.rotation.z=a;arcs.push({arc,a})
}
/* decoy socket pylons + secondary machine part (gate at far arc) */
const decoys=[]
for(const k of sides){
 const g=group(p,k*3.9,0,1.9)
 panel(g,darkPanel,0,1.0,0,.95,2.0,.7,.16)
 const sock=mesh(g,new T.TorusGeometry(.34,.08,8,28),k<0?bronze:steel,0,1.45,.42)
 box(g,k<0?amberGlow:seaGlow,0,.55,.38,.5,.06,.05)
 decoys.push(g)
}
const gateL=panel(p,palePanel,-.85,1.05,-4.55,1.6,2.1,.3,.16)
const gateR=panel(p,palePanel,.85,1.05,-4.55,1.6,2.1,.3,.16)
box(p,white,0,2.28,-4.55,2.4,.07,.08)
const gateGlow=box(p,tealGlow,0,.18,-4.4,2.2,.07,.07)
/* banister lights with spill */
const spill=new T.PointLight(0x9fd8ff,7,9);spill.position.set(0,2.2,2.5);p.add(spill)
const spill2=new T.PointLight(0xffb066,5,8);spill2.position.set(0,1.4,-3.4);p.add(spill2)

/* ---------- puzzle logic (sealed parameters; no hints anywhere) ---------- */
const TGT={ap:.63,vn:.38,br:.55}
function coherence(){
 const r=R()
 const e1=r.ap-TGT.ap,e2=r.vn-TGT.vn,e3=r.br-TGT.br
 const cross=.55*e1*e2-.4*e2*e3+.3*e1*e3
 return clamp(1-Math.sqrt(e1*e1+e2*e2+e3*e3+cross*cross)*1.9)
}
let settle={ap:R().ap,vn:R().vn,br:R().br},dwell=0,releaseT=-1,rejectT=-9,rejectSide=0,lastChange=0
function dragControl(key){
 return (h,x,y)=>{
  const r=R();if(ronLock.on||r.part>=1||clock<r.refractory)return
  if(h.base==null){h.base=r[key];h.sx=x;h.sy=y}
  const v=clamp(h.base+(x-h.sx)/max(120,W*.34)-(y-h.sy)/max(160,H*.5))
  if(abs(v-r[key])>.002){r.stress=clamp(r.stress+abs(v-r[key])*.55);lastChange=clock}
  r[key]=v;save()
 }
}
const cAp=hand(outpost,apertureL,()=>R().part<1,dragControl('ap'),.17)
const cVn=hand(outpost,vanes[2],()=>R().part<1,dragControl('vn'),.17)
const cBr=hand(outpost,brakePad,()=>R().part<1,dragControl('br'),.15)
cAp.view={camera:[-2.2,1.9,2.6],aim:[-.6,1.2,-2.2],angle:46}
cVn.view={camera:[0,1.5,2.2],aim:[0,.7,-2.2],angle:46}
cBr.view={camera:[3.4,1.6,1.6],aim:[2.9,.6,-1.2],angle:46}
/* collect component / decoy attempts */
hand(outpost,component,()=>R().part===1||R().part===2,(h,x,y)=>{
 if(h.used)return;h.used=true
 if(R().part===1){R().part=2;R().heldSel='ronPart';pulse(220,.5,.08,1.6);save()}
},.16)
decoys.forEach((g,i)=>{
 hand(outpost,g,()=>R().part===2,(h,x,y)=>{
  if(h.used)return;h.used=true
  if(R().heldSel==='ronPart'){rejectT=clock;rejectSide=i?1:-1;pulse(74,.34,.09)}
  else pulse(96,.2,.05)
 },.15)
})
updates.push(dt=>{
 const r=R(),coh=coherence()
 for(const k of['ap','vn','br'])settle[k]+=(r[k]-settle[k])*min(1,dt*(k==='vn'?1.6:2.6))
 const stressTarget=clamp((1-coh)*1.15+(clock-lastChange<1.2?.18:0))
 r.stress+=(stressTarget-r.stress)*min(1,dt*.8)
 if(r.part<1&&r.stress>.96&&clock>=r.refractory){r.refractory=clock+6;r.stress=.55;pulse(58,.8,.1,.6);save()}
 const refractory=clock<r.refractory
 if(r.part<1&&coh>.93&&!refractory){dwell+=dt;if(dwell>4&&releaseT<0){releaseT=0;ronLock.on=true;pulse(164,1.4,.1,1.8)}}
 else dwell=max(0,dwell-dt*1.5)
 let rel=0
 if(releaseT>=0){releaseT+=dt;rel=smooth(releaseT/7)
  if(releaseT>=7&&r.part<1){r.part=1;r.secondary=1;ronLock.on=false;save();pulse(262,.7,.09,1.5)}}
 if(r.part>=1)rel=1
 /* articulation follows state, never idle-spins */
 apertureL.position.x=-1.15-settle.ap*.95;apertureR.position.x=1.15+settle.ap*.95
 vanes.forEach((v,i)=>{v.rotation.x=(settle.vn-.5)*1.5+sin(clock*(2+ (1-coh)*7)+i)*(1-coh)*.14})
 brakePad.position.y=.5-settle.br*.16
 const carriageX=sin(clock*(.35+settle.ap*.9))*(1.5-settle.br*1.1)*(1-rel)+0*rel
 carriage.position.x=carriageX;carriage.position.y=-1.15+rel*.35
 cradle.position.y=-.72+rel*.95
 cradleLidL.position.x=-.42-rel*.85;cradleLidR.position.x=.42+rel*.85
 cradleLidL.rotation.z=rel*.7;cradleLidR.rotation.z=-rel*.7
 component.visible=r.part<2
 component.rotation.y=rel*1.2
 gateL.position.x=-.85-rel*1.35;gateR.position.x=.85+rel*1.35
 gateGlow.material=rel>.5?white:tealGlow
 flowGlow.material.opacity=.22+coh*.55
 flowGlow.scale.x=.6+settle.ap*1.1
 arcs.forEach(({arc,a},i)=>{
  const gap=(1-coh)*.5
  arc.rotation.z=a+gap*sin(i*2.4)
  arc.position.y=.09+coh*.05
  arc.visible=!(refractory&&i%2===0&&sin(clock*6)>0)
 })
 const rej=clamp(1-(clock-rejectT)/.7)
 decoys.forEach((g,i)=>{g.position.x=(i?3.9:-3.9)+(rejectSide===(i?1:-1)?rej*.22*(i?1:-1):0)})
 spill.intensity=5+coh*5;spill2.intensity=3+rel*6
 if(ronLock.on&&typeof inspect!=='undefined'&&inspect!==outpost)focusStation(outpost)
})

/* ---------- environment: volcano, lava, dark panel mountains, neon towers ---------- */
const env=group(scene)
const lavaMat=glow(0xff6a26);lavaMat.transparent=true;lavaMat.opacity=.92
{
 const volc=group(env,-26,-4,58)
 const cone=mesh(volc,new T.CylinderGeometry(2.2,13,20,9,5),mat(0x1c1f26,.08,.95,rockmap),0,6,0)
 const pos=cone.geometry.attributes.position
 for(let i=0;i<pos.count;i++){const y=pos.getY(i);pos.setX(i,pos.getX(i)*(1+(rand()-.5)*.22));pos.setZ(i,pos.getZ(i)*(1+(rand()-.5)*.22));if(y>9)pos.setY(i,y+(rand()-.5)*1.6)}
 cone.geometry.computeVertexNormals()
 const lavaPts=[]
 for(let i=0;i<=14;i++){const t=i/14;lavaPts.push([sin(t*5.2)*2.4*(1-t*.4),15.6-t*17,3.2+t*7.5])}
 pipe(volc,lavaMat,lavaPts,.42)
 pipe(volc,lavaMat,lavaPts.map(a=>[a[0]+1.8,a[1]-.4,a[2]+.8]),.2)
 const embers=new T.BufferGeometry(),ep=new Float32Array(90*3)
 for(let i=0;i<90;i++){ep[i*3]=(rand()-.5)*3;ep[i*3+1]=rand()*7;ep[i*3+2]=(rand()-.5)*3}
 embers.setAttribute('position',new T.BufferAttribute(ep,3))
 const emberPts=new T.Points(embers,new T.PointsMaterial({size:.16,color:0xffa050,transparent:true,opacity:.85}))
 emberPts.position.set(0,16,0);volc.add(emberPts)
 updates.push(dt=>{emberPts.rotation.y+=dt*.12;emberPts.position.y=16+sin(clock*.7)*.5;lavaMat.opacity=.82+.14*sin(clock*1.7)})
}
const farLayer=group(scene),midLayer=group(scene)
for(let i=0;i<16;i++){
 const a=-.9+i*.13,x=sin(a)*72,z=cos(a)*72+18,h=14+rand()*22
 const m=panel(farLayer,i%3?mat(0x11151d,.5,.6):mat(0x181e28,.5,.6),x,h*.32,z,7+rand()*6,h,5,.9);m.rotation.y=-a;m.rotation.z=(rand()-.5)*.14
 box(farLayer,i%4?ion:tealGlow,x,h*.42,z-2.6,.14,h*.5,.1).rotation.y=-a
}
const winGeo=new T.BoxGeometry(.32,.22,.05)
const winMats=[glow(0x9fd8ff),glow(0xffc98a),glow(0x7fe8c8),glow(0xfff3db)]
const winCounts=[0,0,0,0],winData=[[],[],[],[]]
for(let i=0;i<11;i++){
 const a=-1.15+i*.23,x=sin(a)*46,z=cos(a)*46+14,h=9+rand()*15
 const t=panel(midLayer,i%2?mat(0x161c26,.55,.55):mat(0x10141c,.55,.55),x,h/2-3,z,3.6,h,3.2,.4);t.rotation.y=-a
 box(midLayer,i%3?tealGlow:amberGlow,x+1.7,h*.62,z-1.2,.09,h*.55,.09)
 for(let w=0;w<46;w++){
  const k=Math.floor(rand()*4)
  winData[k].push([x+(rand()-.5)*3,rand()*h-2.6,z-1.75-rand()*.4,-a])
 }
}
winData.forEach((list,k)=>{
 const inst=new T.InstancedMesh(winGeo,winMats[k],list.length),o=new T.Object3D()
 list.forEach((d,i)=>{o.position.set(d[0],d[1],d[2]);o.rotation.y=d[3];o.updateMatrix();inst.setMatrixAt(i,o.matrix)})
 inst.instanceMatrix.needsUpdate=true;midLayer.add(inst)
})
/* ---------- weather: Storm Calm rain, splashes, runoff, clouds, lightning ---------- */
const DROPS=650,RAD=24,HH=26
const rainPos=new Float32Array(DROPS*6),rainVel=new Float32Array(DROPS)
for(let i=0;i<DROPS;i++){rainPos[i*6]=(rand()*2-1)*RAD;rainPos[i*6+1]=rand()*HH-4;rainPos[i*6+2]=(rand()*2-1)*RAD;rainVel[i]=16+rand()*11}
const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3))
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xa9c8e8,transparent:true,opacity:.26,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
const SPLASH=220,splashPos=new Float32Array(SPLASH*3),splashAge=new Float32Array(SPLASH)
for(let i=0;i<SPLASH;i++){const a=rand()*PI*2,r=rand()*4.8;splashPos[i*3]=deckC.x+sin(a)*r;splashPos[i*3+1]=.06;splashPos[i*3+2]=deckC.z+cos(a)*r;splashAge[i]=rand()}
const splashGeo=new T.BufferGeometry();splashGeo.setAttribute('position',new T.BufferAttribute(splashPos,3))
const splashes=new T.Points(splashGeo,new T.PointsMaterial({size:.07,color:0xcfe4ff,transparent:true,opacity:.55,depthWrite:false}))
splashes.frustumCulled=false;scene.add(splashes)
const runoffPos=new Float32Array(60*6)
for(let i=0;i<60;i++){const a=i/60*PI*2,x=deckC.x+sin(a)*5.15,z=deckC.z+cos(a)*5.15;runoffPos.set([x,.1,z,x,-1.4-rand()*1.6,z],i*6)}
const runoffGeo=new T.BufferGeometry();runoffGeo.setAttribute('position',new T.BufferAttribute(runoffPos,3))
const runoff=new T.LineSegments(runoffGeo,new T.LineBasicMaterial({color:0x9fc4e4,transparent:true,opacity:.3,depthWrite:false}))
runoff.frustumCulled=false;scene.add(runoff)
const puff=tile(256,256,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,8,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(.55,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})
const clouds=[]
function cloudLayer(n,y,spread,scale,color,opacity,speed,par){
 for(let i=0;i<n;i++){
  const m=new T.SpriteMaterial({map:puff,color,transparent:true,opacity,depthWrite:false,fog:false})
  const sp=new T.Sprite(m)
  sp.position.set((rand()*2-1)*spread,y+(rand()-.5)*5,(rand()*2-1)*spread+18)
  sp.scale.set(scale*(.7+rand()*.9),scale*.3*(.7+rand()*.6),1)
  sp.userData={speed:speed*(.6+rand()*.8),spread,base:opacity,phase:rand()*6.28,par,x0:sp.position.x}
  scene.add(sp);clouds.push(sp)
 }
}
cloudLayer(14,36,95,66,0x46536a,.36,1.0,.02)
cloudLayer(11,24,70,44,0x39465c,.32,1.6,.05)
cloudLayer(9,-1,44,30,0x7d93ad,.13,.5,.12)
const boltMat=new T.LineBasicMaterial({color:0xdfeaff,transparent:true,opacity:0,depthWrite:false})
const boltGeo=new T.BufferGeometry();boltGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(9*3),3))
const bolt=new T.Line(boltGeo,boltMat);bolt.frustumCulled=false;scene.add(bolt)
const flash=new T.PointLight(0xcfe0ff,0,140);flash.position.set(0,42,30);scene.add(flash)
let nextBolt=7,boltT=-9
const baseFog=scene.fog?scene.fog.density:.024,baseSun=sun.intensity
let skyMode=1 /* 0 day 1 dusk 2 night */
const skyModes=[['Day',1.05,.75,1.12],['Dusk',.62,.95,.92],['Night',.3,1.18,.68]]
function applySky(){
 const [name,sunK,fogK,skyK]=skyModes[skyMode]
 skyBtn.textContent='Sky '+name
 sun.intensity=baseSun*sunK
 if(scene.fog)scene.fog.density=baseFog*fogK
 sky.material.color.setScalar(skyK)
 winMats.forEach((m,i)=>m.color.setScalar(skyMode===0?.35:skyMode===1?.8:1.15))
}
skyBtn.onclick=()=>{skyMode=(skyMode+1)%3;applySky()}
applySky()
updates.push(dt=>{
 const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z
 for(let i=0;i<DROPS;i++){
  const j=i*6,v=rainVel[i]
  rainPos[j]+=dt*2.6;rainPos[j+1]-=dt*v;rainPos[j+2]+=dt*.7
  if(rainPos[j+1]<cy-6){rainPos[j+1]+=HH;rainPos[j]=cx+(rand()*2-1)*RAD;rainPos[j+2]=cz+(rand()*2-1)*RAD}
  if(rainPos[j]-cx>RAD)rainPos[j]-=2*RAD;else if(rainPos[j]-cx<-RAD)rainPos[j]+=2*RAD
  if(rainPos[j+2]-cz>RAD)rainPos[j+2]-=2*RAD;else if(rainPos[j+2]-cz<-RAD)rainPos[j+2]+=2*RAD
  rainPos[j+3]=rainPos[j]-.05;rainPos[j+4]=rainPos[j+1]+v*.026;rainPos[j+5]=rainPos[j+2]-.012
 }
 rainGeo.attributes.position.needsUpdate=true
 for(let i=0;i<SPLASH;i++){splashAge[i]+=dt*2.6;if(splashAge[i]>1){splashAge[i]=0;const a=rand()*PI*2,r=rand()*4.8;splashPos[i*3]=deckC.x+sin(a)*r;splashPos[i*3+2]=deckC.z+cos(a)*r}}
 splashGeo.attributes.position.needsUpdate=true
 runoff.material.opacity=.22+.12*sin(clock*2.3)
 for(const sp of clouds){
  sp.userData.x0+=dt*sp.userData.speed
  if(sp.userData.x0>sp.userData.spread)sp.userData.x0-=2*sp.userData.spread
  sp.position.x=sp.userData.x0+cx*sp.userData.par
  sp.material.opacity=sp.userData.base*(.82+.18*sin(clock*.13+sp.userData.phase))
 }
 farLayer.position.x=cx*.03;farLayer.position.z=cz*.02
 midLayer.position.x=cx*.07;midLayer.position.z=cz*.045
 sky.rotation.y=PI/2+clock*.0016
 if(clock>nextBolt){
  boltT=clock;nextBolt=clock+8+rand()*11
  const bx=cx+(rand()-.5)*70,bz=cz+34+rand()*30,arr=boltGeo.attributes.position.array
  for(let i=0;i<9;i++){const t=i/8;arr[i*3]=bx+(rand()-.5)*3.4*(1-t*.4);arr[i*3+1]=44-t*27;arr[i*3+2]=bz+(rand()-.5)*2}
  boltGeo.attributes.position.needsUpdate=true
 }
 const bt=clock-boltT
 const env2=bt<.09?bt/.09:bt<.5?Math.exp(-(bt-.09)*7):0
 boltMat.opacity=env2*.5;flash.intensity=env2*900
})
/* ---------- Phantom VTOL Easter egg: part of the environment, spottable ---------- */
const phantom=group(scene)
{
 const hull=mesh(phantom,new T.ConeGeometry(.85,3.4,6),onyx,0,0,0);hull.rotation.x=PI/2;hull.scale.y=1;hull.scale.x=1.25
 panel(phantom,carbon,0,.28,-.5,1.5,.34,1.7,.12)
 const wingL=panel(phantom,carbon,-1.35,0,.35,2.0,.09,.85,.06)
 const wingR=panel(phantom,carbon,1.35,0,.35,2.0,.09,.85,.06)
 phantom.userData={wingL,wingR}
 for(const k of sides){
  const fin=panel(phantom,carbon,k*.42,.5,-1.45,.09,.85,.7,.05);fin.rotation.z=-k*.25
  box(phantom,amberGlow,k*.3,-.12,1.55,.34,.07,.1)
  const wheel=mesh(phantom,new T.TorusGeometry(.3,.1,8,18),rubber,k*.72,-.55,.75);wheel.rotation.y=PI/2
 }
 box(phantom,white,0,.42,-1.2,.16,.08,.3)
}
const hatchPos=V(19,7.5,42),perchPos=V(7.6,3.4,25.5)
panel(env,carbon,hatchPos.x,hatchPos.y-1,hatchPos.z,4.6,3.6,1.2,.3)
box(env,white,hatchPos.x,hatchPos.y+.9,hatchPos.z-.7,3.6,.09,.09)
panel(env,darkPanel,perchPos.x,perchPos.y-1.7,perchPos.z,2.6,3.2,2.2,.25)
box(env,tealGlow,perchPos.x,perchPos.y+.05,perchPos.z,2.2,.07,1.8)
updates.push(()=>{
 const cycle=64,t=(clock%cycle)/cycle
 let pos,deploy=0
 const seg=(a,b,u)=>{pos=a.clone().lerp(b,smooth(u));pos.y+=sin(smooth(u)*PI)*5.5}
 if(t<.14){pos=hatchPos.clone()}
 else if(t<.34){seg(hatchPos,perchPos,(t-.14)/.2);deploy=sin((t-.14)/.2*PI)}
 else if(t<.58){pos=perchPos.clone()}
 else if(t<.78){seg(perchPos,hatchPos,(t-.58)/.2);deploy=sin((t-.58)/.2*PI)}
 else pos=hatchPos.clone()
 phantom.position.copy(pos)
 phantom.rotation.y=t<.46?atan2(perchPos.x-hatchPos.x,perchPos.z-hatchPos.z):atan2(hatchPos.x-perchPos.x,hatchPos.z-perchPos.z)
 phantom.rotation.z=deploy*.16*sin(clock*1.3)
 phantom.userData.wingL.position.x=-1.35-deploy*.55
 phantom.userData.wingR.position.x=1.35+deploy*.55
 phantom.visible=!(releaseT>=0&&releaseT<7)
})
/* Merge static geometry by material: 818 draw calls on main is the jerk.
   World/environment are wholly static; station merges exclude controls,
   animated meshes and anything tagged keep. */
{
 const keep=new Set()
 for(const f of stations)for(const c of f.parts)if(c.o)keep.add(c.o)
 for(const o of[apertureL,apertureR,brakePad,gateL,gateR,cradleLidL,cradleLidR,glass,flowGlow,phantom,component,carriage,cradle])keep.add(o)
 scene.traverse(o=>{if(keep.has(o))o.userData.keep=true})
 scene.updateMatrixWorld(true)
 function mergeStatic(root,predicate=()=>true){
  const byMat=new Map(),inv=new T.Matrix4().copy(root.matrixWorld).invert()
  root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.userData.keep||o.material.transparent||!predicate(o))return
   let a=o;while(a&&a!==root){if(a.userData.keep)return;a=a.parent}
   const id=o.material.uuid
   if(!byMat.has(id))byMat.set(id,{mat:o.material,list:[]})
   byMat.get(id).list.push(o)
  })
  for(const{mat,list}of byMat.values()){
   if(list.length<3)continue
   let total=0;const parts=list.map(o=>{
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    if(!g.attributes.normal)g.computeVertexNormals()
    if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
    total+=g.attributes.position.count;return g
   })
   const pos=new Float32Array(total*3),nor=new Float32Array(total*3),uv=new Float32Array(total*2)
   let off=0
   for(const g of parts){
    pos.set(g.attributes.position.array,off*3)
    nor.set(g.attributes.normal.array,off*3)
    uv.set(g.attributes.uv.array,off*2)
    off+=g.attributes.position.count
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(pos,3))
   geo.setAttribute('normal',new T.BufferAttribute(nor,3))
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
   const merged=new T.Mesh(geo,mat)
   merged.castShadow=merged.receiveShadow=!!mat.isMeshStandardMaterial
   root.add(merged)
   for(const o of list)o.parent.remove(o)
  }
 }
 mergeStatic(world)
 mergeStatic(env);mergeStatic(farLayer);mergeStatic(midLayer)
 mergeStatic(p,o=>![apertureL,apertureR,brakePad,gateL,gateR].includes(o))
 /* station-local static merges: terminal ribbons, cache lid, niches */
 if(stations[7])mergeStatic(stations[7].p,o=>o.geometry.attributes.position.count>40)
 if(stations[1])mergeStatic(stations[1].p)
 if(stations[5])mergeStatic(stations[5].p)
 if(stations[6])mergeStatic(stations[6].p)
 /* small meshes do not cast shadows: shadow pass was re-rendering the valley */
 scene.traverse(o=>{
  if(o.isMesh&&o.castShadow){
   o.geometry.computeBoundingSphere?.()
   const r=(o.geometry.boundingSphere?.radius||1)*Math.max(o.scale.x,o.scale.y,o.scale.z)
   if(r<.34)o.castShadow=false
  }
 })
}
/* auto-select newly held existing components (choice, not softlock) */
let prevHeld=''
updates.push(()=>{
 const held=['braid','fin','clip'].filter(k=>s[k]>=1&&s[k]<2).join()
 if(held&&held!==prevHeld&&!R().heldSel)R().heldSel=held.split(',')[0]
 prevHeld=held
})
}
