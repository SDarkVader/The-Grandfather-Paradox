'use strict'
// Spoilers. Continuation of the same touch session, first successful passage.
// Aim using the three receiver circles in the glass; the incident itself
// and all of the subsequent records must have come from play.
module.exports=async ({m,tick,E,walk,check,log})=>{
 await tick(1.9)
 await check(()=>S.era==='future'&&!jump&&!S.boarded&&!inspection&&S.cycle===0&&
    S.records.length===0&&!S.evidence&&S.incident?.outcome==='saved'&&
    S.negative?.instrument==='survey'&&S.negative.stage===0,
    'First passage was not an unrecorded successful build')
 await walk(-5.35,.45)
 for(const [i,id] of ['glassWest','glassEast'].entries()){
   const [x,y]=await E(i=>S.negative.arms[i],i)
   await m(id,[(i?1.59:-1.59)-x,-y,0])
 }
 await tick(.66)
 await check(()=>S.negative.stage===1&&!S.evidence,'Registration')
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
 const [sx,sy]=await E(()=>S.negative.sample)
 await m('echoProbe',[-sx,-1.055-sy,0])
 await check(()=>S.negative.stage===3&&S.evidence&&S.records.length===1&&
     !S.witnessed&&releaseView?.name==='signal','Record and return sequence')
 await tick(8.2)
 await check(()=>!inspection&&!releaseView&&restored()&&!jump,'Return camera handoff')
 log('Chapter I investigation and return camera passed')
 await walk(-2.1,.8)
 await m('returnOrb')
 await tick(2.15)
 await check(()=>S.era==='home'&&!jump&&!S.witnessed&&
    !parent.document.getElementById('nextChapter'),'Unwitnessed crossing')
 await m('timeBrake',.51)
 await tick(9.6)
 await check(()=>S.era==='home'&&S.witnessed&&S.records.length===1&&
    S.records[0].witnessed&&S.records[0].outcome==='saved'&&
    !!parent.document.getElementById('nextChapter'),'No earned chapter transition')
 log('Chapter I crossing and Chapter II entry button passed')
}
