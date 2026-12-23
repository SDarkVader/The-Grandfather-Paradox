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
  assert.deepEqual(await frame.evaluate('[canvas.width,canvas.height,sun.shadow.mapSize.x]'),[2796,1290,2048])
  assert.equal(await p.locator('#warning').isVisible(),false)
  if(process.env.MERIDIAN_SHOTS)await p.screenshot({path:process.env.MERIDIAN_SHOTS+'/dense-core.jpg',quality:96})
  const before=await frame.evaluate('project(grip(controls.find(c=>c.id==="slugL"))).toArray()')
  const low=await frame.evaluate('for(let i=0;i<56;i++)adapt(.09);[renderLevel,renderer.getPixelRatio(),renderer.shadowMap.autoUpdate]')
  assert.deepEqual(low,[0,1.2,false])
  const after=await frame.evaluate('for(let i=0;i<1800;i++)adapt(1/60);[renderer.getPixelRatio(),renderer.shadowMap.autoUpdate,project(grip(controls.find(c=>c.id==="slugL"))).toArray()]')
  assert.deepEqual(after,[3,true,before])
  assert.deepEqual(errors,[])
  console.log('2796 × 1290, 2048 shadow map, reduced and restored density without moving grip')
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
