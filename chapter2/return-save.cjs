'use strict'
// Input is the array of browser storage entries captured after the SH recorder.
const fs=require('node:fs'), assert=require('node:assert/strict')
const {parentKey,predictBuild,validateParent}=require('./ledger-fixture.cjs')
const {childLedger}=require('./child-ledger.js'),{createPlanner}=require('./route.cjs')
const gallery=require('./gallery.js'),lower=require('./lower.js')
assert(process.argv[2],'Usage: node chapter2/return-save.cjs path/to/recorded-story.json')
const data=new Map(JSON.parse(fs.readFileSync(process.argv[2],'utf8')))
const parent=data.get(parentKey)
let seq=0
const load=()=>childLedger({profile:'east',slot:'bridge',uid:()=>'test'+(++seq),predictBuild,createPlanner,
 resonator:require('./resonator.js'),archive:require('./archive.js'),gallery,validateParent,parentKey,
 storage:{getItem:k=>data.get(k)??null,setItem(k,v){assert.notEqual(k,parentKey);data.set(k,v)}}})
const l=load(),id=l.list().find(s=>s.checkpoint.evidence&&!s.checkpoint.lower.pod).id
const point=(key=id)=>l.read(key).checkpoint
const initial=point(),anchor=gallery.anchor('pod')
assert.deepEqual(Object.keys(initial.events).sort(),['SH-01','SH-02','SH-03','SH-04'])
assert.deepEqual(initial.evidence,initial.lower.ear.relief)
function next(patch){
 const state=point().lower
 return {...state,revision:state.revision+1,pod:{...(state.pod||lower.podStart()),...patch}}
}
function rejected(fn){
 const before=[...data]
 assert.throws(fn)
 assert.deepEqual([...data],before)
}
function advance(patch){
 const state=next(patch)
 l.walk(id,anchor,state)
 const restored=load().read(id).checkpoint
 assert.deepEqual(restored.lower,state)
 assert.deepEqual(restored.events,initial.events)
 assert.deepEqual(restored.evidence,initial.evidence)
}
rejected(()=>l.walk(id,initial.hall,next({canopy:.4})))
l.walk(id,anchor)
const stale=load(),first=next({canopy:.4})
advance({canopy:.4})
rejected(()=>stale.walk(id,anchor,first))
rejected(()=>l.walk(id,anchor,first))
rejected(()=>l.walk(id,anchor,next({canopy:1,wrap:.4})))
advance({canopy:1})
advance({wrap:.65})
const partial=point(),mark=l.read(id).marks.length
l.bookmark(id,'Partial')
const copy=l.duplicate(id,'Independent')
advance({wrap:1})
rejected(()=>l.walk(id,anchor,next({lever:1,phase:'house'})))
advance({lever:1,phase:'flight'})
rejected(()=>l.walk(id,gallery.start()))
advance({phase:'house'})
advance({object:.23})
advance({object:1,phase:'ring'})
advance({phase:'call'})
advance({phase:'end'})
const complete=point()
rejected(()=>l.walk(id,anchor,next({phase:'call'})))
const rewind=l.rewind(id,mark,'Rewound')
const backup=l.backup(id),restored=l.restore(backup,'Returned')
for(const k of [copy,rewind])assert.deepEqual(load().read(k).checkpoint,partial)
for(const k of [id,restored])assert.deepEqual(load().read(k).checkpoint,complete)
assert.deepEqual(load().read(restored).marks[mark].checkpoint,partial)
for(const mutate of [
 c=>{c.checkpoint.evidence=null},
 c=>{c.checkpoint.evidence.imprint[0]++},
 c=>{c.checkpoint.evidence.imprint[0]++;c.checkpoint.lower.ear.relief.imprint[0]++},
 c=>{delete c.checkpoint.events['SH-04']},
 c=>{c.marks[mark].checkpoint.lower.pod.canopy=0}
]){
 const bad=JSON.parse(backup)
 mutate(bad.child)
 rejected(()=>l.restore(JSON.stringify(bad)))
}
assert.equal(data.get(parentKey),parent)
console.log('Pod progression and reload, stale writer, invalid transitions, copy, mark rewind, backup import, tamper rejection, evidence and parent integrity passed')
// A saved presentation must reopen at its own dock anchor. A bad pose
// cannot leave the player wandering the workshop with a locked ledger.
for(const pose of [{...gallery.start(),z:3.6},{...gallery.start(),x:4,z:3.5}]){
 const bad=JSON.parse(backup)
 bad.child.checkpoint.hall=pose
 rejected(()=>l.restore(JSON.stringify(bad)))
}
rejected(()=>l.enter(id,'SH-01'))
for(const k of ['SH-01','SH-02','SH-03','SH-04']){
 const bad=JSON.parse(backup)
 delete bad.child.checkpoint.events[k]
 rejected(()=>l.restore(JSON.stringify(bad)))
}
assert.equal(data.get(parentKey),parent)
console.log('Invalid home pose, spent station and each missing event rejected')
