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
 p.setDefaultTimeout(14000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.goto(url+'#install')
 await p.getByText('Offline ready',{exact:true}).first().waitFor({state:'attached'})
 const c=await p.context().newCDPSession(p)
 assert.deepEqual((await c.send('Page.getInstallabilityErrors')).installabilityErrors,[]);console.log('Installability passed')
 const tap=t=>p.getByText(t,{exact:true}).last().tap()
 await b.setOffline(true)
 for(const state of builds.filter(plan)){
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[parentKey,JSON.stringify(library(state))])
  await p.goto(url+'?route='+plan(state).routeId)
  await p.locator('#play').tap()
  await tap('Chapter II · The Sounding House')
  await tap('Open journeys');await tap('Begin Chapter II')
  await p.locator('#contents input').fill('Dusk');await tap('Keep')
  await tap('Enter the gallery');await p.locator('#shPad').waitFor()
  await p.reload();await p.locator('#play').tap()
  await tap('Chapter II · The Sounding House');await tap('Open journeys');await tap('Dusk')
  await tap('Enter the gallery');await p.locator('#shPad').waitFor()
  await p.goto(url+'?reset='+plan(state).routeId+'#fresh')
  await tap('Erase saves and start fresh')
  await p.reload()
  assert(await p.evaluate(()=>!playing()&&library.profiles.length===1&&!current().slots.length&&!Object.keys(localStorage).some(k=>k.startsWith('grandfather.meridian.II.1.'))))
  console.log(plan(state).routeId,'entered, resumed, cleared')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}
})()
