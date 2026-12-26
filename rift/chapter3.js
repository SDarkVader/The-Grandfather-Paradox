'use strict'
/* Chapter III entirety (2026-12-26): the causeway beyond the terrace.
   A glimpse of now that cannot be touched. 1916 coast wave-field /
   1947 fracture workshop / 2280 observation archive / platform lock.
   Mini-games nested inside puzzles, mechanically connected to their
   host: lamp-signal repeat, cast-ring timing lock, observation track.
   Earned parts only; breakable chains with retry, no softlock.
   No solutions documented. Existing mechanisms untouched. */
{
const def3={gate:0,phase:.2,amp:.75,clear:.45,sig:0,sigStep:0,tide:0,
 bendA:.25,bendB:.7,bendC:.4,stress:0,broke:0,rings:0,cast:0,
 rate:.3,obs:.65,track:0,arch:0,lockArch:0,lockAsh:0,chain:0,chainBreak:0,
 done:0,carry:0,sel:'',weight:0,bal:.3,latch:0,lockWeight:0,shield:0,trackTry:0}
if(!s.ch3||typeof s.ch3!=='object')s.ch3={...def3}
else s.ch3={...def3,...s.ch3}
const C=()=>s.ch3
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const plain=(c,m=.55,r=.5)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r})
const darkP=plain(0x232a36,.6,.45),paleP=plain(0x39434f,.55,.4),brassP=plain(0x8a5a2e,.8,.35),
 copperP=plain(0x9a4a28,.85,.32),ironP=plain(0x2c2f36,.7,.5),boneP=plain(0xd8d2c4,.15,.6),
 slateP=plain(0x2e3742,.35,.7),wetP=plain(0x1c2733,.5,.35)
const tealG=glow(0x2fd8c8),amberG=glow(0xd98a3d),seaG=glow(0x3fae8a),dimG=glow(0x24333d)
/* direct chapter entry: story prerequisites carried, position at gate */
const direct3=location.pathname.endsWith('chapter3.html')
const spawn3=()=>{s.x=-5.6;s.z=45.6;s.yaw=-1.96;s.pitch=-.03}
if(direct3&&!s.ch3.entered){
 s.ch3.entered=1;s.ron.part=3;s.ch2.done=1;s.ch2.ash=2;s.ch2.sel='ash'
 spawn3();save()
}
/* unstick: the dilation station stands between the old spawn and the
   gate; anyone saved inside its footprint or nose-against the gate is
   set back to the west-lane framing (gate and socket in view) */
if(direct3&&!s.ch3.gate&&(hypot(s.x,s.z-44.5)<3.2||s.z>44.2&&Math.abs(s.x)<3)){spawn3();save()}
/* ---------- Chapter III intro: title, story beat, begin/skip ----------
   Direct entry never dumps the player into the scene. */
if(direct3&&!s.ch3.introSeen){
 const intro=document.createElement('div');intro.id='ch3Intro'
 intro.style.cssText='position:absolute;inset:0;z-index:40;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px;background:linear-gradient(180deg,#030c13,#07141f 55%,#030c13);color:#faedd5'
 intro.innerHTML='<small style="letter-spacing:.34em;color:#9ec5fb;font:12px space">2361&nbsp;&nbsp;/&nbsp;&nbsp;THE CAUSEWAY</small>'
  +'<h1 style="font:500 clamp(26px,6vw,54px) space;letter-spacing:.12em;margin:0">THE GRANDFATHER PARADOX</h1>'
  +'<div style="letter-spacing:.3em;color:#8ed0c2;font:13px space">CHAPTER THREE</div>'
  +'<p style="font:italic clamp(15px,3.6vmin,20px)/1.45 Georgia;max-width:620px;margin:4px 0;color:#f4e4ca">The accident still happened. That is the darkness. But the loop holds a shape now, and shapes can be carried — across the causeway, where now can be seen and not touched.</p>'
  +'<small style="letter-spacing:.18em;color:#8ed0c2;font:11px space">WALK WITH THE PAD &nbsp;·&nbsp; TAP MACHINERY TO WORK IT &nbsp;·&nbsp; THE EYE FINDS WORK</small>'
  +'<div style="display:flex;gap:12px"><button id="ch3Begin" style="position:static;min-height:48px;padding:0 26px;font:14px space;letter-spacing:.09em">BEGIN</button>'
  +'<button id="ch3Skip" style="position:static;min-height:48px;padding:0 20px;font:14px space;letter-spacing:.09em">SKIP</button></div>'
 $('shView').appendChild(intro)
 let glide=0
 const doneIntro=begin=>{s.ch3.introSeen=1;save();intro.remove();if(typeof wake==='function')wake()
  if(begin){glide=1;s.x=-7.6;s.z=44.4;s.yaw=-2.15;s.pitch=.05}
  else spawn3()
  note3('A gate across the causeway. A socket beside it, worn bright by use.')}
 intro.querySelector('#ch3Begin').onclick=()=>doneIntro(true)
 intro.querySelector('#ch3Skip').onclick=()=>doneIntro(false)
 updates.push(dt=>{
  if(!glide)return
  if(typeof keys!=='undefined'&&Object.values(keys).some(Boolean)){glide=0;return}
  glide+=dt/4.5;const k=smooth(clamp(glide-1))
  s.x=-7.6+2*k;s.z=44.4+1.2*k;s.yaw=-2.15+.19*k;s.pitch=.05-.08*k
  if(glide>=2)glide=0
 })
 for(const el of[$('shPad'),canvas])el.addEventListener('pointerdown',()=>{glide=0})
}

/* state notes: story and place, never instructions or solutions */
let noteT=0
function note3(txt,secs=7){const n=$('shNote');if(!n)return;n.textContent=txt;noteT=clock+secs}
updates.push(()=>{const n=$('shNote');if(n&&noteT&&clock>noteT){n.textContent='';noteT=0}})
/* tagged static decor, merged at the end for draw calls */
const S3=o=>{o.userData.st3=1;o.castShadow=false;return o}

/* ---------- causeway: terrace south rail opens to a long wet deck ---------- */
const way=group(scene)
for(let j=0;j<16;j++){
 const seg=box(way,j%3?wetP:slateP,0,-.18,48.5+j*1.9,5.6,.36,1.82);seg.castShadow=false
 box(way,tealG,-2.62,.02,48.5+j*1.9,.06,.05,1.5);box(way,amberG,2.62,.02,48.5+j*1.9,.06,.05,1.5)
}
for(const k of sides)for(let j=0;j<9;j++){ /* side decks to era bays */
 const seg=box(way,j%2?slateP:wetP,k*(3.4+j*1.35),-.18,56,1.28,.36,7.6);seg.castShadow=false
 const seg2=box(way,j%2?wetP:slateP,k*(3.4+j*1.35),-.18,66,1.28,.36,7.6);seg2.castShadow=false
}
for(const k of sides){ /* rails along causeway, banister lights */
 for(let j=0;j<15;j++){box(way,carbon,k*2.85,.45,48+j*1.9,.09,.9,.09)
  if(j%2===0)box(way,j%4?tealG:amberG,k*2.85,.95,48+j*1.9,.13,.07,.13)}
 bar(way,steel,[k*2.85,.92,48],[k*2.85,.92,75],.035)
}
for(const k of sides)S3(box(way,ironP,k*2.78,-.02,61,.14,.3,27)) /* kerbs */
S3(box(way,wetP,0,.005,61,.5,.02,27)) /* centre drainage channel */
for(let j=0;j<10;j++)S3(box(way,ironP,0,.02,49+j*2.7,.56,.025,.14)) /* drain grates */
{ /* archive apron: floor under the whole legal archive area */
 const ap=S3(box(way,slateP,0,-.18,68.6,12.4,.36,8.6));ap.receiveShadow=true
 for(let i=0;i<7;i++)S3(box(way,i%2?tealG:seaG,-4.5+i*1.5,.015,64.6,1.1,.03,.09))
 /* counterweight spur: deck, edge and struts down into the dark */
 const sp=S3(box(way,wetP,3.15,-.18,61,1.7,.36,2.8));sp.receiveShadow=true
 S3(box(way,amberG,3.95,.02,61,.06,.05,2.6))
 for(const dz of[-1.1,1.1])S3(bar(way,ironP,[3.9,-.3,61+dz],[2.7,-2.6,61+dz],.06))
}
/* era floor inlays west/east */
for(const k of sides)for(const z of[56,66])for(let i=0;i<6;i++)
 box(way,k<0?brassP:copperP,k*(3.6+i*1.25),.015,z,.7,.03,.16).castShadow=false

