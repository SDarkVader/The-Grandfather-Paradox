'use strict'
const host=window.frameElement?.hasAttribute('srcdoc')?parent.foldHost:null
const slot=host?.key||'meridian.rift.level1.a'
function fresh(){return {braid:0,fin:0,clip:0,cover:0,lift:[0,0],dogs:[0,0],bearing:0,cx:0,cy:2,ax:1,ay:2,az:3,clasp:0,rack:[0,0,0],throw:0,phase:0,bolts:[0,0],run:0,done:false,x:-1.81,z:13.83,yaw:-.045,pitch:.09}}
let s=fresh(),volatile=false,restored=false
try{
 const raw=JSON.parse(localStorage.getItem(slot))
 if(raw&&Object.entries(s).every(([k,v])=>Array.isArray(v)?Array.isArray(raw[k])&&v.length===raw[k].length&&raw[k].every(n=>Number.isFinite(n)&&n===clamp(n)):typeof v==='boolean'?typeof raw[k]==='boolean':Number.isFinite(raw[k]))){s=raw;restored=true}
}catch{volatile=true}
function save(){try{localStorage.setItem(slot,JSON.stringify(s))}catch{volatile=true}}
const stations=[],updates=[],sides=[-1,1]
function station(x,y,z,w,h,angle=0){
 const p=group(scene,x,y,z);p.rotation.y=angle
 const f={p,w,h,parts:[],tick:[],point:(...v)=>p.localToWorld(V(...v))}
 stations.push(f)
 return f
}
function control(f,o,move,read,write,enabled=()=>true){
 const c={o,move,read,write,enabled}
 f.parts.push(c);return c
}
function socket(p,m,x,y,z){
 const t=group(p,x,y,z)
 for(const k of sides){
 bar(t,m,[k*.334,.33,0],[0,-.004,0],.096,.12)
 box(t,m,k*.33,.352,0,.21,.092,.14)
 box(t,onyx,k*.33,.407,0,.16,.018,.12)}
 panel(t,m,0,-.17,0,.128,.416,.134,.03)
 pin(t,steel,0,-.013,.073,.134,.04)
 pin(t,onyx,0,-.013,.096,.077,.02)
 return t
}
function track(p,x,y,z,w){
 panel(p,rubber,x,y,z,w,.26,.12)
 for(const k of sides)box(p,steel,x,y+k*.12,z+.058,w,.031,.04)
 for(let j=0;j<=12;j++)box(p,armor,x+(j/12-.5)*(w-.13),y,z+.07,.016,j%3?.083:.15,.01)
}
// Split shell doors run on parallel links. Stacked leaves are recessed into the cliff.
function iris(f){
 const {p,w,h}=f
 for(const k of sides){
 const leaf=group(p),pivot=group(p,k*w*.52,.03,.23)
 for(let j=0;j<3;j++){
 const x=k*(j-1)*w*.16
 panel(leaf,j===1?armor:carbon,x,0,-j*.085,w*.159,h-.18,.14,.11)
 box(leaf,j?onyx:ion,x-k*w*.057,0,.077-j*.085,.025,h*.64,.01)
 for(let a=0;a<6;a++)box(leaf,steel,x,.21+a*.066,.075-j*.085,w*.086,.021,.018)
 }
 const links=sides.map(()=>box(p,steel,0,0,0,.064,1,.07))
 for(const j of sides)pin(pivot,edge,0,j*.63,.062,.122,.074)
 let v=0
 updates.push(dt=>{
 const pos=p.getWorldPosition(V()),open=inspect===f||cam.position.distanceTo(pos)<5.5
 v=clamp(v+(open?1:-1)*dt*1.3)
 const t=v*v*(3-2*v)
 leaf.position.set(k*w*(.25+.486*t),.03+.16*sin(t*PI),.85-.69*t)
 links.forEach((l,i)=>beam(l,V(k*w*.52,.03+sides[i]*.63,.23),V(leaf.position.x,.03+sides[i]*.63+.16*sin(t*PI),leaf.position.z)))
 f.closed=v<.9
 })
 }
}
const ring=(p,m,x,y,z,r,d)=>mesh(p,new T.TorusGeometry(r,d,10,64),m,x,y,z)
function pipe(p,m,path,r=.05){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>V(...a))),40,r,8),m)
}
const wreck=station(-4.48,1.36,1.72,5.92,3.34,.16)
{
 const f=wreck,p=f.p
 const shell=group(p,0,.08,-.92)
 shell.rotation.z=-.088
 for(let k of sides){
 const pod=group(shell,3.4*k,0,0)
 const skin=mesh(pod,new T.CylinderGeometry(1.51,1.52,1.67,12,1,true),armor)
 skin.rotation.z=PI/2
 for(let j=0;j<5;j++){
 const rim=ring(pod,j===1?ion:j%2?steel:carbon,(j*.309-.65)*k,0,0,1.542,j===1?.019:.074);rim.rotation.y=PI/2
 }
 for(let j=0;j<6;j++){
 const u=group(pod,-k*.86,0,0);u.rotation.x=j*PI/3
 bar(u,steel,[0,0,1.5],[-k*(.14+rnd()*.42),-.17,1.45],.035,.133)
 }
 const car=mesh(pod,new T.SphereGeometry(1.52,32,20),onyx,k*.91,0,0)
 car.scale.set(1.18,.947,.958)
 for(let j of sides){
 const tube=pipe(shell,armor,[[k*3,0,1.24],[k*2.52,1.23*j,.72],[k*1.55,1.4*j,.42],[0,1.53*j,.25]],.146)
 pipe(shell,steel,[[k*3,0,1.22],[k*2.5,1.22*j,.91],[k*1.55,1.395*j,.56],[0,1.54*j,.4]],.037)
 }
 }
 for(let j=0;j<5;j++){
 const frame=ring(shell,carbon,j-2,0,-.39,1.315,.075)
 frame.rotation.y=PI/2;frame.scale.x=.48
 }
 panel(shell,carbon,0,0,-.67,6,2.31,.4,.62)
 for(let j=0;j<16;j++)bar(shell,steel,[1.83*cos(j*PI/8),.91*sin(j*PI/8),-.35],[1.38*cos(j*PI/8),.64*sin(j*PI/8),.27],.085)
 label(shell,-1.76,.896,.712,1.01,.153,'03 / 17')
 const header=group(p)
 panel(header,armor,0,0,.25,3.03,.32,.37,.115)
 box(header,steel,0,-.147,.44,2.72,.038,.061)
 for(let j=0;j<8;j++)box(header,onyx,(j-3.5)*.18,0,.442,.119,.16,.018)
 const part=socket(p,edge,0,.12,.34)
 const tab=part
 control(f,tab,[0,-.97,0],()=>s.bearing,v=>s.bearing=v,()=>s.clip===2&&s.dogs.every(n=>n>.94)&&s.bearing<1)
 const sleeve=split(p)
 // A split ring takes the suspended load off the two folding jacks.
 const hanger=group(p,0,1.225,.48)
 bar(hanger,steel,[0,0,-.22],[0,.59,-.22],.145)
 pin(hanger,carbon,0,0,0,.33,.18)
 pin(hanger,cold,0,0,.1,.17,.03)
 control(f,sleeve,[1.58,0,0],()=>s.clip-1,v=>s.clip=1+(s.lift[0]===1?v:min(v,.77)),()=>s.clip>=1&&s.clip<2)
 f.tick.push(()=>{
 sleeve.visible=s.clip>=1
 sleeve.position.set(-1.58*(2-s.clip),1.225,.619)
 })
 const spring=[]
 for(let k of sides){
 spring.push(pipe(header,steel,[[k*1.47,.19,-.25],[k*.92,.23,-.08],[0,.36,-.14]],.08))
 }
 f.tick.push(()=>{
 const a=s.clip===2?[1,1]:s.lift
 header.position.y=.575+.65*(a[0]+a[1])*.5
 shell.rotation.z=-.088+.21*(a[1]-a[0]);shell.position.y=.08+.163*(a[1]+a[0]);header.rotation.z=atan2(.65*(a[1]-a[0]),2.6)
 part.visible=s.bearing<1
 part.position.y=.12-.97*s.bearing
 part.position.z=.34+.44*s.bearing
 })
 sides.forEach((k,i)=>{
 const base=group(p,k*1.38,-.89,.4)
 track(p,k*1.73,-.94,.26,1.61)
 const bars=[steel,armor].map((m,j)=>box(base,m,0,0,0,.093,1,.093))
 const foot=group(base,0,0,.21)
 for(let n=0;n<3;n++)pin(foot,[armor,edge,onyx][n],0,0,n*.081,.354-n*.078,.089)
 ring(foot,cold,0,0,.222,.104,.008)
 const rim=pin(base,armor,0,0,.153,.278,.091)
 const hub=pin(base,edge,0,0,.18,.176,.118)
 const slider=group(p,k*.64,.192,.35)
 panel(slider,steel,0,0,0,.91,.125,.104,.041)
 box(slider,onyx,k*.12,0,.066,.25,.079,.042)
 const dog=group(slider,k*.11,0,.115)
 for(let j of sides)bar(dog,edge,[0,0,0],[k*.171,.156*j,.142],.081)
 bar(dog,cold,[k*.171,-.156,.142],[k*.171,.156,.142],.041)
 panel(p,armor,k*.994,.278,.167,.145,1.63,.22)
 // Both feet run on a common draw cable. Lowering them before
 // pinning the frame brings the load straight back onto the catches.
 const jaw=group(p,k*.994,0,.49)
 box(jaw,carbon,0,0,0,.125,.49,.061)
 box(jaw,edge,0,.241,0,.24,.078,.09)
 control(f,foot,[-k*1.01,0,0],()=>s.lift[i],v=>{
 s.lift=[v,v]
 },()=>!s.dogs.some(v=>v>.1)&&s.bearing<1)
 control(f,dog,[k*.8,0,0],()=>s.dogs[i],v=>{
 s.dogs[i]=s.clip===2&&s.lift[i]===0?v:min(.085,v)
 },()=>s.bearing===0)
 f.tick.push(()=>{
 const t=s.lift[i],h=1.305+t*.65,span=sqrt(2.035**2-h*h)
 const a=k*(span-.29),b=-k*.29
 for(let j=0;j<2;j++)beam(bars[j],V(j?b:a,0,.08*j),V(j?a:b,h,.08*j))
 foot.position.x=a;hub.position.set((a+b)/2,h/2,.226);rim.position.set((a+b)/2,h/2,.14)
 slider.position.x=k*(.64+.8*s.dogs[i]);jaw.position.y=-.327+.49*t
 })
 })
}

