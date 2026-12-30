'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')

async function main(){
 const shots=process.env.MERIDIAN_SHOTS
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const viewport={width:932,height:430}
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1.5})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  const input=await page.context().newCDPSession(page)
  // Start with a free gantry but no parts. Reload after each acquisition.
  const source=fs.readFileSync(path.join(__dirname,'dist/Meridian-V.html'),'utf8')
  async function load(state){
   await page.goto('about:blank')
   await page.evaluate(state=>{window.requestAnimationFrame=()=>0;window.workbench=state},state)
   await page.setContent(source)
   await step()
  }
  async function step(){
   await page.evaluate(()=>{
    for(let i=0;i<20;i++){clock+=.033;specs[3].tick(.033);view(.033)}
    scene.updateMatrixWorld(true)
   })
  }
  const point=id=>page.evaluate(id=>project(grip(controls.find(c=>c.id===id))).toArray(),id)
  async function face(id,x,z){
   await page.evaluate(([id,x,z])=>{
    if(!valid(x,z))throw Error('Blocked approach')
    eye.set(x,1.68,z)
    const d=grip(controls.find(c=>c.id===id)).sub(eye)
    yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));view(0)
   },[id,x,z])
   await page.touchscreen.tap(...await point(id));await step()
   assert(await page.evaluate(()=>!!inspection),id)
  }
  async function pull(id,length){
   const touch=(type,p)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1],id:1}]:[]})
   const p=await point(id)
   await touch('touchStart',p)
   assert.equal(await page.evaluate(()=>drag?.c?.id),id)
   const dir=await page.evaluate(()=>drag.direction.toArray())
   for(let i=1;i<=8;i++)await touch('touchMove',p.map((v,j)=>v+dir[j]*i*length/8))
   await touch('touchEnd');await step()
  }
  let state={weightHung:true}
  for(const [cover,id,z] of [['brakeCover','brakeCam',-5.66],['haulCover','haulDog',7.09]]){
   await load(state)
   await face(cover,0,z)
   await pull(cover,.726)
   await page.touchscreen.tap(...await point(id));await step()
   assert.equal(await page.evaluate(id=>S[id],id),0)
   await pull(id+'Rack0',.12)
   await pull(id+'Rack1',id==='haulDog'?-.12:.12)

   if(shots){
    const jpg=await page.evaluate(()=>{renderer.render(scene,cam);return canvas.toDataURL('image/jpeg',.93).split(',')[1]})
    fs.writeFileSync(path.join(shots,id+'.jpg'),Buffer.from(jpg,'base64'))
   }
   await page.touchscreen.tap(...await point(id));await step()
   state=await page.evaluate(()=>JSON.parse(JSON.stringify(S)))
   assert.equal(state[id],1)
  }
  await load(state)
  await face('hoistLine',5,3.95)
  const read=()=>page.evaluate(()=>S.cable)
  const start=await read()
  await pull('hoistLine',.7);assert.equal(await read(),start)
  await page.touchscreen.tap(...await point('fithaulDog'));await step()
  await pull('hoistLine',.7);assert(await read()>start)
  const high=await read()
  assert.equal(await page.evaluate(()=>S.brakeCam),1)
  await pull('brakeLine',.7);assert(await read()<high)
  await load({...state,cast:true,ringFit:true,rimLoaded:true,rail:1.87})
  await page.evaluate(()=>{for(let i=0;i<15;i++)specs[4].tick(.033);scene.updateMatrixWorld(true)})
  await face('fitbrakeCam',-4.98,-1.39)
  await page.touchscreen.tap(...await point('fitbrakeCam'));await step()
  assert.equal(await page.evaluate(()=>S.brakeCam),2)
  assert.deepEqual(errors,[])
  console.log('Independent parts, carry through reloads, empty and fitted spindles passed')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
