const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:667,height:375},isMobile:true,hasTouch:true})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 const state={...require('./bench.json'),fabricated:true,slugL:1,slugR:1,massRadius:1,springSeat:1,coolingPath:1}
 await p.evaluate(state=>{window.requestAnimationFrame=()=>0;window.workbench=state},state)
 await p.setContent(fs.readFileSync('dist/Meridian-V.html','utf8'))
 await p.evaluate(`window.step=(n)=>{for(let j=0;j<n;j++){clock+=1/60;for(let s of specs)s.tick(1/60);tickTime(1/60);tickHall(1/60);view(1/60)}scene.updateMatrixWorld(true)}
 eye.set(-5.29,1.68,3.24);yaw=1.08;pitch=-.06;zoom=1;step(5);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true`)
 const run=e=>p.evaluate(e)
 const pos=id=>run("project(grip(controls.find(c=>c.id==='"+id+"'))).toArray()")
 const touch=async id=>p.touchscreen.tap(...await pos(id))
 const session=await p.context().newCDPSession(p)
 const finger=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 const shot=async name=>{
   if(!process.env.PRESS_SHOTS)return
   const data=await run("renderer.render(scene,cam);canvas.toDataURL('image/jpeg',.95).split(',')[1]")
   fs.writeFileSync(process.env.PRESS_SHOTS+'/'+name+'.jpg',Buffer.from(data,'base64'))
 }
 const move=async(id,dx,dy,rotate=false)=>{
   const a=await pos(id)
   const center=await run("project(V(-8.32,1.49,1.64)).toArray()")
   const scale=await run('innerHeight/2/Math.tan(cam.fov*Math.PI/360)/3.4')
   await finger('touchStart',...a)
   assert.equal(await run('drag?.c?.id'),id)
   for(let i=1;i<=12;i++){
     const t=i/12,x=a[0]-center[0],y=a[1]-center[1],k=dx*t
     const u=rotate?center[0]+x*Math.cos(k)+y*Math.sin(k):a[0]+dx*t*scale
     const v=rotate?center[1]+y*Math.cos(k)-x*Math.sin(k):a[1]-dy*t*scale
     assert(u>0&&u<667&&v>0&&v<375)
     await finger('touchMove',u,v)
     await run('step(2)')
   }
   await finger('touchEnd')
   await run('step(6)')
 }
 await touch('sealA');await run('step(32)')
 assert(await run('!inspection'), 'Blocked part stole focus')
 await touch('cheekL');await run('step(35)')
 assert(await run('inspection?.station===coreIndex&&Math.abs(cam.position.x+4.59)<.001&&S.cheekL===0'))
 await shot('open-press')
 await move('spindle',-.75,0,true)
 await move('cheekL',.74,0);await move('cheekR',-.74,0)
 await move('sealB',0,-.4);await move('sealB',0,.4)
 await move('sealA',0,.4);await move('sealB',0,-.4)
 await move('sleeve',1.2,0,true)
 await shot('press-proof')
 await move('governor',1,0)
 await run('step(115)')
 assert(await run('S.coreSpin>=tau&&inspection.station===coreIndex&&eye.x===-5.29'))
 await shot('press-loaded')
 await move('ram',0,.58)
 assert(await run('S.coreFit&&releaseView?.name==="transfer"'))
 console.log('Oblique first touch, reversal, proof and transfer passed in one inspection')
}finally{await b.close()}})()
