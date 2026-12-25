const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
 for(const [width,height] of [[844,390],[667,320],[1280,575],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://study.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('dist/Pressure-Coffin.html')}))
  await p.goto('https://study.test/')
  const c=await p.context().newCDPSession(p),k=Math.min(width/1000,height/600)
  const pos=(x,y)=>[width/2+(x-138)*k,height/2+y*k]
  const tap=(x,y)=>p.touchscreen.tap(...pos(x,y))
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('meridian.II.pressure.study.1')))
  const send=(type,[x,y]=[])=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]})
  async function drag(x,y,u,v){
   await send('touchStart',pos(x,y))
   for(let j=1;j<=6;j++)await send('touchMove',pos(x+(u-x)*j/6,y+(v-y)*j/6))
   await send('touchEnd')
  }
  await tap(0,0);await p.locator('#back').waitFor()
  if(width===844)await p.screenshot({path:'/tmp/chamber.png'})
  await drag(77,0,390,0)
  assert((await state()).gate<.05)
  await drag(88,0,77,0)
  for(const [i,v] of [1.8,2.9,1,2.1].entries()){
    let x=i%2?115:-115,y=i<2?-244:244
    await drag(x,y,x,y-Math.sign(y)*v*28)
  }
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('meridian.II.pressure.study.1')).water<.04,null,{timeout:4500})
  await drag(77,0,393,0);assert((await state()).pending)
  await p.reload();await p.locator('#skip').waitFor({timeout:2500})
  if(width!==667)await p.locator('#skip').tap()
  await p.locator('#skip').waitFor({state:'hidden'})
  await tap(0,0);assert((await state()).media)
  await p.reload();assert((await state()).media);assert.deepEqual(errors,[])
  console.log(width,height,'passed');await p.close()
 }
 }finally{await b.close()}
})()
