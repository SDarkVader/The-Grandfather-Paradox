// Exercise real gauge meshes and the governor without rendering the whole works.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const env=vm.createContext({
 THREE:{...require('./three.min.js'),WebGLRenderer:class{setPixelRatio(){}setSize(){}}},
 document:{body:{prepend(){}},createElement:()=>createCanvas(512,512)},
 innerWidth:844,innerHeight:390,devicePixelRatio:1,
 window:{},WorksSound:{play(){}},console
})
for(const name of ['hall','engine','water'])vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),env)
const {S,water,controls,tick,head,flow}=vm.runInContext('({S,water,controls,tick:specs[0].tick,head,flow})',env)
const hand=name=>water.getObjectByName(name+' needle').rotation.z
function check(name,n,lo,hi){
 const tape=water.getObjectByName(name+' counter').material.map
 const index=(1-tape.offset.y-tape.repeat.y/2)*(hi-lo+1)-.5
 assert.ok(Math.abs(index+lo-n)<1e-6,name+' counter '+n)
 assert.ok(Math.abs(hand(name)+1.26*Math.PI*((n-lo)/(hi-lo)-.5))<1e-6,name+' needle '+n)
}
function read(h,f){
 for(let j=0;j<12;j++)tick(1/30)
 check('Head',h,-12,12);check('Flow',f,0,15)
}
const heads=new Set(),flows=new Set()
let cases=0
for(let k=0;k<3**5;k++){
 const pans=Array.from({length:5},(_,j)=>Math.floor(k/3**j)%3)
 if([1,2].some(side=>pans.filter(p=>p===side).length>3))continue
 const load=side=>pans.reduce((v,p,i)=>p===side?v+i+1:v,0)
 Object.assign(S,{pans,inlet:load(1),returning:load(2)})
 read(head(),flow());heads.add(head());flows.add(flow());cases++
}
assert.equal(cases,221);assert.equal(heads.size,25);assert.equal(flows.size,16)
// 3 + 5 + 2 against 4. Lifting 4 takes head past the limit but the
// relief must stay put until the weight actually lands on the rack.
Object.assign(S,{pans:[0,1,1,2,1],panSlot:[0,0,1,0,2],inlet:10,returning:4})
read(6,14)
const control=id=>controls.find(c=>c.id===id)
const lift=(weight,dy)=>control('weight'+weight).move(new env.THREE.Vector3(0,dy,0))
const drop=weight=>control('weight'+weight).end()
const previous=JSON.stringify(S),angle=hand('Head')
lift(4,.15);tick(1/60)
assert.ok(hand('Head')<angle)
read(10,10);assert.equal(JSON.stringify(S),previous)
drop(4);read(6,14);assert.equal(S.trip,false)
lift(4,-1.2);drop(4);assert.equal(S.trip,true)
lift(5,-1.2);drop(5);lift(3,-1.2);drop(3)
control('reset').set(.33);assert.equal(S.trip,false)
console.log(cases,'pan arrangements, 25 signed head readings, 16 flow readings, lift, return, trip and reset passed')
const crown=water.getObjectByName('Governor / crown'),output=water.getObjectByName('Governor / clutch output')
const line=()=>vm.runInContext('shaft.rotation.x',env)
const start=line(),rest=crown.rotation.z
Object.assign(S,{pans:[1,2,1,1,0],inlet:8,returning:2,cast:false,feed:true,trip:false,stroke:0})
tick(1/60)
assert.equal(crown.rotation.z,rest)
for(let i=0;i<600;i++)tick(1/60)
assert(crown.rotation.z>rest)
assert.equal(output.rotation.z,crown.rotation.z)
assert(Math.abs(line()-start-(crown.rotation.z-rest))<1e-6)
for(const id of ['feed','weight1','weight5'])assert(!control(id).enabled())
S.cast=true;S.feed=false;tick(1/60)
assert(control('weight1').enabled())
console.log('Clutch, belt, overhead drive, completed controls and load change passed')
const belt=water.getObjectByName('Governor / travelling belt')
const mark=()=>belt.instanceMatrix.array.slice(12,15)
const oldMark=mark(),oldLine=line()
for(let i=0;i<240;i++)tick(1/60)
assert.equal(S.stroke,0)
assert(line()-oldLine>2)
assert.notDeepEqual(mark(),oldMark)
console.log('The belt keeps turning with the mill after casting unloads the pump')

// Play the same two loads through the real controls, restoring the serialised
// station on both sides of the load change. No injected pressure or stroke.
function stationAfterLoad(snapshot){
 const events=[]
 const ctx=vm.createContext({
   THREE:env.THREE,document:env.document,innerWidth:844,innerHeight:390,devicePixelRatio:1,
   window:{workbench:snapshot},WorksSound:{play(){}},console,
   reveal:(station,name)=>events.push([station,name])
 })
 for(const file of ['hall','engine','water'])vm.runInContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),ctx)
 const {state,step,controls,water,shaft,mill}=vm.runInContext('({state:S,step:specs[0].tick,controls,water,shaft,mill})',ctx)
 const find=id=>controls.find(c=>c.id===id)
 const advance=n=>{while(n-->0)step(1/60)}
 const place=(i,side)=>{
   const c=find('weight'+i)
   assert(c.enabled())
   const [x,y]=c.hit()
   c.move(new env.THREE.Vector3((side?side===1?-4.89:-3.69:-5.25+.48*(i-1))-x,(side?1.84:.65)-y,0))
   c.end();advance(30)
   assert.equal(state.pans[i-1],side)
 }
 const belt=water.getObjectByName('Governor / travelling belt')
 const crown=water.getObjectByName('Governor / crown')
 const verifyMotion=()=>{
   const from=[mill.rotation.z,crown.rotation.z,shaft.rotation.x]
   const m=belt.instanceMatrix.array
   const right=m[13],left=m[30*16+13]
   advance(30)
   const delta=mill.rotation.z-from[0]
   assert(delta>.25)
   assert(Math.abs(crown.rotation.z-from[1]-delta)<1e-6)
   assert(Math.abs(shaft.rotation.x-from[2]-delta)<1e-6)
   assert(m[13]>right+.15&&m[30*16+13]<left-.15,'Opposing runs must move')
 }
 advance(1)
 return {state,advance,place,events,fork:find('feed'),shaft,verifyMotion}
}
let test=stationAfterLoad({})
test.place(2,2);test.place(3,1);test.place(5,1)
assert.equal(test.shaft.rotation.x,0)
test.fork.set(-1.32)
test.advance(160) // hold the end of the throw beyond the stroke
assert.equal(test.events.length,0)
assert(test.state.keelEarned)
test.fork.end()
assert.deepEqual(test.events,[[0,'pressure']])
test=stationAfterLoad(test.state)
test.verifyMotion()
assert(!test.fork.enabled())
assert.deepEqual(test.events,[])
test.state.cast=true;test.state.feed=false
test.advance(76)
test.place(5,0);test.place(2,1);test.place(3,2);test.place(4,1)
test.fork.set(-1.32);test.fork.end()
assert.deepEqual(test.events,[[0,'pressure']])
test.advance(140)
assert(!test.fork.enabled())
test=stationAfterLoad(test.state)
test.verifyMotion()
assert(!test.fork.enabled())
assert.deepEqual(test.events,[])
console.log('Both real fork strokes, slow release, opposing belt runs and cold reload passed')
