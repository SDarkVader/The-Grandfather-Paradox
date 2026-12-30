'use strict'
/* Chapter III entirety (2026-12-26): the causeway beyond the terrace.
   A passage back to the station. 1916 coast wave-field /
   1947 fracture workshop / 2280 observation archive / platform lock.
   Mini-games nested inside puzzles, mechanically connected to their
   host: lamp-signal repeat, cast-ring timing lock, observation track.
   Earned parts only; breakable chains with retry, no softlock.
   No solutions documented. Existing mechanisms untouched. */
{
const def3={gate:0,phase:.2,amp:.75,clear:.45,sig:0,sigStep:0,tide:0,
 bendA:.25,bendB:.7,bendC:.4,stress:0,broke:0,rings:0,cast:0,
 rate:.3,obs:.65,track:0,arch:0,lockArch:0,lockAsh:0,chain:0,chainBreak:0,
 done:0,carry:0,sel:'',weight:0,bal:.3,latch:0,lockWeight:0,shield:0,trackTry:0,
 sigTry:0,sigRef:0,ringRef0:0,ringRef1:0,ringRef2:0,trackRef:0,relOrder:'',scratch:0,
 spare:0,spareFit:0,niche:0}
if(!s.ch3||typeof s.ch3!=='object')s.ch3={...def3}
else s.ch3={...def3,...s.ch3}
const C=()=>s.ch3
// The three bearing loads travel with this crossing. Old and direct-entry
// worlds have no measured load, so their gears keep the original ratios.
const load=typeof causewayLoad==='undefined'?{}:causewayLoad
const scored=!!load.active,wet=scored&&load.wet,hot=scored&&load.hot,late=scored&&load.late
const bearing=(v,low,span,scar)=>scored?.68*clamp((v-low)/span)+(scar?.32:0):0
const surge=bearing(load.shock,.62,.30,wet),heat=bearing(load.heat,.79,.19,hot),lag=bearing(load.drift,.92,.07,late)
const drive=window.causewayDrive=Object.freeze({
 coast:.18+.23*surge,bench:.16+.20*heat,arch:.18+.21*lag,
 ring:Object.freeze([0,1,2].map(i=>(.68+i*.29)*(1+(i===1?.28:-.23)*heat)*(hot&&i===1?-1:1)))
})
// Keep the earned geometry for the station sockets, without the pickup controls.
const mounts={}
const mounted=(g,key,part,y,z,scale,engaged)=>{
 const seat=group(g,0,y,0)
 seat.name='mounted-'+key
 // The standoff reaches the backplate and holds the part clear of the casting.
 bar(seat,steel,[0,0,-.025],[0,0,z],.095)
 seat.add(part);part.position.set(0,0,z);part.scale.setScalar(scale)
 const sync=()=>{seat.visible=!!engaged(C())}
 sync();updates.push(sync)
}
if(C().sel)s.ch2.sel='' // reconcile saves that highlighted two items
function select3(key){C().sel=key;s.ch2.sel='';s.ron.heldSel=''}
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
/* procedural surface language: riveted plate (1916 harbour), brushed
   and scratched metal (1947 bench), smooth seamed panels (2280
   archive), wet deck plate. Maps are near-neutral; colour and value
   separation come from the material colours themselves. */
let texSeed=424243
const trnd=()=>((texSeed=Math.imul(texSeed,1664525)+1013904223>>>0)/4294967296)
const texPlate=tile(256,256,(c,w,h)=>{
 c.fillStyle='#b4b8ba';c.fillRect(0,0,w,h)
 for(let i=0;i<9000;i++){c.fillStyle=trnd()<.5?'#00000022':'#ffffff26'
  c.fillRect(trnd()*w,trnd()*h,1+trnd()*14,1+trnd()*2)}
 for(let i=0;i<26;i++){const x=trnd()*w;c.fillStyle='#2c2c2c30';c.fillRect(x,trnd()*h*.5,2+trnd()*3,40+trnd()*120)} /* salt/rust streaks */
 c.fillStyle='#3a3f42';c.fillRect(0,0,w,3);c.fillRect(0,h/2,w,3);c.fillRect(0,0,3,h);c.fillRect(w/2,0,3,h)
 c.fillStyle='#e8ecec'
 for(const[x,y]of[[10,10],[w/2-10,10],[w-10,10],[10,h/2-10],[w-10,h/2-10],[10,h-10],[w/2-10,h-10],[w-10,h-10]]){
  c.beginPath();c.arc(x,y,4,0,7);c.fill();c.fillStyle='#565c5e';c.beginPath();c.arc(x+1,y+1,2.4,0,7);c.fill();c.fillStyle='#e8ecec'}
})
const texBrush=tile(256,256,(c,w,h)=>{
 c.fillStyle='#bcb4aa';c.fillRect(0,0,w,h)
 for(let i=0;i<520;i++){c.fillStyle=trnd()<.55?'#0000002a':'#ffffff30'
  c.fillRect(trnd()*w,trnd()*h,20+trnd()*120,1)}
 for(let i=0;i<40;i++){c.fillStyle='#1c140c33';c.beginPath()
  c.ellipse(trnd()*w,trnd()*h,6+trnd()*26,3+trnd()*9,trnd()*3,0,7);c.fill()} /* oil blooms */
})
const texSmooth=tile(256,256,(c,w,h)=>{
 c.fillStyle='#c9ced2';c.fillRect(0,0,w,h)
 for(let i=0;i<5000;i++){c.fillStyle=trnd()<.5?'#00000012':'#ffffff1c';c.fillRect(trnd()*w,trnd()*h,2,2)}
 c.fillStyle='#7d858c';c.fillRect(0,0,w,2);c.fillRect(0,0,2,h)
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff14');g.addColorStop(1,'#0000001c')
 c.fillStyle=g;c.fillRect(0,0,w,h)
})
const texWet=tile(256,256,(c,w,h)=>{
 c.fillStyle='#9aa2a8';c.fillRect(0,0,w,h)
 for(let i=0;i<7000;i++){c.fillStyle=trnd()<.5?'#00000026':'#ffffff20';c.fillRect(trnd()*w,trnd()*h,1+trnd()*10,1+trnd()*2)}
 for(let i=0;i<22;i++){c.fillStyle='#10161c38';c.beginPath()
  c.ellipse(trnd()*w,trnd()*h,14+trnd()*44,6+trnd()*16,trnd()*3,0,7);c.fill()} /* standing water */
 c.fillStyle='#2e3438';for(let y=0;y<=h;y+=64)c.fillRect(0,y,w,3)
})
for(const t of[texPlate,texBrush,texSmooth,texWet]){t.wrapS=t.wrapT=T.RepeatWrapping}
const plain=(c,m=.55,r=.5,tex=texPlate)=>new T.MeshStandardMaterial(
 {color:c,metalness:m,roughness:r,map:tex,roughnessMap:tex,bumpMap:tex,bumpScale:.012})
const darkP=plain(0x27313e,.6,.48),paleP=plain(0x77828e,.5,.42,texSmooth),brassP=plain(0xb07c3c,.82,.34,texBrush),
 copperP=plain(0xb45c30,.85,.32,texBrush),ironP=plain(0x3a352e,.7,.52),boneP=plain(0xe6dfcc,.15,.58,texSmooth),
 slateP=plain(0x42505e,.35,.68),wetP=plain(0x22303e,.45,.3,texWet)
/* era walls: harbour teal-slate, workshop warm umber, archive pale */
const harbourP=plain(0x3e5250,.45,.6),harbourDark=plain(0x2a3a3c,.55,.55),
 workshopP=plain(0x5c4a36,.5,.62,texBrush),workshopDark=plain(0x3d3125,.6,.58,texBrush),
 archiveP=plain(0x5f7182,.5,.38,texSmooth),archiveDark=plain(0x2c3947,.55,.45,texSmooth)
const scarfRed=()=>plain(0x7a3530,.25,.75,texBrush)
const rodLight=plain(0xd89a58,.85,.3,texBrush) /* rods read at station distance */
const tealG=glow(0x2fd8c8),amberG=glow(0xd98a3d),seaG=glow(0x3fae8a),dimG=glow(0x24333d),dormantG=glow(0x39424a)
/* direct chapter entry: story prerequisites carried, position at gate */
const direct3=location.pathname.endsWith('chapter3.html')
const spawn3=()=>{s.x=-8.6;s.z=45.2;s.yaw=-2.0;s.pitch=-.02}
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
updates.push(()=>{
 if(!s.ch2.done||s.ch2.ash!==2||s.ch3.gate||s.ch3.introSeen||$('ch3Intro'))return
 if(typeof focusStation==='function')focusStation(null)
 showCauseway()
 if(C().glide!=null)startGlide()
})
function showCauseway(){
 const intro=document.createElement('div');intro.id='ch3Intro'
 intro.style.cssText='position:absolute;inset:0;z-index:40;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px;background:linear-gradient(180deg,#030c13,#07141f 55%,#030c13);color:#faedd5'
 intro.innerHTML='<small style="letter-spacing:.34em;color:#9ec5fb;font:12px space">2361&nbsp;&nbsp;/&nbsp;&nbsp;THE CAUSEWAY</small>'
  +'<h1 style="font:500 clamp(26px,6vw,54px) space;letter-spacing:.12em;margin:0">THE GRANDFATHER PARADOX</h1>'
  +'<div style="letter-spacing:.3em;color:#8ed0c2;font:13px space">CHAPTER THREE</div>'
  +'<p style="font:italic clamp(15px,3.6vmin,20px)/1.45 Georgia;max-width:620px;margin:4px 0;color:#f4e4ca">I watched the train cross safely. How can this place still remember the crash? Then, through the metal in my hand, I heard my daughter calling from the platform. She was asking where I’d gone.</p>'
  +'<small style="letter-spacing:.18em;color:#8ed0c2;font:11px space">WALK WITH THE PAD &nbsp;·&nbsp; TAP MACHINERY TO WORK IT &nbsp;·&nbsp; THE EYE FINDS WORK</small>'
  +'<div style="display:flex;gap:12px"><button id="ch3Begin" style="position:static;min-height:48px;padding:0 26px;font:14px space;letter-spacing:.09em">BEGIN</button>'
  +'<button id="ch3Skip" style="position:static;min-height:48px;padding:0 20px;font:14px space;letter-spacing:.09em">SKIP</button></div>'
 $('shView').appendChild(intro)
 if(window.ronLock)window.ronLock.on=true /* world holds still behind the title */
 const begin=intro.querySelector('#ch3Begin')
 begin.onclick=()=>{C().glide=0;startGlide();save()}
 intro.querySelector('#ch3Skip').onclick=finishIntro
 addEventListener('keydown',holdIntro,true)
 begin.focus({preventScroll:true})
}
function holdIntro(e){
 if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation()}
}
function finishIntro(){
 removeEventListener('keydown',holdIntro,true)
 const c=C()
 c.introSeen=1;c.entered=1;delete c.glide
 $('ch3Intro')?.remove()
 if(window.ronLock)window.ronLock.on=false
 spawn3()
 if(typeof focusStation==='function')focusStation(null)
 if(typeof wake==='function')wake()
 phys('bell',.09)
 save();note3('Across the water I heard the station bell. Three minutes early, just as I remembered it.')
}
function startGlide(){
 const intro=$('ch3Intro')
 intro.style.cssText='position:absolute;inset:0;z-index:40;touch-action:none'
 intro.innerHTML='<button id="ch3Skip" style="position:absolute;right:var(--r);bottom:var(--b);min-height:48px;padding:0 20px;font:14px space;letter-spacing:.09em">SKIP</button>'
 intro.querySelector('button').onclick=finishIntro
 if(typeof wake==='function')wake()
 placeGlide()
}
function placeGlide(){
 const k=smooth(C().glide/4.5)
 s.x=-10.6+2*k;s.z=43.9+1.3*k;s.yaw=-2.2+.2*k;s.pitch=.04-.06*k
}
updates.push(dt=>{
 if(C().glide==null||!$('ch3Intro'))return
 C().glide+=dt
 if(C().glide>=4.5)finishIntro()
 else placeGlide()
})

/* state notes: story and place, never instructions or solutions */
let noteT=0,noteValid=null
function note3(txt,secs=7,valid=null){
 const n=$('shNote');if(!n)return
 n.textContent=txt;noteT=clock+secs;noteValid=valid
}
updates.push(()=>{
 if(noteT&&(clock>noteT||(noteValid&&!noteValid()))){
  $('shNote').textContent='';noteT=0;noteValid=null
 }
})
/* tagged static decor, merged at the end for draw calls */
const S3=o=>{o.userData.st3=1;o.castShadow=false;return o}
const S3all=o=>{o.traverse(x=>{if(x.isMesh)S3(x)});return o}

/* ---------- causeway: terrace south rail opens to a long wet deck ---------- */
const way=group(scene)
for(let j=0;j<16;j++){
 S3(box(way,j%3?wetP:slateP,0,-.18,48.5+j*1.9,5.6,.36,1.82))
 S3(box(way,tealG,-2.62,.02,48.5+j*1.9,.06,.05,1.5));S3(box(way,amberG,2.62,.02,48.5+j*1.9,.06,.05,1.5))
}
for(const k of sides)for(let j=0;j<9;j++){ /* side decks to era bays */
 S3(box(way,j%2?slateP:wetP,k*(3.4+j*1.35),-.18,56,1.28,.36,7.6))
 S3(box(way,j%2?wetP:slateP,k*(3.4+j*1.35),-.18,66,1.28,.36,7.6))
}
for(const k of sides){
 // Leave the cross decks and both service alcoves clear.
 for(const [start,end] of [[48,52.25],[59.7,59.85],[62.4,63.5],[73,75]]){
  for(const z of [start,end]){
   S3(box(way,carbon,k*2.85,.45,z,.09,.9,.09))
   S3(box(way,k<0?tealG:amberG,k*2.85,.95,z,.13,.07,.13))
  }
  S3(bar(way,steel,[k*2.85,.92,start],[k*2.85,.92,end],.035))
 }
 S3(box(way,ironP,k*2.72,-.55,61,.22,.42,28)) /* edge beam under the deck lip */
}
/* piers: the causeway stands on something. Tapered legs, cross
   braces and footings dropping into the dark, side decks strutted
   back to the same piers. */
for(let j=0;j<6;j++){
 const z=49.5+j*5.2
 for(const k of sides){
  const leg=S3(mesh(way,new T.CylinderGeometry(.34,.55,7.4,6),ironP,k*2.45,-4.0,z))
  S3(box(way,ironP,k*2.45,-.62,z,.95,.5,.95)) /* pier cap */
  S3(bar(way,ironP,[k*2.45,-1.2,z],[k*.4,-3.4,z],.07))
  if(j<5)S3(bar(way,ironP,[k*2.45,-1.4,z],[k*2.45,-4.6,z+5.2],.06))
 }
 S3(bar(way,ironP,[-2.45,-2.6,z],[2.45,-2.6,z],.08))
}
for(const k of sides)for(const z of[56,66]){ /* side-deck struts to era walls */
 for(let j=0;j<4;j++)S3(bar(way,ironP,[k*(5+j*2.6),-.4,z-3.4],[k*(5+j*2.6),-3.2,z-1.2],.06))
 S3(box(way,ironP,k*8.6,-.55,z,11.5,.42,.22))
}
for(const k of sides)S3(box(way,ironP,k*2.78,-.02,61,.14,.3,27)) /* kerbs */
S3(box(way,wetP,0,.005,61,.5,.02,27)) /* centre drainage channel */
for(let j=0;j<10;j++)S3(box(way,ironP,0,.02,49+j*2.7,.56,.025,.14)) /* drain grates */
{ /* archive apron: floor under the whole legal archive area */
 const ap=S3(box(way,slateP,0,-.18,68.6,15,.36,8.6));ap.receiveShadow=true
 for(const k of sides)S3(box(way,ironP,k*7.4,-1.5,68.6,.3,2.7,8.6)) /* apron skirt walls */
 S3(box(way,ironP,0,-1.5,64.45,15,2.7,.3))
 for(const px of[-5,0,5])S3(mesh(way,new T.CylinderGeometry(.36,.58,6.8,6),ironP,px,-3.9,71.5))
 for(let i=0;i<7;i++)S3(box(way,i%2?tealG:seaG,-4.5+i*1.5,.015,64.6,1.1,.03,.09))
 for(const k of sides){
  S3(box(way,slateP,k*6.5,-.18,63.9,2,.36,.9))
  S3(bar(way,steel,[k*7.4,.92,64.3],[k*7.4,.92,72.85],.04))
  for(const z of [64.3,68.6,72.85])S3(box(way,ironP,k*7.4,.46,z,.12,.92,.12))
 }
 /* counterweight spur: deck, edge and struts down into the dark */
 const sp=S3(box(way,wetP,3.15,-.18,61,1.7,.36,2.8));sp.receiveShadow=true
 S3(box(way,amberG,3.95,.02,61,.06,.05,2.6))
 for(const dz of[-1.1,1.1])S3(bar(way,ironP,[3.9,-.3,61+dz],[2.7,-2.6,61+dz],.06))
 S3(mesh(way,new T.CylinderGeometry(.3,.5,7,6),ironP,3.8,-3.9,61))
 /* west spur: same construction, unremarkable on purpose */
 const wsp=S3(box(way,wetP,-3.15,-.18,61,1.7,.36,2.8));wsp.receiveShadow=true
 S3(box(way,tealG,-3.95,.02,61,.06,.05,2.6))
 for(const dz of[-1.1,1.1])S3(bar(way,ironP,[-3.9,-.3,61+dz],[-2.7,-2.6,61+dz],.06))
 S3(mesh(way,new T.CylinderGeometry(.3,.5,7,6),ironP,-3.8,-3.9,61))
}
/* era floor inlays west/east */
for(const k of sides)for(const z of[56,66])for(let i=0;i<6;i++)
 S3(box(way,k<0?brassP:copperP,k*(3.6+i*1.25),.015,z,.7,.03,.16))