/* causeway scale: riveted arches, puddle sheen, distant station mass */
for(let j=0;j<5;j++){
 const z=51+j*5.6
 for(const k of sides){panel(way,ironP,k*3.05,1.9,z,.34,3.8,.34,.1);box(way,j%2?tealG:amberG,k*3.05,3.55,z,.1,.34,.1)}
 for(let q=0;q<7;q++){const ax=-2.7+q*.9,ay=3.8+Math.sin(q/6*PI)*.55
  const seg=box(way,ironP,ax,ay,z,.95,.16,.2);seg.rotation.z=Math.cos(q/6*PI)*.42;seg.castShadow=false}
 box(way,j%2?tealG:amberG,0,4.42,z,.5,.07,.07).castShadow=false
}
for(let j=0;j<22;j++){
 const px=((j*37)%41-20)/10,pz=48.5+((j*53)%260)/10
 const pd=mesh(way,new T.CircleGeometry(.34+((j*29)%40)/90,20),wetP,px,.012,pz)
 pd.rotation.x=-PI/2;pd.castShadow=false;pd.receiveShadow=true
}
{ /* far platform silhouette: mass, not dressing near puzzles */
 const sil=group(scene,0,0,86)
 panel(sil,darkP,0,3.2,0,17,6.4,1.2,.3).castShadow=false
 panel(sil,slateP,0,7.0,0,13,.8,2.2,.2).castShadow=false
 for(let i=0;i<7;i++)box(sil,i%2?amberG:tealG,-6+i*2,4.4,.7,.5,.7,.08).castShadow=false
}
/* weather: Storm Calm rain over causeway, sea spray west, dust east, ash south */
function weather(x,z,w,d,n,color,size,fall,drift){
 const g=new T.BufferGeometry(),pos=new Float32Array(n*3),seedArr=[]
 let sd=9871+x*131+z*17
 const rr=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<n;i++){pos[i*3]=x+(rr()-.5)*w;pos[i*3+1]=rr()*7;pos[i*3+2]=z+(rr()-.5)*d;seedArr.push(rr())}
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 const pts=new T.Points(g,new T.PointsMaterial({size,color,transparent:true,opacity:.5,depthWrite:false}))
 pts.frustumCulled=false;scene.add(pts)
 let wAcc=0
 updates.push(dt=>{
  wAcc+=dt;if(wAcc<.033)return;dt=wAcc;wAcc=0
  const a=g.attributes.position.array
  for(let i=0;i<n;i++){a[i*3+1]-=dt*fall*(0.7+seedArr[i]*.6);a[i*3]+=dt*drift*(seedArr[i]-.3)
   if(a[i*3+1]<0){a[i*3+1]=7;a[i*3]=x+(seedArr[i]-.5)*w}}
  g.attributes.position.needsUpdate=true
 })
 return pts
}
weather(0,61,7,30,700,0x9fc4d8,.035,6.5,.6)      /* rain */
weather(-11,56,10,9,260,0xd8ecf2,.05,1.1,1.6)    /* sea spray */
weather(11,56,10,9,180,0xd8b98a,.04,.35,.5)      /* workshop dust */
weather(0,72,16,10,320,0xc8c6c5,.04,.8,.3)       /* ash fall */

/* ---------- shared machinery (same logic as Chapter II) ---------- */
const lock={station:null}
function drag(key,couple,onMove){
 return (h,x,y)=>{
  const c=C();if(lock.station)return
  if(h.base==null){h.base=c[key];h.sx=x;h.sy=y}
  const v=clamp(h.base+(x-h.sx)/max(120,W*.34)-(y-h.sy)/max(160,H*.5))
  const d=v-c[key];c[key]=v
  if(couple&&abs(d)>.0001)couple(d)
  if(onMove)onMove(d)
  save()
 }
}
function coherenceOf(pairs,cross){
 let e=0;for(const[v,t]of pairs)e+=(v-t)*(v-t)
 return clamp(1-Math.sqrt(e+cross*cross)*2.1)
}
/* cross-era coupling: each era's resting state perturbs the next.
   Targets move a little with the neighbouring era, so stations are
   revisited and re-read, never solved in isolation. Bounded, so a
   coherent state always exists. */
const coastT=()=>({phase:.63,amp:.38+(C().obs-.4)*.18,clear:.57})
const benchT=()=>({a:.58,b:.36+(C().phase-.63)*.16,c:.66})
const archT=()=>({rate:.56+(C().bendB-.36)*.18,obs:.4})
function releaseMachine(st,ready,onDone,doneAlready){
 const m={dwell:0,rel:doneAlready?1:0,t:doneAlready?-2:-1}
 updates.push(dt=>{
  if(m.rel>=1&&m.t<0)return
  if(m.t>=0){m.t+=dt;m.rel=smooth(m.t/6)
   if(typeof inspect!=='undefined'&&inspect!==st)focusStation(st)
   if(m.t>=6){m.rel=1;m.t=-2;lock.station=null;onDone();save();phys('release',.15)}
   return}
  if(ready()){m.dwell+=dt;if(m.dwell>3.5){m.t=0;lock.station=st;phys('slide',.13)}}
  else m.dwell=max(0,m.dwell-dt*1.5)
 })
 return m
}
function earnHand(st,obj,stateKey,next,onTake){
 return hand(st,obj,()=>C()[stateKey]===1,(h)=>{
  if(h.used)return;h.used=true
  C()[stateKey]=next;C().sel=stateKey;if(onTake)onTake()
  phys('clunk',.12);save()
 },.17)
}
const tray3=document.createElement('div')
tray3.id='ch3Tray'
tray3.style.cssText='position:absolute;right:var(--r);bottom:calc(var(--b) + 108px);display:flex;gap:8px;z-index:5'
$('shView').appendChild(tray3)
/* UI layout fix: Wide beside (not over) the walk pad; Sky stacked above
   the inventory trays on the right; nothing overlaps at phone sizes */
{const st=document.createElement('style')
 st.textContent='#ronWide{bottom:var(--b)!important;left:calc(var(--l) + clamp(96px,31vmin,154px) + 12px)!important}'
  +'#shNote{left:31%!important;width:42%!important}'
 document.head.appendChild(st)}
/* trays stack from the bottom with no gaps and no floating Sky button;
   Wide pulls the walking view back instead of sitting dead */
let wide3=false
updates.push(()=>{
 const trays=[$('ronTray'),$('ch2Tray'),tray3].filter(t=>t&&t.style.display!=='none'&&t.children.length)
 trays.forEach((t,i)=>t.style.bottom='calc(var(--b) + '+(i*54)+'px)')
 const sky=$('ronSky');if(sky)sky.style.bottom='calc(var(--b) + '+(trays.length*54)+'px)'
 if(wide3&&typeof inspect!=='undefined'&&!inspect&&s.z>40){cam.fov*=1.16;cam.updateProjectionMatrix()}
})
{const wb=$('ronWide')
 if(wb)wb.onclick=()=>{if(window.ronLock?.on)return
  if(typeof inspect!=='undefined'&&inspect){
   if(inspect.baseCam){inspect.camera=inspect.baseCam;inspect.aim=inspect.baseAim;inspect.angle=inspect.baseAngle;inspect.baseCam=null;view()}
   else focusStation(null)}
  else{wide3=!wide3;wb.setAttribute('aria-pressed',wide3)}}}
const names3={tide:'Tide tooth',cast:'Cast interlock',arch:'Archive spindle',carry:'Platform key',weight:'Counterweight'}
let traySig3=''
updates.push(()=>{
 const held=['tide','cast','arch','carry','weight'].filter(k=>C()[k]===2)
 const sig=held.join()+':'+C().sel
 if(sig===traySig3)return;traySig3=sig;tray3.innerHTML=''
 for(const k of held){
  const b=document.createElement('button')
  b.textContent=names3[k]
  b.style.cssText='position:static;min-height:42px;font:13px space;letter-spacing:.05em;'+(C().sel===k?'border-color:#fff3db;color:#fff3db':'')
  b.onclick=()=>{C().sel=C().sel===k?'':k;s.ch2.sel='';traySig3='';save()}
  tray3.appendChild(b)
 }
 tray3.style.display=held.length?'flex':'none'
})


/* ---------- physical audio: no oscillator beeps in Chapter III ----------
   Filtered-noise + resonant-body synthesis through the existing bus,
   so volume/mute/pause govern it. Weather beds attenuate by player
   position; mechanism sounds attenuate by station distance. */
