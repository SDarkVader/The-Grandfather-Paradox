"use strict";
const paths={
home:'M4 11a8 8 0 1 0 3-5M4 4v7h7M12 9v6M9 12h6',
marks:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
sound:'M3 9v6h4l5 4V5L7 9ZM16 9q3 3 0 6M19 5q7 7 0 14',
mute:'M3 9v6h4l5 4V5L7 9ZM16 9l6 6M16 15l6-6',
notes:'M3 4q5-1 9 2q4-3 9-2v15q-5-1-9 2q-4-3-9-2ZM12 6v15M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1',
back:'M20 12H4M12 4l-8 8 8 8',closer:'M5 12h14m-7-7v14',farther:'M5 12h14',close:'M5 5l14 14M19 5 5 19',
wide:'M3 10V4h6M15 4h6v6m0 4v6h-6M9 20H3v-6M9 12h6'}
function glyph(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
for(let k of ['marks','sound','notes','back','close']){$(k).innerHTML=glyph(k);$(k).title=$(k).getAttribute('aria-label')}
let keys={},stick=[0,0],walking=false,longTimer,showTimer,look=null,walkTo=null,muteChoice=window.storyHost?.sound===false
let audioTicket=0
function speaker(){
 let yes=WorksSound.isActive?.()
 $('sound').innerHTML=glyph(yes?'sound':'mute');$('sound').setAttribute('aria-pressed',String(!!yes))
 $('sound').title=yes?'Mute workshop':'Enable sound'
}
function wakeAudio(e){
 if(window.halted||muteChoice||e?.target===$('sound')||e?.target?.closest?.('#sound')||WorksSound.isActive?.())return
 const ticket=++audioTicket
 WorksSound.unlock?.().then(()=>{if(ticket===audioTicket)speaker()}).catch(speaker)
}
for(let k of ['pointerdown','pointerup','keydown','touchend'])document.addEventListener(k,wakeAudio,{capture:true})
$('sound').onclick=()=>{
 if(WorksSound.isActive()){audioTicket++;muteChoice=true;WorksSound.mute()}
 else {muteChoice=false;wakeAudio()}
 window.storyHost?.onSound(!muteChoice)
 speaker()
}
speaker()
if(window.storyHost?.audioContext&&!muteChoice)wakeAudio()
const vec=a=>V(...(typeof a==='function'?a():a)),ray=new T.Raycaster
const project=v=>{let a=v.clone().project(cam);return new T.Vector2((1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2)}
const origin=c=>c.origin?vec(c.origin):c.objs[0].getWorldPosition(V())
const visible=o=>!o||o.visible&&visible(o.parent)
const gripPositions={feed:()=>[-4.29,1.31,-3.57],ladle:()=>[4.83,2.34,-2.61],clevis:()=>[S.travel/2+.96,S.cable+.84,1.86],traverse:()=>[S.travel/2,5.11,2.14],reset:()=>[-4.3,3.66+(S.trip?.35:0),-3.8]}
function grip(c){return c.hit?vec(c.hit):gripPositions[c.id]?vec(gripPositions[c.id]):origin(c)}
function allowed(i){
 if(S.boarded)return i===cabinIndex
 if(i===cabinIndex)return false
 if(S.era==='now')return S.coreFit?i===4:[0,1,2,3,4,5,coreIndex,window.assemblyIndex].includes(i)
 if(S.era==='past')return i===window.tideIndex||i===4&&S.pastFixed
 if(S.era==='home')return i===window.presentIndex
 if(i===window.returnIndex)return restored()&&Math.hypot(eye.x,eye.z-1)<=3.16
 if(restored())return false
 return i===window.archiveIndex&&(window.salvaged()||inFlood()&&S.datumPlug===1)||inSolar()&&[window.shadeIndex,window.cellIndex].includes(i)||inSignal()&&i===window.opticsIndex||inFlood()&&i===window.tideIndex
}
function validControl(c){return allowed(c.station)&&(!S.coreFit||c.station!==4||c.id==='enter')&&(!c.enabled||c.enabled())&&c.objs.some(visible)}
const range=c=>c.id==='returnOrb'?3.5:c.id==='enter'?4.4:8.4
const pickedRoots=[...stations,...partitions]
function cast(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)}
function rayHits(x,y){
 cast(x,y)
 return ray.intersectObjects(pickedRoots.filter(g=>g.visible),true).filter(h=>visible(h.object)&&!h.object.isSprite&&!(h.object.material?.transparent&&h.object.geometry.type==='PlaneGeometry'))
}
// Screen-space tolerance helps fingers on small parts. An opaque divider,
// a different machine or a part several metres behind the first hit blocks it.
function lockedView(){return !!inspection||S.boarded}
const pressStation=i=>i===coreIndex||i===window.assemblyIndex
// The dock spans two modelling stations. One inspection owns the whole
// working face, regardless of which grip the first touch happened to hit.
const dockGrips=new Set(['fin1','fin2','fin3','fin4','fitGrip','couch','seatback','canopy','hatch'])
function frameDock(q){
 q.face="Front";q.previous=null;q.dockFace=true
 q.fixed=[0,2.02,6.45,0,4.56,6.3,2.82]
 q.settle=0
}
function selectable(c){
 if(c.inventory&&inspection)return false
 if(c.lens||inspection?.recess){
   if(inspection&&inspection.recess!==c.lens)return false
   if(c.lens&&!inspection&&(eye.x-c.lens[6])*Math.sign(c.lens[3])<0)return false
 }
 if(inspection?.face==='Pilot')return c.id==='hatch'&&validControl(c)
 if(inspection?.dockFace)return dockGrips.has(c.id)&&validControl(c)
 if(!inspection&&pressStation(c.station)&&(eye.x< -7.54||Math.hypot(eye.x+8.54,eye.z-window.bedZ)>4.65))return false
 return (!inspection||S.boarded||c.station===inspection.station)&&validControl(c)
}
function pick(x,y,hits,touch=false){
 if(jump||previewing)return
 hits=hits||rayHits(x,y)
 if(S.boarded){
   let nearest,limit=touch?27:12
   for(const c of controls)if(c.station===cabinIndex&&validControl(c)){
     const dist=project(grip(c)).distanceTo(new T.Vector2(x,y))
     if(dist<limit){nearest=c;limit=dist}
   }
   if(nearest)return nearest
 }
 if(inspection?.dockFace&&!$('gripPocket').hidden&&Math.abs(x-innerWidth*.09)<39&&Math.abs(y-innerHeight*($('rimPocket').hidden?.53:.3))<36){
   const item=controls.find(c=>c.id==='fitGrip'&&validControl(c))
   if(item)return item
 }
 if(inspection?.recess&&!$('rimPocket').hidden&&Math.abs(x-innerWidth*.09)<39&&Math.abs(y-innerHeight*.53)<39){
   const item=controls.find(c=>c.inventory&&c.lens===inspection.recess&&validControl(c))
   if(item)return item
 }
 if(inspection?.station===window.shadeIndex){
   const shuttle=controls.find(c=>c.id==='weave')
   if(shuttle&&selectable(shuttle)&&project(grip(shuttle)).distanceTo(new T.Vector2(x,y))<(touch?19:10))return shuttle
 }
 let best,limit=Infinity,wall=false
 for(const h of hits){
   let o=h.object
   while(o){let c=o.userData.grab
    if(c&&selectable(c)&&h.distance<range(c)){best=c;break}
    if(o.userData.baffle)wall=true
    o=o.parent}
   if(best||!h.object.material?.transparent){limit=h.distance;break}
 }
 if(inspection?.face==='Pilot'||inspection?.dockFace){
   let nearest,limitPx=touch?34:22
   for(const c of controls)if(dockGrips.has(c.id)&&selectable(c)){
     const d=project(grip(c)).distanceTo(new T.Vector2(x,y))
     if(d<limitPx){nearest=c;limitPx=d}
   }
   if(nearest)return nearest
 }
 if(wall)return
 let min=touch?(inspection?34:28):innerWidth<980?23:17
 for(let c of controls)if(selectable(c)){
  let u=grip(c),r=u.distanceTo(cam.position)
  if(r>Math.min(limit+.48,range(c))||u.clone().project(cam).z>1)continue
  let d=project(u).distanceTo(new T.Vector2(x,y))
  if(pressStation(c.station)&&!inspection&&(d>(touch?20:10)||r>limit+.16))continue
  if(d<min&&(!best||c.hit&&d<(touch?18:9))){min=d;best=c}
 }
 return best
}
function peekName(name){$('hover').textContent=name||'';$('hover').hidden=!name}
function announce(s){peekName(s);clearTimeout(showTimer);showTimer=setTimeout(()=>peekName(),3400)}
// Point to the live working area without exposing settings or a solution.
function sightline(){
 const bay=(i,label=names[i],at=specs[i]?.views?.[0]?.at)=>({label,spot:vec(at),i})
 if(S.boarded)return bay(cabinIndex,'Helm')
 if(S.era==='home')return bay(window.presentIndex,'Service pier',[0,1.55,2.74])
 if(S.era==='past')return S.pastFixed?bay(4):bay(window.tideIndex,'Foundation well')
 if(S.era==='future'){
   const [label,x,z]=destination()
   return {label,spot:V(x,1.8,z)}
 }
 if(S.coreFit)return S.cycle||podCycle.loading?undefined:bay(4)
 // The governor has a different load after casting. An open cabinet
 // doesn't mean its pressure supply is ready.
 const governor=()=>bay(0,names[0],specs[0].views[1].at)
 if(S.cast&&!S.castCollected)return bay(2,'Casting bail',[6.75,2.63,-2.58])
 if(!driven()){
   if(S.trip)return bay(0,names[0],gripPositions.reset())
   if(pressureOK()&&speedOK())return bay(0,names[0],grip(controls.find(c=>c.id==='feed')).toArray())
   if(S.cast&&S.keelEarned||assemblyOpen()||S.fabricated)return governor()
 }
 if(assemblyOpen())return bay(window.assemblyIndex,'Spring bed',[window.bedX,1.88,window.bedZ])
 if(S.fabricated&&driven())return bay(coreIndex)
 if(S.dock&&!S.shellFit){
   // Keep the cue on the assembly, away from the seat and completed parts.
   const sides=controls.filter(c=>['fin2','fin3'].includes(c.id)&&validControl(c))
   const spot=sides.length?grip(sides.sort((a,b)=>grip(a).distanceTo(eye)-grip(b).distanceTo(eye))[0]):V(0,.48,2.82)
   return bay(3,'Pod shell',spot.toArray())
 }
 if(S.dock&&S.shellFit&&!S.canopyFit&&S.weightHung&&S.ringTrue)return bay(4,'Pod shell',[0,3.28,2.28])
 // Aim at an unfinished subassembly rather than the cradle's shared origin.
 const active=new Set(controls.filter(validControl).map(c=>c.station))
 const podAreas=[
   [S.seatEarned&&!S.seatFit,['fitGrip','couch','seatback'],'Pilot cradle',[0,1.19,1.92]],
   [S.canopyFit&&!S.seatFit&&S.visor<1.33,['hatch'],'Pressure glass',[1.05,1.85,2.48]],
   [S.keelEarned&&!S.keelFit,['keel'],'Ballast bed',[S.ks-3.35,.724,2]],
   [S.rimTaken&&!S.ringTrue,['raceSeat'],'Drive flange',[-2.36,1.63,1]],
   [S.cast&&!S.ringTrue,['fitbrakeCam','loadRim','ringRail','spin','padL','padR','takeRim'],'Bearing race',[-8.24,1.62,-1.39]],
   [S.weight&&!S.weightHung,['counter'],'Counterweight',[-3.94,1.46,.59]],
   [S.canopyFit&&S.seatFit&&S.visor>.04,['hatch'],'Pressure glass',[1.05,1.85,2.48]]
 ]
 const area=podAreas.find(([pending,ids])=>pending&&controls.some(c=>ids.includes(c.id)&&validControl(c)))

 if(focus===0&&driven()&&area?.[2]==='Ballast bed')return bay(4,area[2],area[3])
 const pending=[!driven(),!S.seatEarned,!S.cast,!S.dock&&(S.keelFit||S.weightHung),!!area,!S.weight]
 // The race and orrery were moved to the south wall by layout.js.
 // Use their live transforms instead of the original view coordinates.
 const work=[]
 pending.forEach((needed,i)=>{
   if(!needed||!active.has(i))return
   if(i===0)work.push(governor())
   else if(i===1||i===5){
     const local=i===5?V(0,2.19,.29):S.locked?V(0,.65,1.53):V(0,2.26,1.43)
     work.push(bay(i,names[i],stations[i].localToWorld(local).toArray()))
   }else if(i===4)work.push(bay(4,area[2],area[3]))
   else work.push(bay(i))
 })
 const forward=cam.getWorldDirection(V())
 const score=({i,spot})=>spot.distanceTo(eye)-(focus===i?5:0)-2*forward.dot(spot.clone().sub(eye).normalize())
 return work.sort((a,b)=>score(a)-score(b))[0]
}
const cueMark=document.createElement('i')
cueMark.hidden=true;$('dots').append(cueMark)
let sight=null,until=0
function dismissSight(){
 sight=null;cueMark.hidden=true;$('marks').classList.remove('on')
}
function markerUpdate(){
 if(!sight)return
 if(drag||jump||clock>until||!$('info').hidden){dismissSight();return}
 if(sight.i===0&&driven()){
   sight=sightline()
   if(!sight){dismissSight();return}
 }
 const v=cam.worldToLocal(sight.spot.clone()),q=sight.spot.clone().project(cam)
 const inside=v.z<0&&Math.abs(q.x)<.86&&Math.abs(q.y)<.69
 const w=innerWidth,h=innerHeight
 let x=q.x*w*.5,y=-q.y*h*.5,a=0
 if(!inside){
   if(v.z>=0){x=v.x>=0?1:-1;y=0}
   const edge=Math.min(.421*w/Math.max(.001,Math.abs(x)),.297*h/Math.max(.001,Math.abs(y)))
   a=Math.atan2(y,x);x*=edge;y*=edge
 }
 if(inside){
   const side=y<-.18*h?1:-1
   y+=side*Math.min(66,h*.17)
   a=-side*pi/2
 }
 cueMark.style.left=(w/2+x)+'px';cueMark.style.top=(h/2+y)+'px'
 cueMark.style.transform='translate(-50%,-50%) rotate('+a+'rad)'
 cueMark.hidden=false
}
// A tap frames the swept volume, including the ends of the stroke. The
// projection is recomputed from the player's eye. No dolly or floor warp.
let inspection=null,sequence=null,focusZoom=1
const easeLens=t=>t*t*(3-2*t)
const wideLimit=()=>Math.tan(basicFov()*pi/360)/Math.tan(43*pi/180)
function frameVolume(zone){
 const [x,y,z,w,h,depth=0,fill=.86]=zone
 const dx=x-eye.x,dz=z-eye.z
 const baseYaw=Math.atan2(-dx,-dz)
 if(Math.hypot(dx,dz)<.25)return null
 let left=0,right=0
 const points=[]
 for(const s of [-1,1])for(const k of [-1,1])for(const f of [-1,1]){
   const a=V(x+s*w/2,y+k*h/2,z+f*depth/2).sub(eye)
   points.push(a)
   const d=Math.atan2(-a.x,-a.z)-baseYaw,b=Math.atan2(sin(d),cos(d))
   left=Math.min(left,b);right=Math.max(right,b)
 }
 const turn=baseYaw+(left+right)*.5
 let low=Infinity,high=-Infinity
 for(const a of points){
   const forward=-a.x*sin(turn)-a.z*cos(turn)
   const theta=Math.atan2(a.y,forward)
   low=Math.min(low,theta);high=Math.max(high,theta)
 }
 const tilt=cl((high+low)*.5,-1.38,1.38)
 let slope=.001
 for(const a of points){
   const f=-a.x*sin(turn)-a.z*cos(turn)
   const dist=Math.max(.01,cos(tilt)*f+sin(tilt)*a.y)
   slope=Math.max(slope,Math.abs(a.y*cos(tilt)-f*sin(tilt))/dist,
     Math.abs(cos(turn)*a.x-sin(turn)*a.z)/(dist*cam.aspect))
 }
 return {yaw:turn,pitch:tilt,zoom:cl(fill*Math.tan(basicFov()*pi/360)/slope,wideLimit(),5)}
}
const transitFields={
 drive:[5.91,2.26,5.72,3.56,2.36,.34,.865],
 brake:[5.91,3.91,5.72,3.94,5.61,.48,.884],
 tide:[5.91,.65,5.62,3.08,1.07,1.10,.84],
 catch:[5.91,.703,5.025,1.11,.89,.236,.92]
}
function inspectField(i,p,c){
 if(i===window.returnIndex)return [0,1.6,1,1.94,1.94,.62,.78]
 if(i===1){
   // The overhead carriers share the controls below.
   if(S.locked)return S.receiverCount===2?'catch':'tide'
   return 'drive'
 }
 if(i===0)return [-4.29,2.18,-3.53,3.07,3.74,.59,.886]
 if(i===5)return [-5.99,2.19,6.88,4.79,3.72,.48]
 if(i===2)return p.y<1.55?[6.51,1.29,-3.37,3.65,1.95,1.03]:[5.9,2.12,-3.57,5.03,3.62,.79]
 if(i===3){
   if(S.dock||c?.id==='clevis')return [0,1.53,2.01,6.02,3.19,1.73,.9]
   return [S.travel*.5+.42,2.29,1.92,3.68,4.29,1.25,.9]
 }
 if(i===4&&c){
   if(c.id==='counter')return [-3.94,1.95,.68,1.42,2.31,.39]
   if(c.id==='canopy')return [0,2.95,1.92,5.23,2.97,1.11]
   if(c.id==='keel')return [-1.68,.63,1.81,5.17,1.34,.61]
   if(c.id==='seatback'||c.id==='couch')return [0,1.54,1.83,1.54,1.79,1.41]
 }
 if(i===4&&S.dock&&p.y>.59)return [0,1.47,1.89,5.42,2.96,1.67,.92]
 if(i===window.assemblyIndex)return [window.bedX,1.98,window.bedZ,3.27,2.69,.44]
 if(i===window.opticsIndex)return [5.35,3.04,6.74,5.8,4.85,.45]
 if(i===window.tideIndex&&S.era==='past')return [-5.78,.46,-2.15,4.1,4.2,.63,.81]
 if(i===window.tideIndex&&S.era==='future')return [-5.68,1.66,6.45,4.09,3.33,.51]
 if(i===window.cellIndex||i===window.shadeIndex||i===window.archiveIndex||i===coreIndex){
   const v=specs[i].views[0],a=stations[i].position
   return i===coreIndex?[-8.32,1.75,window.bedZ,3.33,3.15,.41]:[a.x,a.y,a.z,v.width,v.span,.41]
 }
}
function stopTransition(){clearRelease();transitPass.stop();sequence=look=null}
function playAngles(steps){
 const from={yaw,pitch,zoom},frames=[]
 for(const [field,time,hold=0] of steps){
   const to=frameVolume(typeof field==='string'?transitFields[field]:field)
   if(!to)return
   frames.push({to,time,hold})
 }
 look=null
 sequence={frames,from,t:0}
}
function advanceAngles(dt){
 const q=sequence
 if(!q)return
 const {to,time,hold}=q.frames[0]
 q.t+=dt
 const t=easeLens(cl(q.t/time,0,1)),a=q.from
 yaw=a.yaw+t*Math.atan2(sin(to.yaw-a.yaw),cos(to.yaw-a.yaw))
 pitch=a.pitch+(to.pitch-a.pitch)*t
 zoom=a.zoom*Math.pow(to.zoom/a.zoom,t)
 if(q.t>=time+hold){
   q.t-=time+hold;q.from={yaw,pitch,zoom};q.frames.shift()
   if(!q.frames.length)sequence=null
 }
}
const faceButton=$('workFace')
const faces={
 Clamps:()=>{const v=specs[2].views[1],[x,y,z]=v.at
   return [x,y+v.d*sin(v.el),z+v.d*cos(v.el),0,v.span,v.width,z,-v.el,v.d]},
 Crucible:()=>[5.9,2.12,.7,0,4.6,5.4,-2.65],
 Beam:()=>[2.5,4.95,6.55,0,3.6,7.3,2.5],
 Lines:()=>[S.travel*.5+.42,2.29,4.19,0,4.7,4.2,2.5],
 Rear:()=>[0,1.85,-4.6,pi,4.3,6.4,-.8],
 Pilot:()=>[0,1.75,1.2,pi,2.15,3.32,2.69],
 Front:()=>[0,2.02,6.45,0,4.56,6.3,2.82],
 Cast:()=>[6.7,1.96,-.29,0,2.84,3.42,-2.41],
 Ballast:()=>[-1.68,.84,4.65,0,2.2,5.2,2.13],
 Counterweight:()=>[-3.94,1.82,3.4,0,3.1,2.4,.85]
}
function partFace(id){
 if(['dieRear','dieFront','dieSlide','casting'].includes(id))return 'Clamps'
 if(id==='takeCast')return 'Cast'
 if(id==='ladle')return 'Crucible'
 if(id==='traverse')return 'Beam'
 if(['hoistLine','brakeLine','clevis','fithaulDog'].includes(id))return 'Lines'
 if(id==='fin1')return 'Rear'
 if(dockGrips.has(id))return 'Front'
 if(id==='keel')return 'Ballast'
 if(id==='counter')return 'Counterweight'
}
function setFace(q,f){
 q.orbit=(q.face==='Rear'&&f!=='Rear')?1:(q.face&&f==='Rear'?-1:0)
 focusZoom=1;q.face=f;q.dockFace=f==='Front'
 q.previous=q.fixed?[cam.position.clone(),cam.quaternion.clone(),cam.fov]:null
 q.fixed=faces[f]();q.settle=0
 if(f==='Pilot')q.station=4
 else if(f==='Front'||f==='Rear')q.station=S.dock?3:4
 else if(['Counterweight','Ballast'].includes(f))q.station=4
 focus=q.station
}
function nextFace(q){
 if(!q?.face||S.boarded||S.era!=='now'||S.coreFit)return
 if(q.station===2)return S.cast?null:q.face==='Clamps'?'Crucible':'Clamps'
 if(['Beam','Lines'].includes(q.face)&&!S.dock)return q.face==='Beam'?'Lines':'Beam'
 if(q.face==='Pilot')return 'Front'

 const list=['Front','Rear','Counterweight','Ballast']
 for(let n=1;n<list.length;n++){
   const f=list[(list.indexOf(q.face)+n)%list.length]
   if(f==='Rear'&&S.stuck[0])continue
   if(controls.some(c=>partFace(c.id)===f&&validControl(c)))return f
 }
}
faceButton.onclick=()=>{
 if(drag||filmActive()||sequence)return
 const face=nextFace(inspection)
 if(face)setFace(inspection,face)
}
function showFace(){
 const face=!sequence&&!filmActive()&&nextFace(inspection)
 faceButton.hidden=!face
 if(face&&faceButton.textContent!=='↻  '+face)faceButton.textContent='↻  '+face
}
function inspect(i,p,c){
 if(lockedView()||previewing||jump||!allowed(i)||pressStation(i)&&(!c||!selectable(c)))return
 if(i===1&&S.seatEarned||i===0&&driven())return
 if((S.era==='home'||S.era==='future')&&!c)return
 if(i===window.returnIndex&&c?.id!=='returnOrb')return
 if((S.era==='future'||S.era==='home')&&!controls.some(o=>o.station===i&&validControl(o)))return
 const field=inspectField(i,p,c)
 remember(i)
 focusZoom=1;inspection={station:i,field:field||'fixed',before:{yaw,pitch,zoom}}
 walkTo=floorTap=null;stick=[0,0];keys={};walking=false
 $('nub').style.transform=''
 if(S.era==='home'||S.era==='future'){
   inspection.fixed=stationLens(i)
   inspection.settle=0
 }
 else if(c?.lens){inspection.recess=inspection.fixed=c.lens;inspection.settle=0}
 else if(pressStation(i))inspection.settle=0
 else if(S.era==='now'&&!S.coreFit&&[2,3,4].includes(i)){
   let face=partFace(c?.id)
   if(!face&&i===2)face=p.y<1.55?'Clamps':'Crucible'
   if(!face&&i===3&&!S.dock)face=p.y>4?'Beam':'Lines'
   if(!face)face=S.dock&&!S.stuck[0]&&eye.z<1?'Rear':'Front'
   setFace(inspection,face)
 }
 else if(i===window.tideIndex&&S.era==='past'){
   // The raft moves on the horizontal surface of the well.
   inspection.fixed=[-5.78,2.17,1.86,0,3.45,5.2,-1.5,-.39,3.95]
   inspection.settle=0
 }
 else if(i===4&&S.coreFit){
   inspection.fixed=[0,1.64,5.36,0,2.94,3.65,2.48]
   inspection.settle=0
 }
 else if(i===0||i===5){
   inspection.settle=0
   inspection.fixed=i===0?[-4.29,2.16,-.45,0,4.58,3.8,-3.03]:[-5.99,2.19,2.5,pi,4.6,5.5,6.36]
 }
 else if(field)playAngles([[field,.43]])
 syncLens()
}
// Cut on an actual change in load. These are composed holds, never
// targets that track the hand. Only the dedicated transport control cuts a shot.
function reveal(i,event){
 if(focus!==i||jump||drag||walking||pinch||S.boarded||!$('info').hidden)return
 if(releaseShots[event]){
   if(event==='unship'&&inspection)frameDock(inspection)
   releaseView={name:event,start:clock}
   return
 }
 if(inspection&&(inspection.station!==i||!inspection.field))return
 if(!inspection)inspection={before:{yaw,pitch,zoom},station:i,field:event}
 if(event==='capture'){
   inspection.field='tide'
   // The player's lens is already aimed at the mirror when the insert
   // returns. A deliberate recheck at a completed bench can replay it.
   transitPass.t=0;transitPass.active=true
   sfx('transit',1,1)
   playAngles([['tide',5.84]])
 }else if(event==='unfold'){
   inspection.field='catch'
   playAngles([['catch',.65]])
 }else if(event==='pour'){
   setFace(inspection,"Cast")
   releaseView={name:'casting',start:clock}
 }else if(event==='pressure'){
   inspection.driveStart=clock
   playAngles([[[-3.74,2.036,-3.78,2.206,2.33,.334,.886],.57,1.21],
     [[-5.58,2.9,-3.56,6.35,5.74,.8,.89],.83]])
 }
}
let bedShot=null
window.startBedShot=()=>{
 bedShot={p:cam.position.clone(),r:cam.quaternion.clone(),fov:cam.fov,start:clock}
 resetLook();keys={};stick=[0,0];walkTo=null;dismissSight()
}
function frameBed(){
 if(!bedShot)return
 const t=clock-bedShot.start
 if(!window.bedInMotion()){
   bedShot=null
   if(assemblyOpen()){eye.set(-4.91,1.68,window.bedZ);yaw=pi/2;pitch=.06;zoom=1;view(0)}
   return
 }
 const u=easeLens(cl(t/1.12,0,1)),v=easeLens(cl((t-.82)/2.18,0,1))
 cam.position.set(-4.91+.34*(1-v),1.68+.25*(1-v),window.bedZ+.85*(1-v))
 cam.lookAt(window.bedX,1.91,window.bedZ)
 cam.position.lerp(bedShot.p,1-u);cam.quaternion.slerp(bedShot.r,1-u)
 cam.fov=bedShot.fov*(1-u)+(57+7*v)*u
}
function filmActive(){
 return !!(S.premonition||window.bedInMotion()||releaseView||transitPass.active||jump||window.crossingInMotion?.())
}
function syncFilm(){
 const active=filmActive()
 $('skipFilm').hidden=!active||window.halted||!$('info').hidden
 if(active){$('back').hidden=false;$('pad').hidden=false}
}
$('skipFilm').onclick=()=>{
 if(!filmActive()||window.halted||!$('info').hidden)return
 if(S.premonition){dreamTime=10;passengerView(0)}
 else if(window.bedInMotion()){window.finishBedLift();specs[window.assemblyIndex].tick(0)}
 else if(jump)tickTime(1.77)
 else if(window.crossingInMotion?.())window.finishCrossing()
 else{
   const tide=transitPass.active
   stopTransition()
   if(tide){
     const to=frameVolume(transitFields.tide)
     if(to)({yaw,pitch,zoom}=to)
   }
 }
 view(0)
 syncFilm()
}
let lensEls=null,lensState='';function syncLens(){if(!lensEls)lensEls=[$('pad'),$('back'),$('wide')];const b=!releaseView&&!inspection&&!sequence&&Math.abs(zoom-1)<.005&&!look&&!S.boarded,w=!(inspection||Math.abs(zoom-1)>.005),k=b+'/'+w;if(k===lensState)return;lensState=k;lensEls[0].hidden=false;lensEls[0].classList.toggle('parked',lockedView());lensEls[1].hidden=b;if(lensEls[2])lensEls[2].hidden=w}
function resetLook(){stopTransition();inspection=null;zoom=1;focusZoom=1;focus=-1;syncLens()}
function aimAt(point,w,h){
 const a=point.clone().sub(eye),l=a.length()
 if(l<.2)return
 let z=w?l*2*Math.tan(basicFov()*.5*pi/180)/Math.max(h,w/cam.aspect):Math.min(3,zoom*1.55)
 look={yaw:yaw+Math.atan2(sin(Math.atan2(-a.x,-a.z)-yaw),cos(Math.atan2(-a.x,-a.z)-yaw)),pitch:Math.atan2(a.y,Math.hypot(a.x,a.z)),zoom:cl(z,1,5)}
 syncLens()
}
function arrive(){
 resetLook();walkTo=null;drag=null;stick=[0,0];keys={};touches.clear();pinch=null
 const bench=S.era==='now'&&S.shellFit&&S.canopyFit&&S.ringTrue
 if(assemblyOpen()||S.fabricated&&!S.coreFit&&S.era==='now'){eye.set(-4.91,1.68,window.bedZ);yaw=pi/2;pitch=.06}
 else if(bench){eye.set(0,1.68,cam.aspect<.59?7.19:6.33);yaw=0;pitch=cam.aspect<.59?-.163:-.192}
 else if(S.era==='now'){eye.set(2.67,1.68,7.22);yaw=.397;pitch=.129}
 else if(S.era==='past'){eye.set(-4,1.68,3.72);yaw=.31;pitch=-.108}
 else if(S.era==='home'){eye.set(0,1.68,5.65);yaw=0;pitch=.015}
 else{
   const [,x,z]=destination()
   eye.set(x*.42,1.68,z>0?-1.35:4.76)
   yaw=Math.atan2(eye.x-x,eye.z-z);pitch=.091
 }
 $('info').hidden=true
}
function back(){
 if(drag||jump)return
 if(releaseView)return
 if(transitPass.active)stopTransition()
 if(!$('info').hidden){$('info').hidden=true;return}
 if(inspection&&!S.boarded){
   sequence=null;look=inspection.before;inspection=null;focusZoom=1;focus=-1;syncLens();return
 }
 if(S.boarded){S.boarded=false;S.throttle=S.dwell=S.beltL=S.beltR=S.glassDraw=0}
 resetLook()
}
// A synthetic click can be swallowed after a fast drag on touch screens.
function touchButton(button,action){
 let start=null
 button.onpointerdown=e=>{
   if(e.pointerType==='touch'&&e.isPrimary)start=[e.pointerId,e.clientX,e.clientY]
 }
 button.onpointercancel=()=>{start=null}
 button.onpointerup=e=>{
   if(start?.[0]!==e.pointerId)return
   const [,x,y]=start;start=null
   if(Math.hypot(e.clientX-x,e.clientY-y)<14)action()
 }
 button.onclick=e=>{if(!e?.detail||e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents)action()}
}
touchButton($('back'),back)
$('wide').onclick=()=>{if(inspection||S.boarded)back();else resetLook();zoom=1;syncLens()}
touchButton($('wide'),$('wide').onclick)
touchButton(faceButton,faceButton.onclick)
$('marks').onclick=()=>{
 if(sight){dismissSight();return}
 sight=sightline();until=clock+2.65
 if(sight){$('marks').classList.add('on');markerUpdate()}
}
touchButton($('marks'),$('marks').onclick)
touchButton($('notes'),showNotebook)
$('close').onclick=closeBook
let replacing=false
function confirmReset(id,label,action){
 let key=$(id),sure=false
 key.onclick=()=>{if(!sure){sure=true;key.textContent='Confirm '+label;setTimeout(()=>{sure=false;key.textContent=label},3100);return}
 sure=false;key.textContent=label;action()}
}
confirmReset('reset','Restart chapter',()=>{replacing=true;try{localStorage.removeItem(storageKey)}catch{}location.reload()})
window.onkeydown=e=>{if(S.premonition||window.halted)return;if(!$('info').hidden){if(e.key==='Escape')closeBook();return}if(e.key==='Escape'&&(inspection||S.boarded)){back();return}if(inspection&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;if(lockedView()&&!inspection)return;keys[e.code]=1;if(e.key==='Escape'){if(window.storyHost&&$('info').hidden&&!inspection&&Math.abs(zoom-1)<.005&&!S.boarded)window.storyHost.pause();else back()};if(e.code==='KeyF'&&!e.repeat)zoom>1.01?resetLook():aimAt(eye.clone().addScaledVector(cam.getWorldDirection(V()),2))}
window.onkeyup=e=>keys[e.code]=0
window.onblur=()=>{drag?.c?.end?.(true);keys={};stickOwner=null;stick=[0,0];drag=null;touches.clear();pinch=null;if(!replacing)save()}
let joystick=$('pad'),stickOwner=null
joystick.onpointerdown=e=>{if(filmActive()||lockedView()||stickOwner!==null)return;stickOwner=e.pointerId;stopTransition();joystick.setPointerCapture(e.pointerId);joystick.onpointermove(e)}
joystick.onpointermove=e=>{if(e.pointerId!==stickOwner||!joystick.hasPointerCapture(e.pointerId))return;if(lockedView())return;let r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(r.width*.33,Math.hypot(x,y));stick=[x/l,y/l];$('nub').style.transform='translate('+stick[0]*r.width*.31+'px,'+stick[1]*r.width*.31+'px)'}
joystick.onpointerup=joystick.onpointercancel=joystick.onlostpointercapture=e=>{if(e.pointerId!==stickOwner)return;stickOwner=null;stick=[0,0];$('nub').style.transform=''}
const touches=new Map()
function coord(e){return new T.Vector2(e.clientX,e.clientY)}
function angleVec(d,x,y){cast(x,y);let p=ray.ray.intersectPlane(d.plane,V());if(!p)return null;return p.sub(d.center).normalize()}
let pinch,lastHover=0,floorTap=null,pinchDist=0,pinchZoom=1
canvas.onpointerdown=e=>{
 if(window.halted||filmActive())return
 // Pinch is available until a mechanism owns the first contact.
 // Never promote the remaining finger to a look, tap or mechanical stroke.
 if(touches.size){
   if(drag?.c)return // Preserve the owning finger through incidental contacts.
   canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,coord(e))
   pinch=true;{const[a,b]=[...touches.values()];pinchDist=a&&b?a.distanceTo(b):0}pinchZoom=zoom;clearTimeout(longTimer);peekName();floorTap=null
   drag=null
   return
 }
 if(inspection?.settle<.38)return
 if(lockedView()&&sequence&&!transitPass.active)return
 if(!$('info').hidden){back();return}
 const interrupting=!!(sequence||look)
 dismissSight();walkTo=null;stopTransition()

 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,coord(e))
 const x=e.clientX,y=e.clientY,h=rayHits(x,y),c=e.button===2?null:pick(x,y,h,e.pointerType==="touch")
 let d=drag={touch:e.pointerType==="touch",x,y,yaw,pitch,h:h[0],c,interrupting,button:e.button,moved:false}
 d.pointer=e.pointerId
 if(c&&!lockedView()){
   d.selection=c;d.c=null;d.onMachine=true
   return
 }
 if(!c){
   let part=h[0]?.object
   while(part&&part.userData.id===undefined)part=part.parent
   d.onMachine=!!part&&allowed(part.userData.id)&&h[0].distance<6.8
   return
 }
 clearTimeout(longTimer);longTimer=setTimeout(()=>{if(c.kind!=='hold'&&drag===d&&!d.moved){peekName(c.name);d.reading=true}},460)
 c.start?.()
 if(c.kind==='tap'||c.kind==='hold')return
 d.center=origin(c);d.axis=vec(c.axis||[0,0,1]).normalize();d.value=c.get();d.original=d.value
 if(c.kind==='pull'){
  d.direction=project(d.center.clone().addScaledVector(d.axis,.25)).sub(project(d.center)).multiplyScalar(4)
  if(inspection?.dockFace&&c.id==='hatch')d.direction.set(innerWidth*.19,0)
  else if(inspection?.dockFace&&c.id==='couch')d.direction.set(0,-innerHeight*.23)
  else if(d.direction.length()<28)d.direction.set(0,-Math.sign(d.axis.z||1)*95)
 }else{
  d.plane=new T.Plane().setFromNormalAndCoplanarPoint(d.axis,d.center)
  if(c.kind==='plane')d.startPoint=ray.ray.intersectPlane(d.plane,V())
  else{
    d.prev=angleVec(d,x,y)
    if(c.id==='spindle'&&project(d.center).distanceTo(new T.Vector2(x,y))<10)d.centerGrip=true
  }
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointermove=e=>{
 let x=e.clientX,y=e.clientY
 if(pinch){
   if(touches.has(e.pointerId))touches.set(e.pointerId,coord(e))
   if(touches.size>=2){
     const [a,b]=[...touches.values()],d=a.distanceTo(b)
     if(!pinchDist){pinchDist=d;pinchZoom=zoom}
     else if(d>0){zoom=cl(pinchZoom*d/pinchDist,.55,5);if(inspection)focusZoom=cl(zoom,.55,3.2);look=null;syncLens()}
   }
   return
 }
 let d=drag
 if(!d){if(e.pointerType==='mouse'&&clock-lastHover>.05){lastHover=clock;let c=pick(x,y);canvas.style.cursor=c?'grab':'move';}return}
 if(e.pointerId!=null&&e.pointerId!==d.pointer)return
 let dx=x-d.x,dy=y-d.y
 if(Math.hypot(dx,dy)>(d.touch?(d.c||lockedView()||(d.onMachine&&stickOwner===null)?11:5):4)){d.moved=true;if(d.reading){d.reading=false;peekName()}}
 if(!d.c){
   if(!d.moved||inspection||S.boarded||d.onMachine&&!d.touch)return
   yaw=d.yaw-dx*.0042/zoom;pitch=cl(d.pitch-dy*.0042/zoom,-1.41,1.41);return}
 let c=d.c
 if(c.kind==='tap'||c.kind==='hold')return
 if(c.kind==='plane'){
   d.finger={x,y}
   cast(x,y);let v=ray.ray.intersectPlane(d.plane,V())
   if(v&&d.startPoint)c.move(v.sub(d.startPoint))
 }else if(c.kind==='pull'){
   d.finger={x,y}
   let distance=new T.Vector2(dx,dy).dot(d.direction)/Math.max(1,d.direction.lengthSq())
   c.set(d.value+distance)
 }else{
   if(d.centerGrip){
     const span=project(d.center.clone().add(V(.24,0,0))).distanceTo(project(d.center))
     c.set(d.original-dx/Math.max(22,span));return
   }
   let u=angleVec(d,x,y)
   if(u&&d.prev){let delta=Math.atan2(d.axis.dot(V().crossVectors(d.prev,u)),d.prev.dot(u));if(Math.abs(delta)<1.72){d.value+=delta;c.set(d.value);d.value=c.get()}}
   d.prev=u
 }
}
// Holding a long pull at a screen edge extends the stroke in part
// coordinates. No change to camera position, orientation or magnification.
function followContact(dt){
 const d=drag
 if(!dt||!d?.direction||!d.finger||!d.moved||pinch||walking||jump)return
 const {x,y}=d.finger
 const edge=(v,w,start)=>v<start-12?-cl(1-v/22,0,1):v>start+12?cl(1-(w-v)/22,0,1):0
 const along=(edge(x,innerWidth,d.x)*d.direction.x+edge(y,innerHeight,d.y)*d.direction.y)/d.direction.length()
 if(!along)return
 d.value+=along*dt*2.18
 canvas.onpointermove({clientX:x,clientY:y})
}
function remember(i){if(!S.seen)S.seen=[];if(!S.seen.includes(i))S.seen.push(i);focus=i}
function release(e){
 touches.delete(e.pointerId);if(!touches.size)pinch=null
 if(drag&&drag.pointer!==e.pointerId)return
 let d=drag;drag=null;clearTimeout(longTimer);peekName()
 if(!d)return
 let c=d.c,tap=!d.moved&&!d.reading&&e.type!=='pointercancel'
 if(d.selection){
   if(tap)inspect(d.selection.station,grip(d.selection),d.selection)
   return
 }
 if(tap&&inspection&&!c)return
 if(c){
   remember(c.station)
   if(tap)c.tap?.()
   c.end?.(e.type==='pointercancel')
   if(c.get&&Math.abs(c.get()-d.original)>.01||c.tap||c.kind==='hold')S.used[c.id]=true
   floorTap=null
   save()
 }else if(tap&&!lockedView()&&!d.interrupting&&d.button!==2){
   let o=d.h?.object
   while(o&&o.userData.id===undefined){
     // Tooling and vehicle share a station index but occupy different walls.
     // A tap on inert casework must never take us to the pod.
     if(o.userData.workLens){
       const tool=controls.find(c=>c.lens===o.userData.workLens&&selectable(c))
       if(tool&&d.h.distance<range(tool))inspect(tool.station,d.h.point,tool)
       return
     }
     if(o.userData.recess)return
     o=o.parent
   }
   if(o){floorTap=null;if(d.h.distance<11.5){
     inspect(o.userData.id,d.h.point)
   }}
   else if(!d.h){
    cast(d.x,d.y)
    // The open space inside a ring is also an inspection target. A
    // casting ray that passed through it mustn't register as a floor tap.
    if(S.era==='now'&&!S.boarded&&!S.coreFit&&ray.ray.direction.z>.12){
      const p=ray.ray.intersectPlane(new T.Plane(V(0,0,1),-5.70),V())
      if(p&&p.distanceTo(eye)<10&&Math.abs(p.x-5.91)<1.94&&p.y>.22&&p.y<6.58){
        floorTap=null;inspect(1,p);return
      }
    }
    if(ray.ray.direction.y<-.09){
     const hit=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
     const now=performance.now()
     if(hit&&floorTap&&now-floorTap.t<330&&Math.hypot(d.x-floorTap.x,d.y-floorTap.y)<24){
       walkTo=hit;floorTap=null
     }else floorTap={t:now,x:d.x,y:d.y}
    }
   }
 }
}
canvas.onpointerup=canvas.onpointercancel=release
canvas.onlostpointercapture=e=>{
 if(touches.has(e.pointerId))release({pointerId:e.pointerId,type:'pointercancel'})
}
canvas.ondblclick=e=>{
 if(filmActive()||window.halted)return
 const h=rayHits(e.clientX,e.clientY),c=pick(e.clientX,e.clientY,h,false)
 if(lockedView())return
 if(c){inspect(c.station,grip(c),c);return}
 let o=h[0]?.object
 while(o&&o.userData.id===undefined)o=o.parent
 if(o&&h[0].distance<11.5)inspect(o.userData.id,h[0].point)
 else if(h[0])aimAt(h[0].point)
}
canvas.onwheel=e=>{e.preventDefault();if(filmActive()||window.halted)return;zoom=cl(zoom*Math.exp(-e.deltaY*.0016),.55,5);if(inspection)focusZoom=cl(focusZoom*Math.exp(-e.deltaY*.0016),.55,3.2);look=null;syncLens()}
canvas.addEventListener?.('gesturestart',e=>e.preventDefault(),{passive:false})
function valid(a,b){
 if(Math.abs(a)>8.54||Math.abs(b)>7.34)return false
 if(S.era==='home')return window.presentFloor(a,b)
 if(S.era==='future'){
   if(restored()&&Math.hypot(a,b-1)<1.35)return false
   if(Math.abs(a+5.35)<2.35&&b>-4.85&&b< -3.16)return false
   if(inSolar()&&a>2.45&&a<8.35&&b< -2.69&&b> -4.52)return false
   if((inFlood()||inSolar())&&a< -2.88&&b>5.42)return false
   if((inSignal()||inSolar()&&inFlood())&&a>2.45&&b>5.42)return false
   return true
 }
 if(S.era==='past')return Math.hypot(a,b-1)>1.31&&!(a< -3.17&&a> -8.34&&b<.12&&b> -4.17)
 // Leave working clearance for the ends of the trunnions and the raised mirror.
 if(Math.abs(a-5.91)<1.43&&b>4.08||Math.abs(a+4.29)<1.54&&b< -2.92)return false
 if(partitions.some(o=>o.visible&&o.userData.intersects?.(a,b)))return false
 if((a< -3.21&&b>5.96)||(a>3.04&&b>5.49))return false
 if(a< -7.48&&Math.abs(b-window.bedZ)<1.5)return false
 // Each traveller occupies its own footprint as the hull closes.
 const wing=a<0?1:2
 const offset=(wing===1?1.344:.792)-S.height[wing]
 if((Math.max(0,Math.abs(a)-offset)/2.50)**2+((b-(S.dock?1:-.19))/1.94)**2<1)return false
 if(S.weight&&!S.canopyFit&&Math.hypot(a+3.94,b-.52)<.49)return false
 if(S.canopyFit&&S.visor>.8&&a<-.27&&a> -2.51&&b>1.7&&b<3.03)return false
 if(a< -7.78&&b> -3.02&&b<.16)return false
 return !((b<-3.02&&a< -3.2)||(b<-2.14&&a>3.66)||Math.hypot(a,b-1)<2.09||
  !S.dock&&(Math.hypot(a-3.74,Math.abs(b-1)-.76)<.42||S.cable<1.65&&Math.hypot(a-S.travel*.5,b-1)<1.18))
}
function walk(dt){
 if(lockedView()){walking=false;walkTo=null;return}
 let x=stick[0]+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),z=stick[1]+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
 if(x||z)walkTo=null
 let dx=x*cos(yaw)+z*sin(yaw),dz=z*cos(yaw)-x*sin(yaw)
 if(walkTo){dx=walkTo.x-eye.x;dz=walkTo.z-eye.z;let n=Math.hypot(dx,dz);if(n<.15){walkTo=null;dx=dz=0}else{dx/=n;dz/=n}}
 const pace=dt*(keys.ShiftLeft?5.65:3.82)/Math.max(1,Math.hypot(dx,dz))
 let old=eye.clone()
 if(!jump){
   let n=Math.max(1,Math.ceil(pace/.14))
   for(let i=0;i<n;i++){
    const a=eye.x+dx*pace/n,b=eye.z+dz*pace/n
    // A load or a newly deployed workbench can overlap the player.
    // Allow a manual walk out, without ever moving the camera on deployment.
    if(!valid(eye.x,eye.z)){
     eye.x=cl(a,-8.54,8.54);eye.z=cl(b,-7.34,7.34);continue
    }
    if(valid(a,eye.z))eye.x=a
    if(valid(eye.x,b))eye.z=b
   }
 }
 walking=old.distanceTo(eye)>.0001
 if(walking){
   focus=-1;stopTransition()

 }
 else if(dt>0)walkTo=null
 if(S.boarded&&eye.distanceTo(V(0,1.71,2.26))>4.3)back()

}
const basicFov=()=>cl(100/cam.aspect,53,63)
// Camera knots in Transit rack coordinates. The view grazes the right
// shoe, banks inboard over the rail and waits below the armillary.
const transitRail=[
 // seconds     lens centre       point of interest       vertical FOV, roll
 [ .66,  1.47,1.985,2.242,  .06,1.94,.15, 40,-.028],
 [1.12,  1.14,1.889,2.286,   .1,1.93,.16, 39,-.017],
 [1.73,   .56,1.721,2.101,  .44,1.84,.14, 39, .007],
 [2.34,   .81,1.666,1.294, 1.34,1.93,.12, 51, .064],
 [2.87,  1.21,1.722, .818, 1.64,2.24,.16, 61, .095],
 [3.35,  1.32,2.168, .696, 1.66,2.71,.18, 58, .065],
 [3.88,  1.21,2.806, .939, 1.55,3.46,.17, 61,-.044],
 [4.46,  1.19,3.516,1.347, 1.61,4.36,.31, 59,-.072],
 [5.09,  1.02,3.881,2.182, 1.12,4.91,.37, 55,-.057],
 [5.88,   .43,3.289,3.277,  .23,4.93,.41, 55,-.026],
 [6.87,  .052,2.837,3.646,    0,4.94,.39, 52, .012],
 [8.36, -.389,2.791,3.412,    0,4.94,.39, 53, .006],
 [8.93, -.418,2.802,3.431,    0,4.94,.39, 53,    0],
 [9.62, -.301,2.839,3.493,    0,3.13,.62, 62,    0],
 [10.27, -.032,1.86,3.271,    0, .84,.98, 49,    0]]
// In world metres. Each setup records a physical event from a chosen
// sightline. No part or moving hand is a camera target. Two setups at
// different locations can meet on a mechanical impact without a fly-through.
window.raceChase=()=>{
 if(inspection?.station===5&&!releaseView&&!jump)releaseView={name:'race',start:clock}
}
const releaseShots={
 casting:{end:2.87,out:.46,frames:[[
   [.29,7.54,2.51,-1.61,6.51,1.52,-3.14,46,-.04],
   [.97,7.84,2.48,-1.35,6.57,2.23,-2.68,43,0],
   [1.85,7.24,2.64,-.66,6.75,2.48,-2.55,42,.025],
   [2.51,6.68,2.51,-.31,6.75,2.11,-2.58,45,0]
 ]]},
 race:{end:5.45,out:.58,frames:[[
   [.25,-7.25,1.47,4.67,-7.76,1.2,6.66,44,.023],
   [.76,-7.62,.93,4.92,-7.72,.55,6.3,40,.01],
   [1.36,-7.64,.57,5.09,-7.9,.16,6.34,41,0]
 ],[
   [1.37,-7.13,.84,5.84,-8.08,.06,4.31,54,-.055],
   [2.15,-7.57,.72,4.05,-8.42,.06,2.68,56,-.024],
   [2.93,-7.56,.76,.31,-8.41,.07,-1.19,52,.025],
   [3.48,-7.19,1.05,-.84,-7.83,.14,-2.99,55,.035],
   [4.16,-6.13,1.47,.13,-5.89,1.34,-4.2,62,0],
   [4.88,-5.62,2.93,1.64,-5.62,2.52,-4.36,63,0]
 ]]},

 unship:{end:4.08,out:.58,frames:[[
   [.28,1.82,1.24,3.25, .67,.766,1.70, 44,-.03],
   [1.13,2.49,1.57,4.81, .39,1.49,1.82, 53,-.015],
   [2.41,1.96,2.12,6.13, .05,2.59,1.39, 57,0],
   [3.52,.15,1.89,6.84, 0,1.69,1.06, 44,0]
 ]]},
 interlock:{end:3.32,out:.56,frames:[[
   [.24,2.01,1.127,3.31, 1.185,1.044,2.58, 35,-.071],
   [.83,2.568,1.49,3.25, 1.614,1.229,2.376, 30,-.034],
   [1.51,3.06,1.52,2.631, 1.972,1.363,2.054, 31,.012],
   [1.74,3.106,1.46,2.58, 1.972,1.363,2.054, 33,.012]
 ],[
   [1.75,.081,.526,3.803, 0,.748,2.713, 32,0],
   [2.03,0,.572,3.89, 0,.724,2.714, 32,0],
   [2.82,0,.896,5.971, 0,1.15,2.058, 43,0]
 ]]},
 gasket:{end:5.76,out:.74,frames:[[
   [.32,1.59,2.799,3.563, .968,2.531,2.044, 33,.035],
   [.97,2.79,2.88,2.858, 1.56,2.54,1.454, 36,.03],
   [1.58,3.365,3.171,.939, 1.55,2.56,.502, 39,0]
 ],[
   [1.63,.762,4.187,2.703, .345,3.09,1.013, 41,.041],
   [2.52,.137,4.371,2.771, 0,3.125,.968, 45,.017],
   [3.03,-.179,3.937,3.162, 0,3.204,1, 47,0],
   [3.96,-1.25,2.953,5.293, 0,3.43,.919, 57,-.025],
   [4.87,-2.744,1.532,6.31, 0,1.862,1.02, 42,0],
   [5.19,-2.976,1.493,6.381, 0,1.833,1.036, 42,0]
 ]]},
 transfer:{end:2.94,out:.59,frames:[[
   [.22,-4.48,2.32,3.74, -8.24,1.45,1.64, 48,0],
   [.824,-5.24,2.83,4.66, -8.23,.91,1.64, 47,0],
   [1.08,-4.87,2.88,5.1, -8.21,.78,1.64, 51,0],
   [1.39,-3.22,2.65,5.21, -3.8,.76,1.64, 55,0],
   [1.83,.427,1.32,4.879, 0,.937,1.54, 44,0],
   [2.362,-.613,1.032,5.629, 0,1.37,1.71, 43,0]
 ]]}
}
let releaseView=null
function faceReturn(){
 inspection=null;sequence=look=walkTo=null;focus=-1;zoom=1
 yaw=Math.atan2(eye.x,eye.z-1);pitch=Math.atan2(1.6-eye.y,Math.hypot(eye.x,eye.z-1))
 syncLens()
}
function facePod(){
 // Leave the player standing by the press, looking where the drive arrived.
 inspection=null;sequence=look=walkTo=null;focus=-1;zoom=focusZoom=1
 yaw=Math.atan2(eye.x,eye.z-1)
 pitch=Math.atan2(1.45-eye.y,Math.hypot(eye.x,eye.z-1))
 syncLens()
}
function clearRelease(){
 if(!releaseView)return
 const name=releaseView.name
 if(releaseView.link){releaseView.link.removeFromParent();releaseView=null;return}
 if(name==='signal'){releaseView=null;if(restored())faceReturn();return}
 if(name==='casting'){window.finishCasting?.();releaseView=null;return}
 if(name==='race'){releaseView=null;return}
 if(name==='transfer')facePod()
 else{
   podCycle.finish(name)
   sfx('podStop',4)
 }
 releaseView=null
}
// Follow the live carrier signal around the aperture, without moving
// the player or changing the destination machine's working state.
const tracerMaterial=flat(0x97faff),thermalMaterial=flat(0xffbd63)
function chase(heat){
 if(releaseView||jump||!inspection)return
 const x=inFlood()?5.35:-5.52
 const knots=heat?[[7.69,2.455,-3.06],[7.12,3.96,-2.58],[4.63,4.28,-1.87],[2.53,3.98,.51],[x*.35,3.95,2.34],[x,3.62,4.97],[x-1.62,3.506,6.32]]:
 [[-3.92,1.92,5.85],[-3.71,.47,4.71],[-3.22,.19,2.38],[-3.03,.19,.18],[-3.74,.16,-2.18],[-6.15,.35,-3.24],[-7.31,1.35,-3.79]]
 const curve=new T.CatmullRomCurve3(knots.map(k=>V(...k)))
 const link=group(scene),tip=ball(link,heat?thermalMaterial:tracerMaterial,0,0,0,.074)
 glow(tip,0,0,0,1.02,heat?0xffab44:0x42d4ff)
 const wake=Array.from({length:18},(_,i)=>ball(link,tip.material,0,0,0,.05-i*.0026))
 releaseView={name:'relay',start:clock,curve,tip,wake,link,heat}
 sfx('chime',heat?2:0,.52)
}
window.datumChase=()=>chase(false)
window.wickChase=()=>chase(true)
function frameRelease(){
 if(!releaseView)return
 const {name,start}=releaseView,shot=releaseShots[name],t=clock-start
 if(releaseView.link){
   if(t>=5.9||S.era!=='future'||jump){clearRelease();return}
   const {curve,tip,wake,heat}=releaseView
   const u=easeLens(cl((t-.48)/4.14,0,1))
   curve.getPointAt(u,tip.position)
   wake.forEach((o,i)=>{const v=u-.006*(i+1);o.visible=v>0&&t<4.8;curve.getPointAt(Math.max(0,v),o.position)})
   const old=cam.position.clone(),rot=cam.quaternion.clone()
   const k=easeLens(cl(t/.64,0,1))*easeLens(cl((5.9-t)/1.1,0,1))
   const pos=curve.getPointAt(Math.max(0,u-.105))
   pos.x+=1.18*sin(pi*u)
   pos.z+=(heat?1:-1)*1.62*cos(pi*u)
   pos.y+=heat?-.45:.74
   cam.position.copy(pos);cam.lookAt(tip.position);cam.rotateZ(.055*sin(t*2.28))
   cam.position.lerp(old,1-k);cam.quaternion.slerp(rot,1-k);cam.fov+=(48-cam.fov)*k
   if(u===1&&!releaseView.hit){releaseView.hit=true;sfx('chime',heat?2:0,.42)}
   return
 }
 if(name==='signal'){
   if(t>=7.9||jump||!restored()){releaseView=null;return}
   if(t<3.45)return
   const path=[
    [3.45,-4.36,1.97,-1.94,-4.03,.44,-4.17,54,0],
    [4.12,-3.27,.64,-3.3,-4.03,.18,-4.23,48,-.035],
    [4.59,-4.91,.57,-3.88,-3.39,.10,-3.35,54,.025],
    [5.5,-3.35,.46,-2.37,-1.73,.18,-1.24,55,.045],
    [6.15,-2.21,.58,-1.55,-.64,.34,.3,57,0],
    [6.84,-1.1,1.47,-1.95,0,1.51,1,49,-.035],
    [7.29,-.36,1.79,-2.29,0,1.6,1,44,0]]
   const blend=easeLens(cl((t-3.45)/.61,0,1))*easeLens(cl((7.9-t)/.61,0,1))
   const pos=cam.position.clone(),q=cam.quaternion.clone(),at=k=>railValue(t,k,path)
   cam.position.set(at(1),at(2),at(3));cam.lookAt(at(4),at(5),at(6));cam.rotateZ(at(8))
   cam.position.lerp(pos,1-blend);cam.quaternion.slerp(q,1-blend)
   cam.fov+=(at(7)-cam.fov)*blend
   return
 }
 if(name==='transfer'&&t>=shot.end-shot.out&&inspection)facePod()
 if(t>=shot.end||jump||S.era!=='now'||S.boarded){releaseView=null;return}
 const path=shot.frames.findLast(line=>line[0][0]<=t)||shot.frames[0]
 const k=n=>railValue(t,n,path)
 const side=name==='interlock'?podCycle.side:1
 const pos=cam.position.clone(),q=cam.quaternion.clone()
 cam.position.set(side*k(1),k(2),k(3))
 cam.lookAt(side*k(4),k(5),k(6))
 cam.rotateZ(side*k(8))
 const blend=easeLens(cl(t/shot.frames[0][0][0],0,1))*easeLens(cl((shot.end-t)/shot.out,0,1))
 cam.quaternion.slerp(q,1-blend);cam.position.lerp(pos,1-blend)
 const fov=360/pi*Math.atan(Math.tan(k(7)*pi/360)*Math.max(1,1.78/cam.aspect))
 cam.fov+=blend*(fov-cam.fov)
}
function railValue(t,k,q=transitRail){
 const last=q.length-1
 if(t<=q[0][0])return q[0][k]
 if(t>=q[last][0])return q[last][k]
 const j=q.findIndex(e=>e[0]>=t),a=q[j-1],b=q[j]
 const p=q[Math.max(0,j-2)],n=q[Math.min(last,j+1)]
 const dt=b[0]-a[0],u=(t-a[0])/dt
 const m=j===1?0:dt*(b[k]-p[k])/(b[0]-p[0])
 const v=j===last?0:dt*(n[k]-a[k])/(n[0]-a[0])
 return a[k]+(b[k]-a[k])*easeLens(u)+u*(1-u)*((1-u)*m-u*v)
}
function travelLens(){
 const t=transitPass.t
 if(!transitPass.active)return
 const knot=k=>railValue(t,k)
 const point=k=>V(5.91-knot(k),knot(k+1),6.088-knot(k+2))
 const a=easeLens(cl(t/.66,0,1))*(1-easeLens(cl((t-9.64)/1.08,0,1)))
 const pos=cam.position.clone(),rot=cam.quaternion.clone()
 cam.position.copy(point(1))
 cam.lookAt(point(4))
 cam.rotateZ(knot(8))
 cam.position.lerp(pos,1-a);cam.quaternion.slerp(rot,1-a)
 const fov=360/pi*Math.atan(Math.tan(knot(7)*pi/360)*Math.max(1,1.73/cam.aspect))
 cam.fov+=a*(fov-cam.fov)
}
// The lens sits on the press normal. The player's saved pose stays in
// the aisle. Both tools occupy the same fixture and share one focus lock.
// Fit the entire swept volume, including the raised hand and the lowest
// release point. Measure at the front face rather than the panel centre.
function stationLens(i){
 if(i===window.returnIndex){
   const d=Math.hypot(eye.x,eye.z-1)
   return [eye.x,1.6,eye.z,Math.atan2(eye.x,eye.z-1),2.18,2.18,eye.z-d]
 }
 if(i===window.presentIndex)return [0,1.68,5.65,0,2.52,3.52,3.42]
 if(i===window.tideIndex)return [-5.83,1.79,1.36,pi,4.38,6.34,5.78]
 const {x,y,z}=stations[i].position,south=z>0
 const v=specs[i].views[0],front=z+(south?-1:1)*.83
 return [x,y,z+(south?-1:1)*5.4,south?pi:0,v.span*1.08,v.width*1.13,front]
}
function boardHelm(){
 // Cut to the face of the instruments. The player's floor pose stays
 // outside the carriage for Back. Use the forward grip plane for fit.
 S.boarded=true
 inspection={station:cabinIndex,field:'fixed',before:{yaw,pitch,zoom},
   fixed:[0,1.69,3.14,0,.69,1.24,2.34],settle:.38}
 focus=cabinIndex
 syncLens()
}
function frameStation(dt){
 const q=inspection
 if(!q?.fixed)return
 q.settle=Math.min(.38,q.settle+dt)
 const [x,y,z,a,h,w,front,tilt=0,distance=Math.abs(front-z)]=q.fixed,t=easeLens(q.settle/.38)
 if(q.previous){
   cam.position.copy(q.previous[0]);cam.quaternion.copy(q.previous[1]);cam.fov=q.previous[2]
   // Sweep around the hull instead of passing through the chair.
   if(t===1)q.previous=null
 }
 cam.position.lerp(V(x,y,z),t)
 if(q.previous&&q.orbit)cam.position.x+=5*Math.sin(pi*t)
 cam.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(tilt,a,0,'YXZ')),t)
 const span=Math.max(h,w/cam.aspect)/focusZoom
 cam.fov+=(360/pi*Math.atan(span/(2*distance))-cam.fov)*t
}
function pressLens(dt){
 const q=inspection
 if(!q||!pressStation(q.station)||S.coreFit)return
 const target=S.fabricated?coreIndex:window.assemblyIndex
 if(q.station!==target){
   q.station=target;focus=target
   q.fromX=q.pressX;q.fromHeight=q.height;q.settle=0
 }
 const head=target===coreIndex
 q.settle=Math.min(.38,q.settle+dt)
 const t=easeLens(q.settle/.38)
 const y=head?1.54:2
 q.height=q.fromHeight==null?y:q.fromHeight+(y-q.fromHeight)*t
 const align=q.fromHeight==null?t:1
 const span=Math.max(head?2.88:3.42,3.85/cam.aspect)/focusZoom
 const targetX=head?-4.59:window.bedX+3.73
 q.pressX=q.fromX==null?targetX:q.fromX+(targetX-q.fromX)*t
 cam.position.lerp(V(q.pressX,q.height,window.bedZ),align)
 cam.quaternion.slerp(new T.Quaternion().setFromAxisAngle(V(0,1,0),pi/2),align)
 cam.fov+=(360/pi*Math.atan(span/(2*3.4))-cam.fov)*align
}
function view(dt){
 if(restored()&&!jump&&inspection?.station!==window.returnIndex){
   if(releaseView?.name==='signal'){
     if(clock-releaseView.start>=7.08&&inspection)faceReturn()
   }else if(inspection)faceReturn()
 }
 walk(dt)
 followContact(dt)
 advanceAngles(dt)
 if(look){
  const q=1-Math.exp(-dt*17)
  yaw+=Math.atan2(sin(look.yaw-yaw),cos(look.yaw-yaw))*q;pitch+=(look.pitch-pitch)*q;zoom+=(look.zoom-zoom)*q
  if(Math.abs(look.zoom-zoom)+Math.abs(look.pitch-pitch)+Math.abs(sin((look.yaw-yaw)*.5))<.0005){({yaw,pitch,zoom}=look);look=null}
 }
 syncLens()
 cam.fov=360/pi*Math.atan(Math.tan(basicFov()*pi/360)/zoom)
 cam.position.copy(eye);cam.rotation.set(pitch,yaw,0,'YXZ')
 frameStation(dt);pressLens(dt)
 // Bring both pulleys into view even when the player worked close to the gauges.
 if(inspection?.driveStart!=null){
   const elapsed=clock-inspection.driveStart
   // Cut to the receiving end during the actual pressure stroke.
   if(elapsed>.63&&elapsed<1.9){
     if(S.cast){cam.position.set(-6.23,1.27,-.19);cam.lookAt(-8.63,.48,1.62)}
     else{cam.position.set(-2.6,1.55,3.7);cam.lookAt(-3.35,.53,1)}
     cam.fov=51
   }
   const t=easeLens(cl((elapsed-1.55)/1.06,0,1))
   cam.position.lerp(V(-5.62,2.93,1.64),t)
   cam.quaternion.slerp(new T.Quaternion(),t)
   cam.fov+=(360/pi*Math.atan(Math.max(6.24,6.72/cam.aspect)/10.12)-cam.fov)*t
 }
 const transit=inspection?.station===1&&inspection
 if(transit){
   transit.align=Math.min(1,(transit.align||0)+dt/.38)
   const u=easeLens(transit.align),v=transit.mirror=cl((transit.mirror??(S.locked||S.seatEarned?1:0))+(drag?.c?0:dt)*(S.locked||S.seatEarned?1:-1)/.56,0,1)
   const lower=easeLens(v)
   cam.position.lerp(V(5.91,1.68-lower,3.63-1.19*lower),u)
   const at=V(5.91,2.26-1.61*lower,5.72-.695*lower)
   const rot=cam.quaternion.clone();cam.lookAt(at);cam.quaternion.slerp(rot,1-u)
   const span=Math.max(2.28-1.03*lower,(3.56-.48*lower)/cam.aspect)
   cam.fov+=(360/pi*Math.atan(span/(2*(1.72+.82*lower)))-cam.fov)*u
 }
 travelLens();frameRelease();frameBed();syncFilm();showFace()
 if(jump?.to==='home'&&S.era==='future'){
   const f=easeLens(cl(jump.t/.88,0,1)),target=V(0,1.6,1)
   cam.position.lerp(target,1.06*f)
   cam.fov+=(85-cam.fov)*f
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 markerUpdate()
}
let sampleTime=0,sampleN=0,slowFrames=0,lightMode=tabletSurface,fastWindows=0,skipAdaptiveFrame=false
const forwardVec=new T.Vector3(),soundFrame={}
function suspendAdaptation(){
 sampleTime=sampleN=fastWindows=0
 skipAdaptiveFrame=true
}
function adapt(dt){
 if(document.hidden||!Number.isFinite(dt)||dt<=0)return
 // Discard the first resumed frame, but count slow active frames. Cap each
 // sample so one foreground stall cannot stand in for an entire window.
 if(skipAdaptiveFrame){skipAdaptiveFrame=false;return}
 sampleTime+=Math.min(dt,.6);sampleN++;slowFrames=(slowFrames<<1|(dt>.05?1:0))&4095;if(renderLevel>0&&[...Array(12)].filter((_,i)=>slowFrames>>i&1).length>=8){renderLevel--;slowFrames=0;renderer.setPixelRatio(renderScale());lightMode=tabletSurface||renderLevel<=1;sampleTime=0;sampleN=0;return}
 if(sampleTime<(tabletSurface?.95:1.6))return
 const average=sampleTime/sampleN,old=renderLevel
 // Keep headroom for fast touches. Raise detail only after several good windows.
 if(average>1/(tabletSurface?35:28))renderLevel=Math.max(0,renderLevel-(average>.064?2:1))
 fastWindows=average<1/49?fastWindows+1:0
 if(fastWindows>=(tabletSurface?10:4)){renderLevel=Math.min(topLevel,renderLevel+1);fastWindows=0}
 if(old!==renderLevel){
   renderer.setPixelRatio(renderScale())
   lightMode=tabletSurface||renderLevel<=1
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 }
 sampleTime=sampleN=0
}
let last=performance.now(),lastSave=0,lastThroat=S.throat
document.addEventListener('visibilitychange',suspendAdaptation)
// A passenger's memory. The real viaduct simulation runs only on the return.
let dreamTime=0,windowGlass,primed=false
function passengerView(dt){
 if(!windowGlass){
   windowGlass=document.createElement('canvas')
   windowGlass.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9999;background:#030a11'
   document.body.append(windowGlass)
 }
 const t=dreamTime+=dt
 // Keep the bogies in sync with the passenger view, including frame stalls.
 WorksSound.update(dt,{memoryTrain:.29*cl(t/.45,0,1)*cl((5.58-t)/.44,0,1)})
 if(t<5.58&&t>=4.92&&t-dt<4.92)WorksSound.play('rail',-1,.42)
 if(t<5.8&&t>=5.36&&t-dt<5.36)WorksSound.play('seal',-1,.48)
 if(!primed&&t>=5.7){
   // Submit the first workshop render beneath the blackout.
   primed=true;for(const spec of specs)spec.tick(0)
   tickHall(0);view(0);renderer.render(scene,cam)
 }
 if(t>=10){
   windowGlass.remove();windowGlass=null;S.premonition=false;S.sawCrash=true
   priorStory='';save();return
 }
 const v=windowGlass,w=Math.round(800*innerWidth/innerHeight)
 if(v.width!==w||v.height!==800){v.width=w;v.height=800}
 const c=v.getContext('2d'),x=w/2
 const ramp=(a,b)=>cl((t-a)/(b-a),0,1)
 function rect(color,l,y,a,b){c.fillStyle=color;c.fillRect(l,y,a,b)}
 function grad(y,end,...colors){
   const g=c.createLinearGradient(0,y,0,end)
   colors.forEach((q,i)=>g.addColorStop(i/(colors.length-1),q));return g
 }
 function patch(color,...pts){
   c.fillStyle=color;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.closePath();c.fill()
 }
 function light(u,y,r,col){
   const g=c.createRadialGradient(u,y,0,u,y,r)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
   rect(g,u-r,y-r,2*r,2*r)
 }
 function lettering(s,y,size,color,font='Georgia'){
   c.textAlign='center';c.font=size+'px '+font;c.fillStyle=color;c.fillText(s,x,y,w*.91)
 }
 const shock=ramp(4.9,5.55)**2
 c.save()
 c.translate(x,400);c.rotate(.006*sin(t*4)-shock*.18);c.scale(1.12+t*.012,1.12+t*.012);c.translate(-x,-400)
 c.save()
 c.beginPath();c.roundRect(x-w*.44,-165,w*.88,715,94)
 c.clip()
 rect(grad(-20,550,'#03121f','#19445c','#819ca1','#244153','#092837'),0,-120,w,700)
 for(let i=0;i<84;i++){
   let u=(i*93+90*t)%(w+160)-80,h=38+64*sin(i*31)**2
   rect('#102838',u,335-h,90,h)
   for(let n=0;n<8;n++)if((i+n)%3)rect('#ffdc9c88',u+n*10,344-h+7*(i%3),5,3)
   for(let j=0;j<4;j++)rect((i+j)%3?'#ffd096aa':'#94ecebaa',u+j*15,352+sin(i)*7,4,1+sin(i+j)**2*47)
   rect('#ffd8ac',u,320,29,4);light(u,320,34,'#ffaf6544')
 }
 for(let j=0;j<220;j++)rect('#90d5e933',(j*71+t*120)%(w+80)-80,340+j%71*3,57,1.3)
 for(let i=-1;i<w/410+1;i++){
   let u=i*410+(t*664)%410
   patch('#081722',u,-30,u+42,-30,u+415,570,u+370,570)
   rect('#06131e',u,0,44,565);rect('#507283',u,0,4,560)
   rect('#ffc68e',u-10,209,68,6);light(u,210,97,'#ff975e80')
 }
 rect('#0d1a24',0,413,w,13);rect('#83acb9',0,413,w,2)
 for(let i=0;i<370;i++){
   const u=i*239%w,y=(i*79+t*(i%7+2))%555
   rect('#b9e8ed55',u,y,2,3+i%5);rect('#02152466',u-1,y+3+i%5,4,2)
 }
 c.globalCompositeOperation='screen'
 for(let j of [-1,1]){
   const u=x+170+j*97,y=270+shock*138,r=6+shock*72
   light(u,y,r*8,'#d0faff');light(u,y,r*2,'#ffffff');rect('#bbf8ff66',u-r*9,y,r*18,3)
 }
 patch('#ffedce22',x-540,27,x+250,27,x+355,48,x-475,48)
 c.restore()
 rect(grad(540,690,'#020c13','#63808c','#172b38','#081926','#030a11'),0,540,w,370)
 rect('#c1e0db88',0,560,w,2)
 lettering('M E R I D I A N     /     0 1                                      03 · 16 · 57',131,23,'#dcf7f6','monospace')
 c.translate(x-80+shock*590,558-112*shock+sin(16*t)*2);c.rotate(-shock*.59)
 light(0,0,208,'#ffa87344')
 patch('#fcdfaa',-157,-74,0,-120,144,-74,0,-48)
 patch('#b6966b',-157,-74,0,-98,144,-74,0,-48)
 patch('#fff1ce',-95,-39,0,-164,0,-12);patch('#c19f79',0,-164,98,-39,0,-12)
 patch(grad(-65,0,'#ffedc6','#d59f6b'),-157,-74,0,-43,93,0,-90,0)
 patch('#fff6db',144,-74,90,0,-91,0)
 c.restore()
 rect(grad(550,790,'#020b1300','#020b13'),0,550,w,250)
 rect('rgba(2,8,14,'+Math.max(1-ramp(0,.5),ramp(5.48,5.59))+')',0,0,w,800)
 if(t<5.5){
   c.globalAlpha=Math.min(ramp(.25,.7),1-ramp(4.95,5.4))
   lettering(t<3?'“Dad, I kept the boat you folded.”':'“Can you see me from the bridge?”',710,39,'#fff1df')
 }else{
   c.globalAlpha=Math.min(ramp(5.85,6.4),1-ramp(9.4,10))
   lettering('03 · 17',303,32,'#9ad8df','monospace')
   lettering('My daughter takes that train tomorrow.',404,46,'#fff1df')
   lettering('I have until then to stop it.',469,40,'#fff1df')
 }
 c.globalAlpha=1
}
function frame(now){
 syncFilm()
 if(window.halted||!$('info').hidden){suspendAdaptation();last=now;requestAnimationFrame(frame);return}
 if(S.premonition){suspendAdaptation();passengerView(cl((now-last)/1000,0,.18));last=now;requestAnimationFrame(frame);return}
 adapt((now-last)/1000);{const hz=lightMode?6:10;if(Math.trunc(clock*hz)!==Math.trunc((clock+(now-last)/1000)*hz))renderer.shadowMap.needsUpdate=true}
 let dt=cl((now-last)/1000,0,.18);last=now;clock+=dt
 for(let spec of specs)spec.tick(dt)
 tickTime(dt);tickHall(dt)
 motes.rotation.y=sin(clock*.1)*.035
 view(dt);annotations()
 Object.assign(soundFrame,soundState,{passage:jump?Number($('flash').style.opacity):0,roll:S.era==='now'&&S.stage<3?Math.abs(S.bv):0,field:Math.abs(S.throat-lastThroat)/Math.max(dt,.01),clutch:S.throttle,tide:inFlood()?1-S.pastWater:0,shadeFit:S.shadeFit,cellFit:S.cellFit,eye:cam.position,forward:cam.getWorldDirection(forwardVec),flow:water.visible?S.inlet*.1:0,power:Number(water.visible&&driven()),beam:S.era==='future'&&S.beamPower,heat:hot()?1:.22,walking,inspecting:!!inspection,spin:Math.max(S.rpm,S.run||S.coreSpin>0?1:0),proofRate:S.fabricated&&S.coreSpin?Math.sqrt(2.5956/currentBuild().inertia):1,relay:focus===window.opticsIndex,archive:focus===window.archiveIndex,focus});WorksSound.update(dt,soundFrame)
 lastThroat=S.throat;renderer.render(scene,cam)
 if(clock-lastSave>2&&!drag){lastSave=clock;save()}
 requestAnimationFrame(frame)
}
window.onpagehide=()=>{if(!replacing)save()}
S.boarded=false;S.run=false;S.throttle=S.beltL=S.beltR=S.glassDraw=S.rpm=S.dwell=0
if(window.storyHost?.firstVision)S.premonition=true
if(S.premonition)S.era='now'
recoverClear()
zone();arrive()
if(window.storyHost){
 const host=window.storyHost
 document.body.classList.add('hosted')
 $('reset').hidden=true
 $('pause').hidden=false
 $('pause').onclick=()=>host.pause()
 const q=S.pose
 // Migrate an in-progress press from the old freestanding location once.
 const legacyPress=S.era==='now'&&!S.coreFit&&(assemblyOpen()||S.fabricated)&&!q?.wallBay
 if(!legacyPress&&q?.era===S.era&&[q.x,q.z,q.pitch,q.yaw,q.zoom].every(Number.isFinite)&&valid(q.x,q.z)){
  eye.set(q.x,1.68,q.z);yaw=q.yaw;pitch=cl(q.pitch,-1.5,1.5);zoom=1;syncLens()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!window.halted)window.onblur()})
 save()
}
window.canRefit=()=>S.era==='now'&&S.fabricated&&!S.coreFit&&!jump
window.refit=()=>{if(reopenBed()){resetLook();dismissSight();eye.set(-4.91,1.68,window.bedZ);yaw=pi/2;pitch=.06;zoom=1;view(0)}}
window.haltGame=on=>{
  suspendAdaptation()
  if(on){
   window.halted=true;walkTo=null;window.onblur();$('nub').style.transform='';WorksSound.mute?.()
  }else{
   last=performance.now();window.halted=false;wakeAudio();speaker()
  }
 }
frame(last)
window.storyHost?.ready()