/* causeway scale: riveted arches, puddle sheen, distant station mass */
// Leave the service alcoves clear. The archive itself spans the next bay.
for(const [j,z] of [51,56.6,63.75,73.4].entries()){
 for(const k of sides){S3(panel(way,ironP,k*3.05,1.9,z,.34,3.8,.34,.1));S3(box(way,j%2?tealG:amberG,k*3.05,3.55,z,.1,.34,.1))
  S3(bar(way,ironP,[k*3.05,.4,z],[k*2.6,1.7,z],.05))} /* arch feet braced to deck */
 for(let q=0;q<7;q++){const ax=-2.7+q*.9,ay=3.8+Math.sin(q/6*PI)*.55
  const seg=S3(box(way,ironP,ax,ay,z,.95,.16,.2));seg.rotation.z=Math.cos(q/6*PI)*.42}
 S3(box(way,j%2?tealG:amberG,0,4.42,z,.5,.07,.07))
}
/* west-lane dressing inside the first frame: lamp over the lane,
   coiled cable, stacked plate, buoy can, crates, hanging chain —
   the left edge is a worked terrace, not a blank wall. The rail
   runs along the terrace drop with a gap at the socket lane. */
{
 const g=group(scene,-7.7,0,47.0)
 S3(bar(g,ironP,[0,0,0],[0,3.2,0],.06));S3(bar(g,ironP,[0,3.2,0],[1.15,3.5,-.2],.045))
 S3(bar(g,ironP,[0,2.2,0],[.8,3.42,-.14],.03)) /* lamp arm brace */
 S3(mesh(g,new T.ConeGeometry(.32,.28,14,1,true),ironP,1.28,3.44,-.22))
 S3(mesh(g,new T.IcosahedronGeometry(.13,1),amber,1.28,3.29,-.22))
 const lamp=new T.PointLight(0xffb066,15,12,1.8);lamp.position.set(-6.4,3.2,46.8);scene.add(lamp)
 for(let i=0;i<5;i++)S3(mesh(g,new T.TorusGeometry(.09,.022,6,14),steel,1.28,3.05-i*.17,-.22)) /* hanging chain */
 S3(mesh(g,new T.TorusGeometry(.16,.035,8,18,PI*1.3),brassP,1.28,2.05,-.22)) /* hook */
 for(let i=0;i<3;i++){const coil=S3(mesh(g,new T.TorusGeometry(.44-i*.07,.07,8,28),carbon,-.6,.1+i*.14,.15));coil.rotation.x=PI/2}
 for(let i=0;i<4;i++){const pl=S3(box(g,i%2?slateP:ironP,-1.0,.09+i*.17,-.5,1.5,.15,1.05));pl.rotation.y=(i-1.5)*.06}
 S3(mesh(g,new T.CylinderGeometry(.3,.38,.85,12),harbourP,1.15,.43,-.35)) /* harbour buoy can */
 S3(box(g,amberG,1.15,.72,-.35,.64,.08,.64))
 for(const[cx,cz,ry]of[[-1.9,-.6,.1],[-1.85,-.55,.34],[2.2,-.75,-.08]]){ /* crates, brass corners */
  const cr=S3(box(g,workshopP,cx,.34,cz,.72,.68,.72));cr.rotation.y=ry
  for(const k of sides)S3(box(g,brassP,cx+k*.34,.68,cz,.07,.07,.74)).rotation.y=ry}
 for(let i=0;i<8;i++){const rx=-11.4+i*1.02;if(rx>-5.2&&rx<-2.6)continue /* socket-lane gap */
  S3(box(scene,ironP,rx,.42,47.08,.08,.84,.08))
  if(i%2===0)S3(box(scene,i%4?tealG:amberG,rx,.88,47.08,.11,.06,.11))}
 S3(bar(scene,steel,[-11.6,.84,47.08],[-5.2,.84,47.08],.032))
 S3(bar(scene,steel,[-2.6,.84,47.08],[-2.6,.84,47.08],.032))
 S3(bar(scene,steel,[-11.6,.45,47.08],[-5.2,.45,47.08],.024))
}
for(let j=0;j<22;j++){
 const px=((j*37)%41-20)/10,pz=48.5+((j*53)%260)/10
 const pd=S3(mesh(way,new T.CircleGeometry(.34+((j*29)%40)/90,20),wetP,px,.012,pz))
 pd.rotation.x=-PI/2;pd.castShadow=false;pd.receiveShadow=true
}
{ /* far platform silhouette: mass, not dressing near puzzles */
 const sil=group(scene,0,0,86)
 S3(panel(sil,darkP,0,3.2,0,17,6.4,1.2,.3))
 S3(panel(sil,slateP,0,7.0,0,13,.8,2.2,.2))
 for(let i=0;i<7;i++)S3(box(sil,i%2?amberG:tealG,-6+i*2,4.4,.7,.5,.7,.08))
 for(const px of[-7,-3.5,0,3.5,7])S3(mesh(sil,new T.CylinderGeometry(.4,.7,7,6),ironP,px,-3.4,0))
}
/* weather: Storm Calm rain over causeway, sea spray west, dust east, ash south */
const dropTex=tile(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,30)
 g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#ffffff88');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,64,64)})
function weather(x,z,w,d,n,color,size,fall,drift,streak){
 const g=new T.BufferGeometry(),seedArr=[]
 let sd=9871+x*131+z*17
 const rr=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296)
 const pos=new Float32Array(n*(streak?6:3))
 for(let i=0;i<n;i++){const px=x+(rr()-.5)*w,py=rr()*7,pz=z+(rr()-.5)*d;seedArr.push(rr())
  if(streak){pos.set([px,py,pz,px-.06,py-.55,pz],i*6)}else pos.set([px,py,pz],i*3)}
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 const obj=streak
  ?new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity:.34,depthWrite:false}))
  :new T.Points(g,new T.PointsMaterial({size,color,map:dropTex,transparent:true,opacity:.42,depthWrite:false}))
 obj.frustumCulled=false;scene.add(obj)
 let wAcc=0
 updates.push(dt=>{
  const farW=Math.hypot(s.x-x,s.z-z)>34;obj.visible=!farW;if(farW)return /* weather only where the player is */
  wAcc+=dt;if(wAcc<.033)return;dt=wAcc;wAcc=0
  const a=g.attributes.position.array,stride=streak?6:3
  for(let i=0;i<n;i++){const o=i*stride
   a[o+1]-=dt*fall*(0.7+seedArr[i]*.6);a[o]+=dt*drift*(seedArr[i]-.3)
   if(streak){a[o+3]=a[o]-.06;a[o+4]=a[o+1]-.55;a[o+5]=a[o+2]}
   if(a[o+1]<0){a[o+1]=7;a[o]=x+(seedArr[i]-.5)*w}}
  g.attributes.position.needsUpdate=true
 })
 return obj
}
weather(0,61,7,30,650,0x9fc4d8,.035,6.5,.6,true) /* rain, as streaks */
weather(-11,56,10,9,260,0xd8ecf2,.09,1.1,1.6)    /* sea spray */
weather(11,56,10,9,180,0xd8b98a,.07,.35,.5)      /* workshop dust */
weather(0,72,16,10,320,0xc8c6c5,.07,.8,.3)       /* ash fall */

/* ---------- Chapter III lighting ----------
   The valley sun's shadow camera sits at the origin; the causeway
   (z 42-86) was outside it, so nothing here cast or received a real
   shadow. In the causeway zone the sun target follows the player
   (snapped, so shadows do not swim) and the shadow frustum tightens;
   leaving the zone restores the valley setup exactly. Era practicals
   give each bay its own colour temperature. */
for(const[x,y,z,c,i,d]of[
 [-11,3.4,59.5,0x9fd8c8,20,13],   /* 1916 harbour, sea-green practical */
 [11,4.0,59.5,0xffb066,22,13],    /* 1947 bench lamps, warm */
 [0,3.6,71.5,0x8fe8d0,15,13],     /* 2280 archive, sea-glass */
 [0,3.2,50.5,0xffc088,13,11],     /* gate */
 [0,3.4,77.5,0xffe0b8,16,13],     /* platform */
 [3.6,2.6,63.5,0xffb066,8,8],     /* counterweight nook */
 [-11,2.2,52.5,0x7fb8d8,9,10],[11,2.2,52.5,0xff9a55,9,10],
 [-4.8,2.5,63.6,0x9fd8c8,7,8]]){ /* west niche practical */
 const pl=new T.PointLight(c,i,d,1.8);pl.position.set(x,y,z);scene.add(pl)
}
let sunHome=true
updates.push(()=>{
 const inCh3=s.z>40
 if(inCh3){
  const tx=Math.round(s.x),tz=Math.round(s.z)
  if(sunHome||sun.target.position.x!==tx||sun.target.position.z!==tz){
   sunHome=false
   sun.target.position.set(tx,0,tz);sun.target.updateMatrixWorld()
   sun.position.set(tx+11,20,tz-9)
   Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-14,near:.5,far:58})
   sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
  }
 }else if(!sunHome){
  sunHome=true
  sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()
  sun.position.set(12,21,-10)
  Object.assign(sun.shadow.camera,{left:-23,right:23,top:21,bottom:-21,near:.5,far:64})
  sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
 }
})
/* unstick: a save inside machinery or clipped into a wall is set
   back to the nearest legal causeway ground, once, on entry */
let unstickChecked=false
updates.push(()=>{
 if(unstickChecked||typeof legal!=='function')return
 unstickChecked=true
 if(s.z>40&&!legal(s.x,s.z)){
  const spots=[[-8.6,45.2],[0,50],[0,56],[0,61],[0,66],[0,71],[-7,56],[7,56]]
  const ok=spots.find(([x,z])=>legal(x,z))
  if(ok){s.x=ok[0];s.z=ok[1];save()}
 }
})

/* ---------- shared machinery (same logic as Chapter II) ---------- */
const releaseThreshold=.93,workingThreshold=.9
const thresholdFor=prize=>prize&&!C()[prize]?releaseThreshold:workingThreshold
/* axis feedback: a bead on a short track beside each control. The
   bead is the value; its brightness is closeness. A notch appears
   on the track only once the station's mini-game has set the
   reference — before that, the hand learns by bead and detent tick. */
function axisBead(p,x,y,z,mat,vertical=true,kind='bead'){
 const g=group(p,x,y,z)
 const segs=[]
 if(kind==='tube'){ /* 1916: float in a glass tide tube */
  const tube=mesh(g,new T.CylinderGeometry(.085,.085,.68,12,1,true),
   new T.MeshStandardMaterial({color:0x9fd8d0,metalness:.1,roughness:.15,transparent:true,opacity:.32,side:T.DoubleSide}))
  if(!vertical)tube.rotation.z=PI/2
  tube.castShadow=false
  for(const k of sides){const cap=mesh(g,new T.CylinderGeometry(.11,.11,.07,12),brassP,
   vertical?0:k*.36,vertical?k*.36:0,0);if(!vertical)cap.rotation.z=PI/2;cap.castShadow=false}
 }else if(kind==='rack'){ /* 1947: caliper jaw on a toothed rack */
  const rack=box(g,ironP,0,0,-.02,vertical?.09:.68,vertical?.68:.09,.05);rack.castShadow=false
  for(let i=0;i<9;i++){const t=box(g,steel,vertical?.07:(-.28+i*.07),vertical?(-.28+i*.07):.07,0,
   vertical?.06:.035,vertical?.035:.06,.04);t.castShadow=false}
 }else if(kind==='seam'){ /* 2280: light seam that fills, no moving part */
  const back=box(g,archiveDark,0,0,-.03,vertical?.16:.68,vertical?.68:.16,.04);back.castShadow=false
  for(let i=0;i<7;i++){const sg=box(g,dimG,vertical?0:(-.27+i*.09),vertical?(-.27+i*.09):0,.01,
   vertical?.1:.07,vertical?.07:.1,.03);sg.castShadow=false;segs.push(sg)}
 }else if(kind==='plumb'){ /* nook: plumb bead hanging on its chain */
  const line=bar(g,steel,[0,.42,-.02],[0,0,-.02],.014);line.castShadow=false
  const anchorB=box(g,ironP,0,.46,-.02,.2,.07,.07);anchorB.castShadow=false
 }else{
  const track=box(g,dormantG,0,0,0,vertical?.045:.62,vertical?.62:.045,.03);track.castShadow=false
 }
 const bead=kind==='rack'
  ?mesh(g,new T.BoxGeometry(vertical?.17:.09,vertical?.09:.17,.09),dimG,0,0,.04)
  :mesh(g,new T.IcosahedronGeometry(kind==='tube'?.062:.075,1),dimG,0,0,.05)
 bead.castShadow=false
 const notch=box(g,mat,0,0,.02,vertical?.16:.045,vertical?.045:.16,.03);notch.castShadow=false;notch.visible=false
 return (v,target,armed=true,showNotch=false)=>{
  const o=(v-.5)*.56
  bead.position.set(vertical?0:o,vertical?o:0,.05)
  const near=clamp(1-abs(v-target)*3.4)
  bead.material=!armed?dormantG:near>.86?mat:near>.55?dormantG:dimG
  bead.scale.setScalar(.8+near*.55)
  if(segs.length)segs.forEach((sg,i)=>{sg.material=!armed?dormantG:(i+.5)/7<=v?(near>.86?mat:dormantG):dimG})
  notch.visible=armed&&target!=null&&showNotch
  if(notch.visible){const no=(target-.5)*.56;notch.position.set(vertical?0:no,vertical?no:0,.02)}
 }
}
function drag(key,couple,onMove,targetFn,timbre='tick'){
 const adjust=(h,x,y)=>{
  const c=C()
  if(h.base==null){h.base=c[key];h.sx=x;h.sy=y}
  const v=clamp(h.base+(x-h.sx)/max(120,W*.34)-(y-h.sy)/max(160,H*.5))
  const d=v-c[key];c[key]=v
  if(couple&&abs(d)>.0001)couple(d)
  if(onMove)onMove(d)
  /* detent tick, pitch rising as this axis nears its reference */
  if(clock-(h.saveT||0)>.45){h.saveT=clock;save()} /* throttled: drag state, not a journal */
  if(targetFn&&abs(d)>.004&&clock-(h.tickT||0)>.09){
   h.tickT=clock
   const near=clamp(1-abs(v-targetFn())*3.4)
   phys(timbre,.028,null,700+near*1500)
  }
 }
 adjust.continuous=true
 return adjust
}
function coherenceOf(pairs,cross){
 let e=0;for(const[v,t]of pairs)e+=(v-t)*(v-t)
 return clamp(1-Math.sqrt(e+cross*cross)*2.1)
}
/* cross-era coupling: each era's resting state perturbs the next.
   Targets move a little with the neighbouring era, so stations are
   revisited and re-read, never solved in isolation. Bounded, so a
   coherent state always exists. */
/* Targets move with the neighbouring era (coupling) and with the
   station's own mini-game reference, so a host solved before its
   mini-game is solved against the wrong reference and must be
   re-read. All offsets bounded: a coherent state always exists. */
const coastT=()=>({phase:.63,amp:.38+(C().obs-.4)*drive.coast+(C().sig===2?C().sigRef:0),clear:.57})
const benchT=()=>({a:.58+C().ringRef0,b:.36+(C().phase-.63)*drive.bench+C().ringRef1,c:.66+C().ringRef2})
const archT=()=>({rate:.56+(C().bendB-.36)*drive.arch,obs:.4+(C().track===2?C().trackRef:0)})
/* coherence registry: beacons, guide and the platform chain read
   the same truth the gauges show */
