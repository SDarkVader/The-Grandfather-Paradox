"use strict";
const cabinIndex=stations.length
init({boarded:false,beltL:0,beltR:0,glassDraw:0,trim:-1,rpm:0,throttle:0,dwell:0,scoutLift:0,burst:false,clipY:0,overruns:0})
let jump=null,previewing=false
specs[4].views.push({name:'Second tide',at:[0,1.647,1.927],az:.153,el:.015,d:2.36,span:1.63,width:1.43,visible:()=>S.era==='home'})
function eraShift(destination){
 if(jump)return
 const direct=destination==='future'&&coveredPassage()
 jump={to:direct?'home':destination,t:0,direct}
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
 if(jump.direct&&!S.evidence)archiveRecord('known')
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
 bind(outside,{station:4,id:'enter',name:'Pilot cradle',kind:'tap',enabled:()=>S.coreFit&&!podCycle.loading&&!S.boarded&&!previewing&&possible(),tap:()=>{
   if(S.era==='now'){boardHelm();sfx('click',4)}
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
 let slide=group(cockpit,.346,0,.068)
 cyl(slide,scarlet,0,0,0,.023,.107,'x')
 for(let s of [-1,1])cyl(slide,brass,s*.05,0,0,.018,.013,'x')
 cyl(fascia,iron,.346,.004,.023,.009,.288)
 cyl(slide,brass,0,0,-.025,.018,.055,'z')
 bind(slide,{id:'draw',name:'Canopy draw',station:id,kind:'pull',axis:[0,-1,0],get:()=>S.glassDraw,set:v=>{
 S.glassDraw=cl(v,0,belted()?.35:.24)
 },end:()=>{S.glassDraw=S.glassDraw>.324?.35:0;sfx(S.glassDraw?'heavy':'hiss',4)}})
 const ink=mat(0x142633),ivory=flat(0xe3efe7),redTip=flat(0xff6b36)
 function dial(x,offset,scale){
   const g=group(cockpit,x,.004,.012)
   const map=tex((c,n)=>{
     const r=n/2
     c.translate(r,r);c.scale(r/128,r/128)
     const grad=c.createRadialGradient(-13,-9,8,0,0,128)
     grad.addColorStop(0,'#284652');grad.addColorStop(.84,'#112634');grad.addColorStop(1,'#07131d')
     c.fillStyle=grad;c.fillRect(-128,-128,256,256)
     c.strokeStyle='#789b9c';c.lineWidth=1.5;c.beginPath();c.arc(0,0,116,0,tau);c.stroke()
     c.textAlign='center';c.textBaseline='middle'
     for(let j=0;j<=40;j++){
       const a=(j-20)*.105,big=j%5===0
       c.save();c.rotate(a);c.fillStyle=j>36?'#ff7647':'#d3e3d8'
       c.fillRect(big?-2.2:-1,-105,big?4.4:2,big?16:9)
       c.restore()
       if(big){
         c.font='bold 17px Georgia,serif';c.fillStyle='#edf7ed'
         c.fillText(String(j/5),75*sin(a),-75*cos(a))
       }
     }
     c.fillStyle='#a1c7c4';c.font='bold 16px Georgia,serif';c.fillText(scale,0,63)
     for(const s of [-1,1]){c.fillStyle='#728892';c.fillRect(s*26-6,86,12,4)}
   },256)
   cyl(g,ink,0,0,-.016,.091,.042,'z')
   mesh(g,new T.CircleGeometry(.082,64),new T.MeshBasicMaterial({map}),0,0,.006)
   ring(g,steel,0,0,.003,.086,.006)
   ring(g,brass,0,0,.008,.081,.0017)
   const arc=ring(g,lamp,0,0,.011,.071,.004,'z',.6)
   arc.rotation.z=offset+pi/2-.3
   const n=group(g)
   box(n,ivory,0,.024,.016,.004,.088,.005)
   box(n,redTip,0,.062,.019,.005,.018,.005)
   cyl(n,brass,0,0,.02,.012,.011,'z')
   cyl(n,ink,0,0,.028,.007,.005,'z')
   return n
 }
 const left=dial(-.253,0,'HEAD'),right=dial(.227,-1.42,'RING')
 // Recessed plate and matched rail stops around the glass pull.
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     const x=s*(.292+.017*j)
     box(fascia,ink,x,-.17,-.014,.01,.127,.016)
     box(fascia,steel,x,-.17,-.005,.002,.12,.002)
   }
   for(const h of [.077,-.237]){
     cyl(fascia,steel,.38*s,h,-.012,.012,.011,'z')
     box(fascia,ink,.38*s,h,-.005,.017,.003,.004).rotation.z=.57*s
   }
   box(fascia,steel,s*.18,-.265,.004,.349,.011,.017)
   box(fascia,brass,.346,.004+s*.143,.004,.033,.017,.057)
 }
 // A normally open exhaust under a spring leaf. Holding it charges the
 // plenum. Releasing vents it, while the rotor coasts under its own inertia.
 const foot=group(cockpit,.121,-.134,.032),diaphragm=group(cockpit,-.157,-.158,.036)
 box(fascia,ink,.121,-.175,.013,.179,.131,.034)
 for(let s of [-1,1]){
   cyl(foot,brass,.089*s,0,0,.014,.031,'x')
   box(fascia,steel,s*.069-.157,-.169,.028,.017,.154,.044)
 }
 box(foot,scarlet,0,-.046,.015,.144,.113,.024)
 for(const x of [-.055,.055])cyl(foot,steel,x,-.091,.029,.006,.004,'z')
 ring(diaphragm,steel,0,0,.017,.056,.004)
 ring(diaphragm,brass,0,0,.035,.041,.002)
 for(let j=0;j<10;j++){
   const a=j*tau/10
   cyl(diaphragm,steel,.049*cos(a),.049*sin(a),.035,.003,.005,'z')
 }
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
 // The engraved year sits on four ten-sided drums, driven by a common
 // differential. Losing pressure unwinds the register. Each stop bears
 // on its own pawl, so wobble at one threshold has no effect on the rest.
 const register=group(cockpit,-.013,.004,-.059),wheels=[]
 register.name='Departure / destination register'
 const barrel=tex((c,n)=>{
   c.scale(n/512,n/512)
   c.fillStyle='#09232b';c.fillRect(0,0,512,512)
   c.font='bold 51px Georgia,serif';c.textBaseline='middle';c.textAlign='center'
   for(let i=0;i<10;i++){
     const y=i*51.2
     c.fillStyle='#486971';c.fillRect(0,y,512,1.2)
     c.save();c.scale(11,1);c.fillStyle='#dcf8ed'
     c.fillText(String(i),256/11,y+27.3);c.restore()
   }
 },512)
 const marks=new T.MeshBasicMaterial({map:barrel})
 const positions=[],uv=[],step=tau/10
 for(let j=0;j<10;j++){
   for(const [x,v] of [[-1,0],[-1,1],[1,1],[-1,0],[1,1],[1,0]]){
     const angle=step*(j+.5-v)
     positions.push(.026*x,.086*sin(angle),.086*cos(angle))
     uv.push((x+1)*.5,1-(j+v)*.1)
   }
 }
 const drumSkin=new T.BufferGeometry()
 drumSkin.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 drumSkin.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 cyl(register,steel,0,0,0,.017,.32,'x')
 for(const s of [-1,1]){
   box(register,metal,s*.135,-.081,-.056,.036,.193,.038)
   box(register,metal,s*.132,0,.012,.035,.159,.152)
   box(register,steel,0,s*.036,.088,.298,.013,.018)
   box(register,ink,0,s*.064,.079,.276,.046,.032)
   box(register,brass,0,s*.029,.096,.271,.003,.004)
   cyl(register,brass,s*.134,0,.086,.018,.018,'z')
   cyl(register,ink,s*.134,0,.097,.01,.009,'z')
 }
 for(let i=0;i<4;i++){
   const drum=mesh(register,drumSkin,marks,(i-1.5)*.057,0,0)
   const pawl=group(register,drum.position.x,.071,.108)
   box(pawl,steel,0,-.014,0,.021,.033,.009)
   cyl(pawl,brass,0,0,0,.008,.038,'x')
   const tooth=box(pawl,ink,0,-.029,.005,.02,.006,.003)
   drum.name='Year / '+(1000/10**i)
   wheels.push({drum,pawl,tooth,start:[1,8,9,0][i],turns:[1,3,5,10][i],set:false})
 }
 function dateWheels(){
   for(const [i,w] of wheels.entries()){
     const q=cl(S.dwell/(1.062+i*.331),0,1)
     const t=q*w.turns,phase=t%1
     w.drum.rotation.x=step*(w.start+Math.floor(t)+phase*phase*(3-2*phase))
     w.pawl.rotation.x=q===1?0:.64+.43*sin(pi*phase)
     w.tooth.material=q===1?lamp:ink
     if(!w.set&&q===1)sfx('pin',4,.24+.08*i)
     w.set=q===1
   }
 }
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
 station(id,{views:[eyeView],note:'The instruments at the helm have different scales. Someone scratched a date into the brass between them.',
 tick(dt){
  outside.visible=S.coreFit&&!podCycle.loading&&!S.boarded&&S.era!=='home';
  tongue.material=possible()?S.era==='now'?scarlet:lamp:black;litBuckle.visible=possible()&&S.era!=='now'
  if(jump&&S.run&&!S.boarded)S.visor=1.72*cl(1-jump.t/.75,0,1)
  cockpit.visible=S.boarded
  if(S.boarded)S.visor=1.72*(1-S.glassDraw/.35)
  for(let k of ['beltL','beltR'])cockpit.getObjectByName(k).position.set((k==='beltR'?1:-1)*(.218-S[k]),.177,.034)
  slide.position.y=.131-S.glassDraw*.73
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
  if(S.boarded)dateWheels()
 }})
}
