'use strict'
/* Chapter II entirety (2026-12-26): sections forward/backwards through time
   beyond the outpost gate. Darkness after the first attempt failed.
   1935 paired shutters / 1893 fold-and-resonance / 2140 dilation /
   paradox lock. Earned parts only; nothing lying around. No solutions
   documented. Existing rift mechanisms untouched. */
{
const C=()=>s.ch2
// Scale the surviving bridge loads over the range where the linkage moves.
// A witnessed failure leaves a permanent set in that part of the mechanism.
const loaded=bridgeLoad.active
const impact=loaded?clamp(2*(bridgeLoad.shock-.6)+.18*bridgeLoad.wet):0
const heat=loaded?clamp(3.5*(bridgeLoad.heat-.78)+.2*bridgeLoad.hot):0
const drift=loaded?clamp(12*(bridgeLoad.drift-.92)+.22*bridgeLoad.late):0
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const plain=(c,m=.55,r=.5)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r})
const darkP=plain(0x232a36,.6,.45),paleP=plain(0x39434f,.55,.4),brassP=plain(0x8a5a2e,.8,.35),
 copperP=plain(0x9a4a28,.85,.32),ironP=plain(0x2c2f36,.7,.5),boneP=plain(0xd8d2c4,.15,.6)
const tealG=glow(0x2fd8c8),amberG=glow(0xd98a3d),seaG=glow(0x3fae8a)
let seed2=4711
const rnd2=()=>((seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296)

/* ---------- expansive terrace south of the outpost gate ---------- */
const terr=group(scene)
for(let i=0;i<10;i++)for(let j=0;j<6;j++){
 const seg=box(terr,(i+j)%3?darkP:paleP,-13.5+i*3,-.18,30.5+j*3,2.86,.36,2.86)
 seg.castShadow=false
}
for(let i=0;i<7;i++){ /* walkway from gate, plain slabs with shadow gaps */
 box(terr,i%2?darkP:paleP,0,-.15,25.6+i*.78,2.6,.3,.68).castShadow=false
 box(terr,tealG,-1.24,.02,25.6+i*.78,.06,.05,.6);box(terr,amberG,1.24,.02,25.6+i*.78,.06,.05,.6)
}
for(const k of sides){ /* rails: posts + top bar, banister lights */
 for(let i=0;i<11;i++){box(terr,carbon,k*14.8,.45,29.5+i*1.75,.09,.9,.09)
  if(i%2===0)box(terr,i%4?tealG:amberG,k*14.8,.95,29.5+i*1.75,.13,.07,.13)}
 bar(terr,steel,[k*14.8,.92,29.5],[k*14.8,.92,47],.035)
}
for(let i=0;i<17;i++){if(abs(i-8)<3)continue;box(terr,carbon,-14.8+i*1.85,.45,47.2,.09,.9,.09)}
for(const k of sides)bar(terr,steel,[k*14.8,.92,47.2],[k*5.55,.92,47.2],.035)
box(terr,darkP,0,-.18,47.25,5.6,.36,.65)
/* era threshold arches: past west/east, future south — subtle, structural */
function arch(x,z,angle,m,g){
 const a=group(terr,x,0,z);a.rotation.y=angle
 for(const k of sides){panel(a,m,k*2.1,1.7,0,.42,3.4,.42,.1);box(a,g,k*2.1,3.1,.24,.1,.5,.06)}
 const top=mesh(a,new T.TorusGeometry(2.1,.14,8,28,PI),m,0,3.4,0)
 return a
}
arch(0,40.6,0,paleP,tealG).scale.x=2.45
/* era floor inlays guide west/east without blocking focus views */
for(const k of sides)for(let i=0;i<6;i++)
 box(terr,k<0?brassP:copperP,k*(3.4+i*1.15),.015,34.5,.72,.03,.16).castShadow=false

/* ---------- shared puzzle machinery ---------- */
// A split witness on the workpiece measures local error. The two halves
// line up at a null. Coupling moves the neighbours as well as the hand.
function witness(p,x,y,z,read,colour,armed=()=>true){
 const frame=group(p,x,y,z)
 box(frame,ironP,0,0,0,.32,1.04,.07)
 box(frame,boneP,-.074,0,.05,.13,.045,.04)
 const tongue=box(frame,colour,.064,0,.055,.14,.06,.04)
 updates.push(()=>{
  tongue.visible=armed()
  tongue.position.y=.46*Math.tanh(read()*6)
 })
}
const release=window.ronLock
const stock={lockPart:stations[8].component}
function drag(key,couple){
 const adjust=(h,x,y)=>{
  const c=C();if(release.on)return
  if(h.base==null){h.base=c[key];h.sx=x;h.sy=y}
  const v=clamp(h.base+(x-h.sx)/max(120,W*.34)-(y-h.sy)/max(160,H*.5))
  const d=v-c[key];c[key]=v
  if(couple&&abs(d)>.0001)couple(d)
  save()
 }
 adjust.continuous=true
 return adjust
}
function coherenceOf(pairs,cross){
 let e=0;for(const[v,t]of pairs)e+=(v-t)*(v-t)
 return clamp(1-Math.sqrt(e+cross*cross)*2.1)
}
function releaseMachine(st,ready,onDone,doneAlready,advance=dt=>dt){
 // Latch springs take up the initial strain, then the lids run free.
 const m={dwell:0,rel:doneAlready?1:0,t:-1,
  get travel(){return this.rel+(1-this.rel)*.18*clamp(this.dwell/3.5)}}
 updates.push(dt=>{
  if(m.rel>=1&&m.t<0)return
  if(m.t>=0){m.t+=dt;m.rel=smooth(m.t/6)

   if(m.t>=6){m.rel=1;m.t=-1;release.on=false;release.skip=null;onDone();save();pulse(262,.7,.09,1.5)}
   return}
  if(inspect===st&&!release.on&&ready()){
   m.dwell+=advance(dt)
   if(m.dwell>3.5){
    m.t=0;release.on=true;release.skip=()=>{m.t=6}
    focusStation(st);pulse(164,1.4,.1,1.8)
   }
  }
  else m.dwell=max(0,m.dwell-dt*1.5)
 })
 return m
}
function earnHand(st,obj,stateKey,next,onTake){
 stock[stateKey]=obj
 hand(st,obj,()=>C()[stateKey]===1,(h,x,y)=>{
  if(h.used)return;h.used=true
  C()[stateKey]=next;C().sel=stateKey;s.ron.heldSel='';s.ch3.sel='';if(onTake)onTake()
  pulse(220,.5,.08,1.6);save()
 },.17)
}
// Same geometry in the cradle and in the receiving socket on reload.
function insert(g,key,y,scale,fitted){
 const part=stock[key].clone()
 part.position.set(0,y,.21);part.scale.setScalar(scale);g.add(part)
 updates.push(()=>{part.visible=!!fitted()})
}
/* chapter II inventory tray (above expansion tray, always visible) */
const tray2=document.createElement('div')
tray2.id='ch2Tray'
tray2.style.cssText='position:absolute;right:var(--r);bottom:calc(var(--b) + 54px);display:flex;gap:8px;z-index:5'
$('shView').appendChild(tray2)
const names={vane:'Paired vane',tine:'Tuning tine',ring:'Dilation ring',ash:'Ash key'}
let traySig2=''
updates.push(()=>{
 const held=['vane','tine','ring','ash'].filter(k=>C()[k]===2&&k!=='ash'||k==='ash'&&C().ash===2)
 const sig=held.join()+':'+C().sel
 if(sig===traySig2)return;traySig2=sig;tray2.innerHTML=''
 for(const k of held){
  const b=document.createElement('button')
  b.textContent=names[k]
  b.setAttribute('aria-pressed',C().sel===k)
  b.style.cssText='position:static;min-height:42px;font:13px space;letter-spacing:.05em;'+(C().sel===k?'border-color:#fff3db;color:#fff3db':'')
  b.onclick=()=>{C().sel=C().sel===k?'':k;s.ron.heldSel='';s.ch3.sel='';traySig2='';save()}
  tray2.appendChild(b)
 }
 tray2.style.display=held.length?'flex':'none'
})

/* ================= 1935 — paired shutters (EPR / Dirac) =================
   Era worldview: aether gone, action at a distance argued in letters.
   Turning one shutter perturbs its pair; order of operations matters. */
const epr=station(-10,0,37,7.5,4.6,PI/2)
epr.camera=[0,2.4,7.6];epr.aim=[0,1.2,0];epr.angle=50
{
 const p=epr.p
 panel(p,ironP,0,1.5,-.55,6.4,3.1,.5,.2)
 label(p,0,3.68,.16,1.86,.34,'1935')
 const shutters=[],orbs=[]
 for(const k of sides){
  const g=group(p,k*1.9,0,0)
  panel(g,brassP,0,1.15,-.2,2.2,2.3,.34,.12)
  const disc=mesh(g,new T.CylinderGeometry(.78,.78,.14,28),steel,0,1.75,.12);disc.rotation.x=PI/2
  for(let i=0;i<6;i++){const a=i/6*PI*2;box(disc,ironP,cos(a)*.52,.09,sin(a)*.52,.2,.2,.05)}
  const orb=mesh(g,new T.IcosahedronGeometry(.21,1),k<0?cold:amber,0,.62,.25)
  bar(g,brassP,[0,.62,.1],[0,1.7,.05],.05)
  shutters.push(disc);orbs.push(orb)
 }
 const gateWheel=mesh(p,new T.TorusGeometry(.55,.07,8,32),brassP,0,.72,.3)
 for(let i=0;i<4;i++){const a=i/4*PI*2;bar(gateWheel,brassP,[0,0,0],[cos(a)*.55,sin(a)*.55,0],.045)}
 pipe(p,copperP,[[-1.9,.62,.2],[-.9,.3,.45],[0,.72,.35],[.9,.3,.45],[1.9,.62,.2]],.04)
 const cradleE=group(p,0,2.85,.15)
 const vaneObj=group(cradleE)
 for(const k of sides){const b=panel(vaneObj,brassP,k*.22,0,0,.4,.72,.07,.05);b.rotation.z=-k*.5}
 mesh(vaneObj,new T.IcosahedronGeometry(.13,1),cold,0,0,.08)
 const lidL=panel(p,ironP,-.55,2.85,.3,.95,.8,.12,.08),lidR=panel(p,ironP,.55,2.85,.3,.95,.8,.12,.08)
 // The spokes take the hand's motion immediately. The heavy discs follow
 // through their clutches. A seized reversing gear counter-rotates the pair.
 const seized=loaded&&bridgeLoad.wet
 const gears=loaded?shutters.map(disc=>{
  const hub=group(disc.parent,0,1.75,.32)
  pin(hub,brassP,0,0,0,.24,.11)
  for(const k of sides)bar(hub,k<0?copperP:boneP,[0,0,.07],[k*.65,0,.07],.055)
  return hub
 }):[]
 const a=loaded ? .48+.32*impact : .68,b=loaded ? .51-.29*impact : .34
 const gate=loaded ? .37+.22*impact+.15*drift : .57
 const ratio=loaded?(seized?1:-1)*(.23+.36*impact):-.38
 const transfer=loaded ? .2+.22*impact : .3
 let left=C().eprA,right=C().eprB
 const coh=()=>coherenceOf([[left,a],[right,b],[C().eprGate,gate]],.5*(left-a)*(right-b))
 const settled=()=>abs(left-C().eprA)+abs(right-C().eprB)<.012
 const m=releaseMachine(epr,()=>C().vane===0&&settled()&&coh()>.93,()=>{C().vane=1},C().vane>=1)
 witness(p,-2.91,1.76,.21,()=>left-a,tealG)
 witness(p,2.91,1.76,.21,()=>right-b,amberG)
 witness(p,.72,.72,.32,()=>C().eprGate-gate,seaG)
 const cA=hand(epr,shutters[0],()=>C().vane===0,drag('eprA',d=>{C().eprB=clamp(C().eprB+d*ratio)}),.2)
 const cB=hand(epr,shutters[1],()=>C().vane===0,drag('eprB',d=>{C().eprGate=clamp(C().eprGate+d*transfer)}),.2)
 hand(epr,gateWheel,()=>C().vane===0,drag('eprGate',d=>{C().eprA=clamp(C().eprA-d*.16)}),.18)
 cA.view={camera:[-2.6,2.2,3.4],aim:[-1.9,1.6,0],angle:44}
 cB.view={camera:[2.6,2.2,3.4],aim:[1.9,1.6,0],angle:44}
 earnHand(epr,vaneObj,'vane',2)
 updates.push(dt=>{
  const c=C(),follow=loaded?1-Math.exp(-dt/(.08+.26*impact)):1
  left+=(c.eprA-left)*follow;right+=(c.eprB-right)*follow
  const k=coh()
  shutters[0].rotation.y=left*PI*2.4;shutters[1].rotation.y=-right*PI*2.4
  if(loaded){
   gears[0].rotation.z=c.eprA*PI*2.4
   gears[1].rotation.z=-c.eprB*PI*2.4
  }
  gateWheel.rotation.z=c.eprGate*PI*3
  orbs[0].position.y=.62+sin(clock*(1.5+k*2))*.05*(1-k+.2)
  orbs[1].position.y=.62-sin(clock*(1.5+k*2))*.05*(1-k+.2)
  lidL.position.x=-.55-m.travel*.8;lidR.position.x=.55+m.travel*.8
  vaneObj.visible=c.vane<2;vaneObj.rotation.y=m.rel*.36
  cradleE.position.y=2.85+m.rel*.25
 })
}

/* ================= 1893 — fold and resonance (Tesla / origami) =================
   Era worldview: aether, wireless power, geometry as folded sheet.
   Folding perturbs the resonant length; tuning perturbs the fold. */
const tesla=station(10,0,37,7.5,4.8,-PI/2)
tesla.camera=[0,2.5,7.8];tesla.aim=[0,1.3,0];tesla.angle=50
{
 const p=tesla.p
 panel(p,ironP,0,1.5,-.55,6.4,3.2,.5,.2)
 label(p,0,3.42,.16,1.86,.34,'1893')
 const bank=group(p,-.61,.55,.1),folds=[]
 for(let i=0;i<5;i++){
  const g=group(bank,(i-2)*.82,0,0)
  const tri=mesh(g,new T.CylinderGeometry(.40,.40,1.9,3,1),i%2?copperP:brassP,0,.95,0)
  tri.rotation.y=i*.4;folds.push(g)
 }
 const coil=group(p,2.35,0,.15)
 for(let i=0;i<7;i++){
  const t=mesh(coil,new T.TorusGeometry(.52-i*.028,.055,8,30),copperP,0,.45+i*.34,0)
  t.rotation.x=PI/2
 }
 mesh(coil,new T.IcosahedronGeometry(.17,1),amber,0,3.05,0)
 bar(coil,copperP,[.53,.45,0],[.35,2.49,0],.048)
 bar(coil,ironP,[0,0,0],[0,3,0],.06)
 const tineObj=group(p,-2.35,3.0,.2)
 bar(tineObj,steel,[0,-.4,0],[0,.45,0],.05)
 for(const k of sides)bar(tineObj,steel,[k*.16,-.05,0],[k*.16,.5,0],.04)
 mesh(tineObj,new T.IcosahedronGeometry(.11,1),cold,0,-.48,0)
 const lidL=panel(p,ironP,-2.9,3.0,.32,.85,.95,.12,.08),lidR=panel(p,ironP,-1.8,3.0,.32,.85,.95,.12,.08)
 // Working the bellows heats the winding. Its temporary extension changes
 // the effective resonant length. A buckled return strip pulls in reverse.
 const buckled=loaded&&bridgeLoad.hot
 const fold=loaded ? .72-.34*heat : .62,res=loaded ? .28+.4*heat : .41
 const winding=loaded ? .24+.32*heat : .42
 const spring=loaded?(buckled?1:-1)*(.12+.2*heat):-.18
 let expansion=0
 function warm(d){if(loaded)expansion=min(.19,expansion+abs(d)*(.26+.48*heat))}
 const length=()=>C().res+expansion
 const coh=()=>coherenceOf([[C().fold,fold],[length(),res]],.65*(C().fold-fold)*(length()-res))
 const m=releaseMachine(tesla,()=>C().tine===0&&coh()>.93&&expansion<.018,()=>{C().tine=1},C().tine>=1)
 witness(p,-3,.99,.37,()=>C().fold-fold,tealG)
 witness(p,3,1.98,.58,()=>length()-res,amberG)
 const cF=hand(tesla,bank,()=>C().tine===0,drag('fold',d=>{warm(d);C().res=clamp(C().res+d*winding)}),.22)
 const cR=hand(tesla,coil,()=>C().tine===0,drag('res',d=>{warm(d);C().fold=clamp(C().fold+d*spring)}),.22)
 cF.anchor=()=>tesla.point(-.61,1.5,.1)
 cR.anchor=()=>tesla.point(2.35,1.5,.15)
 cF.view={camera:[-1.4,2.1,3.6],aim:[-.4,1.3,0],angle:44}
 cR.view={camera:[3.4,2.3,3.4],aim:[2.35,1.7,0],angle:44}
 earnHand(tesla,tineObj,'tine',2)
 updates.push(dt=>{
  if(expansion>0)expansion*=Math.exp(-dt/(.32+.42*heat))
  const c=C(),k=coh()
  folds.forEach((g,i)=>{g.rotation.y=(c.fold-.5)*(1.6+i*.35)+sin(clock*2+i)*(1-k)*.05
   g.scale.y=.72+c.fold*.55})
  coil.rotation.y=c.res*PI*4
  if(loaded){
   coil.scale.y=.74+.16*c.res+.81*expansion
   coil.rotation.z=(buckled?1:-1)*expansion*.2
  }
  coil.position.y=sin(clock*(2+k*5))*.03*k
  lidL.position.x=-2.9-m.travel*.75;lidR.position.x=-1.8+m.travel*.75
  tineObj.visible=c.tine<2;tineObj.rotation.y=m.rel*.36
 })
}

/* ================= 2140 — dilation chamber =================
   Future: sliding panels, touch surfaces, no exposed gears.
   Needs the paired vane and tuning tine seated first — parts from
   the past, used in the future. Two clocks, one observation state. */
const dil=station(0,0,44.5,9.5,5.6,PI)
dil.camera=[0,2.9,9.2];dil.aim=[0,1.5,0];dil.angle=52
{
 const p=dil.p
 panel(p,darkP,0,1.9,-.7,8.6,3.9,.55,.24)
 label(p,0,4.34,.25,2.05,.37,'2140')
 const clocks=[]
 for(const k of sides){
  const g=group(p,k*2.5,2.15,.1)
  const rim=mesh(g,new T.TorusGeometry(1.05,.09,10,44),k<0?paleP:brassP)
  const hand1=group(g),hand2=group(g)
  bar(hand1,white,[0,0,.08],[0,.85,.08],.045)
  bar(hand2,k<0?tealG:amberG,[0,0,.1],[.6,0,.1],.035)
  pin(g,brassP,0,0,.13,.14,.1)
  for(let i=0;i<12;i++){const a=i/12*PI*2;box(g,edge,sin(a)*.92,cos(a)*.92,.05,.05,.12,.04)}
  clocks.push({g,hand1,hand2,k})
 }
 /* observation box: state shown only when panel slides — cat logic */
 const catBox=group(p,0,.85,.25)
 panel(catBox,paleP,0,0,-.45,1.7,1.3,.25,.1)
 const catLid=panel(catBox,darkP,0,0,.38,1.5,1.1,.1,.08)
 const catOrb=mesh(catBox,new T.IcosahedronGeometry(.26,1),amber,0,0,0)
 for(const [key,x] of [['vane',-3.6],['tine',3.6]]){
  const g=group(p,x,.95,.2)
  panel(g,darkP,0,0,-.18,1.05,1.5,.34,.12)
  const rim=mesh(g,new T.TorusGeometry(.34,.07,8,28),key==='vane'?brassP:steel,0,.25,.12)
  let refused=-1
  updates.push(()=>{
   const recoil=sin(PI*clamp((clock-refused)/.48))
   rim.position.z=.12+.22*recoil
   g.position.x=x+Math.sign(x)*.25*recoil
  })
  box(g,key==='vane'?amberG:seaG,0,-.45,.05,.5,.06,.05)
  insert(g,key,.25,.69,()=>C()[key]===3)
  hand(dil,g,()=>C()[key]!==3,(h)=>{
   if(h.used)return;h.used=true
   if(C()[key]===2&&C().sel===key){refused=-1;C()[key]=3;C().sel='';pulse(196,.5,.09,1.5)}
   else{refused=clock;pulse(82,.3,.07)}
   save()
  },.18)
 }
 const ratePad=panel(p,paleP,-1.7,.42,.55,1.7,.85,.2,.1);ratePad.rotation.x=-.5
 const rateLight=box(ratePad,tealG,0,.29,.12,1.25,.06,.05)
 const obsPad=panel(p,paleP,1.7,.42,.55,1.7,.85,.2,.1);obsPad.rotation.x=-.5
 const obsLight=box(obsPad,amberG,0,.29,.12,1.25,.06,.05)
 const ringObj=group(p,0,3.55,.2)
 mesh(ringObj,new T.TorusGeometry(.42,.08,10,40),bronze)
 mesh(ringObj,new T.IcosahedronGeometry(.16,1),cold,0,0,.06)
 const lidL=panel(p,darkP,-.62,3.55,.38,1.05,.95,.12,.08),lidR=panel(p,darkP,.62,3.55,.38,1.05,.95,.12,.08)
 const seated=()=>C().vane===3&&C().tine===3
 // The escapements count teeth, not elapsed seconds. A delayed crossing
 // moves the observation cam to the trailing edge of the driven hand.
 const late=loaded&&bridgeLoad.late
 const rate=loaded ? .42+.34*drift : .57,offset=loaded ? .54-.29*drift : .38
 const ratio=loaded ? .18+.3*drift : .3,camRatio=loaded?(late?-1:1)*(.12+.18*drift):.22
 const period=loaded ? .84+.24*drift : 1
 let phase=0,power=seated()?1:0
 const tooth=t=>Math.floor(t/period)
 const escapement=t=>tooth(t)+smooth((t/period-tooth(t))/.26)
 const advance=dt=>loaded?tooth(phase+dt*power)-tooth(phase):dt
 const coh=()=>coherenceOf([[C().dil,rate],[C().obs,offset]],.55*(C().dil-rate)*(C().obs-offset))
 const m=releaseMachine(dil,()=>C().ring===0&&seated()&&coh()>.93,()=>{C().ring=1},C().ring>=1,advance)
 witness(p,-1.16,2.11,.18,()=>C().dil-rate,tealG,seated)
 witness(p,1.16,2.11,.18,()=>C().obs-offset,amberG,seated)
 const live=()=>seated()&&C().ring===0
 const cD=hand(dil,ratePad,live,drag('dil',d=>{C().obs=clamp(C().obs-d*ratio)}),.19)
 const cO=hand(dil,obsPad,live,drag('obs',d=>{C().dil=clamp(C().dil+d*camRatio)}),.19)
 cD.view={camera:[-2.8,1.8,3.6],aim:[-1.7,.8,0],angle:44}
 cO.view={camera:[2.8,1.8,3.6],aim:[1.7,.8,0],angle:44}
 earnHand(dil,ringObj,'ring',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  if(seated())power=min(1,power+dt*1.8)
  phase+=dt*power
  for(const cl of clocks){
   if(loaded){
    const driven=cl.k>0,lag=driven?(c.obs-offset)*(late?-1:1)*power:0
    const tick=escapement(phase-lag*period)
    cl.hand1.rotation.z=-tick*PI/6+(driven?(c.dil-rate)*PI*power:0)
    cl.hand2.rotation.z=PI/2-phase*.14-lag*PI
   }else{
    const speed=cl.k<0?1:(.35+c.dil*1.15)
    cl.hand1.rotation.z=-phase*speed*.9
    cl.hand2.rotation.z=-phase*speed*.14+c.obs*2
   }
  }
  rateLight.material=live()?tealG:ironP
  obsLight.material=live()?amberG:ironP
  // Run the shutter up the empty centre rail so neither pad is obscured.
  catLid.position.y=power*1.12*(c.ring>=1?1:smooth((c.obs-.46)/.22))
  catOrb.visible=seated()
  catOrb.scale.setScalar(.8+k*.45)
  ratePad.position.y=.12+power*(.44-c.dil*.28)
  obsPad.position.y=.12+power*(.44-c.obs*.28)
  lidL.position.x=-.62-m.travel*.9;lidR.position.x=.62+m.travel*.9
  ringObj.visible=c.ring<2;ringObj.rotation.y=m.rel*.36
 })
}

