const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.route('https://meridian.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('dist/'+r.request().url().split('/').pop())}))
 await p.goto('https://meridian.test/Meridian-II-study.html')
 await p.evaluate(()=>{
  for(let i=0;i<27;i++){
   const parts=[Math.floor(i/9),Math.floor(i/3)%3,i%3],incident=predictBuild(...parts)
   const state={massRadius:parts[0],springSeat:parts[1],coolingPath:parts[2],incident,cycle:0,
    era:'home',outcome:incident.outcome,evidence:true,witnessed:true,records:[{...incident,witnessed:true,cycle:0}]}
   if(planChapter(state)?.routeId==='SH'){
    details(makeSlot('Test','story',state));break
   }
  }
 })
 const parent=await p.evaluate(()=>localStorage.getItem(ledgerKey))
 await p.getByText('Chapter II · The Sounding House',{exact:true}).click({timeout:30000})
 await p.frameLocator('iframe').locator('#back').click({timeout:30000})
 assert.equal(await p.evaluate(()=>localStorage.getItem(ledgerKey)),parent)
 await p.goto('https://meridian.test/Sounding-House.html')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('meridian.II.SH.study')))
 const cdp=await p.context().newCDPSession(p)
 const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 for(const [width,height] of [[667,320],[915,370],[1280,575],[844,390]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(350)
  await p.touchscreen.tap(width/2-height*.15,height/2)
  await p.waitForTimeout(1800)
  const k=height/4.04* .99
  const point=a=>({x:width/2+k*(1.51*Math.cos(a)-.65),y:height/2-k*1.51*Math.sin(a)})
  for(const a of [-1.35,1.35])assert(point(a).y>22&&point(a).y<height-22)
  const start=point((await state()).shoe)
  await send('touchStart',start)
  await send('touchStart',start,{x:100,y:100})
  await send('touchMove',point(.8),{x:100,y:100})
  await send('touchEnd')
  assert.equal((await state()).shoe,0)
  await send('touchStart',start)
  await send('touchMove',point(1.32));await send('touchEnd')
  assert((await state()).shoe>1.23)
  await send('touchStart',point((await state()).shoe))
  await send('touchMove',point(0));await send('touchEnd')
  assert(Math.abs((await state()).shoe)<.04)
  if(width!==844){
   await p.evaluate(()=>localStorage.removeItem('meridian.II.SH.study'))
   await p.reload()
  }
 }
 await p.screenshot({path:'/tmp/sh.png'})
 const shoot=()=>p.touchscreen.tap(132,195)
 await shoot()
 assert.equal((await state()).complete,false)
 await p.waitForTimeout(4000)
 const a=await state()
 const hit=x=>({x:422+95.5*(1.51*Math.cos(x)-.65),y:195-95.5*1.51*Math.sin(x)})
 await send('touchStart',hit(a.shoe))
 await send('touchMove',hit(.52));await send('touchEnd')
 await shoot()
 assert.equal((await state()).complete,true)
 await p.locator('#skip').tap({timeout:4000})
 await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('meridian.II.SH.study')).pendingReveal)
 const finish=await state()
 await p.reload()
 assert.deepEqual(await state(),finish)
 assert.deepEqual(errors,[])
 console.log('Child entry, touch, four sizes, interrupted grip, recording, skip, reload passed')
 }finally{await browser.close()}
})()
