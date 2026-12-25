const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('assert/strict')
let root=process.argv[2]||'.',next=process.argv[3]||'.'
let simulated=!process.argv[2]
const expected=fs.readFileSync(next+'/index.html','utf8').match(/data-release="(.*?)"/)[1]
const server=http.createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(!['index.html','sw.js','app.webmanifest','title/touch.png','title/icon192.png','title/icon512.png'].includes(path))return res.writeHead(404).end()
 res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.html')?'text/html':path.endsWith('.png')?'image/png':'application/manifest+json')
 const file=fs.readFileSync(root+'/'+path)
 res.end(simulated&&['index.html','sw.js'].includes(path)?file.toString().replaceAll(expected,'priorrelease'):file)
})
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 try{
 const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
 ctx.setDefaultTimeout(60000)
 const p=await ctx.newPage(),url='http://127.0.0.1:'+server.address().port+'/'
 const ready=()=>p.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#offline')?.textContent==='Offline ready')
 const state=()=>p.evaluate(async()=>[document.documentElement.dataset.release,document.querySelector('#offline').textContent,!!(await navigator.serviceWorker.ready).waiting,await caches.keys()])
 await p.goto(url);await ready();console.log('Initial',await state())

 const other=await ctx.newPage();await other.goto(url);await other.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await p.bringToFront();await p.waitForTimeout(600)
 simulated=false;root=next
 await p.evaluate(()=>window.dispatchEvent(new Event('online')))
 await p.waitForFunction(id=>document.documentElement.dataset.release===id||document.querySelector('#offline')?.textContent==='Update ready',expected)
 if(!process.argv[2]||process.env.AUTO)await p.waitForFunction(id=>document.documentElement.dataset.release===id,expected)
 for(let i=0;i<300;i++){
  await p.waitForTimeout(150)
  const [, ,waiting,keys]=await state()
  if(!waiting&&keys.length===1&&keys[0].endsWith(expected))break
 }
 assert.deepEqual((await state()).slice(2),[false,['meridian-works-pages-v1-'+expected]])
 console.log('Online',await state())
 if(!process.argv[2]||process.env.AUTO)assert.equal((await state())[0],expected)
 await ctx.setOffline(true);await p.close();const q=await ctx.newPage();await q.goto(url)
 assert.equal(await q.evaluate(()=>document.documentElement.dataset.release),expected)
 console.log('Offline relaunch passed',expected)
 }catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close()}
})