/* ================= paradox lock — centre terrace =================
   Dilation ring + sealed component seated by choice; decoys reject.
   Completion releases the ash key — carried into Chapter III. */
const lockSt=station(0,0,33.5,8.5,5.2,PI)
lockSt.camera=[0,2.7,8.8];lockSt.aim=[0,1.5,0];lockSt.angle=52
{
 const p=lockSt.p
 const bigRing=mesh(p,new T.TorusGeometry(1.85,.13,10,56),carbon,0,2.15,-.3)
 const innerRing=mesh(p,new T.TorusGeometry(1.45,.07,8,48),bronze,0,2.15,-.2)
 for(let i=0;i<16;i++){const a=i/16*PI*2
  box(bigRing,i%4?edge:amberG,sin(a)*1.85,cos(a)*1.85,.14,.09,.22,.07).rotation.z=-a
  if(i%4===0)box(innerRing,steel,sin(a)*1.45,cos(a)*1.45,.08,.22,.2,.11).rotation.z=-a}
 panel(p,darkP,0,.55,-.55,6.8,1.1,.5,.18)
 label(p,0,4.35,-.3,3.4,.3,'2361   /   MERIDIAN')
 const ashObj=group(p,0,2.15,.15)
 lockSt.ashKey=ashObj
 // The rotating races part the two covers of a recessed brass carrier.
 pin(p,ironP,0,2.15,-.49,2.8,.17)
 const covers=sides.map(k=>{
  const leaf=panel(p,paleP,k*.38,2.15,.32,.76,1.64,.14,.1)
  box(leaf,bronze,-k*.3,0,.09,.075,1.42,.055)
  for(const y of [-.58,.58])pin(leaf,steel,k*.16,y,.08,.105,.055)
  return leaf
 })
 mesh(ashObj,new T.OctahedronGeometry(.3),boneP)
 bar(ashObj,brassP,[0,-.55,0],[0,.3,0],.06)
 for(const k of sides)bar(ashObj,brassP,[k*.18,-.62,0],[k*.18,-.35,0],.045)
 const sockDefs=[
  {key:'lockRing',x:-2.6,mat:bronze,glowM:tealG,test:()=>C().ring===2&&C().sel==='ring',seat:()=>{C().ring=3;C().lockRing=1;C().sel=''}},
  {key:'lockPart',x:2.6,mat:steel,glowM:amberG,test:()=>s.ron.part===2&&s.ron.heldSel==='ronPart',seat:()=>{s.ron.part=3;s.ron.heldSel='';C().lockPart=1}},
  {key:'decoyL',x:-4.1,mat:ironP,glowM:seaG,decoy:true},
  {key:'decoyR',x:4.1,mat:ironP,glowM:seaG,decoy:true},
 ]
 let rejectT=-9,rejectX=0,turn=C().lockRing+C().lockPart
 for(const d of sockDefs){
  const g=group(p,d.x,1.15,.1)
  panel(g,darkP,0,0,-.2,.95,1.7,.36,.12)
  mesh(g,new T.TorusGeometry(.33,.07,8,28),d.mat,0,.3,.1)
  box(g,d.glowM,0,-.5,.04,.48,.06,.05)
  d.g=g
  if(!d.decoy)insert(g,d.key==='lockRing'?'ring':d.key,.3,d.key==='lockRing'?.67:.86,()=>C()[d.key])
  hand(lockSt,g,()=>!C().done&&(d.decoy||!C()[d.key]),(h)=>{
   if(h.used)return;h.used=true
   if(!d.decoy&&d.test()){d.seat();pulse(196,.55,.09,1.6)}
   else{rejectT=clock;rejectX=d.x;pulse(d.decoy?74:88,.32,.08)}
   save()
  },.18)
 }
 const m=releaseMachine(lockSt,()=>!C().done&&C().lockRing&&C().lockPart,()=>{
  C().done=1;C().ash=1
  $('caption').textContent='2361　/　CHAPTER TWO COMPLETE'
  $('saveInfo').textContent='THE LOOP HOLDS　/　CHAPTER THREE AWAITS'
 },C().done>=1)
 earnHand(lockSt,ashObj,'ash',2,()=>{
  $('caption').textContent='2361　/　ASH KEY CARRIED'
 })
 updates.push(dt=>{
  const c=C()
  turn+=(c.lockRing+c.lockPart-turn)*min(1,dt*6)
  bigRing.rotation.z=turn*.4+m.travel*PI*1.5
  innerRing.rotation.z=-turn*.55-m.travel*PI*2.2
  covers.forEach((leaf,i)=>{leaf.position.x=sides[i]*(.38+smooth(m.rel/.76)*.57)})
  ashObj.visible=c.ash<2
  ashObj.rotation.y=m.rel*.5
  ashObj.position.z=-.06+smooth((m.rel-.5)/.5)*.54
  const rej=clamp(1-(clock-rejectT)/.7)
  for(const d of sockDefs)d.g.position.x=d.x+(d.x===rejectX?rej*.22*Math.sign(d.x):0)
 })
}
/* expose for end-to-end tests (state only, no solutions) */
window.ch2Stations={epr,tesla,dil,lockSt}
}
