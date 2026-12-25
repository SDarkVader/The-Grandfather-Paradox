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
 await p.goto(process.argv[4]||'http://127.0.0.1:8111/rift/')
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
 const n=Math.ceil(l/.326)
 await touch('touchStart',rect.x+rect.width*(.5+.33*a/(.326*n)),rect.y+rect.height*(.5+.33*b/(.326*n)))
 await tick(n);await touch('touchEnd');await tick()
 }
 throw Error('walk '+[x,z])
 }
 async function enter(id,point=[0,0,0]){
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
 await tick(3);assert(await E(()=>!!cut||s.run>0),'accidental skip')
 await p.locator('#skip').tap();await tick(2)
 }
 try{
 await go()
 if(await E(()=>opening<1)){await p.touchscreen.tap(w/2,h/2);await tick(4);assert(await E(()=>opening<1));await tick(64)}
 await shot("landing");await enter(1,[0,.79,.82]);await work(0);await work(1);await back()
 console.log('retainer')
 await walk(2.1,5);await enter(5,[0,0,.34]);await work(0);await back()
 await walk(1.61,7.51);await enter(2,[0,.32,-.4])
 await shot("mag");await work(2)
 async function roll(path){
 for(const dir of path){
 const [x,y]=await E(()=>screenPoint(anchor(field.parts[0])))
 const [u,v]={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[dir]
 await drag(x,y,x+u*h*.1,y+v*h*.1);await tick(3)
 }
 }
 await roll('RDDL');assert.deepEqual(await E(()=>[s.cx,s.cy]),[1,0])
 await roll('DDL')
 assert.equal(await E(()=>field.parts[1].enabled()),false)
 const before=await E(()=>[s.cx,s.cy,s.ax,s.ay,s.az])
 await go();assert.deepEqual(await E(()=>[s.cx,s.cy,s.ax,s.ay,s.az]),before)
 await enter(2,[0,.32,-.4])
 await roll('RUUUUL')
 await roll('DRDRDLLD')
 await shot('dock');await work(1);await tick(19);await shot("coil");await skip()
 console.log('magnet')
 await walk(-4.4,5);await enter(0,[0,.1,.35])
 await shot("wreck");await work(2);await work(3);assert(await E(()=>s.dogs[0]<.1))
 await work(1);await work(4,0);await work(3);await work(5);await work(0)
 assert(await E(()=>!!cut));await tick(63)
 console.log('wreck')
 await go();assert.equal(await E(()=>s.bearing),1)
 await walk(-7,8.51);await walk(-11,8.5);await walk(-11,-4)
 await enter(6,[0,.01,.31]);await work(0);await back()
 await walk(-7,-4);await enter(3,[-1.87,.32,.3])
 console.log('bridge')
 await work(0);await work(1);await work(6);await shot("span")
 await work(2);assert(await E(()=>s.rack[0]<1));await tick(14)
 const [a,b,u,v]=await E(()=>[...screenPoint(anchor(drive.parts[3])).slice(0,2),...stroke(drive.parts[3])])
 await touch('touchStart',a,b);await touch('touchMove',a+u,b+v)
 await tick(2);await touch('touchEnd');await tick(33)
 await work(4);await tick(43);assert(await E(()=>s.rack[2]===1&&!engaged()))
 await work(2);assert(await E(()=>s.rack[0]<1))
 await tick(14);await work(3);await tick(32);await shot('echo')
 await work(2);await tick(3);assert(await E(()=>seated()));await work(5);await tick(19);await shot("link");await skip()
 assert(await E(()=>inspect===receiver))
 console.log('sled')
 await shot("craft");await work(2);await work(0);await work(1);await work(2,0);await work(3);await tick(32);await shot("away")
 await tick(84)
 assert(await E(()=>s.done));await go();assert(await E(()=>s.done));assert.deepEqual(errors,[])
 console.log('PASS',w,h)
 }catch(e){console.error(e,await E(()=>[s,stations.indexOf(inspect),cut?.kind,events.slice(-10),back.outerHTML,document.elementFromPoint(35,33).id]));process.exitCode=1}
 finally{await b.close()}
})()
