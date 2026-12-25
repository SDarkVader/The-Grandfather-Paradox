'use strict'
const assert=require('node:assert/strict')
async function archiveTest(t){
 await t.enter('archive')
 await t.work(0)
 assert.equal(await t.E(()=>s.items[2]),2)
 await t.drag(4,.13,0)
 assert.equal(await t.E(()=>s.past.print),0)
 for(const i of [1,2,-1,3,1,-2,-1,4]){
  await t.drag(Math.abs(i),Math.sign(i)*.123,0);await t.tick(5)
 }
 assert.equal(await t.E(()=>s.past.print),12)
 await t.work(5)
 assert.equal(await t.E(()=>s.items[5]),1)
 for(const i of [1,2]){await t.drag(i,.123,0);await t.tick(5)}
 await t.work(6);await t.skip()
 assert(await t.E(()=>s.archive&&s.items[7]===1))
}
async function transitTest(t){
 await t.enter('transit')
 await t.work(0)
 assert.equal(await t.E(()=>s.items[5]),2)
 await t.drag(3,0,.146);await t.tick(53)
 assert(await t.E(()=>!s.past.flight&&!s.past.caught))
 for(const [i,x,y] of [[1,-.4,1],[2,-.6,.4]]){
  for(const [j,to] of [x,y].entries()){
   const old=await t.E(j=>s.past.faces[j],j)
   await t.drag(j+1,0,.18*(old-to))
  }
  await t.drag(3,0,.146);await t.tick(46)
  assert.equal(await t.E(()=>s.past.caught),i)
 }
 await t.work(4);await t.skip()
 assert(await t.E(()=>s.impulse&&s.items[8]===1))
}
module.exports={archiveTest,transitTest}
