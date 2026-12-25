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
  // Advance physics at a fixed cadence. Only render the frames being recorded.
  await page.evaluate(()=>{window.requestAnimationFrame=()=>0})
  await page.setContent(fs.readFileSync(path.join(__dirname,'dist/Meridian-V.html'),'utf8'))
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{
   window.walkUntil=(axis,target)=>{
    yaw=0
    const sign=Math.sign(target-eye[axis])
    const key=axis==='x'?(sign>0?'KeyD':'KeyA'):(sign>0?'KeyS':'KeyW')
    keys[key]=1
    for(let i=0;i<400&&sign*(target-eye[axis])>.032;i++)walk(1/60)
    delete keys[key]
    if(Math.abs(eye[axis]-target)>.04||!valid(eye.x,eye.z))throw Error('Blocked at '+eye.toArray()+' toward '+axis+target)
   }
   walkUntil('z',3.74)
   walkUntil('x',5)
   walkUntil('z',-1.9)
   walkUntil('z',3.74)
   walkUntil('x',-5.1)
   walkUntil('z',-1.24)
  })
  for(const side of [1,2]){
   if(side===2)await page.evaluate(()=>{
    walkUntil('z',-2.55)
    walkUntil('x',0)
    walkUntil('z',-3.6)
    walkUntil('z',-2.55)
    walkUntil('x',-2.6)
   })
   const pos=await page.evaluate(()=>{
    scene.updateMatrixWorld(true)
    const p=grip(controls.find(c=>c.id==='weight3')),d=p.clone().sub(eye)
    yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
    view(0);cam.updateMatrixWorld()
    return project(p).toArray()
   })
   // A small thumb wobble must still select the station.
   const finger=(type,point)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{x:point[0],y:point[1],id:1}]:[]})
   await finger('touchStart',pos)
   await finger('touchMove',[pos[0]+8,pos[1]+2])
   await finger('touchEnd')
   await page.evaluate(()=>{
    for(let i=0;i<30;i++)view(1/60)
    cam.updateMatrixWorld()
    if(inspection?.station!==0||cam.getWorldDirection(V()).z>-.99999)throw Error('Angled inspection '+inspection?.station)
    for(const c of controls.filter(c=>c.station===0)){
     const {x,y}=project(grip(c))
     if(x<10||x>innerWidth-10||y<10||y>innerHeight-10)throw Error('Clipped '+c.id)
    }
   })
   // Touch just beyond the rack weight, without selecting its neighbour.
   const weight=await page.evaluate(()=>project(grip(controls.find(c=>c.id==='weight3'))).toArray())
   await finger('touchStart',[weight[0],weight[1]-25])
   assert.equal(await page.evaluate(()=>drag?.c?.id),'weight3')
   await finger('touchEnd')
   await page.locator('#back').tap()
   await page.evaluate(()=>{for(let i=0;i<60;i++)view(1/60)})
  }
  assert.deepEqual(errors,[])
  console.log('Both aisles, opposite approaches, touch focus and rack framing passed')
  await page.evaluate(()=>{
   walkUntil('z',-2.52)
   walkUntil('x',2.3)
   walkUntil('z',-1.75)
   walkUntil('x',6.55)
   const p=grip(controls.find(c=>c.id==='dieRear')),d=p.clone().sub(eye)
   yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
   view(0);cam.updateMatrixWorld()
  })
  const point=id=>page.evaluate(id=>project(grip(controls.find(c=>c.id===id))).toArray(),id)
  await page.touchscreen.tap(...await point('dieRear'))
  async function settle(label){
   const frame=await page.evaluate(render=>{
    for(let i=0;i<30;i++){specs[2].tick(1/60);view(1/60)}
    scene.updateMatrixWorld(true);cam.updateMatrixWorld()
    if(inspection?.station!==2||cam.getWorldDirection(V()).y>-.8)throw Error('Missing overhead clamp view')
    if(render){renderer.render(scene,cam);return canvas.toDataURL('image/jpeg',.92).split(',')[1]}
   },!!shots)
   if(frame)fs.writeFileSync(path.join(shots,label+'.jpg'),Buffer.from(frame,'base64'))
  }
  await settle('locked')
  for(const face of ['Crucible','Clamps']){
   await page.locator('#workFace').tap()
   await page.waitForFunction(f=>inspection?.face===f,face,{polling:50,timeout:3000})
   await page.evaluate(()=>{for(let i=0;i<30;i++)view(1/60)})
  }
  for(const [id,target] of [['dieRear',1.48],['dieFront',-1.48],['dieSlide',0],['dieRear',0],['dieFront',0]]){
   const touch=(type,p)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1],id:1}]:[]})
   await touch('touchStart',await point(id))
   assert.equal(await page.evaluate(()=>drag?.c?.id),id)
   const pts=await page.evaluate(target=>{
    const d=drag,p=new T.Vector2(d.x,d.y)
    return Array.from({length:12},(_,i)=>{
     const delta=(target-d.value)*(i+1)/12
     if(d.c.kind==='pull')return p.clone().addScaledVector(d.direction,delta).toArray()
     return project(d.center.clone().add(angleVec(d,d.x,d.y).multiplyScalar(.292).applyAxisAngle(d.axis,delta))).toArray()
    })
   },target)
   for(const p of pts)await touch('touchMove',p)
   await touch('touchEnd')
   await settle(id+target)
   assert.equal(await page.evaluate(id=>S[id],id),target)
  }
  assert.deepEqual(errors,[])
  console.log('Both foundry cams, slide and re-lock passed in one touch view')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
