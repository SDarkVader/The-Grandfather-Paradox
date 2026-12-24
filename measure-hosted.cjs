// Measurement only. Run on a disposable local origin after 'python3 pack.py'.
// No real player saves. No production modifications or performance thresholds.
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const bench=require('./bench.json'),path=require('node:path')
const key='grandfather.meridian.library.1'
const limits=[100000,3250000]
const devices=[{name:'phone',width:932,height:430},{name:'tablet',width:1280,height:800}]
const groups=4,warmups=2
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
let stage='startup'
async function main(){
 const {chromium}=require('playwright')
 const release=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').match(/data-release="(.*?)"/)?.[1]
 assert(release,'Run pack.py first')
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let browser,deadline
 const cases=[]
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
  // Bound the entire diagnostic; workflow may also run it under a timeout.
  deadline=setTimeout(()=>browser.close().catch(()=>{}),540000)
  for(const device of devices){
   for(let j=0;j<limits.length;j++){
    const fixture=syntheticLibrary(limits[j])
    stage='setup:'+device.name+':'+j
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:device.width,height:device.height},deviceScaleFactor:3,hasTouch:true,isMobile:true})
    try{
     const p=await context.newPage(),errors=[]
     p.on('pageerror',()=>errors.push(1))
     p.setDefaultTimeout(120000)
     await p.addInitScript(()=>{
      if(window!==window.top){
       window.meridianProbeRAF=window.requestAnimationFrame.bind(window)
       window.requestAnimationFrame=()=>0
      }
     })
     await p.goto(origin+'/seed')
     await p.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw:fixture.raw})
     stage='cold-launch:'+device.name+':'+j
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
     stage='install-probe:'+device.name+':'+j
     // Wrap only the disposable session's actual save and renderer calls.
     // Controlled 1/60 game steps provide matched views; RAF callbacks are real
     // scheduler callbacks, not a mobile frame rate, and solver timing is untouched.
     const scene=await f.evaluate(`(()=>{
      if(!window.storyHost||S.premonition||window.halted||!$('info').hidden)throw Error('Core not active')
      const host=window.storyHost,saveOriginal=host.save,renderOriginal=renderer.render
      let sample=null
      host.save=function(...args){
       const t=performance.now()
       try{return saveOriginal.apply(this,args)}
       finally{if(sample)sample.saveMs.push(performance.now()-t)}
      }
      renderer.render=function(...args){
       const t=performance.now()
       if(sample)sample.shadowRequest=renderer.shadowMap.autoUpdate||renderer.shadowMap.needsUpdate
       try{return renderOriginal.apply(this,args)}
       finally{if(sample)sample.renderMs.push(performance.now()-t)}
      }
      const raf=()=>new Promise((resolve,reject)=>{
       const timeout=setTimeout(()=>reject(Error('scheduler timeout')),20000)
       window.meridianProbeRAF(t=>{clearTimeout(timeout);resolve(t)})
      })
      window.meridianProbeFrame=async(forceSave)=>{
       const rafStart=await raf()
       sample={saveMs:[],renderMs:[],shadowRequest:false}
       // Exercise the exact autosave branch without waiting two game seconds;
       // the adjacent control frames use the same clock and renderer path.
       lastSave=forceSave?clock-2.01:clock
       const start=performance.now()
       frame(last+1000/60)
       sample.cpuFrameMs=performance.now()-start
       sample.calls=renderer.info.render.calls;sample.triangles=renderer.info.render.triangles
       sample.level=renderLevel;sample.pixels=canvas.width*canvas.height
       sample.schedulerGapMs=await raf()-rafStart
       const out=sample;sample=null;return out
      }
      return {tabletSurface,canvasWidth:canvas.width,canvasHeight:canvas.height,dpr:devicePixelRatio,renderRatio:renderer.getPixelRatio(),level:renderLevel,shadowMap: sun.shadow.mapSize.x,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
     })()`)
     assert.equal(scene.tabletSurface,device.name==='tablet')
     const one=async save=>{
      const value=await f.evaluate(v=>window.meridianProbeFrame(v),save)
      assert.equal(value.saveMs.length,save?1:0)
      assert.equal(value.renderMs.length,1)
      assert(Number.isFinite(value.cpuFrameMs)&&Number.isFinite(value.schedulerGapMs))
      assert(value.calls>0&&value.triangles>0)
      return value
     }
     for(let i=0;i<warmups;i++)await one(false)
     stage='frames:'+device.name+':'+j
     const controls=[],saves=[],paired=[]
     for(let i=0;i<groups;i++){
      const a=await one(false),b=await one(true),c=await one(false)
      controls.push(a,c);saves.push(b);paired.push(b.cpuFrameMs-(a.cpuFrameMs+c.cpuFrameMs)/2)
     }
     stage='integrity:'+device.name+':'+j
     const final=await p.evaluate(`(()=>{
      const raw=localStorage.getItem(ledgerKey)
      checkState(playing().state)
      return {chars:raw.length,revisionEqual:raw===rev,warningEmpty:storageWarning==='',activeSlots:current().slots.length,inactiveSlots:library.profiles[1].slots.length}
     })()`)
     assert(final.revisionEqual&&final.warningEmpty&&final.chars<3900000&&final.activeSlots===1&&final.inactiveSlots===fixture.slots)
     assert.equal(errors.length,0)
     const metric=(v,k)=>stats(v.map(x=>x[k]))
     const summary=xs=>({cpuFrameMs:metric(xs,'cpuFrameMs'),cpuRenderCallMs:stats(xs.flatMap(x=>x.renderMs)),schedulerGapMs:metric(xs,'schedulerGapMs'),drawCalls:metric(xs,'calls'),triangles:metric(xs,'triangles'),renderLevels:[...new Set(xs.map(x=>x.level))],canvasPixels:[...new Set(xs.map(x=>x.pixels))],shadowRequested:xs.filter(x=>x.shadowRequest).length})
     cases.push({device:device.name,viewport:[device.width,device.height],targetChars:limits[j],seedChars:fixture.length,finalChars:final.chars,inactiveSlots:fixture.slots,scene,cold:{titleNavigationMs:rounded(titleNavigationMs),hostedCoreReadyObservedMs:rounded(hostedCoreReadyObservedMs)},nonSave:summary(controls),forcedAutosave:summary(saves),hostSaveMs:stats(saves.flatMap(x=>x.saveMs)),pairedCpuFrameDeltaMs:stats(paired),integrity:true,pageErrors:errors.length})
    }finally{await context.close()}
   }
  }
  console.log(JSON.stringify({release,mode:'real WebGL hosted Core, controlled 1/60 game steps and forced existing autosave branch; not a device/GPU benchmark',groups,warmups,cases}))
 }finally{
  if(deadline)clearTimeout(deadline)
  if(browser)await browser.close()
  server.close()
 }
}
if(process.argv.includes('--selftest'))selftest()
else main().catch(e=>{console.log(JSON.stringify({mode:'measurement incomplete',stage,errorClass:e.name}));process.exitCode=1})
