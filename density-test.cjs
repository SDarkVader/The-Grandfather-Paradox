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
  const primitiveDetail=`(()=>{const testRoot=new T.Group(),testRing=ring(testRoot,steel,0,0,0,.4,.02),segments=[cylinder.parameters.radialSegments,testRing.geometry.parameters.tubularSegments];testRing.geometry.dispose();return segments})()`
  assert.deepEqual(await frame.evaluate(primitiveDetail),[48,112])
  assert.deepEqual(await frame.evaluate('[canvas.width,canvas.height,sun.shadow.mapSize.x]'),[2796,1290,2048])
  assert.equal(await p.locator('#warning').isVisible(),false)
  if(process.env.MERIDIAN_SHOTS)await p.screenshot({path:process.env.MERIDIAN_SHOTS+'/dense-core.jpg',quality:96})
  const before=await frame.evaluate('project(grip(controls.find(c=>c.id==="slugL"))).toArray()')
  const low=await frame.evaluate('for(let i=0;i<56;i++)adapt(.09);[renderLevel,renderer.getPixelRatio(),renderer.shadowMap.autoUpdate]')
  assert.deepEqual(low,[0,1.2,false])
  const after=await frame.evaluate('for(let i=0;i<1800;i++)adapt(1/60);[renderer.getPixelRatio(),renderer.shadowMap.autoUpdate,project(grip(controls.find(c=>c.id==="slugL"))).toArray()]')
  assert.deepEqual(after,[3,true,before])
  await p.setViewportSize({width:1280,height:800})
  await p.reload()
  await p.locator('#play').tap()
  await p.locator('#loading').waitFor({state:'hidden'})
  const slate=p.frames()[1]
  assert.deepEqual(await slate.evaluate(primitiveDetail),[32,64])
  assert.deepEqual(await slate.evaluate('[tabletSurface,canvas.width*canvas.height<=1770000,sun.shadow.mapSize.x,renderer.shadowMap.autoUpdate]'),[true,true,1024,false])
  assert.deepEqual(await slate.evaluate('for(let i=0;i<60;i++)adapt(.05);[renderLevel,canvas.width*canvas.height<=760000]'),[0,true])
  assert.equal(await slate.evaluate('for(let i=0;i<1500;i++)adapt(1/60);renderLevel'),2)
  console.log('Tablet pixel cap, throttled shadows, load reduction and recovery passed')
  assert.deepEqual(errors,[])
  console.log('2796 × 1290, 2048 shadow map, reduced and restored density without moving grip')
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
