const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1280,height:575},hasTouch:true,isMobile:true})
 const input=await page.context().newCDPSession(page),errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.evaluate(s=>{window.requestAnimationFrame=()=>0;window.workbench=s},{...require('./bench.json'),coreFit:true,fabricated:true,visor:1.72,inlet:6,returning:3,feed:true,stroke:1,massRadius:1,springSeat:1,coolingPath:1})
 await page.setContent(fs.readFileSync('dist/Meridian-V.html','utf8'))
 await page.evaluate(()=>{
  window.advance=(seconds=.1)=>{
   for(let i=0;i<Math.round(seconds*30);i++){clock+=1/30;for(const s of specs)s.tick(1/30);tickTime(1/30);tickHall(1/30);view(1/30)}
   scene.updateMatrixWorld(true)
  }
  eye.set(-.04,1.68,3.55);yaw=0;pitch=0;advance(.5)
  window.pt=id=>project(grip(controls.find(c=>c.id===id))).toArray()
 })
 const send=(type,point)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{x:point[0],y:point[1],id:1}]:[]})
 async function act(id,distance=0,hold=.1){
  const a=await page.evaluate(id=>pt(id),id)
  await send('touchStart',a)
  const [hit,delta]=await page.evaluate(()=>[drag?.c?.id||drag?.selection?.id,drag?.direction?.toArray()])
  assert.equal(hit,id,id+' at '+a)
  if(distance){
   const end=a.map((x,i)=>x+delta[i]*distance)
   const {width,height}=page.viewportSize()
   assert(end[0]>0&&end[0]<width&&end[1]>0&&end[1]<height,id+' outside '+end)
   for(let j=1;j<=5;j++)await send('touchMove',a.map((x,i)=>x+(end[i]-x)*j/5))
  }
  if(hold>.1)await page.evaluate(t=>advance(t),hold)
  await send('touchEnd');await page.evaluate(()=>advance(.5))
 }
 await act('enter');await act('enter')
 assert(await page.evaluate(()=>S.boarded))
 await page.evaluate(()=>renderer.render(scene,cam))
 await page.screenshot({path:'/tmp/helm.png'})
 for(const [width,height] of [[1280,575],[667,320],[1024,768]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>{window.dispatchEvent(new Event('resize'));advance()})
  if(!await page.evaluate(()=>S.boarded)){await act('enter');await act('enter')}
  console.log(width,await page.evaluate(()=>['beltL','beltR','draw','clutch'].map(pt)))
  await act('beltL',.18);await act('beltR',.18);await act('draw',.36)
  assert(await page.evaluate(()=>S.glassDraw>.337))
  await act('clutch',0,4.15)
  assert(await page.evaluate(()=>S.burst))
  await act('reseat',.09)
  assert(await page.evaluate(()=>!S.burst))
  await page.locator('#back').tap()
  await page.evaluate(()=>advance(2))
  assert(await page.evaluate(()=>!S.boarded&&!inspection))
 }
 await page.evaluate(()=>{
  S.records=[{parts:[0,0,0],outcome:'fire',hot:true,witnessed:true,shock:.4,heat:1.2,drift:.6},
             {parts:[1,1,1],outcome:'collision',late:true,witnessed:true,shock:.6,heat:.7,drift:1.1}]
 })
 await page.evaluate(()=>showNotebook())
 assert.equal(await page.locator('#reports,[data-leaf=reports]').count(),0)
 assert.doesNotMatch(await page.locator('#info').textContent(),/relay fire|signal overrun|bypass|rotor|shock|cooling|configuration/i)
 assert.equal(await page.evaluate(()=>S.records.length),2)
 console.log('Narrative journal only, underlying records preserved')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
