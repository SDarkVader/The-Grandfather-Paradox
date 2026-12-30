function advance(t=.033){for(let i=0;i<t*30;i++)frame(last+1000/30)}
function stand(x,z,a,b,c,mag=1){
 stopTransition();inspection=null
 eye.set(x,1.68,z)
 const d=V(a,b,c).sub(eye)
 if(!valid(x,z))throw Error('Invalid floor location '+[x,z])
 yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));look=null;zoom=mag;advance()
}
function selectForTest(c,p=project(grip(c))){
 if(lockedView())return
 const e={clientX:p.x,clientY:p.y,pointerId:1,button:0}
 canvas.onpointerdown(e);canvas.onpointerup(e)
 verify(inspection?.station===c.station||inspection?.dockFace&&dockGrips.has(c.id),'Failed to select '+c.id)
 advance(.47)
}
function aimFor(c){
 const i=c.station,id=c.id
 const data={
  0:[-4.27,-.17,-4.27,1.87,-3.55],
  1:[5.86,2.33,5.84,2.24,6],
  2:[6.29,-.82,6.32,1.18,-3.26],
  3:[S.travel/2,S.travel>9?3.99:5.12,S.travel/2,2.12,1.74],
  4:[-.27,5.38,0,1.7,1.74],
  5:[-6,2.71,-6,2.25,6.9],
  6:S.era==='future'?[-5.68,2.29,-5.84,1.84,6.47]:[-5.78,1.86,-5.78,.4,-2.25],
  7:[-4.91,1.64,-8.32,1.49,1.64,1.12],
  8:[-.04,3.55,0,1.71,2.29,1.65],
  9:[5.34,1.62,5.35,2.98,6.74],
  10:[5.34,1.06,5.35,2.65,-3.47],
  11:[-5.52,2.1,-5.52,2.2,6.67]
 }
 if(id==='fitDatum')data[i]=[-5.35,.45,-5.35,1.62,-4.1]
 if(c.lens)data[3]=[0,c.lens[2],c.lens[6],c.lens[1],c.lens[2]]
 if(id==='raceSeat')data[4]=[-5.19,1,-2.36,1.63,1]
 if(id==='reset')data[0][3]=3.9
 if(id==='lens'||id==='fan'||id==='seatGrip')data[1]=[5.91,2.44,5.91,.68,5.4,1.29]
 if(id.startsWith('die'))data[2]=[6.55,-1.96,6.63,1.01,-3.38,1.42]
 if(id==='ladle')data[2]=[5.1,-.83,5.1,1.93,-2.7]
 if(id==='traverse')data[3]=[Math.max(0,S.travel*.5-.79),5.16,S.travel*.5,5.11,2.16]
 if(id==='clevis')data[3]=[.83,4.45,.9,1.01,1.88]
 if(id==='counter')data[4]=[-4.36,3.15,-3.94,1.49,.59]
 if(['fitbrakeCam','loadRim','spin','padL','padR','ringRail','takeRim'].includes(id))data[4]=[-4.98,-1.39,-8.24,1.62,-1.39]
 if(id==='keel')data[4]=[-3.04,4.61,-2.04,.36,1.34]
 if(id==='canopy')data[4][3]=3.93
 if(id==='hatch')data[4]=[-.18,5.85,0,1.73,2.41]
 if(id==='fin1')data[3]=[.18,-3.64,0,1.44,-.5]
 if(id==='fin4')data[3]=[.24,5.45,0,.85,2.41]
 if(id==='couch'||id==='seatback')data[4]=[-.64,3.92,0,1.15,1.81]
 if(id==='enter')data[4]=[-.04,3.55,0,1.68,1.81]
 if(id==='hammer')data[6][3]=1.17
 if(id==='lampRaft'||id==='sluice')data[6][3]=-.39
 stand(...data[i])
 // Bring the grip into view from the same spot on a narrow screen.
 let screen=project(grip(c))
 if(screen.x<42||screen.x>innerWidth-42||screen.y<65||screen.y>innerHeight-80){
   let d=grip(c).sub(eye)
   yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
   advance()
 }
}
function testMove(id,value,viewIndex=0,selected=false){
 let c=controls.find(t=>t.id===id)
 if(!selected&&!S.boarded){
   const wanted=partFace(id)
   if(inspection?.recess!==c.lens)aimFor(c)
   else if(inspection?.face&&wanted&&((inspection.station===2)===(c.station===2))&&
      (inspection.station===c.station||S.dock)){
     for(let n=0;n<5&&inspection.face!==wanted;n++){
       verify(!faceButton.hidden,'Missing face '+id)
       faceButton.onclick();advance(.5)
     }
     verify(inspection.face===wanted,'Unreachable face '+id)
   }else if(inspection?.station!==c.station)aimFor(c)
 }
 let a=grip(c),center=project(origin(c))
 let p=project(a)
 let bounds=new T.Box3;for(let obj of c.objs)bounds.expandByObject(obj)
 let ok=q=>q.x>1&&q.y>30&&q.x<innerWidth-1&&q.y<innerHeight-65&&pick(q.x,q.y)===c&&(c.kind!=='turn'||q.distanceTo(center)>15)
 if(!ok(p)){
 let list=[],min=V(Infinity,Infinity,0),max=V(-Infinity,-Infinity,0)
 for(let x of [bounds.min.x,bounds.max.x])for(let y of [bounds.min.y,bounds.max.y])for(let z of [bounds.min.z,bounds.max.z]){
 let v=project(V(x,y,z));min.x=Math.min(min.x,v.x);min.y=Math.min(min.y,v.y);max.x=Math.max(max.x,v.x);max.y=Math.max(max.y,v.y)}
 for(let i=0;i<16;i++)for(let j=0;j<16;j++)list.push(new T.Vector2(min.x+(i+.5)/16*(max.x-min.x),min.y+(j+.5)/16*(max.y-min.y)))
 list.sort((x,y)=>x.distanceTo(p)-y.distanceTo(p))
 let pt=list.find(ok)
 if(!pt){console.log('CANT GRAB',id,p,focus,sub);throw Error(id)}
 p=pt
 }
 if(!lockedView()){selectForTest(c,p);return testMove(id,value,viewIndex,true)}
 function event(p){return {clientX:p.x,clientY:p.y,pointerId:1,button:0}}
 canvas.onpointerdown(event(p))
 let d=drag,goal=p
 if(c.kind==='hold'){advance(value)}else if(c.kind==='turn'){
 let v=angleVec(d,p.x,p.y).multiplyScalar(.26)
 let steps=Math.ceil(Math.abs(value-d.value)/.15)
 let start=d.value
 for(let i=1;i<=steps;i++){let u=v.clone().applyAxisAngle(d.axis,(value-start)*i/steps)
 goal=project(d.center.clone().add(u));canvas.onpointermove(event(goal))}
 }else if(c.kind==='plane'){
 goal=project(d.startPoint.clone().add(V(...value)));canvas.onpointermove(event(goal))
 }else if(c.kind==='pull'){
 goal=p.clone().addScaledVector(d.direction,value-d.value)
 if(['cage','fin1','fin2','fin3','fin4','draw','traverse','keel','ringRail','dieSlide'].includes(id)&&
    (goal.x<0||goal.y<0||goal.x>innerWidth||goal.y>innerHeight)){
   const yaw0=yaw,pitch0=pitch,zoom0=zoom,eye0=eye.clone(),delta=goal.clone().sub(p)
   const xLimit=delta.x>0?innerWidth-4:4,yLimit=delta.y>0?innerHeight-4:4
   goal=p.clone().addScaledVector(delta,Math.min(1,delta.x?(xLimit-p.x)/delta.x:1,delta.y?(yLimit-p.y)/delta.y:1))
   canvas.onpointermove(event(goal))
   for(let k=0;k<110&&Math.abs(c.get()-value)>.028;k++)advance()
   verify(eye.distanceTo(eye0)<.00001&&yaw===yaw0&&pitch===pitch0&&zoom===zoom0,'Camera moved during contact')
   console.log('Edge pull',id,c.get())
 }else canvas.onpointermove(event(goal))
 }
 canvas.onpointerup(event(goal))
 advance()
 console.log(id, c.get?.(),value)
}
function verify(value,msg){if(!value)throw Error(msg)}
let m=testMove
function checkRelease(name,seconds){
 const origin=[...eye.toArray(),yaw,pitch,zoom]
 verify(releaseView?.name===name,'Missing release '+name)
 advance(seconds)
 verify(cam.position.distanceTo(inspection?.fixed?V(...inspection.fixed.slice(0,3)):eye)>.13,'Missing camera movement '+name)
 const e={clientX:innerWidth*.5,clientY:innerHeight*.5,pointerId:27,button:0}
 canvas.onpointerdown(e);canvas.onpointerup(e);advance()
 verify(releaseView?.name===name&&!$('skipFilm').hidden,'Ordinary tap cut the release')
 $('skipFilm').onclick();advance()
 verify(!releaseView&&!drag&&cam.position.distanceTo(inspection?.fixed?V(...inspection.fixed.slice(0,3)):eye)<1e-5,'Release did not yield '+name)
 if(name==='transfer'){
  verify(eye.distanceTo(V(...origin.slice(0,3)))<1e-5,'Drive transfer moved the player')
  verify(!inspection&&zoom===1&&cam.getWorldDirection(V()).dot(V(0,1.45,1).sub(eye).normalize())>.99,'Skipped drive transfer lost the destination')
 }else{
  verify(origin.every((v,i)=>v===[...eye.toArray(),yaw,pitch,zoom][i]),'Release changed player pose '+name)
  verify(podCycle.age(name)>=100,'Skipped arm still loaded '+name)
 }
}
function testInspection(){
 const size=[innerWidth,innerHeight],start=[...eye.toArray(),yaw,pitch,zoom]
 const ctl=id=>controls.find(c=>c.id===id)
 const tap=p=>{
   const e={clientX:p.x,clientY:p.y,pointerId:27,button:0}
   canvas.onpointerdown(e);canvas.onpointerup(e)
 }
 const pose=()=>[...eye.toArray(),yaw,pitch,zoom]
 const checkPose=p=>verify(p.every((v,i)=>Math.abs(pose()[i]-v)<1e-5),'Inspection lost the player pose')
 for(const [w,h] of [[882,360],[667,375],[1154,472],[1190,780]]){
   innerWidth=w;innerHeight=h;resize()
   for(const [x,z] of [[5.91,4.075],[5.25,3.88],[6.99,3.88],[6.4,.53],[4.62,3.86]]){
     stand(x,z,5.91,1.84,5.71)
     const before=pose()
     tap(project(grip(ctl('bob'))))
     advance(.51)
     verify(inspection?.field==='drive'&&eye.x===x&&eye.z===z,'Missed inspection or moved the player')
     for(const id of ['bob','fork']){
       const p=project(grip(ctl(id)))
       verify(p.y>14&&p.y<h-14&&pick(p.x,p.y)===ctl(id),'Clipped or blocked '+id)
     }
     const steady=pose()
     const miss={clientX:w*.09,clientY:h*.1,pointerId:29,button:0}
     canvas.onpointerdown(miss)
     canvas.onpointermove({...miss,clientX:w*.8,clientY:h*.7})
     canvas.onpointerup(miss);advance(.1);checkPose(steady)
     back();advance(.81);checkPose(before)
   }
 }
 ;[innerWidth,innerHeight]=size;resize()
 stand(5.91,3.62,5.91,1.68,5.7)
 const nameplate=V(5.91,1.202,5.85)
 tap(project(nameplate));advance(.13)
 verify(!!sequence,'Housing should focus Transit')
 const held=pose()
 tap(project(nameplate));advance(.59);verify(inspection?.field==='drive','Second tap broke selection')
 verify(!sequence,'Focus did not settle')
 resetLook();eye.fromArray(start);[yaw,pitch,zoom]=start.slice(3);advance()
}
function doOrrery(){
 const carriers=['Crown','Ice','Ocean','Ember'].map(k=>orr.getObjectByName(k+' carrier'))
 const read=()=>carriers.map(o=>o.getWorldQuaternion(new T.Quaternion()))
 const rest=read()
 verify(carriers[3].parent===carriers[2]&&carriers[2].parent===carriers[1],'Uncoupled gimbals')
 m('fork',0,1);verify(!S.locked,'Empty fork')
 verify(!validControl(controls.find(c=>c.id==='lens')),'Locked tide mirror offered to player')
 m('bob',[.98,.38,0],1)
 const draw=read()
 verify(draw[0].angleTo(rest[0])>.2&&draw[1].angleTo(rest[1])<.01,'Wrong journal followed the input')
 advance(.85)
 verify(read()[1].angleTo(draw[1])>.1,'No transfer to the second trunnion')
 m('fork',0,1);advance(1.59)
 const from=eye.clone()
 verify(transitPass.active&&cam.position.distanceTo(eye)>.19,'Optical transfer did not start')
 advance(4.3)
 const indexing=read()
 advance(.71)
 verify(eye.distanceTo(from)<.0001&&read()[0].angleTo(indexing[0])>.1,'Carrier drive or eye drift')
 advance(4.45)
 verify(!transitPass.active&&eye.equals(from)&&cam.position.distanceTo(V(5.91,.68,2.44))<.0001,'Failed to hand the camera back')
 const stopped=read()
 advance(.31)
 verify(read().every((q,i)=>q.angleTo(stopped[i])<.0001),'The optics drift under the fork')
 verify(S.locked&&!S.seatEarned,'The fork only frees the mirror')
 function strikePort(s){m('lens',[(S.tideX-s*1.092)/1.8,((s>0?.147:-.219)-S.tideY)/1.8,0],2)}
 strikePort(-1);verify(S.receiverCount===0,'Wrong port accepted')
 verify(!validControl(controls.find(c=>c.id==='fan')),'Shutter was free before the first latch')
 strikePort(1);verify(S.receiverCount===1&&!S.seatEarned,'First bolt')
 verify(!validControl(controls.find(c=>c.id==='lens')),'Mirror must wait for folded leaves')
 m('fan',.3,2);verify(!S.seatEarned&&S.tideFold<.52,'Partial fold')
 m('fan',.52,2);verify(S.tideFold===.52,'Shutter should clear the port')
 m('lens',[0,0,0],2);verify(S.receiverCount===1&&S.tideFold===.52,'Tap undid shutter')
 strikePort(-1);verify(!S.seatEarned&&S.receiverCount===2,'The grip must be extracted')
 verify(!validControl(controls.find(c=>c.id==='seatGrip')),'Grip through closed cover')
 advance(1.4)
 m('seatGrip',.12,2);advance(.4);verify(!S.seatEarned,'Short lift must reseat')
 m('seatGrip',.316,2)
 verify(S.seatEarned&&S.era==='now'&&!previewing&&!S.locked,'Tide alignment')
 verify(!validControl(controls.find(c=>c.id==='lens')),'Mirror should be parked')
 advance(.45)
 verify(read()[3].angleTo(stopped[3])>.1,'Seat failed to release the clock train')
}
if(!quick){
verify(cueMark.hidden&&!sight,'No unsolicited cues')
let camState=[...eye.toArray(),yaw,pitch,zoom]
$('marks').onclick();advance(.08)
verify(sight&&sight.label&&!cueMark.hidden&&sight.spot.isVector3,'One requested cue')
advance(2.7)
verify(!sight&&cueMark.hidden,'Cue expired')
for(const xy of [[innerWidth*.5,innerHeight*.5],[innerWidth*.372,innerHeight*.85]]){
 const e={clientX:xy[0],clientY:xy[1],pointerId:72,button:0}
 canvas.onpointerdown(e);canvas.onpointerup(e);advance(.55)
 verify(camState.every((v,i)=>v===[...eye.toArray(),yaw,pitch,zoom][i]),'Tap moved view')
}
testInspection()
function recoverDog(haul){
 const key=haul?'haulDog':'brakeCam'
 m(haul?'haulCover':'brakeCover',.73)
 verify(!validControl(controls.find(c=>c.id===key)),'Unguarded '+key)
 m(key+'Rack0',.12)
 m(key+'Rack1',haul?-.06:.06)

 verify(validControl(controls.find(c=>c.id===key)),'Still hidden '+key)
 m(key)
 verify(S[key]===1&&!validControl(controls.find(c=>c.id===key)),'Not collected '+key)
}
recoverDog(alt)
if(alt)doOrrery()
m('rail0',-.2);advance(6.5);verify(S.stage===5,'An unprepared transfer should send the ball to the return lift')
m('rail0',0);m('cage',2.63);verify(S.stage===0,'The brass cage must return the ball')

m('rail1',.2);m('rail0',-.2);advance(4);console.log('Catch',S.stage,S.bx);advance(2);verify(S.stage===1&&Math.abs(S.bx+.338)<.05,'Spring stop did not hold ball');m('rail0',.2);m('catch',.41);advance(6.4);console.log('Exit',S.stage);verify(S.weight,'race');advance(5.6)

m('weight3',[-.6,1.24,0],1);m('weight5',[-1.56,1.24,0],1);verify(S.trip,'trip');m('weight5',[0,-1.24,0],1);m('weight2',[1.08,1.24,0],1);m('reset',.33,0);verify(!S.trip,'reset');m('weight5',[-1.56,1.24,0],1);advance(.7);m('feed',-1.34,1);advance(2.2);verify(S.keelEarned&&hot(),'keel heat')
if(!alt)doOrrery()
m('dieSlide',0,1);verify(S.dieSlide>.58,'Closed cam dogs should block travel')
m('ladle',-.9);advance(2);m('ladle',0);advance(2);verify(S.bronze===0,'Open seam should spoil a charge')
m('dieRear',1.48,1);m('dieFront',-1.48,1);m('dieSlide',-.05,1);m('dieRear',0,1);m('dieFront',0,1)
m('ladle',-1.38);advance(.8);m('ladle',0);advance(2);verify(S.bronze===0,'Sprue must flood')
m('ladle',-.9);advance(4);verify(S.bronze>0&&S.bronze<1,'Falling head must shorten the stream');m('ladle',-1.15);advance(4);m('ladle',-1.35);advance(8);m('ladle',0);advance(7)
m('dieRear',1.48,1);m('dieFront',-1.48,1);m('casting',.6)
verify(S.cast&&!S.feed&&!S.castCollected,'ring slip')
advance(3);m('takeCast');verify(S.castCollected,'Casting lost')
if(!alt)retuneWorks()
if(alt)recoverDog(false)
advance()
if(alt)m('keel',3.35,1);else {m('counter',1.6);verify(S.weightHung,'weight blocked')}
verify(!validControl(controls.find(c=>c.id==='hoistLine')),'Arm still stowed')
advance(.72)
m('traverse',0);verify(S.travel>9,"obstruction")
const parked=S.cable
m('hoistLine',1.2);advance(.45)
verify(S.cable===parked,'Empty spindle drove load')
if(!alt)recoverDog(true)
m('fithaulDog')
verify(S.haulDog===2&&S.brakeCam===1,'Parts must go to different machines')
for(let k=0;k<3;k++){m('hoistLine',1.2,2);advance(.45)}m('traverse',2.54);for(let k=0;k<3;k++){m('brakeLine',1.2,2);advance(.45)}m('traverse',0);m('brakeLine',1.2,2);advance(.45);m('clevis',.74,1)
checkRelease('unship',1.12);verify(S.dock,"delivery")
m('fin3',1.7,3);verify(!S.stuck[2]&&S.height[2]>0,'gap missing')
m('fin3',0,3)
m('fin1',.99,3)
const lead=alt?2:1,other=3-lead,stroke=[0,1.344,.792]
m('fin'+(lead+1),stroke[lead],3)
verify(!S.stuck[lead]&&S.boundShoe===lead,'Bridge must cant and trap leading shoe')
m('fin'+(other+1),stroke[other],3);verify(S.height[other]<.0001,'Trapped bridge moved')
m('fin'+(lead+1),.28*stroke[lead],3);verify(!S.boundShoe,'Backing out the loaded shoe must free the bridge')
m('fin'+(other+1),.51*stroke[other],3)
m('fin4',.24,3);verify(!S.stuck[3],'Sealed before both shoulders were home')
m('fin'+(lead+1),stroke[lead],3);m('fin'+(other+1),stroke[other],3);m('fin4',.24,3)
verify(S.shellFit&&S.lastShoulder===other&&podCycle.side===(other===1?-1:1),'Last shoulder')
checkRelease('interlock',.75)
if(alt)m('counter',1.6)
m('canopy',1.08);verify(!S.canopyFit,'Canopy bypassed drive interlock')
function installFromPocket(id){
 const c=controls.find(c=>c.id===id)
 aimFor(c);selectForTest(c)
 m(id,c.objs[0].getWorldPosition(V()).sub(grip(c)).toArray(),0,true)
}
installFromPocket('loadRim');m('ringRail',1.21,3);m('spin',7.5,3);verify(!S.ringTrue&&!S.raceReady,'false true')
m('fitbrakeCam');verify(S.brakeCam===2,'Journal eccentric');m('padL',.22,3);m('padR',.31,3);m('spin',S.spin+7.5,3);verify(S.raceReady&&!S.ringTrue,'Drive must be installed by hand')
m('takeRim',.39);verify(S.rimTaken&&!S.ringTrue,'inventory');m('raceSeat',[0,.16,.23],3);verify(!S.ringTrue,'Misaligned drive seated')
const mount=controls.find(c=>c.id==='raceSeat');m('raceSeat',mount.objs[0].getWorldPosition(V()).sub(grip(mount)).toArray(),3);verify(S.ringTrue,'Drive did not seat')
advance(1)
m('canopy',1.08);verify(S.canopyFit,'canopy')
checkRelease('gasket',1.96)
m('hatch',0,4);verify(S.visor>.3,'empty seat failure')
m('hatch',-1.72,4)
const gripControl=controls.find(c=>c.id==='fitGrip')
verify(!S.gripFitted&&!validControl(controls.find(c=>c.id==='couch')),'Runner moved without its grip')
m('fitGrip',[0,.12,0],0,true)
verify(!S.gripFitted&&!$('gripPocket').hidden,'A dropped grip must stay in inventory')
m('fitGrip',gripControl.objs[0].getWorldPosition(V()).sub(grip(gripControl)).toArray(),0,true)
verify(S.gripFitted,'Handle not seated')
m('couch',1.25,2);m('seatback',1.06,2);verify(S.seatFit&&!validControl(controls.find(c=>c.id==='seatback')),'seat latch')
verify(nextFace(inspection)!=='Pilot','Premature cockpit')
m('hatch',0,4);verify(S.visor===0,'Exterior seal')
if(!alt)m('keel',3.35,1);verify(S.keelFit,'keel')

}
function snap(name){globalThis.capture?.(name,S)}
verify(assemblyOpen(),'No open bearing bed')
snap('bench')
function pilot(){
 m('enter');m('draw',.36);verify(!S.glassDraw,'Belt must hold first')
 m('beltL',.19);m('beltR',.19);m('draw',.36)
 const year=()=>Array.from({length:4},(_,i)=>Math.round(scene.getObjectByName('Year / '+10**(3-i)).rotation.x*10/tau)%10).join('')
 m('clutch',4.15);verify(S.burst&&year()==='1890','Overload must release all four drums');m('reseat',.092);advance(1.9)
 m('clutch',2.86);advance(.47)
 for(let i=0;i<6&&!jump&&S.era==='now';i++){m('clutch',.22);advance(.32)}
 verify(year()==='2140','Date register failed to index')
 advance(3);console.log('Era',S.era)
}

