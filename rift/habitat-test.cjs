'use strict'
const {chromium}=require("playwright"),assert=require('node:assert/strict')
const w=+(process.argv[2]||844),h=+(process.argv[3]||390)
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true})
 const c=await p.context().newCDPSession(p)
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await p.addInitScript(pixel=>{localStorage.setItem('meridian.rift.level1.fold',JSON.stringify({passed:true}));window.requestAnimationFrame=()=>0;Object.defineProperty(window,"devicePixelRatio",{value:pixel})},process.env.PICS?1:.1)
 const E=(...a)=>p.evaluate(...a)
 const tick=async(count=1)=>E(n=>{while(n--)frame(last+100)},count)
 async function shot(name){
 if(!process.env.PICS)return
 await E(()=>{draw(scene,cam)})
 await p.screenshot({path:'/tmp/'+name+'.jpg',quality:93})
 }
 async function go(){
 await p.goto('http://127.0.0.1:8111/rift/habitat.html')
 await E(()=>{window.draw=renderer.render.bind(renderer);renderer.render=()=>scene.updateMatrixWorld()})
 await E(()=>{window.events=[];for(let e of ["pointerdown","pointerup","click"])document.addEventListener(e,x=>events.push([x.target.id,x.type]),true)})
 await tick()
 }
 async function touch(type,x,y){
 const touchPoints=type==='touchEnd'?[]:[{x,y,id:1}]
 if(touchPoints.length)assert(x>1&&x<w-1&&y>1&&y<h-1,'off screen '+x+' '+y)
 await c.send('Input.dispatchTouchEvent',{type,touchPoints})
 }
 async function drag(x,y,u,v,n=4){
 await touch('touchStart',x,y)
 for(let j=1;j<=n;j++)await touch('touchMove',x+(u-x)*j/n,y+(v-y)*j/n)
 await touch('touchEnd');await tick()
 }
 async function work(i,value=1){
 const [x,y,u,v,picked]=await E(([i,t])=>{
 const a=inspect.parts[i],start=screenPoint(anchor(a)),axis=stroke(a),d=t-a.read()
 return [...start.slice(0,2),...((a.path?screenPoint(a.path(t)):axis.map((q,k)=>start[k]+q*d)).slice(0,2)),inspect.parts.indexOf(pick(...start))]
 },[i,value])
 assert.equal(picked,i,'wrong target '+i+' at '+[x,y]+' picked '+picked)
 await drag(x,y,u,v)
 }
 async function walk(x,z){
 for(let j=0;j<4;j++){
 const [a,b]=await E(([x,z])=>[(x-s.x)*cos(s.yaw)-(z-s.z)*sin(s.yaw),(x-s.x)*sin(s.yaw)+(z-s.z)*cos(s.yaw)],[x,z])
 const l=Math.hypot(a,b)
 if(l<.148)return
 const rect=await p.locator('#shPad').boundingBox()
 const n=Math.ceil(l/.525)
 await touch('touchStart',rect.x+rect.width*(.5+.33*a/(.525*n)),rect.y+rect.height*(.5+.33*b/(.525*n)))
 await tick(n);await touch('touchEnd');await tick()
 }
 throw Error('walk '+[x,z])
 }
 async function focus(id,point=[0,0,0]){
 const [a,b]=await E(([id,point])=>{
 const t=stations[id].point(...point).sub(cam.position)
 return [Math.atan2(Math.sin(Math.atan2(-t.x,-t.z)-s.yaw),Math.cos(Math.atan2(-t.x,-t.z)-s.yaw)),Math.atan2(t.y,Math.hypot(t.x,t.z))-s.pitch]
 },[id,point])
 for(let j=0;j<2;j++)await drag(w*.5,h*.5,w*(.5-a/7.2),h*(.5-b/4.56))
 const [x,y]=await E(([id,point])=>screenPoint(stations[id].point(...point)),[id,point])
 await p.touchscreen.tap(x,y);await tick(11)
 assert.equal(await E(()=>stations.indexOf(inspect)),id,'focus '+id)
 }
 async function back(){await p.touchscreen.tap(35,33);await p.waitForTimeout(150);await tick()}
 async function skip(){
 await p.touchscreen.tap(w/2,h/2)
 await tick(3);assert(await E(()=>!!cut||opening<1),'accidental skip')
 await p.locator('#skip').tap();await tick(2)
 }
 const destinations={nest:[-13,11],root:[13,11],husk:[-22,-14],foundry:[-23,12],orchard:[23,12],archive:[-23,-12],transit:[23,-12],well:[0,6]}
 async function enter(name){
  console.log('to',name)
  const [x,z]=destinations[name]
  let [a,b]=await E(()=>[s.x,s.z])
  if(Math.abs(a)<6){await walk(0,12);b=12}
  const from=b<0?-12:12,to=z<0?-12:12
  if(from!==to){
   const via=23*Math.sign(a||x||1)
   await walk(via,from);await walk(via,to)
  }else if(Math.abs(b-to)>.2)await walk(a,to)
  await walk(x,to);await walk(x,z)
  const id=await E(name=>stations.indexOf(places[name]),name)
  await focus(id);await shot(name)
 }
 async function part(i,dx,dy){
  const [x,y,which]=await E(i=>{
   const [x,y]=screenPoint(anchor(inspect.parts[i]))
   return [x,y,inspect.parts.indexOf(pick(x,y))]
  },i)
  assert.equal(which,i,'wrong grip '+i+' at '+[x,y])
  await drag(x,y,x+w*0+h*dx,y+h*dy)
 }
 const t={enter,back,E,skip,drag:part,tick,work}
 try{
  await go();await tick(3);await skip();await tick(4);await shot('arrival')
  for(const i of (process.env.ALT?[2,1,0]:[0,1,2])){
   await enter(['nest','root','husk'][i]);await work(0);await work(1);await back()
   assert.equal(await E(i=>s.items[i],i),1)
  }
  await go();assert(await E(()=>s.arrival&&s.items.slice(0,3).every(x=>x===1)))
  const matter=require('./matter-test.cjs'),{archiveTest,transitTest}=require('./past-test.cjs')
  if(process.env.ALT)await archiveTest(t)
  await matter(t,'before')
  console.log('gravity restored')
  await go();assert(await E(()=>s.gravity))
  if(!process.env.ALT)await archiveTest(t)
  if(process.env.ALT)await transitTest(t)
  await matter(t,'after')
  if(!process.env.ALT)await transitTest(t)
  console.log('all deliveries',await E(()=>s.items))
  await enter('well')
  for(let j=0;j<3;j++)await work(j)
  await work(3);await tick(9);assert.equal(await E(()=>s.locked[0]),0)
  for(let j of [5,3,4])await work(j)
  assert(await E(()=>pinned()));await shot('isolation')
  async function bind(a,b){
   const points=await E(([a,b])=>Array.from({length:b-a+1},(_,j)=>screenPoint(well.point(...cord((j+a)/80).toArray()))),[a,b])
   for(const [j,[x,y]] of points.entries())await touch(j?'touchMove':'touchStart',x,y)
   await touch('touchEnd');await tick(2)
  }
  await bind(0,36)
  await go();assert.equal(await E(()=>s.seam),36)
  await enter('well')
  await bind(36,80)
  assert(await E(()=>cut?.final))
  if(process.env.ALT)await skip()
  else {await tick(155);await shot('inside-pod');await tick(21)}
  assert(await E(()=>s.complete));await go()
  assert(await E(()=>s.complete&&!cut))
  assert.deepEqual(errors,[]);console.log('PASS',w,h)
 }catch(e){console.error(e,await E(()=>[s,stations.indexOf(inspect),cut?.item]));process.exitCode=1}
 finally{await b.close()}
})()