let noiseBuf=null,beds=null
function audioReady(){return typeof soundCtx!=='undefined'&&soundCtx&&typeof bus!=='undefined'&&bus&&!muted}
function noiseSrc(){
 const c=soundCtx
 if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
  const d=noiseBuf.getChannelData(0);let last=0
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}}
 const s=c.createBufferSource();s.buffer=noiseBuf;s.loop=true
 s.playbackRate.value=.85+Math.random()*.3;return s
}
function phys(kind,amp=.1,at){
 if(!audioReady())return
 const c=soundCtx,t0=c.currentTime
 let att=1
 if(at){const d=Math.hypot(s.x-at[0],s.z-at[1]);att=clamp(1.15-d/26,.12,1)}
 const out=c.createGain();out.gain.value=amp*att;out.connect(bus)
 const burst=(dur,freq,type='bandpass',q=1,delay=0,gain=1)=>{
  const s=noiseSrc(),f=c.createBiquadFilter(),g=c.createGain()
  f.type=type;f.frequency.value=freq;f.Q.value=q
  g.gain.setValueAtTime(0,t0+delay);g.gain.linearRampToValueAtTime(gain,t0+delay+.006)
  g.gain.exponentialRampToValueAtTime(.0001,t0+delay+dur)
  s.connect(f).connect(g).connect(out);s.start(t0+delay);s.stop(t0+delay+dur+.05)}
 const body=(freq,dur,delay=0,gain=.7)=>{
  const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter()
  o.type='sine';o.frequency.setValueAtTime(freq,t0+delay)
  o.frequency.exponentialRampToValueAtTime(max(28,freq*.55),t0+delay+dur)
  f.type='lowpass';f.frequency.value=freq*4
  g.gain.setValueAtTime(0,t0+delay);g.gain.linearRampToValueAtTime(gain,t0+delay+.01)
  g.gain.exponentialRampToValueAtTime(.0001,t0+delay+dur)
  o.connect(f).connect(g).connect(out);o.start(t0+delay);o.stop(t0+delay+dur+.05)}
 if(kind==='detent'){burst(.05,2400,'bandpass',6);body(190,.09,0,.5)}
 else if(kind==='clunk'){burst(.16,320,'lowpass',.7);body(74,.42,0,1);burst(.07,900,'bandpass',3,.03,.4)}
 else if(kind==='chain'){for(let i=0;i<7;i++)burst(.06,1700+Math.random()*1400,'bandpass',8,i*.055,.8);body(96,.3,.1,.6)}
 else if(kind==='break'){burst(.3,700,'bandpass',1.2);for(let i=0;i<5;i++)burst(.08,2000+Math.random()*1800,'bandpass',9,.05+i*.07,.7);body(58,.6,0,1)}
 else if(kind==='ring'){[1244,1866,2637].forEach((f,i)=>body(f,1.1-i*.22,0,.34-i*.08));burst(.04,3200,'bandpass',7,0,.5)}
 else if(kind==='shutter'){burst(.045,2800,'bandpass',5);burst(.05,1500,'bandpass',5,.07,.8);body(240,.07,.02,.35)}
 else if(kind==='slide'){burst(.7,480,'bandpass',.8);body(64,.8,0,.55)}
 else if(kind==='water'){burst(.9,900,'bandpass',.6);burst(.6,2200,'highpass',.7,.12,.35)}
 else if(kind==='creak'){burst(.34,620,'bandpass',14);burst(.26,940,'bandpass',16,.1,.6)}
 else if(kind==='reject'){burst(.09,420,'bandpass',4);body(112,.16,0,.7)}
 else if(kind==='release'){burst(1.6,300,'lowpass',.6);body(52,1.9,0,1);for(let i=0;i<6;i++)burst(.07,1500+i*260,'bandpass',8,.25+i*.16,.45)}
 else if(kind==='stepWet'){burst(.11,1100,'bandpass',.9);burst(.07,2600,'highpass',.8,.02,.3)}
}
function ensureBeds(){
 if(beds||!audioReady())return
 const c=soundCtx;beds={}
 const mk=(freq,type,q)=>{
  const s=noiseSrc(),f=c.createBiquadFilter(),g=c.createGain()
  f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=0
  s.connect(f).connect(g).connect(bus);s.start();return g}
 beds.rain=mk(1500,'bandpass',.45)      /* causeway rain on deck */
 beds.spray=mk(2400,'highpass',.6)      /* 1916 sea spray */
 beds.dust=mk(420,'lowpass',.7)         /* 1947 workshop air */
 beds.ash=mk(800,'bandpass',.5)         /* 2280 ash fall hush */
 beds.station=mk(180,'lowpass',.8)      /* platform cutting rumble */
}
let bedT=0,stepAcc=0,lastPX=null,lastPZ=null
updates.push(dt=>{
 if(!audioReady())return
 ensureBeds();if(!beds)return
 bedT+=dt
 /* wet footsteps on the causeway deck, stride by distance travelled */
 if(lastPX!=null&&s.z>46&&!inspect){
  stepAcc+=Math.hypot(s.x-lastPX,s.z-lastPZ)
  if(stepAcc>1.55){stepAcc=0;phys('stepWet',.05)}
 }
 lastPX=s.x;lastPZ=s.z
 if(bedT<.18)return;bedT=0
 const near=(x,z,r)=>clamp(1-Math.hypot(s.x-x,s.z-z)/r)
 const t=soundCtx.currentTime,set=(g,v)=>g.gain.setTargetAtTime(v,t,.45)
 set(beds.rain,.028*near(0,61,24))
 set(beds.spray,.034*near(-11,56,15))
 set(beds.dust,.02*near(11,56,14))
 set(beds.ash,.024*near(0,70,16))
 set(beds.station,.03*near(0,74.5,15)*(C().done?1.7:1))
})
window.ch3Phys=phys
/* coherence gauge: era-neutral arc of segments, state not numbers */
function gaugeArc(p,x,y,z,mat){
 const segs=[]
 for(let i=0;i<9;i++){const a=-2.35+i*.587
  const b=box(p,dimG,x+sin(a)*.62,y+cos(a)*.62,z,.09,.2,.05);b.rotation.z=-a;b.castShadow=false;segs.push(b)}
 return k=>segs.forEach((b,i)=>b.material=k*9>i?mat:dimG)
}

/* ================= gate at terrace rail — ash key seated by choice ================= */
const gateSt=station(0,0,47.6,7,4.4,PI)
gateSt.camera=[5.2,2.2,1.6];gateSt.aim=[1.8,1.25,0];gateSt.angle=54
let gateL,gateR
{
 const p=gateSt.p
 for(const k of sides){panel(p,ironP,k*2.4,1.8,0,.5,3.6,.5,.12);box(p,amberG,k*2.4,3.3,.28,.12,.5,.06)
  for(let i=0;i<5;i++)box(p,steel,k*2.4,.45+i*.72,.28,.34,.09,.07) /* post ribs */
  bar(p,steel,[k*2.4,3.45,-.1],[k*1.15,2.95,.05],.045)} /* diagonal braces */
 for(let q=0;q<7;q++){const ax=-2.4+q*.8,ay=3.62+Math.sin(q/6*PI)*.42
  const seg=box(p,ironP,ax,ay,0,.86,.18,.3);seg.rotation.z=Math.cos(q/6*PI)*.36} /* segmented lintel, no ring */
 box(p,tealG,0,4.12,.16,.62,.07,.07)
 label(p,0,4.5,.1,3.2,.3,'CHAPTER THREE')
 /* floor tracks the leaves run in, conduit to the socket pedestal */
 for(const k of sides){box(p,ironP,k*1.55,.03,.1,3.4,.06,.3);box(p,k<0?tealG:amberG,k*1.55,.07,.1,3.4,.03,.06)}
 bar(p,copperP,[2.4,.5,.2],[3.3,.75,.25],.04);bar(p,copperP,[2.4,.32,.2],[3.3,.55,.25],.03)
 gateL=panel(p,slateP,-1.05,1.35,.1,2.05,2.7,.16,.08)
 gateR=panel(p,slateP,1.05,1.35,.1,2.05,2.7,.16,.08)
 for(const k of sides){const leaf=k<0?gateL:gateR
  /* framed, ribbed leaves: depth and articulation, not flat slabs */
  box(leaf,ironP,-.95,0,.1,.14,2.7,.1);box(leaf,ironP,.95,0,.1,.14,2.7,.1)
  box(leaf,ironP,0,1.28,.1,2.05,.14,.1);box(leaf,ironP,0,-1.28,.1,2.05,.14,.1)
  for(let i=0;i<3;i++)box(leaf,darkP,0,-.72+i*.72,.11,1.8,.16,.07)
  for(let i=0;i<4;i++)box(leaf,k<0?tealG:amberG,k*.5,-.9+i*.6,.16,.5,.06,.05)
  for(let i=0;i<3;i++){const hinge=mesh(leaf,new T.CylinderGeometry(.07,.07,.34,10),brassP,k*1.02,-.85+i*.85,.05)}
  box(leaf,steel,k*-.88,0,.16,.09,.9,.06) /* meeting stile handle rail */}
 const sockRing=mesh(p,new T.TorusGeometry(.52,.03,8,36),amberG,3.3,1.38,.42);sockRing.castShadow=false
 for(let i=0;i<4;i++){ /* worn guide strips on the terrace floor to the socket */
  S3(box(scene,i%2?tealG:amberG,-5.3+i*.62,.02,45.9+i*.42,.5,.025,.1)).rotation.y=-.6}
 const sock=group(p,3.3,1.1,.25)
 panel(sock,darkP,0,0,-.18,.95,1.6,.34,.12)
 mesh(sock,new T.TorusGeometry(.33,.07,8,28),boneP,0,.28,.1)
 box(sock,amberG,0,-.48,.04,.48,.06,.05)
 const gateHand=hand(gateSt,sock,()=>!C().gate,(h)=>{
  if(h.used)return;h.used=true
  if(s.ch2.sel==='ash'&&s.ch2.ash===2){C().gate=1;s.ch2.sel='';phys('clunk',.13,[0,47.6])
   $('caption').textContent='2361　/　THE CAUSEWAY'
   note3('The causeway. Three eras lean on each other along it, and the platform waits at the end.')}
  else phys('reject',.1,[0,47.6])
  save()
 },.18)
 gateHand.view={camera:[5.8,1.9,2.8],aim:[3.3,1.1,0],angle:44}
 updates.push(()=>{
  if(C().gate&&(!C().gateT||C().gateT>clock))C().gateT=clock-2.1 /* reload: gate stays open */
  const open=C().gate?smooth(clamp((clock-C().gateT)/2)):0
  gateL.position.x=-1.05-open*1.9;gateR.position.x=1.05+open*1.9
  sockRing.visible=!C().gate
  if(sockRing.visible){const pu=1+sin(clock*2.6)*.07;sockRing.scale.set(pu,pu,1)}
 })
}