function retuneWorks(){
 m('weight5',[0,-1.24,0],1);m('weight3',[1.2,0,0],1)
 m('weight2',[-1.2,0,0],1);m('weight4',[-1.08,1.24,0],1);advance(.7)
 m('feed',-1.34,1);advance(2.2);verify(driven(),'retune')
}
function checkBearing(station){
 dismissSight();$('marks').onclick();advance(.08)
 verify(sight?.i===station&&!cueMark.hidden,'Expected station '+station+', received '+sight?.label)
 dismissSight()
}
function build(code){
 const [r,s,h]=code.split('').map(Number)
 if(S.cycle===1){
   const previous=S.records.at(-1),count=S.records.length
   assembleCore(...previous.parts)
   advance(.72)
   m('governor',.97);advance(.3)
   m('governor',-.245);advance(.5)
   verify(assemblyOpen()&&S.records.length===count&&!S.coreSpin,'Governor did not reopen the spring bed')
   for(const key of ['slugL','slugR','springPin','jacketHose']){
     verify(validControl(controls.find(c=>c.id===key)),'Missing refit grip '+key)
   }
 }
 // The casting can be installed before restoring pressure. Leave power
 // disconnected on this route until the complete engine is on the stand.
 const deferred=alt&&!quick&&!S.cycle
 if(deferred){
   if(window.bedInMotion())advance(3.1)
   verify(assemblyOpen()&&!driven(),'Expected unpowered spring bed')
   checkBearing(0)
 }
 assembleCore(r,s,h,!S.cycle)
 advance(1)
 verify(inspection?.station===coreIndex,'Proof left input locked to the retired bed')
 snap('head')
 if(!S.cycle){
   const handle=controls.find(c=>c.id==='cheekL')
   for(const [x,z] of [[-5.29,3.29],[-5.65,-.08]]){
     stand(x,z,-8.32,1.49,1.64)
     const original=eye.clone()
     selectForTest(handle)
     verify(inspection?.station===coreIndex&&Math.abs(cam.position.x+4.59)<.001&&cam.getWorldDirection(V()).x<-.999&&original.equals(eye),'Press not front on')
     back();advance(.5)
   }
   stand(-2.9,4.55,-8.32,1.49,1.64)
   const q=project(grip(handle))
   verify(pick(q.x,q.y)!==handle,'Remote press selection')
   stand(-5.29,3.24,-8.32,1.49,1.64)
   selectForTest(handle)
 }
 if(!S.cycle){
 m('cheekL',.71);verify(S.cheekL!==1,'Unindexed pin must stop winding')
m('spindle',0);m('cheekL',.72);m('cheekR',.72)
m('sealB',.38);verify(!validControl(controls.find(c=>c.id==='sealA')),'Overlapped jacket still selectable')
m('sealB',0);m('sealA',.38);m('sealB',.38);m('sleeve',.02);
 }
 verify(S.fabricated&&!S.coreFit,'Casing seat')
 m('governor',.97);advance(1.93)
 if(deferred){
   const ram=controls.find(c=>c.id==='ram')
   verify(S.fabricated&&S.hubTravel===.96&&!S.coreSpin&&!validControl(ram),'Unpowered engine ran')
   checkBearing(0)
   back();advance(.48)
   retuneWorks();advance(1.93)
   verify(S.coreSpin>=tau&&validControl(ram),'Restoring power did not release the ram')
   checkBearing(coreIndex)
   back();advance(.48)
   aimFor(ram);selectForTest(ram)
 }
 snap('proof');m('ram',.55)
 if(!S.cycle){
   verify(podCycle.loading&&!validControl(controls.find(c=>c.id==='enter')),'Boarding during the trunnion stroke')
   if(alt)checkRelease('transfer',.916)
   else advance(1.29)
   verify(podCycle.loading&&pod.position.y===0&&S.coreFit,'Engine lost its physical bed')
   advance(2.61)
   verify(!releaseView&&!podCycle.loading&&validControl(controls.find(c=>c.id==='enter')),'Seat still locked')
 }else{
   verify(!releaseView,'Replayed the first installation on a refit')
   advance(3.34)
 }
 verify(S.coreFit,'Core fit')
 if(!S.cycle)pilot()
 verify(S.era==='future'||S.era==='home'&&S.evidence&&!S.witnessed&&S.records.at(-1).instrument==='known','Arrival')
 verify(S.incident.parts.join('')===code,'Wrong parts')
 verify(S.incident.outcome===predictBuild(r,s,h).outcome,'Build changed at departure')
 snap('site')
}
function useReturnOrb(){
 const orb=controls.find(c=>c.id==='returnOrb'),footing=eye.clone()
 if(S.negative.instrument!=='known'){
 verify(!validControl(orb)&&releaseView?.name==='signal','Premature return')
 advance(5.3)
 verify(cam.position.distanceTo(eye)>1&&eye.equals(footing),'Signal chase camera')
 advance(2.8)
 verify(!inspection&&!lockedView()&&cam.position.equals(footing),'Chase returned to spent station')
 verify(project(grip(orb)).distanceTo(new T.Vector2(innerWidth/2,innerHeight/2))<32,'Gate out of view')
 }else advance(1)
 stand(0,5.24,0,1.6,1)
 const tap=()=>{
   const q=project(grip(orb)),e={clientX:q.x,clientY:q.y,pointerId:1,button:0}
   canvas.onpointerdown(e);canvas.onpointerup(e)
 }
 tap();advance(.55)
 verify(!inspection&&!jump&&!validControl(orb),'Remote gate access')
 inspect(orb.station,grip(orb));verify(!inspection,'Frame bypassed range')
 keys.KeyW=1;advance(1.8);keys.KeyW=0;advance(.1)
 verify(validControl(orb)&&!jump&&S.era==='future','Approach failed')
 tap();advance(.55)
 verify(inspection?.station===orb.station&&!jump,'First orb tap')
 tap();verify(jump?.to==='home','Second orb tap')
 advance(2.33)
}
function investigate(){
 if(S.era==='home'){
   const history=S.records.slice(0,-1)
   verify(history.length===S.cycle&&investigation({records:history,incident:S.incident})==='known','Skipped fresh investigation')
   for(const [fault,tool] of [['wet','pump'],['late','signal'],['hot','heat']])
     verify(!S.incident[fault]||history.some(a=>a[fault]),'Skipped repair '+tool)
   console.log('DIRECT',S.cycle)
 }else{
 if(!S.beamPower){
 m('splitter',pi/4);m('opticA',pi/4);m('opticB',pi/4);advance(.6);verify(!S.beamPower,'Missed receiver')
m('lift1',[1.245,0,0]);m('lift2',[1.695,0,0]);advance(.67);verify(!S.beamPower,'Stop block')
m('splitter',pi/6);m('opticA',pi/6);m('opticB',pi/6);advance(.7);verify(S.beamPower,'Focus')

 }
 if(inFlood()&&!S.futureDry){
 if(!S.primed){
 m('fieldR',0);m('throat',.78);m('fieldL',0);m('fieldR',1.15);m('throat',0);advance(.6);verify(S.primed&&!S.futureDry,'Priming')
m('fieldL',1.15);advance(.9);verify(S.pastWater<.48,'Siphon backflow')

 m('receiver',1.26)
 }
 advance(4.2);verify(S.futureDry,'Transfer')
 if(!S.datumPlug){
   verify(!archiveReady(),'Missing recorder')
   m('takeDatum',.48);verify(S.datumPlug===1&&releaseView?.link,'Recorder release')
   advance(6.1)
   m('fitDatum',.32);verify(S.datumPlug===2,'Recorder fit')
 }
 }
 if(inSolar()&&!S.cellFit){
 testCell()
  m('weave',[1.5,.1,0]);verify(!S.stitch,'fold must catch the shuttle')
 for(let i=1;i<=5;i++){let [x,y]=S.pleats[i];m('pleat'+i,[(i-3)*.78-x,-y,0])}
 for(let i=1;i<=6;i++){let [x,y]=S.pleats[i], [u,v]=S.pleats[i-1];m('weave',[x-u,y-v+(i===6?0:i%2?.22:-.22),0])}
 advance(.54);verify(S.shadeFit,'shade')

 testSolarItem()
 snap('fluid')
 testCell();verify(S.cellFit,'cell')
 }
 advance(.18)
 verify(window.salvaged(),'Survey unavailable')
 snap('archive')
 if(!restored())testArchive()
 console.log('INSTRUMENT',S.negative.instrument)
 verify(restored(),'Record missing')
 snap('record')
 useReturnOrb()
 }
 verify(S.era==='home','Now')
 snap('now')
 testPresent()
 verify(S.records.at(-1).witnessed,'Observed outcome missing')
 snap('observed')
}
function returnBed(){
 const n=S.cycle
 if(S.incident.hot&&S.incident.wet&&!S.pastFixed){
 advance(.43);pierStroke('returnStrip',.393);advance(2.33)
 verify(S.era==='past','Foundation')
 snap('ice')
 m('hammer',.36);advance(.5);verify(!S.iceSplit,'Glancing impact')
 m('hammer',1.03);advance(.7);verify(S.iceCracks===1&&!S.iceSplit,'First full impact fractures ice')
m('hammer',1.03);advance(.7);verify(S.iceSplit,'Drop')
m('sluice',1.57);advance(8);verify(!S.basinLevel,'Overspill')
m('sluice',1.57);advance(4.76);m('sluice',0);advance(.12);m('lampRaft',1.08);m('sluice',0);advance(3);verify(S.pastFixed,'Ice')

 m('enter');advance(2.1)
 }else testRebuild()
 verify(S.era==='now'&&S.cycle===n+1&&S.records.length===n+1,'Prior notebook lost')
 verify(!S.incident&&!S.fabricated&&!S.evidence&&assemblyOpen(),'Old incident retained')
 verify(S.massRadius===S.records.at(-1).parts[0],'Previous parts removed')
 snap('refit')
}
const trips=cases.length?cases:['111','120','021']
for(const code of trips){
 build(code);investigate()
 console.log('PASS',innerWidth,innerHeight,code,S.outcome,JSON.stringify(S.calibrated))
 if(S.outcome==='saved'){
   advance(.9);window.rebuild();advance(2)
   verify(S.era==='home'&&S.witnessed&&!jump&&!controls.some(validControl),'Successful crossing reopened')
   console.log('CLEARED',S.records.length)
 }else returnBed()
}
console.log('PROCESSED',S.records.length,innerWidth,innerHeight,alt)
