// Spoilers. Exercise pump input, state reloads and the archive without WebGL.
// Run from the root with node solutions/flood-gate.cjs.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const source=name=>fs.readFileSync(__dirname+'/../'+name+'.js','utf8')
const bench=require('../bench.json')
const ledger=vm.createContext({BENCH:bench})
vm.runInContext(source('title/ledger'),ledger)
function boot(state){
 let data=JSON.stringify(state)
 const env=vm.createContext({
  THREE:{...require('../three.min.js'),WebGLRenderer:class {setPixelRatio(){}setSize(){}}},
  document:{body:{prepend(){}},createElement:()=>createCanvas(512,512)},
  innerWidth:844,innerHeight:390,devicePixelRatio:1,window:{},
  WorksSound:{play(){}},previewing:false,console,
  localStorage:{getItem:()=>data,setItem:(k,v)=>data=v}
 })
 for(const name of ['hall','engine','chronology','tide'])vm.runInContext(source(name),env,{filename:name})
 const room=vm.runInContext('({S,controls,tick:specs[window.tideIndex].tick,restored,surfaceLevel,save,commitBuild,coveredPassage,...window})',env)
 room.preview=v=>{env.previewing=v}
 room.wait=n=>{for(let i=0;i<n*30;i++)room.tick(1/30)}
 room.move=(key,v)=>{
  const c=room.controls.find(c=>c.id===key)
  if(c.enabled()){c.set(v);c.end?.()}
 }
 room.snapshot=()=>{
  room.save()
  ledger.data=JSON.parse(data)
  vm.runInContext('checkState(data)',ledger)
  return ledger.data
 }
 return room
}
function blocked(room){
 room.recordEvidence()
 assert.equal(room.S.evidence,false)
 assert.equal(room.restored(),false)
 assert.equal(room.salvaged(),false)
}
let wet=0,dry=0,wetOnly
const r=boot(bench)
for(let i=0;i<27;i++){
 Object.assign(r.S,{...structuredClone(bench),massRadius:Math.floor(i/9),springSeat:Math.floor(i/3)%3,coolingPath:i%3,fabricated:true})
 r.commitBuild()
 assert.equal(r.coveredPassage(),false)
 r.S.era='future'
 // Isolate the siphon even where other damage is also present.
 r.S.beamPower=r.S.cellFit=true
 if(!r.S.incident.wet){assert(r.salvaged());dry++;continue}
 wet++
 if(!r.S.incident.hot&&!r.S.incident.late)wetOnly=r.snapshot()
 assert(r.surfaceLevel()>.5)
 blocked(r)
 r.move('receiver',1.247);r.wait(.15);blocked(r)
 assert.equal(r.S.receiver,0)
}
assert.equal(wet,8);assert.equal(dry,19)
console.log('PASS fresh routes', {wet,dry})
assert(wetOnly)
const a=boot(wetOnly)
a.move('fieldR',0);a.move('throat',.755)
blocked(a)
const loaded=boot(a.snapshot())
assert.equal(loaded.S.throat,.755)
loaded.move('fieldL',0);loaded.move('fieldR',1.14);loaded.move('throat',0)
assert(loaded.S.primed)
blocked(loaded)
loaded.move('fieldL',1.14);loaded.wait(2)
assert(loaded.S.pastWater<.48)
blocked(loaded)
loaded.move('receiver',1.247);loaded.wait(.55)
const mid=loaded.snapshot()
assert(mid.pastWater>.48&&mid.pastWater<1)
const resumed=boot(mid)
blocked(resumed)
resumed.wait(5)
assert.equal(resumed.S.futureDry,true)
assert.equal(resumed.surfaceLevel(),0)
assert(resumed.salvaged()&&!resumed.restored())
resumed.recordEvidence()
assert(!resumed.restored())
resumed.S.datumPlug=2
resumed.recordEvidence()
assert(resumed.restored())
assert(boot(resumed.snapshot()).restored())
console.log('PASS incomplete stroke, backflow, live transfer reload, dry archive reload')
const stale=boot({...wetOnly,futureDry:true})
blocked(stale)
stale.move('fieldR',0);stale.move('throat',.755)
assert.equal(stale.S.throat,.755)
console.log('PASS incomplete legacy save cannot skip flood')
const dark=boot({...mid,beamPower:false})
dark.wait(5)
blocked(dark)
assert.equal(dark.S.pastWater,mid.pastWater)
console.log('PASS powerless transfer held')
const known=resumed.snapshot().records[0]
for(const witnessed of [false,true]){
 const entry=boot({...bench,calibrated:{pump:true},records:[{...known,witnessed}],cycle:1,
   massRadius:known.parts[0],springSeat:known.parts[1],coolingPath:known.parts[2],fabricated:true})
 entry.commitBuild()
 assert.equal(entry.coveredPassage(),witnessed)
 assert.equal(entry.S.primed,witnessed)
}
const mixed=boot({...bench,calibrated:{pump:true},records:[{...known,witnessed:true}],cycle:1,
 massRadius:0,springSeat:2,coolingPath:2,fabricated:true})
mixed.commitBuild()
assert(mixed.S.incident.wet&&mixed.S.incident.late&&mixed.S.primed&&!mixed.S.beamPower)
mixed.S.era='future'
mixed.wait(6)
assert.equal(mixed.S.pastWater,0)
mixed.S.beamPower=true
mixed.preview(true);mixed.wait(6)
assert.equal(mixed.S.pastWater,0)
mixed.preview(false);mixed.wait(6)
assert(mixed.salvaged())
console.log('PASS calibration witness, replay and powered return')
