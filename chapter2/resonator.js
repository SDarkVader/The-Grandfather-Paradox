'use strict'
const modes = [0,1,2,3,4,5].map(i=>({w:12+i*5, order:i%3, band:1+(i>=3)}))
function weights(angle){
 const contact=Math.max(0,Math.min(1,(1.24-Math.abs(angle))*5))
 return modes.map(({order,band},i)=>contact*Math.cos((i+1)*angle+.4*band)/(1+.22*order))
}
function trace(angle,t){
 return weights(angle).reduce((v,a,i)=>v+a*Math.sin(modes[i].w*t)*Math.exp(-1.35*t),0)
}
function matches(angle){
 let error=0
 for(let i=0;i<90;i++)error+=(trace(angle,i/60)-trace(.52,i/60))**2
 return error/90<.024
}
function checkpoint(storage,key,journey){
 const read=()=>storage.getItem(key)
 let prior=read()
 let data=prior===null?{schema:1,...journey,revision:0,shoe:0,recording:null,pendingReveal:false,complete:false}:JSON.parse(prior)
 const valid=a=>Number.isFinite(a)&&Math.abs(a)<=1.35
 function check(s){
  if(s?.schema!==1||![1,2].includes(s.routeVersion)||s.routeVersion!==journey.routeVersion||s.routeId!=='SH'||s.sourceSlot!==journey.sourceSlot||
    s.sourceCycle!==journey.sourceCycle||JSON.stringify(s.sourceBuild)!==JSON.stringify(journey.sourceBuild)||
    !Number.isSafeInteger(s.revision)||s.revision<0||!valid(s.shoe)||
    !(s.recording===null||valid(s.recording))||typeof s.pendingReveal!=='boolean'||
    s.complete!==(s.recording!==null&&matches(s.recording))||
    (s.complete&&s.recording!==s.shoe)||(s.pendingReveal&&!s.complete))throw Error('Incompatible journey')
 }
 check(data)
 return {get state(){return {...data}},write(patch){
  const next={...data,...patch,revision:data.revision+1}
  check(next)
  if(read()!==prior)throw Error('Journey changed')
  const raw=JSON.stringify(next)
  storage.setItem(key,raw)
  if(read()!==raw)throw Error('Save failed')
  prior=raw
  data=next
 }}
}
if(typeof module!=='undefined')module.exports={checkpoint,matches,weights,trace}
