'use strict'
const assert=require('node:assert/strict'),A=require('./archive.js'),{explore}=require('./archive-graph.cjs')
const reload=s=>A.restore(A.snapshot(s)), ids=s=>s.seats.slice().sort().join()
function transfer(s,face,id){
 assert(A.movePart(s,face,id,.41))
 s=reload(s)
 assert(A.movePart(s,face,id,.16))
 assert(A.movePart(s,face,id,1))
 return reload(s)
}
function discover(s,p){
 assert(!A.movePart(s,p,'pull',1))
 assert(!A.movePart(s,'bed',p,1))
 s=transfer(s,p,'cover')
 A.movePart(s,p,'pull',.3)
 assert(!A.movePart(s,p,'cover',0))
 s=transfer(s,p,'pull')
 assert(!A.movePart(s,p,'pull',1))
 assert(A.journal(s).some(x=>x.part===p&&x.owner==='carried'))
 return s
}
function mount(s,p){
 s=transfer(s,'bed',p)
 assert(A.mounted(s,p)&&!A.movePart(s,'bed',p,0))
 return s
}
let ready
for(const order of [A.parts,A.parts.slice().reverse()]){
 for(const early of [true,false]){
  let s=A.initial()
  for(const p of order){
   s=discover(s,p)
   if(early)s=mount(s,p)
  }
  if(!early){
   assert.equal(A.journal(s).length,2)
   for(const p of order.slice().reverse())s=mount(s,p)
  }
  assert(!s.event)
  if(ready)assert.deepEqual(s,ready)
  ready=s
 }
}
function independentCheck(s){
 const boxes=[]
 s.seats.forEach((id,i)=>{
  if(!id)return
  const [x,y]=A.position(s,i)
  const mine=A.solids(id).map(([u,v,w,h])=>[x+u,y+v,w,h])
  for(const [u,v,w,h] of mine)for(const [a,b,c,d] of boxes)
   assert(Math.abs(a-u)>=w+c-1e-8||Math.abs(b-v)>=h+d-1e-8,'penetration')
  boxes.push(...mine)
 })
}
let checked=0,blocked=0,offTrack=0,example,terminal,missing={}
const signature=ids(ready)
function inspect(s,t,i,j){
 checked++
 assert.equal(ids(t),signature)
 independentCheck(t)
 const {limit,hit}=A.sweep(s,i,j)
 assert.equal(!!t.dog,!!hit)
 if(s.seats[j])assert(hit)
 if(t.dog){
  blocked++
  assert.equal(t.dog.travel,limit)
  assert(Math.abs(t.dog.spring-A.stroke)<1e-8)
  assert.deepEqual(A.contact(t),hit)
  if(hit.kind==='bail'&&!s.seats[j])offTrack++
  if(A.parts.includes(hit.kind)&&!missing[hit.kind])missing[hit.kind]=reload(t)
 }else{
  assert.equal(t.seats[j],s.seats[i]);assert.equal(t.seats[i],null)
  if(t.event)terminal=t
 }
 let u={...s,seats:s.seats.slice()}
 A.drive(u,i,j,limit*.617)
 u=reload(u)
 assert.deepEqual(u.seats,s.seats)
 assert.equal(u.dog.id,s.seats[i])
 assert.equal(u.dog.from,i);assert.equal(u.dog.to,j)
 assert(!A.drive(u,j,i,1))
 for(const k of A.neighbours(j))if(k!==i)assert(!A.drive(u,k,j,1))
 independentCheck(u)
 const retreat=reload(u)
 A.drive(retreat,i,j,-2)
 assert.deepEqual(retreat,s)
 if(!hit){
  A.drive(u,i,j,A.pitch-u.dog.travel-.0001)
  u=reload(u)
  assert.deepEqual(u.seats,s.seats)
  assert(!u.event)
 }
 A.drive(u,i,j,3)
 u=reload(u)
 assert.deepEqual(u,t)
 if(hit){
  if(!example)example=reload(u)
  A.drive(u,i,j,-.1)
  assert(u.dog.travel<limit&&!u.dog.spring)
  A.drive(u,i,j,-2)
  assert.deepEqual(u,s)
 }
}
const all=explore(ready,inspect)
const good=new Set(all.won)
for(const k of good)for(const p of all.graph.get(k).prev)good.add(p)
assert.equal(good.size,all.graph.size)
assert(offTrack>0&&terminal)
let subsets=0
for(const fitted of [[],['liner'],['keeper']]){
 let start=A.initial()
 for(const p of fitted)start=mount(discover(start,p),p)
 const {graph,won,count}=explore(start,inspect)
 assert(count>0&&!won.length)
 for(const k of graph.keys())assert(good.has(k))
 subsets+=graph.size
}
for(const p of A.parts){
 let s=missing[p]
 assert(s)
 const {from,to}=s.dog
 for(let n=0;n<12;n++)A.step(s,false)
 assert(!s.dog.spring&&A.contact(s).kind===p)
 assert(Math.abs(A.deflection(s,p)-A.guides[p].clearance)<1e-9)
 s=mount(discover(s,p),p)
 assert(!A.contact(s)&&A.deflection(s,p)<.01)
 A.drive(s,from,to,2)
 assert(!s.dog)
}
for(const hz of [30,60]){
 const s=reload(example)
 for(let frame=0;frame<hz;frame++)for(let j=0;j<60/hz;j++)A.step(s,false)
 assert.deepEqual(s.dog,{...example.dog,spring:0})
}
const record=A.recording(reload(terminal))
assert(record&&record.mediaId===A.voice&&record.envelope.some(Boolean))
assert(!A.recording(ready))
assert(terminal.pendingReveal)
const db=new Map([['parent','original']])
const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
const open=()=>A.checkpoint(storage,'archive')
const writer=open(),old=open()
writer.write(example)
assert.throws(()=>old.write(ready))
assert.deepEqual(open().read(),example)
const fail=A.checkpoint({...storage,setItem(){throw Error('quota')}},'archive')
terminal.revision=example.revision
assert.throws(()=>fail.write(terminal))
assert.deepEqual(open().read(),example)
writer.write(terminal)
const resumed=open().read()
assert(resumed.pendingReveal&&resumed.event)
assert(!A.drive(resumed,7,6,2)&&A.acknowledge(resumed)&&!A.acknowledge(resumed))
writer.write(resumed)
assert.deepEqual(open().read(),resumed)
assert.deepEqual(A.recording(resumed),record)
assert.equal(db.get('parent'),'original')
for(const corrupt of [s=>s.schema++,s=>s.seats[0]=s.seats[1],s=>s.dog.travel=2,s=>s.dog.to=s.dog.from,
 s=>s.dog.id='copy',s=>s.event=true,s=>s.pendingReveal=true,s=>s.parts.liner.owner='carried']){
 const s=reload(example);corrupt(s);assert.throws(()=>reload(s))
}
console.log({states:good.size,terminal:all.won.length,recoverable:good.size-all.won.length,
 incompleteSupportStates:subsets,strokes:checked,blocked,offTrackContacts:offTrack})
console.log('Both discovery orders, handoffs, sweep, conservation, recovery, persistence and event checks passed')
