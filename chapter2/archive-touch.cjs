'use strict'
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),A=require('./archive.js'),{plan}=require('./archive-graph.cjs')
const file='dist/Recording-Archive.html',key='meridian.II.SH02.study.v1'
const native=!!process.env.NATIVE_STORAGE
const sizes=[[667,320],[844,390],[915,370],[932,430],[1280,575],[1024,768]]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 try{
 let p,cdp,context,errors=[],viewport={width:667,height:320}
 const raw=()=>p.evaluate(k=>localStorage.getItem(k),key)
 const state=async()=>A.restore(await raw())
 const probe=()=>p.evaluate(()=>projection())
 const settle=async face=>{
  await p.waitForFunction(f=>window.projection&&projection().settled&&projection().face===f,face,{timeout:6500}).catch(async e=>{
   console.error('Unsettled',await p.evaluate(()=>[projection().face,projection().settled,document.querySelector('output').textContent,document.activeElement.tagName]))
   throw e
  })
 }
 async function open(restart=false){
  const saved=restart?await raw():null
  if(!restart){
   if(context)await context.close()
   context=await browser.newContext({hasTouch:true,isMobile:true,viewport})
   await context.setOffline(true)
  }else await p.close()
  p=await context.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{if(!errors.length)console.error(e.stack.slice(0,350));errors.push(e.message)})
  cdp=await context.newCDPSession(p)
  if(native){
   const url=require('node:url').pathToFileURL(require('node:path').resolve(file))
   await p.goto(url.href+'?probe')
  }else{
   // Opaque about:blank has no origin storage. Recreate a document with
   // the exact last written byte string, never a hand-authored checkpoint.
   await p.evaluate(([key,value])=>{
    const m=new Map([[key,value]])
    Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}})
    window.archiveProbe=true
   },[key,saved])
   await p.setContent(fs.readFileSync(file,'utf8'))
  }
  await p.evaluate(()=>{
   window.trusted=[]
   document.addEventListener('pointerdown',e=>trusted.push(e.isTrusted&&e.pointerType==='touch'),true)
  })
  if(restart)assert.equal(await raw(),saved)
  await settle((await state()).pendingReveal?'rack':'')
 }
 const send=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))})
 const start=(...a)=>send('touchStart',...a),move=(...a)=>send('touchMove',...a),end=()=>send('touchEnd')
 const grip=async id=>{
  const g=(await probe()).grips.find(g=>g.id===id)
  assert(g,'Missing projected control')
  return g
 }
 async function bounds(){
  const {grips}=await probe()
  const w=Math.max(viewport.width,viewport.height),h=Math.min(viewport.width,viewport.height)
  for(const {xy:[x,y],r} of grips)assert(r>=22&&Math.min(x,y,w-x,h-y)>=22)
 }
 const btn=async id=>{await p.locator('#'+id).tap()}
 async function select(face,drift=false){
  const {xy}=await grip(face)
  if(drift){await start(xy);await move([xy[0]+7,xy[1]+3]);await end()}
  else await p.touchscreen.tap(...xy)
  await settle(face);await bounds()
 }
 async function back(){await btn('back');await settle('')}
 async function toggle(to){await btn('switch');await settle(to);await bounds()}
 async function slide(id,dx,dy,steps=3,cancel=false){
  const {xy:[x,y]}=await grip(id),{k,centre}=await probe()
  await start([x,y])
  for(let j=1;j<=steps;j++)await move([x+dx*k*j/steps,y+dy*k*j/steps])
  assert.deepEqual((await probe()).centre,centre)
  await send(cancel?'touchCancel':'touchEnd')
 }
 async function swing(id,arc){
  const {xy:[x,y],pivot:[u,v]}=await grip(id)
  await start([x,y])
  for(let i=1;i<=9;i++){
   const a=arc*i/9,c=Math.cos(a),s=Math.sin(a)
   await move([u+c*(x-u)-s*(y-v),v+s*(x-u)+c*(y-v)])
  }
  await end()
 }
 async function find(part){
  await select(part)
  assert(!(await probe()).grips.some(g=>g.id==='pull'))
  if(part==='liner'){await swing('cover',Math.PI*1.01);await slide('pull',0,.85)}
  else{await slide('cover',0,1.45);await swing('pull',Math.PI*.52)}
  assert.equal((await state()).parts[part].owner,'carried')
  assert.equal((await probe()).grips.length,0)
  await back()
 }
 async function checkpoints(){
  await open();await btn('sound')
  const g=(await grip('rack')).xy
  await start(g);await send('touchCancel')
  assert.equal((await probe()).face,'')
  await btn('prev');await settle('')
  await select('rack',true)
  const before=await raw()
  await p.touchscreen.tap(327,32)
  assert.equal(await raw(),before)
  assert.equal((await probe()).face,'rack')
  if(process.env.PROOF)await p.screenshot({path:'chapter2/proof/rack.png'})
  for(const [width,height] of sizes){
   viewport={width,height};await p.setViewportSize(viewport);await p.waitForTimeout(160);await bounds()
   assert.equal((await probe()).grips.length,5)
   assert(await p.evaluate(()=>{
    const {k,centre}=projection()
    const w=document.querySelector('main').clientWidth,h=document.querySelector('main').clientHeight
    // Full swept elevation including the farthest winding bail.
    return w/2+k*(-2.32-centre[0])>=0&&w/2+k*(3.17-centre[0])<=w&&h/2>k*1.29
   }))
   const xy=(await grip(A.voice)).xy,second=[width*.7,height*.51]
   await start(xy);await start(xy,second);await move([xy[0]+57,xy[1]],second);await end()
   await p.waitForTimeout(130)
   assert.equal(await raw(),before)
   assert.equal(await p.evaluate(()=>visualViewport.scale),1)
  }
  viewport={width:320,height:667};await p.setViewportSize(viewport);await p.waitForTimeout(180)
  const {xy:[x,y]}=await grip(A.voice)
  await start([320-y,x]);await move([320-y,x+10]);await send('touchCancel')
  assert((await state()).dog.travel>0)
  viewport={width:667,height:320};await p.setViewportSize(viewport);await p.waitForTimeout(180)
  await slide(A.voice,-.5,0)
  assert(!(await state()).dog)
  const xy=(await grip(A.voice)).xy
  await p.evaluate(()=>document.querySelector('canvas').addEventListener('pointermove',e=>e.target.releasePointerCapture(e.pointerId),{once:true}))
  await start(xy);await move([xy[0]+14,xy[1]]);await move([xy[0]+55,xy[1]]);await end()
  assert((await state()).dog.travel<.25)
  await slide(A.voice,-.6,0)
  await slide(A.voice,.9,0)
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).dog?.spring===0,key)
  assert(A.contact(await state()))
  if(process.env.PROOF)await p.screenshot({path:'chapter2/proof/contact.png'})
  await open(true);await select('rack')
  assert(A.contact(await state()))
  await slide(A.voice,-.9,0)
  assert(!(await state()).dog)
  await back();await btn('next');await settle('')
  await find('keeper')
  await select('bed');await slide('keeper',0,1.38)
  await back();await find('liner')
  await btn('journal');assert((await p.locator('#book').innerText()).includes('in hand'));await btn('close')
  await select('bed');await slide('liner',0,-.5)
  await open(true);await select('bed');await slide('liner',0,-1)
  const done=await state();assert(A.parts.every(q=>A.mounted(done,q)))
  await toggle('rack')
  console.log('Six landscape sizes, portrait, drift, cancel, dual touch, lost capture, blocked retreat, mounts and fresh document passed')
 }
 async function finish(skip){
  const {centre}=await probe()
  const turns=plan(await state())
  for(const {id,axis:[x,y]} of turns){
   await bounds()
   await slide(id,x*1.3,y*1.3)
   assert.equal((await state()).dog,null)
   assert.deepEqual((await probe()).centre,centre)
  }
  assert(await p.evaluate(()=>trusted.length>0&&trusted.every(Boolean)))
  const won=await state()
  assert(won.pendingReveal&&won.event)
  await p.touchscreen.tap(330,170)
  assert.deepEqual(await state(),won)
  if(skip){await open(true);await btn('skip')}
  await p.waitForFunction(k=>!JSON.parse(localStorage.getItem(k)).pendingReveal,key,{timeout:12000})
  const result=await state()
  const checkMotion=async()=>{
   const frame=()=>p.evaluate(([x,y])=>{
    const canvas=document.querySelector('canvas'),{k,centre}=projection()
    const w=canvas.width,h=canvas.height
    const pixels=canvas.getContext('2d').getImageData(w/2+k*(x-centre[0]-.36),h/2+k*(y-centre[1]-.36),k*.72,k*.72)
    return pixels.data.join()
   },A.nodes[7])
   const a=await frame();await p.waitForTimeout(350);assert(a!==await frame())
  }
  await checkMotion()
  await open(true);await select('rack');await checkMotion()
  assert.deepEqual(await state(),result)
  assert((await p.evaluate(()=>trusted.length>0&&trusted.every(Boolean))))
  assert.equal((await probe()).grips.length,0)
  return {...result,revision:0}
 }
 await checkpoints()
 const a=await finish(true)
 console.log('East approach, uninterrupted rack, pending reveal restart and Skip passed')
 viewport={width:844,height:390};await open();await btn('sound')
 await find('liner');await find('keeper')
 await select('rack');await toggle('bed')
 await slide('liner',0,-1.36);await slide('keeper',0,1.36)
 await toggle('rack')
 const b=await finish(false)
 assert.deepEqual(a,b);assert.deepEqual(errors,[])
 console.log('Reverse order, both carried, muted continuous attempt, normal reveal, motion and state parity passed')
 console.log(native?'Native file storage':'Offline setContent / opaque-origin memory storage adapter')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.split('\n')[0],e.stack.split('\n').filter(l=>l.includes('archive-touch.cjs')).join(' '));process.exitCode=1})