function split(p){
 const g=group(p)
 sweep(g,edge,0,0,0,.173,.049,.41,PI*1.74)
 for(let k of sides)bar(g,steel,[.14,k*.079,0],[.284,k*.084,0],.048)
 return g
}
// A sprung retainer survives on the inner face of the old footrest.
const cache=station(-4.4,0,11,3.3,2.52,1.14)
{
 const f=cache,p=f.p
 f.camera=[1.31,1.87,2.53];f.aim=[0,.59,.481];f.angle=48
 const lid=group(p,0,.62,.74)
 panel(lid,bronze,0,.26,0,1.58,.55,.105,.092)
 panel(lid,carbon,0,.26,.065,1.46,.44,.051,.062)
 for(let i=0;i<5;i++)box(lid,steel,0,.11+i*.076,.104,1.29,.02,.019)
 const loop=pipe(lid,edge,[[.31,.47,.088],[.29,.567,.151],[-.29,.567,.151],[-.31,.47,.088]],.029)
 const lug=group(lid,0,.56,.13)
 const band=split(p)
 control(f,lug,[0,-.74,.3],()=>s.cover,v=>s.cover=v)
 control(f,band,[.73,.04,0],()=>s.clip,v=>s.clip=v,()=>s.cover>.85&&s.clip<1)
 f.tick.push(()=>{
 lid.rotation.x=s.cover*1.64
 band.position.set(.13+.73*s.clip,.879,.468)
 band.visible=s.clip<1
 })
 pin(p,armor,.13,.879,.36,.217,.162)
}
// Six faces retain their identity as the core rolls through the cage.
const field=station(5.022,1.86,7.23,4.14,3.64,-PI/2)
function orb(p,m,x,y,z,a,b,d){
 const o=mesh(p,new T.SphereGeometry(1,32,20),m,x,y,z)
 o.scale.set(a,b,d);return o
}
function sweep(p,m,x,y,z,r,d,start,len){
 const o=mesh(p,new T.TorusGeometry(r,d,10,58,len),m,x,y,z)
 o.rotation.z=start;return o
}
{
 const f=field,p=f.p
 iris(f)
 const recess=group(p,0,0,-.49)
 pin(recess,rubber,0,0,-.22,3.93,.33)
 for(let j=0;j<5;j++)ring(recess,[armor,steel,carbon,ion,onyx][j],0,0,-.016+j*.047,1.84-j*.125,j===3?.018:.092)
 for(let j=0;j<36;j++){
 const g=group(recess);g.rotation.z=j*PI/18
 bar(g,j%3?armor:steel,[0,1.05,-.06],[.154,1.72,.079],.117,.14)
 }
 const float=group(p)
 orb(float,edge,0,0,0,1.08,.182,.182)
 for(let j=-3;j<=3;j++){
 const a=ring(float,j%2?carbon:ion,j*.115,0,0,.19,j%2?.051:.012)
 a.rotation.y=PI/2
 }
 for(let k of sides){
 const tip=orb(float,steel,k*.85,0,0,.23,.124,.124)
 pipe(float,carbon,[[0,.17*k,0],[.44*k,.225*k,0],[.77*k,.135*k,0]],.041)
 }
 const pitch=.608
 const allowed=(x,y)=>x*x+y*y<=5&&(x||y)&&!(x===-1&&y===1)
 const carrier=group(p,0,0,.21)
 for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
 if(x*x+y*y>5)continue
 const g=group(carrier,x*pitch,y*pitch,0)
 if(!allowed(x,y)){
 pin(g,armor,0,0,.21,.57,.55)
 pin(g,onyx,0,0,.5,.44,.04)
 for(let k of sides)bar(g,steel,[-.13,k*.13,.53],[.13,-k*.13,.53],.038)
 continue
 }
 pin(g,carbon,0,0,-.1,.57,.21)
 pin(g,rubber,0,0,.011,.44,.026)
 ring(g,steel,0,0,.02,.234,.024)
 for(const [u,v] of [[1,0],[0,1]])if(allowed(x+u,y+v)){
 bar(g,edge,[u*.23,v*.23,0],[u*.38,v*.38,0],.081)
 }
 }
 const core=group(carrier)
 orb(core,onyx,0,0,0,.294,.294,.294)
 for(let i=0;i<3;i++)for(let k of sides){
 const face=group(core)
 if(i===0)face.rotation.y=k*PI/2
 if(i===1)face.rotation.x=-k*PI/2
 if(i===2&&k<0)face.rotation.y=PI
 pin(face,steel,0,0,.246,.339,.075)
 ring(face,ion,0,0,.282,.158,.012)
 pin(face,carbon,0,0,.288,.254,.025)
 if(i===1&&k===1){
 ring(face,cold,0,0,.31,.106,.022)
 pin(face,ion,0,0,.316,.116,.021)
 bar(face,cold,[.09,0,.317],[.214,0,.317],.048)
 }else if(i===0&&k===1)pin(face,amber,0,0,.321,.17,.065)
 else ring(face,onyx,0,0,.305,.09,.017)
 }
 const dock=group(carrier,0,-2*pitch,0)
 for(let k of sides){
 sweep(dock,edge,0,0,.177,.326,.043,k<0?PI+.34:.34,PI-.68)
 }
 ring(dock,ion,0,0,.07,.187,.022)
 box(dock,amber,0,.322,.193,.157,.138,.114)
 const seatedCore=()=>s.cx===0&&s.cy===-2&&s.az===2&&s.ay===1
 let turn=null
 const axes=()=>[s.ax,s.ay,s.az]
 function pose(){
 const q=new T.Matrix4()
 axes().forEach((a,i)=>{for(let j=0;j<3;j++)q.elements[j*4+i]=abs(a)===j+1?Math.sign(a):0})
 return new T.Quaternion().setFromRotationMatrix(q)
 }
 const roll=control(f,core,[pitch,0,0],()=>0,()=>{},()=>!turn&&s.clasp===0)
 roll.roll=(x,y)=>{
 if(!allowed(s.cx+x,s.cy+y))return false
 turn={x,y,t:clock,q:pose(),axis:V(-y,x,0)}
 const [a,b,c]=axes()
 ;[s.ax,s.ay,s.az]=x?[x*c,b,-x*a]:[a,y*c,-y*b]
 s.cx+=x;s.cy+=y
 return true
 }
 const jaws=sides.map(k=>group(p,k*.52,-1.69,.52))
 for(const g of jaws)panel(g,armor,0,0,0,1,.31,.26,.09)
 control(f,float,[-1.26,0,.29],()=>s.clasp,v=>s.clasp=v,()=>s.clasp<1&&seatedCore()&&s.fin===2&&!turn)
 f.tick.push(()=>{
 const frac=turn?clamp((clock-turn.t)/.25):1
 const t=frac*frac*(3-2*frac)
 core.position.set((s.cx-(turn?.x||0)*(1-t))*pitch,(s.cy-(turn?.y||0)*(1-t))*pitch,.33+.117*sin(t*PI))
 if(turn)core.quaternion.setFromAxisAngle(turn.axis,t*PI/2).multiply(turn.q)
 else core.quaternion.copy(pose())
 if(t===1)turn=null
 const open=seatedCore()&&s.fin===2?t:0
 jaws.forEach((g,i)=>g.position.x=sides[i]*(.52+open*.98))
 float.visible=s.clasp<1
 float.position.set(-1.26*s.clasp,-1.69,.24+.42*open+.29*s.clasp)
 })
}
// The middle rail repeats the player's stroke three seconds later.
const drive=station(-4,3.6,-7,20,9)
const delay=3,history=[]
let clock=0
let actual=0,catchUntil=0
const engaged=()=>seated()||clock<catchUntil
// Only latched spans survive unloading the scene.
s.rack=s.rack.map(v=>v===1?1:0)
function seated(){return s.rack.every(v=>v===1)}
function extent(i,t){return 5.6+([14.3,17,12.6][i]-5.6)*t}
function tendon(p,m,r){
 const o=mesh(p,new T.CylinderGeometry(r,r,1,8),m)
 return (a,b)=>beam(o,a,b)
}
const car=group(scene,-5.8,3.62,-7)
{
 // Wreck bearing and magnetic spine are physically fitted into a salvage sled.
 const f=drive,p=f.p
 f.camera=[4.4,13.7,14.1];f.aim=[6.4,0,0];f.angle=41
 for(let k of sides){
 const runner=group(car,0,0,k*.77)
 pipe(runner,edge,[[-1.18,.65,0],[-.84,.21,0],[0,.088,0],[1.05,.17,0],[1.53,.52,0]],.106)
 pipe(runner,ion,[[-1.18,.65,k*.093],[-.84,.21,k*.093],[0,.088,k*.093],[1.05,.17,k*.093],[1.53,.52,k*.093]],.019)
 bar(runner,armor,[-.82,.26,0],[.59,.27,0],.3)
 }
 panel(car,carbon,0,.23,0,2.23,.2,1.48,.092)
 for(let k of sides){
 bar(car,steel,[.82,.33,0],[.73,.35,k*.72],.12)
 bar(car,steel,[-.91,.33,0],[-.73,.35,k*.72],.12)
 }
 const fork=socket(p,edge,0,0,0);fork.scale.setScalar(2.31)
 fork.rotation.x=-PI/2;fork.rotation.z=-PI/2
 const coil=group(p)
 orb(coil,edge,0,0,0,1.18,.21,.21)
 for(let j=-3;j<=3;j++)ring(coil,j%2?carbon:ion,j*.128,0,0,.217,j%2?.056:.016).rotation.y=PI/2
 control(f,fork,[.74,0,-3.16],()=>s.bearing-1,v=>s.bearing=1+v,()=>s.bearing>=1&&s.bearing<2)
 control(f,coil,[.79,0,3.18],()=>s.clasp-1,v=>s.clasp=1+v,()=>s.clasp>=1&&s.clasp<2)
 f.tick.push(()=>{
 fork.visible=s.bearing>=1&&cut?.kind!=='fork';coil.visible=s.clasp>=1&&cut?.kind!=='coil'
 const a=max(0,s.bearing-1),b=max(0,s.clasp-1)
 fork.position.set(s.run*20-2.54+.74*a,.44+.57*sin(a*PI),3.16*(1-a))
 coil.position.set(s.run*20-2.59+.79*b,.76+.61*sin(b*PI),-3.18*(1-b))
 })
 for(let i=0;i<3;i++){
 const z=(i-1)*2.11,target=extent(i,1)
 const base=group(p,0,0,z)
 const rail=group(base)
 if(i!==1){
 panel(base,carbon,(17+target)/2,-.213,0,17-target,.36,1.63)
 for(let k of sides)box(base,ion,(17+target)/2,-.01,k*.71,17-target,.025,.035)
 }
 const claw=group(base,target,0,0)
 for(let k of sides){
 bar(claw,armor,[0,-.39,k*.91],[17.85-target,-.63,k*.93],.34)
 pipe(claw,edge,[[.86,-.21,.9*k],[.15,-.19,.91*k],[-.28,-.05,1.003*k]],.077)
 orb(claw,cold,0,-.05,k*.91,.07,.069,.089)
 }
 const nose=group(rail)
 panel(nose,steel,-.31,-.214,0,.575,.39,1.671,.127)
 for(let k of sides){
 bar(nose,onyx,[-.51,-.182,k*.57],[.06,-.187,k*.731],.19)
 box(nose,cold,-.143,-.001,k*.58,.076,.023,.384)
 }
 const segments=[],wires=[],pins=[]
 for(let j=0;j<10;j++){
 const g=group(rail)
 const a=panel(g,carbon,0,0,0,1,.364,1.64,.114)
 box(g,deck,0,.175,0,.898,.033,1.32)
 for(let k of sides){
 box(g,steel,0,.107,k*.796,.984,.062,.078)
 box(g,ion,0,-.032,k*.827,.983,.045,.036)
 box(g,ion,0,.185,k*.713,.966,.014,.035)
 bar(g,armor,[-.33,-.161,k*.526],[.287,-.425,k*.747],.112)
 }
 pins.push(pin(rail,j%2?steel:edge,0,0,0,.19,1.78));segments.push(g);wires.push(sides.map(()=>tendon(rail,edge,.038)))
 }
 const echo=group(base)
 for(let k of sides)box(echo,ghost,0,-.088,k*.77,1,.2,.14)
 box(echo,ghost,0,-.167,0,1,.29,1.55)
 const c=control(f,nose,[target-5.6,0,0],()=>s.rack[i],v=>{
 if(i===1){
 s.rack[i]=min(.999,v)
 // Record even a flick that completes between two display frames.
 history.push({t:clock,v:s.rack[i]})
 }
 else s.rack[i]=engaged()?v:min(.76,v)
 },()=>s.throw===0&&s.rack[i]<1)
 c.anchor=()=>nose.localToWorld(V(-.32,0,0))
 const catchArm=group(base,target-.33,-.12,0)
 for(const k of sides){
 bar(catchArm,edge,[0,0,k*.92],[0,.68,k*.58],.123)
 orb(catchArm,cold,0,.68,k*.58,.10,.10,.10)
 }
 const relay=group(base)
 if(i!==1){
 const dir=1-i
 pipe(relay,ion,[[17,.04,dir*1.34],[target+.8,.04,dir*1.17],[target-.33,.04,dir*.92]],.064)
 }
 f.tick.push(()=>{
 const d=s.rack[i],len=extent(i,d)
 relay.visible=engaged()
 catchArm.rotation.z=-PI*.55*(engaged()||d===1?1:0)
 const l=max(4.1,s.throw===1?target:len)
 // Alternating below-deck hinges keep every leaf at its machined length.
 const fold=sqrt(max(0,target*target-l*l))/10
 function knot(q){return V(q*l,-.207-fold*(Math.round(q*10)%2),0)}
 nose.position.copy(knot(1));nose.position.y+=.207
 echo.visible=i===1&&abs(actual-d)>.007
 echo.scale.x=extent(i,actual);echo.position.x=echo.scale.x/2
 for(let j=0;j<10;j++){
 const a=knot(j/10),b=knot((j+1)/10),g=segments[j]
 g.position.lerpVectors(a,b,.5);pins[j].position.copy(b);g.scale.x=target/10-.03;g.rotation.z=atan2(b.y-a.y,b.x-a.x)
 for(let k=0;k<2;k++)wires[j][k](a.clone().add(V(0,-.45,.759*sides[k])),b.clone().add(V(0,-.45,.759*sides[k])))
 }
 })
 }
 for(let k of sides){
 sweep(car,steel,k*.474,.732,0,.232,.047,PI,PI).rotation.y=PI/2
 bar(car,armor,[k*.474,.28,0],[k*.474,.51,0],.126)
 }
 const spine=group(p,-1.8,.98,0)
 const hinge=ring(spine,steel,0,0,0,.64,.107)
 hinge.rotation.y=PI/2
 const lift=orb(spine,cold,0,.64,0,.118,.071,.238)
 control(f,lift,[2.95,0,0],()=>s.throw,v=>s.throw=seated()&&s.braid===2?v:min(.091,v),()=>s.throw<1&&s.bearing===2&&s.clasp===2)
 f.tick.push(()=>{
 spine.visible=s.bearing===2&&s.clasp===2
 spine.position.x=-1.8+1.05*s.throw+s.run*20
 })
}

