'use strict'
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:667,height:320}})
  p.setDefaultTimeout(5000)
  await p.addInitScript(()=>{
   const connect=AudioNode.prototype.connect
   window.outputs=[]
   AudioNode.prototype.connect=function(to,...args){
    if(to===this.context.destination)outputs.push(this)
    return connect.call(this,to,...args)
   }
  })
  await p.route('https://sound.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('dist/Upper-Gallery.html')}))
  await p.goto('https://sound.test/?probe')
  const g=p.locator('#shVolume'),c=await p.context().newCDPSession(p)
  const {x,y,width,height}=await g.boundingBox()
  const event=(type,u)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:u==null?[]:[{id:1,x:x+u*width,y:y+height/2}]})
  const pose=()=>p.evaluate(()=>hallProbe().pose)
  const start=await pose()
  await event('touchStart',.91);await event('touchMove',.67);await event('touchMove',.42);await event('touchEnd')
  const val=+(await g.inputValue())
  assert(val>30&&val<48,'Volume '+val)
  assert.deepEqual(await pose(),start)
  await p.waitForTimeout(200)
  const gain=await p.evaluate(()=>outputs[0].gain.value)
  assert(Math.abs(gain-(val/100)**2)<.002)
  await p.locator('#shMute').tap();await p.locator('#shMute').tap()
  assert.equal(+(await g.inputValue()),val)
  await p.reload()
  assert.equal(+(await g.inputValue()),val)
  await p.touchscreen.tap(x+2,y+22)
  assert.equal(await g.inputValue(),'0')
  await p.waitForTimeout(200)
  assert((await p.evaluate(()=>outputs[0].gain.value))<.0001)
  await p.touchscreen.tap(x+width-2,y+22)
  assert.equal(await g.inputValue(),'100')
  console.log('Touch fader, master gain, camera isolation, mute, reload, zero and maximum passed')
 }finally{await b.close()}
})()