/* ================= 1916 — coast wave-field + lamp-signal mini-game =================
   Era worldview: signalling lamps, harbour engineering, phase by eye.
   Wave nodes land in a phase field; the lamp mini-game inside the
   puzzle sets the reference the field must match. */
const coast=station(-11,0,56,8.5,5.2,PI/2)
coast.camera=[0,2.7,8.6];coast.aim=[0,1.4,0];coast.angle=52
{
 const p=coast.p
 panel(p,ironP,0,1.6,-.6,7.4,3.3,.5,.2)
 label(p,0,3.45,-.28,1.9,.3,'1916')
 for(const bx of[-2.45,0,2.45]){ /* framed harbour bays, recessed centres */
  S3(panel(p,slateP,bx,1.6,-.34,2.2,2.9,.14,.1))
  S3(box(p,brassP,bx-1.1,1.6,-.26,.09,2.9,.07));S3(box(p,brassP,bx+1.1,1.6,-.26,.09,2.9,.07))
  S3(box(p,brassP,bx,3.02,-.26,2.3,.09,.07));S3(box(p,brassP,bx,.18,-.26,2.3,.09,.07))
  for(let rv=0;rv<5;rv++)S3(box(p,steel,bx-1.1,.45+rv*.58,-.21,.05,.05,.04))
 }
 /* conduits: every control runs to the gauge and the sealed lid */
 S3(pipe(p,copperP,[[-3.1,2.35,.18],[-2.2,1.5,-.1],[-.7,1.05,.3]],.04))
 S3(pipe(p,copperP,[[3.1,1.5,.18],[2.2,1.2,-.1],[.7,1.05,.3]],.04))
 S3(pipe(p,brassP,[[0,2.95,.1],[0,2.2,-.15],[0,1.7,.3]],.035))
 S3(pipe(p,brassP,[[0,1.7,.3],[0,2.5,-.1],[0,3.0,.12]],.035))
 for(let i=0;i<7;i++)box(p,darkP,-3.3+i*1.1,1.6,-.32,.16,3.3,.1) /* back-wall ribs */
 box(p,steel,0,3.18,-.3,7.4,.12,.12);box(p,steel,0,.08,-.3,7.4,.16,.14)
 /* node field: 5x3 landing nodes, heights from phase field */
 const nodes=[]
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const g=group(p,-2.6+i*1.3,.35+j*.12,.35-j*.55)
  const post=box(g,slateP,0,.3,0,.34,.6,.34)
  const cap=mesh(g,new T.CylinderGeometry(.3,.38,.22,6),j%2?brassP:copperP,0,.72,0)
  nodes.push({g,cap,i,j})
 }
 /* sea wall + water sheet */
 box(p,wetP,0,.12,1.15,7.2,.24,1.1).castShadow=false
 const sheet=group(p,0,.26,1.15)
 for(let i=0;i<9;i++){const ch=box(sheet,i%2?seaG:tealG,-3.1+i*.78,0,0,.6,.03,.85);ch.castShadow=false}
 for(let i=0;i<10;i++)S3(box(p,ironP,-3.5+i*.78,.3,1.15,.07,.12,.95)) /* channel dividers */
 /* controls: phase wheel, amplitude lever, clearance gate */
 const wheel=mesh(p,new T.TorusGeometry(.52,.07,8,32),brassP,-3.1,2.35,.3)
 for(let i=0;i<4;i++){const a=i/4*PI*2;bar(wheel,brassP,[0,0,0],[cos(a)*.52,sin(a)*.52,0],.045)}
 const lever=group(p,3.1,1.5,.3);bar(lever,steel,[0,-.7,0],[0,.7,0],.06);mesh(lever,new T.TorusGeometry(.3,.04,8,24),brassP,0,0,-.05)
 const leverKnob=mesh(lever,new T.IcosahedronGeometry(.17,1),amber,0,.7,0)
 const gateBar=group(p,0,2.95,.25)
 bar(gateBar,brassP,[-2.8,0,0],[2.8,0,0],.055)
 for(let i=0;i<7;i++)box(gateBar,i%2?tealG:amberG,-2.4+i*.8,.14,0,.1,.22,.06)
 /* lamp-signal mini-game: three harbour lamps on the panel */
 const lamps=[],lampMats=[glow(0xffd9a0),glow(0x9fe8ff),glow(0xa8ffc8)]
 const seq=[0,2,1,2,0,1,2,1] /* signal pattern; shown, then repeated */
 let showT=-1
 for(let i=0;i<3;i++){
  const g=group(p,-1.1+i*1.1,2.35,.32)
  panel(g,ironP,0,0,-.14,.72,.72,.26,.1)
  mesh(g,new T.TorusGeometry(.27,.045,8,24),brassP,0,0,.1)
  const bulb=mesh(g,new T.IcosahedronGeometry(.2,1),dimG,0,0,.12)
  lamps.push({g,bulb,i})
  const lh=hand(coast,g,()=>C().tide===0&&C().sig<2,(h)=>{
   if(h.used)return;h.used=true
   if(C().sig===0){C().sig=1;C().sigStep=0;showT=clock;phys('shutter',.1,[-11,56])}
   else if(showT>=0&&clock-showT<seq.length*.72+.6){phys('reject',.07)}
   else{
    if(i===seq[C().sigStep]){C().sigStep++;phys('shutter',.11,[-11,56])
     if(C().sigStep>=seq.length){C().sig=2;phys('ring',.1,[-11,56])}}
    else{C().sigStep=0;showT=clock;phys('reject',.11)}
   }
   save()
  },.16);lh.view={camera:[0,2.7,3.8],aim:[0,2.35,0],angle:44}
 }
 const pips=[];for(let i=0;i<8;i++){const pp=box(p,dimG,-.77+i*.22,1.82,.34,.13,.07,.04);pp.castShadow=false;pips.push(pp)}
 /* harbour scale: masts, crane jib, rigging, mooring bollards */
 for(const mx of[-4.6,4.6]){
  bar(p,ironP,[mx,.2,-.2],[mx,5.6,-.2],.07)
  bar(p,steel,[mx,5.6,-.2],[mx*.45,3.4,.5],.022)
  bar(p,steel,[mx,4.6,-.2],[mx*1.12,1.2,.8],.022)
  box(p,amberG,mx,5.75,-.2,.14,.14,.14)
 }
 bar(p,ironP,[-4.6,5.2,-.2],[-1.2,6.1,.6],.06);bar(p,steel,[-1.2,6.1,.6],[-1.2,4.7,.6],.02)
 mesh(p,new T.TorusGeometry(.2,.05,8,20),brassP,-1.2,4.45,.6)
 for(const bx of[-3.4,-1.2,1.2,3.4]){mesh(p,new T.CylinderGeometry(.16,.22,.5,10),ironP,bx,.25,1.55)}
 const coastGauge=gaugeArc(p,0,1.05,.42,tealG)
 const tideObj=group(p,0,3.15,.2)
 for(let i=0;i<5;i++){const t=panel(tideObj,brassP,-.44+i*.22,0,0,.16,.6,.08,.04);t.rotation.z=(i-2)*.18}
 mesh(tideObj,new T.IcosahedronGeometry(.13,1),cold,0,.42,.06)
 const lidL=panel(p,ironP,-.62,3.15,.38,1.05,.85,.12,.08),lidR=panel(p,ironP,.62,3.15,.38,1.05,.85,.12,.08)
 const coh=()=>{const T3=coastT();return coherenceOf([[C().phase,T3.phase],[C().amp,T3.amp],[C().clear,T3.clear]],
  .5*(C().phase-T3.phase)*(C().amp-T3.amp))}
 const m=releaseMachine(coast,()=>C().tide===0&&C().sig===2&&coh()>.93,()=>{C().tide=1},C().tide>=1)
 const cP=hand(coast,wheel,()=>C().tide===0,drag('phase',d=>{C().amp=clamp(C().amp-d*.34)}),.19)
 const cA=hand(coast,lever,()=>C().tide===0,drag('amp',d=>{C().clear=clamp(C().clear+d*.28)}),.19)
 const cC=hand(coast,gateBar,()=>C().tide===0,drag('clear',d=>{C().phase=clamp(C().phase-d*.2)}),.18)
 cP.view={camera:[-3.4,2.6,3.6],aim:[-3.1,2.2,0],angle:44}
 cA.view={camera:[3.4,2.2,3.6],aim:[3.1,1.6,0],angle:44}
 earnHand(coast,tideObj,'tide',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  wheel.rotation.z=c.phase*PI*3
  lever.rotation.z=(c.amp-.5)*1.1
  gateBar.position.y=2.95-(c.clear-.5)*.7
  for(const n of nodes){
   const hgt=.5+.5*sin((n.i*.85+n.j*1.7)+c.phase*PI*2)*(0.35+c.amp*.85)
   n.cap.position.y=.45+hgt*.55
   n.g.position.y=.35+n.j*.12+sin(clock*1.3+n.i+n.j)*(1-k)*.03
  }
  sheet.position.y=.26+sin(clock*1.7)*.02;sheet.children.forEach((ch,i)=>ch.position.y=sin(clock*2.2+i*1.3)*.015)
  /* lamp display: showing sequence, or progress, or solved */
  lamps.forEach((L,i)=>{
   let lit=false
   if(c.sig===2)lit=true
   else if(showT>=0&&clock-showT<seq.length*.72){
    const idx=Math.floor((clock-showT)/.72)
    lit=seq[idx]===i&&(clock-showT)%0.72<.46
   }else if(c.sig===1)lit=false /* no giveaway: memory only */
   L.bulb.material=lit?lampMats[i]:dimG
  })
  coastGauge(k);pips.forEach((pp,i)=>pp.material=c.sig===2||i<c.sigStep?seaG:dimG)
  lidL.position.x=-.62-m.rel*.9;lidR.position.x=.62+m.rel*.9
  tideObj.visible=c.tide<2;tideObj.rotation.y=m.rel*1.4
 })
}