const cohReg={}
const allCoherent=()=>['coast','bench','arch'].every(k=>cohReg[k]&&cohReg[k]()>workingThreshold)
const driftedEra=()=>['coast','bench','arch'].find(k=>cohReg[k]&&cohReg[k]()<=workingThreshold)
function releaseMachine(st,ready,onDone,doneAlready,stPos,witness=false){
 // Once the catch trips, the release is irreversible. Replay only
 // its remaining travel after a save, without needing to refocus.
 const timers=C().releases??={}
 const key=stPos.join(',')
 const t=doneAlready?-2:Number.isFinite(timers[key])?clamp(timers[key],0,6):-1
 const m={dwell:0,dwellFrac:0,rel:doneAlready?1:smooth(t/6),t}
 updates.push(dt=>{
  if(m.rel>=1&&m.t<0){m.dwellFrac=0;return}
  // The platform is a one-time conversation. Hold the scene across Back,
  // a walk away or a reload, without moving or recapturing the player's view.
  if(witness&&inspect!==st)return
  if(m.t>=0){m.t+=dt;timers[key]=m.t;m.rel=smooth(m.t/6);m.dwellFrac=1
   /* the mechanism works whether watched or not; focus is never
      stolen and the player may walk away mid-release */
   if(m.t>=6){delete timers[key];m.rel=1;m.t=-2;m.dwellFrac=0;onDone();save();phys('release',.15,stPos)}
   return}
  const present=typeof inspect!=='undefined'&&inspect===st||
   (stPos&&Math.hypot(s.x-stPos[0],s.z-stPos[1])<7)
  if(ready()&&present){m.dwell+=dt;if(m.dwell>3.5){timers[key]=m.t=0;save();phys('slide',.13,stPos)}}
  else m.dwell=max(0,m.dwell-dt*1.5)
  m.dwellFrac=clamp(m.dwell/3.5)
 })
 return m
}
/* earned-part cradle: parts rest in something, never float */
function cradle(p,x,y,z,mat=ironP){
 const g=group(p,x,y,z)
 S3(bar(g,mat,[0,-.62,-.12],[0,-.18,-.12],.045))
 for(const k of sides){
  const arm=S3(mesh(g,new T.TorusGeometry(.34,.04,8,20,PI*.85),mat,k*.1,-.05,0))
  arm.rotation.z=k<0?PI*.95:PI*.2;arm.castShadow=false
 }
 S3(mesh(g,new T.CylinderGeometry(.2,.26,.1,14),mat,0,-.66,-.12))
 return g
}
// A telescoping spindle carries each released part clear of its cradle.
function delivery(p,part,travel,turn){
 const stem=box(p,steel,0,part.position.y,0,.093,.093,.1)
 return rel=>{
  const depth=.2+travel*smooth((rel-.58)/.42)
  stem.position.z=(depth-.24)/2
  stem.scale.z=depth+.24
  part.position.z=depth
  part.rotation.y=turn*rel
 }
}
/* era beacon: coherence readable from down the causeway */
function beacon(p,x,y,z,mat,prize){
 const b=mesh(p,new T.IcosahedronGeometry(.14,1),dimG,x,y,z);b.castShadow=false
 S3(bar(p,ironP,[x,y-.75,z],[x,y-.12,z],.04))
 return k=>{b.material=k>thresholdFor(prize)?mat:k>.65?dormantG:dimG;b.scale.setScalar(.85+k*.5)}
}
function earnHand(st,obj,stateKey,next,onTake){
 return hand(st,obj,()=>C()[stateKey]===1,(h)=>{
  if(h.used)return;h.used=true
  C()[stateKey]=next;select3(stateKey);if(onTake)onTake()
  phys('clunk',.12);save()
 },.17)
}
const tray3=document.createElement('div')
tray3.id='ch3Tray'
tray3.style.cssText='position:absolute;right:var(--r);bottom:calc(var(--b) + 108px);display:flex;gap:8px;z-index:5;flex-wrap:wrap;justify-content:flex-end;max-width:min(56vw,540px)'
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
 /* stack by measured height: a wrapped inventory tray is two rows,
    and Sky must clear the real stack, not a one-row assumption */
 let stackY=0
 trays.forEach(t=>{t.style.bottom='calc(var(--b) + '+stackY+'px)';stackY+=t.offsetHeight+8})
 const sky=$('ronSky');if(sky)sky.style.bottom='calc(var(--b) + '+stackY+'px)'
 if(typeof inspect!=='undefined'&&inspect){
  // Keep the bottom edge free across the centre of the mechanism.
  tray3.style.maxWidth='min(22vw,180px)'
  tray3.style.gap='3px'
  if(sky)sky.style.visibility='hidden'
 }else{tray3.style.maxWidth='min(56vw,540px)';tray3.style.gap='8px'}
 if(wide3&&!inspect&&opening>=1&&!cut&&!crossingValley()&&!window.ronLock?.on){cam.fov*=1.16;cam.updateProjectionMatrix()}
})
{const wb=$('ronWide')
 if(wb)wb.onclick=()=>{if(window.ronLock?.on)return
  if(typeof inspect!=='undefined'&&inspect){
   if(inspect.baseCam){inspect.camera=inspect.baseCam;inspect.aim=inspect.baseAim;inspect.angle=inspect.baseAngle;inspect.baseCam=null;view()}
   else focusStation(null)}
  else{wide3=!wide3;wb.setAttribute('aria-pressed',wide3)}}}
