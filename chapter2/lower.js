'use strict'
const Lower=(()=>{
 const C=typeof Coffin==='undefined'?require('./coffin.js'):Coffin
 const A=typeof Archive==='undefined'?require('./archive.js'):Archive
 const fresh=()=>({floor:0,hatch:C.fresh(),revision:0,
  ear:{ids:[null,null],bend:[48,109],paper:0,ink:[],relief:null}})
 const sources=(l,b)=>[A.recording(b),C.recording(l.hatch)]
 const delay=h=>Math.round((2*Math.hypot(180,h)-360)/20)
 function read(ear,src){
  const traces=ear.ids.map((id,i)=>{
   const m=src[i],d=delay(ear.bend[i])
   if(!m||!id||m.mediaId!==id||m.station!=='SH-0'+(2+i)||ear.bend[i]>175)return null
   return m.envelope.map((_,j,a)=>a[(j+32-d)%32])
  })
  const [x,y]=traces
  let score=0
  if(x&&y&&ear.ids[0]!==ear.ids[1]&&src[0].envelope.some((v,i)=>v!==src[1].envelope[i])&&x.some((v,i)=>v!==y[i])){
   const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
   score=dot(x,y)/Math.sqrt(dot(x,x)*dot(y,y))||0
  }
  return {traces,score}
 }
 function sample(e,src){
  const {traces,score}=read(e,src)
  if(!e.paper)e.ink=[]
  e.ink.push(traces.map(a=>a?a[e.paper]:null))
  e.paper=(e.paper+1)%32
  if(!e.paper&&score>.72&&e.ink.every((pair,j)=>pair.every((v,i)=>v===traces[i][j])))
   e.relief={event:'SH-04:1912',date:1912,imprint:e.ink.map(([a,b])=>Math.round(500*(a+b)))}
 }
 // Each release can operate only the current linkage. A presentation
 // acknowledgement advances to a stationary scene, never another grip.
 const podStart=()=>({phase:'dock',canopy:0,wrap:0,lever:0,object:0})
 const phases=['dock','flight','house','ring','call','end']
 const travel=['canopy','wrap','lever','object']
 const ready=(l,a,b)=>!!(l?.ear.relief&&a?.complete&&!a.pendingReveal&&!b.pendingReveal&&A.recording(b)&&C.recording(l.hatch))
 function checkPod(p){
  const {phase,canopy,wrap,lever,object}=p
  if(!phases.includes(phase)||Object.keys(p).length!==5||
    travel.some(k=>!Number.isFinite(p[k])||p[k]<0||p[k]>1)||
    (wrap>0&&canopy!==1)||(lever>0&&wrap!==1)||
    (phase==='dock')!==(lever<1)||
    (object>0&&phases.indexOf(phase)<2)||
    (object===1)!==(phases.indexOf(phase)>=3))throw Error('Invalid return linkage')
 }
 function transition(prev,next){
  const a=prev||podStart()
  checkPod(next)
  const delta=phases.indexOf(next.phase)-phases.indexOf(a.phase)
  const change=travel.filter(k=>a[k]!==next[k])
  const grip=a.phase==='dock'?travel.slice(0,3).find(k=>a[k]<1):a.phase==='house'?'object':null
  if(delta<0||delta>1||change.length>1||
     (change.length&&change[0]!==grip)||
     (delta&&grip&&!change.length))throw Error('Return step out of order')
 }
 function validate(l,b,a){
  const e=l.ear,src=sources(l,b),ok=v=>{if(!v)throw Error('Invalid lower gallery record')}
  C.restore(JSON.stringify(l.hatch))
  ok([0,1].includes(l.floor)&&Number.isSafeInteger(l.revision)&&l.revision>=0)
  ok(e.ids.length===2&&e.ids.every((id,i)=>id===null||id===src[i]?.mediaId))
  ok(e.bend.length===2&&e.bend.every(v=>Number.isFinite(v)&&v>=0&&v<=193))
  ok(Number.isInteger(e.paper)&&e.paper>=0&&e.paper<32&&e.ink.length<=32&&e.ink.length%32===e.paper)
  for(const pair of e.ink)ok(pair.length===2&&pair.every(v=>v===null||Number.isFinite(v)&&v>=0&&v<=1))
  if(e.relief){
   const test={...e,ink:[],paper:0,relief:null}
   for(let i=0;i<32;i++)sample(test,src)
   ok(JSON.stringify(test)===JSON.stringify(e))
  }
  if(Object.hasOwn(l,'pod')){
   ok(ready(l,a,b))
   checkPod(l.pod)
   ok(l.pod.phase==='dock'||l.floor===0)
  }
  return l
 }
 return {fresh,sources,delay,read,sample,validate,ready,podStart,transition}
})()
if(typeof module!=='undefined')module.exports=Lower
