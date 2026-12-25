'use strict'
// Run REVERSE=1 PROOF_PATH=/tmp/ready06 node chapter2/gallery-touch.cjs
// to capture the actual pre-return standalone checkpoint. Stage only the pose.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const key='meridian.II.upper.study.1',origin='https://return.test'
const capture=new Map(JSON.parse(fs.readFileSync(process.env.PROOF_PATH||'/tmp/ready06','utf8')))
const checkpoint=JSON.parse(capture.get(key))
assert(checkpoint.lower.ear.relief&&!checkpoint.lower.floor&&!checkpoint.lower.pod)
Object.assign(checkpoint.hall,{x:0,z:5.6,yaw:Math.PI})
const html=fs.readFileSync('dist/Upper-Gallery.html')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  for(const [width,height] of process.env.FAULTS?[[844,390],[915,370]]:[[390,844],[667,320],[932,430],[1280,575],[1024,768]]){
   const p=await b.newPage({hasTouch:true,isMobile:true,offline:true,viewport:{width,height},
    storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(checkpoint)}]}]}})
   p.setDefaultTimeout(7000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(origin+'/**',r=>r.fulfill({contentType:'text/html',body:html}))
   await p.goto(origin+'/?probe')
   const w=Math.max(width,height),h=Math.min(width,height),k=Math.min(w/1000,h/600)
   function pos(x,y){
    const u=w/2+k*(x-500),v=h/2+k*(y-300)
    const pair=w===width?[u,v]:[width-v,u]
    assert(pair[0]>=0&&pair[0]<width&&pair[1]>=0&&pair[1]<height)
    return pair
   }
   const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).lower.pod,key)
   const client=await p.context().newCDPSession(p)
   const send=(type,...coords)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map((pair,i)=>{
    const [x,y]=pos(...pair);return {x,y,id:i+1}
   })})
   const f=p.frameLocator('iframe')
   const button=async id=>{
    const el=f.locator('#'+id)
    await el.waitFor()
    // Read the face-local
    // CSS box and turn its centre onto the actual glass in portrait.
    const {x,y,width:W,height:H}=await el.evaluate(n=>n.getBoundingClientRect().toJSON())
    assert(W>=44&&H>=44)
    assert(x>=0&&x+W<=w&&y>=0&&y+H<=h)
    if(id==='skip'){
     const u=x+W/2,v=y+H/2
     await p.waitForTimeout(200)
     await p.touchscreen.tap(...(w===width?[u,v]:[width-v,u]))
     await el.waitFor({state:"hidden",timeout:1500})
    }
   }
   await p.touchscreen.tap(width/2,height/2)
   await button('back')
   const frame=p.frames()[1]
   await frame.evaluate(()=>{
    window.touches=[]
    document.addEventListener('pointerdown',e=>touches.push(e.pointerType==='touch'&&e.isTrusted),true)
   })
   const check=async phase=>{
    assert.equal(p.frames()[1],frame)
    assert.equal(await p.evaluate(()=>hallProbe().active),'pod')
    assert.equal((await state())?.phase||'dock',phase)
    assert.equal(await p.evaluate(()=>visualViewport.scale),1)
   }
   const drag=async(x,y,u,v)=>{
    await send('touchStart',[x,y])
    for(let n=1;n<=5;n++)await send('touchMove',[x+(u-x)*n/5,y+(v-y)*n/5])
    await send('touchEnd')
   }
   await check('dock')
   const initial=await state()
   await send('touchStart',[500,420]);await send('touchMove',[500,340])
   await send('touchStart',[500,340],[760,340])
   await send('touchMove',[500,112],[800,370]);await send('touchEnd')
   await check('dock');assert.deepEqual(await state(),initial)
   await drag(500,420,500,112)
   await check('dock')
   assert.equal((await state()).canopy,1);assert.equal((await state()).wrap,0)
   await drag(280,315,555,315)
   await check('dock')
   assert.equal((await state()).wrap,1);assert.equal((await state()).lever,0)
   if(width===844){
    const before=await state()
    await p.evaluate(()=>{
     Storage.prototype.setItem=()=>{throw new DOMException('Quota exceeded','QuotaExceededError')}
    })
    await drag(790,222,790,412)
    await check('dock');assert.deepEqual(await state(),before)
    await f.locator('output').waitFor()
    await p.reload()
    await p.touchscreen.tap(width/2,height/2)
    await button('back')
    assert.deepEqual(await state(),before)
    await drag(790,222,790,412)
    assert.equal((await state()).phase,'flight')
    assert.deepEqual(errors,[])
    console.log('Failed departure write stayed docked, cold load and retry passed')
    await p.close()
    continue
   }
   await drag(790,222,790,412)
   await check('flight')
   await button('skip')
   await check('house')
   assert.equal((await state()).object,0)
   await drag(330,400,330,220)
   await check('ring')
   if(width===915)await frame.evaluate(()=>{
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...a){
     window.callSample={duration:this.buffer.duration,energy:this.buffer.getChannelData(0).reduce((s,x)=>s+x*x,0)}
     return start.apply(this,a)
    }
   })
   await p.touchscreen.tap(...pos(746,277));await check('call')
   if(width===915){
    await frame.waitForFunction(()=>window.callSample?.energy>1&&callSample.duration>3)
    await frame.locator('#sound').tap()
    await frame.locator('#sound').tap()
    await check('call')
    console.log('Telephone sample started with nonzero energy, mute and unmute stayed in call')
   }
   await button('skip')
   await check('end')
   assert(await frame.evaluate(()=>touches.length>=9&&touches.every(Boolean)))
   const final=await state()
   await p.reload()
   await f.locator('canvas').waitFor()
   assert.equal(await p.evaluate(()=>hallProbe().active),'pod')
   assert.deepEqual(await state(),final)
   assert.deepEqual(errors,[])
   console.log(width,height,'continuous focus, two-finger cancellation, full travel, both skips and end reload passed')
   await p.close()
  }
 }finally{await b.close()}
})()
