'use strict'
const G=require('./gallery.js'),A=require('./archive.js'),R=require('./resonator.js')
const assert=require('node:assert/strict')
const {library,builds,plan,parentKey,predictBuild,validateParent}=require('./ledger-fixture.cjs')
const {childLedger}=require('./child-ledger.js'),{createPlanner}=require('./route.cjs')
const {sin,cos,PI,abs}=Math
const start=G.start(),poses=new Map(),json=JSON.stringify
let rays=0,checks=0
for(const [id,x] of G.bays){
 assert(G.valid(G.anchor(id)))
 assert.equal(G.pick(start,G.project(start,x,1.1).side,0),null)
 for(const side of [-1,1]){
  let p=start
  const move=(right,forward,until)=>{
   for(let i=0;i<420&&!until(p);i++){
    const next=G.step(p,right,forward)
    assert(G.valid(next));p=next
   }
   assert(until(p))
  }
  move(0,1,p=>p.z<4)
  const target=x+side*.95
  move(Math.sign(target),0,p=>abs(p.x-target)<.05)
  const projected=G.project(p,x,1.1)
  assert.equal(G.pick(p,projected.side,0),id)
  assert.equal(G.pick(p,projected.side,1.2),null)
  const aim=G.anchor(id)
  for(let j=0;j<=60;j++){
   const u=j/60
   assert(G.valid({...p,x:p.x+(aim.x-p.x)*u,z:p.z+(aim.z-p.z)*u}))
  }
  assert.deepEqual(G.restore(JSON.parse(json(p))),p)
  poses.set(id,p)
  move(-Math.sign(target),0,p=>abs(p.x)<.05)
  move(0,-1,p=>p.z>=7.3)
 }
}
for(const k of [-1,1]){
 const p={...start,x:k*5,z:7},slope=G.project(p,k*5,1.1).side
 assert.equal(G.ray(p,slope).wall.tex,'column')
 assert(!G.pick(p,slope,0))
}
for(let ix=-17;ix<=17;ix++)for(let iz=1;iz<20;iz++){
 const p={...start,x:ix/2,z:iz/2}
 if(!G.valid(p))continue
 for(let i=0;i<96;i++){
  p.yaw=G.turn(i*PI/48)
  const hit=G.ray(p,sin(5*i))
  assert(hit.wall&&hit.d>.21&&hit.u>=0&&hit.u<=1)
  rays++
 }
}
for(let i=0;i<16;i++){
 let p={...start,yaw:G.turn(i*PI/8)}
 for(let j=0;j<1200;j++){
  p=G.step(p,sin(j*.036),1,cos(i+j*.013))
  assert(G.valid(p));checks++
 }
}
// The full chart throw fits behind the fixed rail even with a pressed
// player; identical clearance in every carrier position and drawer state.
for(const [id,x] of G.bays){
 let p=G.anchor(id)
 for(let n=0;n<120;n++)p=G.step(p,0,1)
 assert.equal(p.z,G.rail.z+.32)
 for(let n=0;n<=60;n++){
  assert(1.1+.51*n/60<G.rail.z)
  assert.equal(G.step(p,0,1).z,p.z)
 }
 assert(G.step(p,0,-1).z>p.z)
 const a=G.anchor(id),edge=G.railHit(a,0,100)
 assert.equal(G.pick(a,0,(G.eye-G.rail.top+.01)/edge.d),null)
}
function run(rate){
 let p=start
 for(let frame=0;frame<rate*8;frame++)for(let j=0;j<60/rate;j++)
  p=G.step(p,frame<rate*2?0:-1,1,frame<rate*3?0:.43)
 return p
}
assert.deepEqual(run(30),run(60))
const archive=A.initial()
assert.equal(G.cue(start,{complete:true},{...archive,event:'done',parts:{liner:{owner:'mounted'},keeper:{owner:'mounted'}}}),undefined)
const parent=json(library(builds.find(s=>plan(s)?.routeId==='SH')))
let n=0
const data=new Map([[parentKey,parent]])
const load=()=>childLedger({profile:'east',slot:'bridge',uid:()=>String(++n),predictBuild,createPlanner,
 resonator:R,archive:A,gallery:G,validateParent,parentKey,
 storage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}})
const l=load(),id=l.create('Passage'),stale=load()
const old=l.backup(id)
assert(!l.read(id).checkpoint.hall)
l.walk(id,poses.get('rack'));l.bookmark(id,'Aisle')
const k=l.enter(id,'SH-02')
const store=A.checkpoint(k.storage,k.key),s=store.read()
A.drive(s,0,1,.1);store.write(s)
k.close()
l.walk(id,poses.get('drum'))
assert.throws(()=>stale.walk(id,start))
const copy=l.restore(l.backup(id)),mark=l.rewind(id,0,'Mark')
assert.deepEqual(load().read(copy).checkpoint.hall,poses.get('drum'))
assert.deepEqual(load().read(mark).checkpoint.hall,poses.get('rack'))
assert.deepEqual(load().read(copy).checkpoint.mechanisms['SH-02'],s)
assert(!l.read(l.restore(old)).checkpoint.hall)
const prior=data.get(l.key)
for(const patch of [{yaw:7},{x:-3,z:1},{x:5,z:5},{x:30},{yaw:NaN},{version:2},{x:null},{extra:1}]){
 const pose={...start,...patch},backup=JSON.parse(l.backup(id))
 assert.throws(()=>l.walk(id,pose))
 backup.child.marks[0].checkpoint.hall=pose
 assert.throws(()=>l.restore(json(backup)))
 assert.equal(data.get(l.key),prior)
}
assert.equal(data.get(parentKey)===parent,true)
console.log('Clearance steps:',checks,'Depth rays:',rays,'Approaches:',2*G.bays.length)
console.log('30/60 Hz, occlusion, camera paths, old child import, pose validation, stale write, copy, rewind, parent bytes passed')
const lower=require('./lower.js').fresh()
lower.revision++;lower.floor=1
const oldWriter=load()
l.walk(id,start,lower)
l.bookmark(id,'Below')
lower.revision++;lower.ear.bend[0]=102
assert.throws(()=>oldWriter.walk(id,start,lower))
l.walk(id,start,lower)
const restoredLower=l.restore(l.backup(id))
assert.deepEqual(load().read(restoredLower).checkpoint.lower,lower)
assert.equal(l.read(l.rewind(id,1,'Return below')).checkpoint.lower.ear.bend[0],48)
assert.equal(data.get(parentKey),parent)
console.log('Lower landing, partial tube position, stale writer, import and rewind passed')
