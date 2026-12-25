// python3 pack.py && MERIDIAN_SHOTS=/tmp/pump node pump-test.cjs
// Play the standalone edition from an empty rack. The only inputs to puzzle
// controls are trusted Chromium touch events. The camera uses valid floor poses.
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
   window.fingers=[]
   canvas.addEventListener('pointerdown',e=>fingers.push(e.isTrusted&&e.pointerType==='touch'))
  })
  async function advance(seconds=.4){
   await page.evaluate(seconds=>{
    const n=Math.ceil(seconds*30),dt=seconds/n
    for(let i=0;i<n;i++){
     clock+=dt
     for(const spec of specs)spec.tick(dt)
     tickTime(dt);tickHall(dt);view(dt)
    }
    scene.updateMatrixWorld(true)
   },seconds)
  }
  async function stand(x,z,a,b,c){
    if(await page.evaluate(()=>!!inspection)){
      await page.locator('#back').tap()
      assert(await page.evaluate(()=>!inspection),'Back did not exit inspection')
      await advance(.86)
    }
   await page.evaluate(([x,z,a,b,c])=>{
    if(!valid(x,z))throw Error('Invalid floor pose')
    eye.set(x,1.68,z)
    const d=V(a,b,c).sub(eye)
    yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
    look=null;zoom=1;view(0)
   },[x,z,a,b,c])
  }
  // Read the 3D hands and the printed counter strips independently of the
  // hydraulic state. In particular, Flow must show 14 without clipping at 12.
  async function checkDials(head,flow){
   const readings=await page.evaluate(()=>[['Head',-12,12],['Flow',0,15]].map(([name,min,max])=>{
    const hand=water.getObjectByName(name+' needle')
    const tape=water.getObjectByName(name+' counter').material.map
    const needle=(max+min)/2-hand.rotation.z*(max-min)/(1.26*pi)
    const counter=min+(1-tape.offset.y-tape.repeat.y/2)*(max-min+1)-.5
    return [needle,counter]
   }))
   for(const [i,want] of [head,flow].entries()){
    assert(readings[i].every(v=>Math.abs(v-want)<.01),'Dial '+i+' expected '+want+', read '+readings[i])
   }
  }
  async function shot(label){
   const values=await page.evaluate(()=>({pans:S.pans,head:head(),flow:flow(),trip:S.trip,feed:S.feed,stroke:S.stroke,earned:S.keelEarned,fitted:S.keelFit}))
   await checkDials(values.head,values.flow)
   console.log(label,JSON.stringify(values))
   if(shots){
    await page.evaluate(()=>frame(last+1000/30))
    await page.screenshot({path:path.join(shots,label+'.jpg'),quality:96})
   }
   return values
  }
  async function finger(type,point){
   const touchPoints=[]
   if(point){
    const [x,y]=point
    assert(x>1&&x<viewport.width-1&&y>1&&y<viewport.height-1,'Outside viewport '+point)
    touchPoints.push({x,y,id:1,force:.67,radiusX:4,radiusY:4})
   }
   await input.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  async function dragPart(id,value){
   const start=await page.evaluate(id=>{
    const control=controls.find(c=>c.id===id)
    // Contact the red end of the fork, away from its pivot.
    let at=grip(control)
    if(id==='feed')at=origin(control).add(V(0,.323,0).applyAxisAngle(V(0,0,1),control.get()))
    return project(at).toArray()
   },id)
   if(!await page.evaluate(()=>!!inspection)){
     await finger('touchStart',start);await finger('touchEnd');await advance(.48)
     assert(await page.evaluate(()=>!!inspection))
     return dragPart(id,value)
   }
   await finger('touchStart',start)
   assert.equal(await page.evaluate(()=>drag?.c?.id),id,'Touch at '+start)
   const points=await page.evaluate(value=>{
    const d=drag,start=new T.Vector2(d.x,d.y)
    return Array.from({length:10},(_,i)=>{
     const t=(i+1)/10
     if(d.c.kind==='plane'){
      const end=V(...value,d.startPoint.z)
      return project(d.startPoint.clone().lerp(end,t)).toArray()
     }
     if(d.c.kind==='pull')return start.clone().addScaledVector(d.direction,(value-d.value)*t).toArray()
     const arm=angleVec(d,d.x,d.y).multiplyScalar(.323)
     arm.applyAxisAngle(d.axis,(value-d.value)*t)
     return project(d.center.clone().add(arm)).toArray()
    })
   },value)
   for(const point of points)await finger('touchMove',point)
   if(id==='weight2'&&await page.evaluate(()=>S.pans[1]===1)){
    // While the hand carries 2 across the gap, neither pan supports it.
    await advance(.3)
    await checkDials(4,12)
   }
   await finger('touchEnd')
   await advance()
  }
  async function weight(number,pan){
   const rack=-5.25+.48*(number-1)
   await dragPart('weight'+number,pan?[pan===1?-4.89:-3.69,1.84]:[rack,.65])
   assert.equal(await page.evaluate(i=>S.pans[i],number-1),pan,'Weight '+number+' did not seat')
  }
  await stand(-5.04,1.17,-4.29,2.16,-3.55)
  await advance()
  const empty=await shot('01-empty')
  assert.deepEqual(empty.pans,[0,0,0,0,0])
  assert(!empty.trip&&!empty.feed&&!empty.earned&&!empty.fitted)
  // Cross the pressure limit first. Adding return load alone cannot reseat a tripped cap.
  await weight(3,1);await weight(5,1)
  assert(await page.evaluate(()=>S.trip))
  await weight(2,1);await weight(4,2)
  await dragPart('reset',.36)
  const locked=await shot('02-overload')
  assert.deepEqual(locked.pans,[0,1,1,2,1])
  assert(locked.trip&&locked.head===6&&locked.flow===14&&!locked.earned)
  await weight(2,2)
  assert(await page.evaluate(()=>S.trip&&head()===2))
  await dragPart('reset',.36)
  const reset=await shot('03-relieved')
  assert(!reset.trip&&reset.head===2&&reset.flow===14&&!reset.feed)
  await weight(4,0)
  const ready=await shot('04-balanced')
  assert(ready.head===6&&ready.flow===10&&!ready.earned&&!ready.feed)
  await page.locator('#marks').tap()
  await page.waitForFunction(()=>!!sight,null,{polling:50,timeout:3000})
  await advance(.1)
  assert(await page.evaluate(()=>sight.i===0&&sight.spot.distanceTo(grip(controls.find(c=>c.id==='feed')))<.01&&
    !cueMark.hidden&&getComputedStyle(cueMark,'::before').backgroundColor==='rgb(255, 255, 255)'&&getComputedStyle(cueMark).opacity==='1'))
  await dragPart('feed',-1.32)
  assert(await page.evaluate(()=>S.feed&&S.stroke>0&&S.stroke<1&&!S.keelEarned))
  await advance(1.65)
  const earned=await shot('05-latch')
  assert(earned.earned&&earned.stroke===1&&!earned.fitted)
  assert(await page.evaluate(()=>hot()&&validControl(controls.find(c=>c.id==='keel'))))
  // Walking during the reveal must be ignored until the back arrow. The
  // harness sets the next valid test position in front of the ballast.
  assert(await page.evaluate(()=>!!sequence))
  await page.evaluate(()=>{keys.KeyW=1;view(.03);keys.KeyW=0})
  assert(await page.evaluate(()=>!walking&&!!inspection))
  await advance(.94)
  // Check the actual GPU output along each run in the post-stroke camera.
  async function sampleDrive(label){
   const r=await page.evaluate(()=>{
    renderer.render(scene,cam)
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const read=(x,y)=>{const q=V(x,y,-3.44).project(cam);return [Math.round((1+q.x)*w/2),Math.round((1+q.y)*h/2)]}
    const strips=[-1,1].map(side=>{
     const x=-6.58+side*.606,[u,v]=read(x,2.43),top=read(x,4.86)[1]
     const pixels=new Uint8Array(6*(top-v)*4)
     gl.readPixels(u-3,v,6,top-v,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     return Array.from(pixels)
    })
    return {strips,top:read(-6.58,5.65)[1]/h,base:read(-6.58,1.63)[1]/h,shaft:shaft.rotation.x}
   })
   assert(r.top<.98&&r.base>.05)
   if(shots)await page.screenshot({path:path.join(shots,label+'.jpg'),quality:96})
   return r
  }
  const first=await sampleDrive('05a-running')
  await advance(.85)
  const next=await sampleDrive('05b-running')
  assert(next.shaft>first.shaft+.5)
  for(const [i,strip] of first.strips.entries()){
   const changed=strip.filter((v,j)=>Math.abs(v-next.strips[i][j])>20).length/strip.length
   console.log('Rendered belt change',i,changed)
   assert(changed>.04)
  }
  await page.locator('#marks').tap()
  await page.waitForFunction(()=>!!sight,null,{polling:50,timeout:3000})
  await advance(.1)
  assert(await page.evaluate(()=>sight&&sight.i!==0&&sight.i!==assemblyIndex&&sight.i!==coreIndex))
  await stand(-3.04,4.61,-2.04,.36,1.34)
  await shot('06-ballast')
  await dragPart('keel',3.35)
  assert((await shot('07-fitted')).fitted)
  const contacts=await page.evaluate(()=>fingers)
  assert(contacts.length===12&&contacts.every(Boolean),'Expected twelve trusted touches')
  assert.deepEqual(errors,[])
  console.log('PASS Waterworks overload, recovery, governor stroke and ballast installation')
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
