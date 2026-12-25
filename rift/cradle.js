'use strict'
// Fracture in the entrance rock. Instances keep the two thousand facets
// attached to the same seam even on a skipped or interrupted arrival.
const gate=new T.InstancedMesh(new T.OctahedronGeometry(1),basalt,2048)
scene.add(gate);gate.frustumCulled=false
const matrixTool=new T.Object3D()
function entering(t){
 const u=clamp(t*1.72),v=u*u*(3-2*u)
 for(let i=0;i<2048;i++){
  const col=i%64-31.5,row=Math.floor(i/64)-15.5,k=Math.sign(col)
  matrixTool.position.set(.38*col+k*v*(15+sin(row)*2)+.3*sin(.48*row),2.4+row*.47,23+.52*sin(i*16)+v*sin(row+i)*2)
  matrixTool.scale.set(.53,.78,.77);matrixTool.rotation.set(.37*sin(i),v*k*1.8,.36*cos(i))
  matrixTool.updateMatrix();gate.setMatrixAt(i,matrixTool.matrix)
 }
 gate.instanceMatrix.needsUpdate=true
 cam.position.set(0,1.68+1.87*sin(PI*t),27-6.5*t)
 cam.fov=66;cam.lookAt(0,2+6*sin(t*PI),0)
}
const packet=group(scene)
for(let i=0;i<39;i++){
 const a=i*2.4
 const q=shard(packet,i%4?steel:cold,.4*cos(a),.4*sin(a),i*.04-.76,.071,.073,.37)
 q.rotation.z=a
}
add(packet,new T.PointLight(0x459bff,5,3))
packet.visible=false
function transfer(from,to,item){
 const path=journey(from,to,item)
 cut={path,item,t:0,duration:5.6,source:cam.position.clone()}
 clearHands();save();pulse(74,1.8,.1,3.5)
}
function film(c){
 if(c.final){extraction(c.t);return}
 const t=c.t,v=c.path.getPointAt(t)
 packet.visible=true;packet.position.copy(v)
 packet.lookAt(v.clone().add(c.path.getTangentAt(t)));packet.rotateZ(t*14)
 cam.position.lerpVectors(c.source,c.path.getPointAt(max(0,t-.087)).add(V(.64,1.62,2.4)),clamp(7*t))
 cam.fov=65;cam.lookAt(v)
}
function endFilm(){
 const final=cut.final
 cut=null;packet.visible=false
 focusStation(null);pulse(126,.7,.08)
 if(final){
  s.complete=true;save();narrate(4,well)
  focusStation(well)
 }
}

