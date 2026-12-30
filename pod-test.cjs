// python3 pack.py && MERIDIAN_SHOTS=/tmp/pod node pod-test.cjs
// Play the standalone edition through the pod cradle, pressure sill and roof. The only inputs to puzzle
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
  // Start immediately before withdrawing the unloaded pin. All releases
  // and the canted bridge recovery are made with real touchscreen events.
  const state={...require('./bench.json'),height:[0,0,0,0],stuck:[false,false,false,false],
    shellFit:false,dock:false,clevis:0,canopyFit:false,visor:1.72,roofDrop:0,
    seatFit:false,chair:0,cs:0,weightHung:true}
  await page.evaluate(s=>window.workbench=s,state)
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
  async function finger(type,point){
   const touchPoints=[]
   if(point){
    const [x,y]=point
    assert(x>1&&x<viewport.width-1&&y>1&&y<viewport.height-1,'Outside viewport '+point)
    touchPoints.push({x,y,id:1,force:.67,radiusX:4,radiusY:4})
   }
   await input.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  const movie=process.env.MERIDIAN_FRAMES
  const hz=18, pose=()=>page.evaluate(()=>[...eye.toArray(),yaw,pitch,zoom])
  if(movie)fs.mkdirSync(movie,{recursive:true})
  let n=0
  const marks=[]
  async function capture(label){
    if(!movie&&(!shots||!label))return
    const data=await page.evaluate(()=>{
      renderer.render(scene,cam)
      return canvas.toDataURL('image/jpeg',.956).split(',')[1]
    })
    const jpeg=Buffer.from(data,'base64')
    if(movie)fs.writeFileSync(path.join(movie,String(n++).padStart(3,'0')+'.jpg'),jpeg)
    if(shots&&label)fs.writeFileSync(path.join(shots,label+'.jpg'),jpeg)
  }
  async function pull(id,target,record=false){
    if(!await page.evaluate(()=>!!inspection)){
      const first=await page.evaluate(id=>project(grip(controls.find(c=>c.id===id))).toArray(),id)
      await finger('touchStart',first);await finger('touchEnd');await advance(.48)
    }
    const base=await pose()
    const pt=await page.evaluate(id=>project(grip(controls.find(c=>c.id===id))).toArray(),id)
    console.log(id,pt)
    await finger('touchStart',pt)
    assert.equal(await page.evaluate(()=>drag?.c?.id),id)
    const stops=await page.evaluate(target=>{
      const d=drag
      return Array.from({length:10},(_,i)=>{
        const t=(1-Math.cos(Math.PI*(i+1)/10))*.5
        return [d.x+d.direction.x*(target-d.value)*t,d.y+d.direction.y*(target-d.value)*t]
      })
    },target)
    for(const p of stops){
      await finger('touchMove',p)
      await advance(1/hz)
      if(movie&&record)await capture()
    }
    assert.deepEqual(await pose(),base)
    assert(await page.evaluate(()=>!releaseView&&cam.position.distanceTo(inspection?.fixed?V(...inspection.fixed.slice(0,3)):eye)<.00001))
    await finger('touchEnd')
    if(!record)await advance(.28)
  }
  async function run(name,times,last){
    const base=await pose()
    marks.push([n/hz,name])
    assert.equal(await page.evaluate(()=>releaseView?.name),name)
    for(let i=1;i<=last;i++){
      await advance(1/hz)
      await capture(times.includes(i)?name+'-'+String(i).padStart(3,'0'):null)
      if(i%hz===0)console.log(name,i)
    }
    assert.deepEqual(await pose(),base)
    assert(await page.evaluate(()=>!releaseView&&cam.position.distanceTo(inspection?.fixed?V(...inspection.fixed.slice(0,3)):eye)<.00001))
  }
  await advance(.3)
  await stand(.83,4.45,.9,1.01,1.88)
  await pull('clevis',.739,true)
  await run('unship',[6,13,21,34,47,63],76)
  const continuous=process.env.POD_CONTINUOUS!=='0'
  async function face(name){
    await page.locator('#workFace').tap()
    await page.waitForFunction(name=>inspection?.face===name,name,{polling:50,timeout:3000})
    await advance(.5)
  }
  if(continuous)await face('Rear')
  else await stand(.18,-3.64,0,1.44,-.5)
  await pull('fin1',1.12)
  if(continuous)await face('Front')
  else{
    await stand(0,5.64,0,1.71,1.79)
    const seat=await page.evaluate(()=>project(grip(controls.find(c=>c.id==='couch'))).toArray())
    await finger('touchStart',seat);await finger('touchEnd');await advance(.5)
  }
  for(const [width,height] of [[667,320],[844,390],[915,370],[1280,575],[882,360]]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>resize())
    await advance(.12)
    assert(await page.evaluate(()=>inspection?.dockFace&&inspection.face==="Front"&&
      ['fin2','fin3','fin4','canopy','couch'].every(id=>{
        const c=controls.find(o=>o.id===id),p=project(grip(c))
        return p.x>22&&p.x<innerWidth-22&&p.y>22&&p.y<innerHeight-22&&pick(p.x,p.y)===c
      })), 'Dock control unreachable at '+width)
  }
  await pull('fin2',1.36)
  assert.equal(await page.evaluate(()=>S.boundShoe),1)
  if(shots&&!movie)await capture('trip')
  await pull('fin2',.32)
  assert.equal(await page.evaluate(()=>S.boundShoe),0)
  await pull('fin3',.405)
  await pull('fin2',1.36)
  await pull('fin3',.84)
  if(!continuous)await stand(.24,5.45,0,.85,2.41)
  await pull('fin4',.27,true)
  await run('interlock',[5,9,16,26,32,37,46,51],62)
  // This fixture predates inventory. Its premounted ring must come back
  // off the unfinished shell and remain carried until deliberately seated.
  assert(await page.evaluate(()=>S.rimTaken&&!S.ringTrue&&!$('rimPocket').hidden))
  await pull('canopy',1.16)
  assert(await page.evaluate(()=>!S.canopyFit&&!releaseView))
  await stand(-4.94,1,-2.36,1.63,1)
  const socket=()=>page.evaluate(()=>project(grip(controls.find(c=>c.id==='raceSeat'))).toArray())
  await finger('touchStart',await socket());await finger('touchEnd');await advance(.6)
  await finger('touchStart',await socket())
  assert.equal(await page.evaluate(()=>drag?.c?.id),'raceSeat')
  await finger('touchMove',await page.evaluate(()=>project(scene.getObjectByName('Drive flange').getWorldPosition(V())).toArray()))
  await finger('touchEnd');await advance(.62)
  assert(await page.evaluate(()=>S.ringTrue&&$('rimPocket').hidden&&scene.getObjectByName('Drive ring').parent.name==='Drive flange'))
  await stand(-.27,5.38,0,3.37,1.74)
  await pull('canopy',1.16,true)
  await run('gasket',[6,16,26,32,42,52,65,73,85,94],106)
  if(!continuous)await stand(-.64,3.92,0,1.15,1.81)
  assert(await page.evaluate(()=>sightline()?.label==='Pilot cradle'&&window.carriageHandle.visible))
  await pull('couch',1.29)
  assert(await page.evaluate(()=>!window.carriageHandle.visible&&scene.getObjectByName('Harness bail').visible))
  await page.evaluate(()=>{window.glassState=S.visor;S.visor=.73})
  await advance(.3)
  assert(await page.evaluate(()=>!validControl(controls.find(c=>c.id==='seatback'))&&
    !scene.getObjectByName('Harness bail').visible&&sightline()?.label==='Pressure glass'))
  await page.evaluate(()=>{S.visor=window.glassState})
  await advance(.3)
  assert(await page.evaluate(()=>scene.getObjectByName('Harness bail').visible))
  await pull('seatback',1.086)
  assert(await page.evaluate(()=>!scene.getObjectByName('Harness bail').visible&&
    !window.carriageHandle.visible&&sightline()?.label!=='Pilot cradle'))
  assert(await page.evaluate(()=>S.seatFit&&!validControl(controls.find(c=>c.id==="seatback"))&&scene.getObjectByName("Pilot guide ends").position.z===0&&S.shellFit&&S.canopyFit&&!S.coreFit&&S.dock))
  assert(await page.evaluate(expected=>fingers.length===expected&&fingers.every(Boolean),continuous?16:20))
  assert.deepEqual(errors,[])
  if(movie)fs.writeFileSync(path.join(movie,'events.json'),JSON.stringify(marks))
  console.log('PASS delivery, bridge jam, load reversal, three transfers, seat installation')
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
