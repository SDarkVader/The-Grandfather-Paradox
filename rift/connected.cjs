'use strict'
const {chromium}=require("playwright"),assert=require('node:assert/strict')
const w=+(process.argv[2]||844),h=+(process.argv[3]||390)
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true})
 const c=await p.context().newCDPSession(p)
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await p.addInitScript(pixel=>{window.requestAnimationFrame=()=>0;Object.defineProperty(window,"devicePixelRatio",{value:pixel})},process.env.PICS?1:.1)
 const apk=!!process.env.APK
 let surface=p,booted=false
 if(apk){
  const asset=require('node:child_process').execFileSync('unzip',['-p','Meridian.apk','assets/index.html'],{maxBuffer:64000000})
  await p.route('**/*',r=>r.request().url()==='https://appassets.androidplatform.net/'?r.fulfill({body:asset,contentType:'text/html'}):r.abort())
  p.setDefaultTimeout(45000)
 }
 const E=(...a)=>surface.evaluate(...a)
 const tick=async(count=1)=>E(n=>{while(n--)frame(last+100)},count)
 async function shot(name){
 if(!process.env.PICS)return
 await E(()=>{draw(scene,cam)})
 await p.screenshot({path:'/tmp/'+name+'.jpg',quality:93})
 }
 async function go(){
 if(apk){
  const {library,builds,parentKey,plan}=require('../chapter2/ledger-fixture.cjs')
  const url='https://appassets.androidplatform.net/'
  if(!booted){
   await p.goto(url)
   const eligible=await p.evaluate(list=>list.map(state=>chapterII.ready({state})),builds)
   assert.deepEqual(eligible,builds.map(s=>!!plan(s)))
   const state=structuredClone(builds.find(s=>plan(s)?.routeId===(process.env.ROUTE||(process.env.ALT?'FL':'WH'))))
   state.witnessed=state.records.at(-1).witnessed=false
   state.trace.pop()
   await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[parentKey,library(state)])
   await p.reload();await p.locator('#play').tap()
   await p.locator('#loading').waitFor({state:'hidden'})
   surface=p.frames()[1]
   await E(()=>{renderer.render=()=>scene.updateMatrixWorld()})
   await tick(25)
   const brake=()=>E(()=>project(grip(controls.find(c=>c.id==='timeBrake'))).toArray())
   await p.touchscreen.tap(...await brake());await tick(14)
   const [x,y]=await brake();assert(await E(()=>inspection?.station===window.presentIndex))
   console.log('Chapter I crossing focused')
   assert.equal(await p.locator('#nextChapter').count(),0)
   await drag(x,y,x,Math.min(h-8,y+h*.37),12);await tick(150)
   assert(await E(()=>S.witnessed))
   await p.waitForTimeout(550) // Allow the brake drag to settle before the separate tap.
   await p.locator('#nextChapter').tap()
   booted=true
  }else{
   assert(await p.evaluate(()=>saveForExit()))
   await p.reload()
   await p.locator('#play').tap()
  }
  await p.frameLocator('iframe').locator('#shScene').waitFor({state:'attached'})
  surface=p.frames()[1]
  await surface.waitForFunction(()=>typeof frame==='function',{},{polling:100})
 }else await p.goto(process.argv[4]||'http://127.0.0.1:8233/rift/')
 await E(()=>{window.draw=renderer.render.bind(renderer);renderer.render=()=>scene.updateMatrixWorld()})
 await tick()
 }
 async function touch(type,x,y){
 const touchPoints=type==='touchEnd'?[]:[{x,y,id:1}]
 if(touchPoints.length)assert(x>1&&x<w-1&&y>1&&y<h-1,'off screen '+x+' '+y)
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
 const id=await E(n=>n==="post"?8:stations.indexOf(ch2Stations[n]||ch3Stations[n]),name);console.log("focus",name,id)
 const [a,b]=await E(([id,point])=>{
 const t=stations[id].point(...point).sub(cam.position)
 return [Math.atan2(Math.sin(Math.atan2(-t.x,-t.z)-s.yaw),Math.cos(Math.atan2(-t.x,-t.z)-s.yaw)),Math.atan2(t.y,Math.hypot(t.x,t.z))-s.pitch]
 },[id,point])
 if(Math.hypot(w*a/7.2,h*b/4.56)>5)for(let j=0;j<2;j++)await drag(w*.5,h*.5,w*(.5-a/7.2),h*(.5-b/4.56))
 const [x,y]=await E(([id,point])=>screenPoint(stations[id].point(...point)),[id,point])
 await p.touchscreen.tap(x,y);await tick(11);await shot(name)
 assert.equal(await E(()=>stations.indexOf(inspect)),id,'focus '+id)
 }
 async function back(){await p.touchscreen.tap(35,33);await p.waitForTimeout(150);await tick()}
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
 if(d==null){await p.touchscreen.tap(x,y);await tick();return}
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
 console.log('earned',key)
 }
 async function select(group,key,label){
 if((await state())[group].sel!==key)await surface.getByRole('button',{name:label,exact:true}).tap({timeout:2000})
 await tick();assert.equal((await state())[group].sel,key)
 }
 async function road(...points){for(const pt of points)await walk(...pt)}
 const A='ch2',B='ch3'
 try{
 await go()
 if(apk){
  assert(await E(()=>opening<1&&s.z===14&&s.ron.part===0))
  await p.touchscreen.tap(w/2,h/2);await tick(2);assert(await E(()=>opening<1))
  if(process.env.ALT)await surface.locator('#skip').tap()
  await tick(66)
  await back();await surface.locator('#titleBack').tap()
  await go();assert(await E(()=>opening===1&&s.ron.part===0))
  console.log('PASS witnessed crossing → II, exit and reload')
 }
 await tick(2);await shot('start')
 // The original northern valley meets the landing here. A player backing up
 // must stay on the connected deck, even though a separate playtest uses it.
 const landingPad=await surface.locator('#shPad').boundingBox()
 await touch('touchStart',landingPad.x+landingPad.width*.5,landingPad.y+landingPad.height*.84)
 await tick(10);await touch('touchEnd');await tick()
 assert(await E(()=>s.z>=13.8&&s.z<14&&!legal(0,10.74)&&!terminal.p.visible))
 await walk(0,16);await enter('post',[0,1,-2])
 await tune('ron',0,{ap:.63,vn:.38,br:.55})
 await take('ron','part',3);await tick(19);await back()
 await walk(0,30)
 for(const side of process.env.ALT?[1,-1]:[-1,1]){
  if((await state()).z<32)await walk(side*5,30)
  await walk(side*5,37)
  if(side<0){
   await enter('epr');await tune(A,0,{eprA:.68,eprB:.34,eprGate:.57});await take(A,'vane',3)
  }else{
   await enter('tesla');await tune(A,0,{fold:.62,res:.41});await take(A,'tine',2)
  }
  await back()
 }
 await walk(0,39);await enter('dil')
 assert(await E(()=>!inspect.parts[2].enabled()&&!inspect.parts[3].enabled()))
 await select(A,'vane','Paired vane');await hit(0);await select(A,'tine','Tuning tine');await hit(1)
 assert(await E(()=>inspect.parts[2].enabled()&&inspect.parts[3].enabled()))
 await tune(A,2,{dil:.57,obs:.38});await take(A,'ring',4);await back()
 await road([-5,37],[-5,30],[0,30]);await enter('lockSt')
 await hit(0);await surface.locator('#ronTray button').first().tap({timeout:2000});await tick();await hit(1);await tick(105)
 await take(A,'ash',4)
 assert(await surface.locator('#ch3Intro').isVisible())
 await go();await surface.locator('#ch3Begin').tap({timeout:2000})
 await tick(8);await p.touchscreen.tap(w*.5,h*.5);await tick(3)
 assert((await state()).ch3.glide>=1 && await surface.locator('#ch3Skip').isVisible())
 if(process.env.ALT){
  await go();assert((await state()).ch3.glide>=1)
  await surface.locator('#ch3Skip').tap({timeout:2000})
 }
 await tick(40);assert((await state()).ch3.introSeen&&!(await state()).ch3.gate)
 assert.equal(await E(()=>window.ronLock.on),false)
 await walk(-5.2,46.35);await enter('gateSt',[3.3,1.1,.25]);await hit(0);assert((await state()).ch3.gate);await tick(30);await back()
 await road([-3.9,46.6],[-1.25,46.6],[-1.25,48],[0,53],[0,56])
 await walk(-6,56);await enter('coast')
 if(process.env.ALT){
  await hit(0);await tick(12);await go();await enter('coast')
  assert.equal((await state()).ch3.sig,0)
 }
 await hit(0)
 const seq=[]
 for(let i=0;i<58;i++){
  const lit=await E(()=>inspect.parts.slice(0,3).findIndex(c=>c.o.children.some(o=>[0xffd9a0,0x9fe8ff,0xa8ffc8].includes(o.material?.color?.getHex()))))
  if(lit>=0&&seq.at(-1)!==lit)seq.push(lit)
  await tick()
 }
 assert.equal(seq.length,8);await tick(10)
 for(const v of seq)await hit(v)
 assert.equal((await state()).ch3.sig,2)
 const coastTune=async()=>{const t=(await state()).ch3;await tune(B,3,{phase:.63,amp:.38+(t.obs-.4)*.18+t.sigRef,clear:.57})}
 await coastTune();await select(A,'ash','Ash key');await take(B,'tide',6)
 assert.equal((await state()).ch2.sel,'');await back()
 await walk(6,56);await enter('bench')
 for(let i=0;i<3;i++){
 const angle=await E(i=>inspect.parts[i].o.children[0].rotation.z,i)
 await tick(Math.round((2*Math.PI-angle)/(.68+i*.29)*10))
 await hit(i);assert.equal((await state()).ch3.rings,i+1)
 if(i===0&&process.env.ALT){await go();await enter('bench');assert.equal((await state()).ch3.rings,1)}
 }
 const benchTune=async()=>{const t=(await state()).ch3;await tune(B,3,{bendA:.58+t.ringRef0,bendB:.36+(t.phase-.63)*.16+t.ringRef1,bendC:.66+t.ringRef2})}
 await benchTune();await take(B,'cast',6);await back()
 await road([0,56],[0,61])
 if(process.env.ALT){
  await enter('weightSt');await tune(B,0,{bal:.62})
  for(let i=0;i<3;i++){
   await tick(await E(()=>Math.round((Math.PI-(clock*1.9%Math.PI))/.19)))
   await hit(1)
  }
  await tick(105);await take(B,'weight',2);await back()
 }else{
 await enter('spareSt');await hit(0);await tick(10);await hit(1);assert.equal((await state()).ch3.spare,2);await back()
 }
 await walk(0,63.7);await enter('archSt')
 await select(B,'tide','Tide tooth');await hit(0);await select(B,'cast','Cast interlock');await hit(1)
 await hit(2);await tick(46)
 const pos=await E(()=>Math.round(inspect.p.getObjectByName('observation sphere').position.x/1.7)+1)
 await tick(6);await hit(2+pos);assert.equal((await state()).ch3.track,2)
 const t=(await state()).ch3
 await tune(B,5,{rate:.56+(t.bendB-.36)*.18,obs:.4+t.trackRef});await take(B,'arch',7);await back()
 const gauges=()=>E(()=>Object.fromEntries(Object.entries(ch3Coh).map(([k,f])=>[k,f()])))
 console.log(await gauges())
 await road([0,56],[-6,56]);await enter('coast');await coastTune();await back()
 await walk(6,56);await enter('bench');await benchTune();await back()
 console.log(await gauges())
 await road([0,56],[0,64.2],[6.6,65],[6.6,71.9],[0,72.2]);await enter('platSt')
 await select(B,'arch','Archive spindle');await hit(0);await select(A,'ash','Ash key');await hit(1)
 if(process.env.ALT)await select(B,'weight','Counterweight')
 else await select(B,'spare','Spare interlock')
 await hit(4);assert((await state()).ch3.shield)
 for(const k of (await state()).ch3.relOrder)await hit(5+'cba'.indexOf(k))
 await tick(52)
 assert(await E(()=>inspect.parts.slice(5,8).every(part=>!part.enabled())))
 const midway=(await state()).ch3
 assert(!midway.done&&midway.chain===3&&Object.values(midway.releases).some(t=>t>1&&t<3))
 if(process.env.ALT){
  await go()
  assert(Object.values((await state()).ch3.releases).some(t=>t>1))
  await enter('platSt')
 }
 await tick(58);await shot('platform');await take(B,'carry',8);await hit(9)
 assert(await E(()=>!inspect.parts[9].enabled()&&!inspect.parts[9].o.visible))
 await go()
 const end=(await state()).ch3
 assert(end.done&&end.carry===2&&end.envelope)
 assert(await E(()=>!!$('shComplete').getClientRects().length))
 assert(await E(alt=>{
  const mounted=k=>ch3Stations.platSt.p.getObjectByName('mounted-'+k)?.visible
  return mounted('arch')&&mounted('ash')&&mounted('weight')===alt&&mounted('spare')===!alt
 },!!process.env.ALT))
 if(apk){
  assert(await p.evaluate(()=>playing().state.witnessed&&chapterII.label(playing()).startsWith('Chapter III')))
  assert(await p.evaluate(()=>saveForExit()))
 }else{
 const snapshot=await E(()=>JSON.stringify(s))
 await p.goto(new URL('chapter3.html',p.url()).href)
 await tick()
 assert.equal(await E(()=>localStorage.getItem('meridian.story.ii-iii')),snapshot)
 assert.equal((await state()).ch3.done,0)
 }
 console.log('PASS II → III and final reload')
 assert.deepEqual(errors,[])
 }catch(e){console.error(e.message,e.stack.split('\n')[2]);console.error(JSON.stringify(await state().catch(()=>({}))).slice(245));process.exitCode=1}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
