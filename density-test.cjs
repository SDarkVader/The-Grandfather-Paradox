// Verify the native backing store, then push and recover the adaptive budget
// without using the host machine's software rendering time as a phone benchmark.
const {chromium}=require('playwright')
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const server=http.createServer((req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(__dirname+'/index.html'))}
  else{res.writeHead(404);res.end()}
 })
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const p=await b.newPage({serviceWorkers:'block',viewport:{width:932,height:430},deviceScaleFactor:3,hasTouch:true,isMobile:true})
  p.setDefaultTimeout(120000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{if(window!==window.top)window.requestAnimationFrame=()=>0})
  await p.goto('http://127.0.0.1:'+server.address().port+'/')
  assert.equal(await p.locator('#warning').isVisible(),false)
  await p.locator('#play').tap()
  await p.getByText('Start at the workbench',{exact:true}).tap()
  await p.locator('#loading').waitFor({state:'hidden'})
  const frame=p.frames()[1]
  // Synthetic frame intervals exercise the real browser's adaptive controller,
  // not the host GPU's performance. The ordinary game clock remains untouched.
  const adaptationResume=`(()=>{
   const initial=renderLevel
   const state=()=>[sampleTime,sampleN,fastWindows,skipAdaptiveFrame,renderLevel]
   const prime=()=>{
    document.dispatchEvent(new Event('visibilitychange'))
    adapt(1/60)
    for(let i=0;i<110;i++)adapt(1/60)
    return state()
   }
   const stale=prime(),descriptor=Object.getOwnPropertyDescriptor(document,'hidden')
   let hidden
   try{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    for(let i=0;i<8;i++)adapt(.7)
    hidden=state()
   }finally{
    if(descriptor)Object.defineProperty(document,'hidden',descriptor)
    else delete document.hidden
   }
   document.dispatchEvent(new Event('visibilitychange'))
   const visibility=state()
   adapt(120)
   const resumed=state()
   for(const invalid of [NaN,Infinity,0,-1])adapt(invalid)
   const invalid=state()
   prime()
   const wasHidden=$('info').hidden
   let journal
   try{
    $('info').hidden=false;frame(last+1)
    journal=state()
   }finally{$('info').hidden=wasHidden}
   adapt(120)
   const journalResume=state()
   prime();window.haltGame(true)
   const halted=state()
   window.haltGame(false)
   const unhalted=state()
   adapt(120)
   const resumedHalt=state()
   return {initial,stale,hidden,visibility,resumed,invalid,journal,journalResume,halted,unhalted,resumedHalt}
  })()`
  const verifyAdaptive=async(f,initial,severeLevels)=>{
   const r=await f.evaluate(adaptationResume)
   assert.equal(r.initial,initial)
   // Prime includes at least one clean sampling window and a partial one.
   assert(r.stale[0]>0&&r.stale[1]>0&&r.stale[2]>0)
   assert.deepEqual(r.hidden,r.stale)
   for(const name of ['visibility','journal','halted','unhalted'])
    assert.deepEqual(r[name],[0,0,0,true,initial],name)
   for(const name of ['resumed','invalid','journalResume','resumedHalt'])
    assert.deepEqual(r[name],[0,0,0,false,initial],name)
   const levels=[]
   for(let i=0;i<severeLevels.length;i++)levels.push(await f.evaluate('adapt(.7);[renderLevel,sampleTime]'))
   assert.equal(levels[0][1],.6)
   assert.deepEqual(levels.map(v=>v[0]),severeLevels)
   assert.equal(await f.evaluate('renderer.shadowMap.autoUpdate'),false)
  }

  const primitiveDetail=`(()=>{const testRoot=new T.Group(),testRing=ring(testRoot,steel,0,0,0,.4,.02),segments=[cylinder.parameters.radialSegments,testRing.geometry.parameters.tubularSegments];testRing.geometry.dispose();return segments})()`
  assert.deepEqual(await frame.evaluate(primitiveDetail),[48,112])
  assert.deepEqual(await frame.evaluate('[canvas.width,canvas.height,sun.shadow.mapSize.x]'),[2796,1290,2048])
  assert.equal(await p.locator('#warning').isVisible(),false)
  if(process.env.MERIDIAN_SHOTS)await p.screenshot({path:process.env.MERIDIAN_SHOTS+'/dense-core.jpg',quality:96})
  const before=await frame.evaluate('project(grip(controls.find(c=>c.id==="slugL"))).toArray()')
  const low=await frame.evaluate('for(let i=0;i<56;i++)adapt(.09);[renderLevel,renderer.getPixelRatio(),renderer.shadowMap.autoUpdate]')
  assert.deepEqual(low,[0,1.2,false])
  const after=await frame.evaluate('for(let i=0;i<1800;i++)adapt(1/60);[renderer.getPixelRatio(),renderer.shadowMap.autoUpdate,project(grip(controls.find(c=>c.id==="slugL"))).toArray()]')
  assert.deepEqual(after,[3,false,before])
  await verifyAdaptive(frame,4,[4,4,2,2,2,0])
  await p.setViewportSize({width:1280,height:800})
  await p.reload()
  await p.locator('#play').tap()
  await p.locator('#loading').waitFor({state:'hidden'})
  const slate=p.frames()[1]
  assert.deepEqual(await slate.evaluate(primitiveDetail),[32,64])
  assert.deepEqual(await slate.evaluate('[tabletSurface,canvas.width*canvas.height<=1770000,sun.shadow.mapSize.x,renderer.shadowMap.autoUpdate]'),[true,true,1024,false])
  assert.deepEqual(await slate.evaluate('for(let i=0;i<60;i++)adapt(.05);[renderLevel,canvas.width*canvas.height<=760000]'),[0,true])
  assert.equal(await slate.evaluate('for(let i=0;i<1500;i++)adapt(1/60);renderLevel'),2)
  await verifyAdaptive(slate,2,[2,0])
  console.log('Sustained foreground stalls and pause/resume sample resets passed on both display classes')
  console.log('Tablet pixel cap, throttled shadows, load reduction and recovery passed')
  assert.deepEqual(errors,[])
  console.log('2796 × 1290, 2048 shadow map, reduced and restored density without moving grip')
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
