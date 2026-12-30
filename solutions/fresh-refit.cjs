'use strict'
// Spoilers. Continue the first departure in fresh.cjs. No state injection or
// checkpoint loads. Every later engine is built at the same physical press.
// Run with REFIT=111 or REFIT=020 before node solutions/fresh.cjs.
const assert=require('node:assert/strict')
module.exports=async ({m,tick,E,walk,check,log,shot,ready,point,finger})=>{
 const until=async (fn,seconds,label)=>{
   for(let i=0;i<seconds*10;i++){
     if(await E(fn))return
     await tick(.1)
   }
   await check(fn,label)
 }
 // Keep the finger down around bends. Points are offsets from the first
 // contact on the control plane, in world coordinates.
 async function trace(id,route){
   await ready(id)
   await finger('Start',await point(id))
   try{
     const pts=await E(([id,route])=>{
       if(drag?.c?.id!==id)throw Error('Missed '+id)
       const result=[],start=drag.startPoint
       let prev=start
       for(const [x,y,z,n] of route){
         const next=start.clone().add(V(x,y,z))
         for(let i=1;i<=n;i++)result.push(project(prev.clone().lerp(next,i/n)).toArray())
         prev=next
       }
       return result
     },[id,route])
     for(const pt of pts){await finger('Move',pt);await tick(1/30)}
   }finally{await finger('End');await tick()}
 }
 async function survey(){
   await check(()=>archiveReady()&&!S.evidence&&S.negative.instrument==='survey','First survey')
   await walk(-5.35,.45)
   for(const [i,id] of ['glassWest','glassEast'].entries()){
     const [x,y]=await E(i=>S.negative.arms[i],i)
     await m(id,[(i?1.59:-1.59)-x,-y,0])
   }
   await tick(.66)
   await m('echoProbe',[.65,.715,0]);await tick(.86)
   await check(()=>S.negative.stage===1&&!S.evidence&&!S.records.length,'Misplaced echo recorded')
   const delta=await E(()=>{
     let circles
     stations[window.archiveIndex].traverse(o=>{
       if(o.material?.uniforms?.hits)circles=o.material.uniforms.hits.value
     })
     const [a,b,c]=circles,d=v=>v.x*v.x+v.y*v.y-v.z*v.z
     const x=(d(b)-d(a))/(2*(b.x-a.x))
     const y=(d(c)-d(a)-2*x*(c.x-a.x))/(2*(c.y-a.y))
     return [x-S.negative.sample[0],y-S.negative.sample[1],0]
   })
   await m('echoProbe',delta)
   await check(()=>S.negative.stage===2&&!S.evidence,'Sample capture')
   const [x,y]=await E(()=>S.negative.sample)
   await m('echoProbe',[-x,-1.055-y,0])
 }
 async function crossing(outcome){
   await check(()=>S.evidence&&S.negative.stage===3&&S.records.length===S.cycle+1&&
      !S.records.at(-1).witnessed&&releaseView?.name==='signal','Archive release')
   await tick(8.2)
   await check(()=>!inspection&&!releaseView&&restored()&&!jump,'Return camera handoff')
   await walk(-2.1,.8)
   await m('returnOrb');await tick(2.15)
   await check(()=>S.era==='home'&&!jump&&!S.witnessed&&!parent.document.getElementById('nextChapter'),'Unwitnessed crossing')
   await m('timeBrake',.19);await tick(1.45)
   await check(()=>!S.witnessed&&!S.records.at(-1).witnessed,'Incomplete brake advanced')
   await m('timeBrake',.51);await tick(4.8);await shot('crossing-'+outcome);await tick(5.2)
   assert(await E(outcome=>S.witnessed&&S.records.at(-1).outcome===outcome&&
     S.records.every((r,i)=>r.witnessed&&r.cycle===i)&&
     !!parent.document.getElementById('nextChapter')===(outcome==='saved'),outcome),'Crossing '+outcome)
   if(outcome==='saved')return
   await m('returnStrip',.15);await tick(.65)
   await check(()=>S.era==='home'&&!jump,'Short return advanced')
   await m('returnStrip',.393);await tick(2.5)
   await check(()=>assemblyOpen()&&S.cycle===S.records.length&&!S.evidence&&
      S.records.every(r=>r.witnessed)&&S.ringTrue&&S.seatFit,'Failed crossing lost during return')
   log('Chapter I · '+outcome+' witnessed and workshop reopened')
 }
 async function refit(code){
   await m('bedPress',[0,-.545,-.01])
   await until(()=>S.fabricated&&inspection?.station===coreIndex,3,'Press handover')
   await tick(.7)
   await m('governor',.97)
   await until(()=>S.coreSpin>=tau&&validControl(controls.find(c=>c.id==='ram')),4,'Engine proof')
   await m('ram',.55)
   await until(()=>S.era==='future'&&!jump&&!inspection,6,'Refit departure')
   await tick(.8)
   assert(await E(code=>S.incident.parts.join('')===code&&!S.evidence&&!S.witnessed&&
     S.records.length===S.cycle,code),'Refit '+code)
 }
 async function signal(){
   await walk(5.34,1.62)
   const mirrors=['splitter','opticA','opticB']
   for(const id of mirrors)await m(id,Math.PI/4)
   await m('lift1',[1.245,0,0]);await m('lift2',[1.695,0,0]);await tick(.7)
   await check(()=>!S.beamPower&&!archiveReady(),'Wrong mirrors restored power')
   for(const id of mirrors)await m(id,Math.PI/6)
   await tick(.72)
   await check(()=>S.beamPower&&S.outcome==='collision','Signal repair changed the crossing')
 }
 async function drain(){
   await walk(-5.68,2.29)
   await m('receiver',1.247)
   await check(()=>!S.receiver&&!S.primed&&!archiveReady(),'Early transfer')
   await m('fieldR',0);await m('throat',.78);await m('fieldL',0)
   await m('fieldR',1.14);await m('throat',0);await m('fieldL',1.14)
   await tick(1.8)
   await check(()=>S.primed&&S.pastWater<.48&&!S.futureDry,'Backflow')
   await m('receiver',1.247)
   await until(()=>S.futureDry,5,'Water did not drain')
   await shot('recorder-drained')
   await until(()=>validControl(controls.find(c=>c.id==='takeDatum')),2,'Recorder did not release')
   await check(()=>S.futureDry&&!archiveReady()&&!S.datumPlug,'Drain bypassed recorder')
   await shot('recorder-open')
   await m('takeDatum',.18);await check(()=>!S.datumPlug,'Short pickup')
   await m('takeDatum',.48);await tick(6.2)
   await walk(-5.35,.45)
   await m('fitDatum',.16);await check(()=>S.datumPlug===1&&!archiveReady(),'Short seating')
   await m('fitDatum',.32);await tick(.65)
   await check(()=>S.datumPlug===2&&archiveReady()&&!S.evidence&&S.outcome==='collapse','Flood repair')
   log('Chapter I · backflow, recorder release and transfer')
 }
 async function compare(){
   await check(()=>S.negative.instrument==='plates','Expected comparison')
   for(let j=0;j<4&&!await E(()=>S.evidence);j++){
     const k=await E(j=>S.negative.plates.findIndex(v=>Math.abs(v)===j+1),j)
     if(k!==j){await m('witness'+j,[(j-k)*.81,0,0]);await tick(.42)}
     if(await E(j=>S.negative.plates[j]<0,j)){await m('witness'+j,[0,.57,0]);await tick(.42)}
   }
 }
 async function heat(){
   await walk(5.34,1.06)
   await m('weave',[1.5,.1,0])
   await check(()=>!S.stitch&&!S.shadeFit&&!archiveReady(),'Loose seam')
   for(let i=1;i<=5;i++){
     const [x,y]=await E(i=>S.pleats[i],i)
     await m('pleat'+i,[(i-3)*.78-x,-y,0])
   }
   for(let i=1;i<=6;i++){
     const [[u,v],[x,y]]=await E(i=>S.pleats.slice(i-1,i+1),i)
     await m('weave',[x-u,y-v+(i===6?0:i%2?.22:-.22),0])
   }
   await tick(.54)
   await check(()=>S.shadeFit&&!S.wick&&!S.cellFit,'Shield closure')
   await m('takeWick',.13);await check(()=>!S.wick,'Short lift')
   await m('takeWick',.43);await tick(8)
   await walk(-5.52,1.62)
   await m('fitWick',.09);await check(()=>S.wick===1,'Short seating')
   await m('fitWick',.46)
   await check(()=>S.wick===2&&!S.cellFit&&!archiveReady(),'Comb bypassed the cell')
   await trace('magnet',[[-1.14,0,0,25]]);await tick(1.6)
   await check(()=>!S.cellFit&&S.cellSpills===1&&!archiveReady(),'Collision with a fin')
   // Keep the bead coupled to the field while taking it around both fins.
   await trace('magnet',[[-.3,1.34,0,32],[-1.5,1.34,0,26],[-1.62,1.10,0,7],
      [-1.62,-.2,0,29],[-2.83,-.2,0,28],[-3.24,1.12,0,34]])
   await tick(1.28)
   await check(()=>S.cellFit&&S.cellSpills===1&&archiveReady()&&!S.evidence&&S.outcome==='fire','Coolant recovery')
   await shot('coolant-recovered')
   log('Chapter I · shield, comb, spilled coolant and recovery')
 }
 await tick(1.9)
 await check(()=>S.era==='future'&&!jump&&!S.boarded&&!inspection&&!S.cycle&&
    !S.records.length&&!S.evidence,'First unrecorded departure')
 if(await E(()=>S.incident.parts.join('')==='020')){
   await heat()
   await survey()
   await crossing('fire')
   await check(()=>S.calibrated.heat&&!S.calibrated.pump,'Heat calibration')
   await m('jacketHose',[0,0,-.477])
   await refit('021')
   await walk(-5.35,.45)
   await check(()=>S.negative.instrument==='heat'&&S.negative.variant===1,'Expected heat trace')
   await m('heat1',[0,.32,0])
   await m('heat2',[0,.32,0])
   await crossing('saved')
   await check(()=>S.records.map(r=>r.parts.join('')).join(',')==='020,021','Heat history')
   log('Chapter I · cooling refit earned Chapter II on the original timeline')
   return
 }
 await check(()=>S.incident.parts.join('')==='111','Expected signal failure')
 await signal()
 await survey()
 await crossing('collision')
 await check(()=>S.calibrated.signal&&!S.calibrated.pump,'Signal calibration')
 await trace('springPin',[[0,.142,0,3],[0,.142,-.23,8],[0,0,-.23,3]])
 await check(()=>S.springSeat===2,'Spring refit')
 await refit('121')
 await drain()
 await compare()
 await crossing('collapse')
 await check(()=>S.calibrated.signal&&S.calibrated.pump,'Lost calibrations')
 await m('slugL',[0,0,-.18])
 await m('bedPress',[0,-.545,-.01]);await tick(.9)
 await check(()=>S.slugL===0&&S.slugR===1&&!S.fabricated&&S.massRadius===-1,'Unbalanced press')
 await m('slugR',[0,0,.18])
 await refit('021')
 await walk(-5.35,.45)
 await check(()=>S.negative.instrument==='shock','Expected bridge load')
 const load=await E(()=>S.negative.load)
 for(const [i,n] of load.entries())if(n)await m('shock'+i,[0,n*.16,0])
 await crossing('saved')
 await check(()=>S.records.map(r=>r.parts.join('')).join(',')==='111,121,021','Crossing history')
 log('Chapter I · corrected refit earned Chapter II on the original timeline')
}