/* ================= 1947 — fracture workshop + cast-ring mini-game =================
   Era worldview: post-war bench engineering, brittle materials.
   Three rods must be bent into a cast interlock; overstress breaks
   the chain and the episode retries. Then drifting cast rings must
   be locked by timing — the mini-game inside the puzzle. */
const bench=station(11,0,56,8.5,5.2,-PI/2)
bench.camera=[0,2.7,8.6];bench.aim=[0,1.4,0];bench.angle=52
{
 const p=bench.p
 panel(p,ironP,0,1.6,-.6,7.4,3.3,.5,.2)
 label(p,0,3.6,-.28,1.9,.3,'1947')
 for(let i=0;i<7;i++)box(p,darkP,-3.3+i*1.1,1.6,-.32,.16,3.3,.1) /* back-wall ribs */
 box(p,steel,0,3.18,-.3,7.4,.12,.12);box(p,steel,0,.08,-.3,7.4,.16,.14)
 box(p,slateP,0,.45,.5,7.0,.9,1.6) /* bench top */
 for(let i=0;i<4;i++){S3(panel(p,darkP,-2.6+i*1.73,.48,1.32,1.5,.62,.08,.06))
  S3(bar(p,brassP,[-2.85+i*1.73,.48,1.4],[-2.35+i*1.73,.48,1.4],.03))}
 S3(pipe(p,copperP,[[-2.2,1.15,.3],[-1.2,2.0,-.1],[-.3,2.75,.2]],.04))
 S3(pipe(p,copperP,[[2.2,1.15,.3],[1.2,2.0,-.1],[.3,2.75,.2]],.04))
 S3(pipe(p,brassP,[[0,3.3,.15],[0,3.15,.2]],.04))
 for(const bx of[-2.45,0,2.45]){S3(panel(p,slateP,bx,1.9,-.34,2.2,2.2,.14,.1))
  S3(box(p,ironP,bx-1.1,1.9,-.26,.09,2.2,.07));S3(box(p,ironP,bx+1.1,1.9,-.26,.09,2.2,.07))}
 const rods=[]
 const rodKeys=['bendA','bendB','bendC']
 for(let i=0;i<3;i++){
  const g=group(p,-2.2+i*2.2,.9,.55)
  panel(g,ironP,0,.25,-.3,1.5,.5,.4,.1) /* vice */
  bar(g,steel,[-.85,.25,-.3],[.85,.25,-.3],.045)
  mesh(g,new T.IcosahedronGeometry(.09,1),brassP,-.92,.25,-.3);mesh(g,new T.IcosahedronGeometry(.09,1),brassP,.92,.25,-.3)
  mesh(g,new T.TorusGeometry(.17,.035,8,20),steel,0,.62,0).rotation.x=PI/2 /* rod guide ring */
  const rod=group(g,0,.55,0)
  for(let seg=0;seg<6;seg++){
   const sgm=box(rod,seg%2?copperP:brassP,0,seg*.26,0,.13,.3,.13)
   sgm.position.x=sin(seg*.5)*.05
  }
  const tip=mesh(rod,new T.IcosahedronGeometry(.15,1),i===1?amber:cold,0,1.72,0)
  rods.push({g,rod,tip,i})
 }
 /* stress gauge */
 const gauge=group(p,0,2.9,.3)
 mesh(gauge,new T.TorusGeometry(.42,.06,8,36),brassP)
 const needle=bar(gauge,amberG,[0,0,.06],[0,.36,.06],.035)
 for(let i=0;i<9;i++){const a=-2.2+i*.55;box(gauge,i>6?amberG:edge,sin(a)*.36,cos(a)*.36,.04,.04,.1,.03).rotation.z=-a}
 /* cast rings mini-game: three rings drift, tap to lock aligned */
 const rings=[]
 for(let i=0;i<3;i++){
  const g=group(p,-1.6+i*1.6,1.46,1.15)
  const ringM=mesh(g,new T.TorusGeometry(.42,.07,8,36),i%2?steel:bronze)
  const notch=box(ringM,amberG,0,.42,0,.12,.16,.1)
  const post=bar(g,ironP,[0,-.56,-.1],[0,-.3,-.1],.05)
  box(g,amberG,0,.56,-.02,.07,.16,.06).castShadow=false /* fixed marker the notch must meet */
  bar(g,steel,[0,.42,-.12],[0,.56,-.12],.03)
  rings.push({g,ringM,i,locked:false})
  const rh=hand(bench,g,()=>C().cast===0&&C().rings<3&&coh()>.9,(h)=>{
   if(h.used)return;h.used=true
   const ang=((clock*(0.68+i*.29)+i*2.1)%(PI*2))
   const err=Math.min(ang,PI*2-ang)
   if(err<.3){C().rings++;rings[i].locked=true;phys('ring',.11,[11,56])}
   else{C().rings=0;rings.forEach(r=>r.locked=false);phys('reject',.11)}
   save()
  },.17);rh.view={camera:[0,1.9,3.8],aim:[0,1.4,0],angle:44}
 }
 /* workshop scale: shelving, hanging lamps, tool silhouettes, dust shaft */
 for(const sx of[-4.3,4.3]){
  panel(p,slateP,sx,1.9,-.45,.9,3.6,.5,.12)
  for(let sh=0;sh<4;sh++){box(p,brassP,sx,.7+sh*.85,-.12,.78,.06,.3)
   for(let tl=0;tl<3;tl++)box(p,tl%2?copperP:ironP,sx-.24+tl*.24,1.0+sh*.85,-.12,.12,.5,.12)}
 }
 for(const lx of[-2.4,0,2.4]){
  bar(p,ironP,[lx,5.4,-.2],[lx,4.35,-.2],.025)
  mesh(p,new T.ConeGeometry(.34,.3,18,1,true),ironP,lx,4.3,-.2)
  mesh(p,new T.IcosahedronGeometry(.11,1),amber,lx,4.16,-.2)
 }
 const benchGauge=gaugeArc(p,0,2.05,.42,amberG)
 const castObj=group(p,0,3.15,.2)
 mesh(castObj,new T.TorusGeometry(.4,.09,10,40),bronze)
 mesh(castObj,new T.TorusGeometry(.4,.09,10,40),steel).rotation.y=PI/2
 mesh(castObj,new T.IcosahedronGeometry(.14,1),amber,0,0,.05)
 const lidL=panel(p,ironP,-.62,3.15,.38,1.05,.85,.12,.08),lidR=panel(p,ironP,.62,3.15,.38,1.05,.85,.12,.08)
 const coh=()=>{const T3=benchT();return coherenceOf([[C().bendA,T3.a],[C().bendB,T3.b],[C().bendC,T3.c]],
  .55*(C().bendA-T3.a)*(C().bendC-T3.c))}
 let breakT=-9,stressT=0
 const m=releaseMachine(bench,()=>C().cast===0&&coh()>.93&&C().rings>=3,()=>{C().cast=1},C().cast>=1)
 const stressCheck=d=>{
  const now=clock,dt=max(.008,now-stressT);stressT=now
  C().stress=clamp(C().stress+max(0,abs(d)/dt-.55)*dt*1.9)
  if(C().stress>=1&&C().cast===0){ /* chain breaks: episode retry */
   C().stress=0;C().broke++;C().bendA=.25;C().bendB=.7;C().bendC=.4;C().rings=0
   rings.forEach(r=>r.locked=false);breakT=clock;phys('break',.16,[11,56]);save()
  }
 }
 const c1=hand(bench,rods[0].tip,()=>C().cast===0,drag('bendA',d=>{C().bendB=clamp(C().bendB-d*.36)},stressCheck),.19)
 const c2=hand(bench,rods[1].tip,()=>C().cast===0,drag('bendB',d=>{C().bendC=clamp(C().bendC+d*.3)},stressCheck),.19)
 const c3=hand(bench,rods[2].tip,()=>C().cast===0,drag('bendC',d=>{C().bendA=clamp(C().bendA-d*.22)},stressCheck),.19)
 c1.view={camera:[-3,2.4,3.8],aim:[-2.2,1.7,0],angle:44}
 c3.view={camera:[3,2.4,3.8],aim:[2.2,1.7,0],angle:44}
 earnHand(bench,castObj,'cast',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  c.stress=clamp(c.stress-dt*.045)
  rods.forEach((r,i)=>{
   const v=c[rodKeys[i]]
   const snap=clamp(1-(clock-breakT)/.8)
   r.rod.rotation.z=(v-.5)*1.15+snap*sin(clock*40+i)*.12
   r.rod.children.forEach((sgm,seg)=>{sgm.rotation.z=(v-.5)*seg*.16})
  })
  needle.rotation.z=-2.2+c.stress*4.4
  rings.forEach((r,i)=>{
   if(r.locked||c.rings>i)r.ringM.rotation.z=0
   else r.ringM.rotation.z=clock*(0.68+i*.29)+i*2.1
   r.g.position.y=1.46+sin(clock*2+i)*(coh()>.9?.03:.008)
  })
  benchGauge(k)
  if(c.stress>.72&&c.cast===0&&clock-(bench._creak||0)>1.4){bench._creak=clock;phys('creak',.06,[11,56])}
  lidL.position.x=-.62-m.rel*.9;lidR.position.x=.62+m.rel*.9
  castObj.visible=c.cast<2;castObj.rotation.y=m.rel*1.6
 })
}

