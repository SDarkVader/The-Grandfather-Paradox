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
const {library,builds,plan,parentKey}=require('./chapter2/ledger-fixture.cjs')
;(async()=>{
 previous=false
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+folder
 const b=await chromium.launchPersistentContext('',{viewport:{width:844,height:390},isMobile:true,hasTouch:true,executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
 const p=b.pages()[0]
 p.setDefaultTimeout(45000)
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  window.meters=[]
  AudioNode.prototype.connect=function(dest,...args){
   if(dest===this.context.destination){
    const meter=this.context.createAnalyser()
    connect.call(this,meter)
    meters.push(meter)
   }
   return connect.call(this,dest,...args)
  }
  window.peak=()=>Math.max(0,...meters.map(a=>{
   if(a.context.state!=='running')return 0
   const data=new Float32Array(2048)
   a.getFloatTimeDomainData(data)
   return Math.max(...data.map(Math.abs))
  }))
 })
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.goto(url)
 await p.touchscreen.tap(440,160)
 await p.waitForFunction(()=>peak()>.002)
 const titleMeter=await p.evaluateHandle(()=>meters[0])
 console.log('Title peak',await p.evaluate(()=>peak()))
 await p.locator('#volume').tap()
 await p.waitForFunction(()=>peak()===0)
 await p.locator('#volume').tap()
 await p.waitForFunction(()=>peak()>.002)
 assert(await titleMeter.evaluate(a=>a.context.state==='closed'))
 console.log('Title audio, mute and restart passed')
 await p.goto(url+'#install')
 await p.getByText('Offline ready',{exact:true}).first().waitFor({state:'attached'})
 const c=await p.context().newCDPSession(p)
 assert.deepEqual((await c.send('Page.getInstallabilityErrors')).installabilityErrors,[]);console.log('Installability passed')
 const initial=JSON.stringify({...library(builds.find(s=>plan(s)?.routeId==='SH')),sound:true})
 await p.evaluate(([k,v])=>localStorage.setItem(k,v),[parentKey,initial])
 await p.context().setOffline(true)
 await p.goto(url)
 const tap=t=>p.getByText(t,{exact:true}).last().tap()
 await p.locator('#play').tap()
 await tap('Continue story')
 await p.locator('#nextChapter').tap()
 await tap('Open journeys')
 await tap('Begin Chapter II')
 await p.locator('#contents input').fill('Dusk')
 await tap('Keep')
 await tap('Enter the gallery')
 await p.locator('#shPad').waitFor()
 await p.waitForFunction(()=>peak()>.001)
 await p.waitForFunction(()=>meters.filter(a=>a.context.state==='running').length===1&&peak()>.001,null,{timeout:5000})
 console.log('Gallery output present, title stopped')
 await p.locator('#shBook').tap()
 const entry=await p.locator('#shPages').innerText()
 assert.match(entry,/over the sill/)
 assert.doesNotMatch(entry,/tap|walk with|upper landing|brass plate/i)
 await p.locator('#shClose').tap()
 await p.locator("#shMute").tap()
 await p.waitForFunction(()=>peak()===0)
 await p.locator("#shMute").tap()
 await p.waitForFunction(()=>peak()>.001)
 await p.reload()
 await p.locator('#play').tap()
 await tap('Chapter II · The Sounding House')
 await tap('Open journeys');await tap('Dusk');await tap('Enter the gallery')
 await p.locator('#shPad').waitFor()
 assert.deepEqual(errors,[])
 console.log('Offline chapter handoff and cold resume passed')
 }finally{await b.close();server.close()}
})()
