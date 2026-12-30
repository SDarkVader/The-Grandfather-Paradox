"use strict";
init({inlet:0,returning:0,pans:[0,0,0,0,0],trip:false,reset:0,feed:false,locked:false,keelEarned:false,stroke:0})
init({panSlot:S.pans.map((s,i)=>s?S.pans.slice(0,i).filter(t=>t===s).length:0)})
const head=()=>S.inlet-S.returning,flow=()=>S.inlet+S.returning
const pressureOK=()=>Math.abs(head()-(S.cast?3:6))<=.6
const speedOK=()=>Math.abs(flow()-(S.cast?9:10))<=.6
const pumpReady=()=>!S.trip&&pressureOK()&&speedOK()&&S.feed
const driven=()=>pumpReady()&&S.stroke>=1
const hot=()=>driven()&&!S.cast,wind=()=>driven()
{
const world=(x,y,z)=>[x-6.2,y,z-5.1], panel=group(water,1.91,2.04,1.16)
const nickel=mat(0xc0d8d8,61), porcelaine=mat(0x186977,76), ink=mat(0x112530)
box(panel,porcelaine,0,0,0,1.97,2.16,.155)
for(let i of [-1,1]){
 box(panel,brass,.947*i,0,.078,.034,2.08,.03)
 box(panel,brass,0,1.038*i,.078,1.92,.034,.03)
 for(let j of [-1,1])screw(panel,i*.91,j*.995,.105)
}
plaque(panel,'H E A D      •      F L O W',0,.931,.091,1.39)
const dials=[]
// One scale per instrument. Each hand, target shoe and engraved tick is
// indexed from the same zero and span. Clockwise from twelve is positive.
const sweep=pi*1.26
const copper=flat(0xea6a17),cold=flat(0x167ca8),needle=flat(0x0b1f2b)
function gauge(i){
 const g=group(panel,i*.84-.42,.444,.103),name=i?'Flow':'Head'
 const min=i?0:-12,max=i?15:12,step=sweep/(max-min)
 const angleAt=n=>(n-(max+min)/2)*step
 cyl(g,nickel,0,0,.017,.408,.085,'z')
 ring(g,steel,0,0,.066,.379,.024)
 ring(g,brass,0,0,.077,.359,.007)
 const map=tex((c,n)=>{
  const grad=c.createRadialGradient(256,256,0,256,256,255)
  grad.addColorStop(0,'#fffbe6');grad.addColorStop(.86,'#f2f2dc');grad.addColorStop(1,'#9aafaa')
  c.fillStyle=grad;c.fillRect(0,0,n,n);c.translate(256,256)
  for(let j=0;j<3000;j++){c.fillStyle='#3d261015';c.fillRect(rnd()*512-256,rnd()*512-256,2,2)}
  c.textAlign='center';c.textBaseline='middle'
  if(!i){
   c.strokeStyle='#ab3927';c.lineWidth=13;c.beginPath()
   c.arc(0,0,229,angleAt(7.5)-pi/2,angleAt(12)-pi/2);c.stroke()
  }
  for(let n=min;n<=max;n++){
   const a=angleAt(n),major=n%3===0
   c.fillStyle=!i&&n>=8?'#a53621':'#102932'
   c.save();c.rotate(a)
   c.fillRect(major?-5:-3,-218,major?10:6,major?33:20)
   c.restore()
   if(major){
    c.font='bold 39px Georgia,serif'
    c.fillText(String(n).replace('-','−'),154*sin(a),-154*cos(a)+2)
   }
  }
  c.fillStyle='#476060';c.font='bold 22px Georgia,serif'
  c.fillText(i?'G P M':'LB / IN²',0,-81)
 })
 mesh(g,new T.CircleGeometry(.36,80),new T.MeshBasicMaterial({map}),0,0,.073)
 const band=ring(g,copper,0,0,.08,.324,.017,'z',1.2*step)
 const hand=group(g,0,0,.106)
 hand.name=name+' needle'
 box(hand,needle,0,.129,0,.018,.39,.01)
 mesh(hand,new T.ConeGeometry(.021,.087,8),needle,0,.294,0)
 cyl(hand,needle,0,-.058,0,.023,.012,'z')
 cyl(hand,brass,0,0,.005,.046,.034,'z')
 cyl(hand,needle,0,0,.024,.028,.012,'z')
 box(hand,nickel,0,0,.031,.032,.006,.003)
 // A curved counter behind the brass aperture. Roll a preprinted strip
 // through the window instead of painting a new texture on every frame.
 const rows=max-min+1,strip=document.createElement('canvas')
 strip.width=256;strip.height=2048
 const c=strip.getContext('2d'),row=strip.height/rows
 c.fillStyle='#071b24';c.fillRect(0,0,strip.width,strip.height)
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+row*.97+'px Georgia,serif'
 for(let n=min;n<=max;n++){
  c.fillStyle='#ffefc7'
  c.save();c.translate(128,(n-min+.54)*row)
  c.scale(256/(row*1.88),1)
  c.fillText(String(n).replace('-','−'),0,0,row*1.67)
  c.restore()
 }
 const tape=new T.CanvasTexture(strip);tape.colorSpace=T.SRGBColorSpace
 tape.repeat.y=.975/rows
 const arc=new T.PlaneGeometry(.244,.135,1,12),pos=arc.attributes.position
 for(let k=0;k<pos.count;k++)pos.setZ(k,-(pos.getY(k)**2)/.36)
 box(g,brass,0,-.17,.086,.285,.171,.021)
 box(g,needle,0,-.17,.096,.26,.148,.008)
 mesh(g,arc,new T.MeshBasicMaterial({map:tape}),0,-.17,.115).name=name+' counter'
 cyl(g,brass,0,-.297,.083,.039,.021,'z')
 const limit=cyl(g,needle,0,-.297,.1,.028,.018,'z')
 let reading=null
 dials.push((value,target,dt)=>{
  const delta=reading===null?0:value-reading
  reading=Math.abs(delta)<.012?value:value-delta*Math.exp(-dt*31)
  tape.offset.y=1-(reading-min+.5)/rows-tape.repeat.y/2
  hand.rotation.z=-angleAt(reading)
  band.rotation.z=pi/2-angleAt(target+.6)
  band.material=S.cast?cold:copper
  limit.material=value===target?mint:needle
 })
}
gauge(0);gauge(1)
let was=false
for(const v of valves)v.visible=false
// The inlet and return each have a pressure piston, a spring and a three-place
// weighing table. A lifted standard is no longer supported by either piston.
const rack=group(water,1.91,.65,1.692),tables=[],stones=[]
const standardZ=1.707,zeroY=1.933,stepY=.016
const rackX=i=>.95+.48*i,panX=side=>side===1?1.31:2.51
const load=side=>S.pans.reduce((n,s,i)=>n+(s===side?i+1:0),0)
const updateLoad=()=>{
 S.inlet=load(1);S.returning=load(2)
 if(head()>(S.cast?3:6)+.5&&!S.trip){S.trip=true;S.reset=0;sfx('hiss',0);say('Steam spills past the relief valve.')}
 if(!pressureOK()||!speedOK()||S.trip){S.feed=false;S.stroke=0}
}
updateLoad()
box(rack,oak,0,-.193,0,2.399,.114,.474)
box(rack,steel,0,-.225,.249,2.409,.055,.053)
for(let x of [-1.038,1.038]){
 box(rack,porcelaine,x,-.4,0,.135,.355,.28)
 box(rack,brass,x,-.551,0,.23,.041,.302)
 rod(rack,nickel,[x,-.265,-.132],[x,.124,-.534],.039)
}
for(let i=0;i<5;i++){
 let x=rackX(i)-1.91
 cyl(rack,brass,x,-.137,0,.18,.027)
 cyl(rack,ink,x,-.119,0,.149,.015)
 screw(rack,x,-.226,.275,.022)
 for(let s of [-1,1])box(rack,steel,x+s*.174,-.116,0,.028,.054,.31)
}
batch(rack,true)
for(let side of [1,2]){
 const x=panX(side),color=side===1?rust:porcelaine
 const seat=group(water,x,0,standardZ),pan=group(seat),spring=group(seat,0,1.304,0)
 for(let s of [-1,1]){
  let dx=s*.405
  box(seat,steel,dx,1.172,-.274,.101,.08,.304)
  cyl(seat,steel,dx,1.441,-.156,.024,.518)
  cyl(seat,brass,dx,1.276,-.156,.047,.253)
  cyl(pan,nickel,dx,-.265,-.156,.041,.203)
  box(pan,steel,dx,-.166,0,.062,.09,.413)
 }
 line(seat,nickel,[[0,1.351,0],[0,1.043,0],[0,1.043,-.391]],.043)
 cyl(seat,ink,0,1.205,0,.122,.195)
 cyl(seat,color,0,1.211,0,.128,.129)
 for(let h of [1.132,1.292])cyl(seat,brass,0,h,0,.141,.026)
 cyl(pan,nickel,0,-.393,0,.054,.497)
 const pts=Array.from({length:112},(_,i)=>V(.1*sin(i*.401),i/111,.1*cos(i*.401)))
 mesh(spring,new T.TubeGeometry(new T.CatmullRomCurve3(pts),111,.019,7,false),brass,0,0,0)
 box(pan,nickel,0,-.153,0,1.015,.057,.414)
 box(pan,color,0,-.192,.208,.809,.111,.042)
 plaque(pan,side===1?'I N L E T     +':'R E T U R N     −',0,-.188,.231,.72)
 for(let s of [-1,1]){
  box(pan,brass,s*.502,-.109,0,.027,.149,.403)
  box(pan,nickel,0,-.121,s*.198,.956,.026,.035)
 }
 for(let j of [-1,0,1]){
  cyl(pan,ink,j*.317,-.118,0,.145,.016)
  ring(pan,brass,j*.317,-.111,0,.143,.009,'y')
 }
 const y=zeroY-stepY*load(side)
 pan.position.y=y
 tables.push({side,pan,spring,y,vel:0})
}
const slots=[0,-.317,.317]
function berth(i){
 const side=S.pans[i]
 if(!side)return [rackX(i),.65]
 return [panX(side)+slots[S.panSlot[i]],tables[side-1].y]
}
function commit(i,side){
 if(side){
  const target=stones[i].m.position.x-panX(side)
  const free=[0,1,2].filter(k=>!S.pans.some((s,j)=>j!==i&&s===side&&S.panSlot[j]===k))
  S.panSlot[i]=free.sort((a,b)=>Math.abs(slots[a]-target)-Math.abs(slots[b]-target))[0]
 }
 S.pans[i]=side
 updateLoad()
 if(side)tables[side-1].vel-=.099*(1+i)
 sfx(side?'heavy':'latch',0,.29+.073*i)
}
for(let i=0;i<5;i++){
 const m=group(water),metal=[nickel,brass,steel,rust,porcelaine][i],r=.11+.008*i,h=.14+.017*i
 const stamp=tex((c,n)=>{
  c.fillStyle='#10252c';c.fillRect(0,0,n,n)
  c.strokeStyle='#deb576';c.lineWidth=22;c.strokeRect(12,12,n-24,n-24)
  c.fillStyle='#fff0c3';c.textAlign='center';c.font='bold 422px Georgia';c.fillText(String(i+1),n/2,396)
 },512)
 const stampMat=new T.MeshBasicMaterial({map:stamp})
 cyl(m,brass,0,-.094,0,.139,.034)
 mesh(m,new T.CylinderGeometry(r*.871,r,h,[6,8,12,5,28][i]),metal,0,-.077+h/2,0)
 cyl(m,nickel,0,h-.079,0,.098,.019)
 cyl(m,ink,0,h-.05,0,.034,.05)
 cyl(m,brass,0,h-.026,0,.07,.028)
 box(m,metal,0,0,.116,.198,.185,.076)
 mesh(m,new T.PlaneGeometry(.188,.178),stampMat,0,0,.156)
 const p=berth(i);m.position.set(...p,standardZ)
 const stone={m,held:false,x:0,y:0,source:0}
 stones.push(stone)
 const anchor=()=>world(m.position.x,m.position.y,m.position.z+.158)
 bind(m,{station:0,enabled:()=>!driven(),id:'weight'+(i+1),name:(i+1)+' lb standard',kind:'plane',axis:[0,0,1],origin:anchor,hit:anchor,
  get:()=>S.pans[i],
  move:v=>{
   if(!stone.held){
    if(v.lengthSq()<.00036)return
    stone.held=true;stone.x=m.position.x;stone.y=m.position.y;stone.source=S.pans[i]
    sfx('click',0,.52)
   }
   m.position.set(cl(stone.x+v.x,.51,3.34),cl(stone.y+v.y,.47,3.11),standardZ+.233)
   m.rotation.z=cl(-v.x*.057,-.104,.104)
  },
  end(){
   if(!stone.held)return
   stone.held=false
   const {x,y}=m.position,side=x<1.91?1:2
   let dest=stone.source
   if(y<1.11)dest=0
   else if(Math.abs(y-tables[side-1].y)<.45&&Math.abs(x-panX(side))<.61){
    if(S.pans.filter(t=>t===side).length<3||side===stone.source)dest=side
    else sfx('strike',0,.49)
   }
   commit(i,dest)
  }})
}
// Keep S.pans and hydraulic interlocks at the last committed placement
// while a standard is carried. Only supported weights bear on the springs.
function supported(side){
 return S.pans.reduce((sum,s,i)=>sum+(s===side&&!stones[i].held?i+1:0),0)
}
function settle(dt,inlet,returning){
 for(let q of tables){
  const target=zeroY-stepY*(q.side===1?inlet:returning)
  const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n
  for(let j=0;j<n;j++){
   q.vel+=((target-q.y)*278-q.vel*17)*h
   q.y+=q.vel*h
  }
  q.pan.position.y=q.y
  q.spring.scale.y=q.y-1.48
 }
 for(let [i,{m,held}] of stones.entries()){
  if(held)continue
  const [x,y]=berth(i),t=1-Math.exp(-dt*32)
  m.position.x+=(x-m.position.x)*t
  m.position.y+=(y-m.position.y)*t
  m.position.z+=(standardZ-m.position.z)*t
  m.rotation.z*=1-t
 }
}
let latch=group(water,1.9,3.26,1.3)
cyl(latch,iron,0,0,0,.15,.36)
let relief=group(latch)
cyl(relief,brass,0,.031,0,.067,.758)
cyl(relief,red,0,.4,0,.174,.11)
bind(relief,{id:'reset',enabled:()=>S.trip,station:0,kind:'pull',name:'Relief cap',axis:[0,-1,0],get:()=>S.reset,set:n=>{
 if(!S.trip)return
 if(head()>2){say('Pressure pushes the cap back.');return}
 S.reset=cl(n,0,.35)
 if(S.reset>.29){S.trip=false;S.reset=0;sfx('latch',0)}
},end:()=>S.reset=0})
let vapour=[]
for(let j=0;j<8;j++){let o=add(latch,new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:.31})));vapour.push(o)}
const lever=group(panel,0,-.867,.22)
ring(panel,black,0,-.867,.144,.298,.05,'z',pi)
box(lever,brass,0,.16,0,.065,.38,.06);ball(lever,ruby,0,.323,0,.097)
cyl(lever,brass,0,0,0,.091,.12,'z')
// The actual end of the fork is its touch target, including when the
// governor has just knocked it back from the shaft.
const forkTip=ring(lever,brass,0,.323,.071,.082,.013)
let throwAngle=S.feed?-1.32:1.32,showStroke=false
bind(lever,{id:'feed',enabled:()=>!driven(),station:0,name:'Belt fork',kind:'turn',origin:world(1.91,1.173,1.38),
 hit:()=>world(1.91-.323*sin(throwAngle),1.173+.323*cos(throwAngle),1.451),get:()=>throwAngle,
 set:a=>{
 throwAngle=cl(a,-1.32,1.32)
 if(throwAngle<-.92&&!S.feed){
 if(pressureOK()&&speedOK()&&!S.trip){S.feed=true;showStroke=true;sfx('heavy',0,.83)}
 else {throwAngle=0;say(S.trip?'The relief cap is up.':'The governor knocks the fork back.')}
 }else if(throwAngle>.9){S.feed=false;showStroke=false;S.stroke=0}
 },end:()=>{
   // The rack can finish under a held finger. Only release the camera
   // once the hand is clear, even for a slow stroke or the second load.
   const engaged=showStroke
   showStroke=false
   if(!S.feed)sfx('grind',0,.46)
   else if(engaged)reveal(0,'pressure')
 }})