/* ================= 2280 — observation archive + tracking mini-game =================
   Future: sliding panels, touch surfaces, no exposed gears.
   Parts from the past seat here. The tracking mini-game inside:
   an orb moves behind sliding panels; observe, then choose. */
const archSt=station(0,0,68.5,10,5.8,PI)
archSt.camera=[0,3,9.6];archSt.aim=[0,1.5,0];archSt.angle=54
{
 const p=archSt.p
 panel(p,darkP,0,1.95,-.7,9.2,4.0,.55,.24)
 for(let i=0;i<9;i++)box(p,ironP,-4.4+i*1.1,1.95,-.4,.15,4.0,.1)
 box(p,steel,0,3.85,-.38,9.2,.12,.12)
 label(p,0,4.3,-.38,1.9,.3,'2280')
 const sockets={}
 for(const[key,x]of[['tide',-3.8],['cast',3.8]]){
  const g=group(p,x,1.0,.2)
  panel(g,darkP,0,0,-.18,1.05,1.5,.34,.12)
  mesh(g,new T.TorusGeometry(.34,.07,8,28),key==='tide'?brassP:bronze,0,.25,.12)
  box(g,key==='tide'?tealG:amberG,0,-.45,.05,.5,.06,.05)
  sockets[key]=g
  const sh=hand(archSt,g,()=>C()[key]===2,(h)=>{
   if(h.used)return;h.used=true
   if(C().sel===key){C()[key]=3;C().sel='';phys('clunk',.12,[0,68.5])}
   else phys('reject',.1,[0,47.6])
   save()
  },.18);sh.view={camera:[x*.8,1.6,3.6],aim:[x,1.0,0],angle:44}
 }
 for(const ry of[1.58,3.42]){S3(bar(p,steel,[-2.9,ry,.5],[2.9,ry,.5],.04))
  S3(box(p,seaG,0,ry+(ry<2?-.12:.12),.42,5.8,.04,.04))}
 S3(pipe(p,copperP,[[-3.8,1.0,.05],[-2.4,.7,-.1],[-.6,1.05,.3]],.04))
 S3(pipe(p,copperP,[[3.8,1.0,.05],[2.4,.7,-.1],[.6,1.05,.3]],.04))
 S3(pipe(p,brassP,[[0,1.7,.3],[0,2.6,-.12],[0,3.45,.12]],.035))
 for(const bx of[-2.9,0,2.9]){S3(panel(p,slateP,bx,2.0,-.42,2.6,3.4,.12,.12))
  S3(box(p,ironP,bx-1.3,2.0,-.34,.09,3.4,.07));S3(box(p,ironP,bx+1.3,2.0,-.34,.09,3.4,.07))}
 /* sliding observation panels + tracked orb */
 const panels3=[],orb=mesh(p,new T.IcosahedronGeometry(.22,1),amber,0,2.5,.28)
 let trackPhase=0,trackTarget=1,shuffling=0
 for(let i=0;i<3;i++){
  const g=group(p,-1.7+i*1.7,2.5,.55)
  const slab=panel(g,paleP,0,0,0,1.45,1.7,.14,.1)
  box(g,darkP,-.68,0,.09,.08,1.7,.06);box(g,darkP,.68,0,.09,.08,1.7,.06)
  box(g,darkP,0,.8,.09,1.45,.08,.06);box(g,darkP,0,-.8,.09,1.45,.08,.06)
  box(g,i===1?tealG:seaG,0,-.65,.1,.7,.06,.05)
  for(const ry of[-.92,.92])mesh(g,new T.CylinderGeometry(.07,.07,.1,10),steel,0,ry,-.02).rotation.x=PI/2
  panels3.push({g,slab,i})
  const ph=hand(archSt,g,()=>C().arch===0&&C().tide===3&&C().cast===3&&C().track<2,(h)=>{
   if(h.used)return;h.used=true
   if(C().track===0){C().track=1;C().trackTry++;shuffling=clock;phys('shutter',.1,[-11,56])}
   else if(clock-shuffling<5.0){phys('reject',.07)}
   else{
    if(i===trackTarget){C().track=2;phys('ring',.1,[-11,56])}
    else{C().track=1;C().trackTry++;shuffling=clock;phys('reject',.11)}
   }
   save()
  },.17);ph.view={camera:[0,2.9,4.0],aim:[0,2.5,0],angle:44}
 }
 const ratePad=panel(p,paleP,-1.7,.45,.55,1.7,.85,.2,.1);ratePad.rotation.x=-.5
 box(p,tealG,-1.7,.71,.68,1.25,.06,.05).rotation.x=-.5
 const obsPad=panel(p,paleP,1.7,.45,.55,1.7,.85,.2,.1);obsPad.rotation.x=-.5
 box(p,amberG,1.7,.71,.68,1.25,.06,.05).rotation.x=-.5
 /* archive scale: sliding stack rows flanking, floor light seams */
 for(const sx of[-5.6,5.6])for(let r=0;r<3;r++){
  panel(p,r%2?paleP:darkP,sx,2.1,-.5-r*.55,1.5,4.2,.4,.14)
  for(let sh=0;sh<5;sh++)box(p,sh%2?tealG:seaG,sx,.65+sh*.78,-.24-r*.55,1.15,.05,.05).castShadow=false
 }
 for(let i=0;i<6;i++)box(p,i%2?tealG:seaG,-3.75+i*1.5,.015,1.5,1.1,.03,.09).castShadow=false
 const archGauge=gaugeArc(p,0,1.15,.42,seaG)
 const archObj=group(p,0,3.7,.2)
 bar(archObj,steel,[0,-.55,0],[0,.55,0],.06)
 for(let i=0;i<3;i++){const t=mesh(archObj,new T.TorusGeometry(.3-i*.06,.05,8,32),i%2?tealG:bronze,0,-.3+i*.3,0);t.rotation.x=PI/2}
 mesh(archObj,new T.IcosahedronGeometry(.13,1),cold,0,.62,.05)
 const lidL=panel(p,darkP,-.62,3.7,.38,1.05,.95,.12,.08),lidR=panel(p,darkP,.62,3.7,.38,1.05,.95,.12,.08)
 const seated=()=>C().tide===3&&C().cast===3
 const coh=()=>{const T3=archT();return coherenceOf([[C().rate,T3.rate],[C().obs,T3.obs]],
  .55*(C().rate-T3.rate)*(C().obs-T3.obs))}
 const m=releaseMachine(archSt,()=>C().arch===0&&seated()&&C().track===2&&coh()>.93,()=>{C().arch=1},C().arch>=1)
 const cR=hand(archSt,ratePad,()=>C().arch===0,drag('rate',d=>{C().obs=clamp(C().obs-d*.3)}),.19)
 const cO=hand(archSt,obsPad,()=>C().arch===0,drag('obs',d=>{C().rate=clamp(C().rate+d*.22)}),.19)
 cR.view={camera:[-2.8,1.8,3.8],aim:[-1.7,.8,0],angle:44}
 cO.view={camera:[2.8,1.8,3.8],aim:[1.7,.8,0],angle:44}
 earnHand(archSt,archObj,'arch',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  /* orb path: visible before shuffle, hidden during, target fixed by phase */
  if(c.track===1&&clock-shuffling<5.0){
   trackPhase=(clock-shuffling)/5.0
   let sd3=7919+C().trackTry*104729;const rr3=()=>((sd3=Math.imul(sd3,1664525)+1013904223>>>0)/4294967296)
   const stops=[1];for(let q=0;q<4;q++){let nx=Math.floor(rr3()*3);if(nx===stops[q])nx=(nx+1+Math.floor(rr3()*2))%3;stops.push(nx)}
   trackTarget=stops[stops.length-1]
   const seg=min(3,Math.floor(trackPhase*4)),fr=trackPhase*4-seg
   orb.visible=trackPhase<.66 /* watch it move, then it hides: track, don't guess */
   orb.position.x=-1.7+(stops[seg]+(stops[seg+1]-stops[seg])*smooth(fr))*1.7
  }else{
   orb.visible=c.track!==1||c.arch>=1
   orb.position.x=-1.7+(c.track===2?trackTarget:1)*1.7
  }
  orb.position.y=2.5+sin(clock*2.4)*.07
  orb.scale.setScalar(.85+k*.4)
  panels3.forEach((pn,i)=>{
   const slide=c.track===1&&clock-shuffling<5.0?sin(trackPhase*PI*6+i*2.1)*.34:0
   pn.g.position.x=-1.7+i*1.7+slide
   pn.slab.position.z=c.track===2&&i===trackTarget?.42:0
  })
  archGauge(k)
  ratePad.position.y=.45-c.rate*.14;obsPad.position.y=.45-c.obs*.14
  lidL.position.x=-.62-m.rel*.9;lidR.position.x=.62+m.rel*.9
  archObj.visible=c.arch<2;archObj.rotation.y=m.rel*1.5
 })
}


