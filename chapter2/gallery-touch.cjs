'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const {library,plan,builds,parentKey}=require('./ledger-fixture.cjs')
const G=require('./gallery.js'),A=require('./archive.js'),R=require('./resonator.js')
const original=JSON.stringify(library(builds.find(s=>plan(s)?.routeId==='SH')))
const sizes=[[667,320],[844,390],[915,370],[932,430],[1280,575],[1024,768]]
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  const ctx=await b.newContext({offline:true,hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
  const touches=[]
  let p,cdp,errors=[],story=false
  const probe=()=>p.evaluate(()=>hallProbe())
  const read=async()=>p.evaluate(story=>{
   const raw=[...db.entries()].find(([k])=>k.startsWith(story?'grandfather.meridian.II.':'meridian.II.upper.'))
   const value=raw&&JSON.parse(raw[1])
   return story?value.slots[0].checkpoint:value
  },story)
  const bytes=()=>p.evaluate(()=>[...db.entries()])
  const tap=async id=>p.locator('#'+id).tap()
  const label=async v=>p.getByText(v,{exact:true}).tap()
  const wait=async fn=>p.waitForFunction(fn,null,{timeout:11000})
  const shot=name=>process.env.PROOF?p.screenshot({path:'chapter2/proof/'+name+'.jpg',quality:84}):null
  async function start(items=[]){
   if(p)await p.close()
   p=await ctx.newPage();p.setDefaultTimeout(10000)
   p.on('pageerror',e=>{errors.push(e.message);if(errors.length<=2)console.log('Page error:',e.message.slice(0,95))})
   cdp=await ctx.newCDPSession(p)
   await p.exposeFunction('recordTouch',v=>touches.push(v))
   await p.evaluate(items=>{
    window.db=new Map(items);window.galleryProbe=true
    Object.defineProperty(window,'localStorage',{value:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}})
    window.listen=d=>d.addEventListener('pointerdown',e=>recordTouch(e.isTrusted&&e.pointerType==='touch'),true)

   },items)
   await p.setContent(fs.readFileSync('dist/'+(story?'Meridian-II-Gallery':'Upper-Gallery')+'.html','utf8'))
   await p.evaluate(()=>listen(document))
   if(story){
    await tap('saves');await label('Crossing');await label('Chapter II · The Sounding House');await label('Open journeys')
    if(items.length===1){
     await label('Begin Chapter II');await p.locator('#contents input').fill('Dusk');await label('Keep')
    }else await label('Dusk')
    await p.getByText(/^(Enter the gallery|Resume presentation|Resume return|The Empty House)$/).first().tap()
   }
   await wait(()=>window.hallProbe&&(hallProbe().clock>0||hallProbe().active))
  }
  const send=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))})
  const press=(...p)=>send('touchStart',...p),move=(...p)=>send('touchMove',...p),end=()=>send('touchEnd')
  const ready=()=>wait(()=>!hallProbe().arc&&!hallProbe().active)
  async function walk(axis,target){
   const {pose,pad:[x,y]}=await probe(),dir=Math.sign(target-pose[axis])
   if(Math.abs(pose[axis]-target)<.19)return
   await press([x,y]);await move([x+(axis==='x'?dir*44:0),y+(axis==='z'?dir*44:0)])
   await p.waitForFunction(([a,t,d])=>d*(hallProbe().pose[a]-t)>-.08,[axis,target,dir],{timeout:12000})
   await end()
   assert(Math.abs((await probe()).pose[axis]-target)<.54)
  }
  let returned
  const panel=()=>p.frameLocator('#shHall iframe')
  const inner=()=>p.frames().find(f=>f.parentFrame()===p.mainFrame())
  async function select(id){
   const h=await probe(),g=h.bays.find(v=>v.id===id)
   assert(g.visible&&g.eligible,'Bay not reachable')
   returned=h.pose
   await press([g.x,g.y]);await move([g.x+6,g.y+2]);await end()
   await panel().locator('#back').waitFor()
   assert.equal((await probe()).active,id)
   await inner().evaluate(()=>parent.listen(document))
   if(!h.floor&&id!=='pod')await inner().waitForFunction(d=>d?!!window.projectRig:!!window.projection,id==='drum')
   await p.waitForTimeout(100)
  }
  async function back(){
   await panel().locator('#back').tap()
   await ready();assert.deepEqual((await probe()).pose,returned)
  }
  const face=()=>inner().evaluate(()=>projection())
  async function stroke(id,dx,dy,arc){
   const {grips,k,centre}=await face(),g=grips.find(a=>a.id===id)
   assert(g)
   const [x,y]=g.xy
   await press(g.xy)
   const count=arc?10:3
   for(let j=1;j<=count;j++){
    const f=j/count
    if(arc){
     const [u,v]=g.pivot,s=Math.sin(f*arc),co=Math.cos(f*arc)
     await move([u+co*(x-u)-s*(y-v),v+s*(x-u)+co*(y-v)])
    }else await move([x+f*k*dx,y+f*k*dy])
   }
   await end()
   assert.deepEqual((await face()).centre,centre)
  }
  await start()
  await tap('shMute');await tap('shGuide')
  assert(await p.locator('#shArrow').isVisible())
  await tap('shGuide')
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.waitForFunction(w=>hallProbe().width===w,width)
   const v=await probe()
   for(const id of ['rack','drum']){
    const g=v.bays.find(a=>a.id===id)
    assert(g.visible&&!g.eligible)
    await p.touchscreen.tap(g.x,g.y)
    assert(!(await probe()).arc)
   }
   assert.deepEqual((await probe()).pose,G.start())
   for(const id of ['#shMute','#shBook','#shGuide','#shPad']){
    const r=await p.locator(id).boundingBox()
    assert(r.width>=44&&r.height>=44&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1)
   }
  }
  await p.setViewportSize({width:320,height:667})
  await wait(()=>hallProbe().width===667)
  const [px,py]=(await probe()).pad,pad=[320-py,px]
  await press(pad);await press(pad,[140,210]);await move([pad[0]+42,pad[1]],[180,250]);await p.waitForTimeout(150);await end()
  assert.deepEqual((await probe()).pose,G.start())
  assert.equal(await p.evaluate(()=>visualViewport.scale),1)
  // Portrait: drag in the rotated orientation and restore yaw from the
  // original saved bytes. No direct camera writes or test-only movement.
  await press([160,333]);await move([160,254]);await end()
  const turned=(await probe()).pose
  assert(turned.yaw>.24)
  await start(await bytes())
  assert.deepEqual((await probe()).pose,turned)
  await p.setViewportSize({width:844,height:390})
  await wait(()=>hallProbe().width===844)
  console.log('Six landscape sizes, portrait layout, gesture suppression and remote rejection passed')
  await start()
  if(process.env.STORY){story=true;await start([[parentKey,original]])}
  await shot('upper-hall');await tap('shMute')
  const reverse=!!process.env.REVERSE
  async function lift(){
   await walk('x',0)
   const h=await probe(),g=h.bays.find(v=>v.id==='lift')
   assert(g.eligible)
   await p.touchscreen.tap(g.x,g.y);await ready()
   assert.equal((await probe()).floor,1-h.floor)
   assert.deepEqual((await probe()).pose,h.pose)
  }
  const pos=(x,y)=>[422+(x-500)*.65,195+(y-300)*.65]
  async function drag(x,y,u,v){
   await press(pos(x,y))
   for(let j=1;j<=6;j++)await move(pos(x+(u-x)*j/6,y+(v-y)*j/6))
   await end()
  }
  async function foil(){
   await walk('x',-3);await select('drum')
   for(const [i,v] of [1.8,2.9,1,2.1].entries()){
    const x=362+(i%2?115:-115),y=i<2?-244:244
    await drag(x,300+y,x,300+y-Math.sign(y)*v*28)
   }
   await p.waitForTimeout(3000)
   await drag(439,300,755,300)
   assert((await read()).lower.hatch.pending)
   await start(await bytes())
   await panel().locator('#skip').tap()
   await p.touchscreen.tap(...pos(362,300))
   assert((await read()).lower.hatch.media);await back()
  }
  const fit=i=>drag(140+i*720,117,140+i*720,293)
  const turn=()=>p.touchscreen.tap(...pos(860,514))
  async function partial(i){
   await walk('x',3);await select('rack');await fit(i)
   await turn();await p.waitForTimeout(3600)
   const e=(await read()).lower.ear
   assert(e.ids[i]&&!e.relief&&e.ink.length===32&&e.ink.every(a=>a[1-i]===null))
   await back()
  }
  await walk('z',3.55)
  if(reverse){await lift();await foil();await partial(1);await lift();await tap('shMute')}
  await walk('x',-2.74)
  const {x,y}=(await probe()).bays[1]
  await press([x,y]);await send('touchCancel')
  assert(!(await probe()).arc)
  await select('drum')
  const rig=await inner().evaluate(()=>projectRig())
  await shot('resonator')
  const [u,v]=rig.hub,r=Math.hypot(rig.shoe[0]-u,rig.shoe[1]-v)
  const angle=Array.from({length:180},(_,i)=>i*.01-.9).filter(R.matches)
  const q=angle[Math.floor(angle.length/2)]
  await press(rig.shoe);await move([u+r*Math.cos(q),v-r*Math.sin(q)]);await end()
  await p.touchscreen.tap(...rig.ram)
  assert((await read()).mechanisms['SH-01'].pendingReveal)
  await p.touchscreen.tap(330,180)
  const pending=await bytes()
  await panel().locator('#skip').tap()
  await back()
  const skipped=await read()
  await start(pending)
  await panel().locator('#back').waitFor()
  await back()
  assert.deepEqual(await read(),skipped)
  assert.equal(await p.locator('#shMute').textContent(),story?'◖×':'◖))')
  await tap('shMute')
  assert((await read()).mechanisms['SH-01'].complete)
  console.log('Local selection, cancelled tap, '+rig.mode+' drum, actual shoe/impulse, pending replay, Skip parity and pose return passed')
  async function liner(){
   await walk('x',-6.85)
  await select('liner')
  await stroke('cover',0,0,Math.PI*1.01);await stroke('pull',0,.87);await back()
  }
  async function keeper(){
  await walk('x',6.9);await select('keeper')
  await stroke('cover',0,1.48);await stroke('pull',0,0,Math.PI*.52);await back()
  }
  await (reverse?keeper:liner)()
  await tap('shBook')
  assert((await p.locator('#shPages').innerText()).includes('in hand'))
  await tap('shClose')
  const parked=await read()
  await start(await bytes())
  assert.deepEqual((await probe()).pose,parked.hall)
  await tap('shMute')
  await (reverse?liner:keeper)()
  const parts=(await read()).mechanisms['SH-02'].parts
  assert(Object.values(parts).every(a=>a.owner==='carried'))
  console.log('Independent wall fittings, ownership, journal and offline document restart passed')
  await walk('x',3.18);await select('rack')
  await panel().locator('#switch').tap()
  await inner().waitForFunction(()=>projection().settled&&projection().face==='bed')
  await stroke('keeper',0,1.38);await stroke('liner',0,-1.38)
  await panel().locator('#switch').tap()
  await inner().waitForFunction(()=>projection().settled&&projection().face==='rack')
  for(const {id,axis:[a,b]} of require('./archive-graph.cjs').plan((await read()).mechanisms['SH-02'])){
   await stroke(id,a*1.3,b*1.3)
  }
  assert((await read()).mechanisms['SH-02'].pendingReveal)
  await panel().locator('#skip').tap();await back()
  await lift()
  if(!reverse){await partial(0);await foil()}
  await walk('x',3);await select('rack')
  await shot('listening');await fit(reverse?0:1)
  await drag(320,245,320,133);await drag(680,184,680,292)
  await turn();await p.waitForTimeout(770)
  const mid=(await read()).lower.ear
  assert(mid.paper>0&&mid.paper<32)
  await start(await bytes());await select('rack')
  assert.deepEqual((await read()).lower.ear,mid)
  await turn();await p.waitForTimeout(3400)
  await shot('imprint');const done=(await read()).lower.ear
  assert(done.relief,JSON.stringify(done))
  await back();await lift();await start(await bytes())
  assert.deepEqual((await read()).lower.ear,done)
  if(story){assert.deepEqual((await read()).evidence,done.relief);assert.equal(new Map(await bytes()).get(parentKey),original)}
  console.log('Lift, both pickups, missing-source rejection, interrupted paper and durable relief passed',reverse)
  if(process.env.PROOF_PATH)fs.writeFileSync(process.env.PROOF_PATH,JSON.stringify(await bytes()))
  assert(await p.locator('#shGuide').isVisible())
  await tap('shGuide')
  assert(await p.locator('#shArrow').isVisible())
  await walk('x',0);await walk('z',5.6)
  for(let n=0;n<2;n++){
   await press([633,184]);await move([422,184]);await move([211,184]);await end()
  }
  assert(Math.abs((await probe()).pose.yaw)>3)
  await shot('pod-approach')
  const pod=async()=>(await read()).lower.pod||{phase:'dock',canopy:0,wrap:0,lever:0,object:0}
  async function expectPhase(phase){
   assert.equal((await pod()).phase,phase)
   assert.equal((await probe()).active,'pod')
  }
  async function restorePod(phase){
   const s=await pod()
   await start(await bytes())
   if(phase==='dock'){
    assert.deepEqual((await probe()).pose,returned)
    await select('pod')
   }else{
    await panel().locator('canvas').first().waitFor()
    await inner().evaluate(()=>parent.listen(document))
    await p.waitForTimeout(120)
   }
   await expectPhase(phase)
   assert.deepEqual(await pod(),s)
  }
  async function waitPhase(phase){
   const limit=Date.now()+16000
   while((await pod()).phase!==phase&&Date.now()<limit)await p.waitForTimeout(120)
   await expectPhase(phase)
  }
  async function cancelStroke(x,y,u,v){
   const state=await pod()
   await press(pos(x,y));await move(pos(u,v));await send('touchCancel')
   assert.deepEqual(await pod(),state)
  }
  await select('pod');await expectPhase('dock')
  await back();await select('pod')
  await shot('pod-closed')
  await drag(790,222,790,412);await drag(280,315,555,315)
  assert.equal((await pod()).lever,0)
  assert.equal((await pod()).wrap,0)
  await cancelStroke(500,420,500,120)
  await drag(500,420,500,276)
  const aperture=(await pod()).canopy
  assert(aperture>0&&aperture<1)
  await restorePod('dock')
  await drag(500,420-308*aperture,500,100)
  assert.equal((await pod()).canopy,1)
  assert.equal((await pod()).wrap,0)
  await drag(790,222,790,412)
  assert.equal((await pod()).lever,0)
  await cancelStroke(280,315,546,315)
  await drag(280,315,420,315)
  const wrap=(await pod()).wrap
  assert(wrap>0&&wrap<1)
  await restorePod('dock')
  await drag(280+275*wrap,315,566,315)
  await p.waitForTimeout(550);await expectPhase('dock')
  assert.equal((await pod()).wrap,1)
  assert.equal((await pod()).lever,0)
  await shot('pod-fitted')
  await cancelStroke(790,222,790,418)
  await drag(790,222,790,312)
  const lever=(await pod()).lever
  assert(lever>0&&lever<1)
  await restorePod('dock')
  console.log('Pod approach, Back, cancelled and misordered strokes, partial canopy, contact and lever reload passed')
  await drag(790,222+190*lever,790,424)
  await expectPhase('flight')
  await p.touchscreen.tap(...pos(500,300));await expectPhase('flight')
  await restorePod('flight')
  if(reverse)await panel().locator('#skip').tap()
  await waitPhase('house')
  await shot('empty-house')
  await p.touchscreen.tap(...pos(746,277))
  assert.equal((await pod()).object,0)
  await expectPhase('house')
  await cancelStroke(330,400,330,223)
  await drag(330,400,330,318)
  const lid=(await pod()).object
  assert(lid>0&&lid<1)
  await restorePod('house')
  await drag(330,400-180*lid,330,208)
  await expectPhase('ring')
  await restorePod('ring');await p.waitForTimeout(750)
  await expectPhase('ring')
  await p.touchscreen.tap(...pos(746,277));await expectPhase('call')
  await restorePod('call')
  if(!reverse)await panel().locator('#skip').tap()
  await waitPhase('end')
  await restorePod('end')
  await p.touchscreen.tap(...pos(746,277));await expectPhase('end')
  assert.deepEqual((await read()).lower.ear,done)
  if(story){
   assert.deepEqual((await read()).evidence,done.relief)
   assert.equal(new Map(await bytes()).get(parentKey),original)
  }
  if(story){
   await panel().locator('#shelf').tap()
   await label('The Empty House')
   await wait(()=>window.hallProbe&&hallProbe().active==='pod')
   await expectPhase('end')
   assert.equal(new Map(await bytes()).get(parentKey),original)
  }
  console.log('Departure, house interlock, partial lid, ring, explicit pickup and final reload passed',reverse?'skipped flight, full call':'full flight, skipped call')
  assert((await read()).mechanisms['SH-02'].event)
  console.log('Trusted gallery and station touches:',touches.filter(Boolean).length)
  assert(touches.length>30&&touches.every(Boolean))
  console.log('Continuous archive attempt, durable recovery and return guidance passed')
  story=true
  await start([[parentKey,original]])
  await walk('z',3.62);await lift();await walk('x',3);await select('rack');await back();await lift();await walk('x',2.64)
  await select('rack')
  const m=(await read()).mechanisms['SH-02']
  await stroke(m.seats[0],.15,0)
  const dog=(await read()).mechanisms['SH-02'].dog
  assert(dog&&dog.travel>0)
  await back()
  await p.setViewportSize({width:390,height:844})
  await p.waitForTimeout(450)
  const rPad=await p.locator('#shPad').boundingBox()
  assert(rPad.x>=0&&rPad.x<60&&rPad.y<50)
  await p.setViewportSize({width:844,height:390})
  await p.waitForTimeout(450)
  await tap('shExit')
  await label('Enter the gallery');await wait(()=>hallProbe().clock>0)
  assert.deepEqual((await probe()).pose,returned)
  await tap('shExit')
  const save=await bytes()
  assert.equal(save.length,2)
  assert.equal(new Map(save).get(parentKey)===original,true)
  await start(save)
  assert.deepEqual((await probe()).pose,returned)
  await select('rack')
  assert.deepEqual((await read()).mechanisms['SH-02'].dog,dog)
  await back();await tap('shExit')
  assert.equal(new Map(await bytes()).get(parentKey)===original,true)
  assert.deepEqual(errors,[])
  console.log('Private story entry, partial transfer, exit, re-entry, reload and byte-identical parent passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.split('\n')[0],e.stack.split('\n').filter(x=>x.includes('gallery-touch.cjs')).join(' '));process.exitCode=1})
