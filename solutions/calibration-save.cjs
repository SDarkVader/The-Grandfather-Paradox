const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8')
const host={key:'demo',trace:Object.freeze({shock:.75,heat:.9,drift:.96,wet:true,hot:false,late:false})}
const run=data=>{
 const src=read('rift/plant.js').split('if(connected&&restored)')[0]
 let saved
 const {a,b,s}=vm.runInNewContext(src+'\nsave();({a:bridgeLoad,b:causewayLoad,s})',{
  window:{frameElement:{hasAttribute:()=>true}},parent:{foldHost:host},
  localStorage:{getItem:k=>JSON.stringify(data),setItem:(k,v)=>{assert.equal(k,host.key);saved=JSON.parse(v)}}
 })
 assert.equal(s.transmission,saved.transmission)
 assert.equal(s.ch2.fold,saved.ch2.fold)
 return {a:a.active,b:b.active,saved}
}
for(const [item,a,b] of [[null,true,true],[{ron:{part:0}},true,true],[{ron:{part:2}},false,true],[{ch2:{done:1}},false,true],[{ch3:{gate:1}},false,false],[{ch3:{done:1,carry:2}},false,false],[{transmission:3,ch3:{gate:1}},true,true],[{transmission:2,ch3:{gate:1}},false,true]]){
 const d=run(item)
 assert.equal(d.a,a);assert.equal(d.b,b)
 const e=run(d.saved)
 assert.equal(e.a,a);assert.equal(e.b,b)
 if(item?.ch3?.carry===2)assert(e.saved.ch3.legacyComplete===1)
}
console.log('PASS 8 legacy/active calibration cases including second save and load')
