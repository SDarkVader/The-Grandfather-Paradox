// Test the real Pages subdirectory, WebGL game frame and offline cache.
// Local runs simulate an old release, then publish the new one at the same URL.
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root=__dirname+'/',read=name=>fs.readFileSync(root+name)
const actual=read('index.html').toString().match(/data-release="(.*?)"/)[1]
const folder='/The-Grandfather-Paradox/'
// Point MERIDIAN_PREVIOUS to a published index.html + sw.js pair to run
// a real cross-version migration. Otherwise change the build ID in memory.
const prior=process.env.MERIDIAN_PREVIOUS
const previousFile=name=>fs.readFileSync(prior+'/'+name)
const before=prior?previousFile('index.html').toString().match(/data-release="(.*?)"/)[1]:'priorrelease'
let previous=true
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const name=url.pathname.slice(folder.length)||'index.html'
 if(!url.pathname.startsWith(folder)||!['index.html','sw.js','app.webmanifest','title/icon512.png','title/icon192.png','title/touch.png'].includes(name)){
  res.writeHead(404);return res.end()
 }
 const type=name.endsWith('.js')?'text/javascript':name.endsWith('png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':'text/html'
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
 if(previous&&prior&&['index.html','sw.js'].includes(name))return res.end(previousFile(name))
 const data=read(name)
 res.end(previous&&!name.endsWith('png')?data.toString().replaceAll(actual,'priorrelease'):data)
})
async function main(){
 const live=process.argv.includes('--live')
 if(!live)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=live?'https://sdarkvader.github.io'+folder:'http://127.0.0.1:'+server.address().port+folder
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:Number(process.env.MERIDIAN_DPR||1),isMobile:true,hasTouch:true,acceptDownloads:true})
 const errors=[]
 p.on('pageerror',e=>{console.log('error',e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))})
 p.setDefaultTimeout(35000)
 const text=t=>p.getByText(t,{exact:true})
 const tap=async q=>p.locator(q).tap()
 const save=()=>p.evaluate(()=>playing())
 const paused=async()=>{await p.frameLocator('iframe').locator('#pause').tap({force:true});await text('Resume').waitFor({timeout:4300})}
 const exit=async()=>{await text('Save & exit to title').tap();await p.locator('iframe').waitFor({state:'detached'})}
 const enter=async()=>{
  await p.locator('iframe').waitFor({state:'attached'})
  await p.locator('#loading').waitFor({state:'hidden'})
  const child=p.frames()[1]
  await child.waitForFunction('typeof S!=="undefined" && !!window.haltGame')
  return child
 }
 const capture=async name=>{
  if(process.env.MERIDIAN_SHOTS)await p.screenshot({path:process.env.MERIDIAN_SHOTS+'/'+name+'.jpg',quality:94})
 }
 try{
  // Let the game draw its actual first frame. Advance later frames explicitly
  // during synthetic operations, as in check.cjs, to avoid GPU-speed races.
  await p.addInitScript(()=>{if(window!==window.top)window.requestAnimationFrame=()=>0})
  await p.goto(url)
  console.log('Opened',p.url(),await p.title(),await p.locator('html').getAttribute('data-release'))
  assert.equal(await p.locator('html').getAttribute('data-release'),live?actual:before)
  await text('Offline ready').waitFor()
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  assert.equal(await p.locator('#warning').isVisible(),false)
  await p.waitForFunction(()=>document.querySelector('#sky img').naturalWidth>0)
  await p.waitForTimeout(310)
  await capture('title-phone')
  for(const [width,height] of [[667,375],[1440,900],[932,430],[844,390]]){
   await p.setViewportSize({width,height})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollHeight<=innerHeight+1))
   if(width===1440){await p.waitForTimeout(250);await capture('title-desktop')}
  }
  if(!prior||live){
   await p.setViewportSize({width:390,height:844})
   assert(await p.locator('#play').isVisible())
   await tap('#play')
   await text('Begin the story').waitFor()
   await tap('#dismiss')
   await p.setViewportSize({width:844,height:390})
   await tap('#motion')
   assert(await p.locator('body.still').isVisible())
   await tap('#motion')
   await tap('#story')
   assert.equal(await p.locator('figcaption').textContent(),'Current assembly  /  Empty beam')
   await tap('#dismiss')
  }
  await tap('#profile');await text('Create profile').tap()
  await p.locator('form input').fill('Rowan');await p.locator('form button').tap()
  await tap('#play');await text('Begin the story').tap()
  let g=await enter()
  assert.equal((await save()).state.canopyFit,false)
  if(!prior||live){
   const [dpr,level]=await g.evaluate('[renderer.getPixelRatio(),renderLevel]')
   console.log('Landscape backing ratio',dpr,'tier',level)
   if(Number(process.env.MERIDIAN_DPR)>=3)assert(dpr>=3)
   await capture('workshop-phone')
   await p.setViewportSize({width:390,height:844})
   await g.waitForFunction('innerWidth>innerHeight&&!window.halted',null,{polling:75})
   await p.setViewportSize({width:844,height:390})
   await g.waitForFunction('innerWidth>innerHeight&&!window.halted',null,{polling:75})
   assert.equal((await save()).state.canopyFit,false)
  }
  const cdp=await p.context().newCDPSession(p)
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  if(!prior||live){
   assert(await g.evaluate("S.premonition&&!S.incident"))
   await g.evaluate('passengerView(2)')
   await capture('carriage')
   await g.evaluate('passengerView(5)')
   await capture('warning')
   await g.evaluate('passengerView(3.1);frame(last)')
   assert(await g.evaluate("!windowGlass&&S.sawCrash&&S.era==='now'&&!S.incident&&!S.evidence&&!S.records.length&&!S.cycle"))
   console.log('Passenger vision and clean workshop arrival passed')
  }
  if(prior&&!live)await g.evaluate('if(S.premonition){passengerView(10.2);frame(last)}')
  await g.evaluate('keys.KeyW=1;walk(.12);keys.KeyW=0;save()')
  const pose=(await save()).state.pose
  await paused()
  await text('Save a copy').tap()
  await p.locator('form input').fill('Before the tide');await p.locator('form button').tap()
  await exit()
  await tap('#new');await text('Start at the workbench').tap()
  g=await enter()
  assert.equal((await save()).state.slugL,-1)
  await capture('core-phone')
  await p.touchscreen.tap(...await g.evaluate('project(grip(controls.find(c=>c.id==="slugL"))).toArray()'))
  await g.evaluate('for(let i=0;i<17;i++)view(1/30)')
  assert(await g.evaluate('!!inspection&&$("pad").hidden'))
  const [a,b]=await g.evaluate('(()=>{const c=controls.find(c=>c.id==="slugL"),q=grip(c);return [project(q),project(q.clone().add(V(.468,-.313,0).applyQuaternion(stations[c.station].quaternion)))].map(v=>v.toArray())})()')
  await touch('touchStart',...a)
  for(let i=1;i<=7;i++)await touch('touchMove',a[0]+(b[0]-a[0])*i/7,a[1]+(b[1]-a[1])*i/7)
  await touch('touchEnd')
  assert.equal((await save()).state.slugL,1)
  await p.waitForTimeout(420);await paused();await exit()
  console.log('Profile, full story, copy, workbench and touchscreen placement passed')
  if(!live){
   previous=false
   await tap('#updates')
   if(prior&&!previousFile("sw.js").toString().includes("await self.skipWaiting()")){
    await p.waitForFunction(()=>!!waiting)
    if(!(await p.locator('#panel').isVisible()))await tap('#upgrade')
    await text('Reload updated game').tap()
   }
   await p.waitForFunction(id=>document.documentElement.dataset.release===id,actual)
   console.log('Service worker switched releases')
  }
  await p.context().setOffline(true)
  await p.reload()
  await text('Offline ready').waitFor()
  assert.equal(await p.locator('#player').innerText(),'Rowan')
  assert.equal(await p.locator('#warning').isVisible(),false)
  await tap('#play');g=await enter()
  assert.equal(await g.evaluate('S.slugL'),1)
  assert(await g.evaluate("westCabinet.visible===false&&validControl(controls.find(c=>c.id==='slugL'))"))
  console.log('Offline cold start with exact part placement passed')
  await g.evaluate(`renderer.render=(sc)=>sc.updateMatrixWorld(true);window.advance=function(t=.033){for(let i=0;i<t*30;i++)frame(last+1000/30)};window.verify=(v,m)=>{if(!v)throw Error(m)}`)
  const stand=read('pointer-tests.js').toString().split('function stand')[1].split('function aimFor')[0]
  await g.evaluate('(()=>{function stand'+stand+read('assembly-test.js')+';assembleCore(1,1,1,false)})()')
  await p.waitForTimeout(420);await paused();await exit()
  assert.equal((await save()).marks.length,1)
  await tap('#story')
  await p.locator('.elevation').waitFor()
  await p.waitForTimeout(250);await capture('bearing-map')
  await tap('[aria-label="Previous assembly"]')
  assert.match(await p.locator('figcaption').textContent(),/Before press 1/)
  assert.equal((await save()).state.fabricated,true)
  await tap('[aria-label="Next assembly"]')
  assert.match(await p.locator('figcaption').textContent(),/Seated/)
  await text('Passage 1').tap();g=await enter()
  assert.deepEqual(await g.evaluate('[S.fabricated,S.massRadius,S.coolingPath,S.springSeat]'),[false,1,1,1])
  await p.waitForTimeout(420);await paused();await exit()
  await tap('#saves');await text('Workbench 3').tap()
  await text('Continue story').last().tap()
  g=await enter();assert.equal(await g.evaluate('S.fabricated'),true)
  await p.waitForTimeout(420);await paused();await text('Reopen spring bed').tap()
  await g.evaluate('for(let s of specs)s.tick(.03);scene.updateMatrixWorld(true)')
  assert(await g.evaluate("assemblyOpen()&&['slugL','slugR','springPin','jacketHose'].every(id=>validControl(controls.find(c=>c.id===id)))"))
  assert.equal((await save()).state.fabricated,false)
  await p.waitForTimeout(420);await paused();await exit()
  await tap('#saves');await text('Before the tide').tap();await text('Continue story').last().tap()
  g=await enter();assert.equal(await g.evaluate('eye.z'),pose.z)
  await p.waitForTimeout(420);await paused();await exit()
  console.log('Rewound a proof press, checked original timeline, restored workshop position')
  const previousSlots=await p.evaluate(()=>current().slots)
  await tap('#new')
  for(const [width,height] of [[568,320],[667,375],[844,390]]){
   await p.setViewportSize({width,height})
   assert(await p.locator('#panel').evaluate(panel=>panel.scrollHeight<=panel.clientHeight+1))
  }
  await text('Build the pod').tap();g=await enter()
  assert.equal((await save()).mode,'pod')
  assert.equal(await g.evaluate("document.querySelector('#stamp, #wake, #bearing')"),null)
  await g.locator('#notes').tap()
  assert.equal(await g.locator('#folioYear').textContent(),'1890')
  assert.match(await g.locator('#placeName').textContent(),/Meridian Works/)
  assert(await g.evaluate("document.getElementById('info').offsetWidth===innerWidth&&document.getElementById('info').offsetHeight===innerHeight"))
  await g.locator('[data-leaf=reports]').tap()
  assert(await g.locator('#reports').isVisible())
  await g.locator('[data-leaf=entries]').tap()
  assert(await g.locator('#entries').isVisible())
  await g.locator('#close').tap()
  assert.equal(await g.locator('#info').isVisible(),false)
  console.log('Unobstructed workshop and dated field journal passed')
  assert(await g.evaluate('S.keelFit&&S.ringTrue&&S.dock&&!S.stuck.some(Boolean)&&!S.shellFit&&!S.canopyFit&&!S.seatFit&&!assemblyOpen()'))
  await capture('build-pod-phone')
  // Lift the actual rear bulkhead from the starting view with one finger.
  await p.touchscreen.tap(...await g.evaluate('project(grip(controls.find(c=>c.id==="fin1"))).toArray()'))
  await g.evaluate('for(let i=0;i<17;i++)view(1/30)')
  assert(await g.evaluate('!!inspection&&$("pad").hidden'))
  const [handle,raised]=await g.evaluate('(()=>{const q=grip(controls.find(c=>c.id==="fin1"));return [project(q),project(q.clone().add(V(0,1.08,0)))].map(v=>v.toArray())})()')
  await touch('touchStart',...handle)
  for(let i=1;i<=7;i++)await touch('touchMove',handle[0]+(raised[0]-handle[0])*i/7,handle[1]+(raised[1]-handle[1])*i/7)
  await touch('touchEnd')
  assert.deepEqual((await save()).state.stuck,[true,false,false,false])
  await p.waitForTimeout(500);await paused();await exit()
  assert.deepEqual(await p.evaluate(()=>current().slots.slice(1)),previousSlots)
  console.log('Pod start, bulkhead touch and existing timeline isolation passed')
  const savedBeforeStory=await p.evaluate(()=>current().slots)
  await tap('#new');await text('Begin the story').tap();g=await enter()
  assert(await g.evaluate("S.premonition&&!S.negative&&!S.cycle&&!S.records.length&&!Object.keys(S.calibrated).length"))
  await g.evaluate('passengerView(10.2);frame(last)')
  assert(await g.evaluate("S.sawCrash&&!S.premonition&&S.era==='now'&&!S.incident&&!S.coreFit"))
  await p.waitForTimeout(420);await paused();await exit()
  assert.deepEqual(await p.evaluate(()=>current().slots.slice(1)),savedBeforeStory)
  console.log('New story has independent repairs, history and archive. Existing saves intact.')
  await tap('#profile');await text('Player 1').tap()
  assert.equal(await p.locator('#new').isVisible(),false)
  await tap('#profile');await text('Rowan').tap()
  assert.equal(await p.locator('#new').isVisible(),true)
  await tap('#install')
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#contents a[download]').tap()])
  const file=fs.readFileSync(await download.path())
  assert.deepEqual(file,read('index.html'))
  // Re-open the exact downloaded bytes with the network still offline.
  await p.goto('about:blank')
  await p.setContent(file.toString('utf8'))
  await tap('#play')
  await text('Begin the story').tap()
  g=await enter()
  assert(await g.evaluate("S.era==='now'&&S.premonition&&!S.records.length"))
  assert.equal(await g.evaluate('!!renderer.getContext()'),true)
  await p.context().setOffline(false)
  console.log('Isolated profiles and offline HTML download verified',file.length)
  assert.deepEqual(errors,[])
 }catch(e){
  await capture('failure-ui')
  console.log('Screen',await p.locator('body').innerText({timeout:2000}).then(a=>a.slice(0,550)).catch(()=>'-'))
  throw e
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(()=>server.close())
