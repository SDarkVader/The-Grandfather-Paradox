const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluate(s=>{window.requestAnimationFrame=()=>0;window.workbench=s},{...require('./bench.json'),visor:1.72,recheck:true,locked:true,receiverCount:0})
 await p.setContent(fs.readFileSync('dist/Meridian-V.html','utf8'))
 const run=code=>p.evaluate(code)
 await run(`window.step=n=>{while(n--){clock+=1/30;for(let a of specs)a.tick(1/30);tickHall(1/30);view(1/30);scene.updateMatrixWorld(true)}};step(3)`)
 assert(await run('S.seatEarned&&!S.recheck&&!S.locked&&S.receiverCount===2'))
 for(const skip of [false,true]){
 await run("S.visor=1.72;step(2)")
 assert(await run('westCabinet.visible&&westCabinet.position.y===1.905&&!stations[assemblyIndex].visible'))
 await run('S.visor=0;step(1)')
 assert(await run('bedInMotion()&&!controls.some(c=>c.station===assemblyIndex&&validControl(c))'))
 const capture=async label=>{
   if(!process.env.BAY_SHOTS)return
   const image=await run("renderer.render(scene,cam);canvas.toDataURL('image/jpeg',.95).split(',')[1]")
   fs.writeFileSync(process.env.BAY_SHOTS+'/'+label+'.jpg',Buffer.from(image,'base64'))
 }
 await run('step(47)')
 assert(await run('westCabinet.visible&&westCabinet.position.y<1.9&&westCabinet.position.y>0&&stations[assemblyIndex].position.x<westCabinet.position.x'))
 await p.touchscreen.tap(400,200)
 assert(await run('bedInMotion()&&!inspection'))
 if(skip)await p.locator('#skipFilm').tap()
 else {await capture('slide');await run('step(50)')}
 await run('step(2)')
 assert(await run('!bedInMotion()&&!inspection&&valid(eye.x,eye.z)&&stations[assemblyIndex].position.x< -8&&!westCabinet.visible&&valid(-2.57,3.23)&&validControl(controls.find(c=>c.id==="slugL"))'))
 if(!skip)await capture('arrival')
 const pt=await run('project(grip(controls.find(c=>c.id==="slugL"))).toArray()')
 await p.touchscreen.tap(...pt)
 await run('step(20)')
 assert(await run('inspection?.station===assemblyIndex&&S.slugL===-1'))
 if(!skip)await capture('focused')
 await run('back();step(26)')
 }
 await run("eye.set(-4.29,1.68,-.1);yaw=.37;pitch=.18;zoom=1;step(5)")
 if(process.env.BAY_SHOTS){
 const data=await run("renderer.render(scene,cam);canvas.toDataURL('image/jpeg',.95).split(',')[1]")
 fs.writeFileSync(process.env.BAY_SHOTS+'/water.jpg',Buffer.from(data,'base64'))
 }
 assert.deepEqual(errors,[])
 console.log('Bay deployment, Skip, focus and old Transit save recovery passed')
 }finally{await b.close()}
})()
