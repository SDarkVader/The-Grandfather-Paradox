// Measurement only. Run on a disposable local origin after 'python3 pack.py'.
// No real player saves. No production modifications or performance thresholds.
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const bench=require('./bench.json'),path=require('node:path')
const key='grandfather.meridian.library.1'
const limits=[100000,3250000]
const devices=[{name:'phone',width:932,height:430},{name:'tablet',width:1280,height:800}]
const sampleCount=5
const chosenDevice=process.argv.find(x=>x.startsWith('--device='))?.split('=')[1]
assert(!chosenDevice||devices.some(d=>d.name===chosenDevice),'Unknown diagnostic device')
const selectedDevices=devices.filter(d=>!chosenDevice||d.name===chosenDevice)
function syntheticLibrary(target){
 const primary={id:'probe-primary',name:'Probe',active:null,slots:[]}
 const filler={id:'probe-filler',name:'Synthetic archival saves',active:null,slots:[]}
 const library={version:1,profiles:[primary,filler],active:primary.id,motion:false,sound:false}
 let length=JSON.stringify(library).length,n=0
 while(length<target){
  const slot={id:'synthetic-'+String(n).padStart(5,'0'),name:'Synthetic slot',mode:'core',state:bench,time:0,marks:[]}
  length+=JSON.stringify(slot).length+(n?1:0)
  filler.slots.push(slot);n++
 }
 const raw=JSON.stringify(library)
 assert.equal(raw.length,length)
 assert(raw.length>=target&&raw.length<target+10000&&raw.length<3900000)
 return {raw,length:raw.length,slots:n}
}
const rounded=x=>Math.round(x*1000)/1000
function stats(xs){
 assert(xs.length&&xs.every(Number.isFinite))
 const sorted=[...xs].sort((a,b)=>a-b),q=p=>sorted[Math.max(0,Math.ceil(p*sorted.length)-1)]
 return {n:xs.length,min:rounded(sorted[0]),p50:rounded(q(.5)),p95:rounded(q(.95)),max:rounded(sorted.at(-1)),mean:rounded(xs.reduce((a,b)=>a+b,0)/xs.length)}
}
function selftest(){
 const context=vm.createContext({BENCH:bench,crypto:globalThis.crypto,matchMedia:()=>({matches:false}),showWarning(){}})
 vm.runInContext(fs.readFileSync(path.join(__dirname,'title/ledger.js'),'utf8'),context)
 const cases=limits.map(target=>{
  const d=syntheticLibrary(target);context.raw=d.raw
  assert.equal(vm.runInContext('(()=>{const p=safeJSON(raw);for(const profile of p.profiles)for(const slot of profile.slots)checkState(slot.state);return p.profiles[1].slots.length})()',context),d.slots)
  return {target,chars:d.length,slots:d.slots}
 })
 assert.deepEqual(stats([1,2,3]),{n:3,min:1,p50:2,p95:3,max:3,mean:2})
 console.log(JSON.stringify({mode:'offline fixture/schema selfcheck only',cases}))
}
const files=['index.html','sw.js','app.webmanifest','title/icon512.png','title/icon192.png','title/touch.png']
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(name==='seed'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end('<!doctype html><title>Disposable seed</title>')}
 if(!files.includes(name)){res.writeHead(404);return res.end()}
 const type=name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':name.endsWith('.js')?'text/javascript':'text/html'
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
 res.end(fs.readFileSync(path.join(__dirname,name)))
})
let stage='startup',stageStarted=performance.now(),started=stageStarted
let deadline
const emit=o=>console.log(JSON.stringify(o))
function begin(s){stage=s;stageStarted=performance.now()}
function failure(e,kind='operation'){
 emit({mode:'measurement incomplete',stage,errorClass:e?.name||'Error',kind,
  stageElapsedMs:rounded(performance.now()-stageStarted),elapsedMs:rounded(performance.now()-started)})
}
async function main(){
 const {chromium}=require('playwright')
 const release=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').match(/data-release="(.*?)"/)?.[1]
 assert(release,'Run pack.py first')
 const fixtures=limits.map(syntheticLibrary)
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let browser,failed=false
 // Explicit global limit; no performance criterion. Leave already-emitted aggregates intact.
 deadline=setTimeout(()=>{failure({name:'DeadlineExceeded'},'global diagnostic limit');process.exit(1)},chosenDevice?250000:540000)
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
  emit({mode:'bounded hosted Core diagnostic',release,sampleCount,notes:'Separate synchronous saves and initial renderer counts; not a paired frame benchmark or physical-device performance test'})
  for(const device of selectedDevices){
   const fixture=fixtures[0]
   begin('setup:'+device.name)
   const context=await browser.newContext({serviceWorkers:'block',viewport:{width:device.width,height:device.height},deviceScaleFactor:3,hasTouch:true,isMobile:true})
   try{
    const p=await context.newPage(),errors=[]
    p.on('pageerror',()=>errors.push(1))
    p.setDefaultTimeout(90000)
    // Disable only the subsequent scheduled frames. Production initial frame
    // and synchronous startup save still execute normally.
    await p.addInitScript(()=>{if(window!==window.top)window.requestAnimationFrame=()=>0})
    await p.goto(origin+'/seed')
    await p.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw:fixture.raw})
    begin('cold-launch:'+device.name)
    const t=performance.now()
    await p.goto(origin+'/')
    const titleNavigationMs=performance.now()-t
    assert.equal(await p.locator('html').getAttribute('data-release'),release)
    assert.equal(await p.locator('#warning').isVisible(),false)
    assert.deepEqual(await p.evaluate('(()=>[localStorage.getItem(ledgerKey).length,current().slots.length,storageWarning])()'),[fixture.length,0,''])
    await p.locator('#play').tap()
    const start=performance.now()
    await p.getByText('Start at the workbench',{exact:true}).tap()
    await p.locator('iframe').waitFor({state:'attached'})
    await p.locator('#loading').waitFor({state:'hidden'})
    const f=p.frames()[1]
    assert(f)
    await f.waitForFunction('typeof S!=="undefined" && !!window.haltGame')
    const hostedCoreReadyObservedMs=performance.now()-start
    begin('initial-render:'+device.name)
    const scene=await f.evaluate(`(()=>{
     if(!window.storyHost||S.premonition||window.halted||!$('info').hidden)throw Error('Core not active')
     return {tabletSurface,canvasWidth:canvas.width,canvasHeight:canvas.height,dpr:devicePixelRatio,renderRatio:renderer.getPixelRatio(),level:renderLevel,shadowMap:sun.shadow.mapSize.x,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
    })()`)
    assert.equal(scene.tabletSurface,device.name==='tablet')
    assert(scene.calls>0&&scene.triangles>0)
    emit({mode:'production initial render',device:device.name,viewport:[device.width,device.height],scene,cold:{titleNavigationMs:rounded(titleNavigationMs),hostedCoreReadyObservedMs:rounded(hostedCoreReadyObservedMs)},pageErrors:errors.length})
    // Grow the disposable inactive library without replacing the current
    // slot object: the production session's identity guard must remain valid.
    // Fixture installation/persistence is outside all timed observations.
    for(let j=0;j<fixtures.length;j++){
     begin('fixture:'+device.name+':'+j)
     const d=fixtures[j]
     if(j){
      const seeded=await p.evaluate(raw=>{
       const fixture=safeJSON(raw),slots=fixture.profiles[1].slots
       for(const slot of slots)checkState(slot.state)
       library.profiles[1].slots=slots
       return {saved:persist(),chars:localStorage.getItem(ledgerKey)?.length}
      },d.raw)
      if(!seeded.saved){const e=new Error();e.name='StoragePersistRejected';throw e}
      assert(seeded.chars<3900000)
     }
     begin('synchronous-saves:'+device.name+':'+j)
     const initial=await p.evaluate(`(()=>({chars:localStorage.getItem(ledgerKey).length,inactiveSlots:library.profiles[1].slots.length}))()`)
     assert.equal(initial.inactiveSlots,d.slots)
     const samples=await f.evaluate(n=>{
      const ms=[]
      // Use existing engine save() with real hosted state, real session guard
      // and browser Storage. No frame steps, wrappers or synthetic render gap.
      for(let i=0;i<n;i++){
       const t=performance.now()
       save()
       ms.push(performance.now()-t)
      }
      return ms
     },sampleCount)
     begin('integrity:'+device.name+':'+j)
     const final=await p.evaluate(`(()=>{
      const raw=localStorage.getItem(ledgerKey)
      checkState(playing().state)
      return {chars:raw.length,revisionEqual:raw===rev,warningEmpty:storageWarning==='',activeSlots:current().slots.length,inactiveSlots:library.profiles[1].slots.length}
     })()`)
     assert(final.revisionEqual&&final.warningEmpty&&final.chars<3900000&&final.activeSlots===1&&final.inactiveSlots===d.slots)
     assert.equal(errors.length,0)
     emit({mode:'synchronous hosted engine save only',device:device.name,targetChars:limits[j],seedChars:d.length,initialChars:initial.chars,finalChars:final.chars,inactiveSlots:d.slots,saveMs:stats(samples),integrity:true,pageErrors:errors.length})
    }
   }catch(e){failed=true;failure(e)}finally{await context.close()}
  }
  emit({mode:'diagnostic finished',complete:!failed,elapsedMs:rounded(performance.now()-started)})
  if(failed)process.exitCode=1
 }finally{
  if(browser)await browser.close()
  server.close();clearTimeout(deadline)
 }
}
if(process.argv.includes('--selftest'))selftest()
else main().catch(e=>{failure(e);clearTimeout(deadline);process.exitCode=1;server.close()})