const names3={tide:'Tide tooth',cast:'Cast interlock',arch:'Archive spindle',carry:'Platform key',weight:'Counterweight',spare:'Spare interlock'}
let traySig3=''
updates.push(()=>{
 const held=['tide','cast','arch','carry','weight','spare'].filter(k=>C()[k]===2)
 const sig=held.join()+':'+C().sel
 if(sig===traySig3)return;traySig3=sig;tray3.innerHTML=''
 for(const k of held){
  const b=document.createElement('button')
  b.textContent=names3[k]
  b.style.cssText='position:static;min-height:42px;font:13px space;letter-spacing:.05em;'+(C().sel===k?'border-color:#fff3db;color:#fff3db':'')
  b.setAttribute('aria-pressed',C().sel===k)
  b.onclick=()=>{select3(C().sel===k?'':k);traySig3=''
   phys(C().sel?'detent':'reject',.05);save()}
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
function phys(kind,amp=.1,at,freq=0){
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
 else if(kind==='bell'){
  burst(.12,1020,'bandpass',6)
  for(const f of [430,864,1160,1779])burst(3.7,f,'bandpass',170,0,1.2)
 }
 else if(kind==='shutter'){burst(.045,2800,'bandpass',5);burst(.05,1500,'bandpass',5,.07,.8);body(240,.07,.02,.35)}
 else if(kind==='slide'){burst(.7,480,'bandpass',.8);body(64,.8,0,.55)}
 else if(kind==='water'){burst(.9,900,'bandpass',.6);burst(.6,2200,'highpass',.7,.12,.35)}
 else if(kind==='creak'){burst(.34,620,'bandpass',14);burst(.26,940,'bandpass',16,.1,.6)}
 else if(kind==='reject'){burst(.09,420,'bandpass',4);body(112,.16,0,.7)}
 else if(kind==='release'){burst(1.6,300,'lowpass',.6);body(52,1.9,0,1);for(let i=0;i<6;i++)burst(.07,1500+i*260,'bandpass',8,.25+i*.16,.45)}
 else if(kind==='stepWet'){burst(.11,1100,'bandpass',.9);burst(.07,2600,'highpass',.8,.02,.3)}
 else if(kind==='tick'){burst(.035,freq||1200,'bandpass',9);body((freq||1200)*.5,.05,0,.25)}
 else if(kind==='tickWet'){burst(.05,freq||900,'bandpass',5);burst(.09,1400,'highpass',.8,.01,.3)}
 else if(kind==='tickSoft'){burst(.04,freq||1100,'bandpass',7);body((freq||1100)*.42,.06,0,.16)}
 else if(kind==='fitNear'){burst(.12,380,'bandpass',3);body(92,.34,0,.9);burst(.2,900,'bandpass',6,.05,.5);burst(.06,2100,'bandpass',8,.16,.4)}
 else if(kind==='fitDead'){burst(.08,240,'lowpass',.8);body(64,.4,0,1);burst(.05,520,'bandpass',5,.04,.3)}
 else if(kind==='drip'){burst(.03,2600,'bandpass',10);body(880,.14,.01,.22)}
 else if(kind==='paper'){burst(.16,3400,'highpass',.8);burst(.1,1900,'bandpass',2,.05,.5)}
 else if(kind==='hollow'){burst(.14,260,'bandpass',3);body(88,.3,0,.8);burst(.05,640,'bandpass',6,.02,.35)}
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
 beds.lap=mk(620,'bandpass',.7)         /* 1916 water against the sea wall */
 beds.dust=mk(420,'lowpass',.7)         /* 1947 workshop air */
 beds.ash=mk(800,'bandpass',.5)         /* 2280 ash fall hush */
 beds.station=mk(180,'lowpass',.8)      /* platform cutting rumble */
}
let bedT=0
updates.push(dt=>{
 if(!audioReady())return
 ensureBeds();if(!beds)return
 bedT+=dt
 if(bedT<.18)return;bedT=0
 const near=(x,z,r)=>clamp(1-Math.hypot(s.x-x,s.z-z)/r)
 const t=soundCtx.currentTime,set=(g,v)=>g.gain.setTargetAtTime(v,t,.45)
 /* weather breathes: slow gusts, water lapping in its own period */
 const gust=.78+.34*sin(clock*.23)+.16*sin(clock*.71+1.7)
 const lap=.6+.4*sin(clock*.9)+.18*sin(clock*1.7)
 set(beds.rain,.034*near(0,61,24)*gust)
 set(beds.spray,.04*near(-11,56,15)*gust)
 set(beds.lap,.03*near(-11,56,13)*lap)
 set(beds.dust,.022*near(11,56,14))
 set(beds.ash,.026*near(0,70,16)*(.85+.15*sin(clock*.31)))
 set(beds.station,.032*near(0,74.5,15)*(C().done?1.7:1))
})
window.ch3Phys=phys
let creakChainT=0,dripWayT=0
updates.push(()=>{
 if(C().chain>0&&!C().done&&clock-creakChainT>5.3&&Math.hypot(s.x,s.z-74.5)<16){
  creakChainT=clock;phys('creak',.05,[0,74.5])}
 if(s.z>46&&s.z<76&&Math.abs(s.x)<3&&clock-dripWayT>6.9){
  dripWayT=clock;phys('drip',.035,[s.x,s.z+2])}
})
/* Reserve the top division for a loaded catch. Until the first release
   each bay needs tighter alignment than it does under running load. */
function gaugeArc(p,x,y,z,mat,kind,prize){
 const segs=[]
 for(let i=0;i<9;i++){
  let b
  if(kind==='row'){b=box(p,dimG,x-.88+i*.22,y,z,.15,.24,.05)}
  else if(kind==='col'){b=box(p,dimG,x,y-.88+i*.22,z,.24,.15,.05)}
  else{const a=-2.35+i*.587
   b=box(p,dimG,x+sin(a)*.62,y+cos(a)*.62,z,.09,.2,.05);b.rotation.z=-a}
  b.castShadow=false;segs.push(b)
 }
 return (k,dwell=0)=>{
  const threshold=thresholdFor(prize)
  const lit=k>threshold?9:Math.ceil(clamp((k-.5)/(threshold-.5))*8)
  segs.forEach((b,i)=>{
   if(i<lit)b.material=mat
   else b.material=dimG
   if(i===8)b.scale.z=.05+(lit===9?dwell*.14:0)
  })
 }
}

// A pressure line ends in a dated dial at the machine that loads it.
// Its needle follows the distant mechanism, including movement on a refit.
const recoils={}
function pressureLine(p,x,y,z,era,year,from){
 const g=group(p,x,y,z)
 S3(pipe(p,copperP,[from,[x,y+.48,z-.15],[x,y+.3,z-.06]],.045))
 S3(pin(g,ironP,0,0,-.1,.92,.23))
 S3(mesh(g,new T.TorusGeometry(.435,.04,8,28),brassP))
 S3(mesh(g,new T.CircleGeometry(.39,28),boneP,0,0,.025))
 for(let i=0;i<9;i++){
  const a=(i-4)*.43
  S3(box(g,ironP,sin(a)*.32,cos(a)*.32,.04,.027,.075,.02)).rotation.z=-a
 }
 const pivot=group(g,0,0,.06)
 bar(pivot,ironP,[0,-.05,0],[0,.33,0],.047).castShadow=false
 S3(pin(g,brassP,0,0,.08,.11,.08))
 S3(panel(g,ironP,0,-.32,.07,.84,.31,.07,.03))
 label(g,0,-.32,.116,2.22,.29,year)
 updates.push(()=>{
  const k=cohReg[era]()
  const kick=clamp((recoils[era]||0)-clock)
  pivot.rotation.z=1.72-3.44*clamp((k-.68)/.32)+.48*kick*sin(kick*PI*4)
 })
}

/* ================= gate at terrace rail — ash key seated by choice ================= */
const gateSt=station(0,0,47.6,7,4.4,PI)
gateSt.camera=[3.9,2.07,2.4];gateSt.aim=[2.5,1.57,0];gateSt.angle=60
if(C().gate)C().gateT=-3
let gateL,gateR
{
 const p=gateSt.p
 for(const k of sides){S3(panel(p,ironP,k*2.4,1.8,0,.5,3.6,.5,.12));S3(box(p,amberG,k*2.4,3.3,.28,.12,.5,.06))
  for(let i=0;i<5;i++)S3(box(p,steel,k*2.4,.45+i*.72,.28,.34,.09,.07)) /* post ribs */
  S3(bar(p,steel,[k*2.4,3.45,-.1],[k*1.15,2.95,.05],.045))} /* diagonal braces */
 for(let q=0;q<7;q++){const ax=-2.4+q*.8,ay=3.62+Math.sin(q/6*PI)*.42
  const seg=S3(box(p,ironP,ax,ay,0,.86,.18,.3));seg.rotation.z=Math.cos(q/6*PI)*.36} /* segmented lintel, no ring */
 S3(box(p,tealG,0,4.12,.16,.62,.07,.07))
 const sign=label(p,0,4.5,.1,3.2,.3,'CHAPTER THREE')
 /* floor tracks the leaves run in, conduit to the socket pedestal */
 for(const k of sides){S3(box(p,ironP,k*1.55,.03,.1,3.4,.06,.3));S3(box(p,k<0?tealG:amberG,k*1.55,.07,.1,3.4,.03,.06))}
 S3(bar(p,copperP,[2.4,.5,.2],[3.3,.75,.25],.04));S3(bar(p,copperP,[2.4,.32,.2],[3.3,.55,.25],.03))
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
  S3(box(scene,i%2?tealG:amberG,-8.2+i*1.05,.02,45.5+i*.42,.62,.025,.1)).rotation.y=-.38}
 const sock=group(p,3.3,1.1,.25)
 S3(panel(sock,darkP,0,0,-.18,.95,1.6,.34,.12))
 const barrel=group(sock,0,.28,.1)
 const sockRing2=mesh(barrel,new T.TorusGeometry(.33,.07,8,28),boneP)
 const dogs=sides.map(k=>box(barrel,brassP,k*.31,0,.06,.14,.105,.105))
 const bolt=box(sock,steel,-.57,-.14,.12,.6,.09,.12)
 box(sock,brassP,-.4,-.14,.16,.13,.23,.14)
 // The viaduct in relief. The key drives three telltales into the
 // bearings. They stop where this engine left its marks on the span.
 const telltales=[]
 if(scored){
  const span=group(p,3.3,2.22,.25)
  span.name='Viaduct bearings'
  S3(panel(span,darkP,0,0,-.14,1.52,.69,.24,.055))
  S3(box(span,brassP,0,.22,.055,1.53,.06,.1))
  for(const k of sides)S3(bar(span,copperP,[k*.37,-.26,.035],[k*.35,-.8,.035],.039))
  ;[surge,heat,lag].forEach((force,i)=>{
   const x=(i-1)*.47
   const metal=i===1&&hot?copperP:brassP
   S3(mesh(span,new T.TorusGeometry(.204,.035,7,18,PI),metal,x,.006,.05))
   for(const k of sides)S3(box(span,metal,x+k*.203,-.114,.05,.066,.25,.062))
   S3(box(span,steel,x,-.13,.045,.056,.33,.055))
   S3(box(span,[tealG,amberG,seaG][i],x,-.15+.22*force,.06,.28,.026,.025))
   const shoe=box(span,boneP,x,-.22,.103,.19,.065,.063)
   telltales.push({shoe,force})
  })
  if(wet)S3(box(span,tealG,-.47,-.2,.087,.46,.036,.038))
  if(hot)S3(mesh(span,new T.TorusGeometry(.19,.028,7,18,PI),ironP,.018,.006,.08))
  if(late)S3(mesh(span,new T.TorusGeometry(.2,.017,7,18,PI),seaG,.535,.045,.085))
 }
 const ash=window.ch2Stations.lockSt.ashKey.clone()
 sock.add(ash)
 cradle(sock,0,.28,.1,brassP)
 S3(box(sock,amberG,0,-.48,.04,.48,.06,.05))
 let sockFlash=-9
 const gateHand=hand(gateSt,sock,()=>!C().gate,(h)=>{
  if(h.used)return;h.used=true
  if(s.ch2.sel==='ash'&&s.ch2.ash===2){sockFlash=-9;C().gate=1;C().gateT=clock;s.ch2.sel='';phys('slide',.09,[0,47.6])
   $('caption').textContent='2361　/　THE CAUSEWAY'
   note3('The causeway. Three eras lean on each other along it, and the platform waits at the end.')}
  else{sockFlash=clock;phys(s.ch2.sel||C().sel?'reject':'hollow',.1,[0,47.6])}
  save()
 },.18)
 gateHand.view={camera:[5.8,1.9,2.8],aim:[3.3,1.1,0],angle:44}
 let lastTurn=-1
 updates.push(()=>{
  sign.visible=!!C().introSeen
  if(C().gate&&C().gateT==null)C().gateT=clock-2.1 /* reload: gate stays open */
  // The key turns a spring lock and comes back out with the player.
  const t=C().gate?clock-C().gateT:-1
  ash.visible=t>=0&&t<1.97
  if(ash.visible){
   const lift=smooth(t/.4)-smooth((t-1.54)/.43)
   const depth=smooth((t-.28)/.25)-smooth((t-1.32)/.25)
   ash.position.set(.32*(1-lift),.28-2.5*(1-lift),.3+.68*(1-depth))
   ash.rotation.z=-1.35*(smooth((t-.53)/.28)-smooth((t-1.06)/.26))
   if(lastTurn<.53&&t>=.53)phys('clunk',.13,[0,47.6])
   if(lastTurn<1.32&&t>=1.32)phys('detent',.1,[0,47.6])
  }
  lastTurn=t
  // A bare push closes the dogs against each other. The barrel kicks
  // back and the bolt stays put, even when the game is muted.
  const failed=clamp((clock-sockFlash)/.72)
  const jam=smooth(failed/.21)-smooth((failed-.45)/.55)
  const turn=smooth((t-.53)/.28)
  barrel.position.z=.1-.083*jam
  barrel.rotation.z=-.3*jam-1.35*(turn-smooth((t-1.06)/.26))
  dogs.forEach((d,i)=>d.position.x=sides[i]*(.31-.235*jam))
  bolt.position.x=-.57+.44*turn
  telltales.forEach(({shoe,force},i)=>{
   shoe.position.y=-.22+.055*jam+(.07+.22*force)*smooth((t-.53-i*.12)/.38)
  })
  const open=smooth((t-.81)/1.19)
  gateL.position.x=-1.05-open*1.9;gateR.position.x=1.05+open*1.9
  sockRing.visible=!C().gate
  if(sockRing.visible){const pu=1+sin(clock*2.6)*.07;sockRing.scale.set(pu,pu,1)}
  sockRing2.material=jam>.02?amberG:boneP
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
 S3(panel(p,harbourDark,0,1.6,-.6,7.4,3.3,.5,.2))
 S3(panel(p,harbourDark,0,3.99,-.3,1.76,.53,.14))
 label(p,0,3.99,-.21,4.1,.48,'1916')
 /* harbour silhouette: lamp towers and a wave-crest arch, the same
    segmented arch the causeway wears, in brass */
 for(const k of sides){
  S3(mesh(p,new T.CylinderGeometry(.34,.52,4.6,10),harbourP,k*4.55,2.3,-.7))
  S3(mesh(p,new T.CylinderGeometry(.42,.42,.55,10),ironP,k*4.55,4.85,-.7))
  S3(mesh(p,new T.IcosahedronGeometry(.2,1),k<0?amber:cold,k*4.55,4.85,-.7))
  S3(mesh(p,new T.ConeGeometry(.55,.6,10),harbourDark,k*4.55,5.42,-.7))
  S3(bar(p,steel,[k*4.55,5.1,-.7],[k*3.4,3.3,-.2],.02))
 }
 for(let q=0;q<15;q++){const a=q/14,a2=PI*(.06+a*.88)
  const seg=S3(box(p,brassP,cos(a2)*3.9,3.3+sin(a2)*1.1,-.45,1.02,.16,.2));seg.rotation.z=a2-PI/2}
 for(const k of sides){S3(bar(p,brassP,[k*3.85,3.45,-.45],[k*4.55,4.3,-.7],.04))
  S3(bar(p,steel,[k*2.6,4.05,-.45],[k*4.55,4.85,-.7],.02))} /* crest tied to towers */
 for(const bx of[-2.45,0,2.45]){ /* framed harbour bays, recessed centres */
  S3(panel(p,harbourP,bx,1.6,-.34,2.2,2.9,.14,.1))
  S3(box(p,brassP,bx-1.1,1.6,-.26,.09,2.9,.07));S3(box(p,brassP,bx+1.1,1.6,-.26,.09,2.9,.07))
  S3(box(p,brassP,bx,3.02,-.26,2.3,.09,.07));S3(box(p,brassP,bx,.18,-.26,2.3,.09,.07))
  for(let rv=0;rv<5;rv++)S3(box(p,steel,bx-1.1,.45+rv*.58,-.21,.05,.05,.04))
 }
 /* conduits: every control runs to the gauge and the sealed lid */
 S3(pipe(p,copperP,[[-3.1,2.35,.18],[-2.2,1.5,-.1],[-.7,1.05,.3]],.04))
 S3(pipe(p,copperP,[[3.1,1.5,.18],[2.2,1.2,-.1],[.7,1.05,.3]],.04))
 S3(pipe(p,brassP,[[0,2.95,.1],[0,2.2,-.15],[0,1.7,.3]],.035))
 S3(pipe(p,brassP,[[0,1.7,.3],[0,2.5,-.1],[0,3.0,.12]],.035))
 for(let i=0;i<7;i++)S3(box(p,harbourDark,-3.3+i*1.1,1.6,-.32,.16,3.3,.1)) /* back-wall ribs */
 S3(box(p,steel,0,3.18,-.3,7.4,.12,.12));S3(box(p,steel,0,.08,-.3,7.4,.16,.14))
 /* node field: 5x3 landing nodes, heights from phase field */
 const nodes=[]
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const g=group(p,-2.6+i*1.3,.35+j*.12,.35-j*.55)
  const post=S3(box(g,slateP,0,.3,0,.34,.6,.34))
  const cap=mesh(g,new T.CylinderGeometry(.3,.38,.22,6),j%2?brassP:copperP,0,.72,0)
  nodes.push({g,cap,i,j})
 }
 /* sea wall + water: dark, reflective, moving in its channels */
 S3(box(p,wetP,0,.12,1.15,7.2,.24,1.1))
 const waterMat=new T.MeshStandardMaterial({color:0x14424a,metalness:.25,roughness:.14,
  emissive:0x0d3d38,emissiveIntensity:.34,transparent:true,opacity:.92})
 const waterMat2=waterMat.clone();waterMat2.emissive=new T.Color(0x0a3548)
 const sheet=group(p,0,.26,1.15)
 for(let i=0;i<9;i++){const ch=box(sheet,i%2?waterMat:waterMat2,-3.1+i*.78,0,0,.6,.03,.85);ch.castShadow=false}
 for(let i=0;i<10;i++)S3(box(p,ironP,-3.5+i*.78,.3,1.15,.07,.12,.95)) /* channel dividers */
 /* controls: phase wheel, amplitude lever, clearance gate */
 const wheel=mesh(p,new T.TorusGeometry(.52,.07,8,32),brassP,-3.1,2.35,.3)
 for(let i=0;i<4;i++){const a=i/4*PI*2;bar(wheel,brassP,[0,0,0],[cos(a)*.52,sin(a)*.52,0],.045)}
 const lever=group(p,3.1,1.5,.3);bar(lever,steel,[0,-.7,0],[0,.7,0],.06);mesh(lever,new T.TorusGeometry(.3,.04,8,24),brassP,0,0,-.05)
 const leverKnob=mesh(lever,new T.IcosahedronGeometry(.17,1),amber,0,.7,0)
 const gateBar=group(p,0,2.95,.25)
 bar(gateBar,brassP,[-2.8,0,0],[2.8,0,0],.055)
 for(let i=0;i<7;i++)box(gateBar,i%2?tealG:amberG,-2.4+i*.8,.14,0,.1,.22,.06)
 // Flood water has lifted the bypass into mesh with the wheel. Its
 // float and the real clearance beam share a rigid stem and stroke.
 if(wet){
  const stem=group(gateBar,-2.23,0,0)
  bar(stem,copperP,[0,0,0],[0,0,.86],.046)
  bar(stem,brassP,[0,0,.86],[0,-2.29,.86],.046)
  mesh(stem,new T.CylinderGeometry(.21,.24,.22,12),copperP,0,-2.36,.86)
  mesh(stem,new T.CylinderGeometry(.22,.22,.052,12),boneP,0,-2.31,.86)
  S3(box(p,harbourDark,-2.23,1.58,.63,.25,.16,1.08))
  S3(bar(p,copperP,[-3.1,2.35,.16],[-2.24,1.58,.36],.075))
 }
 /* lamp-signal mini-game: three harbour lamps on the panel */
 const lamps=[],lampMats=[glow(0xffd9a0),glow(0x9fe8ff),glow(0xa8ffc8)]
 /* signal pattern: shown, then repeated. A fresh pattern every
    attempt, and the pattern itself sets the reference the wave
    field must then match — the mini-game feeds its host. */
 let seq=[0,2,1,2,0,1,2,1],showT=-1
 const genSeq=tryN=>{let sd=31337+tryN*7919;const rr=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296)
  const out=[];for(let i=0;i<8;i++){let v=Math.floor(rr()*3);if(v===out[i-1])v=(v+1+Math.floor(rr()*2))%3;out.push(v)}return out}
 if(C().sig===1){C().sig=0;C().sigStep=0} /* restart on next touch, never play while away */
 for(let i=0;i<3;i++){
  const g=group(p,-1.1+i*1.1,2.35,.32)
  S3(panel(g,ironP,0,0,-.14,.72,.72,.26,.1))
  S3(mesh(g,new T.TorusGeometry(.27,.045,8,24),brassP,0,0,.1))
  const bulb=mesh(g,new T.IcosahedronGeometry(.2,1),dimG,0,0,.12)
  lamps.push({g,bulb,i})
  const lh=hand(coast,g,()=>C().tide===0&&C().sig<2,(h)=>{
   if(h.used)return;h.used=true
   if(C().sig===0){C().sig=1;C().sigStep=0;C().sigTry++;seq=genSeq(C().sigTry);showT=clock;phys('shutter',.1,[-11,56])}
   else if(showT>=0&&clock-showT<seq.length*.72+.6){phys('reject',.07,[-11,56])}
   else{
    if(i===seq[C().sigStep]){C().sigStep++;phys('shutter',.11,[-11,56])
     if(C().sigStep>=seq.length){C().sig=2
      C().sigRef=(seq.reduce((a,b)=>a+b,0)/seq.length-1)*.16
      phys('ring',.1,[-11,56])}}
    else{C().sigStep=0;showT=clock;phys('reject',.11,[-11,56])}
   }
   save()
  },.16);lh.view={camera:[0,2.7,3.8],aim:[0,2.35,0],angle:44}
 }
 const pips=[];for(let i=0;i<8;i++){const pp=box(p,dimG,-.77+i*.22,1.82,.34,.13,.07,.04);pp.castShadow=false;pips.push(pp)}
 /* harbour scale: masts, crane jib, rigging, mooring bollards */
 for(const mx of[-4.6,4.6]){
  S3(bar(p,ironP,[mx,.2,-.2],[mx,5.6,-.2],.07))
  S3(bar(p,steel,[mx,5.6,-.2],[mx*.45,3.4,.5],.022))
  S3(bar(p,steel,[mx,4.6,-.2],[mx*1.12,1.2,.8],.022))
  S3(box(p,amberG,mx,5.75,-.2,.14,.14,.14))
 }
 S3(bar(p,ironP,[-4.6,5.2,-.2],[-1.2,6.1,.6],.06));S3(bar(p,steel,[-1.2,6.1,.6],[-1.2,4.7,.6],.02))
 S3(mesh(p,new T.TorusGeometry(.2,.05,8,20),brassP,-1.2,4.45,.6))
 for(const bx of[-3.4,-1.2,1.2,3.4]){S3(mesh(p,new T.CylinderGeometry(.16,.22,.5,10),ironP,bx,.25,1.55))}
 const coastGauge=gaugeArc(p,0,1.18,.42,tealG,'row','tide')
 pressureLine(p,1.99,1.93,.35,'bench','1947',[.75,3.2,.06])
 const coastBeacon=beacon(p,0,4.62,-.45,tealG,'tide')
 const beadPhase=axisBead(p,-3.72,2.35,.42,tealG,true,'tube')
 const beadAmp=axisBead(p,3.72,1.5,.42,amberG,true,'tube')
 const beadClear=axisBead(p,3.15,2.95,.42,tealG,false,'tube')
 cradle(p,0,3.15,.2,brassP)
 const tideObj=group(p,0,3.15,.2)
 for(let i=0;i<5;i++){const t=panel(tideObj,brassP,-.44+i*.22,0,0,.16,.6,.08,.04);t.rotation.z=(i-2)*.18}
 mesh(tideObj,new T.IcosahedronGeometry(.13,1),cold,0,.42,.06)
 const lidL=panel(p,harbourP,-.62,3.15,.38,1.05,.85,.12,.08),lidR=panel(p,harbourP,.62,3.15,.38,1.05,.85,.12,.08)
 for(const lid of[lidL,lidR]){box(lid,brassP,0,.38,.08,1.0,.07,.05);box(lid,brassP,0,-.38,.08,1.0,.07,.05)
  for(let i=0;i<3;i++)box(lid,harbourDark,-.32+i*.32,0,.08,.09,.78,.05)}
 const coh=()=>{const T3=coastT();return coherenceOf([[C().phase,T3.phase],[C().amp,T3.amp],[C().clear,T3.clear]],
  .5*(C().phase-T3.phase)*(C().amp-T3.amp))}
 cohReg.coast=coh
 const m=releaseMachine(coast,()=>C().tide===0&&C().sig===2&&coh()>releaseThreshold,()=>{
  C().tide=1;if(!C().relOrder.includes('c'))C().relOrder+='c'
  C().bendA=clamp(C().bendA-(.045+.065*surge)) /* the harbour's release knocks the bench */
  recoils.bench=clock+1
 },C().tide>=1,[-11,56])
 /* controls stay live after release: coupling drift is re-tuned here */
 const cP=hand(coast,wheel,()=>m.t<0,drag('phase',d=>{
  C().amp=clamp(C().amp-d*(.34+.15*surge))
  if(wet)C().clear=clamp(C().clear-d*.31)
 },null,()=>coastT().phase,'tickWet'),.19)
 const cA=hand(coast,lever,()=>m.t<0,drag('amp',d=>{C().clear=clamp(C().clear+d*.28)},null,()=>coastT().amp,'tickWet'),.19)
 const cC=hand(coast,gateBar,()=>m.t<0,drag('clear',d=>{C().phase=clamp(C().phase-d*.2)},null,()=>coastT().clear,'tickWet'),.18)
 cP.view={camera:[-3.4,2.6,3.6],aim:[-3.1,2.2,0],angle:44}
 cA.view={camera:[3.4,2.2,3.6],aim:[3.1,1.6,0],angle:44}
 mounts.tide=tideObj.clone()
 const presentTide=delivery(p,tideObj,.3,.28)
 earnHand(coast,tideObj,'tide',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  coastBeacon(k)
  if(Math.hypot(s.x+11,s.z-56)>30&&inspect!==coast)return
  const T3=coastT()
  beadPhase(c.phase,T3.phase);beadAmp(c.amp,T3.amp,true,c.sig===2);beadClear(c.clear,T3.clear)
  wheel.rotation.z=c.phase*PI*3
  lever.rotation.z=(c.amp-.5)*1.1
  gateBar.position.y=2.95-(c.clear-.5)*.7
  for(const n of nodes){
   const hgt=.5+.5*sin((n.i*.85+n.j*1.7)+c.phase*PI*2)*(0.35+c.amp*.85)
   n.cap.position.y=.45+hgt*.55
   n.g.position.y=.35+n.j*.12+sin(clock*1.3+n.i+n.j)*(1-k)*.03
  }
  sheet.position.y=(wet?gateBar.position.y-2.38:.26)+sin(clock*1.7)*.02
  sheet.children.forEach((ch,i)=>ch.position.y=sin(clock*2.2+i*1.3)*.015)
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
  coastGauge(k,m.dwellFrac);pips.forEach((pp,i)=>pp.material=c.sig===2||i<c.sigStep?seaG:dimG)
  const crack=m.rel*.9+m.dwellFrac*.14
  lidL.position.x=-.62-crack;lidR.position.x=.62+crack
  tideObj.visible=c.tide<2;presentTide(m.rel)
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
 S3(panel(p,workshopDark,0,1.6,-.6,7.4,3.3,.5,.2))
 S3(panel(p,workshopDark,0,4.04,.22,1.74,.54,.14))
 label(p,0,4.04,.31,4.1,.48,'1947')
 /* workshop silhouette: sawtooth roof, chimney, girder truss —
    curves are the harbour's; the bench is angles */
 for(let i=0;i<3;i++){
  const roof=S3(panel(p,workshopP,-2.45+i*2.45,3.95,-.55,2.5,.14,1.5,.06));roof.rotation.x=-.42
  S3(panel(p,workshopDark,-2.45+i*2.45,4.28,-1.15,2.5,.85,.14,.06))
  S3(bar(p,ironP,[-3.55+i*2.45,3.25,-.1],[-3.55+i*2.45,3.72,-.1],.045))
  S3(bar(p,ironP,[-1.35+i*2.45,3.25,-.1],[-1.35+i*2.45,3.72,-.1],.045))
 }
 S3(box(p,ironP,0,3.68,.02,7.4,.16,.12)) /* sawtooth fascia beam, roofs land on it */
 S3(mesh(p,new T.CylinderGeometry(.3,.42,2.6,12),workshopDark,3.9,4.6,-.8))
 S3(mesh(p,new T.CylinderGeometry(.46,.36,.34,12),ironP,3.9,5.95,-.8))
 S3(box(p,amberG,3.9,6.18,-.8,.12,.12,.12))
 for(const k of sides){S3(bar(p,ironP,[k*3.9,.2,-.3],[k*3.9,3.6,-.3],.09))
  S3(bar(p,ironP,[k*3.9,.4,-.3],[k*2.9,2.2,-.3],.05));S3(bar(p,ironP,[k*3.9,2.2,-.3],[k*2.9,.4,-.3],.05))}
 for(let i=0;i<7;i++)S3(box(p,workshopDark,-3.3+i*1.1,1.6,-.32,.16,3.3,.1)) /* back-wall ribs */
 S3(box(p,steel,0,3.18,-.3,7.4,.12,.12));S3(box(p,steel,0,.08,-.3,7.4,.16,.14))
 S3(box(p,workshopP,0,.45,.5,7.0,.9,1.6)) /* bench top */
 for(let i=0;i<4;i++){S3(panel(p,darkP,-2.6+i*1.73,.48,1.32,1.5,.62,.08,.06))
  S3(bar(p,brassP,[-2.85+i*1.73,.48,1.4],[-2.35+i*1.73,.48,1.4],.03))}
 S3(pipe(p,copperP,[[-2.2,1.15,.3],[-1.2,2.0,-.1],[-.3,2.75,.2]],.04))
 S3(pipe(p,copperP,[[2.2,1.15,.3],[1.2,2.0,-.1],[.3,2.75,.2]],.04))
 S3(pipe(p,brassP,[[0,3.3,.15],[0,3.15,.2]],.04))
 for(const bx of[-2.45,0,2.45]){S3(panel(p,workshopP,bx,1.9,-.34,2.2,2.2,.14,.1))
  S3(box(p,ironP,bx-1.1,1.9,-.26,.09,2.2,.07));S3(box(p,ironP,bx+1.1,1.9,-.26,.09,2.2,.07))}
 const rods=[]
 const rodKeys=['bendA','bendB','bendC']
 for(let i=0;i<3;i++){
  const g=group(p,-2.2+i*2.2,.9,.55)
  S3(panel(g,ironP,0,.25,-.3,1.5,.5,.4,.1)) /* vice */
  S3(bar(g,steel,[-.85,.25,-.3],[.85,.25,-.3],.045))
  S3(mesh(g,new T.IcosahedronGeometry(.09,1),brassP,-.92,.25,-.3));S3(mesh(g,new T.IcosahedronGeometry(.09,1),brassP,.92,.25,-.3))
  S3(mesh(g,new T.TorusGeometry(.21,.045,8,20),steel,0,.62,0)).rotation.x=PI/2 /* rod guide ring */
  const rod=group(g,0,.55,0)
  for(let seg=0;seg<6;seg++){
   const sgm=box(rod,seg%2?rodLight:brassP,0,seg*.26,0,.26,.32,.26)
   sgm.position.x=sin(seg*.5)*.05
  }
  const tip=mesh(rod,new T.IcosahedronGeometry(.22,1),i===1?amber:cold,0,1.72,0)
  rods.push({g,rod,tip,i})
 }
 /* stress gauge */
 const gauge=group(p,0,.46,1.45)
 S3(mesh(gauge,new T.TorusGeometry(.42,.06,8,36),brassP))
 S3(mesh(gauge,new T.CircleGeometry(.4,28),boneP,0,0,-.02)).castShadow=false
 const needle=group(gauge,0,0,.06)
 bar(needle,ironP,[0,-.05,0],[0,.36,0],.045)
 for(let i=0;i<9;i++){const a=-2.2+i*.55;S3(box(gauge,i>=6?amberG:ironP,sin(a)*.34,cos(a)*.34,.04,.04,.1,.03)).rotation.z=-a}
 /* cast rings mini-game: three rings drift, tap to lock aligned.
    Locking a ring sets that rod's reference by how cleanly it was
    caught. A miss knocks the ring's phase and it will not answer
    again for a breath — rhythm tapping cannot brute it. */
 // Keep the individual catches across reloads, including non-sequential ones.
 if(C().caught==null)C().caught=(1<<C().rings)-1
 const rings=[],ringPhase=[0,2.1,4.2],ringCool=[0,0,0]
 const ringAngle=i=>((clock*drive.ring[i]+ringPhase[i])%(PI*2)+PI*2)%(PI*2)
 for(let i=0;i<3;i++){
  const g=group(p,-1.6+i*1.6,1.34,1.32)
  const ringM=mesh(g,new T.TorusGeometry(.38,.07,8,36),i%2?steel:bronze)
  // Heat-blued steel and a small meshed reversing pinion distinguish
  // the middle shaft. Both stop on the very same catch.
  if(i===1&&hot){
   const pinion=group(g,.65,0,-.07)
   pin(pinion,ironP,0,0,0,.36,.11)
   pin(pinion,brassP,0,0,.07,.12,.065)
   box(pinion,boneP,0,.115,.064,.038,.13,.035)
   for(const [shaft,n,r] of [[ringM,16,.447],[pinion,8,.201]]){
    for(let tooth=0;tooth<n;tooth++){
     const a=(tooth+(shaft===pinion?.5:0))*2*PI/n
     box(shaft,tooth%3?copperP:ironP,sin(a)*r,cos(a)*r,shaft===pinion?0:-.07,.084,.091,.08).rotation.z=-a
    }
   }
   updates.push(()=>{pinion.rotation.z=-2*ringM.rotation.z})
  }
  const notch=box(ringM,amberG,0,.38,0,.12,.16,.1)
  const post=S3(bar(g,ironP,[0,-.56,-.1],[0,-.3,-.1],.05))
  const marker=box(g,amberG,0,.56,-.02,.07,.16,.06);marker.castShadow=false /* fixed marker the notch must meet */
  S3(bar(g,steel,[0,.42,-.12],[0,.56,-.12],.03))
  rings.push({g,ringM,marker,i,locked:!!(C().caught&(1<<i))})
  const rh=hand(bench,g,()=>C().cast===0&&C().rings<3,(h)=>{
   if(h.used)return;h.used=true
   if(clock<ringCool[i]||rings[i].locked){phys('hollow',.07,[11,56]);return}
   const ang=ringAngle(i),err=Math.min(ang,PI*2-ang)
   if(err<.3){C().caught|=1<<i;C().rings++;rings[i].locked=true
    C()['ringRef'+i]=(err-.15)*.4 /* clean catch, true reference */
    phys('ring',.11,[11,56])}
   else{C().caught=0;C().rings=0;rings.forEach(r=>r.locked=false)
    C().ringRef0=C().ringRef1=C().ringRef2=0
    ringPhase[i]+=2.4;ringCool[i]=clock+1.15;phys('reject',.11,[11,56])}
   save()
  },.17);rh.view={camera:[0,1.9,3.8],aim:[0,1.4,0],angle:44}
 }
 /* workshop scale: shelving, hanging lamps, tool silhouettes, dust shaft */
 for(const sx of[-4.3,4.3]){
  S3(panel(p,workshopP,sx,1.9,-.45,.9,3.6,.5,.12))
  for(let sh=0;sh<4;sh++){S3(box(p,brassP,sx,.7+sh*.85,-.12,.78,.06,.3))
   for(let tl=0;tl<3;tl++)S3(box(p,tl%2?copperP:ironP,sx-.24+tl*.24,1.0+sh*.85,-.12,.12,.5,.12))}
 }
 for(const lx of[-2.4,0,2.4]){
  S3(bar(p,ironP,[lx,5.4,-.2],[lx,4.35,-.2],.025))
  S3(mesh(p,new T.ConeGeometry(.34,.3,18,1,true),ironP,lx,4.3,-.2))
  S3(mesh(p,new T.IcosahedronGeometry(.11,1),amber,lx,4.16,-.2))
 }
 const benchGauge=gaugeArc(p,0,2.05,.42,amberG,'arc','cast')
 pressureLine(p,-2.59,.46,1.48,'coast','1916',[-3.45,.85,.4])
 const benchBeacon=beacon(p,0,4.95,-.5,amberG,'cast')
 const beadRods=[axisBead(p,-2.95,1.75,.75,amberG,true,'rack'),axisBead(p,-.75,1.75,.75,amberG,true,'rack'),axisBead(p,2.95,1.75,.75,amberG,true,'rack')]
 cradle(p,0,3.15,.2,ironP)
 const castObj=group(p,0,3.15,.2)
 mesh(castObj,new T.TorusGeometry(.4,.09,10,40),bronze)
 mesh(castObj,new T.TorusGeometry(.4,.09,10,40),steel).rotation.y=PI/2
 mesh(castObj,new T.IcosahedronGeometry(.14,1),amber,0,0,.05)
 const lidL=panel(p,workshopP,-.62,3.15,.38,1.05,.85,.12,.08),lidR=panel(p,workshopP,.62,3.15,.38,1.05,.85,.12,.08)
 for(const lid of[lidL,lidR]){box(lid,ironP,0,.38,.08,1.0,.07,.05);box(lid,ironP,0,-.38,.08,1.0,.07,.05)
  const diag=box(lid,ironP,0,0,.08,1.15,.09,.05);diag.rotation.z=.62}
 const coh=()=>{const T3=benchT();return coherenceOf([[C().bendA,T3.a],[C().bendB,T3.b],[C().bendC,T3.c]],
  .55*(C().bendA-T3.a)*(C().bendC-T3.c))}
 cohReg.bench=coh
 let breakT=-9,stressT=0
 const m=releaseMachine(bench,()=>C().cast===0&&coh()>releaseThreshold&&C().rings>=3,()=>{
  C().cast=1;if(!C().relOrder.includes('b'))C().relOrder+='b'
  C().phase=clamp(C().phase+.05+.057*heat) /* the casting knocks the harbour field */
  recoils.coast=clock+1
 },C().cast>=1,[11,56])
 const stressCheck=d=>{
  /* stress from drag rate, integrated over real elapsed time so
     pointer-event rate cannot change the outcome either way */
  const now=clock,dt=min(.25,max(0,now-stressT));stressT=now
  C().stress=clamp(C().stress+max(0,abs(d)-.55*dt)*(1.9+heat))
  if(C().stress>=1&&C().cast===0){ /* chain breaks: episode retry */
   C().stress=0;C().broke++;C().bendA=.25;C().bendB=.7;C().bendC=.4;C().caught=0;C().rings=0
   C().ringRef0=C().ringRef1=C().ringRef2=0
   rings.forEach(r=>r.locked=false);breakT=clock;phys('break',.16,[11,56]);save()
  }
 }
 const c1=hand(bench,rods[0].tip,()=>m.t<0,drag('bendA',d=>{C().bendB=clamp(C().bendB-d*.36)},stressCheck,()=>benchT().a),.19)
 const c2=hand(bench,rods[1].tip,()=>m.t<0,drag('bendB',d=>{C().bendC=clamp(C().bendC+d*.3)},stressCheck,()=>benchT().b),.19)
 const c3=hand(bench,rods[2].tip,()=>m.t<0,drag('bendC',d=>{C().bendA=clamp(C().bendA-d*.22)},stressCheck,()=>benchT().c),.19)
 c1.view={camera:[-3,2.4,3.8],aim:[-2.2,1.7,0],angle:44}
 c3.view={camera:[3,2.4,3.8],aim:[2.2,1.7,0],angle:44}
 mounts.cast=castObj.clone()
 const presentCast=delivery(p,castObj,.72,.55)
 earnHand(bench,castObj,'cast',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  benchBeacon(k)
  if(Math.hypot(s.x-11,s.z-56)>30&&inspect!==bench)return
  const T3=benchT()
  beadRods[0](c.bendA,T3.a,true,rings[0].locked);beadRods[1](c.bendB,T3.b,true,rings[1].locked);beadRods[2](c.bendC,T3.c,true,rings[2].locked)
  c.stress=clamp(c.stress-dt*.045)
  rods.forEach((r,i)=>{
   const v=c[rodKeys[i]]
   const snap=clamp(1-(clock-breakT)/.8)
   r.rod.rotation.z=(v-.5)*1.15+snap*sin(clock*40+i)*.12
   r.rod.children.forEach((sgm,seg)=>{sgm.rotation.z=(v-.5)*seg*.16})
  })
  needle.rotation.z=2.2-c.stress*4.4
  rings.forEach((r,i)=>{
   if(r.locked)r.ringM.rotation.z=0
   else r.ringM.rotation.z=ringAngle(i) /* visual and judgement are one angle */
   r.marker.material=c.cast>=1||clock<ringCool[i]?dormantG:amberG
   r.g.position.y=1.34+sin(clock*2+i)*.02
  })
  benchGauge(k,m.dwellFrac)
  if(c.stress>.72&&c.cast===0&&clock-(bench._creak||0)>1.4){bench._creak=clock;phys('creak',.06,[11,56])}
  const crack=m.rel*.9+m.dwellFrac*.14
  lidL.position.x=-.62-crack;lidR.position.x=.62+crack
  castObj.visible=c.cast<2;presentCast(m.rel)
 })
}

/* ================= 2280 — observation archive + tracking mini-game =================
   Future: sliding panels, touch surfaces, no exposed gears.
   Parts from the past seat here. The tracking mini-game inside:
   an orb moves behind sliding panels; observe, then choose. */
const archSt=station(0,0,68.5,10,5.8,PI)
archSt.camera=[0,2.7,6.8];archSt.aim=[0,1.32,0];archSt.angle=69
{
 const p=archSt.p
 S3(panel(p,archiveDark,0,1.95,-.7,9.2,4.0,.55,.24))
 for(let i=0;i<9;i++)S3(box(p,archiveDark,-4.4+i*1.1,1.95,-.4,.15,4.0,.1))
 S3(box(p,steel,0,3.85,-.38,9.2,.12,.12))
 for(const k of sides)S3(bar(p,steel,[k*.74,3.86,-.4],[k*.74,5,-.4],.055))
 S3(panel(p,archiveDark,0,4.94,-.45,1.72,.55,.14))
 label(p,0,4.94,-.36,4.1,.48,'2280')
 /* archive silhouette: tall sliding fins of unequal height, pale
    against the dark, one lit edge each — no ribs, no gears */
 for(let i=0;i<6;i++){
  const fx=-5.4+i*2.16,fh=4.6+((i*37)%3)*.9
  const fin=S3(panel(p,i%2?archiveP:archiveDark,fx,fh/2,-1.5,1.15,fh,.3,.1))
  fin.rotation.y=(i-2.5)*.045
  S3(box(p,i%2?seaG:tealG,fx+.55,fh/2,-1.32,.05,fh-.5,.05))
 }
 const sockets={},sockFlash={tide:-9,cast:-9}
 let trial=null,trialSocket=''
 for(const[key,x]of[['tide',-3.8],['cast',3.8]]){
  const g=group(p,x,1.0,.2)
  S3(panel(g,archiveDark,0,0,-.18,1.05,1.5,.34,.12))
  /* each socket wears the shape of what it holds: fan teeth for
     the harbour part, interlocked rings for the cast part */
  if(key==='tide'){
   for(let i=0;i<5;i++){const t=S3(panel(g,brassP,-.3+i*.15,.25,.1,.11,.52,.07,.03));t.rotation.z=(i-2)*.3}
   S3(mesh(g,new T.TorusGeometry(.36,.045,8,28,PI),brassP,0,.02,.1))
  }else{
   S3(mesh(g,new T.TorusGeometry(.3,.06,8,28),bronze,0,.25,.12))
   const recess=S3(mesh(g,new T.TorusGeometry(.3,.06,8,28),steel,0,.25,.12))
   recess.rotation.y=PI/2;recess.scale.x=.24
  }
  cradle(g,0,.25,.12,steel)
  const strip=box(g,key==='tide'?tealG:amberG,0,-.45,.05,.5,.06,.05);strip.castShadow=false
  mounted(g,key,mounts[key],.25,key==='tide'?.24:.65,.88,c=>c[key]===3)
  sockets[key]={g,strip}
  const sh=hand(archSt,g,()=>C()[key]!==3&&(C()[key]===2||!!C().sel||!!s.ch2.sel),(h)=>{
   if(h.used)return;h.used=true
   if(C().sel===key&&C()[key]===2){sockFlash[key]=-9;C()[key]=3;C().sel='';phys('clunk',.12,[0,68.5])}
   else if(C().sel==='spare'){
    const near=key==='tide'
    C().spareFit|=near?1:2;sockFlash[key]=clock
    trialSocket=key
    if(!trial){trial=mounts.spare.clone();trial.scale.setScalar(.9);p.add(trial)}
    trial.position.x=x
    phys(near?'fitNear':'fitDead',.12,[0,68.5])
    note3(near?'Nearly. It shudders in the teeth and will not seat. Wrong by one.':
     'Dead against the rings. Whatever it was made for, it was not this.',7,()=>inspect===archSt&&C().sel==='spare')
   }
   else if(C().sel||s.ch2.sel){phys('reject',.1,[0,68.5]);sockFlash[key]=clock}
   else phys('hollow',.09,[0,68.5])
   save()
  },.18);sh.view={camera:[x*.8,1.6,3.6],aim:[x,1.0,0],angle:44}
 }
 for(const ry of[1.58,3.42]){S3(bar(p,steel,[-2.9,ry,.5],[2.9,ry,.5],.04))
  S3(box(p,seaG,0,ry+(ry<2?-.12:.12),.42,5.8,.04,.04))}
 S3(pipe(p,copperP,[[-3.8,1.0,.05],[-2.4,.7,-.1],[-.6,1.05,.3]],.04))
 S3(pipe(p,copperP,[[3.8,1.0,.05],[2.4,.7,-.1],[.6,1.05,.3]],.04))
 S3(pipe(p,brassP,[[0,1.7,.3],[0,2.6,-.12],[0,3.45,.12]],.035))
 for(const bx of[-2.9,0,2.9]){S3(panel(p,archiveP,bx,2.0,-.42,2.6,3.4,.12,.12))
  S3(box(p,ironP,bx-1.3,2.0,-.34,.09,3.4,.07));S3(box(p,ironP,bx+1.3,2.0,-.34,.09,3.4,.07))}
 /* sliding observation panels + tracked orb */
 const panels3=[],orb=mesh(p,new T.IcosahedronGeometry(.26,1),amber,0,2.5,.28)
 orb.name="observation sphere"
 // A late crossing left the archive with two rails. The lower carriage
 // repeats the journey out of phase. It has no sphere to conceal.
 const echo=late?group(p,0,2.02,.92):null
 if(echo){
  for(const y of [1.91,2.13])S3(bar(p,steel,[-2.42,y,.83],[2.42,y,.83],.028))
  mesh(echo,new T.TorusGeometry(.155,.029,7,24),seaG)
  for(const k of sides)box(echo,archiveP,k*.18,0,-.03,.075,.31,.078)
 }
 let trackPhase=0,trackTarget=C().track===2?1+Math.round(C().trackRef/.16):1,shuffling=0
 if(C().track===1)C().track=0 /* reload mid-shuffle: watch it again, no free guess */
 for(let i=0;i<3;i++){
  const g=group(p,-1.7+i*1.7,2.5,.55)
  const slab=panel(g,archiveDark,0,0,0,1.45,1.7,.14,.1)
  box(g,archiveP,-.36,0,.09,.05,1.55,.04);box(g,archiveP,.36,0,.09,.05,1.55,.04)
  box(g,i===1?tealG:seaG,0,.55,.09,.9,.045,.04)
  box(g,darkP,-.68,0,.09,.08,1.7,.06);box(g,darkP,.68,0,.09,.08,1.7,.06)
  box(g,darkP,0,.8,.09,1.45,.08,.06);box(g,darkP,0,-.8,.09,1.45,.08,.06)
  box(g,i===1?tealG:seaG,0,-.65,.1,.7,.06,.05)
  for(const ry of[-.92,.92])mesh(g,new T.CylinderGeometry(.07,.07,.1,10),steel,0,ry,-.02).rotation.x=PI/2
  panels3.push({g,slab,i})
  const ph=hand(archSt,g,()=>C().arch===0&&C().gate&&C().track<2,(h)=>{
   if(h.used)return;h.used=true
   if(C().track===0){C().track=1;C().trackTry++;shuffling=clock;phys('shutter',.1,[0,68.5])}
   else if(clock-shuffling<5.0){phys('reject',.07,[0,68.5])}
   else{
    if(i===trackTarget){C().track=2
     C().trackRef=(trackTarget-1)*.16 /* where it hid sets the reference */
     phys('ring',.1,[0,68.5])}
    else{C().track=1;C().trackTry++;shuffling=clock;phys('reject',.11,[0,68.5])}
   }
   save()
  },.17);ph.view={camera:[0,2.9,4.0],aim:[0,2.5,0],angle:44}
 }
 const ratePad=panel(p,archiveDark,-1.7,.45,.55,1.7,.85,.2,.1);ratePad.rotation.x=-.5
 const rateStrip=box(p,dormantG,-1.7,.71,.68,1.25,.06,.05);rateStrip.rotation.x=-.5;rateStrip.castShadow=false
 const obsPad=panel(p,archiveDark,1.7,.45,.55,1.7,.85,.2,.1);obsPad.rotation.x=-.5
 const obsStrip=box(p,dormantG,1.7,.71,.68,1.25,.06,.05);obsStrip.rotation.x=-.5;obsStrip.castShadow=false
 /* archive scale: sliding stack rows flanking, floor light seams */
 for(const sx of[-5.6,5.6])for(let r=0;r<3;r++){
  S3(panel(p,r%2?archiveP:archiveDark,sx,2.1,-.5-r*.55,1.5,4.2,.4,.14))
  for(let sh=0;sh<5;sh++)S3(box(p,sh%2?tealG:seaG,sx,.65+sh*.78,-.24-r*.55,1.15,.05,.05))
 }
 for(let i=0;i<6;i++)S3(box(p,i%2?tealG:seaG,-3.75+i*1.5,.015,1.5,1.1,.03,.09))
 const archGauge=gaugeArc(p,-4.55,2.0,.42,seaG,'col','arch')
 pressureLine(p,-3.8,2.7,.28,'coast','1916',[-3.8,1.5,.05])
 pressureLine(p,3.8,2.7,.28,'bench','1947',[3.8,1.5,.05])
 const archBeacon=beacon(p,0,5.43,-.4,seaG,'arch')
 const beadRate=axisBead(p,-2.85,.55,.75,tealG,true,'seam')
 const beadObs=axisBead(p,2.85,.55,.75,amberG,true,'seam')
 cradle(p,0,3.7,.2,steel)
 const archObj=group(p,0,3.7,.2)
 bar(archObj,steel,[0,-.55,0],[0,.55,0],.06)
 for(let i=0;i<3;i++){const t=mesh(archObj,new T.TorusGeometry(.3-i*.06,.05,8,32),i%2?tealG:bronze,0,-.3+i*.3,0);t.rotation.x=PI/2}
 mesh(archObj,new T.IcosahedronGeometry(.13,1),cold,0,.62,.05)
 mounts.arch=archObj.clone()
 const presentArch=delivery(p,archObj,.26,1.5)
 const lidL=panel(p,archiveP,-.62,3.7,.38,1.05,.95,.12,.08),lidR=panel(p,archiveP,.62,3.7,.38,1.05,.95,.12,.08)
 for(const lid of[lidL,lidR]){box(lid,seaG,0,0,.08,.05,.9,.04);box(lid,archiveDark,0,.42,.08,1.0,.06,.05);box(lid,archiveDark,0,-.42,.08,1.0,.06,.05)}
 const seated=()=>C().tide===3&&C().cast===3
 const coh=()=>{const T3=archT();return coherenceOf([[C().rate,T3.rate],[C().obs,T3.obs]],
  .55*(C().rate-T3.rate)*(C().obs-T3.obs))}
 cohReg.arch=coh
 const m=releaseMachine(archSt,()=>C().arch===0&&seated()&&C().track===2&&coh()>releaseThreshold,()=>{
  C().arch=1;if(!C().relOrder.includes('a'))C().relOrder+='a'
  C().bendB=clamp(C().bendB+.045+.061*lag) /* the archive's release knocks the bench */
  recoils.bench=clock+1
 },C().arch>=1,[0,68.5])
 /* pads answer only once the past is seated in them */
 const cR=hand(archSt,ratePad,()=>seated()&&m.t<0,drag('rate',d=>{C().obs=clamp(C().obs-d*.3)},null,()=>archT().rate,'tickSoft'),.19)
 const cO=hand(archSt,obsPad,()=>seated()&&m.t<0,drag('obs',d=>{C().rate=clamp(C().rate+d*(.22+.19*lag))},null,()=>archT().obs,'tickSoft'),.19)
 cR.view={camera:[-2.8,1.8,3.8],aim:[-1.7,.8,0],angle:44}
 cO.view={camera:[2.8,1.8,3.8],aim:[1.7,.8,0],angle:44}
 earnHand(archSt,archObj,'arch',2)
 updates.push(dt=>{
  const c=C(),k=coh()
  archBeacon(k)
  if(Math.hypot(s.x,s.z-68.5)>30&&inspect!==archSt)return
  const T3=archT(),armed=seated()
  beadRate(c.rate,T3.rate,armed);beadObs(c.obs,T3.obs,armed,c.track===2)
  rateStrip.material=armed?tealG:dormantG;obsStrip.material=armed?amberG:dormantG
  sockets.tide.strip.material=clock-sockFlash.tide<.7?amberG:tealG
  sockets.cast.strip.material=clock-sockFlash.cast<.7?tealG:amberG
  if(trial){
   const t=clock-sockFlash[trialSocket]
   trial.visible=t<.82&&inspect===archSt&&c.sel==='spare'
   if(trial.visible){
    const near=trialSocket==='tide',seat=smooth(t/.2)-smooth((t-.47)/.35)
    trial.position.y=1.26-.3*(1-seat)
    trial.position.z=1.26-seat*(near?.79:.48)
    trial.rotation.z=near?.095*sin(48*t)*seat:0
   }
  }
  /* orb path: visible before shuffle, hidden during, target fixed by phase */
  if(c.track===1&&clock-shuffling<5.0){
   trackPhase=(clock-shuffling)/5.0
   let sd3=7919+C().trackTry*104729;const rr3=()=>((sd3=Math.imul(sd3,1664525)+1013904223>>>0)/4294967296)
   const stops=[1];for(let q=0;q<4;q++){let nx=Math.floor(rr3()*3);if(nx===stops[q])nx=(nx+1+Math.floor(rr3()*2))%3;stops.push(nx)}
   trackTarget=stops[stops.length-1]
   const along=phase=>{
    const seg=min(3,Math.floor(phase*4)),fr=phase*4-seg
    return -1.7+(stops[seg]+(stops[seg+1]-stops[seg])*smooth(fr))*1.7
   }
   // The last transfer must be observable before the shutter conceals it.
   orb.visible=true
   orb.position.z=1.02-.82*smooth((trackPhase-.94)/.06)
   orb.position.x=along(trackPhase)
   if(echo)echo.position.x=along(max(0,trackPhase-.08-.15*lag))
  }else{
   orb.visible=c.track!==1||c.arch>=1
   orb.position.z=c.track===2?1.4:.98
   orb.position.x=-1.7+(c.track===2?trackTarget:1)*1.7
   if(echo)echo.position.x=0
  }
  orb.position.y=2.5+sin(clock*2.4)*.07
  orb.scale.setScalar(.85+k*.4)
  panels3.forEach((pn,i)=>{
   const slide=c.track===1&&clock-shuffling<5.0?sin(trackPhase*PI*6+i*2.1)*.34:0
   pn.g.position.x=-1.7+i*1.7+slide
   pn.slab.position.z=c.track===2&&i===trackTarget?.42:0
  })
  archGauge(k,m.dwellFrac)
  ratePad.position.y=.45-c.rate*.14;obsPad.position.y=.45-c.obs*.14
  const crack=m.rel*.9+m.dwellFrac*.14
  lidL.position.x=-.62-crack;lidR.position.x=.62+crack
  archObj.visible=c.arch<2;presentArch(m.rel)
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
 S3(panel(p,ironP,0,1.8,-.55,4.6,3.6,.45,.16))
 const door=panel(p,workshopDark,0,1.7,.32,3.4,3.2,.14,.08)
 box(door,ironP,-1.62,0,.09,.14,3.2,.09);box(door,ironP,1.62,0,.09,.14,3.2,.09);box(door,ironP,0,1.52,.09,3.4,.14,.09);box(door,ironP,0,-1.52,.09,3.4,.14,.09)
 for(let i=0;i<3;i++)box(door,darkP,0,-.8+i*.8,.1,3.0,.15,.06)
 /* no glow, no label: scratches where something heavy was dragged,
    and a seam that only reads as a seam up close */
 for(let i=0;i<4;i++){const sc=box(door,steel,-1.1+i*.7,-1.35,.1,.5,.025,.02);sc.rotation.z=.12-i*.05;sc.castShadow=false}
 box(door,darkP,0,0,.1,.035,3.0,.03).castShadow=false
 const pivot=group(p,0,3.35,0)
 const arm=group(pivot,0,0,0)
 bar(arm,steel,[0,0,0],[0,-2.15,0],.045)
 const bob=mesh(arm,new T.CylinderGeometry(.42,.42,.24,24),bronze,0,-2.15,0);bob.rotation.x=PI/2
 mesh(arm,new T.IcosahedronGeometry(.13,1),amber,0,-1.2,.1)
 for(const k of sides){S3(panel(p,ironP,k*1.85,1.7,-.1,.34,3.4,.34,.1));S3(box(p,k<0?tealG:amberG,k*1.85,3.2,.12,.09,.4,.06))}
 S3(bar(p,bronze,[-1.85,.32,.25],[1.85,.32,.25],.04))
 const nookLight=box(p,amberG,0,3.32,.1,2.6,.06,.06);nookLight.castShadow=false;nookLight.visible=false
 const weightGauge=gaugeArc(p,0,.95,.42,amberG,'arc')
 const beadBal=axisBead(p,-1.35,.95,.5,amberG,true,'plumb')
 // The releasable mass hangs under a pair of jaws, separate from the bob.
 const carriage=group(p,1.31,2.4,.1)
 const shoe=panel(carriage,brassP,0,-.26,0,.87,.1,.86,.03)
 S3(bar(p,ironP,[1.31,1.6,-.1],[1.31,3.32,-.1],.09))
 const jaws=sides.map(k=>panel(carriage,steel,k*.12,.27,.02,.16,.25,.2,.03))
 const weightObj=group(p,1.31,2.4,.08)
 mesh(weightObj,new T.CylinderGeometry(.3,.36,.42,18),bronze)
 mesh(weightObj,new T.TorusGeometry(.17,.045,8,24),steel,0,.3,0)
 mounts.weight=weightObj.clone()
 const open3=()=>C().tide>=1||C().cast>=1
 const balCoh=()=>clamp(1-abs(C().bal-.62)*3.2)
 const m=releaseMachine(weightSt,()=>C().weight===0&&open3()&&C().latch>=3&&balCoh()>workingThreshold,()=>{C().weight=1},C().weight>=1,[3.6,61])
 let balTravel=0,swingPhase=0,latchCool=0
 const swingAngle=()=>sin(clock*1.9+swingPhase)*(.12+.5*abs(C().bal-.62))
 const cB=hand(weightSt,bob,()=>C().weight===0&&open3()&&m.t<0,drag('bal',d=>{balTravel+=abs(d)
  if(balTravel>.09){balTravel=0;C().latch=max(0,C().latch-1)}},null,()=>.62),.19)
 cB.view={camera:[0,2.0,4.2],aim:[0,1.6,0],angle:44}
 const latchObj=group(p,1.35,.95,.35)
 S3(panel(latchObj,darkP,0,0,-.15,.7,.9,.3,.1))
 const catchRing=mesh(latchObj,new T.TorusGeometry(.2,.05,8,24),brassP,0,.12,.08)
 const cL=hand(weightSt,latchObj,()=>C().weight===0&&open3()&&m.t<0&&C().latch<3,(h)=>{
  if(h.used||m.t>=0||C().latch>=3)return;h.used=true
  if(clock<latchCool){phys('hollow',.07,[3.6,61]);return}
  /* judged on the arm's true angle, the thing the eye sees */
  if(abs(swingAngle())<.035&&balCoh()>workingThreshold){C().latch++;phys('detent',.13,[3.6,61]);if(C().latch>=3)phys('ring',.11,[3.6,61])}
  else{C().latch=0;swingPhase+=1.9;latchCool=clock+.9;phys('reject',.11,[3.6,61])}
  save()
 },.17)
 cL.view={camera:[1.8,1.5,3.6],aim:[1.35,.95,0],angle:44}
 const eW=earnHand(weightSt,weightObj,'weight',2)
 if(eW)eW.view={camera:[1.8,2.1,3.8],aim:[1.31,2,0],angle:44}
 let creakT=0
 updates.push(dt=>{
  const c=C(),open=open3()
  /* the door pockets sideways into the wall, never floats beside it */
  const dx=open?2.45:0;door.position.x+=(dx-door.position.x)*min(1,dt*2.6)
  door.position.z=.32-Math.abs(door.position.x)/2.45*.5
  door.visible=!open||m.rel<1
  nookLight.visible=open&&c.weight<2
  arm.rotation.z=swingAngle()
  bob.position.y=-1.55-c.bal*1.05
  beadBal(c.bal,.62,open)
  weightGauge(balCoh()*(c.latch/3*.5+.5),m.dwellFrac)
  if(open&&c.weight===0&&abs(swingAngle())<.02&&clock-creakT>3.3){creakT=clock;phys('creak',.045,[3.6,61])}
  catchRing.rotation.x=-.38*c.latch
  weightObj.visible=open&&c.weight<2
  carriage.position.y=2.4-.37*smooth(m.rel*1.4)
  jaws.forEach((jaw,i)=>jaw.position.x=sides[i]*(.12+.23*smooth((m.rel-.5)*3)))
  weightObj.position.y=carriage.position.y
  weightObj.position.z=.08+.47*smooth((m.rel-.7)/.3)
  shoe.position.z=weightObj.position.z-.1
  weightObj.rotation.y=(1-m.rel)*.65
 })
}

/* ================= hidden west niche: the spare =================
   Mirror of the counterweight spur, no label, no glow: a harbour-
   teal locker door with a seam, drip stain and drag scratches. It
   answers only once an era mechanism has been released — the same
   understanding that opens the east nook. Inside, a spare interlock:
   fan teeth on a cracked ring, one tooth bent. It nearly fits the
   harbour socket, is dead in the cast socket, and seats grudgingly
   where the counterweight would — an alternative way to hold the
   chain once, for whoever finds it first. */
const spareSt=station(-3.6,0,61,5.5,4.6,PI/2)
spareSt.camera=[0,2.2,6.2];spareSt.aim=[0,1.5,0];spareSt.angle=50
{
 const p=spareSt.p
 S3(panel(p,harbourDark,0,1.8,-.55,4.6,3.6,.45,.16))
 for(let i=0;i<5;i++)S3(box(p,harbourP,-1.8+i*.9,1.8,-.3,.14,3.6,.08))
 const door=panel(p,harbourP,0,1.7,.32,3.4,3.2,.14,.08)
 box(door,harbourDark,-1.62,0,.09,.14,3.2,.09);box(door,harbourDark,1.62,0,.09,.14,3.2,.09)
 box(door,harbourDark,0,1.52,.09,3.4,.14,.09);box(door,harbourDark,0,-1.52,.09,3.4,.14,.09)
 for(let i=0;i<3;i++)box(door,harbourDark,0,-.8+i*.8,.1,3.0,.15,.06)
 for(let i=0;i<6;i++)box(door,steel,-1.45+i*.58,1.38,.11,.05,.05,.04) /* rivet row */
 for(let i=0;i<4;i++){const sc=box(door,steel,1.1-i*.7,-1.35,.1,.5,.025,.02);sc.rotation.z=-.1+i*.05;sc.castShadow=false}
 box(door,darkP,-.4,0,.1,.035,3.0,.03).castShadow=false /* the seam, off-centre */
 const stain=box(door,harbourDark,.9,.6,.1,.34,1.7,.02);stain.castShadow=false /* drip stain */
 for(const k of sides){S3(panel(p,ironP,k*1.85,1.7,-.1,.34,3.4,.34,.1));S3(box(p,k<0?amberG:tealG,k*1.85,3.2,.12,.09,.4,.06))}
 const nicheLight=box(p,tealG,0,3.05,.05,2.4,.06,.06);nicheLight.castShadow=false;nicheLight.visible=false
 S3(pipe(p,copperP,[[1.85,.4,.2],[1.2,.15,.45],[.4,.3,.4]],.035))
 /* interior: shelf, cradle, the spare itself */
 S3(box(p,ironP,0,.28,-.05,3.2,.1,.9))
 S3(box(p,harbourP,0,1.7,-.34,3.0,2.9,.08))
 S3(box(p,dormantG,0,.36,.42,3.0,.045,.045))
 for(const k of sides)S3(bar(p,ironP,[k*1.4,.28,-.3],[k*1.4,-.3,-.3],.04))
 cradle(p,0,1.05,.15,harbourDark)
 const spareObj=group(p,0,1.08,.15);spareObj.scale.setScalar(1.45)
 mesh(spareObj,new T.TorusGeometry(.36,.07,6,6,PI*1.7),ironP).rotation.z=.4 /* cracked hex ring */
 mesh(spareObj,new T.TorusGeometry(.36,.07,6,6,PI*.42),ironP,.03,-.02,0).rotation.z=PI*1.62
 for(let i=0;i<5;i++){const t=panel(spareObj,i===3?copperP:brassP,-.3+i*.15,.34,0,.11,.5,.07,.03)
  t.rotation.z=(i-2)*.3+(i===3?.34:0)} /* one tooth bent out of true */
 mesh(spareObj,new T.IcosahedronGeometry(.1,1),dormantG,0,.62,.04)
 mounts.spare=spareObj.clone()
 const openSpare=()=>C().tide>=1||C().cast>=1
 const dH=hand(spareSt,door,()=>!C().niche,(h)=>{
  if(h.used)return;h.used=true
  if(openSpare()){C().niche=1;phys('slide',.13,[-3.6,61]);setTimeout(()=>phys('clunk',.11,[-3.6,61]),420)}
  else phys('hollow',.09,[-3.6,61])
  save()
 },.2);dH.view={camera:[0,2.0,4.4],aim:[0,1.6,0],angle:46}
 const sH=hand(spareSt,spareObj,()=>C().niche&&C().spare===0,(h)=>{
  if(h.used)return;h.used=true
  C().spare=2;select3('spare');phys('clunk',.12,[-3.6,61])
  note3('A spare interlock. Nearly the harbour shape. Nearly is a kind of information.',7,()=>C().spare===2)
  save()
 },.18);sH.view={camera:[0,1.6,3.8],aim:[0,1.05,0],angle:44}
 let dripT=0
 updates.push(dt=>{
  const c=C()
  const dx=c.niche?-2.45:0;door.position.x+=(dx-door.position.x)*min(1,dt*2.6)
  door.position.z=.32-Math.abs(door.position.x)/2.45*.5
  door.visible=!c.niche||c.spare<2
  nicheLight.visible=!!c.niche&&c.spare<2
  spareObj.visible=c.spare<2
  spareObj.rotation.y=sin(clock*.4)*.08
  if(c.niche&&c.spare===0&&clock-dripT>4.7&&Math.hypot(s.x+3.6,s.z-61)<12){dripT=clock;phys('drip',.05,[-3.6,61])}
 })
}

/* ================= platform lock + glimpse of now =================
   The station as it should be, behind a time veil: bench, board,
   clock at 03:17, no train. Seat the archive part and the ash key,
   then tension the mechanical chain in the order the eras taught.
   Wrong order breaks the chain; retry. Completion rebuilds a
   section of platform. Its clock is still a minute behind. */
const platSt=station(0,0,74.5,11,6.2,PI)
platSt.camera=[0,2.72,4.6];platSt.aim=[0,1.54,0];platSt.angle=66
let trainLights,veilMat,veilTex,secondHand,boardMesh,benchCard
{
 const p=platSt.p
 /* platform glimpse behind veil */
 S3(box(p,slateP,0,.3,-2.2,11,.6,3.4)).castShadow=false
 for(let i=0;i<9;i++)S3(box(p,i%2?amberG:dimG,-4.8+i*1.2,.62,-.62,.7,.05,.08))
 const canopy=S3(panel(p,darkP,0,4.6,-2.4,11,.3,3.6,.12))
 for(let i=0;i<9;i++)S3(box(p,ironP,-4.8+i*1.2,4.42,-2.4,.14,.14,3.6))
 for(let i=0;i<5;i++)S3(box(p,i%2?amberG:tealG,-3.6+i*1.8,4.4,-.75,.5,.06,.06))
 for(const lx of[-4.6,4.6]){S3(bar(p,ironP,[lx,.6,-1.1],[lx,3.1,-1.1],.05))
  S3(mesh(p,new T.IcosahedronGeometry(.13,1),amber,lx,3.25,-1.1))}
 for(const k of[-4.6,-1.6,1.6,4.6])S3(bar(p,ironP,[k,.6,-3.6],[k,4.5,-3.6],.07))
 const board=S3(panel(p,ironP,0,3.7,-3.55,4.6,1.0,.16,.08))
 boardMesh=label(p,0,3.7,-3.42,4.2,.62,'03:17')
 const benchG=group(p,-2.8,1.0,-2.6)
 S3(box(benchG,brassP,0,.25,0,2.2,.12,.55));S3(box(benchG,brassP,0,.75,-.28,2.2,.5,.1))
 benchCard=group(benchG,.42,.5,-.12) /* left behind, unresolved */
 benchCard.rotation.set(-.32,.35,0) /* propped against the bench back */
 const card=box(benchCard,boneP,0,0,0,.58,.4,.02);card.castShadow=false
 box(benchCard,scarfRed(),0,0,.014,.58,.035,.006).castShadow=false
 for(const x of[-.04,.04])box(benchCard,scarfRed(),x,0,.014,.025,.4,.006).castShadow=false
 box(benchCard,amberG,.19,.12,.014,.11,.09,.006).castShadow=false /* stamp, unfranked */
 // The paper is on her side of the glass, even after we have seen it.
 const seenLetter=benchCard.clone()
 benchG.add(seenLetter)
 seenLetter.rotation.x=-.57
 benchCard.visible=seenLetter.visible=false
 for(const k of sides)S3(box(benchG,ironP,k*.95,-.1,0,.12,.6,.5))
 const clockG=group(p,4.14,3.4,-3.5)
 S3(mesh(clockG,new T.TorusGeometry(.55,.07,8,40),brassP))
 S3(mesh(clockG,new T.CircleGeometry(.5,32),boneP,0,0,.02)).castShadow=false
 for(let i=0;i<12;i++){const a=i/12*PI*2;S3(box(clockG,ironP,sin(a)*.42,cos(a)*.42,.05,.035,.09,.02)).rotation.z=-a}
 const minuteHand=group(clockG),hourHand=group(clockG)
 for(const [pivot,angle,length,width] of [[hourHand,(3+17/60)*PI/6,.27,.055],[minuteHand,17*PI/30,.42,.035]]){
  bar(pivot,ironP,[0,0,.06],[sin(angle)*length,cos(angle)*length,.06],width)
 }
 secondHand=group(clockG,0,0,.1);bar(secondHand,amberG,[0,-.12,0],[0,.44,0],.016)
 // The same folds, seen on paper that has lived through a different
 // crossing. The wash follows the individual timeline across every crease.
 function weatherPaper(other){
  other.name='Weathered fold'
  const stain=tile(256,128,(ctx,w,h)=>{
   ctx.fillStyle='#e7c495';ctx.fillRect(0,0,w,h)
   for(let x=0;x<w;x++){
    const y=h-25+3*sin(x*.15)+5*sin(x*.043)
    if(wet){
     ctx.fillStyle='#65858a';ctx.fillRect(x,y,1,h)
     ctx.fillStyle='#314954';ctx.fillRect(x,y,1,2)
    }
    const ash=(hot?87:49)-.19*x+6*cos(x*.11)+2*sin(x*.83)
    ctx.fillStyle='#995633';ctx.fillRect(x,0,1,ash+6)
    ctx.fillStyle='#382727';ctx.fillRect(x,0,1,ash)
   }
   if(late){
    ctx.fillStyle='#407c80'
    for(let x=0;x<w;x++)ctx.fillRect(x,h-22-.27*abs(x-128),1,3)
   }
  })
  for(const face of other.children){
   const pos=face.geometry.attributes.position,uv=[]
   for(let i=0;i<pos.count;i++)uv.push(.5-pos.getX(i),pos.getY(i)/.43)
   face.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   face.material.map=stain
  }
 }
 // Build the passenger only when she can be seen.
 const secondBell=6.7
 let traveller,expression,visitor
 function platformPose(walk,beat,lit){
  if(!traveller){
   traveller=passenger(p)
   expression=passengerPortrait(traveller.head)
   window.meridianBoat?.(traveller.palm,.27)
  }
  const {root,head,pose}=traveller
  // Her eyes move before she turns. The sound and her reaction share the
  // same clock, so the change of focus still reads with sound switched off.
  const cue=secondBell
  const look=passage(cue+.08,cue+.22),turn=passage(cue+.18,cue+.74)
  const surprise=passage(cue+.12,cue+.46)-.24*passage(cue+.78,cue+1.58)
  const breath=passage(cue+.27,cue+.61)-.33*passage(cue+.83,cue+1.6)
  const smile=passage(4.65,5.64)*(1-passage(cue+.12,cue+.43))
  pose(walk,beat,lit,clock,turn)
  root.position.set(1.9-walk*3.4,.6,-1.82+.32*walk-.43*lit)
  root.rotation.y=-PI*.5+beat*(PI*.5+.17)+lit*.09
  // She sees her father before her shoulders follow, then offers the ticket.
  const glance=smooth((walk-.52)/.4)
  const nod=sin(PI*passage(4.86,5.91))
  head.rotation.set(.21*(1-glance)-.07*beat+.17*lit+.106*nod+.147*turn+.012*sin(clock*1.92),
    .85*(glance-beat)+.10*beat+.115*lit-.335*turn+.018*sin(clock*.68),.09*beat-.20*lit+.15*turn+.021*sin(clock*.84))
  // Avoid an idle blink masking the instant her eyes change direction.
  expression(clock,smile,surprise,look-.33*turn,breath,passage(cue-.39,cue-.1)-passage(cue+.85,cue+1.26))
  if(transit<cue-.29)return
  if(!visitor){
   visitor=traveller.reachingArm(p)
   const other=window.meridianBoat?.(visitor.seat,.27)
   if(other)weatherPaper(other)
  }
  const extend=passage(cue-.29,cue+.51)
  visitor.elbow.position.set(-1.89+.166*extend,1.5+.29*extend+.003*extend*sin(clock*1.92),-1.155-.114*extend)
  visitor.elbow.rotation.set(1.02-.97*extend,2.34+.10*extend,0,'YXZ')
  visitor.wrist.rotation.x=-visitor.elbow.rotation.x+.04
 }
 // The same eight-window coastal unit from the viaduct, seen from the
 // platform side. Its dark sixth window is empty. She is on the platform.
 const coach=group(p,-7.5,.2,-5.1)
 const paint=plain(0x074750,.35,.46,texSmooth)
 // Amber cabin lighting behind wet, divided panes. Keep it below the
 // luminance of the folded paper in the foreground.
 const glazing=tile(256,192,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  for(const [t,col]of [[0,'#514133'],[.1,'#ffda9b'],[.17,'#a47a4a'],[.44,'#78553a'],[1,'#202431']])g.addColorStop(t,col)
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#202c32';ctx.fillRect(0,26,w,6)
  ctx.fillRect(39,0,6,h);ctx.fillRect(209,0,6,h)
  for(let i=0;i<320;i++){
   ctx.fillStyle=i%3?'#271f2038':'#ffc67c47'
   ctx.fillRect(i*37%253,i*i*31%191,1+i%2,1+i%14)
  }
 })
 const windowLight=new T.MeshBasicMaterial({map:glazing,toneMapped:false})
 const enamel=plain(0x94a9af,.38,.47,texSmooth)
 panel(coach,enamel,-3.91,1.52,0,7.82,2.09,2.08,.18)
 box(coach,paint,-3.91,.75,0,7.78,.32,2.13)
 box(coach,darkP,-3.91,2.64,0,6.74,.17,1.58)
 box(coach,paint,-4.12,2.365,1.048,7.03,.147,.02)
 box(coach,darkP,-4.12,1.82,1.048,7.03,.71,.02)
 for(const y of [1.3,2.218])box(coach,brassP,-4.12,y,1.078,7.03,.028,.034)
 for(let i=0;i<8;i++){
  const x=-7.43+(i+.5)*6.41/8
  if(i===1||i===6){
   for(const k of sides){
    box(coach,paint,x+k*.2,1.56,1.08,.385,1.71,.04)
    box(coach,archiveDark,x+k*.2,1.83,1.11,.246,.49,.03)
   }
  }else{
   box(coach,ironP,x,1.85,1.06,.69,.61,.02)
   box(coach,i===5||!i?archiveDark:windowLight,x,1.85,1.07,.62,.52,.026)
   box(coach,darkP,x,1.68,1.09,.58,.15,.025)
  }
 }
 for(const x of [-6.6,-1.2]){
  box(coach,darkP,x,.32,0,1.47,.37,1.75)
  for(const k of sides)mesh(coach,new T.CylinderGeometry(.23,.23,.15,16),steel,x+k*.46,.23,.56).rotation.x=PI/2
 }
 panel(coach,archiveDark,-.43,1.85,1.055,.64,.58,.05,.07)
 trainLights=group(coach,.02,1.19,0)
 const lampMat=glow(0xfff3db);trainLights.userData.lampMat=lampMat
 for(const k of sides)mesh(trainLights,new T.IcosahedronGeometry(.12,1),lampMat,0,0,k*.62)
 /* tracks in the cutting: rails, sleepers, signal, catenary posts */
 for(const rz of[-5.15,-4.35])S3(bar(p,steel,[-6.5,.18,rz],[6.5,.18,rz],.045))
 for(let i=0;i<17;i++)S3(box(p,ironP,-6.4+i*.8,.08,-4.75,.5,.09,1.25))
 const sig=group(p,5.2,.6,-4.0)
 S3(bar(sig,ironP,[0,0,0],[0,2.6,0],.06));S3(panel(sig,darkP,0,2.85,0,.42,.95,.24,.08))
 S3(mesh(sig,new T.IcosahedronGeometry(.11,1),amber,0,3.08,.16))
 S3(mesh(sig,new T.IcosahedronGeometry(.11,1),seaG,0,2.66,.16))
 for(const cx of[-5.5,5.5]){S3(bar(p,ironP,[cx,.2,-5.6],[cx,5.2,-5.6],.06));S3(bar(p,ironP,[cx,5.2,-5.6],[cx*.72,5.2,-4.75],.04))}
 S3(bar(p,steel,[-5.5,5.2,-4.75],[5.5,5.2,-4.75],.018))
 for(const k of sides)S3(box(p,amberG,0,3.7+k*.41,-3.44,4.34,.027,.03))
 /* veil */
 veilTex=tile(256,256,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<90;i++){const x=trnd()*w
   const g=c.createLinearGradient(x,0,x+8,0)
   g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#cfeaff'+(trnd()<.5?'55':'2e'));g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(x,0,8,h)}
  for(let i=0;i<40;i++){c.fillStyle='#ffffff18';c.fillRect(0,trnd()*h,w,1)}
 })
 veilTex.wrapS=veilTex.wrapT=T.RepeatWrapping;veilTex.repeat.set(3,1)
 veilMat=new T.MeshBasicMaterial({map:veilTex,color:0x89dfff,transparent:true,opacity:.5,
  depthWrite:false,side:T.DoubleSide})
 const veil=mesh(p,new T.PlaneGeometry(11,5.4,24,1),veilMat,0,2.7,-.9);veil.castShadow=false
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
  S3(panel(g,d.decoy?ironP:darkP,0,0,-.2,.95,1.7,.36,.12))
  if(d.key==='lockArch'){ /* spindle silhouette */
   for(let i=0;i<3;i++)S3(box(g,bronze,0,.08+i*.24,.01,.6-i*.12,.055,.08))
   mounted(g,'arch',mounts.arch,.19,.4,.98,c=>c.lockArch)
  }else if(d.key==='lockAsh'){
   S3(mesh(g,new T.TorusGeometry(.33,.07,8,28),boneP,0,.3,.1));cradle(g,0,.3,.1,brassP)
   const ash=window.ch2Stations.lockSt.ashKey.clone()
   mounted(g,'ash',ash,.3,.36,1,c=>c.lockAsh)
  }else{ /* decoy: cracked hex ring, dust in the cradle, no wear */
   const a1=mesh(g,new T.TorusGeometry(.33,.06,6,6,PI*1.25),ironP,0,.3,.1);a1.rotation.z=.5
   const a2=mesh(g,new T.TorusGeometry(.33,.06,6,6,PI*.55),ironP,.04,.26,.1);a2.rotation.z=PI*1.45
   box(g,slateP,0,-.02,.12,.55,.09,.3).castShadow=false
   d.scratchMark=box(g,steel,.18,.52,.16,.3,.03,.02);d.scratchMark.rotation.z=-.7
   d.scratchMark.visible=!!(C().scratch&(d.x<0?1:2))
  }
  const strip=box(g,d.decoy?dormantG:d.glowM,0,-.5,.04,.48,.06,.05);strip.castShadow=false
  d.g=g;d.strip=strip;d.flash=-9
  const sh=hand(platSt,g,()=>!C().done&&(d.decoy||!C()[d.key]),(h)=>{
   if(h.used)return;h.used=true
   if(d.decoy){rejectT=clock;rejectX=d.x
    C().scratch|=d.x<0?1:2;if(d.scratchMark)d.scratchMark.visible=true
    phys('hollow',.13,[0,74.5])} /* dead metal, and now it is marked */
   else if(d.test()){d.flash=-9;d.seat();phys('clunk',.13,[0,74.5])}
   else if(C().sel==='spare'){phys('fitDead',.11,[0,74.5]);d.flash=clock
    note3('No. The spare knows its own shape, and this is not it.',7,()=>inspect===platSt&&C().sel==='spare')}
   else if(C().sel||s.ch2.sel){phys('reject',.1,[0,74.5]);d.flash=clock}
   else phys('hollow',.09,[0,74.5])
   save()
  },.18);sh.view={camera:[d.x*.75,1.8,3.8],aim:[d.x,1.25,0],angle:44}
 }
 /* counterweight socket above the chain: optional, earned in the nook */
 {
  const g=group(p,0,2.15,.15)
  S3(panel(g,darkP,0,0,-.2,.95,1.1,.36,.12))
  S3(mesh(g,new T.TorusGeometry(.3,.06,8,28),bronze,0,.08,.1))
  cradle(g,0,.08,.1,bronze)
  const slide=group(g)
  mounted(slide,'weight',mounts.weight,.24,.68,.87,c=>c.lockWeight&&c.weight===3)
  mounted(slide,'spare',mounts.spare,.33,.56,.73,c=>c.lockWeight&&c.spare===3)
  const tell=box(g,amberG,0,-.38,.04,.48,.06,.05)
  updates.push(dt=>{
   const spent=C().lockWeight&&!C().shield
   slide.position.y+=((spent?-.37:0)-slide.position.y)*min(1,dt*10)
   slide.position.x=-slide.position.y*.85
   slide.rotation.z=slide.position.y
   tell.material=spent?dimG:amberG
  })
  const wh=hand(platSt,g,()=>!C().done&&!C().lockWeight,(h)=>{
   if(h.used)return;h.used=true
   if(C().sel==='weight'&&C().weight===2){C().weight=3;C().lockWeight=1;C().shield=1;C().sel='';phys('clunk',.14,[0,74.5])}
   else if(C().sel==='spare'&&C().spare===2){C().spare=3;C().lockWeight=1;C().shield=1;C().sel=''
    phys('fitNear',.12,[0,74.5]);setTimeout(()=>phys('clunk',.14,[0,74.5]),180)
    note3('The spare seats, grudgingly. It will hold once, and only once.',7,()=>C().shield)}
   else if(C().sel||s.ch2.sel)phys(C().sel==='spare'?'fitDead':'reject',.1,[0,74.5])
   else phys('hollow',.09,[0,74.5])
   save()
  },.18)
  wh.view={camera:[0,2.5,3.9],aim:[0,2.15,0],angle:44}
 }
 /* mechanical chain: three tension levers, order taught by eras.
    Wrong order breaks the chain; the episode retries. */
 /* the order the eras taught is the order this player released
    them; levers wear era shapes, colour is only a second voice */
 const chainOrder=()=>{
  const map={c:0,b:1,a:2},out=[]
  for(const ch of C().relOrder)if(map[ch]!=null&&!out.includes(map[ch]))out.push(map[ch])
  for(const i of[0,1,2])if(!out.includes(i))out.push(i)
  return out
 }
 const levers=[]
 let chainBreakT=-9
 for(let i=0;i<3;i++){
  const g=group(p,-1.5+i*1.5,.95,.7)
  S3(panel(g,ironP,0,-.25,-.2,.8,.9,.34,.1))
  const arm=group(g,0,.1,0)
  bar(arm,steel,[0,0,0],[0,.85,0],.055)
  const knob=group(arm,0,.95,0)
  if(i===0){for(let q=0;q<5;q++){const t=panel(knob,brassP,-.16+q*.08,0,0,.06,.3,.05,.02);t.rotation.z=(q-2)*.22}
   mesh(knob,new T.IcosahedronGeometry(.07,1),tealG,0,.2,.04)}
  else if(i===1){mesh(knob,new T.TorusGeometry(.16,.05,8,24),bronze);mesh(knob,new T.TorusGeometry(.16,.05,8,24),steel).rotation.y=PI/2
   mesh(knob,new T.IcosahedronGeometry(.07,1),amberG,0,0,.05)}
  else{bar(knob,steel,[0,-.22,0],[0,.22,0],.04)
   for(let q=0;q<3;q++){const t=mesh(knob,new T.TorusGeometry(.15-q*.03,.035,8,24),bronze,0,-.12+q*.12,0);t.rotation.x=PI/2}
   mesh(knob,new T.IcosahedronGeometry(.07,1),seaG,0,.26,.04)}
  const link=mesh(g,new T.TorusGeometry(.2,.05,8,24),bronze,0,-.62,.12)
  levers.push({g,arm,link,i})
  const lh=hand(platSt,g,()=>!C().done&&C().lockArch&&C().lockAsh&&C().chain<3,(h)=>{
   if(h.used||C().chain>=3)return;h.used=true
   if(!allCoherent()){
    phys('reject',.11,[0,74.5])
    note3('The chain will not take the strain. Something along the causeway is out of tune.',7,()=>!allCoherent())
   }
   else if(i===chainOrder()[C().chain]){C().chain++;phys('chain',.12,[0,74.5])}
   else if(C().shield){C().shield=0;phys('clunk',.16,[0,74.5])}
   else{C().chain=0;C().chainBreak++;chainBreakT=clock;phys('break',.16,[0,74.5])}
   save()
  },.17);lh.view={camera:[0,1.6,3.9],aim:[0,.95,0],angle:44}
 }
 S3(bar(p,bronze,[-1.5,.33,.82],[0,.33,.82],.04));S3(bar(p,bronze,[0,.33,.82],[1.5,.33,.82],.04))
 S3(pipe(p,copperP,[[-2.9,1.25,.0],[-2.1,.7,.5],[-1.5,.4,.75]],.04))
 S3(pipe(p,copperP,[[2.9,1.25,.0],[2.1,.7,.5],[1.5,.4,.75]],.04))
 S3(pipe(p,brassP,[[0,2.15,.0],[0,1.5,.45],[0,.45,.75]],.04))
 S3(pipe(p,brassP,[[0,.45,.75],[0,1.6,.4],[0,2.35,.2]],.035))
 // Feed a small brass safe directly from the chain. Its two shutters
 // part before the key moves forward, clear of the departure board.
 const safe=group(p,1.07,2.73,.14)
 S3(bar(p,brassP,[0,2.35,.2],[1.07,2.35,.2],.08))
 S3(panel(safe,ironP,0,0,-.13,.98,1.26,.22,.06))
 for(const k of sides)S3(box(safe,brassP,0,k*.62,.06,1.12,.065,.46))
 const covers=sides.map(k=>{
  const hinge=group(safe,k*.48,0,.27)
  const leaf=panel(hinge,workshopP,-k*.24,0,0,.475,1.16,.09,.035)
  box(leaf,brassP,k*.16,0,.06,.04,1,.04)
  return hinge
 })
 const cradleKey=group(safe,0,0,.04)
 bar(cradleKey,steel,[0,.34,-.44],[0,.34,0],.08)
 const carryObj=group(cradleKey)
 mesh(carryObj,new T.OctahedronGeometry(.165),boneP)
 bar(carryObj,brassP,[0,-.5,0],[0,.12,0],.075)
 for(const y of[-.46,-.31])bar(carryObj,brassP,[0,y,0],[.2,y,0],.06)
 mesh(carryObj,new T.TorusGeometry(.19,.045,8,28),tealG,0,.28,0)
 const m=releaseMachine(platSt,()=>!C().done&&C().lockArch&&C().lockAsh&&C().chain>=3&&allCoherent(),()=>{
  C().done=1;C().carry=1
  $('caption').textContent='2361　/　THE PLATFORM'
  $('saveInfo').textContent='03:17　/　THE PLATFORM'
  note3(traveller?.palm.children.length?'She heard me. She held up the little paper boat. She’d kept it.':'She turned when I called. For one second my daughter could hear me.',12)
 },C().done>=1,[0,74.5],true)
 earnHand(platSt,carryObj,'carry',2)
 const cardHand=hand(platSt,benchCard,()=>!!C().done&&!C().envelope,(h)=>{
  if(h.used||C().envelope)return;h.used=true
  C().envelope=1;save();phys('paper',.07,[0,74.5])
  note3('An envelope, tied with string, left where she sat. The veil will not let it be opened here.',9)
 },.2);cardHand.view={camera:[-1.6,2.2,3.6],aim:[-2.4,1.5,-1.5],angle:46}
 updates.push(dt=>{
  const c=C()
  if(Math.hypot(s.x,s.z-74.5)>34&&inspect!==platSt)return
  const rej=clamp(1-(clock-rejectT)/.7)
  for(const d of sockDefs){
   if(d.decoy)d.g.position.x=d.x+(d.x===rejectX?rej*.22*Math.sign(d.x):0)
   if(d.strip&&!d.decoy)d.strip.material=clock-d.flash<.7?white:d.glowM
  }
  const snap=clamp(1-(clock-chainBreakT)/.8),order=chainOrder()
  levers.forEach((L,i)=>{
   const pulled=order.indexOf(i)<c.chain
   L.arm.rotation.z=(pulled?.85:-.15)+snap*sin(clock*38+i*2)*.14
   L.link.rotation.x=pulled?PI/2:0
   L.link.material=pulled?[tealG,amberG,seaG][i]:bronze /* tension, counted in links */
  })
  /* the glimpse is alive before it is earned: veil breathing,
     second hand turning, board flickering, a figure half-seen,
     train lights blinking far down the cutting */
  veilTex.offset.x=clock*.008;veilTex.offset.y=sin(clock*.11)*.02
  veilMat.opacity=.42-m.rel*.2+sin(clock*1.4)*.05
  secondHand.rotation.z=-clock*PI/30
  boardMesh.material.opacity=(clock%(m.rel>.9?3.1:7))>(m.rel>.9?2.86:6.82)?.3:.92
  benchCard.visible=m.rel>.82&&!c.envelope
  seenLetter.visible=m.rel>.82&&!!c.envelope
  if(m.rel>.42&&c.carry!==3)platformPose(smooth((m.rel-.42)/.54),smooth((m.rel-.86)/.135),0)
  trainLights.visible=true
  coach.position.x=-7.5+m.rel*3.4 /* approaches, stops short */
  trainLights.userData.lampMat.color.setScalar(m.rel>.25?(m.rel>.93?.55:1):.35+.3*sin(clock*2.2))
  covers.forEach((door,i)=>door.rotation.y=sides[i]*PI*.52*smooth((m.rel-.48)/.31))
  cradleKey.position.z=.04+.33*smooth((m.rel-.79)/.21)
  carryObj.visible=c.carry<2
 })
 // A through-shaft connects the winding barrel to the stopped station clock.
 // The key is the one released from the safe. Handing it over is deliberate.
 const barrel=group(p,2.9,2.82,.13)
 bar(barrel,ironP,[0,-.86,-.15],[0,0,-.15],.13)
 bar(barrel,brassP,[0,0,-.15],[1.24,.58,-3.71],.075)
 mesh(barrel,new T.CircleGeometry(.56,40),darkP)
 mesh(barrel,new T.TorusGeometry(.53,.065,8,40),brassP)
 const slotGlow=mesh(barrel,new T.TorusGeometry(.44,.024,6,36),dimG,0,0,.025)
 const winding=group(barrel,0,0,.04)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  box(winding,boneP,.376*sin(a),.376*cos(a),0,.019,.056,.024).rotation.z=-a
 }
 const keyway=carryObj.clone()
 winding.add(keyway);keyway.position.y=.01;keyway.scale.set(.64,.64,.09)
 keyway.traverse(o=>{if(o.isMesh)o.material=steel})
 const keyIn=carryObj.clone()
 keyIn.scale.setScalar(.64);winding.add(keyIn)
 const nowBoard=label(p,0,3.7,-3.42,4.2,.62,'03:18')
 const lamp=add(p,new T.PointLight(0xffd2a1,0,7),-.95,3.32,-.95)
 const duration=8.6
 let transit=0,knock=-2
 const passage=(start,end)=>smooth((transit-start)/(end-start))
 function stationView(){
  const turn=passage(0,1.6),cross=passage(1.6,4.8),step=passage(3.54,5.98)
  // Reach eye level as the smile forms. Keep both hands in the frame on
  // tablets and hold the camera still through the second strike.
  const close=passage(4.42,6.60)
  // Leave the illuminated sign in view for the clock strike. As the
  // camera passes through the veil, trade the inspection lamp for daylight.
  cam.fov=max(63-11*step-21*close,(89-12*step-22*close)/cam.aspect)
  taskLight.intensity=16-15.5*cross
  renderer.toneMappingExposure=1.21-.29*step
  cam.position.copy(platSt.point(1.97*turn-2.48*cross-.61*step,2.72+.55*turn-.24*cross-1.26*step,4.6-1.74*turn-2.05*cross-1.735*step))
  cam.lookAt(platSt.point(2.98*turn-3.51*cross-.914*step,1.54+1.32*turn+.22*cross-1.189*step-.24*sin(PI*step),-2.85*cross+.92*step))
 }
 function returnToPlatform(){
  window.stationView=stationView
  wide3=false
  note3('',0)
  transit=C().now?duration:0
  if(!C().now){
   window.ronLock.on=true
   window.ronLock.skip=()=>{transit=duration}
  }
 }
 hand(platSt,barrel,()=>C().done&&C().carry!==3,h=>{
  if(h.used)return
  h.used=true
  if(C().carry!==2||C().sel!=='carry'){knock=clock;phys('detent',.09);return}
  C().carry=3;C().sel='';phys('clunk',.11);save()
  returnToPlatform()
 },.25)
 // Reopening mid-crossing replays the crossing only. No reward is issued twice.
 if(C().done&&C().carry===3)returnToPlatform()
 updates.push(dt=>{
  const c=C()
  slotGlow.material=c.carry===2?tealG:dimG
  keyIn.visible=c.carry===3
  nowBoard.visible=false
  if(!keyIn.visible){winding.rotation.z=sin((clock-knock)*21)*.15*clamp(1-(clock-knock)*2);return}
  const last=transit
  transit=min(duration,transit+dt)
  const inserted=passage(.13,1.18),turn=passage(1.18,3.45),lit=passage(2.5,4.95)
  keyIn.position.z=.68-.58*inserted
  winding.rotation.z=-PI*2*turn
  minuteHand.rotation.z=-turn*PI/30
  hourHand.rotation.z=-turn*PI/360
  veilMat.opacity*=1-lit
  boardMesh.visible=turn<.94;nowBoard.visible=!boardMesh.visible
  lamp.intensity=lit*1.86
  coach.position.x+=8.04*passage(2.52,6.76)
  platformPose(1,1,lit)
  if(last<2.52&&transit>=2.52)phys('slide',.078)
  for(const mark of [1.18,1.94,2.34,2.78])if(last<mark&&transit>=mark)phys('detent',.08)
  for(const mark of [3.38,secondBell])if(last<mark&&transit>=mark)phys('bell',.13)
  if(!c.now&&transit>=duration){
   c.now=1
   window.ronLock.skip=null;window.ronLock.on=false
   focusStation(null);save()
  }
 })
}
/* merge tagged static decor by material within each root: every
   tagged descendant, transformed into root space. Interactive and
   animated parts are never tagged, so nothing that moves merges. */