/* ================= hidden counterweight nook =================
   Behind the causeway arch, sealed until an era mechanism has been
   understood and released. A pendulum counterweight: set its mass
   position, then latch it as the swing crosses centre. Earned, it
   can be seated at the platform to hold the chain once. */
const weightSt=station(3.6,0,61,5.5,4.6,-PI/2)
weightSt.camera=[0,2.2,6.2];weightSt.aim=[0,1.5,0];weightSt.angle=50
{
 const p=weightSt.p
 panel(p,ironP,0,1.8,-.55,4.6,3.6,.45,.16)
 const door=panel(p,slateP,0,1.7,.32,3.4,3.2,.14,.08)
 box(door,ironP,-1.62,0,.09,.14,3.2,.09);box(door,ironP,1.62,0,.09,.14,3.2,.09);box(door,ironP,0,1.52,.09,3.4,.14,.09);box(door,ironP,0,-1.52,.09,3.4,.14,.09)
 for(let i=0;i<3;i++)box(door,darkP,0,-.8+i*.8,.1,3.0,.15,.06)
 for(let i=0;i<5;i++)box(door,i%2?tealG:amberG,-1.2+i*.6,0,.1,.34,.06,.05)
 const pivot=group(p,0,3.35,0)
 const arm=group(pivot,0,0,0)
 bar(arm,steel,[0,0,0],[0,-2.15,0],.045)
 const bob=mesh(arm,new T.CylinderGeometry(.42,.42,.24,24),bronze,0,-2.15,0);bob.rotation.x=PI/2
 mesh(arm,new T.IcosahedronGeometry(.13,1),amber,0,-1.2,.1)
 for(const k of sides){panel(p,ironP,k*1.85,1.7,-.1,.34,3.4,.34,.1);box(p,k<0?tealG:amberG,k*1.85,3.2,.12,.09,.4,.06)}
 bar(p,bronze,[-1.85,.32,.25],[1.85,.32,.25],.04)
 const weightGauge=gaugeArc(p,0,.95,.42,amberG)
 const weightObj=group(p,0,.62,.35)
 mesh(weightObj,new T.CylinderGeometry(.3,.36,.42,18),bronze)
 mesh(weightObj,new T.TorusGeometry(.17,.045,8,24),steel,0,.3,0)
 const open3=()=>C().tide>=1||C().cast>=1
 const balCoh=()=>clamp(1-abs(C().bal-.62)*3.2)
 const m=releaseMachine(weightSt,()=>C().weight===0&&open3()&&C().latch>=3&&balCoh()>.9,()=>{C().weight=1},C().weight>=1)
 let balTravel=0
 const cB=hand(weightSt,bob,()=>C().weight===0&&open3(),drag('bal',d=>{balTravel+=abs(d)
  if(balTravel>.09){balTravel=0;C().latch=max(0,C().latch-1)}}),.19)
 cB.view={camera:[0,2.0,4.2],aim:[0,1.6,0],angle:44}
 const latchObj=group(p,1.35,.95,.35)
 panel(latchObj,darkP,0,0,-.15,.7,.9,.3,.1)
 mesh(latchObj,new T.TorusGeometry(.2,.05,8,24),brassP,0,.12,.08)
 const cL=hand(weightSt,latchObj,()=>C().weight===0&&open3(),(h)=>{
  if(h.used)return;h.used=true
  const swing=sin(clock*1.9)
  if(abs(swing)<.2&&balCoh()>.9){C().latch++;phys('detent',.13,[3.6,61]);if(C().latch>=3)phys('ring',.11,[3.6,61])}
  else{C().latch=0;phys('reject',.11,[3.6,61])}
  save()
 },.17)
 cL.view={camera:[1.8,1.5,3.6],aim:[1.35,.95,0],angle:44}
 const eW=earnHand(weightSt,weightObj,'weight',2)
 if(eW)eW.view={camera:[0,1.3,3.8],aim:[0,.62,0],angle:44}
 let creakT=0
 updates.push(dt=>{
  const c=C(),open=open3()
  door.position.x=open?2.9:0
  door.visible=!open||m.rel<1
  const ampSwing=.12+.5*abs(c.bal-.62)
  arm.rotation.z=sin(clock*1.9)*ampSwing
  bob.position.y=-1.55-c.bal*1.05
  weightGauge(balCoh()*(c.latch/3*.5+.5))
  if(open&&c.weight===0&&abs(sin(clock*1.9))<.06&&clock-creakT>3.3){creakT=clock;phys('creak',.045,[3.6,61])}
  weightObj.visible=c.weight===1
  weightObj.rotation.y=m.rel*1.8
 })
}

/* ================= platform lock + glimpse of now =================
   The station as it should be, behind a time veil: bench, board,
   clock at 03:17, no train. Seat the archive part and the ash key,
   then tension the mechanical chain in the order the eras taught.
   Wrong order breaks the chain; retry. Completion rebuilds a
   section of platform — and the glimpse changes, unresolved. */
