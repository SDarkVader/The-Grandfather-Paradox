'use strict'
// Spoilers. Called only from the live workshop after the shell has been assembled.
// Every change to game state is caused by a gesture or by the game's own clock.
module.exports=async ({m,tick,E,back,walk,check,log})=>{
  const [radius,seat,path]=process.env.REFIT?Array.from(process.env.REFIT,Number):[[0,1,0],[0,2,1],[2,0,2]][Number(process.env.ROUTE_INDEX||0)]
  const reach=.648-.18*radius
  await tick(3.25)
  await check(()=>assemblyOpen()&&driven()&&!S.cycle&&!S.records.length,'Expected a new, powered workshop')
  await back()
  await walk(-4.91,1.64)
  // Plane strokes in the west cabinet are in world space (local X points down -Z).
  await m('slugL',[0,-.313,-reach])
  await m('slugR',[0,-.313,reach])
  require('node:assert/strict')(await E(r=>S.slugL===r&&S.slugR===r,radius),'Mass installation')
  // On a new mechanism the pin begins lifted above the teeth.
  await m('springPin',[0,-.119,-.179-.23*seat])
  await m('jacketHose',[0,.038,1.30-.477*path])
  require('node:assert/strict')(await E(([s,p])=>S.springSeat===s&&S.coolingPath===p,[seat,path]),'Pin and union')
  await m('bedPress',[0,-.545,-.01])
  await tick(1.6)
  await check(()=>S.fabricated&&inspection?.station===coreIndex,'Press focus handover')
  await m('spindle',0)
  await m('cheekL',.72)
  await m('cheekR',.72)
  await m('sealA',.38)
  await m('sealB',.38)
  await m('sleeve',.02)
  await m('governor',.97)
  await tick(2.1)
  await check(()=>S.coreSpin>=tau&&!S.coreFit&&!S.boarded,'Engine proof before transfer')
  await m('ram',.55)
  await tick(3.4)
  await check(()=>S.coreFit&&!podCycle.loading&&!releaseView&&!inspection&&!S.boarded&&cam.getWorldDirection(V()).dot(V(0,1.45,1).sub(eye).normalize())>.98,'Transfer should end facing pod on foot')
  log('Chapter I · engine installation and transfer')
  await back()
  await walk(-4.91,3.78)
  await walk(0,3.78)
  await m('enter')
  await tick(.55)
  await check(()=>S.boarded,'Boarding')
  await m('beltL',.18)
  await m('beltR',.18)
  await m('draw',.36)
  await check(()=>S.glassDraw>.337,'Cockpit closure')
  // Damp the throttle about its working pressure using only the exhaust.
  // Sample before every stroke, accounting for time spent between presses.
  for(let i=0;i<18;i++){
    const pressure=await E(()=>jump||S.era!=='now'?null:S.throttle)
    if(pressure==null)break
    if(pressure<.97)await m('clutch',(1.046-pressure)/.38)
    else await tick(.16)
    await check(()=>!S.burst,'Pressure seal')
  }
  await tick(2.3)
  await check(()=>!jump&&S.era==='future'&&!S.boarded&&S.incident?.outcome===predictBuild(S.massRadius,S.springSeat,S.coolingPath).outcome&&!S.evidence&&!S.witnessed,'First departure to unexamined 2140')
  log('Chapter I · first departure and arrival')
}
