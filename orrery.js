"use strict";
{
init({sun:0,luna:0,fork:0,seatEarned:false,locked:false})
const world=(x,y,z)=>[x,y,z-6.2]
// Twin pendulums and the two bearings of the sill. The striking pins
// drive slotted pushrods at equal distances down the two unequal rods.
const nickel=mat(0xbcd3d6,67),porcelain=mat(0x155569),ink=mat(0x092736)
const litPass=flat(0xaeffec),coral=mat(0xf25c36),dead=mat(0x241e1a)
const pivotY=2.61,ax=[-.665,.665],length=[1.127,.805],r=.752
const rack=group(orr,0,0,1.062),carrier=[],pallet=[],push=[],windows=[]
const angle=[0,0],velocity=[0,0], opening=[.194,.247]
const light=(i)=>S.locked||angle[i]>opening[i]
const fits=()=>light(0)&&light(1)
box(rack,ink,0,2.088,0,3.653,1.978,.182)
for(let s of [-1,1]){
 box(rack,porcelain,s*1.781,2.08,.128,.105,1.99,.156)
 box(rack,nickel,0,2.079+s*.94,.128,3.61,.053,.151)
 screw(rack,s*1.78,1.232,.22);screw(rack,s*1.78,2.951,.22)
}
// The embossed crescents trace the bobs' paths. Only the first mass has a grip.
for(let i=0;i<2;i++){
 const lengthI=length[i],x=ax[i],sign=i?-1:1
 for(let k=-13;k<=13;k++){
   let a=k*.064
   box(rack,k>0&&a>opening[i]?nickel:steel,x+lengthI*sin(a),pivotY-lengthI*cos(a),.105,.022,k%4?.046:.105,.02).rotation.z=a
 }
 const g=group(rack,x,pivotY,.262)
 carrier.push(g)
 box(g,nickel,0,-lengthI*.51,0,.079,lengthI,.055)
 box(g,porcelain,0,-lengthI*.45,.032,.023,lengthI*.77,.023)
 box(g,steel,0,.122,0,.044,.312,.049)
 cyl(g,black,0,0,0,.104,.187,'z');cyl(g,brass,0,0,.11,.064,.053,'z')
 const shoe=group(rack,x,2.838,.248);pallet.push(shoe)
 box(rack,black,x,2.838,.161,.212,.274,.071)
 windows.push(box(rack,litPass,x,2.838,.209,.148,.222,.028))
 box(shoe,steel,0,0,0,.169,.255,.042)
 for(let j=-1;j<=1;j++)box(shoe,ink,j*.042,0,.026,.014,.194,.008)
 for(let y of [2.709,2.973])box(rack,nickel,x,y,.213,.678,.031,.069)
 // Only the contact between the two steel faces can energise the follower.
 const striker=group(rack,x,pivotY-r,.123);push.push(striker)
 box(striker,i?steel:nickel,.255*sign,0,0,.557,.065,.047)
 box(striker,brass,.532*sign,0,0,.035,.154,.113)
 box(striker,green,0,.092,0,.102,.302,.071)
 box(striker,black,0,.092,.038,.046,.267,.013)
 cyl(g,brass,0,-r,-.063,.054,.071,'z')
 const weight=group(g,0,-lengthI,.035)
 if(i){
   mesh(weight,new T.OctahedronGeometry(.191),nickel,0,0,0,1,1.16,.78)
   box(weight,steel,0,0,0,.295,.117,.173)
 }else{
   // Lift the crossbar up the curve. End of grip restores gravity.
   box(weight,red,0,.017,0,.341,.282,.16)
   box(weight,coral,0,.057,.094,.287,.145,.062)
   for(let side of [-1,1])box(weight,nickel,.148*side,-.092,.129,.042,.145,.151)
   cyl(weight,coral,0,-.147,.198,.054,.364,'x')
 }
}
const fork=group(rack,0,3.245,.276)
box(fork,steel,0,0,0,1.969,.119,.118)
for(let s of [-1,1]){
 cyl(rack,brass,s*.953,3.037,.256,.031,.676)
 cyl(fork,ink,s*.953,0,0,.067,.176)
 box(fork,nickel,s*.665,-.096,-.02,.119,.166,.051)
 screw(fork,s*.665,0,.077)
}
const trip=group(fork,0,0,.106)
box(trip,coral,0,0,0,.623,.207,.128)
for(let i of [-1,1])box(trip,cream,i*.054,0,.069,.148,.036,.023).rotation.z=i*.68
let held=false,drawX=0,drawY=0,fall=0,bounced=false,recoil=0
const bobHit=()=>[...world(ax[0]+length[0]*sin(angle[0]),pivotY-length[0]*cos(angle[0]),1.46),.219]
bind(carrier[0],{id:'bob',station:1,name:'Driving bob',kind:'plane',views:[0,1],
 origin:()=>bobHit().slice(0,3),hit:bobHit,get:()=>angle[0],enabled:()=>!S.locked,
 start:()=>{
   held=true;velocity[0]=0
   drawX=length[0]*sin(angle[0]);drawY=length[0]*cos(angle[0])
 },
 move:v=>{
   const proposed=Math.atan2(drawX+v.x,Math.max(.15,drawY-v.y))
   angle[0]=cl(proposed,-.812,.015)
 },
 end:()=>{held=false;if(angle[0]<-.22)sfx('click',1,.69)}
})
bind(fork,{id:'fork',station:1,name:'Gravity fork',kind:'tap',views:[0,1],enabled:()=>!S.locked,
 hit:()=>[...world(0,3.245-S.fork,1.46),.201],
 tap:()=>{
   if(fall||S.fork>.002)return
   sfx('ratchet',1,.62);fall=.22;bounced=false
 }})
// On reload the spring unloads any unfinished stroke.
S.fork=S.locked?.372:0
// A fixed integration step keeps the hammer collision independent of frame rate.
let carry=0,pass=false
function step(dt){
 for(let i=0;i<2;i++){
   if(i===0&&held)continue
   let q=angle[i],v=velocity[i],damp=S.locked?3.6:i&&held?8:.278
   v-=dt*(9.81/length[i]*sin(q)+damp*v)
   angle[i]=q+v*dt
   velocity[i]=v
 }
 const a=cos(angle[0])*r,b=cos(angle[1])*r
 const overlap=r*(sin(angle[0])-sin(angle[1]))-.231
 if(overlap>0&&!held&&!S.locked){
   const rel=a*velocity[0]-b*velocity[1]
   const left=a*a/(length[0]**2),right=b*b/(.93*length[1]**2)
   const impact=1.74*Math.max(0,rel)/(left+right)
   velocity[0]-=impact*left/a
   velocity[1]+=impact*right/b
   angle[0]-=overlap/a
   if(rel>.25)sfx('strike',1,cl(rel*.61,.22,.77))
 }
 if(!S.locked&&fits()&&!pass)sfx('click',1,.95)
 pass=fits()
 if(!S.locked&&fall){
   fall+=dt*(bounced?-7.7:9.81);S.fork+=fall*dt
   if(!bounced&&S.fork>=.107){
     if(fits()&&!held){
       S.locked=S.seatEarned=true
       S.sun=angle[0];S.luna=angle[1]
       S.fork=.372;fall=0;save()
       sfx('latch',1);sfx('chime',1,.89)
     }else{
       S.fork=.107;fall=-1.31;bounced=true;recoil=.19;sfx('strike',1,.39)
     }
   }
   if(S.fork<=0){S.fork=fall=0;bounced=false}
 }
}
function beat(dt){
 carry+=dt
 while(carry>=1/240){step(1/240);carry-=1/240}
 recoil=Math.max(0,recoil-dt)
 for(let i=0;i<2;i++){
   carrier[i].rotation.z=angle[i]
   const gap=cl(sin(angle[i])/sin(opening[i]),0,1)
   pallet[i].position.x=ax[i]-.184*(S.locked?1:gap)
   push[i].position.x=ax[i]+r*sin(angle[i])
   windows[i].material=light(i)?litPass:dead
 }
 fork.position.y=3.245-S.fork
 fork.rotation.z=recoil*.059*sin(clock*49)
 trip.children[1].material=trip.children[2].material=fits()?litPass:cream
}
const cabinet=group(orr,0,.55,.92)
box(cabinet,black,0,0,0,1.82,.76,.21)
// A miniature race in the cabinet physically demonstrates the transfer timing.
const score=group(cabinet,0,.004,.145), demo=[]
const paths=group(score)
for(let i=0;i<3;i++){
 let y=.216-.216*i
 let h=group(paths,0,y,0)
 demo.push(h)
 box(h,nickel,0,0,0,1.26,.028,.048)
 box(h,porcelain,0,-.026,0,1.27,.023,.052)
 cyl(h,brass,0,0,.024,.043,.054,'z')
 let x=(i===1?-1:1)*.674
 box(paths,brass,x,y-.081,0,.032,.155,.042)
}
const bead=ball(score,lit,0,0,.059,.044)
const guideStop=box(score,ruby,-.213,.084,.039,.04,.163,.06)
for(let i of [-1,1]){box(cabinet,nickel,.81*i,0,.134,.028,.67,.052);cyl(cabinet,brass,.81*i,.31,.173,.036,.042,'z')}
let cycle=0
function demoTick(dt){
 if(!S.locked)return
 cycle=(cycle+dt)%8.52
 const t=cycle
 const a=cl((t-3.95)/.52,0,1)
 demo[0].rotation.z=-.094+.188*a
 demo[1].rotation.z=.094
 demo[2].rotation.z=-.094*a
 guideStop.position.y=.077+.136*cl((t-4.52)/.28,0,1)
 let i=t<2.52?0:t<5.71?1:2
 let x=i===0?-.588+1.192*(t/2.52)**1.72:i===1?.602-.751*cl((t-2.52)/1.35,0,1)-.464*cl((t-4.72)/.99,0,1)**1.62:-.605+1.202*cl((t-5.71)/2.54,0,1)**1.77
 bead.position.set(x,demo[i].position.y+Math.tan(demo[i].rotation.z)*x+.057,.059)
}
let doors=[]
for(let i of [-1,1]){let o=group(cabinet);doors.push(o)
 box(o,porcelain,0,0,.295,.905,.77,.081);box(o,brass,0,0,.342,.665,.049,.021).rotation.z=i*.154
 for(let x of [-1,1])for(let y of [-1,1])screw(o,x*.361,y*.281,.352,.033)}
let speed=0,louvre=S.locked?1:0,rev=0
let gate=group(forge,.37,2.48,1.185)
cyl(gate,black,0,0,0,.65,.08,'z')
for(let i=-2;i<=2;i++)box(gate,steel,0,i*.186,.05,.89,.046,.056)
ring(gate,brass,0,0,.05,.606,.033)
let plume=[]
for(let j=0;j<38;j++)plume.push(ball(forge,j%2?fire:lit,0,0,0,.011+rnd()*.014))
let flag=group(orr,0,4.98,2.24)
cyl(flag,black,0,0,0,.137,1.76,'x')
let teeth=[];for(let i=-4;i<=4;i++){let x=i*.175;teeth.push(cyl(flag,brass,x,0,0,.159,.045,'x'))}
station(1,{views:[{name:'Orrery',at:world(0,2.93,.6),az:0,el:.035,d:5.75,span:7,width:4.98},{name:'Escapement',at:world(0,1.83,1.15),az:0,el:.04,d:3.89,span:4.28,width:4.4},{name:'Beat',at:world(0,.62,1.055),az:0,el:.054,d:2.49,span:1.77,width:2.63}],
note:'Draw the long bob up the empty arc and let it go. Its hammer lends the shorter one a beat. A falling fork needs daylight through both shutters. Below, the little model replays a complete crossing.',
status:()=>S.locked?'The model replays three crossings. The seat is free.':fits()?'Daylight through both bearings.':light(0)||light(1)?'One tooth faces metal.':'The hammer hangs between unequal pendulums.',
tick(dt){
 speed+=((S.locked?1:.14)-speed)*(1-Math.exp(-dt*4));rev+=speed*dt
 louvre=Math.min(1,louvre+(S.locked?dt:0));doors.forEach((o,i)=>o.position.x=(i?1:-1)*(.46+louvre*.88))
 beat(dt);demoTick(dt)
 gears.forEach((g,i)=>g.rotation.z=i===1?-.25-rev*1.7:rev*.85)
 orbits.forEach((g,i)=>g.rotation.set(i*.64+.31,.32*i+rev/(1+i),angle[i%2]+(i%2?S.sun:S.luna)+i*pi*.394+rev*(i%2?1:-1)/(i+1)))
 flag.rotation.x=rev
 gate.position.y+=((hot()?3.81:2.48)-gate.position.y)*(1-Math.exp(-dt*3))
 flames.intensity=hot()?31+4*sin(clock*21):6+sin(clock*9)
 plume.forEach((o,i)=>{o.visible=hot();let p=(clock*(.53+.022*i)+.213*i)%1;o.position.set(.32+sin(i*3)*(.35+.27*p),2.33+1.15*p,1.28+sin(i)*p*.26);o.scale.setScalar((1-p)*.026)})
}})
}
