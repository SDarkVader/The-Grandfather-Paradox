const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']})
try {
 const p=await b.newPage({viewport:{width:1120,height:740}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.log('page',e.message.slice(0,180))})
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,144))})
 const root=__dirname+'/dist/Meridian-V'
 const initialize=()=>{
   window.requestAnimationFrame=()=>0
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(target,...args){
     if(target===this.context.destination){
      window.analyser=this.context.createAnalyser()
      window.analyser.fftSize=2048
      connect.call(this,window.analyser)
     }
     return connect.call(this,target,...args)
   }
 }
 const openGame=async suffix=>{await p.evaluate(initialize);await p.setContent(fs.readFileSync(root+suffix+'.html','utf8'))}
 await openGame('')
 const run=s=>p.evaluate(s)
 async function shot(k,expr=''){
  await run(expr+';frame(last+60)');await p.screenshot({path:'/tmp/mwv-'+k+'.jpg',quality:93})
  console.log(k,await run('renderer.info.render.calls'))
 }
 async function state(key,expr=''){
  let o=fs.readFileSync('/tmp/mwv-'+key+'.json','utf8')
  await run('window.shiftLight("now");Object.assign(S,'+o+');zone();arrive();for(let i=0;i<14;i++){clock+=.12;for(let spec of specs)spec.tick(.12); tickHall(.12)};'+expr)
 }
 const stand=(x,z,ya=0,el=0,m=1)=>'eye.set('+x+',1.68,'+z+');yaw='+ya+';pitch='+el+';zoom='+m
 await shot('start')
 assert(await run("!document.querySelector('#stamp,#wake,#bearing,#date')"))
 await run('showNotebook()')
 assert.equal(await run("$('folioYear').textContent"),'1890')
 assert(await run("$('placeName').textContent.includes('Meridian Works')"))
 await shot('folio');await run('showNotebook()')
 await p.keyboard.press('ArrowLeft')
 await p.waitForTimeout(450)
 console.log('sound',await run('WorksSound.isActive()'))
 const db=()=>p.evaluate(async()=>{
  let values=[]
  for(let i=0;i<16;i++){
    let v=new Float32Array(analyser.fftSize)
    analyser.getFloatTimeDomainData(v);values.push(...v.slice(0,2048))
    await new Promise(r=>setTimeout(r,28))
  }
  return [20*Math.log10(Math.max(...values.map(Math.abs))),10*Math.log10(values.reduce((s,v)=>s+v*v,0)/values.length)]
 })
 let audible=await db()
 await p.locator('#sound').click({force:true})
 await p.waitForTimeout(550)
 let off=await db()
 await p.locator('#sound').click({force:true});await p.waitForTimeout(220)
 let on=await db()
 console.log('Live dB peaks and RMS before / muted / restored',audible,off,on)
 assert(audible[1]>-64&&off[1]<-69&&on[1]>-64)
 await p.keyboard.down('w');await run('for(let i=0;i<9;i++)walk(.032)');await p.keyboard.up('w')
 const start=await run('eye.toArray()');console.log('after walking',start)
 assert(start[2]<6.9)
 await run('aimAt(V(-4.23,1.91,-3.36));for(let i=0;i<45;i++)view(.032)')
 assert.deepEqual(await run('eye.toArray()'),start)
 console.log('focus fixed')
 await shot('water')
 await shot('race',stand(-6,2.36,Math.PI,.089))
 await shot('clock',stand(5.91,2.41,Math.PI,.16))
 await shot('pour',stand(6.29,-.72,0,-.14))
 await state('work-bench');await shot('bed')
 await state('work-proof');await shot('proof',stand(0,6.38,0,-.14))
 await state('111-site');await shot('signal')
 await state('200-site');await shot('solar')
 await state('120-site');await shot('breach')
 await state('111-archive');await shot('glass',stand(-5.35,.54,0,.19))
 await shot('probe','S.negative.stage=1;S.negative.arms=[[-1.59,0],[1.59,0]];for(let i=0;i<12;i++)specs[archiveIndex].tick(.09)')
 await state('111-now');await shot('now')
 const dragGrip=async(id,dx,dy)=>{
   const [a,b]=await run('(()=>{const c=controls.find(c=>c.id==="'+id+'"),q=grip(c);return [project(q),project(q.clone().add(V('+dx+','+dy+',0)))].map(v=>v.toArray())})()')
   const {width,height}=p.viewportSize()
   assert([a,b].every(([x,y])=>x>0&&x<width&&y>0&&y<height),id+' outside screen')
   await p.mouse.move(...a);await p.mouse.down()
   assert.equal(await run('drag?.c?.id'),id)
   await p.mouse.move(...b,{steps:9});await p.mouse.up()
   await run('for(let i=0;i<5;i++){clock+=.048;for(let s of specs)s.tick(.048)};scene.updateMatrixWorld(true)')
 }
 await dragGrip('timeBrake',0,-.466)
 await shot('crossing','for(let i=0;i<25;i++)specs[presentIndex].tick(.1)')
 await shot('failure','for(let i=0;i<71;i++)specs[presentIndex].tick(.1)')
 assert(await run('S.witnessed'))
 await dragGrip('returnStrip',0,.393)
 await run('for(let i=0;i<20;i++)tickTime(.1)')
 assert(await run("S.cycle===1&&assemblyOpen()&&S.records.length===1"))
 await shot('refit')
 await state('120-observed');await shot('collapse')
 await state('021-observed');await shot('safe')
 await p.locator('#notes').click({force:true})
 await shot('journal')
 assert.equal(await run("$('folioYear').textContent"),'2026')
 await p.setViewportSize({width:844,height:390})
 await p.goto('about:blank');await openGame('-Core')
 await shot('mobile')
 assert(await run('S.massRadius===-1&&assemblyOpen()'))
 await dragGrip('slugL',.468,-.313)
 assert.equal(await run('S.slugL'),1);console.log('Landscape weight seated')
 await shot('moved')
 assert(!errors.length)
}finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)})
