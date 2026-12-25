'use strict'
// Only the walking pose is staged here. gallery-touch covers the entire trip.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  for(const [width,height] of [[667,320],[390,844],[1024,768],[1280,575]]){
   const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width,height}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('https://hall.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('dist/Upper-Gallery.html')}))
   if(width===667)await p.addInitScript(()=>{window.AudioContext=class{constructor(){throw Error('Audio unavailable')}}})
   await p.goto('https://hall.test/?probe')
   const key='meridian.II.upper.study.1'
   await p.evaluate(({key,lower})=>{
    const data={version:1,lower,hall:{...Gallery.start(),x:3,z:3.6},mechanisms:{
     'SH-01':checkpoint({getItem:()=>null},'SH-01',{sourceSlot:'gallery',sourceCycle:0,routeId:'SH',routeVersion:1}).state,
     'SH-02':Archive.initial()}}
    localStorage.setItem(key,JSON.stringify(data))
   },{key,lower:{...require('./lower.js').fresh(),floor:1,revision:1}})
   await p.reload()
   await p.touchscreen.tap(width/2,height/2)
   const f=p.frameLocator('iframe')
   await f.locator('#back').waitFor({timeout:5000})
   const w=Math.max(width,height),h=Math.min(width,height),k=Math.min(w/1000,h/600)
   function pos(x,y){
    const u=w/2+k*(x-500),v=h/2+k*(y-300)
    return w===width?[u,v]:[width-v,u]
   }
   await p.waitForTimeout(250)
   const c=await p.context().newCDPSession(p)
   async function send(type,x,y){
    const [a,b]=pos(x,y)
    await c.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:a,y:b,id:1}]:[]})
   }
   for(const end of ['touchCancel','touchEnd']){
    await send('touchStart',320,245);await send('touchMove',320,218);await send('touchMove',320,186);await send(end)
    const v=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).lower.ear.bend[0],key)
    assert(end==='touchCancel'?v===48:v>90)
   }
   await p.touchscreen.tap(...pos(860,514))
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).lower.ear.paper>1,key,{timeout:3000})
   await f.locator('#back').tap()
   await p.waitForFunction(()=>!hallProbe().active&&!hallProbe().arc,null,{timeout:3500})
   assert.deepEqual(errors,[])
   console.log(width,height,'focus, cancel, bend, crank and exit passed')
   await p.close()
  }
 }finally{await b.close()}
})()
