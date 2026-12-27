'use strict'
const {chromium}=require("playwright"),assert=require('node:assert/strict')
const w=+(process.argv[2]||844),h=+(process.argv[3]||390)
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true})
 const c=await p.context().newCDPSession(p)
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await p.addInitScript(pixel=>{window.requestAnimationFrame=()=>0;Object.defineProperty(window,"devicePixelRatio",{value:pixel})},process.env.PICS?1:.1)
 const E=(...a)=>p.evaluate(...a)
 const tick=async(count=1)=>E(n=>{while(n--)frame(last+100)},count)
 async function shot(name){
 if(!process.env.PICS)return
 await E(()=>{draw(scene,cam)})
 await p.screenshot({path:'/tmp/'+name+'.jpg',quality:93})
 }
 async function go(){
 await p.goto(process.argv[4]||'http://127.0.0.1:8233/rift/')
 await E(()=>{window.draw=renderer.render.bind(renderer);renderer.render=()=>scene.updateMatrixWorld()})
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
 async function walk(x,z){
 for(let j=0;j<4;j++){
 const [a,b]=await E(([x,z])=>[(x-s.x)*cos(s.yaw)-(z-s.z)*sin(s.yaw),(x-s.x)*sin(s.yaw)+(z-s.z)*cos(s.yaw)],[x,z])
 const l=Math.hypot(a,b)
 if(l<.148)return
 const rect=await p.locator('#shPad').boundingBox()
 const n=Math.ceil(l/.326)
 await touch('touchStart',rect.x+rect.width*(.5+.33*a/(.326*n)),rect.y+rect.height*(.5+.33*b/(.326*n)))
 await tick(n);await touch('touchEnd');await tick()
 }
 throw Error("walk "+[x,z]+" got "+await E(()=>[s.x,s.z]))
 }
 async function enter(name,point=[0,1.4,0]){
 const id=await E(n=>n==="post"?8:stations.indexOf(ch2Stations[n]||ch3Stations[n]),name);console.log("focus",name,id)
 const [a,b]=await E(([id,point])=>{
 const t=stations[id].point(...point).sub(cam.position)
 return [Math.atan2(Math.sin(Math.atan2(-t.x,-t.z)-s.yaw),Math.cos(Math.atan2(-t.x,-t.z)-s.yaw)),Math.atan2(t.y,Math.hypot(t.x,t.z))-s.pitch]
 },[id,point])
 if(Math.hypot(w*a/7.2,h*b/4.56)>5)for(let j=0;j<2;j++)await drag(w*.5,h*.5,w*(.5-a/7.2),h*(.5-b/4.56))
 const [x,y]=await E(([id,point])=>screenPoint(stations[id].point(...point)),[id,point])
 await p.touchscreen.tap(x,y);await tick(11);await shot(name)
 assert.equal(await E(()=>stations.indexOf(inspect)),id,'focus '+id)
 }
 async function back(){await p.touchscreen.tap(35,33);await p.waitForTimeout(150);await tick()}
 const state=()=>E(()=>s)
 async function hit(i,d){
 const [x,y,found]=await E(i=>{
  const part=inspect.parts[i], [x,y]=screenPoint(anchor(part))
  for(let r=0;r<40;r+=6)for(let a=0;a<6.28;a+=.6){
   const u=x+r*cos(a),v=y+r*sin(a)
   if(u>5&&u<W-8&&v>4&&v<H-4&&document.elementFromPoint(u,v)===canvas&&pick(u,v)===part)return [u,v,true]
  }
  return [x,y,false]
 },i)
 assert(found,'control '+i+' inaccessible at '+[x,y])
 if(d==null){await p.touchscreen.tap(x,y);await tick();return}
 await touch('touchStart',x,y);await touch('touchMove',x+6,y)
 if(await E(()=>inspect===ch3Stations.bench))await tick(3)
 await touch('touchMove',x+6+d*w*.34,y);await touch('touchEnd');await tick(3)
 }
 async function tune(group,start,values){
 for(let pass=0;pass<8;pass++){
 let moved=false
 for(const [i,k] of Object.keys(values).entries()){
 const delta=values[k]-(await state())[group][k]
 if(Math.abs(delta)<.007)continue
 await hit(start+i,Math.sign(delta)*Math.min(Math.abs(delta),k.startsWith('bend')?.12:.27));moved=true
 }
 if(!moved)break
 }
 await tick(112)
 }
 async function take(group,key,i){
 assert.equal((await state())[group][key],1,key+' release')
 await hit(i);assert.equal((await state())[group][key],2,key+' take')
 console.log('earned',key)
 }
 async function select(group,key,label){
 if((await state())[group].sel!==key)await p.getByRole('button',{name:label,exact:true}).tap({timeout:2000})
 await tick();assert.equal((await state())[group].sel,key)
 }
 async function road(...points){for(const pt of points)await walk(...pt)}
 const A='ch2',B='ch3'
 try{
 await go();await tick(2);await shot('start')
 await walk(0,16);await enter('post',[0,1,-2])
 await tune('ron',0,{ap:.63,vn:.38,br:.55})
 await take('ron','part',3);await tick(19);await back()
 await walk(0,30)
 for(const side of process.env.ALT?[1,-1]:[-1,1]){
  if((await state()).z<32)await walk(side*5,30)
  await walk(side*5,37)
  if(side<0){
   await enter('epr');await tune(A,0,{eprA:.68,eprB:.34,eprGate:.57});await take(A,'vane',3)
  }else{
   await enter('tesla');await tune(A,0,{fold:.62,res:.41});await take(A,'tine',2)
  }
  await back()
 }
 await walk(0,39);await enter('dil')
 await select(A,'vane','Paired vane');await hit(0);await select(A,'tine','Tuning tine');await hit(1)
 await tune(A,2,{dil:.57,obs:.38});await take(A,'ring',4);await back()
 await road([-5,37],[-5,30],[0,30]);await enter('lockSt')
 await hit(0);await p.locator('#ronTray button').first().tap({timeout:2000});await tick();await hit(1);await tick(105)
 await take(A,'ash',4)
 assert(await p.locator('#ch3Intro').isVisible())
 await go();await p.locator(process.env.ALT?'#ch3Skip':'#ch3Begin').tap({timeout:2000});await tick(49);assert(!(await state()).ch3.gate)
 await walk(-5.2,46.35);await enter('gateSt',[3.3,1.1,.25]);await hit(0);assert((await state()).ch3.gate);await tick(30);await back()
 await road([-3.9,46.6],[-1.25,46.6],[-1.25,48],[0,53],[0,56])
 await walk(-6,56);await enter('coast')
 if(process.env.ALT){
  await hit(0);await tick(12);await go();await enter('coast')
  assert.equal((await state()).ch3.sig,0)
 }
 await hit(0)
 const seq=[]
 for(let i=0;i<58;i++){
  const lit=await E(()=>inspect.parts.slice(0,3).findIndex(c=>c.o.children.some(o=>[0xffd9a0,0x9fe8ff,0xa8ffc8].includes(o.material?.color?.getHex()))))
  if(lit>=0&&seq.at(-1)!==lit)seq.push(lit)
  await tick()
 }
 assert.equal(seq.length,8);await tick(10)
 for(const v of seq)await hit(v)
 assert.equal((await state()).ch3.sig,2)
 const coastTune=async()=>{const t=(await state()).ch3;await tune(B,3,{phase:.63,amp:.38+(t.obs-.4)*.18+t.sigRef,clear:.57})}
 await coastTune();await take(B,'tide',6);await back()
 await walk(6,56);await enter('bench')
 for(let i=0;i<3;i++){
 const angle=await E(i=>inspect.parts[i].o.children[0].rotation.z,i)
 await tick(Math.round((2*Math.PI-angle)/(.68+i*.29)*10))
 await hit(i);assert.equal((await state()).ch3.rings,i+1)
 if(i===0&&process.env.ALT){await go();await enter('bench');assert.equal((await state()).ch3.rings,1)}
 }
 const benchTune=async()=>{const t=(await state()).ch3;await tune(B,3,{bendA:.58+t.ringRef0,bendB:.36+(t.phase-.63)*.16+t.ringRef1,bendC:.66+t.ringRef2})}
 await benchTune();await take(B,'cast',6);await back()
 await road([0,56],[0,61])
 if(process.env.ALT){
  await enter('weightSt');await tune(B,0,{bal:.62})
  for(let i=0;i<3;i++){
   await tick(await E(()=>Math.round((Math.PI-(clock*1.9%Math.PI))/.19)))
   await hit(1)
  }
  await tick(105);await take(B,'weight',2);await back()
 }else{
 await enter('spareSt');await hit(0);await tick(10);await hit(1);assert.equal((await state()).ch3.spare,2);await back()
 }
 await walk(0,63.7);await enter('archSt')
 await select(B,'tide','Tide tooth');await hit(0);await select(B,'cast','Cast interlock');await hit(1)
 await hit(2);await tick(46)
 const pos=await E(()=>Math.round(inspect.p.getObjectByName('observation sphere').position.x/1.7)+1)
 await tick(6);await hit(2+pos);assert.equal((await state()).ch3.track,2)
 const t=(await state()).ch3
 await tune(B,5,{rate:.56+(t.bendB-.36)*.18,obs:.4+t.trackRef});await take(B,'arch',7);await back()
 const gauges=()=>E(()=>Object.fromEntries(Object.entries(ch3Coh).map(([k,f])=>[k,f()])))
 console.log(await gauges())
 await road([0,56],[-6,56]);await enter('coast');await coastTune();await back()
 await walk(6,56);await enter('bench');await benchTune();await back()
 console.log(await gauges())
 await road([0,56],[0,64.2],[6.6,65],[6.6,71.9],[0,72.2]);await enter('platSt')
 await select(B,'arch','Archive spindle');await hit(0);await select(A,'ash','Ash key');await hit(1)
 if(process.env.ALT)await select(B,'weight','Counterweight')
 else await select(B,'spare','Spare interlock')
 await hit(4);assert((await state()).ch3.shield)
 for(const k of (await state()).ch3.relOrder)await hit(5+'cba'.indexOf(k))
 await tick(110);await shot('platform');await take(B,'carry',8);await hit(9);await go()
 const end=(await state()).ch3
 assert(end.done&&end.carry===2&&end.envelope)
 const snapshot=await E(()=>JSON.stringify(s))
 await p.goto(new URL('chapter3.html',p.url()).href)
 await tick()
 assert.equal(await E(()=>localStorage.getItem('meridian.story.ii-iii')),snapshot)
 assert.equal((await state()).ch3.done,0)
 console.log('PASS II → III and final reload')
 assert.deepEqual(errors,[])
 }catch(e){console.error(e.message,e.stack.split('\n')[2]);console.error(JSON.stringify(await state()).slice(245));process.exitCode=1}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