plaque(panel,'SHAFT',.621,-.852,.094,.48);plaque(panel,'IDLE',-.621,-.852,.094,.48)
// A carburettor-style rack physically winds the accumulator and lifts the keel latch.
const cylinderFrame=group(water,3.097,1.157,1.288)
const rider=group(cylinderFrame),lock=group(cylinderFrame,0,1.44,.105)
for(let s of [-1,1]){
  cyl(cylinderFrame,nickel,.169*s,.797,0,.029,1.62)
  for(let h of [-.035,1.535])cyl(cylinderFrame,brass,.169*s,h,0,.059,.117)
  box(cylinderFrame,ink,.202*s,.798,0,.029,1.4,.065)
  for(let j=0;j<=9;j++)box(cylinderFrame,nickel,s*.176,.29+j*.118,.04,j%3?.039:.085,.013,.012)
}
for(let y of [.126,1.624]){
  cyl(cylinderFrame,porcelaine,0,y,0,.193,.218)
  cyl(cylinderFrame,nickel,0,y-.071,0,.218,.041)
}
cyl(rider,steel,0,-.095,0,.057,.717)
cyl(rider,ruby,0,.12,0,.14,.162)
cyl(rider,nickel,0,.045,0,.148,.043)
box(rider,pale,0,.153,.137,.18,.032,.014)
box(lock,steel,-.195,.055,0,.488,.078,.087)
cyl(lock,brass,-.063,.057,.07,.057,.117,'z')
cyl(lock,ruby,-.366,.056,.054,.039,.051,'z')
line(water,nickel,[[3.09,1.23,1.289],[3.09,.756,1.289],[2.355,.756,1.289],[2.32,1.016,1.26]],.059)
line(water,nickel,[[3.09,2.867,1.289],[3.09,3.51,1.289],[2.139,3.51,1.289],[2.139,3.04,1.14]],.047)
batch(cylinderFrame)
const lower=group(water,-.38,2.28,1.22)
for(let j=0;j<4;j++){let g=group(lower);g.rotation.z=j*pi/2;box(g,steel,.36,0,0,.48,.069,.05);cyl(g,gold,.485,0,.046,.061,.072,'z')}
// A loose pulley runs on the mill spindle. The fork seats a dog clutch
// after the accumulator completes its stroke. The shafts meet at right angles.
const transmission=group(water),beltRadius=.606,reach=5-2.28
const upper=wheel(transmission,-.38,5,1.57,.58,6,nickel)
upper.name='Governor / crown'
const loose=wheel(transmission,-.38,2.28,1.57,.58,6,steel)
loose.name='Governor / clutch output'
const dog=group(transmission,-.38,2.28,1.26)
cyl(dog,brass,0,0,0,.213,.152,'z')
for(let i=0;i<6;i++){
 const a=i*tau/6
 box(dog,nickel,.155*cos(a),.155*sin(a),.072,.078,.078,.12)
}
cyl(transmission,steel,-.38,2.28,1.445,.091,.53,'z')
cyl(transmission,nickel,-.38,5,1.36,.116,.59,'z')
box(transmission,green,-.38,5,1.15,.59,.69,.48)
for(const side of [-1,1]){
 cyl(transmission,brass,-.38+side*.31,5,1.15,.189,.12,'x')
 box(transmission,black,-.38+side*beltRadius,3.64,1.57,.054,reach,.126)
 for(const y of [2.28,5])ring(transmission,brass,-.38,y,1.57+side*.082,.58,.028)
}
for(const y of [2.28,5]){
 const wrap=ring(transmission,black,-.38,y,1.57,beltRadius,.029,'z',pi)
 wrap.scale.z=2.25
 if(y<3)wrap.rotation.z=pi
}
// The single brass crank pin on each rim makes slow rotation legible.
for(const wheel of [upper,loose]){
 box(wheel,brass,.393,0,.041,.308,.069,.027)
 cyl(wheel,ink,.476,0,.073,.056,.039,'z')
 cyl(wheel,pale,.476,0,.097,.036,.012,'z')
}
batch(upper);batch(loose);batch(dog)
// Segmented leather with contrasting splice plates on both runs.
const clips=new T.InstancedMesh(cube,mat(0xffffff),60),shoePose=new T.Object3D()
clips.name='Governor / travelling belt'
clips.frustumCulled=false
transmission.add(clips)
for(let i=0;i<clips.count;i++)clips.setColorAt(i,new T.Color(i%15===0?0xffdc92:i%15===1?0xc87a34:i%2?0x473224:0x1e1511))
function runBelt(turn){
 // Casting unloads the pump. Its pressure interlock must not uncouple
 // the mill spindle from an already commissioned line shaft.
 if(!S.keelEarned)turn=0
 upper.rotation.z+=turn;loose.rotation.z=upper.rotation.z
 dog.rotation.z=angle;dog.position.z=1.252+.128*Number(S.keelEarned)
 shaft.rotation.x+=turn
 const arc=pi*beltRadius,total=2*(reach+arc)
 for(let i=0;i<clips.count;i++){
   const o=shoePose
   let d=(upper.rotation.z*beltRadius+total*i/clips.count)%total
   const s=d<total/2?1:-1
   if(s<0)d-=total/2
   const a=Math.max(0,d-reach)/beltRadius
   o.position.x=-.38+s*beltRadius*cos(a)
   o.position.y=(s>0?2.28:5)+s*(Math.min(reach,d)+beltRadius*sin(a))
   o.position.z=1.57
   o.rotation.z=a
   o.scale.set(i%15===0?.11:.089,i%15===1?.086:.141,.17)
   o.updateMatrix()
   clips.setMatrixAt(i,o.matrix)
 }
 clips.instanceMatrix.needsUpdate=true
}
// Water travels up on the rising paddles, then spills into the return.
const wet=mat(0x217a98,95),foam=flat(0x9eddde)
wet.emissive.setHex(0x063945)
stream.material=wet
stream.position.y=2.38
const pockets=[]
for(let j=0;j<24;j++){
 const a=j*pi/12,g=group(mill,1.85*cos(a),1.85*sin(a),0)
 g.rotation.z=a+.19
 box(g,oak,.167,.041,0,.042,.142,.89)
 pockets.push(box(g,wet,0,.076,0,.29,.085,.84))
}
const spills=new T.InstancedMesh(cube,foam,48),waterPose=new T.Object3D()
spills.name='Mill / return spray'
spills.frustumCulled=false
water.add(spills)
function liftWater(){
 const flow=cl(S.inlet/6,0,1)
 stream.visible=flow>0;stream.scale.x=.24+.24*flow
 pockets.forEach((o,j)=>{
   const a=(angle+j*pi/12)%tau
   o.visible=flow>0&&(a>4.66||a<1.6)
   o.scale.y=.134*flow*(a>4.66?1:cl((1.6-a)/.65,0,1))
 })
 spills.visible=flow>0
 if(!flow)return
 for(let i=0;i<48;i++){
   const t=(clock*(.72+.091*(i%6))+i*.38197)%1
   const h=waterPose
   h.position.set(.93+.48*t+.093*sin(i*7.1),3.41+.29*sin(i*3.2)-3.32*t*t,.46*cos(i*2.36))
   h.scale.set(.015+.027*flow,.059+.34*t,.035)
   h.rotation.z=.084/(.15+t)
   h.updateMatrix();spills.setMatrixAt(i,h.matrix)
 }
 spills.instanceMatrix.needsUpdate=true
}
let drops=[]
for(let j=0;j<32;j++)drops.push(box(water,j%3?blue:ice,-2.1,0,0,.026,.23,.04))
station(0,{views:[{name:'Mill',at:world(.22,2.4,.53),az:.08,el:.06,d:4.95,span:5.36,width:6.55},
 {name:'Governor',at:world(1.971,2.115,1.62),az:0,el:.09,d:3.55,span:4.52,width:3.46}],
note:'Father recorded two readings for every stroke of the waterworks. Both gauges carry the same inspection stamp.',
status:()=>S.trip?'The relief cap is steaming.':driven()?S.cast?'The belt carries the new load.':'The pressure rack has lifted the keel free.':pumpReady()?'The accumulator is filling.':pressureOK()&&speedOK()?'The fork has room to swing.':'The gauges follow the loads on the pans.',
tick(dt){
 const inlet=supported(1),returning=supported(2)
 settle(dt,inlet,returning)
 dials[0](inlet-returning,S.cast?3:6,dt)
 dials[1](inlet+returning,S.cast?9:10,dt)
 const before=S.stroke
 if(inlet===S.inlet&&returning===S.returning)S.stroke=pumpReady()?Math.min(1,S.stroke+dt/1.78):Math.max(0,S.stroke-1.5*dt)
 if(before<1&&S.stroke>=1){S.keelEarned=true;sfx('latch',0,.91);sfx('heavy',0,.77)}
 if(Math.floor(S.stroke*7)!==Math.floor(before*7))sfx('ratchet',0,.29)
 rider.position.y=.183+S.stroke*1.078
 lock.rotation.z=-.91*cl((S.stroke-.8)/.2,0,1)
 let a=clock*1.7;for(let [i,v] of vapour.entries()){v.visible=S.trip;let t=(a*.66+i*.123)%1;v.position.set(sin(i*4)*t*.41,t*1.38+.44,.16);v.scale.setScalar(.16+.64*t);v.material.opacity=.4*(1-t)}
 // Once seated, the clutch is rigid. Both equal-radius sheaves must
 // advance by exactly the same angle as the input on every frame.
 const turn=dt*S.inlet*.102
 angle+=turn
 mill.rotation.z=pulley.rotation.z=lower.rotation.z=angle;runBelt(turn)
 liftWater()
 drops.forEach((d,i)=>{d.visible=S.inlet>0;d.position.set(-2.12+.21*sin(i*1.41),4.38-4*((clock*(.92+.043*(i%5))+i*.069)%1)**2,.352*cos(i*2.36))})
 if(!drag||drag.c?.id!=='feed')throwAngle+=((S.feed?-1.32:1.32)-throwAngle)*(1-Math.exp(-dt*11))
 forkTip.material=pressureOK()&&speedOK()&&!S.trip&&!S.feed?mint:brass
 lever.rotation.z=throwAngle
 relief.position.y=S.trip?.35-S.reset:0
 let ok=pressureOK()&&speedOK();if(ok&&!was)sfx('click',0);was=ok
}})
}
