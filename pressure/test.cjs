'use strict'
// node pressure/test.cjs [width] [height] [URL]
// Read-only probes supply perspective-correct touch coordinates and assertions.
const assert=require('node:assert/strict')
// Serve the repo root with python3 -m http.server 8090
const {chromium}=require('playwright')
const width=Number(process.argv[2]||960),height=Number(process.argv[3]||460)
const url=process.argv[4]||'http://127.0.0.1:8090/pressure/'
async function run(){
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
 await p.addInitScript(()=>{window.testPoint=v=>{v.project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const client=await p.context().newCDPSession(p)
 async function path(points){
   for(const [i,[x,y]] of points.entries()){
     assert(x>0&&x<width&&y>0&&y<height,'off screen '+[x,y])
     await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{id:1,x,y}]})
   }
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
 }
 const slide=([x,y],[u,v])=>path(Array.from({length:6},(_,i)=>[x+(u-x)*i/5,y+(v-y)*i/5]))
 const state=()=>p.evaluate(()=>s)
 const ready=()=>p.waitForFunction(()=>typeof arms!=='undefined'&&typeof project==='function'&&Number.isFinite(project(handle)[0]),null,{timeout:15000})
 try{
   await p.goto(url);await ready()
   await path([await p.evaluate(()=>project(arms[0].grip))])
   assert.deepEqual((await state()).travel,[0,0,0,0])
   const open=async()=>slide(...await p.evaluate(()=>[project(handle),testPoint(handle.getWorldPosition(V()).add(V(2.89,0,0)))]))
   await open()
   assert((await state()).gate<=.036,'gate opened under load')
   for(const [i,v] of [1.8,2.9,1,2.1].entries()){
     await slide(...await p.evaluate(([i,v])=>{
       const [x,y]=C.seats[i],a=-.75+v*.5
       return [project(arms[i].grip),testPoint(V(x*(2.21+.85*cos(a)),y*(.82+.85*sin(a)),.81))]
     },[i,v]))
   }
   assert(await p.evaluate(()=>C.solve(s).stable),'seal failed')
   await p.waitForFunction(()=>s.water<=.065,null,{timeout:45000})
   await open()
   assert(await p.evaluate(()=>C.clear(s)),'door travel')
   await p.waitForFunction(()=>!s.pending)
   const centre=()=>p.evaluate(()=>project(foil))
   await path([await centre()])
   assert.equal((await state()).media,null,'tap bypassed mount')
   await slide(await centre(),await p.evaluate(()=>testPoint(foil.getWorldPosition(V()).add(V(0,-1.45,0)))))
   assert.equal((await state()).media,null,'locked withdrawal')
   await path(await p.evaluate(()=>Array.from({length:11},(_,i)=>testPoint(V(.77*sin(i*pi/20),.77*cos(i*pi/20),-.54)))))
   assert.equal((await state()).media,null,'automatic collection')
   await slide(await centre(),await p.evaluate(()=>testPoint(foil.getWorldPosition(V()).add(V(0,-1.45,0)))))
   assert.equal((await state()).media?.id,'SH-03:foil:1912')
   await p.reload();await ready()
   assert.equal(await p.evaluate(()=>C.recording(s)?.mediaId),'SH-03:foil:1912')
   assert.deepEqual(errors,[])
   console.log(width+'x'+height+' touch, interlock, extraction and recovery passed')
 }catch(e){
   console.error(await state().catch(()=>null))
   await p.screenshot({path:'/tmp/pressure-failed.jpg',timeout:5000}).catch(()=>{})
   throw e
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
