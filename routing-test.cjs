// Verify every ordered pair, then follow each timeline through saturation.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const env={pi:Math.PI,init(){},S:{},window:{}}
vm.runInNewContext(fs.readFileSync(__dirname+'/chronology.js','utf8'),env)
const builds=Array.from({length:27},(_,i)=>env.predictBuild(Math.floor(i/9),Math.floor(i/3)%3,i%3))
const run=(records,incident)=>env.investigation({records,incident})
const kinds=new Set()
for(const first of builds){
 assert.equal(run([],first),'survey')
 const history=[{...first,instrument:'survey'}]
 for(const next of builds){
   const k=run(history,next)
   kinds.add(k)
   assert.equal(k==='known',next===first)
   assert.equal(run([...history,{...next,instrument:k}],first),'known')
   if(k!=='plates')assert.notEqual(run([{...first,cycle:0},{...first,cycle:1}],next),'plates')
 }
 for(const next of builds){
   const k=run(history,next)
   if(k!=='known')assert(!history.some(r=>r.instrument===k))
   history.push({...next,instrument:k})
 }
 for(const next of builds)assert.equal(run(history,next),'known')
}
assert.deepEqual([...kinds].sort(),['drift','heat','known','plates','shock'])
console.log('729 ordered transitions, historical builds and legacy plate records verified')
