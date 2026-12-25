'use strict'
const assert=require('node:assert/strict')
const {childLedger}=require('./child-ledger.js')
const {createPlanner}=require('./route.cjs')
const archive=require('./archive.js'),resonator=require('./resonator.js')
const {library,builds,plan,parentKey,predictBuild,validateParent}=require('./ledger-fixture.cjs')
const sh=builds.find(s=>plan(s)?.routeId==='SH'),first='SH-01',second='SH-02'
const json=JSON.stringify,copy=structuredClone
let serial=0,rejections=0
const uid=()=>'child'+(++serial)
function setup(state=sh){
 const lib=library(state),parent=json(lib)
 const data=new Map([[parentKey,parent],['meridian.II.SH.study','unrelated'],['meridian.II.SH02.study.v1','unrelated']])
 const storage={getItem:k=>data.get(k)??null,setItem(k,v){
  assert(k.startsWith('grandfather.meridian.II.1.'));data.set(k,v)
 }}
 const open=(opts={})=>childLedger({storage,parentKey,profile:'east',slot:'bridge',uid,predictBuild,
  createPlanner,resonator,archive,validateParent,...opts})
 const intact=()=>{
  assert.equal(data.get(parentKey)===parent,true)
  assert.equal(data.get('meridian.II.SH.study'),'unrelated')
  assert.equal(data.get('meridian.II.SH02.study.v1'),'unrelated')
 }
 function reject(fn){
  const before=json([...data])
  assert.throws(fn);assert.equal(json([...data])===before,true);rejections++
 }
 return {lib,data,storage,open,intact,reject}
}
const totals={SH:0,WH:0,FL:0,rejected:0}
for(const s of builds){
 const {open,intact,reject,data}=setup(s),j=plan(s)
 if(!j){reject(()=>open());totals.rejected++;continue}
 const l=open();assert.equal(data.size,3);totals[j.routeId]++
 const child=l.create('Test')
 const r=l.read(child)
 assert.deepEqual(r.journey,{...j,sourceSlot:'east.bridge'})
 assert.equal(r.checkpoint.evidence,null)
 assert.deepEqual(r.checkpoint.events,{})
 r.journey.sourceBuild.parts[0]=99
 const frozen=open({propose:()=>{throw Error('Should never re-plan a saved passage')}})
 assert.deepEqual(frozen.read(child).journey.sourceBuild,j.sourceBuild)
 assert.deepEqual(frozen.read(child).journey.sourceBuild.parts,s.records.at(-1).parts)
 if(j.routeId!=='SH'){
  assert.deepEqual(r.checkpoint.mechanisms,{})
  reject(()=>l.enter(child,first))
  reject(()=>l.enter(child,second))
 }
 intact()
}
assert.deepEqual(totals,{SH:1,WH:1,FL:1,rejected:24})
console.log('Live Chapter I build / archive / witness -> ledger:',totals)
for(const edit of [s=>s.witnessed=false,s=>s.era='past',s=>s.evidence=false,s=>s.cycle++,
 s=>s.incident.heat+=.002,s=>s.records[0].witnessed=false,s=>s.records.push({...s.records[0],cycle:9}),
 s=>s.records[0].parts[0]=99,s=>s.records[0].drift=null,s=>s.incident.parts=[],s=>s.outcome='fire']){
 const s=copy(sh);edit(s)
 const {open,intact,reject}=setup(s)
 reject(()=>open());intact()
}
const {data,open,lib,reject,intact,storage}=setup()
const ledger=open(),key=ledger.key,id=ledger.create('First')
const read=()=>ledger.read(id).checkpoint,slot=()=>ledger.read(id)
const legacy='meridian.II.SH.east.bridge'
const proto=resonator.checkpoint({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},legacy,slot().journey)
proto.write({shoe:.24})
const beforeLegacy=data.get(legacy)
const migrated=ledger.migrate('Earlier')
assert.deepEqual(ledger.read(migrated).checkpoint.mechanisms[first],proto.state)
assert.equal(data.get(legacy),beforeLegacy)
for(const patch of [{shoe:80},{sourceSlot:'west.bridge'},{sourceCycle:2},{schema:2},{complete:true}]){
 data.set(legacy,json({...proto.state,...patch}));reject(()=>ledger.migrate('Bad'))
}
data.set(legacy,beforeLegacy)
const old=open(),lease=ledger.enter(id,second)
const rack=archive.checkpoint(lease.storage,lease.key)
const payload=rack.read()
assert(archive.drive(payload,0,1,.12));rack.write(payload)
assert.deepEqual(open().read(id).checkpoint.mechanisms[second],payload)
reject(()=>old.remove(id))
const concurrent=open()
ledger.bookmark(id,'Mid stroke')
reject(()=>concurrent.duplicate(id,'Stale'))
reject(()=>lease.storage.getItem(second))
const branch=ledger.duplicate(id,'Copy')
const branchBefore=ledger.backup(branch)
const rewind=ledger.rewind(id,0,'Earlier')
assert.deepEqual(ledger.read(rewind).checkpoint,read())
const arrival=ledger.rewind(id,-1,'At arrival')
assert.equal(ledger.read(arrival).checkpoint.location,null)
assert.equal(ledger.read(arrival).checkpoint.mechanisms[second].dog,null)
ledger.forget(id,0)
assert.equal(ledger.read(branch).marks.length,1)
const r=ledger.enter(id,first)
reject(()=>r.storage.getItem(second))
const instrument=resonator.checkpoint(r.storage,r.key,r.journey)
const angle=Array.from({length:270},(_,i)=>i/100-1.35).find(resonator.matches)
instrument.write({shoe:angle,recording:angle,complete:true,pendingReveal:true})
assert.equal(open().read(id).checkpoint.pendingReveal,first)
assert.equal(Object.keys(read().events).length,1)
reject(()=>ledger.enter(id,second))
reject(()=>instrument.write({complete:false,pendingReveal:false,recording:null}))
r.close();reject(()=>instrument.write({pendingReveal:false}))
const v=ledger.enter(id,first)
const restored=resonator.checkpoint(v.storage,v.key,v.journey)
restored.write({pendingReveal:false})
assert.equal(read().pendingReveal,null)
reject(()=>restored.write({pendingReveal:true}))
const finish=ledger.enter(id,second),bridge=archive.checkpoint(finish.storage,second)
let s=bridge.read()
assert.deepEqual(s,payload)
archive.drive(s,s.dog.from,s.dog.to,-2);bridge.write(s)
for(const p of archive.parts){
 for(const step of ['cover','pull']){archive.movePart(s,p,step,1);bridge.write(s)}
 archive.movePart(s,'bed',p,1);bridge.write(s)
}
const strokes=require('./archive-graph.cjs').plan(s)
for(const step of strokes){
 const i=s.seats.indexOf(step.id)
 const j=archive.neighbours(i).find(j=>json(archive.axis(i,j))===json(step.axis))
 archive.drive(s,i,j,2);bridge.write(s)
}
assert.equal(read().pendingReveal,second)
assert.equal(Object.keys(open().read(id).checkpoint.events).length,2)
assert.equal(read().evidence,null)
assert.deepEqual(open().read(id).checkpoint.mechanisms[second],s)
const resume=ledger.enter(id,second),after=archive.checkpoint(resume.storage,second)
s=after.read()
const record=archive.recording(s)
assert(record);archive.acknowledge(s);after.write(s)
assert.deepEqual(archive.recording(read().mechanisms[second]),record)
reject(()=>after.write(s))
assert.equal(ledger.backup(branch),branchBefore)
const snapshot=ledger.backup(id)
const imported=ledger.restore(snapshot)
assert.notEqual(imported,id);assert.deepEqual(ledger.read(imported).checkpoint,read())
ledger.remove(imported);reject(()=>ledger.read(imported))
assert.equal(ledger.backup(id),snapshot)
intact()
console.log('Legacy migration, deep copy, rewind, both event/reveal resumes and scoped backup round trip passed')
for(const patch of [
 b=>b.version=2,b=>b.child.schema=9,b=>b.child.journey.routeVersion=9,b=>b.child.journey.routeId='FL',
 b=>b.child.journey.sourceBuild.shock+=1e-11,b=>b.child.journey.sourceBuild.parts.pop(),
 b=>b.child.journey.sourceSlot='west.bridge',b=>b.child.journey.sourceCycle++,
 b=>b.child.name='',b=>b.child.revision=-1,b=>b.child.marks=[null],
 b=>b.child.checkpoint.pendingReveal=second,b=>b.child.checkpoint.events[first]='fake',
 b=>b.child.checkpoint.location='home',b=>b.child.checkpoint.evidence={},
 b=>b.child.checkpoint.mechanisms[first].complete=false,
 b=>b.child.checkpoint.mechanisms[first].sourceSlot='other',
 b=>b.child.checkpoint.mechanisms[second].event=null,
 b=>b.child.checkpoint.mechanisms[second].parts.liner.owner='world',
 b=>b.child.checkpoint.mechanisms[second].seats.fill(null),
 b=>b.child.checkpoint.mechanisms[second].dog={travel:.8},
 b=>b.child.checkpoint.mechanisms[second].seats.reverse(),
 b=>b.child.checkpoint.mechanisms['SH-03']={complete:true}]){
 const b=JSON.parse(snapshot);patch(b);reject(()=>ledger.restore(json(b)))
}
for(const raw of ['{','null','[]',' '.repeat(64001),'{"__proto__":{}}','{"x":1e999}']){
 reject(()=>ledger.restore(raw))
}
const valid=data.get(key)
for(const raw of ['','{','[]',json({...JSON.parse(valid),schema:2}),json({...JSON.parse(valid),slots:[slot(),slot()]})]){
 data.set(key,raw);reject(()=>open())
}
data.set(key,valid)
const full=open({storage:{getItem:storage.getItem,setItem(){throw Error('quota')}}})
reject(()=>full.create('Fail'))
reject(()=>full.remove(branch))
reject(()=>full.restore(snapshot))
assert.deepEqual(full.list(),ledger.list())
const blocked=full.enter(branch,second)
const sink=archive.checkpoint(blocked.storage,second),prior=sink.read()
reject(()=>sink.write(prior))
assert.deepEqual(sink.read(),prior)
const silent=open({storage:{getItem:storage.getItem,setItem(){}}})
reject(()=>silent.create('No write'))
reject(()=>open({uid:()=>id}).create('Duplicate'))
const superseded=ledger.enter(branch,second)
const held=ledger.enter(branch,second)
reject(()=>superseded.storage.getItem(second))
const badMark=JSON.parse(ledger.backup(branch))
badMark.child.marks[0].checkpoint.mechanisms[second].dog.travel=-1
reject(()=>ledger.restore(json(badMark)))
const impossible=JSON.parse(ledger.backup(arrival))
const parked=impossible.child.checkpoint.mechanisms[second]
parked.revision=1
;[parked.seats[0],parked.seats[1]]=[parked.seats[1],parked.seats[0]]
reject(()=>ledger.restore(json(impossible)))
ledger.remove(branch)
reject(()=>held.storage.getItem(second))
intact()
lib.active='west';data.set(parentKey,json(lib))
reject(()=>ledger.remove(id))
reject(()=>open())
const west=open({profile:'west'})
assert.deepEqual(west.list(),[])
reject(()=>west.restore(snapshot))
west.create('Another profile')
assert.notEqual(west.key,key)
lib.active='east';data.set(parentKey,json(lib))
assert.equal(open().backup(id),snapshot)
intact()
// Same parent ID in a different cycle neither inherits another passage
// nor permits an old lease to write into it.
const stale=open(),priorPayload=stale.backup(id)
const other=copy(sh);other.cycle++;other.records.at(-1).cycle++
data.set(parentKey,json(library(other)))
const different=open()
assert.notEqual(different.key,key);assert.deepEqual(different.list(),[])
reject(()=>different.restore(priorPayload))
reject(()=>stale.duplicate(id,'Wrong cycle'))
data.set(parentKey,json(lib))
assert.equal(open().backup(id),priorPayload)
intact()
const limited=setup(),small=limited.open(),sample=small.create('Study')
for(let i=0;i<6;i++)small.bookmark(sample,'Point '+i)
limited.reject(()=>small.bookmark(sample,'Overflow'))
for(let i=1;i<24;i++)small.duplicate(sample,'Sample '+i)
limited.reject(()=>small.create('Overflow'))
assert.equal(limited.open().list().length,24)
limited.intact()
console.log('Profile isolation, stale handles, malformed input, quota, readback and deletion passed;',rejections,'rejections checked')
