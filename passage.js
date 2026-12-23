"use strict";
const cabinIndex=stations.length
init({boarded:false,beltL:0,beltR:0,glassDraw:0,trim:-1,rpm:0,throttle:0,dwell:0,scoutLift:0,burst:false,clipY:0,overruns:0})
let jump=null,previewing=false
specs[4].views.push({name:'Second tide',at:[0,1.647,1.927],az:.153,el:.015,d:2.36,span:1.63,width:1.43,visible:()=>S.era==='home'})
function eraShift(destination){
 if(jump)return
 jump={to:destination,t:0}
 sfx('heavy',4);sfx('chime',1)
}
function zone(){
 const e=dryHall()?'solar':S.era
 window.shiftLight?.(e)
 water.visible=forge.visible=stations[5].visible=e==='now'
 const old=e==='now'
 orr.visible=old;flames.visible=old
 lineShaftWorks.forEach(o=>o.visible=old)
 window.legacyOff?.(!old)
 pod.visible=old||e==='past'
 stations[cabinIndex].visible=pod.visible
 
}
function tickTime(dt){
 if(!jump)return
 jump.t+=dt
 let x=cl(jump.t/1.76,0,1)
 $('flash').style.opacity=Math.pow(sin(pi*x),2.4)
 if(x>=.5&&!jump.switched){
 jump.switched=true
 let dest=jump.to
 S.trace.push({from:S.era,to:dest,cycle:S.cycle})
 S.era=dest;S.run=false;S.boarded=false;S.rpm=S.throttle=S.dwell=S.beltL=S.beltR=S.glassDraw=0;S.trim=-1
 S.visor=dest==='home'?0:1.72
 if(dest==='now')backToWorks()
 zone()
 arrive()
 save()
 }
 if(x===1)jump=null
}
{
 const id=cabinIndex, p=group(scene), cockpit=group(p,0,1.712,2.259)
 cockpit.rotation.y=0;cockpit.rotation.x=.0;p.userData.id=id
 stations.push(p);names.push('Pilot seat')
 const metal=mat(0x244754),ceramic=mat(0xd8ebdf),lamp=flat(0x81ffe9),scarlet=mat(0xbb3a1d)
 const outside=group(p,0,1.45,1.74)
 for(let s of [-1,1]){
  rod(outside,black,[s*.26,.43,-.74],[s*.083,0,0],.038)
  box(outside,brass,s*.079,0,0,.129,.118,.056)
 }
 const tongue=cyl(outside,scarlet,0,0,.05,.085,.075,'z')
 const litBuckle=group(outside,0,0,.109);glow(litBuckle,0,0,0,.65,0x80fffb)
 bind(outside,{station:4,id:'enter',name:'Pilot cradle',kind:'tap',enabled:()=>S.coreFit&&!S.boarded&&!previewing&&possible(),tap:()=>{
   if(S.era==='now'){S.boarded=true;sfx('click',4);aimAt(V(0,1.70,2.26),1.18,.94)}
   else{S.run=true;sfx('latch',4);eraShift('now')}
 }})
 const done=()=>S.era==='home'
 const possible=()=>S.era==='now'&&!S.cycle||S.era==='past'&&S.pastFixed
 const belted=()=>S.beltR>.167&&S.beltL>.167
 const sealed=()=>belted()&&S.glassDraw>.337
 const ready=()=>sealed()&&possible()&&(S.era!=='now'||driven())
 // Red enamel tongue, two belts and an independent glass draw suspended in the doorway.
 const fascia=group(cockpit)
 box(fascia,metal,0,-.083,-.048,.82,.383,.058)
 box(fascia,brass,0,.097,-.035,.817,.011,.071)
 for(let s of [-1,1]){
 box(fascia,ceramic,.407*s,-.08,-.015,.011,.38,.035)
 const k=s<0?'beltL':'beltR',clip=group(cockpit)
 box(clip,black,s*.177,0,-.022,.32,.054,.025)
 box(clip,s<0?brass:steel,0,0,0,.084,.056,.044)
 box(clip,scarlet,s*.026,0,.025,.016,.056,.011)
 if(s<0)box(clip,brass,.051,0,0,.03,.028,.016)
 bind(clip,{id:k,station:id,name:'Harness tongue',kind:'pull',axis:[-s,0,0],get:()=>S[k],set:n=>{if(!S.glassDraw)S[k]=cl(n,0,.176)},end:()=>{S[k]=S[k]>.151?.176:0;sfx(S[k]?'latch':'click',4)}})
 clip.name=k
 }
 let slide=group(cockpit,.333,0,.014)
 cyl(slide,scarlet,0,0,0,.016,.107,'x')
 for(let s of [-1,1])cyl(slide,brass,s*.05,0,0,.018,.013,'x')
 cyl(fascia,iron,.333,.034,-.013,.009,.403)
 bind(slide,{id:'draw',name:'Canopy draw',station:id,kind:'pull',axis:[0,-1,0],get:()=>S.glassDraw,set:v=>{
 S.glassDraw=cl(v,0,belted()?.35:.24)
 },end:()=>{S.glassDraw=S.glassDraw>.324?.35:0;sfx(S.glassDraw?'heavy':'hiss',4)}})
 function dial(x,offset){
 let g=group(cockpit,x,.004,0)
 cyl(g,ceramic,0,0,0,.081,.012,'z')
 ring(g,brass,0,0,.005,.081,.006)
 for(let j=-9;j<=9;j++){
 let a=j*.245;box(g,ink,.065*sin(a),.065*cos(a),.01,.002,j%3?.007:.014,.004).rotation.z=-a}
 let arc=ring(g,flat(0x168877),0,0,.011,.069,.005,'z',.6);arc.rotation.z=offset+pi/2-.3
 let n=group(g);box(n,scarlet,0,.026,.016,.005,.083,.004);cyl(n,metal,0,0,.02,.01,.008,'z');return n}
 const ink=mat(0x172d30),left=dial(-.157,0),right=dial(.117,-1.42)
 // A normally open exhaust under a spring leaf. Holding it charges the
 // plenum. Releasing vents it, while the rotor coasts under its own inertia.
 const foot=group(cockpit,.121,-.134,.032),diaphragm=group(cockpit,-.157,-.158,.036)
 box(fascia,ink,.121,-.175,.013,.179,.131,.034)
 for(let s of [-1,1]){
   cyl(foot,brass,.089*s,0,0,.014,.031,'x')
   box(fascia,steel,s*.069-.157,-.169,.028,.017,.154,.044)
 }
 box(foot,scarlet,0,-.046,.015,.144,.113,.024)
 for(let i=0;i<5;i++)box(foot,ink,0,-.016-.016*i,.029,.117,.005,.009)
 cyl(diaphragm,ink,0,0,0,.057,.033,'z')
 const disc=cyl(diaphragm,brass,0,0,.015,.049,.037,'z')
 const catchPlate=group(diaphragm,0,0,.049)
 box(catchPlate,steel,0,0,0,.131,.038,.022)
 for(let s of [-1,1])cyl(catchPlate,scarlet,s*.051,0,.008,.011,.029,'z')
 const split=group(diaphragm)
 for(let s of [-1,1])box(split,scarlet,.011*s,.012*s,.037,.011,.044,.016).rotation.z=.53
 bind(foot,{id:'clutch',name:'Exhaust leaf',station:id,kind:'hold',enabled:()=>S.boarded&&!S.burst,
   hit:()=>[.121,1.533,2.321],start:()=>sfx(ready()?'click':'grind',4,.55),end:()=>sfx('hiss',4,.32)})
 bind(catchPlate,{id:'reseat',name:'Blown seal retainer',station:id,kind:'pull',axis:[0,1,0],enabled:()=>S.burst,
   get:()=>S.clipY,set:v=>S.clipY=cl(v,0,.082),
   end(){if(S.clipY>.072){S.burst=false;sfx('latch',4)}S.clipY=0}})
 let timing=[]
 for(let i=0;i<5;i++)timing.push(cyl(fascia,black,-.045+.022*i,.07,.009,.007,.017,'z'))
 // The old plate bears the destination bearing, with a lighthouse instead of a code.
 const face=tex((c,n)=>{
 c.fillStyle='#d9ebe2';c.fillRect(0,0,n,n);c.fillStyle='#254e58'
 c.beginPath();c.moveTo(179,357);c.lineTo(221,143);c.lineTo(291,143);c.lineTo(333,357);c.fill()
 c.fillRect(199,125,114,20);c.fillRect(226,54,60,66)
 c.fillStyle='#bd452c';c.fillRect(181,89,150,12)
 c.fillStyle='#234552';for(let j=0;j<3;j++){c.beginPath();for(let x=40;x<470;x++)c.lineTo(x,401+j*24+8*sin(x*.041));c.lineWidth=8;c.stroke()}
 })
 mesh(fascia,new T.PlaneGeometry(.082,.099),new T.MeshBasicMaterial({map:face}),0,-.154,.006)
 let signal=cyl(cockpit,black,0,-.121,.01,.008,.014,'z'),overload=0
 let eyeView={name:'Helm',at:[0,1.825,1.64],az:pi,el:0,d:.518,span:.85,width:1.01,locked:true}
 station(id,{views:[eyeView],note:'My palm covered the ribbed exhaust leaf. Pressure rose at once. The ring took longer. Lift too late and the seal blows down its guides.',
 tick(dt){
  outside.visible=S.coreFit&&!S.boarded&&S.era!=='home';
  tongue.material=possible()?S.era==='now'?scarlet:lamp:black;litBuckle.visible=possible()&&S.era!=='now'
  if(jump&&S.run&&!S.boarded)S.visor=1.72*cl(1-jump.t/.75,0,1)
  cockpit.visible=S.boarded
  if(S.boarded)S.visor=1.72*(1-S.glassDraw/.35)
  for(let k of ['beltL','beltR'])cockpit.getObjectByName(k).position.set((k==='beltR'?1:-1)*(.218-S[k]),.177,.034)
  slide.position.y=.226-S.glassDraw
  const press=drag?.c?.id==='clutch'&&S.boarded&&!S.burst
  foot.rotation.x+=((press?0:-.59)-foot.rotation.x)*(1-Math.exp(-dt*23))
  const charge=ready()&&S.boarded&&!S.burst
  S.throttle=cl(S.throttle+dt*(!charge?-1.86:press?.38:-.226),0,1.56)
  S.rpm+=(S.throttle*1.06-S.rpm)*(1-Math.exp(-dt*1.63))
  left.rotation.z=cl((1-S.throttle)*2.02,-2,2)
  right.rotation.z=cl(1.96-S.rpm*3.38,-2.15,1.99)
  catchPlate.position.y=S.burst?-.079+S.clipY:0
  split.visible=S.burst;disc.material=S.burst?ink:brass
  signal.material=charge&&S.throttle<1.22?lamp:scarlet
  let stable=charge&&Math.abs(left.rotation.z)<.30&&Math.abs(right.rotation.z+1.42)<.30
  if(S.boarded&&!jump){
   S.dwell=cl(S.dwell+(stable?dt:-dt*1.06),0,2.2)
   overload=(S.rpm>1.28||S.throttle>1.34)?overload+dt:0
   if(overload>.41){S.throttle=S.dwell=overload=0;S.burst=true;S.overruns++;sfx('strike',4);sfx('hiss',4)}
   if(S.dwell>=2.1){S.run=true;eraShift('future')}
  }
  if(S.boarded)S.spin+=S.rpm*dt*6.2
  timing.forEach((o,i)=>o.material=S.dwell>(i+.5)*.4?lamp:ink)
 }})
 // Pulling the mirror down on the orrery borrows the next sightline without moving matter.
 const mirror=group(orr,1.98,2.59,1.43)
 ring(mirror,brass,0,0,0,.276,.028);cyl(mirror,glass,0,0,0,.266,.028,'z')
 rod(mirror,steel,[0,-.3,0],[0,-.56,0],.037);ball(mirror,red,0,-.56,0,.073)
 bind(mirror,{station:1,id:'lens',name:'Tide mirror',kind:'pull',axis:[0,-1,0],get:()=>S.scoutLift,set:v=>S.scoutLift=cl(v,0,.44),
 end:()=>{if(S.scoutLift>.37){S.scout=true;sfx('click',1);window.vision?.()}S.scoutLift=0}})
 const tick=specs[1].tick
 specs[1].tick=dt=>{tick(dt);mirror.visible=S.seatEarned&&S.era==='now';mirror.position.y=2.59-S.scoutLift}
}
