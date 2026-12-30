// Use the Android origin, separate pages for old/new game data, and trusted touch.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const {library,parentKey}=require('../chapter2/ledger-fixture.cjs')
const old=execFileSync('git',['show','9da0707:index.html'],{maxBuffer:16000000})
const current=fs.readFileSync('index.html')
const origin='https://appassets.androidplatform.net/'
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 let html=old
 await p.route('**/*',r=>r.request().url()===origin?r.fulfill({contentType:'text/html',body:html}):r.abort())
 await p.goto(origin)
 const state=await p.evaluate(()=>podCheckpoint())
 await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[parentKey,library(state)])
 await p.reload()
 if(!process.env.BASELINE){
 const before=await p.evaluate(()=>JSON.stringify(playing().state))
 html=current
 await p.evaluate(()=>gameUpdateReady())
 await p.waitForFunction(build=>document.documentElement.dataset.release===build,require('../game-update.json').build)
 assert.equal(await p.evaluate(()=>JSON.stringify(playing().state)),before)
 console.log('PASS 0.11.1 → current game update callback and unchanged active checkpoint')
 }
 await p.addInitScript(()=>{if(window!==top)window.requestAnimationFrame=()=>0})
 await p.locator('#play').tap()
 await p.locator('#loading').waitFor({state:'hidden'})
 const f=p.frames()[1],E=fn=>f.evaluate(fn)
 await E(()=>{renderer.render=()=>scene.updateMatrixWorld();frame(last+100)})
 const input=await p.context().newCDPSession(p)
 const send=(type,...pts)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y],id)=>({x,y,id:id+1}))})
 for(const [width,height] of [[667,320],[844,390],[915,412],[1024,768]]){
  await p.setViewportSize({width,height})
  await f.waitForFunction(w=>innerWidth===w,width,{polling:100})
  await E(()=>{resize();eye.set(0,1.68,5.55);yaw=pitch=0;view(.1)})
  const r=await f.locator('#pad').boundingBox(),edge=[r.x+r.width/2,r.y-10]
  const a=await E(()=>project(grip(controls.find(c=>c.id==="couch"))).toArray())
  if(process.env.BASELINE){
    const edgeHit=await f.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('#pad'),edge)
    await send('Start',a)
    assert(await E(()=>drag?.onMachine))
    await send('Move',[a[0]+50,a[1]]);await p.waitForTimeout(210)
    await send('End')
    console.log('0.11.1',width,height,'10px outside pad captured:',edgeHit,'50px machine swipe rotation:',await E(()=>yaw))
    continue
  }
  await send('Start',edge)
  assert(await E(()=>stick[1]<-.99),'pad edge '+width)
  await send('Start',edge,a)
  assert(await E(()=>drag?.onMachine),'expected machine under touch')
  await send('Move',edge,[a[0]+8,a[1]])
  await f.waitForFunction(()=>Math.abs(yaw+.008*4.2)<.001,null,{polling:25,timeout:3500})
  await send('Move',edge,[a[0]+50,a[1]])
  await f.waitForFunction(()=>Math.abs(yaw+.21)<.001,null,{polling:25,timeout:3500})
  const [angle,dist]=await E(()=>{const prev=eye.clone();walk(.1);return [yaw,eye.distanceTo(prev)]})
  assert(Math.abs(angle+.21)<.001&&Math.abs(dist-.382)<.001)
  await send('End')
  assert(await E(()=>!stick[1]&&!inspection&&!drag))
  console.log('PASS',width,height,'pad edge + simultaneous 8px/50px look, speed and release')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
