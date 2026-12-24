// Standalone design check. Run from repo root. Never loaded by the game.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const env={pi:Math.PI,init(){},S:{},window:{}}
vm.runInNewContext(fs.readFileSync('chronology.js','utf8'),env)
const totals={ineligible:0,SH:0,WH:0,FL:0}
for(let i=0;i<27;i++){
 const a=env.predictBuild(Math.floor(i/9),Math.floor(i/3)%3,i%3)
 const key=a.outcome!=='saved'?'ineligible':a.heat>=.95?'WH':a.shock/a.drift>=.95?'SH':'FL'
 totals[key]++
}
assert.deepEqual(totals,{ineligible:24,SH:1,WH:1,FL:1})
console.log(totals)
