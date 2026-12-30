// Separate restore tests. The clean playthrough never loads this fixture.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright')
const url='https://inventory.invalid/'
const state={...require('../bench.json'),cast:true,castCollected:true,ringTrue:false,rimTaken:false,
 ringFit:false,rimLoaded:false,rail:0,raceReady:false,canopyFit:false,visor:1.72,roofDrop:0}
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try{
  const page=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:667,height:320}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const c=await page.context().newCDPSession(page)
  const body=fs.readFileSync('dist/Meridian-V.html')
  await page.route(url,r=>r.fulfill({body,contentType:'text/html'}))
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
  await page.route(url+'seed',r=>r.fulfill({body:'<title>Fixture</title>',contentType:'text/html'}))
  const E=(fn,a)=>page.evaluate(fn,a)
  const tick=()=>E(()=>{for(let i=0;i<24;i++)frame(last+1000/30)})
  const load=async patch=>{
    if(patch){
      // Seed between documents. Leaving a running game writes its latest state.
      await page.goto(url+'seed')
      await E(v=>localStorage.setItem('meridian.v.01',JSON.stringify(v)),{...state,...patch})
      await page.goto(url)
    }else await page.reload()
    await E(()=>{renderer.render=()=>scene.updateMatrixWorld(true)})
    await tick()
  }
  const check=async (where,label)=>{
    const [place,pocket,n]=await E(()=>{
      const rings=[]
      scene.traverse(o=>{if(o.name==='Drive ring')rings.push(o)})
      return [visible(rings[0])?(rings[0].parent.name==='Drive flange'?'pod':'wall'):'off',
        $('rimPocket').hidden?'':$('rimLabel').textContent,rings.length]
    })
    assert.deepEqual([place,pocket,n],[where,label,1])
  }
  const send=(type,pt)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{x:pt[0],y:pt[1],id:1}]:[]})
  async function put(id,cancel){
    if(!await E(()=>!!inspection))await E(id=>inspect(4,V(),controls.find(c=>c.id===id)),id)
    await tick()
    const [a,z]=await E(id=>{
      const ctl=controls.find(c=>c.id===id)
      const v=project(grip(ctl))
      return [[v.x+33,v.y],project(ctl.objs[0].getWorldPosition(V())).toArray()]
    },id)
    await send('Start',a);await send('Move',z);await send(cancel?'Cancel':'End');await tick()
  }
  await load({})
  await check('off','Cast rim')
  await put('loadRim',true);await check('off','Cast rim')
  await put('loadRim',false);await check('wall','')
  await load();await check('wall','')
  await load({ringTrue:true,shellFit:false,ringFit:true,rail:1.87})
  await check('off','Trued rim')
  assert(await E(()=>!S.ringTrue&&S.raceReady&&!validControl(controls.find(c=>c.id==='raceSeat'))))
  await load({raceReady:true,rimLoaded:true,rimTaken:true,ringFit:true,rail:1.87})
  await check('off','Trued rim')
  await put('raceSeat',true);await check('off','Trued rim')
  await put('raceSeat',false);await check('pod','')
  await load();await check('pod','')
  assert.deepEqual(errors,[])
  console.log('PASS 667x320 inventory, two cancelled transfers, edge grips, two reloads, legacy recovery and single visible part')
 }finally{await b.close()}
})()
