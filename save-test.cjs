// Validate real workshop, survey, crossing and repeat-build saves against
// the schema used on cold start, including a migration from Meridian V.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const origin=new Map()
const env=vm.createContext({
 BENCH:require('./bench.json'),crypto:globalThis.crypto,matchMedia:()=>({matches:false}),
 localStorage:{getItem:k=>origin.get(k)??null,setItem:(k,v)=>origin.set(k,v)},
 showWarning(){},console
})
const evaluate=src=>vm.runInContext(src,env)
evaluate(fs.readFileSync(__dirname+'/title/ledger.js','utf8'))
let ct=0
global.capture=(key,s)=>{
 env.sample=JSON.parse(JSON.stringify(s))
 if(!ct){
  origin.set('meridian.v.01',JSON.stringify(s))
  evaluate('openLibrary()')
  assert.equal(evaluate('playing()?.state?.era'),'now')
 }
 try{
  evaluate('checkState(sample);saveFrame(sample);openLibrary()')
  assert.equal(evaluate('storageWarning'),'')
  assert.equal(evaluate('playing().state.era'),s.era)
  assert.equal(evaluate('playing().state.records.length'),s.records.length)
 }catch(e){console.error('Invalid snapshot',key,Object.keys(env.BENCH).filter(k=>typeof s[k]!==typeof env.BENCH[k]));throw e}
 ct++
}
require('./simulate.cjs')
assert(ct>17)
assert.equal(evaluate('playing().marks.length'),3)
assert.equal(evaluate('savedTrain(playing().state)'),true)
const first=origin.get('grandfather.meridian.library.1')
origin.set('grandfather.meridian.library.1','{}')
assert.equal(evaluate('persist()'),false)
assert.equal(origin.get('grandfather.meridian.library.1'),'{}')
origin.set('grandfather.meridian.library.1',first)
console.log(ct,'real snapshots restored. Rewind points, V migration, conflict and chapter clear verified.')
