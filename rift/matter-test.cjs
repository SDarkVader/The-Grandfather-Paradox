'use strict'
const assert=require('node:assert/strict')
module.exports=async function matterTest(t,phase='before'){
 const cast=phase==='after'
 await t.enter('foundry')
 await t.work(cast?1:0)
 const d=cast?-1:1
 if(!cast){
  await t.drag(2,.144,0)
  assert.equal(await t.E(()=>s.matter.cell),0,'closed pleat failed')
 }
 for(let j=0;j<5;j++){
  const i=cast?4-j:j
  await t.drag(3+i,0,-.136*d*[-1,1,-1,-1,1][i])
  await t.tick(3)
  await t.drag(2,d*.164,0)
  await t.tick(4)
  assert.equal(await t.E(()=>s.matter.cell),cast?4-j:j+1,'nucleus caught')
 }
 await t.skip()
 if(cast){
  assert(await t.E(()=>s.cast&&s.items[6]===1))
  return
 }
 await t.enter('orchard')
 await t.work(0);await t.work(1)
 await t.drag(2,.13,0);await t.tick(29)
 assert.equal(await t.E(()=>s.matter.pods),0,'miss should return')
 const field=async (i,y)=>{
  const from=await t.E(i=>s.matter.fields[i],i)
  await t.drag(3+i,0,(from-y)/4.875)
 }
 for(const k of [1,-1]){
  await field(0,0)
  await field(1,k*.6)
  await t.drag(2,.13,0)
  await t.tick(21)
  assert.equal(await t.E(()=>s.matter.pods),k>0?1:2,'gravity catch')
 }
 await t.skip()
 assert(await t.E(()=>s.gravity&&s.items[4]===1))
}