for(const root of[way,gateSt.p,coast.p,bench.p,archSt.p,weightSt.p,spareSt.p,platSt.p,scene]){
 const byMat=new Map()
 root.updateMatrixWorld(true)
 const inv=new T.Matrix4().copy(root.matrixWorld).invert()
 root.traverse(o=>{
  if(!o.isMesh||!o.userData.st3)return
  if(root===scene&&o.parent!==scene&&![way].includes(o.parent)&&o.parent.parent!==scene&&o.parent.parent?.parent!==scene)return
  if(root!==scene&&root!==way&&way.children.includes(o))return
  if(!byMat.has(o.material.uuid))byMat.set(o.material.uuid,{mat:o.material,list:[]})
  byMat.get(o.material.uuid).list.push(o)})
 for(const{mat,list}of byMat.values()){
  if(list.length<2)continue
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
  const merged=new T.Mesh(geo,mat);merged.receiveShadow=!!mat.isMeshStandardMaterial;merged.castShadow=false
  root.add(merged);for(const o of list)o.parent.remove(o)
 }
}
/* perf: small decor never casts; panels/machinery keep their shadows */
for(const st of[gateSt,coast,bench,archSt,weightSt,spareSt,platSt])st.p.traverse(o=>{
 if(!o.isMesh||!o.geometry)return
 if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
 const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)
 if(r<.55)o.castShadow=false})
