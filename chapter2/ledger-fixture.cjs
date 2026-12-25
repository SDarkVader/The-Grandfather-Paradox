'use strict'
// Test only. Run the actual engine's build, archive and witnessing functions.
// No production or preview page imports these fixtures.
const vm=require('node:vm'),fs=require('node:fs')
const src=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env={window:{},S:{},pi:Math.PI,init(){},save(){},sfx(){}}
vm.runInNewContext(src('chronology.js'),env)
const {predictBuild}=env,plan=require('./route.cjs').createPlanner(predictBuild)
const bench=JSON.parse(src('bench.json'))
const title={BENCH:bench}
vm.runInNewContext(src('title/ledger.js'),title)
const parentKey=vm.runInNewContext('ledgerKey',title)
function crossing(i){
 env.S={...structuredClone(bench),massRadius:Math.floor(i/9),springSeat:Math.floor(i/3)%3,
  coolingPath:i%3,fabricated:true}
 env.commitBuild()
 env.S.era='future'
 env.archiveRecord('survey')
 env.S.era='home'
 env.window.observeNow()
 return structuredClone(title.checkState(env.S))
}
function library(state){
 return {version:1,motion:false,sound:false,active:'east',profiles:['east','west'].map(id=>({
  id,name:'Test '+id,active:'bridge',slots:[{id:'bridge',name:'Crossing',mode:'story',marks:[],time:1,state}]}))}
}
const builds=Array.from({length:27},(_,i)=>crossing(i))
module.exports={library,builds,plan,parentKey,predictBuild,validateParent:title.checkState}