// The sled is the escape mechanism. Its outriggers have to carry load over
// rails that occupy different instants, before its mantle can fold down.
const receiver=station(-5.8,3.6,-7,6.76,4.76)
{
 const f=receiver,p=f.p
 f.camera=[-4.86,4.69,1.15];f.aim=[.42,.58,0];f.angle=55
 const crown=group(p,-.722,.319,0)
 const bow=sweep(crown,steel,0,0,0,1.071,.095,0,PI)
 bow.rotation.y=PI/2
 const rib=sweep(crown,ion,0,0,0,1.075,.022,0,PI)
 rib.rotation.y=PI/2;rib.position.x=-.087
 const hook=orb(crown,onyx,0,1.07,0,.24,.154,.365)
 for(let k of sides)ring(crown,edge,0,1.07,k*.196,.167,.026)
 const ears=[]
 for(const [i,k] of sides.entries()){
 const shoulder=group(p,0,.49,k*.83)
 const wing=group(shoulder)
 pipe(wing,steel,[[0,0,0],[.08,.04,k*.461],[.284,-.127,k*1.012],[.46,-.32,k*1.28]],.099)
 pipe(wing,armor,[[.68,0,0],[.72,-.06,k*.63],[.46,-.32,k*1.28]],.075)
 const toe=group(wing,.46,-.32,k*1.28)
 orb(toe,armor,0,0,0,.616,.173,.218)
 for(let j of [-1,0,1])ring(toe,j?steel:cold,.215*j,0,0,.202,.022).rotation.y=PI/2
 const future=orb(p,ghost,.46,.23,k*2.11,.714,.24,.29)
 const shoe=box(p,ion,.46,.06,k*2.11,1.14,.063,.28)
 control(f,toe,[0,0,1.31*k],()=>s.bolts[i],v=>s.bolts[i]=s.phase===1?v:s.bolts[i],()=>s.run===0)
 ears.push({wing,toe,k,future,shoe})
 }
 const lever=group(p,1.12,.411,0)
 for(const k of sides){
 pipe(lever,edge,[[0,0,.34*k],[.113,.28,.419*k],[.22,.537,.222*k]],.068)
 }
 orb(lever,steel,.22,.54,0,.134,.123,.352)
 // A transverse yoke passes through the folded wings. Withdraw it
 // before unfolding and feed it back through the deployed shoulders.
 bar(lever,bronze,[0,0,-1.13],[0,0,1.13],.108)
 control(f,lever,[0,0,1.36],()=>s.phase,v=>s.phase=s.bolts.every(a=>a===0)||s.bolts.every(a=>a===1)?v:max(.91,v),()=>s.run===0)
 const fits=()=>s.phase===0&&s.bolts.every(v=>v===1)
 control(f,hook,[1.77,0,0],()=>s.run>0?1:clamp(crown.rotation.z/(-PI/2)),v=>{
 crown.rotation.z=-PI*.5*(fits()?v:min(v,.192))
 if(v===1&&fits()){s.run=.001;save()}
 },()=>!s.run)
 f.tick.push(()=>{
 p.visible=s.throw===1&&cut?.kind!=='rail';const x=20*s.run
 p.position.x=car.position.x=-5.8+x
 if(s.run)crown.rotation.z=-PI/2
 lever.position.z=1.36*s.phase
 for(let i=0;i<2;i++){
 const {wing,toe,k,future,shoe}=ears[i]
 wing.rotation.x=-k*1.36*(1-s.bolts[i])
 const dy=.18*sin(clock*2.05)
 toe.position.y=-.32+dy*s.bolts[i]
 shoe.position.y=.062+dy
 future.position.y=.174+dy
 future.visible=s.run===0
 }
 })
}
function simulate(dt){
 clock+=dt
 const held=[...hands.values()].map(h=>h.part)
 if(s.rack[0]===1&&s.rack[2]===1&&!seated()&&engaged()){s.rack[1]=1;save()}
 for(let i=0;i<3;i++)if(s.rack[i]<1&&!held.includes(drive.parts[i+2]))s.rack[i]=max(0,s.rack[i]-dt*.65)
 const aim=s.rack[1]
 if(!history.length||history.at(-1).v!==aim)history.push({t:clock,v:aim})
 while(history.length>1&&history[1].t<=clock-delay){
 history.shift()
 if(history[0].v>.98&&!seated()){
 if(!engaged())pulse(122,.55,.09,2.6)
 catchUntil=clock+3.8
 }
 }
 actual=seated()?1:history[0].v
 if(s.run>0&&!s.done){
 s.run=clamp(s.run+dt/8)
 if(s.run===1){
 s.done=true;s.x=16.86;s.z=-7;s.yaw=-PI/2;s.pitch=.03
 focusStation(null);save();$('caption').textContent='2361   /   FAR BANK'
 $('saveInfo').textContent='LEVEL ONE   /   CROSSING COMPLETE'
 menu.hidden=false;setPause(true)
 }
 }
 for(const f of stations)for(const tick of f.tick)tick()
 for(const u of updates)u(dt)
 fall(dt)
}
// Two other loose finds are part of damaged infrastructure, never marked by the eye.
function vane(p){
 const g=group(p)
 for(let k of sides){
 const b=orb(g,edge,.094*k,0,0,.085,.342,.077)
 b.rotation.z=-k*.34
 }
 pin(g,steel,0,-.216,0,.128,.19)
 return g
}
function braid(p){
 const g=group(p)
 for(let j=0;j<3;j++){
 const path=[]
 for(let i=0;i<=40;i++){
 const a=2*PI*i/40,b=a*6+j*2*PI/3
 path.push([(.296+.034*sin(b))*cos(a),(.218+.034*sin(b))*sin(a),.034*cos(b)])
 }
 pipe(g,j===0?bronze:steel,path,.026)
 }
 return g
}
const niche=station(2.91,.74,2.31,2.16,1.63,-.21)
const conduit=station(-12.62,4.21,-5.46,2.42,1.87,PI/2)
for(const [f,id,build] of [[niche,'fin',vane],[conduit,'braid',braid]]){
 const p=f.p
 f.camera=[.96,1.08,2.29];f.aim=[0,0,.24];f.angle=44
 for(let j=0;j<6;j++){
 const x=(j-2.5)*.341
 const g=group(p,x,-.53,-.2)
 g.rotation.x=.09*j
 g.rotation.z=.12*sin(j)
 const height=1.05+.25*cos(1.53*j)
 panel(g,carbon,0,.15,0,.326,height,.716,.13)
 box(g,steel,-.107,.168,.361,.021,height*.78,.022)
 }
 pipe(p,armor,[[-1,-.31,.43],[-.48,-.23,.39],[-.18,-.09,.29]],.115)
 pipe(p,armor,[[.21,-.034,.26],[.69,.059,.42],[1.04,.28,.22]],.139)
 const item=build(p)
 control(f,item,[0,.747,0],()=>s[id],v=>s[id]=v,()=>s[id]<1)
 f.tick.push(()=>{
 item.visible=s[id]<1;item.position.set(.056,.05+.747*s[id],.344+.27*s[id])
 })
}
{
 const blade=vane(field.p),wire=braid(drive.p)
 wire.scale.setScalar(2.4)
 control(field,blade,[-1.15,0,0],()=>s.fin-1,v=>s.fin=1+v,()=>s.fin>=1&&s.fin<2)
 control(drive,wire,[2.24,0,0],()=>s.braid-1,v=>s.braid=1+v,()=>s.braid>=1&&s.braid<2)
 field.tick.push(()=>{
 blade.visible=s.fin>=1
 blade.position.set(1.65-1.15*(s.fin-1),-1.22,.57)
 })
 drive.tick.push(()=>{
 wire.visible=s.braid>=1;wire.position.set(-.44-2.24*(2-s.braid)+20*s.run,.64,0)
 })
}
const routes={
 fork:[[-4.48,.57,2.5],[-3,1.38,3.17],[-1.33,2.6,1.16],[-2.42,4.57,-1.06],[-5.31,5.33,-3.66],[-6.54,4.04,-3.84]],
 coil:[[2.83,.61,7.42],[2.39,1.5,6.49],[1.71,2.49,2.18],[.52,2.73,-2],[-1.43,2.55,-7.38],[-3,4.78,-10.5],[-6.59,4.36,-10.18]],
 rail:[[-4.75,4.36,-7],[-3,3.65,-7],[12.48,3.65,-7],[12.67,3.59,-5.15],[7,3.68,-4.89],[-4,3.68,-4.89],[-5.8,4.24,-7]]
}
const loads={}
for(const [kind,path] of Object.entries(routes)){
 const curve=new T.CatmullRomCurve3(path.map(a=>V(...a)))
 const g=group(scene)
 if(kind==='fork')socket(g,edge,0,0,0)
 if(kind==='coil'){
 orb(g,edge,0,0,0,1.08,.182,.182)
 for(let j=-3;j<=3;j++)ring(g,j%2?carbon:ion,j*.115,0,0,.217,j%2?.056:.016).rotation.y=PI/2
 }
 if(kind!=='rail'){
 const guide=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y-.44,z)))
 mesh(scene,new T.TubeGeometry(guide,88,.045,8),steel)
 for(let k of sides)bar(g,armor,[0,-.44,0],[k*.19,-.06,0],.061)
 }else orb(g,cold,0,0,0,.19,.074,.124)
 const lamp=add(g,new T.PointLight(0x226bff,4,2.5))
 g.visible=false
 loads[kind]={g,curve}
}