way.traverse(o=>{if(o.isMesh)o.castShadow=false})
/* far-detail LOD: at spawn the archive/platform detail was ~178 of
   655 draw calls, occluded by the gate. Small meshes (<1.1m) hide
   beyond 24m and restore exactly as logic left them; silhouettes,
   merged decor and beacons never hide, so the first frame and the
   causeway vista keep their shape. */
{
 const lodStations=[gateSt,coast,bench,archSt,weightSt,spareSt,platSt].map(st=>{
  const smalls=[]
  st.p.traverse(o=>{
   if(!o.isMesh||!o.geometry)return
   if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
   const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)
   if(r<.55)smalls.push(o)})
  return{st,x:st.p.position.x,z:st.p.position.z,smalls,far:null}})
 let lodT=0
 updates.push(dt=>{
  lodT+=dt;if(lodT<.25)return;lodT=0
  for(const L of lodStations){
   const far=Math.hypot(s.x-L.x,s.z-L.z)>24&&(typeof inspect==='undefined'||inspect!==L.st)
   if(far===L.far)continue;L.far=far
   for(const o of L.smalls){
    if(far){o.userData.lodWas=o.visible;o.visible=false}
    else if(o.userData.lodWas!==undefined){o.visible=o.userData.lodWas;delete o.userData.lodWas}
   }
  }
 })
}
/* guide: coarse work areas only, never the answer. If the chain is
   waiting on an era that has drifted out of tune, the eye says so. */
window.ch3GuideTarget=()=>{
 const c=C()
 if(!c.gate)return[-3.3,1.2,47.4]
 if(c.tide<2&&c.cast<2)return s.x<0?[-11,1.6,56]:[11,1.6,56]
 if(c.tide<2)return[-11,1.6,56]
 if(c.cast<2)return[11,1.6,56]
 if(c.arch<2)return[0,1.8,68.5]
 if(!c.done){
  const drift=driftedEra()
  if(drift==='coast')return[-11,1.6,56]
  if(drift==='bench')return[11,1.6,56]
  if(drift==='arch')return[0,1.8,68.5]
  return[0,1.8,74.5]
 }
 return[0,2,74.5]
}
/* expose for end-to-end tests (state only, no solutions) */
window.ch3Stations={gateSt,coast,bench,archSt,weightSt,spareSt,platSt}
window.ch3Coh=cohReg
}
