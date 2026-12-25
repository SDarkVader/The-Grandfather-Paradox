const L=require('./lower.js'),A=require('./archive.js'),C=require('./coffin.js'),assert=require('node:assert/strict')
const b=A.initial()
for(const item of Object.values(b.parts))item.owner='mounted'
b.seats[7]=b.seats[0];b.seats[0]=null;b.event='SH-02/1912/voice'
const src=[A.recording(b),{station:'SH-03',mediaId:'foil',envelope:C.envelope}]
function run(s=src,bend=[160,0],drop=false){
 const e=L.fresh().ear
 e.ids=src.map(m=>m.mediaId);e.bend=bend
 for(let j=0;j<32;j++)L.sample(e,drop&&j===8?[s[0],null]:s)
 return e
}
assert(run().relief)
for(const input of [[null,src[1]],[src[0],null],[src[0],src[0]],[src[0],{...src[1],envelope:src[0].envelope}],[src[0],{...src[1],envelope:Array(32).fill(0)}]])
 assert(!run(input).relief)
assert(!run(src,[190,0]).relief)
assert(!run(src,[160,0],true).relief)
assert(!run(src,[48,109]).relief)
console.log('Independent identity, gap, missing pickup, silence, timing and relief passed')
