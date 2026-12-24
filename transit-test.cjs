// python3 pack.py && MERIDIAN_SHOTS=/tmp/transit node transit-test.cjs
// Play the standalone edition through the Transit mechanism. The only inputs to puzzle
// controls are trusted Chromium touch events. The camera uses valid floor poses.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')

async function main(){
 const shots=process.env.MERIDIAN_SHOTS
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const viewport={width:882,height:360}
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:Number(process.env.MERIDIAN_DPR||1)})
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
   await page.evaluate(([x,z,a,b,c])=>{
    if(!valid(x,z))throw Error('Invalid floor pose')
    eye.set(x,1.68,z)
    const d=V(a,b,c).sub(eye)
    yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
    look=null;zoom=1;view(0)
   },[x,z,a,b,c])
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
  await stand(5.91,3.63,5.91,1.57,5.7)
  await advance(.65)
  const cueLog=process.env.MERIDIAN_CUES
  if(cueLog)await page.evaluate(()=>{
    const t=clock,play=WorksSound.play
    window.contacts=[]
    WorksSound.play=(...args)=>{contacts.push([clock-t,...args]);play(...args)}
  })
  const pose=()=>page.evaluate(()=>[...eye.toArray(),yaw,pitch,zoom])
  const start=await pose()
  const point=id=>page.evaluate(id=>project(grip(controls.find(c=>c.id===id))).toArray(),id)
  async function down(id){
    const pt=await point(id)
    console.log(id,pt)
    await finger('touchStart',pt)
    assert.equal(await page.evaluate(()=>drag?.c?.id||drag?.selection?.id),id)
  }
  let frame=0
  const movie=process.env.MERIDIAN_FRAMES
  if(movie)fs.mkdirSync(movie,{recursive:true})
  async function render(label){
    if(!movie&&(!shots||!label))return
    const data=await page.evaluate(()=>{
      renderer.render(scene,cam)
      return canvas.toDataURL('image/jpeg',.96).split(',')[1]
    })
    const jpeg=Buffer.from(data,'base64')
    if(movie)fs.writeFileSync(path.join(movie,String(frame++).padStart(3,'0')+'.jpg'),jpeg)
    if(shots&&label)fs.writeFileSync(path.join(shots,label+'.jpg'),jpeg)
  }
  async function wait(n,label){
    for(let i=1;i<=n;i++){
      await advance(1/18)
      await render(i===n?label:null)
    }
  }
  const up=()=>finger('touchEnd')
  async function pull(id,distance,n){
    const before=await pose(), mirror=await page.evaluate(()=>[S.tideX,S.tideY])
    await down(id)
    for(let i=1;i<=n;i++){
     const pt=await page.evaluate(({id,distance,mirror,t})=>{
       if(id==='bob')return project(drag.startPoint.clone().add(V(.98*t,.38*t,0))).toArray()
       if(id==='lens'){
         const s=distance
         const p=project(drag.startPoint.clone().add(V((mirror[0]-s*1.092)/1.8,((s>0?.147:-.219)-mirror[1])/1.8,0)))
         return [drag.x+t*(p.x-drag.x),drag.y+t*(p.y-drag.y)]
       }
       return [drag.x+drag.direction.x*t*distance,drag.y+drag.direction.y*t*distance]
     },{id,distance,mirror,t:1-Math.cos(Math.PI*i/(2*n))})
     await finger('touchMove',pt)
     await wait(1)
    }
    assert.deepEqual(await pose(),before)
    await up()
  }
  await wait(6,'start')
  await down('bob');await up();await wait(11,'drive')
  assert(await page.evaluate(()=>inspection?.field==='drive'))
  const framed=await pose()
  assert.deepEqual(framed.slice(0,3),start.slice(0,3))
  for(const id of ['bob','fork']){
    const [,y]=await point(id)
    assert(y>=16&&y<viewport.height-16,id+' clipped '+y)
  }
  await pull('bob',1,14)
  await wait(16,'transfer')
  await down('fork');await up()
  await wait(16,'brake')
  assert(await page.evaluate(()=>S.locked&&!S.seatEarned))
  const hold=await page.evaluate(()=>[S.sun,S.luna])
  const stages=[[26,'light'],[38,'crest'],[46,'bend'],[56,'contact'],
     [65,'beside'],[74,'shaft'],[84,'bearing'],[92,'axle'],[102,'handoff'],
     [115,'rise'],[130,'carriers'],[145,'noon'],[158,'zenith'],[172,'ray'],
     [184,'down'],[202,'mirror']]
  let at=16
  for(const [next,name] of stages){
    await wait(next-at,name);at=next
    assert.deepEqual((await pose()).slice(0,3),start.slice(0,3))
    assert.deepEqual(await page.evaluate(()=>[S.sun,S.luna]),hold)
  }
  assert(await page.evaluate(()=>!transitPass.active&&cam.position.distanceTo(eye)<.0001))
  await pull('lens',1,10)
  await wait(6,'first')
  assert.equal(await page.evaluate(()=>S.receiverCount),1)
  await pull('fan',.532,11)
  await wait(6,'fold')
  assert.equal(await page.evaluate(()=>S.tideFold),.52)
  await pull('lens',-1,13)
  await wait(10,'reverse')
  assert.equal(await page.evaluate(()=>S.receiverCount),2)
  await wait(18,'grip')
  const still=await pose()
  await pull('seatGrip',.31,11)
  await wait(26,'earned')
  assert.deepEqual(await pose(),still)
  assert(await page.evaluate(()=>S.seatEarned&&!S.locked))
  assert.deepEqual((await pose()).slice(0,3),start.slice(0,3))
  if(cueLog)fs.writeFileSync(cueLog,JSON.stringify(await page.evaluate(()=>contacts)))
  const handleInstalled=await page.evaluate(()=>{
    const seat=controls.find(c=>c.id==='couch')
    return seat.objs.includes(window.carriageHandle.parent)
  })
  assert(handleInstalled,'Released handle missing from seat')
  await page.evaluate(()=>back())
  await advance(.82)
  await down('bob');await up();await advance(.65)
  await pull('bob',1,8)
  assert(await page.evaluate(()=>S.seatEarned&&S.recheck&&!S.receiverCount))
  // Replaying from a completed station must still offer the shot. A
  // tap in flight cannot also steer the mirror or claim a receiver.
  await advance(16/18)
  await down('fork');await up();await advance(3.51)
  assert(await page.evaluate(()=>transitPass.active&&S.seatEarned))
  await finger('touchStart',[viewport.width/2,viewport.height/2]);await up()
  await advance(.13)
  assert(await page.evaluate(()=>!transitPass.active&&!S.receiverCount&&S.tideX===0&&S.tideY===0&&
    cam.position.distanceTo(eye)<.0001&&validControl(controls.find(c=>c.id==='lens'))))
  assert.deepEqual(await page.evaluate(()=>fingers),Array(11).fill(true))
  assert.deepEqual(errors,[])
  console.log('PASS Transit, capture, two ports, folding grip, fixed eye, repeat stroke')
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
