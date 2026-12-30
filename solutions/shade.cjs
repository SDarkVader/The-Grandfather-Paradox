// Spoilers. Run from repository root after building.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:882,height:360}})
 const err=[]
 p.on('pageerror',e=>{err.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.text().includes('Shader Error'))err.push(m.text())})
 const input=await p.context().newCDPSession(p)
 const send=(type,...pts)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y],id)=>({x,y,id:id+1}))})
 const E=f=>p.evaluate(f)
 const tick=()=>E(()=>{for(let i=0;i<17;i++){clock+=1/30;for(const spec of specs)spec.tick(1/30);tickTime(1/30);tickHall(1/30);view(1/30)}scene.updateMatrixWorld(true)})
 const shot=async name=>{
   await E(()=>renderer.render(scene,cam))
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:90})
 }
 const pt=id=>p.evaluate(id=>{const c=controls.find(t=>t.id===id),v=project(grip(c));if(pick(v.x,v.y,undefined,true)!==c)throw Error('unreachable '+id);return v.toArray()},id)
 await p.addInitScript(s=>{window.requestAnimationFrame=()=>0;window.workbench=s},{...require('../bench.json'),ringTrue:false,raceReady:true,rimTaken:true,canopyFit:false,roofDrop:0,visor:1.72})
 await p.route('https://audit.invalid/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('dist/Meridian-V.html')}))
 await p.goto('https://audit.invalid/')
 await tick()
 for(const [width,height] of [[1280,575],[667,320],[1024,768]]){
  await p.setViewportSize({width,height})
  await E(()=>{
    if(inspection)back()
    resize()
    Object.assign(S,{era:'future',incident:predictBuild(2,0,0),cycle:0,evidence:false,beamPower:true,shadeFit:false,stitch:0,
      pleats:[[-2.34,0],[-1.76,-.19],[-1.22,-.1],[-.18,.1],[.83,0],[1.62,.24],[2.34,0]]})
    zone();eye.set(5.35,1.68,.24)
    for(const s of specs)s.tick(0);scene.updateMatrixWorld(true)
    inspect(shadeIndex,V(),controls.find(c=>c.id==='weave'))
  })
  await tick()
  const home=await pt('weave')
  let reversed=false
  for(let i=1;i<=6;i++){
    const a=await pt('weave')
    if(i===2&&!reversed){
      await send('Start',a);await send('Move',home);await send('End');await tick()
      assert.equal(await E(()=>S.stitch),0)
      reversed=true;i=0;continue
    }
    if(i===2){
      await send('Start',a);await send('Move',[a[0],a[1]+height*.32]);await send('End');await tick()
      assert.equal(await E(()=>S.stitch),1)
    }
    const z=await p.evaluate(i=>i===6?project(V(7.69,2.69,-3.09)).toArray():project(grip(controls.find(c=>c.id==='pleat'+i))).toArray(),i)
    await send('Start',a)
    assert.equal(await E(()=>drag?.c?.id),'weave')
    for(let j=1;j<=5;j++)await send('Move',a.map((v,k)=>v+(z[k]-v)*j/5))
    await send('End');await tick()
    assert.equal(await E(()=>S.stitch),i)
    if(i===1&&width===1280&&process.env.SHOTS)await shot('retained')
  }
  assert(await E(()=>S.shadeFit&&!S.cellFit))
  console.log('PASS',width,height,'re-grip, missed stroke recovery, complete membrane, next stage untouched')
 }
 assert.deepEqual(err,[])
 }finally{await b.close()}
})()