// Three bits of 1890 survive at different points in the city's cycle.
// Fit the conductors, separate their overlapping histories, then carry a
// single edge through both lobes of the isolation field without breaking it.
const berths=[V(-2.83,-1.25,.51),V(-2.8,1.22,.46),V(2.86,-1.2,.56)]
const ports=[V(-1.48,-.81,.65),V(-1.22,1,.61),V(1.5,-.78,.67)]
const hull=group(well.p,0,0,-1.28)
const shadows=[],origins=[V(-.83,-.24,.18),V(.75,.63,.13),V(.34,-.2,.48)]
const fragments=[group(hull),group(hull),group(hull)]
const band=group(hull)
const occupant=group(fragments[2],0,.04,-.04)
const cord=t=>V(1.93*sin(2*PI*t),.87*sin(4*PI*t),1+.21*cos(2*PI*t))
const ready=()=>s.items.slice(6).every(x=>x===2)
const pinned=()=>s.locked.every(x=>x===1)
const conduits=[]
let finalPath
function buildCradle(){
 const [keel,hood,seat]=fragments
 for(const k of sides){
  const arch=sweep(keel,bronze,0,0,k*.45,1.21,.089,PI,PI)
  sweep(keel,steel,0,0,k*.45,1.085,.056,PI,PI)
  sweep(hood,steel,0,0,k*.45,1.21,.085,0,PI)
  sweep(hood,bronze,0,0,k*.45,1.105,.039,0,PI)
  for(let j=0;j<15;j++){
   const a=PI*(j+.5)/15
   pin(keel,edge,1.21*cos(a),-1.21*sin(a),k*.535,.061,.045)
   pin(hood,bronze,1.21*cos(a),1.21*sin(a),k*.535,.061,.045)
  }
  const prop=panel(seat,bronze,k*.41,-.27,.16,.079,.48,.49,.026)
  prop.rotation.z=.12*k
  panel(seat,steel,k*.41,.017,.19,.132,.082,.72,.028)
  bar(seat,bronze,[k*.25,-.53,0],[k*.43,-1,0],.084)
 }
 const glass=new T.MeshPhysicalMaterial({color:0x79bbdb,roughness:.16,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false})
 for(const [g,material,start] of [[keel,armor,PI],[hood,glass,0]]){
  const skin=mesh(g,new T.CylinderGeometry(1.156,1.156,.865,56,1,true,start,PI),material)
  skin.rotation.set(PI/2,0,PI/2)
  for(let j=0;j<=8;j++){
   const a=start+j*PI/8
   bar(g,bronze,[1.159*cos(a),1.159*sin(a),-.43],[1.159*cos(a),1.159*sin(a),.43],j%4?.031:.081)
  }
 }
 panel(seat,carbon,0,.067,-.2,.78,1.36,.23,.15)
 for(let i=0;i<9;i++)panel(seat,rubber,0,.51-.105*i,-.062,.69,.099,.12,.037)
 panel(seat,onyx,0,-.486,.13,.74,.16,.74,.057)
 panel(seat,bronze,0,.69,-.041,.58,.133,.062,.025)
 label(seat,0,.69,.001,.5,.085,'MERIDIAN')
 const silhouette=mat(0x090910,0,.82)
 orb(occupant,silhouette,0,.33,.19,.155,.214,.17)
 orb(occupant,silhouette,0,-.13,.19,.288,.366,.16)
 for(const o of fragments){
  const sc=o.clone()
  sc.traverse(x=>{if(x.isMesh)x.material=ghost})
  hull.add(sc);shadows.push(sc)
 }
 // Orbiting insulating vanes converge as the original object becomes solid.
 for(let i=0;i<32;i++){
  const g=group(band)
  g.rotation.z=i*PI/16
  const foil=ribbon(g,i%4?carbon:steel,t=>V(1.65+.54*sin(PI*t),.56*t,2.9*t-1.5),.164,2.4)
  ribbon(g,ion,t=>V(1.66+.54*sin(PI*t),.56*t,2.9*t-1.5),.014,2.4)
 }
 s.feed??=[0,0,0]
 const machines=[foundry,archive,transit]
 for(let i=0;i<3;i++){
  const start=berths[i],end=ports[i],delta=end.clone().sub(start),id=i+6
  const item=group(well.p)
  if(!i)for(let a=0;a<7;a++){
   const plate=shard(item,a%2?armor:edge,0,0,0,.11,.48,.11);plate.rotation.z=a*PI/7
  }
  if(i===1)for(const k of sides)ribbon(item,edge,t=>V(.15*k*sin(4*t),t-.5,.12),.124,1.4)
  if(i===2)for(let j=0;j<12;j++){
   const a=j*PI/6
   shard(item,steel,.27*cos(a),.27*sin(a),0,.05,.158,.086).rotation.z=a-1.2
  }
  mesh(item,new T.IcosahedronGeometry(.141,1),i===2?amber:cold)
  for(const k of sides){
   const fork=shard(well.p,steel,end.x+.25*k,end.y,end.z-.14,.072,.31,.104)
   fork.rotation.z=-k*.31
  }
  control(well,item,delta.toArray(),()=>s.feed[i],v=>{
   s.feed[i]=v
   if(v===1){s.items[id]=2;pulse(84,.65,.075,2.6);save()}
  },()=>s.items[id]===1)
  updates.push(()=>{
   item.visible=(id===9?s.gravity:s.items[id]>0)&&cut?.item!==id
   item.position.lerpVectors(start,end,s.feed[i])
   item.rotation.y=s.feed[i]*PI
  })
 }
 // Contact arrests one history. Dragging outside its own impression
 // releases that history; the other two stay in their own time.
 const pegs=[V(0,-1.17,.62),V(0,1.17,.62),V(0,-.16,.42)]
 const axes=[V(-1.17,.54,0),V(1.27,-.36,0),V(.92,-.82,0)]
 const order=[2,0,1]
 fragments.forEach((g,i)=>{
  const handle=shard(g,cold,...pegs[i].toArray(),.107,.15,.086)
  const socket=shard(hull,amber,...pegs[i].toArray(),.14,.16,.061)
  const path=t=>axes[i].clone().multiplyScalar(1-t).add(V(0,0,.41*sin(t*PI)))
  const grip=control(well,handle,axes[i].clone().negate().toArray(),()=>s.locked[i],v=>{
   // Seat must clear the lower lip; the canopy fouls the unseated hull.
   const blocked=order.slice(0,order.indexOf(i)).some(j=>!s.locked[j])
   s.locked[i]=blocked?min(v,.59):v
   if(s.locked[i]===1){pulse(132+i*52,.71,.095,1.52);save()}
  },()=>ready()&&s.locked[i]<1)
  grip.path=t=>hull.localToWorld(path(t).add(pegs[i]))
  updates.push(dt=>{
   const held=[...hands.values()].some(h=>h.part===grip)
   if(!held&&s.locked[i]<1)s.locked[i]=max(0,s.locked[i]-dt*1.85)
   const t=s.locked[i]
   g.position.copy(path(t))
   if(!ready())g.position.addScaledVector(origins[i],.55*sin(clock*.86+i*2))
   g.rotation.z=ready()?0:.24*sin(clock+i*2)
   handle.visible=socket.visible=shadows[i].visible=ready()&&t<1
   socket.material=t>.57&&t<.61?amber:ion
  })
 })
 const knot=group(well.p)
 const seam=[]
 const thread=mesh(knot,new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:81},(_,j)=>cord(j/80))),160,.017,6),ion)
 thread.renderOrder=2
 for(let j=0;j<80;j++){
  const q=shard(knot,ghost,...cord(j/80).toArray(),.079,.079,.079)
  seam.push(q)
 }
 const shuttle=mesh(knot,new T.IcosahedronGeometry(.144,1),white)
 hand(well,shuttle,()=>pinned()&&!s.complete,(h,x,y)=>{
  let best=Infinity,next=s.seam
  for(let j=max(0,s.seam-4);j<=min(80,s.seam+6);j++){
   const [u,v]=screenPoint(well.point(...cord(j/80).toArray()))
   const d=hypot(x-u,y-v)
   if(d<best){best=d;next=j}
  }
  if(best>H*.069)return
  if(next!==s.seam&&next%8===0)pulse(161+next*3,.19,.036,1.46)
  s.seam=next
  if(next===80){save();finalFilm()}
 })
 updates.push(dt=>{
  knot.visible=pinned()&&!s.complete&&!cut
  shuttle.position.copy(cord(s.seam/80))
  seam.forEach((q,i)=>q.material=i<s.seam?cold:i%4===0?steel:ghost)
  band.rotation.z=clock*(s.complete?.024:s.impulse?.28:.058)
  if(!cut?.final){
   hull.position.y=s.complete?.17:0
   band.scale.setScalar(s.complete?.8:1.13)
   occupant.visible=false
  }
 })
 buildLinks()
 // Carry a single continuous wave through Archive, Foundry, Orchard,
 // Transit and back to the well. Smooth out each station handoff.
 finalPath=new T.CatmullRomCurve3([2,0,5,4].flatMap(j=>conduits[j].getPoints(36)))
}
function buildLinks(){
 for(const [a,b,id] of [[foundry,orchard,3],[orchard,foundry,4],[archive,foundry,7],[foundry,well,6],[transit,well,8],[orchard,transit,9]]){
  const curve=journey(a,b,id)
  conduits.push(curve)
  const tube=mesh(scene,new T.TubeGeometry(curve,88,.097,6),ghost)
  const train=group(scene)
  for(let j=0;j<7;j++)shard(train,j===0?cold:ion,0,0,-.27*j,.083,.096,.21)
  updates.push(()=>{
   const t=(clock*.117+id*.33)%1
   train.visible=tube.visible=(id===9?s.gravity:s.items[id]>0)&&cut?.item!==id
   if(!train.visible)return
   train.position.copy(curve.getPointAt(t));train.lookAt(train.position.clone().add(curve.getTangentAt(t)))
  })
 }
}
function journey(a,b,id){
 const sockets={
  9:[[2.35,-.8,.38],[0,1.29,.15]],3:[[2.33,0,.41],[2.48,0,.4]],4:[[2.35,-.8,.38],[2.49,-1.26,.44]],
  7:[[2.04,1.17,.525],[0,0,.42]],6:[[-2.33,0,.41],berths[0].toArray()],8:[[0,-.11,.15],berths[2].toArray()]
 }
 const [start,end]=sockets[id]
 const mid=a.p.position.clone().lerp(b.p.position,.5)
 mid.y=id===4?5.3:7.43;mid.z+=id===4?-3:1
 return new T.CatmullRomCurve3([a.point(...start),a.point(0,3,5),mid,b.point(0,3,5),b.point(...end)])
}
function finalFilm(){
 cut={final:true,duration:17,t:0};clearHands()
 pulse(61,2.7,.093,3.1)
}
function extraction(t){
 const u=clamp(t/.78)
 cam.fov=64
 const at=finalPath.getPointAt(u)
 packet.visible=t<.78;packet.position.copy(at);packet.rotation.y=t*26
 const pos=finalPath.getPointAt(max(0,u-.018)).add(V(.6,1.69,2.4))
 const v=clamp((t-.74)/.26),f=v*v*(3-2*v)
 cam.position.lerpVectors(pos,V(4.52*sin((1-f)*1.54),2.82-.74*f,3.52+4.11*cos((1-f)*1.54)),f)
 cam.lookAt(at.clone().lerp(V(0,1.83,.45),f))
 const node=Math.floor(t*8)
 if(node!==cut.node){cut.node=node;pulse(78+node*12,.82,.054,1.52)}
 occupant.visible=t>.912&&t<.987
 band.scale.setScalar(1.13-.33*clamp((t-.69)*4))
 hull.position.y=.17*clamp((t-.6)*4)
}