const platSt=station(0,0,74.5,11,6.2,PI)
platSt.camera=[0,2.9,4.7];platSt.aim=[0,1.7,0];platSt.angle=58
let trainLights,figure,veilMat
{
 const p=platSt.p
 /* platform glimpse behind veil */
 box(p,slateP,0,.3,-2.2,11,.6,3.4).castShadow=false
 for(let i=0;i<9;i++)box(p,i%2?amberG:dimG,-4.8+i*1.2,.62,-.62,.7,.05,.08)
 const canopy=panel(p,darkP,0,4.6,-2.4,11,.3,3.6,.12)
 for(let i=0;i<9;i++)S3(box(p,ironP,-4.8+i*1.2,4.42,-2.4,.14,.14,3.6))
 for(let i=0;i<5;i++)S3(box(p,i%2?amberG:tealG,-3.6+i*1.8,4.4,-.75,.5,.06,.06))
 for(const lx of[-4.6,4.6]){S3(bar(p,ironP,[lx,.6,-1.1],[lx,3.1,-1.1],.05))
  S3(mesh(p,new T.IcosahedronGeometry(.13,1),amber,lx,3.25,-1.1))}
 for(const k of[-4.6,-1.6,1.6,4.6])bar(p,ironP,[k,.6,-3.6],[k,4.5,-3.6],.07)
 const board=panel(p,ironP,0,3.7,-3.55,4.6,1.0,.16,.08)
 label(p,0,3.7,-3.42,4.2,.62,'03:17')
 const benchG=group(p,-2.8,1.0,-2.6)
 box(benchG,brassP,0,.25,0,2.2,.12,.55);box(benchG,brassP,0,.75,-.28,2.2,.5,.1)
 for(const k of sides)box(benchG,ironP,k*.95,-.1,0,.12,.6,.5)
 const clockG=group(p,3.4,3.4,-3.5)
 mesh(clockG,new T.TorusGeometry(.55,.07,8,40),brassP)
 bar(clockG,white,[0,0,.06],[.12,.42,.06],.04)
 bar(clockG,amberG,[0,0,.08],[.34,-.18,.08],.03)
 /* figure at platform edge, far and still — appears only after lock */
 figure=group(p,1.9,.6,-1.5)
 const fMat=plain(0x141a24,.2,.8)
 mesh(figure,new T.CylinderGeometry(.17,.26,1.15,10),fMat,0,.85,0)
 mesh(figure,new T.IcosahedronGeometry(.17,1),fMat,0,1.65,0)
 const scarf=mesh(figure,new T.TorusGeometry(.19,.06,8,20),plain(0x6e2f2a,.25,.75),0,1.42,0);scarf.rotation.x=PI/2.3
 box(figure,fMat,.3,.95,.08,.34,.62,.2) /* bag at her side */
 figure.visible=false
 /* train lights in the cutting, approach on completion, never arrive */
 trainLights=group(p,-7.5,1.5,-4.6)
 for(const k of sides)mesh(trainLights,new T.IcosahedronGeometry(.17,1),white,k*.55,0,0)
 box(trainLights,darkP,0,.5,-.4,2.2,1.7,.8)
 trainLights.visible=false
 /* tracks in the cutting: rails, sleepers, signal, catenary posts */
 for(const rz of[-5.15,-4.35])bar(p,steel,[-6.5,.18,rz],[6.5,.18,rz],.045)
 for(let i=0;i<17;i++)box(p,ironP,-6.4+i*.8,.08,-4.75,.5,.09,1.25).castShadow=false
 const sig=group(p,5.2,.6,-4.0)
 bar(sig,ironP,[0,0,0],[0,2.6,0],.06);panel(sig,darkP,0,2.85,0,.42,.95,.24,.08)
 mesh(sig,new T.IcosahedronGeometry(.11,1),amber,0,3.08,.16)
 mesh(sig,new T.IcosahedronGeometry(.11,1),seaG,0,2.66,.16)
 for(const cx of[-5.5,5.5]){bar(p,ironP,[cx,.2,-5.6],[cx,5.2,-5.6],.06);bar(p,ironP,[cx,5.2,-5.6],[cx*.72,5.2,-4.75],.04)}
 bar(p,steel,[-5.5,5.2,-4.75],[5.5,5.2,-4.75],.018)
 for(let r=0;r<3;r++)for(let i=0;i<6;i++)
  box(p,r===0?amberG:dimG,-1.9+i*.76,3.98-r*.28,-3.44,.55,.09,.03).castShadow=false
 /* veil */
 veilMat=new T.MeshBasicMaterial({color:0x89dfff,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})
 const veil=mesh(p,new T.PlaneGeometry(11,5.4),veilMat,0,2.7,-.9);veil.castShadow=false
 /* lock sockets + decoys */
 const sockDefs=[
  {key:'lockArch',x:-2.9,mat:bronze,glowM:tealG,test:()=>C().sel==='arch',seat:()=>{C().arch=3;C().lockArch=1;C().sel=''}},
  {key:'lockAsh',x:2.9,mat:boneP,glowM:amberG,test:()=>s.ch2.sel==='ash'&&s.ch2.ash===2,seat:()=>{s.ch2.ash=3;s.ch2.sel='';C().lockAsh=1}},
  {key:'decoyL',x:-4.6,mat:ironP,glowM:seaG,decoy:true},
  {key:'decoyR',x:4.6,mat:ironP,glowM:seaG,decoy:true},
 ]
 let rejectT=-9,rejectX=0
 for(const d of sockDefs){
  const g=group(p,d.x,1.25,.15)
  panel(g,darkP,0,0,-.2,.95,1.7,.36,.12)
  mesh(g,new T.TorusGeometry(.33,.07,8,28),d.mat,0,.3,.1)
  box(g,d.glowM,0,-.5,.04,.48,.06,.05)
  d.g=g
  const sh=hand(platSt,g,()=>!C().done&&(d.decoy||!C()[d.key]),(h)=>{
   if(h.used)return;h.used=true
   if(d.decoy){rejectT=clock;rejectX=d.x;phys('reject',.12,[0,74.5])}
   else if(d.test()){d.seat();phys('clunk',.13,[0,74.5])}
   else phys('reject',.09,[0,74.5])
   save()
  },.18);sh.view={camera:[d.x*.75,1.8,3.8],aim:[d.x,1.25,0],angle:44}
 }
 /* counterweight socket above the chain: optional, earned in the nook */
 {
  const g=group(p,0,2.15,.15)
  panel(g,darkP,0,0,-.2,.95,1.1,.36,.12)
  mesh(g,new T.TorusGeometry(.3,.06,8,28),bronze,0,.08,.1)
  box(g,amberG,0,-.38,.04,.48,.06,.05)
  const wh=hand(platSt,g,()=>!C().done&&!C().lockWeight,(h)=>{
   if(h.used)return;h.used=true
   if(C().sel==='weight'&&C().weight===2){C().weight=3;C().lockWeight=1;C().shield=1;C().sel='';phys('clunk',.14,[0,74.5])}
   else phys('reject',.1,[0,74.5])
   save()
  },.18)
  wh.view={camera:[0,2.5,3.9],aim:[0,2.15,0],angle:44}
 }
 /* mechanical chain: three tension levers, order taught by eras.
    Wrong order breaks the chain; the episode retries. */
 const chainOrder=[0,1,2] /* chronological: 1916 teal, 1947 amber, 2280 sea */,levers=[]
 let chainBreakT=-9
 for(let i=0;i<3;i++){
  const g=group(p,-1.5+i*1.5,.95,.7)
  panel(g,ironP,0,-.25,-.2,.8,.9,.34,.1)
  const arm=group(g,0,.1,0)
  bar(arm,steel,[0,0,0],[0,.85,0],.055)
  mesh(arm,new T.IcosahedronGeometry(.15,1),[tealG,amberG,seaG][i],0,.92,0)
  const link=mesh(g,new T.TorusGeometry(.2,.05,8,24),bronze,0,-.62,.12)
  levers.push({g,arm,link,i})
  const lh=hand(platSt,g,()=>!C().done&&C().lockArch&&C().lockAsh,(h)=>{
   if(h.used)return;h.used=true
   if(i===chainOrder[C().chain]){C().chain++;phys('chain',.12,[0,74.5])}
   else if(C().shield){C().shield=0;phys('chain',.14,[0,74.5]);$('caption').textContent='2361\u3000/\u3000THE COUNTERWEIGHT HELD'}
   else{C().chain=0;C().chainBreak++;chainBreakT=clock;phys('break',.16,[0,74.5])}
   save()
  },.17);lh.view={camera:[0,1.6,3.9],aim:[0,.95,0],angle:44}
 }
 bar(p,bronze,[-1.5,.33,.82],[0,.33,.82],.04);bar(p,bronze,[0,.33,.82],[1.5,.33,.82],.04)
 S3(pipe(p,copperP,[[-2.9,1.25,.0],[-2.1,.7,.5],[-1.5,.4,.75]],.04))
 S3(pipe(p,copperP,[[2.9,1.25,.0],[2.1,.7,.5],[1.5,.4,.75]],.04))
 S3(pipe(p,brassP,[[0,2.15,.0],[0,1.5,.45],[0,.45,.75]],.04))
 S3(pipe(p,brassP,[[0,.45,.75],[0,1.6,.4],[0,2.35,.2]],.035))
 const carryObj=group(p,0,2.6,.3)
 mesh(carryObj,new T.OctahedronGeometry(.3),boneP)
 bar(carryObj,brassP,[0,-.6,0],[0,.3,0],.06)
 for(const k of sides)bar(carryObj,brassP,[k*.2,-.68,0],[k*.2,-.4,0],.045)
 mesh(carryObj,new T.TorusGeometry(.22,.05,8,28),tealG,0,.48,0)
 const m=releaseMachine(platSt,()=>!C().done&&C().lockArch&&C().lockAsh&&C().chain>=3,()=>{
  C().done=1;C().carry=1
  $('caption').textContent='2361　/　CHAPTER THREE COMPLETE'
  $('saveInfo').textContent='NOW, GLIMPSED　/　CHAPTER FOUR AWAITS'
  note3('Now, glimpsed and not touched. The shape holds. Chapter Four waits.',12)
 },C().done>=1)
 earnHand(platSt,carryObj,'carry',2,()=>{
  $('caption').textContent='2361　/　PLATFORM KEY CARRIED'
 })
 updates.push(dt=>{
  const c=C()
  const rej=clamp(1-(clock-rejectT)/.7)
  for(const d of sockDefs)if(d.decoy)d.g.position.x=d.x+(d.x===rejectX?rej*.22*Math.sign(d.x):0)
  const snap=clamp(1-(clock-chainBreakT)/.8)
  levers.forEach((L,i)=>{
   const pulled=chainOrder.indexOf(i)<c.chain
   L.arm.rotation.z=(pulled?.85:-.15)+snap*sin(clock*38+i*2)*.14
   L.link.rotation.x=pulled?PI/2:0
  })
  veilMat.opacity=.13-m.rel*.07+sin(clock*1.4)*.015
  figure.visible=m.rel>.45
  trainLights.visible=m.rel>.25
  trainLights.position.x=-7.5+m.rel*3.4 /* approaches, stops short */
  carryObj.visible=c.carry===1
  carryObj.rotation.y=m.rel*2.4
  carryObj.position.y=2.6+m.rel*.3
 })
}
/* merge tagged static decor by material within each root */
for(const root of[way,gateSt.p,coast.p,bench.p,archSt.p,weightSt.p,platSt.p,scene]){
 const byMat=new Map(),inv=new T.Matrix4().copy(root.matrixWorld).invert()
 root.updateMatrixWorld(true)
 root.traverse(o=>{if(o.isMesh&&o.userData.st3&&o.parent===root||o.isMesh&&o.userData.st3&&root===scene&&o.parent===scene){
  if(!byMat.has(o.material.uuid))byMat.set(o.material.uuid,{mat:o.material,list:[]})
  byMat.get(o.material.uuid).list.push(o)}})
 for(const{mat,list}of byMat.values()){
  if(list.length<3)continue
  let total=0;const parts=list.map(o=>{
   let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   if(!g.attributes.normal)g.computeVertexNormals()
   if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
   total+=g.attributes.position.count;return g})
  const pos=new Float32Array(total*3),nor=new Float32Array(total*3),uv=new Float32Array(total*2)
  let off=0
  for(const g of parts){pos.set(g.attributes.position.array,off*3);nor.set(g.attributes.normal.array,off*3)
   uv.set(g.attributes.uv.array,off*2);off+=g.attributes.position.count}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.BufferAttribute(nor,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  const merged=new T.Mesh(geo,mat);merged.receiveShadow=!!mat.isMeshStandardMaterial
  root.add(merged);for(const o of list)o.parent.remove(o)
 }
}
/* perf: small decor never casts; panels/machinery keep their shadows */
for(const st of[gateSt,coast,bench,archSt,weightSt,platSt])st.p.traverse(o=>{
 if(o.isMesh&&o.geometry&&o.geometry.parameters&&
   Math.max(o.geometry.parameters.width||0,o.geometry.parameters.height||0,o.geometry.parameters.depth||0)<.45)
  o.castShadow=false})
way.traverse(o=>{if(o.isMesh)o.castShadow=false})
/* expose for end-to-end tests (state only, no solutions) */
window.ch3Stations={gateSt,coast,bench,archSt,weightSt,platSt}
}
