'use strict'
// Spoilers. Continue only in the running, freshly crossed launcher.
// Time and rendering use the same stepping convention as rift/connected.cjs.
const assert=require('node:assert/strict')

module.exports=async function later({p,c,w,h,log=console.log}){
 await p.frameLocator('iframe').locator('#shScene').waitFor({state:'attached'})
 const surface=p.frames().find(f=>f.parentFrame()===p.mainFrame())
 await surface.waitForFunction(()=>typeof frame==='function',{},{polling:100})
 const E=(...a)=>surface.evaluate(...a)
 const tick=async(count=1)=>E(n=>{while(n--)frame(last+100)},count)
 await E(()=>{window.draw=renderer.render.bind(renderer);renderer.render=()=>scene.updateMatrixWorld()})
 await tick()
 let touches=0,focuses=0
 async function shot(name){
  if(!process.env.PICS||process.env.KEYSHOTS&&!['start','platform','complete','mounted','bridge-bearings','harbour-stroke','ring-drive','observation-rails','loaded','return','clock'].includes(name))return
  await E(()=>{
   draw(scene,cam)
   if(renderer.getContext().isContextLost())throw Error('WebGL context lost')
  })
  await p.screenshot({path:process.env.PICS+'/fresh-'+name+'.jpg',quality:93})
 }
 async function tap(x,y){
  await touch('touchStart',x,y);await touch('touchEnd')
 }
 async function button(target){
  await target.waitFor({state:'visible',timeout:3000})
  const r=await target.boundingBox()
  await tap(r.x+r.width/2,r.y+r.height/2)
 }
 async function touch(type,x,y){
  const touchPoints=type==='touchEnd'?[]:[{x,y,id:1}]
  if(touchPoints.length)assert(x>1&&x<w-1&&y>1&&y<h-1,'off screen '+x+' '+y)
  if(type==='touchStart')touches++
  await c.send('Input.dispatchTouchEvent',{type,touchPoints})
 }
 async function drag(x,y,u,v,n=4){
  await touch('touchStart',x,y)
  for(let j=1;j<=n;j++)await touch('touchMove',x+(u-x)*j/n,y+(v-y)*j/n)
  await touch('touchEnd');await tick()
 }
 async function walk(x,z){
  for(let j=0;j<4;j++){
   const [a,b]=await E(([x,z])=>[(x-s.x)*cos(s.yaw)-(z-s.z)*sin(s.yaw),(x-s.x)*sin(s.yaw)+(z-s.z)*cos(s.yaw)],[x,z])
   const l=Math.hypot(a,b)
   if(l<.148)return
   const rect=await surface.locator('#shPad').boundingBox()
   const n=Math.ceil(l/.326)
   await touch('touchStart',rect.x+rect.width*(.5+.33*a/(.326*n)),rect.y+rect.height*(.5+.33*b/(.326*n)))
   await tick(n);await touch('touchEnd');await tick()
  }
  throw Error("walk "+[x,z]+" got "+await E(()=>[s.x,s.z]))
 }
 async function enter(name,point=[0,1.4,0]){
  const id=await E(n=>n==="post"?8:stations.indexOf(ch2Stations[n]||ch3Stations[n]),name)
  const [a,b]=await E(([id,point])=>{
   const t=stations[id].point(...point).sub(cam.position)
   return [Math.atan2(Math.sin(Math.atan2(-t.x,-t.z)-s.yaw),Math.cos(Math.atan2(-t.x,-t.z)-s.yaw)),Math.atan2(t.y,Math.hypot(t.x,t.z))-s.pitch]
  },[id,point])
  if(Math.hypot(w*a/7.2,h*b/4.56)>5)for(let j=0;j<2;j++)await drag(w*.5,h*.5,w*(.5-a/7.2),h*(.5-b/4.56))
  const [x,y]=await E(([id,point])=>screenPoint(stations[id].point(...point)),[id,point])
  await tap(x,y);await tick(11);await shot(name)
  assert.equal(await E(()=>stations.indexOf(inspect)),id,'focus '+id)
  focuses++
 }
 async function back(){await tap(35,33);await p.waitForTimeout(150);await tick();assert(await E(()=>!inspect&&!paused))}
 const state=()=>E(()=>s)
 async function hit(i,d){
  const [x,y,found]=await E(i=>{
    const part=inspect.parts[i], [x,y]=screenPoint(anchor(part))
    for(let r=0;r<40;r+=6)for(let a=0;a<6.28;a+=.6){
     const u=x+r*cos(a),v=y+r*sin(a)
     if(u>5&&u<W-8&&v>4&&v<H-4&&document.elementFromPoint(u,v)===canvas&&pick(u,v)===part)return [u,v,true]
    }
    return [x,y,false]
  },i)
  assert(found,'control '+i+' inaccessible at '+[x,y])
  if(d==null){await tap(x,y);await tick();return}
  await touch('touchStart',x,y);await touch('touchMove',x+6,y)
  if(await E(()=>inspect===ch3Stations.bench))await tick(3)
  await touch('touchMove',x+6+d*w*.34,y);await touch('touchEnd');await tick(3)
 }
 async function tune(group,start,values){
  for(let pass=0;pass<8;pass++){
   let moved=false
   for(const [i,k] of Object.keys(values).entries()){
    const delta=values[k]-(await state())[group][k]
    if(Math.abs(delta)<.007)continue
    await hit(start+i,Math.sign(delta)*Math.min(Math.abs(delta),k.startsWith('bend')?.12:.27));moved=true
   }
   if(!moved)break
  }
  await tick(112)
 }
 async function take(group,key,i){
  assert.equal((await state())[group][key],1,key+' release')
  await hit(i);assert.equal((await state())[group][key],2,key+' take')
 }
 async function select(group,key,label){
  if((await state())[group].sel!==key)await button(surface.getByRole('button',{name:label,exact:true}))
  await tick();assert.equal((await state())[group].sel,key)
 }
 async function road(...points){for(const pt of points)await walk(...pt)}
 const A='ch2',B='ch3',mistakes=process.env.REFIT==='020'||process.env.MISTAKES

 assert(await E(()=>!restored&&opening<1&&s.z===14&&s.ron.part===0&&!s.ch2.done&&!s.ch3.done))
 assert(await p.evaluate(()=>playing().state.witnessed&&chapterII.ready(playing())&&chapterII.keyFor(playing())===foldHost.key))
 const load=await E(()=>bridgeLoad)
 const records=await p.evaluate(()=>playing().state.records),record=records.at(-1)
 assert.equal(load.active,true)
 for(const key of ['shock','heat','drift'])assert.equal(load[key],record[key],key+' carried into II')
 for(const key of ['wet','hot','late'])assert.equal(load[key],records.some(r=>r.witnessed&&r[key]),key+' carried into II')
 log('Chapter II · bridge load '+JSON.stringify(load))
 function settings(b){
  const q=v=>Math.max(0,Math.min(1,v))
  const I=q(2*(b.shock-.6)+.18*b.wet),H=q(3.5*(b.heat-.78)+.2*b.hot),D=q(12*(b.drift-.92)+.22*b.late)
  return {vane:{eprA:.48+.32*I,eprB:.51-.29*I,eprGate:.37+.22*I+.15*D},
   tine:{fold:.72-.34*H,res:.28+.4*H},ring:{dil:.42+.34*D,obs:.54-.29*D}}
 }
 // Independent readings of the first fresh engine [0,1,0]. Only touch
 // controls on the present timeline. Never replace its witnessed record.
 const baseline=settings({shock:.6284695533822086,heat:.9764977228924907,drift:.968023967078171,wet:false,hot:false,late:false})
 const current=settings(load)
 async function verifyStation(key,start){
  const other=baseline[key],target=current[key]
  if(Object.keys(other).some(k=>Math.abs(other[k]-target[k])>.06)){
   await tune(A,start,other)
   const rejected=(await state()).ch2
   for(const k of Object.keys(other))assert(Math.abs(rejected[k]-other[k])<.015,'reference setting reached '+k)
   assert.equal(rejected[key],0,'foreign load released '+key)
   assert(await E(()=>!window.ronLock.on))
   log('Chapter II · first engine rejected at '+key)
  }
  await tune(A,start,target)
 }
 await tap(w/2,h/2);await tick(2);assert(await E(()=>opening<1))
 await tick(66)
 assert(await E(()=>opening===1&&s.ron.part===0))
 log('Chapter II · crossing and arrival')
 await tick(2);await shot('start')
 await walk(0,16);await enter('post',[0,1,-2])
 await tune('ron',0,{ap:.63,vn:.38,br:.55})
 await take('ron','part',3);await tick(19);await back()
 await walk(0,30)
 for(const side of process.env.REVERSE?[1,-1]:[-1,1]){
  if((await state()).z<32)await walk(side*5,30)
  await walk(side*5,37)
  if(side<0){
   await enter('epr');await verifyStation('vane',0);await shot('loaded');await take(A,'vane',3)
  }else{
   await enter('tesla');await verifyStation('tine',0);await take(A,'tine',2)
  }
  await back()
 }
 await walk(0,39);await enter('dil')
 await select(A,'vane','Paired vane')
 if(mistakes){
  const rim=()=>E(()=>inspect.parts[1].o.children[1].position.z)
  const rest=await rim()
  await hit(1)
  assert(await rim()>rest+.06)
  assert(await E(()=>s.ch2.vane===2&&s.ch2.tine===2&&s.ch2.sel==='vane'))
  await tick(6);assert.equal(await rim(),rest)
  log('Chapter II · wrong fit recoils and preserves inventory')
 }
 await hit(0);await select(A,'tine','Tuning tine');await hit(1)
 await verifyStation('ring',2);await take(A,'ring',4);await back()
 await road([-5,37],[-5,30],[0,30]);await enter('lockSt')
 await hit(0);await button(surface.locator('#ronTray button').first());await tick();await hit(1);await tick(105)
 await take(A,'ash',4)
 assert(await surface.locator('#ch3Intro').isVisible())
 assert(await E(()=>s.ch2.done&&s.ch2.ash===2&&!s.ch3.entered))
 log('Chapter II complete · Chapter III offered')
 const split=touches
 await button(surface.locator('#ch3Begin'))
 await tick(8);await tap(w*.5,h*.5);await tick(3)
 assert((await state()).ch3.glide>=1 && await surface.locator('#ch3Skip').isVisible())
 await tick(40);assert((await state()).ch3.introSeen&&!(await state()).ch3.gate)
 assert.equal(await E(()=>window.ronLock.on),false)
 log('Chapter III · arrival')
 const [history3,drive3]=await E(()=>[causewayLoad,window.causewayDrive])
 assert.deepEqual(load,history3)
 const load3=(value,low,span,scar)=>history3.active?.68*Math.min(1,Math.max(0,(value-low)/span))+(scar?.32:0):0
 const surge3=load3(history3.shock,.62,.30,history3.wet)
 const heat3=load3(history3.heat,.79,.19,history3.hot)
 const lag3=load3(history3.drift,.92,.07,history3.late)
 assert.deepEqual(drive3,{
  coast:.18+.23*surge3,bench:.16+.20*heat3,arch:.18+.21*lag3,
  ring:[0,1,2].map(i=>(.68+i*.29)*(1+(i===1?.28:-.23)*heat3)*(history3.active&&history3.hot&&i===1?-1:1))
 })
 log('Chapter III · crossing loads '+JSON.stringify({history3,drive3}))
 await walk(-5.2,46.35);await enter('gateSt',[3.3,1.1,.25])
 assert.equal(await E(()=>!!inspect.p.getObjectByName('Viaduct bearings')),history3.active)
 if(mistakes){
  await button(surface.getByRole('button',{name:'Ash key',exact:true}));await tick()
  assert(!(await state()).ch2.sel)
  const gauge=()=>E(()=>inspect.parts[0].o.children.map(o=>o.position.z))
  const shut=await gauge()
  await hit(0);assert(!(await state()).ch3.gate)
  assert.notDeepEqual(await gauge(),shut)
  await tick(10);assert.deepEqual(await gauge(),shut)
  await select(A,'ash','Ash key')
  log('Chapter III · empty gate reacts and remains locked')
 }
 await hit(0);assert((await state()).ch3.gate);await tick(11)
 await shot('bridge-bearings');await tick(19);await back()
 await road([-3.9,46.6],[-1.25,46.6],[-1.25,48],[0,53],[0,56])
 await walk(-6,56);await enter('coast')
 await hit(0)
 const seq=[]
 for(let i=0;i<58;i++){
  const lit=await E(()=>inspect.parts.slice(0,3).findIndex(c=>c.o.children.some(o=>[0xffd9a0,0x9fe8ff,0xa8ffc8].includes(o.material?.color?.getHex()))))
  if(lit>=0&&seq.at(-1)!==lit)seq.push(lit)
  await tick()
 }
 assert.equal(seq.length,8);await tick(10)
 if(mistakes){
  await hit(seq[0]);await hit(seq[1]);assert.equal((await state()).ch3.sigStep,2)
  await hit((seq[2]+1)%3);assert.equal((await state()).ch3.sigStep,0)
  await tick(68)
  log('Chapter III · signal fault clears partial progress')
 }
 for(const v of seq)await hit(v)
 assert.equal((await state()).ch3.sig,2)
 // Measure the real transmitted stroke, including a flooded bypass.
 const start3=(await state()).ch3
 await hit(3,.12)
 const moved3=(await state()).ch3,stroke=moved3.phase-start3.phase
 assert(stroke>.08)
 assert(Math.abs(moved3.amp-start3.amp+stroke*(.34+.15*surge3))<1e-5)
 assert(Math.abs(moved3.clear-start3.clear+stroke*(history3.active&&history3.wet?.31:0))<1e-5)
 await shot('harbour-stroke')
 const coastTune=async()=>{const t=(await state()).ch3;await tune(B,3,{phase:.63,amp:.38+(t.obs-.4)*drive3.coast+t.sigRef,clear:.57})}
 // Stay just outside the release band for longer than the dwell time.
 // The last division must agree with the catch, even after a long wait.
 const gauge=()=>E(()=>{
  const cells=inspect.p.children.filter(o=>o.position.y===1.18&&o.position.z===.42&&o.scale.x===.15)
  return [cells.length,cells.filter(o=>o.material===cells[0].material).length,s.ch3.tide]
 })
 const near=(await state()).ch3
 await tune(B,3,{phase:.63,amp:.38+(near.obs-.4)*drive3.coast+near.sigRef,clear:.61})
 assert.deepEqual(await gauge(),[9,8,0])
 await shot('test-gauge')
 await coastTune()
 assert.deepEqual(await gauge(),[9,9,1])
 await select(A,'ash','Ash key');await take(B,'tide',6)
 assert.equal((await state()).ch2.sel,'');await back()
 await walk(6,56);await enter('bench');await shot('ring-drive')
 for(let i=0;i<3;i++){
 const angle=await E(i=>inspect.parts[i].o.children[0].rotation.z,i)
 const speed=drive3.ring[i]
 await tick(Math.round((speed<0?angle:2*Math.PI-angle)/Math.abs(speed)*10))
 await hit(i);assert.equal((await state()).ch3.rings,i+1)
 }
 const benchTune=async()=>{const t=(await state()).ch3;await tune(B,3,{bendA:.58+t.ringRef0,bendB:.36+(t.phase-.63)*drive3.bench+t.ringRef1,bendC:.66+t.ringRef2})}
 await benchTune();await take(B,'cast',6);await back()
 await road([0,56],[0,61])
 await enter('weightSt');await tune(B,0,{bal:.62})
 for(let i=0;i<3;i++){
  await tick(await E(()=>Math.round((Math.PI-(clock*1.9%Math.PI))/.19)))
  await hit(1)
 }
 await tick(105);await take(B,'weight',2);await back()
 if(mistakes){
  await enter('spareSt');await hit(0);await tick(10);await hit(1)
  assert.equal((await state()).ch3.spare,2);await back()
 }
 await walk(0,63.7);await enter('archSt')
 if(mistakes){
  await hit(0);await hit(1)
  assert(await E(()=>s.ch3.spareFit===3&&s.ch3.spare===2&&!inspect.parts[5].enabled()&&!!$('shNote').textContent))
 }
 await select(B,'tide','Tide tooth');await hit(0);await select(B,'cast','Cast interlock');await hit(1)
 assert(await E(()=>['tide','cast'].every(k=>inspect.p.getObjectByName('mounted-'+k)?.visible)))
 if(mistakes){
  assert(await E(()=>!$('shNote').textContent&&inspect.parts[5].enabled()))
  log('Chapter III · correction clears rejection and engages the drive')
 }
 await shot('mounted')
 await hit(2);await tick(23);await shot('observation-rails');await tick(23)
 const pos=await E(()=>Math.round(inspect.p.getObjectByName('observation sphere').position.x/1.7)+1)
 await tick(6);await hit(2+pos);assert.equal((await state()).ch3.track,2)
 const archTune=async()=>{const t=(await state()).ch3;await tune(B,5,{rate:.56+(t.bendB-.36)*drive3.arch,obs:.4+t.trackRef})}
 await archTune();await take(B,'arch',7);await back()
 const read3=()=>E(()=>Object.fromEntries(Object.entries(ch3Coh).map(([k,f])=>[k,f()])))
 const released3=await read3()
 await road([0,56],[-6,56]);await enter('coast');await coastTune();await back()
 await walk(6,56);await enter('bench');await benchTune();await back()
 if((await read3()).arch<=.9){
  await road([0,56],[0,63.7]);await enter('archSt');await archTune();await back()
 }
 const settled3=await read3()
 log('Chapter III · remote gauges '+JSON.stringify({released3,settled3}))
 assert(Object.values(settled3).every(v=>v>.9))
 await road([0,56],[0,64.2],[6.6,65],[6.6,71.9],[0,72.2]);await enter('platSt')
 await select(B,'arch','Archive spindle');await hit(0);await select(A,'ash','Ash key');await hit(1)
 await select(B,'weight','Counterweight')
 await hit(4);assert((await state()).ch3.shield)
 assert(await E(()=>['arch','ash','weight'].every(k=>inspect.p.getObjectByName('mounted-'+k)?.visible)&&!inspect.p.getObjectByName('mounted-spare').visible))
 for(const k of (await state()).ch3.relOrder)await hit(5+'cba'.indexOf(k))
 await tick(52)
 assert(await E(()=>inspect.parts.slice(5,8).every(part=>!part.enabled())))
 const midway=(await state()).ch3
 assert(!midway.done&&midway.chain===3&&Object.values(midway.releases).some(t=>t>1&&t<3))
 await tick(58);await shot('platform')
 if(mistakes){
  await hit(10)
  assert(await E(()=>!s.ch3.now&&s.ch3.carry===1&&!window.stationView))
 }
 await take(B,'carry',8);await hit(9)
 assert(await E(()=>!inspect.parts[9].enabled()&&!inspect.parts[9].o.visible))
 assert(await E(()=>!thirdComplete()&&$('shComplete').hidden))
 await shot('clock')
 await hit(10)
 assert(await E(()=>!!window.ronLock.skip&&!s.ch3.now&&s.ch3.carry===3))
 await tap(w/2,h/2);await tick(22)
 assert(await E(()=>!!window.ronLock.skip&&!thirdComplete()))
 await shot('return')
 await tick(39)
 await require('./portrait.cjs')(E,true)
 await tick(28)
 await require('./portrait.cjs')(E)
 const end=(await state()).ch3
 assert(end.done&&end.carry===3&&end.now&&end.envelope)
 assert(await E(()=>!volatile&&!restored&&$('shComplete').getClientRects().length>0&&$('shComplete').textContent==='03:18　·　End of demo'))
 assert(await p.evaluate(()=>{
  const slot=playing(),saved=chapterII.checkpoint(slot)
  return slot.state.witnessed&&chapterII.keyFor(slot)===foldHost.key&&saved?.ch2?.done&&
    saved.ch3.done&&saved.ch3.now&&saved.ch3.carry===3&&saved.ch3.envelope&&chapterII.label(slot).startsWith('Chapter III')
 }))
 assert(await E(()=>{
  const g=window.ch3Stations.platSt.p,head=g.getObjectByName('Eye line'),boat=g.getObjectByName('Folded ticket')
  return !!head&&!!boat&&[head,boat].every(o=>{
   const [x,y,z]=screenPoint(o.getWorldPosition(V()))
   return x>60&&x<W-60&&y>60&&y<H-26&&z<1
  })
 }))
 await shot('complete')
 const stats={chapter2:split,chapter3:touches-split,focuses}
 log('Chapter III complete · return and same timeline verified')
 await surface.locator('#shExit').tap()
 await surface.locator('#titleBack').tap()
 await p.locator('#story').tap()
 const here=p.locator('.map .node[aria-current="step"]')
 await here.waitFor({state:'visible',timeout:6000})
 assert.match(await here.innerText(),/end of demo/i)
 assert(await p.evaluate(()=>laterProgress(playing()).demo&&chapterII.checkpoint(playing()).ch3.now))
 log('Story Map · saved at the demo boundary')
 return stats
}
