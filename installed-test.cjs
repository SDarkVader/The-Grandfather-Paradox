const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
p.setDefaultTimeout(25000)
const errors=[];p.on('pageerror',e=>errors.push(e.stack))
await p.addInitScript(()=>{
 Object.defineProperty(navigator,'standalone',{value:true})
 screen.orientation.lock=async mode=>{window.requested=mode;throw Error('Unavailable')}
 if(window!==top)window.requestAnimationFrame=()=>0
})
await p.route('http://127.0.0.1:43993/**',r=>r.fulfill({path:process.cwd()+'/index.html',contentType:'text/html'}));await p.goto('http://127.0.0.1:43993/')
assert.equal(await p.evaluate(()=>window.requested),'landscape')
const session=await p.context().newCDPSession(p)
await p.evaluate(()=>window.launchToken=94)
for(const [width,height] of [[568,320],[844,390],[932,430],[390,844]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(150)
 const pull=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:width*.52,y}]})
 await pull('touchStart',height*.16)
 for(let i=1;i<=10;i++){await p.waitForTimeout(32);await pull('touchMove',height*(.16+i*.06))}
 await p.waitForTimeout(120)
 await pull('touchEnd',0)
 await p.waitForTimeout(180)
 assert(await p.evaluate(()=>{
   const root=document.scrollingElement,box=document.querySelector('#landing').getBoundingClientRect()
   return window.launchToken===94&&scrollY===0&&scrollX===0&&root.scrollHeight<=innerHeight+1&&root.scrollWidth<=innerWidth+1&&
    getComputedStyle(root).overscrollBehaviorY==='none'&&Math.abs(box.top)<1&&Math.abs(box.left)<1&&
    Math.abs(box.width-innerWidth)<1&&Math.abs(box.height-innerHeight)<1
 }), 'Stationary launch at '+width+' x '+height)
}
console.log('Opening fits and stays put through four downward swipes')
await session.detach()
await p.locator('#play').tap()
await p.waitForTimeout(350)
assert(await p.getByText('Start at the workbench',{exact:true}).isVisible())
await p.getByText('Start at the workbench',{exact:true}).tap()
await p.locator('#loading').waitFor({state:'hidden',timeout:90000})
const f=p.frames()[1]
console.log(await f.evaluate('[innerWidth,innerHeight,sightline().label]'))
assert(await f.evaluate('innerWidth>innerHeight'))
assert(await f.evaluate("S.seatFit&&S.cs===1.25&&S.chair===1.06&&!validControl(controls.find(c=>c.id==='seatback'))&&scene.getObjectByName('Pilot guide ends').position.z===0"))
const tap=async sel=>{let [x,y]=await f.locator(sel).evaluate(n=>{let r=n.getBoundingClientRect();return [innerHeight-r.y-r.height/2,r.x+r.width/2]});await p.touchscreen.tap(x,y)}
await tap('#notes')
await f.locator('#info').waitFor()
assert(await f.evaluate('document.getElementById("info").offsetWidth===innerWidth'))
assert.equal(await f.locator('#reports,[data-leaf=reports]').count(),0)
await tap('[data-leaf=entries]');assert(await f.locator('#entries').isVisible());await tap('[data-leaf=entry]');assert(await f.locator('#entry').isVisible())
await tap('#close')
assert(await f.locator('#info').isHidden())
await p.setViewportSize({width:844,height:390})
await f.locator('#marks').tap()
assert(await f.evaluate("!cueMark.hidden&&$('dots').textContent===''"))
const gesture=await p.context().newCDPSession(p)
const fingers=(type,...points)=>gesture.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))})
async function spread(reverse){
 const measure=()=>f.evaluate("view(1/60);[...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov,zoom,inspection?.station,S.slugL,S.slugR,S.springSeat,S.coolingPath]")
 const before=await measure()
 await fingers('touchStart',[320,160,1])
 await fingers('touchStart',[320,160,1],[510,165,2])
 await fingers('touchMove',[130,150,1],[700,195,2])
 await fingers('touchEnd')
 await fingers('touchStart',[380,170,1],[490,175,2])
 await fingers('touchMove',[240,175,1],[620,175,2])
 await fingers('touchMove',reverse?[240,175,1]:[620,175,2])
 await fingers('touchMove',reverse?[130,150,1]:[710,190,2])
 await fingers('touchEnd')
 await p.waitForTimeout(120)
 {const after=await measure();assert.deepEqual(after.slice(0,7),before.slice(0,7));assert.notEqual(after[8],before[8])}
 assert.equal(await p.evaluate(()=>visualViewport.scale),1)
 assert(await f.evaluate('!pinch&&!drag&&!touches.size'))
}
await spread(false)
await f.evaluate('zoom=1;focusZoom=1;view(1/30)')
const gripPoint=await f.evaluate("project(grip(controls.find(c=>c.id==='slugL'))).toArray()")
await p.touchscreen.tap(...gripPoint)
const pose=()=>f.evaluate('[...eye.toArray(),yaw,pitch,zoom]')
await f.evaluate('for(let i=0;i<20;i++)view(1/30)')
assert(await f.evaluate("inspection?.station===window.assemblyIndex&&S.slugL===-1&&!$('pad').hidden&&!$('back').hidden&&!$('wide').hidden"))
await spread(true)
await f.evaluate('zoom=1;focusZoom=1;view(1/30)')
for(const [width,height] of [[1280,575],[915,370],[667,320],[844,390]]){
 await p.setViewportSize({width,height})
 await f.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height],{polling:100})
 const clipped=await f.evaluate(`view(.5);controls.filter(c=>selectable(c)).filter(c=>{
 const {x,y}=project(grip(c))
 return x<22||x>innerWidth-22||y<22||y>innerHeight-22
 }).map(c=>c.id)`)
 assert.deepEqual(clipped,[])
}
console.log('Two-finger spread, remaining finger, page scale and four landscape press sizes passed')
const locked=await pose()
const input=await p.context().newCDPSession(p)
const touch=(type,...points)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id:id+1}))})
await touch('touchStart',[80,90])
await touch('touchMove',[180,250])
await touch('touchStart',[180,250],[730,130])
await touch('touchMove',[350,170],[490,140])
await touch('touchEnd')
await p.touchscreen.tap(810,354)
await p.touchscreen.tap(810,354)
await f.evaluate("canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:420,bubbles:true,cancelable:true}))")
assert((await pose())[5]<locked[5])
await p.keyboard.press('Escape')
assert(await f.evaluate('!inspection&&!walkTo&&!drag&&!pinch&&!$(\'pad\').hidden'))
assert(await f.evaluate("!inspection&&!$('pad').hidden"))
console.log('Grip selection, misses, two fingers, floor double tap, wheel, keys and arrow passed')
assert.deepEqual(errors,[])
console.log('Installed fallback, rotated touch, journal and station cue passed')
}finally{await b.close()}
})()
