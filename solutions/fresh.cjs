// Full progression test, contains puzzle inputs. Run from repository root.
'use strict'
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
const crypto=require('node:crypto')
const origin='https://appassets.androidplatform.net/'
const apkSha256=crypto.createHash('sha256').update(fs.readFileSync('Meridian.apk')).digest('hex')
const asset=execFileSync('unzip',['-p','Meridian.apk','assets/index.html'],{maxBuffer:64000000})
const meta=require('../game-update.json')
assert.equal(crypto.createHash('sha256').update(asset).digest('hex'),meta.sha256)
const w=844,h=390
async function main(){
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 try {
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true})
 const c=await p.context().newCDPSession(p)
 const errors=[],events=[],report=[]
 const shots=process.env.PICS
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const start=Date.now()
 let navigations=0
 p.on('framenavigated',frame=>{if(frame===p.mainFrame())navigations++})
 p.on('console',msg=>{if(/Shader Error|CONTEXT_LOST_WEBGL/.test(msg.text()))errors.push(msg.text().slice(0,140))})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await p.exposeFunction('recordFinger',(trusted,type,kind)=>events.push([trusted,type,kind]))
 await p.addInitScript(()=>{
   if(window!==top)window.requestAnimationFrame=()=>0
   for(const name of ['pointerdown','pointerup','pointercancel'])addEventListener(name,e=>recordFinger(e.isTrusted,e.pointerType,e.type),true)
   window.cleanStart=!localStorage.length&&!sessionStorage.length
 })
 await p.route('**/*',r=>r.request().url()===origin?r.fulfill({body:asset,contentType:'text/html'}):r.abort())
 function log(stage){const row=[stage,events.filter(a=>a[2]==='pointerdown').length];report.push(row); console.log('PASS',...row)}
 p.setDefaultTimeout(45000)
 await p.goto(origin)
 assert(await p.evaluate(()=>cleanStart&&!playing()&&!current().slots.length))
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.release),meta.build)
 log('Empty profile '+meta.version+' '+meta.build)
 if(shots)await p.screenshot({path:shots+'/title.jpg',quality:93})
 await p.locator('#play').tap()
 await p.getByText('Begin the story',{exact:true}).tap()
 await p.locator('#loading').waitFor({state:'hidden'})
 const slot=await p.evaluate(()=>playing().id)
 assert(slot)
 const f=p.frames()[1],E=(fn,arg)=>f.evaluate(fn,arg)
 await E(()=>{window.drawFrame=renderer.render.bind(renderer);renderer.render=()=>scene.updateMatrixWorld()})
 async function shot(name){
   if(!shots||process.env.KEYSHOTS&&!['workshop','carried','recorder-open','crossing'].includes(name))return
   await E(()=>{
     drawFrame(scene,cam)
     if(renderer.getContext().isContextLost())throw Error('WebGL context lost')
   })
   if(shots)await p.screenshot({path:shots+'/'+name+'.jpg',quality:93})
 }
 const tick=async(sec=.05)=>E(t=>{const n=Math.ceil(t*30);for(let j=0;j<n;j++)frame(last+1000*t/n)},sec)
 const check=async(fn,msg)=>assert(await E(fn),msg)
 await check(()=>S.premonition&&!S.cycle&&!S.records.length&&!S.cast&&!S.coreFit&&!S.dock,'fresh story')
 await tick(11)
 await check(()=>S.sawCrash&&!S.premonition,'Opening')
 log('Story opening complete')
 await shot('workshop')
 const finger=async(type,pt)=>{
  if(pt)assert(pt[0]>0&&pt[0]<w&&pt[1]>0&&pt[1]<h,'Offscreen '+pt)
  await c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{x:pt[0],y:pt[1],id:1}]:[]})
 }
 const tap=async(x,y)=>{await p.touchscreen.tap(x,y);await tick()}
 const button=async sel=>{const rect=await f.locator(sel).boundingBox();assert(rect,'Hidden '+sel);await tap(rect.x+rect.width/2,rect.y+rect.height/2)}
 const swipe=async(a,z,n=3)=>{await finger('Start',a);for(let j=1;j<=n;j++)await finger('Move',a.map((v,k)=>v+(z[k]-v)*j/n));await finger('End');await tick()}
 const back=async()=>{if(await E(()=>!!inspection)){await button('#back');await tick(.61);await check(()=>!inspection,'back blocked')}}
 async function walk(x,z){
   await back()
   for(let i=0;i<4;i++){
    const [dx,dz,a]=await E(([x,z])=>[x-eye.x,z-eye.z,yaw],[x,z])
    const dist=Math.hypot(dx,dz)
    if(dist<.072)return
    const r=await f.locator('#pad').boundingBox()
    const pt=[r.x+r.width*(.5+.37*(Math.cos(a)*dx-Math.sin(a)*dz)/dist),r.y+r.height*(.5+.37*(Math.sin(a)*dx+Math.cos(a)*dz)/dist)]
    await finger('Start',pt);await tick(dist/3.82);await finger('End');await tick()
   }
   throw Error('Walk to '+[x,z]+' blocked at '+await E(()=>eye.toArray()))
 }
 async function aim(id){
   for(let n=0;n<4;n++){
    const [dx,dy]=await E(id=>{
     const d=grip(controls.find(c=>c.id===id)).sub(eye),delta=Math.atan2(-d.x,-d.z)-yaw
     return [-Math.atan2(sin(delta),cos(delta))*zoom/.0042,(pitch-Math.atan2(d.y,Math.hypot(d.x,d.z)))*zoom/.0042]
    },id)
    if(Math.hypot(dx,dy)<13)break
    const k=Math.max(1,Math.abs(dx)/580,Math.abs(dy)/260)
    await swipe([w/2-dx/(2*k),h/2-dy/(2*k)],[w/2+dx/(2*k),h/2+dy/(2*k)])
   }
 }
 async function point(id){
  const [ok,pt,why]=await E(id=>{
    const c=controls.find(t=>t.id===id)
    if(!c)throw Error('No '+id)
    const a=project(grip(c)),u=project(origin(c))
    const why=[validControl(c),selectable(c),inspection?.station,inspection?.face,filmActive(),pick(a.x,a.y,undefined,true)?.id]
    const test=(x,y)=>x>=3&&x<innerWidth-3&&y>=3&&y<innerHeight-3&&document.elementFromPoint(x,y)===canvas&&
       (!lockedView()||c.kind!=='turn'||Math.hypot(x-u.x,y-u.y)>14)&&pick(x,y,undefined,true)===c
    if(selectable(c)||c.inventory)for(let r=0;r<=96;r+=6)for(let t=0;t<6.28;t+=r===0?7:.48){
       const x=a.x+r*cos(t),y=a.y+r*sin(t);if(test(x,y))return [true,[x,y]]
    }
    return [false,a.toArray(),why]
  },id)
  if(!ok)throw Error('Cannot reach '+id+' at '+pt+' '+JSON.stringify(why))
  return pt
 }
 async function focus(id){
   await back();await aim(id)
   await tap(...await point(id));await tick(.66)
   await check(()=>!!inspection,'focus '+id)
   await shot('inspect-'+id)
 }
 async function ready(id){
   const [ins,can,want,have,next]=await E(id=>{
     const c=controls.find(t=>t.id===id)
     return [!!inspection||S.boarded,selectable(c)||c.inventory&&inspection?.recess===c.lens,partFace(id),inspection?.face,nextFace(inspection)]
   },id)
   if(!ins)return focus(id)
   if(want&&have&&want!==have&&next){
     for(let j=0;j<6;j++){
       if(await E(f=>inspection.face===f,want))return
       if(!await E(()=>!faceButton.hidden))break
       await button('#workFace');await tick(.65)
     }
   }
   if(!can)return focus(id)
 }
 async function m(id,val){
   await ready(id)
   const a=await point(id)
   await finger('Start',a)
   try{
    const {pts,hold,edge}=await E(([id,val,a])=>{
     const d=drag
     if(d?.c?.id!==id)throw Error('Missed '+id+' got '+d?.c?.id)
     const pts=[];let hold=0,edge=false
     if(d.c.kind==='turn'){
       const diff=val-d.value,n=Math.ceil(Math.abs(diff)/.27)
       const v=angleVec(d,...a).multiplyScalar(.27)
       for(let j=1;j<=n;j++)pts.push(project(d.center.clone().add(v.clone().applyAxisAngle(d.axis,diff*j/n))).toArray())
     }else if(d.c.kind==='hold')hold=val
     else if(d.c.kind!=='tap'){
       const z=d.c.kind==='plane'?project(d.startPoint.clone().add(V(...val))).toArray():a.map((v,i)=>v+(val-d.value)*d.direction.toArray()[i])
       const k=Math.min(1,...a.map((v,i)=>z[i]===v?1:((z[i]>v?(i?innerHeight:innerWidth)-3:3)-v)/(z[i]-v)))
       edge=k<1
       for(let i=1;i<=4;i++)pts.push(a.map((v,j)=>v+(z[j]-v)*k*i/4))
     }
     return {pts,hold,edge}
    },[id,val,a])
    for(const pt of pts)await finger('Move',pt)
    if(hold)await tick(hold)
    if(edge)await E(val=>{for(let i=0;i<95&&drag?.direction&&Math.abs(drag.c.get()-val)>.031;i++)frame(last+1000/30)},val)
   }finally{await finger('End');await tick(.045)}
   if(process.env.TRACE)console.log('touch',id,await E(id=>controls.find(c=>c.id===id).get?.(),id))
 }
 const api={m,tick,E,focus,back,walk,check,log,shot,tap,button,swipe,point,aim,finger,ready}
 await require('./fresh-works.cjs')(api)
 await shot('assembled')
 await require('./fresh-engine.cjs')(api)
 await shot('arrival')
 await require(process.env.REFIT?'./fresh-refit.cjs':'./fresh-crossing.cjs')(api)
 await shot('crossing')
 assert(await p.evaluate(id=>playing().id===id&&current().slots.length===1&&playing().state.witnessed,slot))
 await p.locator('#nextChapter').tap()
 const stats=await require('./fresh-later.cjs')({p,c,w,h,log})
 assert(await p.evaluate(id=>playing().id===id&&current().slots.length===1,slot))
 assert.equal(navigations,1)
 assert.deepEqual(errors,[])
 assert(events.length>100&&events.every(([trusted,type])=>trusted&&type==='touch'))
 assert.equal(events.filter(a=>a[2]==='pointerdown').length,events.filter(a=>a[2]==='pointerup').length)
 log('All contacts trusted, no page errors')
 console.log(JSON.stringify({meta,apkSha256,chromium:b.version(),viewport:[w,h],elapsedSeconds:(Date.now()-start)/1000,initialSlots:0,finalSlots:1,sameSlot:true,navigations,stats,touchDown:events.filter(a=>a[2]==='pointerdown').length,touchUp:events.filter(a=>a[2]==='pointerup').length,report,errors}))
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
