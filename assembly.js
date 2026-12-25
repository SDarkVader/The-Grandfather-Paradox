"use strict"
// Removable flywheel cassette at the nose of the carriage. The bearing beam
// carries the rotor, a laminated spring transfers the load onto paired saddles,
// and the return fitting determines how many lengths of tube are in circuit.
{
 const id=stations.length, X=-2.57,Z=3.23, p=group(scene,X,0,Z)
 window.assemblyIndex=id;p.userData.id=id;stations.push(p);names.push('Spring bed & flywheel')
 init({massRadius:-1,springSeat:-1,coolingPath:-1})
 init({slugL:S.massRadius,slugR:S.massRadius})
 window.bedX=X
 let deployed=assemblyOpen(),elapsed=deployed?3:0
 const open=()=>assemblyOpen()&&elapsed>=3
 window.bedInMotion=()=>deployed&&elapsed<3&&assemblyOpen()
 window.finishBedLift=()=>{if(window.bedInMotion())elapsed=3}

 const nickel=mat(0xa6b9b7,82),sage=mat(0x2a6464),dark=mat(0x102931,22)
 const copper=mat(0xb75a34),ironBlue=mat(0x192a38),alabaster=mat(0xf0e8cf)
 const gripRed=mat(0xc23c20,73),lightEdge=flat(0xf8ebcd),cool=flat(0x88e5e5),fault=flat(0xff6d35)
 const frame=group(p),cy=2.047,radii=[.211,.391,.571],seats=[.824,.594,.364],ports=[-.477,0,.477]
 const feet=[],slugs=[],washers=[],foil=[],turns=[]
 let angle=0,omega=0,drop=0,stroke=0,finished=0,shoe=null,loose=null,testing=false
 let parked=Number(!!S.fabricated),tucked=Number(!!S.coreFit)
 let error='',flash=0
 const span=()=>seats[S.springSeat]??1.003,balanced=()=>S.slugL===S.slugR&&S.slugL>=0
 const rad=i=>radii[i]??0
 const glint=(m,x,y,z,r,g)=>ring(g,m,x,y,z,r,.006)
 function lead(g,m,x1,y1,x2,y2,z,r){rod(g,m,[x1,y1,z],[x2,y2,z],r)}
 function makePlate(g,m,x,y,z,w,h,d,r=.04){
   const shape=new T.Shape()
   shape.moveTo(r,0);shape.lineTo(w-r,0);shape.quadraticCurveTo(w,0,w,r)
   shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h)
   shape.lineTo(r,h);shape.quadraticCurveTo(0,h,0,h-r)
   shape.lineTo(0,r);shape.quadraticCurveTo(0,0,r,0)
   return mesh(g,new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.006,bevelSize:.007,bevelSegments:2,curveSegments:3}),m,x-w/2,y-h/2,z)
 }
 function stamp(g,s,x,y,z,w,h=.094){
   const image=tex((c,n)=>{
     c.scale(1,w/h);c.textAlign='center';c.textBaseline='middle'
     c.font='bold '+Math.round(.75*n*h/w)+'px sans-serif';c.fillStyle='#fff2d5';c.fillText(s,n/2,n*h/w/2,n*.96)
   })
   mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:image,transparent:true,depthWrite:false}),x,y,z)
 }
 function knob(g,r,m=gripRed){
   cyl(g,ironBlue,0,0,-.049,r*1.14,.072,'z')
   cyl(g,nickel,0,0,-.018,r*1.01,.025,'z')
   cyl(g,m,0,0,.004,r*.94,.054,'z')
   ring(g,brass,0,0,.022,r*.85,.009)
   cyl(g,alabaster,0,0,.033,r*.4,.008,'z')
 }
 function reject(key){
   if(!flash||key!==error)sfx(key==='flow'?'hiss':'grind',4,.75)
   error=key;flash=.75
 }
 function control(g,key,name,opt){
   const hit=()=>g.getWorldPosition(V()).toArray()
   bind(g,{station:id,id:key,name,kind:'plane',axis:[0,0,1],origin:hit,hit,
     enabled:()=>open()&&!finished&&stroke<.025,...opt})
 }
 // Cast iron frame with a blackboard finish, ivory witness marks and end stops.
 makePlate(frame,dark,0,1.485,-.148,2.369,2.714,.137,.167)
 makePlate(frame,sage,0,1.485,-.022,2.247,2.585,.044,.125)
 makePlate(frame,ironBlue,0,1.97,.026,2.118,1.49,.034,.11)
 makePlate(frame,dark,0,.673,.024,2.124,.843,.033,.1)
 for(let s of [-1,1]){
   box(frame,ironBlue,s*.819,.14,-.143,.38,.239,.719)
   box(frame,nickel,s*.819,.251,-.143,.348,.036,.685)
   box(frame,brass,1.122*s,1.447,.039,.019,2.259,.029)
   for(let h of [.239,1.181,2.711])screw(frame,1.085*s,h,.049,.033)
   for(let q of [.515,.862,1.875,2.362])box(frame,nickel,s*1.12,q,.06,.073,.036,.043)
   box(frame,nickel,.678*s,1.935,.084,.038,1.186,.027)
   box(frame,ironBlue,.678*s,1.95,.097,.009,1.177,.012)
   const rack=group(frame,.859*s,2.36,.095)
   makePlate(rack,steel,0,0,0,.299,.396,.042,.049)
   cyl(rack,dark,0,0,.045,.113,.018,'z')
   glint(brass,0,0,.063,.112,rack)
   for(let t of [-1,1])box(rack,brass,.117*t,0,.079,.029,.186,.086)
   stamp(rack,'17⅝ lb',0,-.15,.048,.173,.064)
 }
 stamp(frame,'M E R I D I A N    •    1 8 9 0',0,2.765,.068,1.013,.09)
 stamp(frame,'P R O O F',.864,2.036,.082,.359,.079)
 stamp(frame,'L E A F',-.86,1.504,.081,.31,.078)
 stamp(frame,'R E T U R N',.804,.816,.082,.409,.084)
 stamp(frame,'BYPASS',ports[0],.538,.139,.242,.072)
 stamp(frame,'SINGLE',ports[1],.538,.139,.242,.072)
 stamp(frame,'DOUBLE',ports[2],.538,.139,.242,.072)
 // Counterweights sit in opposing pairs of sockets bored through one beam.
 const bearing=group(p,0,cy,.072),wheel=group(bearing,0,0,.057),cast=group(wheel)
 cyl(bearing,steel,0,0,.009,.575,.05,'z')
 cyl(bearing,dark,0,0,.038,.55,.019,'z')
 ring(cast,nickel,0,0,.036,.639,.046)
 ring(cast,steel,0,0,.087,.617,.026)
 ring(cast,brass,0,0,.061,.562,.012)
 for(let i=0;i<6;i++){
   const q=i*pi/3,g=group(cast);g.rotation.z=q
   box(g,sage,.35,0,.01,.507,.079,.067)
   box(g,nickel,.38,0,.049,.435,.013,.009)
   cyl(g,brass,.605,0,.056,.034,.071,'z')
   if(i%3)nut(g,.605,0,.107,.018,nickel)
 }
 for(let i=0;i<60;i++){
   const a=(i+.5)*pi/30
   box(cast,i%5?steel:alabaster,.641*cos(a),.641*sin(a),.092,i%5?.019:.042,.008,.007).rotation.z=a
 }
 box(cast,steel,0,0,.078,1.304,.19,.083)
 for(let side of [-1,1]){
   for(let i=0;i<3;i++){
     const x=side*radii[i]
     cyl(cast,brass,x,0,.125,.082,.038,'z')
     cyl(cast,black,x,0,.142,.071,.018,'z')
     const rim=glint(nickel,x,0,.156,.067,wheel)
     washers.push({rim,side,i})
     for(let j=0;j<=i;j++)box(cast,lightEdge,x+.022*(j-i/2),.096,.128,.009,.034,.008)
   }
 }
 cyl(cast,ironBlue,0,0,.103,.127,.111,'z')
 cyl(cast,nickel,0,0,.162,.107,.034,'z')
 nut(cast,0,0,.2,.078,brass)
 box(cast,ironBlue,0,0,.236,.088,.015,.011)
 batch(cast,true)
 function socket(s,j){
   const arm=s*radii[j]
   return j<0?V(.859*s,2.36,.241):V(arm*cos(angle),cy-drop+arm*sin(angle),.311)
 }
 for(let s of [-1,1]){
   const g=group(p),key=s<0?'slugL':'slugR'
   const part={g,key,s,at:null,pick:null};slugs.push(part)
   cyl(g,ironBlue,0,0,-.037,.061,.165,'z')
   cyl(g,copper,0,0,-.013,.099,.093,'z')
   for(let i of [-1,1])ring(g,nickel,0,0,.024*i,.094,.009)
   knob(g,.086)
   let target=-1
   control(g,key,s<0?'Port bobweight':'Starboard bobweight',{
     get:()=>S[key],
     start(){part.pick=g.position.clone();target=S[key]},
     move(v){
       if(!part.pick||v.lengthSq()<.0001)return
       part.at=part.pick.clone().add(v);part.at.z=.418
       part.at.x=cl(part.at.x,-1.139,1.139);part.at.y=cl(part.at.y,1.257,2.791)
       target=-1
       let dist=.133
       for(let j=0;j<3;j++){
         const u=socket(s,j),d=Math.hypot(u.x-part.at.x,u.y-part.at.y)
         if(d<dist){dist=d;target=j}
       }
       part.near=target
     },
     end(){
       part.pick=null
       if(!part.at)return
       if(target<0&&part.at.distanceTo(socket(s,-1).setZ(.418))>.234){
         reject('rim')
       }else{
         S[key]=target;S.massRadius=balanced()?target:-1
         sfx(balanced()?'latch':'strike',4,.75)
         omega+=s*.98
       }
       part.near=-1;part.at=null
     }
   })
 }
 // A pair of opposed shoes is coupled by a central reversing lever. Lift
 // the pin out of its notch before moving it under another span of leaf.
 const spring=group(p,0,1.073,.136),rail=group(frame,0,1.073,.122)
 box(rail,steel,0,.064,0,2.128,.279,.07)
 box(rail,ironBlue,0,.062,.041,2.043,.225,.016)
 for(let s of [-1,1]){
   box(rail,brass,s*.678,.142,.058,.765,.027,.019)
   for(let [j,x] of seats.entries()){
     cyl(rail,steel,x*s,0,.067,.067,.029,'z')
     cyl(rail,black,x*s,0,.083,.047,.009,'z')
     for(let i=0;i<=j;i++)box(rail,cream,x*s+(i-j/2)*.026,-.084,.074,.012,.035,.009)
     for(let k of [-1,1])box(rail,nickel,x*s+k*.069,.032,.072,.023,.083,.028)
   }
   const foot=group(spring)
   box(foot,nickel,0,.058,.079,.103,.218,.074)
   cyl(foot,brass,0,.154,.083,.055,.108,'z')
   cyl(foot,ironBlue,0,.154,.141,.024,.024,'z')
   box(foot,brass,-s*.163,.01,.074,.34,.038,.033)
   feet.push({s,foot})
 }
 const pin=group(p)
 knob(pin,.076)
 rod(pin,brass,[0,0,-.085],[0,0,-.02],.032)
 const opposite=group(p)
 nut(opposite,0,0,.006,.069,nickel)
 box(opposite,dark,0,0,.038,.083,.011,.01)
 let pinAt,raised=false
 control(pin,'springPin','Reversing saddle pin',{
   get:()=>S.springSeat,
   start(){pinAt=pin.position.clone();raised=S.springSeat<0},
   move(v){
     if(v.lengthSq()<.0001)return
     const h=cl(v.y+(S.springSeat<0?.119:0),0,.16)
     if(h>.072)raised=true
     if(!raised&&Math.abs(v.x)>.1)reject('leaf')
     shoe={x:raised?cl(-pinAt.x-v.x,.28,1.004):span(),h}
   },
   end(){
     if(!shoe)return
     const j=seats.findIndex(x=>Math.abs(x-shoe.x)<.106)
     if(raised&&j>=0){S.springSeat=j;sfx('latch',4,.9)}
     else if(raised&&shoe.x>.966){S.springSeat=-1;sfx('click',4)}
     else reject('leaf')
     shoe=null;raised=false
   }
 })
 // A tapered laminated beam bends continuously. Its load and span drive
 // the deflection of the whole rotor bearing, not just the contact knob.
 for(let j=0;j<4;j++){
   const g=group(spring)
   const strip=new T.BoxGeometry(1.936-.216*j,.024,.114,24,1,1),attr=strip.attributes.position
   const part=mesh(g,strip,j%2?steel:nickel,0,.198+j*.025,.097)
   foil.push({attr,part,base:attr.array.slice()})
 }
 const cap=group(spring)
 box(cap,ironBlue,0,.347,.085,.28,.146,.22)
 for(let s of [-1,1]){
   cyl(cap,brass,s*.09,.277,.172,.011,.19)
   nut(cap,s*.09,.22,.178,.029,nickel)
 }
 box(cap,sage,0,.244,.202,.246,.123,.046)
 box(cap,alabaster,0,.244,.228,.14,.009,.009)
 // A continuous serpentine copper cooler has three self-sealing outlets.
 // Return hose snaps to the chosen tapping, purging the upstream coil.
 const pipe=group(frame),hose=group(p),feed=group(p),bore=group(p)
 function curve(a,b){
   return new T.CatmullRomCurve3(a.map(t=>V(...t)),false,'catmullrom',b)
 }
 const beads=[]
 for(let j=0;j<3;j++){
   const u=ports[j],a=u-.461
   const run=curve([[a,.69,.122],[a+.083,.69,.122],[a+.131,.629,.122],[a+.131,.417,.122],[a+.182,.356,.122],[u-.17,.356,.122],[u-.111,.423,.122],[u-.111,.629,.122],[u-.046,.69,.122],[u,.69,.122]],.39)
   mesh(pipe,new T.TubeGeometry(run,34,.028,10,false),copper)
   for(let x of [a+.131,u-.111])for(let y of [.438,.601])cyl(pipe,brass,x,y,.122,.036,.026)
   cyl(pipe,nickel,u,.69,.133,.078,.093,'z')
   cyl(pipe,black,u,.69,.185,.061,.032,'z')
   let trim=glint(brass,u,.69,.204,.068,p)
   turns.push(trim)
   for(let k=0;k<3;k++)beads.push({k,j,run,o:ball(p,cool,0,0,0,.017)})
 }
 cyl(frame,sage,-.931,.69,.133,.088,.079,'z')
 box(frame,alabaster,-.931,.69,.187,.066,.018,.019)
 for(let i of [-1,1])box(frame,alabaster,-.899,.69+.018*i,.187,.038,.015,.019).rotation.z=-i*.76
 cyl(frame,steel,.902,.419,.077,.103,.137,'z')
 cyl(frame,nickel,.902,.419,.153,.081,.078,'z')
 for(let j=0;j<21;j++){
   const o=cyl(hose,j%4===1?brass:ironBlue,0,0,0,j%4===1?.046:.039,1)
   o.visible=true
 }
 cyl(feed,copper,0,0,-.047,.082,.14,'z')
 ring(feed,brass,0,0,.024,.09,.018)
 ring(feed,lightEdge,0,0,.044,.073,.006)
 cyl(feed,black,0,0,.01,.054,.048,'z')
 const terminal=i=>i<0?V(.823,.652,.253):V(ports[i],.69,.3)
 let from,near=-1
 control(feed,'jacketHose','Cooling return union',{
   get:()=>S.coolingPath,
   start(){from=feed.position.clone()},
   move(v){
     if(!from||v.lengthSq()<.0001)return
     loose=from.clone().add(v);loose.x=cl(loose.x,-.729,1.06);loose.y=cl(loose.y,.26,1.22);loose.z=.394
     near=ports.findIndex(x=>Math.hypot(x-loose.x,.69-loose.y)<.139)
   },
   end(){
     if(!loose)return
     if(near<0&&loose.distanceTo(terminal(-1).setZ(.394))>.214)reject('flow')
     else {S.coolingPath=near;sfx('latch',4,.86);sfx('hiss',4,.28)}
     loose=null;from=null;near=-1
   }
 })
 const leaks=Array.from({length:9},()=>ball(bore,cool,0,0,0,.016))
 // The crank advances a cam and link with a positive over-centre stop.
 const fulcrum=group(p,.721,1.622,.214),handle=group(fulcrum),palm=group(handle,.311,0,.093)
 const link=cyl(p,nickel,0,0,0,.029,1),rodEnd=group(p)
 cyl(fulcrum,steel,0,0,0,.139,.094,'z')
 cyl(fulcrum,brass,0,0,.046,.113,.048,'z')
 box(handle,nickel,.08,0,.077,.49,.063,.051)
 cyl(handle,dark,0,0,.116,.071,.038,'z')
 nut(handle,0,0,.143,.054,brass)
 knob(palm,.094)
 for(let s of [-1,1])box(palm,cream,.01,.026*s,.04,.041,.012,.019).rotation.z=-s*.69
 box(rodEnd,steel,0,0,0,.22,.104,.091)
 cyl(rodEnd,brass,0,0,.071,.041,.063,'z')
 const arm=()=>.945-stroke*1.933
 const hand=()=>[p.position.x+.721+.311*cos(arm()),1.622+.311*sin(arm()),Z+.312]
 let startY=0
 bind([palm,handle],{id:'bedPress',station:id,name:'Over-centre proof lever',kind:'plane',axis:[0,0,1],
   enabled:()=>open()&&!finished,get:()=>stroke,hit:hand,origin:hand,
   start(){startY=hand()[1];testing=true},
   move(v){
     const y=cl((startY+v.y-1.622)/.311,-.901,.901)
     const requested=cl((.945-Math.asin(y))/1.933,0,1)
     const lock=!balanced()?['rim',.22]:S.springSeat<0?['leaf',.52]:S.coolingPath<0?['flow',.762]:null
     let u=lock?Math.min(requested,lock[1]):requested
     if(lock&&u<requested)reject(lock[0])
     if(Math.floor(stroke*5)!==Math.floor(u*5))sfx('ratchet',4,.63)
     omega+=.58*(u-stroke)
     stroke=u
   },
   end(){
     testing=false
     if(stroke>.942&&balanced()&&S.springSeat>=0&&S.coolingPath>=0){
       S.massRadius=S.slugL
       // Equal work from the spring. Greater inertia buys a slower turn.
       proofTime=.804*Math.sqrt(currentBuild().inertia/2.5956)
       finished=proofTime;stroke=1;sfx('heavy',4,.92)
     }
   }
 })
 // A sprung index flags which physical stop caught the crank.
 const gauge=group(frame,-.856,1.811,.124)
 cyl(gauge,brass,0,0,.009,.16,.081,'z')
 cyl(gauge,alabaster,0,0,.053,.139,.017,'z')
 for(let i=-6;i<=6;i++)box(gauge,i===6?gripRed:dark,.114*sin(i*.339),.114*cos(i*.339),.072,.007,i%3?.022:.039,.006).rotation.z=-i*.339
 const needle=group(p,-.856,1.811,.206)
 box(needle,red,0,.039,0,.012,.15,.01);cyl(needle,dark,0,0,.018,.025,.038,'z')
 batch(frame,true)
 const point=light(-.541,2.74,4.82,0xffefd6,0,4.56)
 const tripod=light(.63,.968,4.38,0x9cc9d4,0,2.96)
 function spanLink(o,a,b){
   o.position.copy(a).lerp(b,.5);o.scale.y=a.distanceTo(b)+.007
   o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 }
 function rewind(){
   deployed=true;elapsed=3
   angle=omega=stroke=drop=flash=finished=parked=tucked=rock=purge=0
   testing=false;shoe=loose=null;near=-1
   for(const part of slugs){part.at=null;part.near=-1}
 }
 // The two forked retainers catch the bearing as the leaf unloads.
 // Witness strips disappear inside each sleeve at full engagement.
 const keepers=[]
 for(const s of [-1,1]){
   const frameStop=group(p,s*.863,2.068,.126),fork=group(p)
   makePlate(frameStop,dark,0,0,0,.269,.146,.066,.028)
   for(const d of [-1,1]){
     cyl(frameStop,nickel,0,d*.041,.088,.024,.253,'x')
     cyl(fork,brass,s*.108,d*.041,0,.018,.323,'x')
     box(fork,lightEdge,s*.051,d*.041,.016,.053,.009,.009)
   }
   makePlate(fork,sage,0,0,0,.09,.146,.052,.013)
   cyl(fork,nickel,0,0,.058,.032,.037,'z')
   box(fork,dark,0,0,.079,.045,.009,.005)
   keepers.push({s,fork})
 }
 // Reuse the space vacated by the bearing carriage. Two flush leaves
 // withdraw into the floor before the cassette rises on paired columns.
 const pit=group(scene,X,0,Z),leaves=[],columns=[]
 pit.name='West cassette well'
 box(pit,dark,0,.016,0,2.76,.025,1.23)
 for(const side of [-1,1]){
   box(pit,nickel,0,.038,side*.618,2.87,.034,.046)
   const leaf=group(pit,0,.052,0)
   box(leaf,ironBlue,0,0,0,1.348,.04,1.14)
   box(leaf,brass,-side*.65,.024,0,.024,.012,1.13)
   for(let j=-3;j<=3;j++)box(leaf,j===0?brass:steel,j*.16,.024,0,.041,.012,.85)
   leaves.push({side,leaf})
   const post=group(pit,side*.94,0,-.285)
   cyl(post,nickel,0,-1.41,0,.071,2.82)
   for(let j=0;j<4;j++)cyl(post,brass,0,-.103-j*.78,0,.087,.082)
   box(post,sage,0,0,.04,.28,.15,.24)
   columns.push(post)
 }
 const ramp=x=>{x=cl(x,0,1);return x*x*(3-2*x)}
 let prior=-1,proofTime=1,purge=0,rock=0
 station(id,{views:[],rewind,
   note:'Father kept a sketch of the spring bed beside his survey of the viaduct. The same three measurements appear on both sheets.',
   tick(dt){
     // Retract down the guides behind the winding bed. A second pair of
     // trunnions lays the assembly flat as the complete engine boards.
     const active=assemblyOpen()&&(deployed||!drag)
     if(active&&!deployed){
       elapsed=S.cycle||S.fabricated?3:0
       if(!elapsed){sfx('keeper',4,.62);window.startBedShot?.()}
     }
     deployed=active
     const before=elapsed
     if(active)elapsed=Math.min(3,elapsed+dt)
     if(active&&before<.81&&elapsed>=.81)sfx('ratchet',4,.57)
     if(active&&before<2.67&&elapsed>=2.67)sfx('latch',4,.73)
     pit.visible=S.era==='now'
     const lift=active?ramp((elapsed-.81)/1.86):0
     const spread=active?ramp((elapsed-.13)/.65):0
     for(const {side,leaf} of leaves){
       leaf.position.x=side*(.675+spread*.675)
       leaf.scale.x=1-spread*.998
       leaf.visible=spread<1
     }
     for(const post of columns){post.position.y=lift*2.66;post.visible=active&&lift>0}
     parked=active?0:S.fabricated?Math.min(1,parked+dt/.55):0
     tucked=S.coreFit?Math.min(1,tucked+dt/.93):0
     p.visible=active||(S.era==='now'&&S.fabricated&&tucked<1)
     point.position.x=X-.541;tripod.position.x=X+.63;point.intensity=4.8*lift;tripod.intensity=1.25*lift
     if(!p.visible)return
     const f=parked*parked*(3-2*parked),g=tucked*tucked*(3-2*tucked)
     p.position.set(X*(1-f),-.64*f+.74*g-(active?2.97*(1-lift):0),Z-.6*f-.14*g)
     p.rotation.x=-g*pi*.5
     if(!testing&&!finished)stroke=Math.max(0,stroke-dt*2.67)
     flash=Math.max(0,flash-dt)
     const knock=k=>error===k&&flash>0
     const kick=flash*sin(55*clock)*.032
     const width=shoe?.x??span(),support=((.4+(width-.594)*.07/.23)/.47)**3
     const q=finished?1-finished/proofTime:Number(S.fabricated)
     if(finished){
       // A cam unloads the press once, then its heel strikes the spring.
       // Peak acceleration and the rebound change with the actual build.
       const u=Math.max(0,q-.36)
       const m=currentBuild()
       rock=.047*m.shock*sin(24*u*Math.sqrt(2.5956/m.inertia/support))*Math.exp(-7*u)
       stroke=1-.68*Math.sin(q*pi)**2
     }else rock=0
     const engage=cl((q-.55)/.35,0,1)
     for(const {s,fork} of keepers){
       fork.position.set(s*(.764-.095*engage*engage*(3-2*engage)),2.068,.215)
     }
     const stress=(Number(S.slugL>=0)+Number(S.slugR>=0))*.007+stroke*.043
     const flex=cl(support*stress+rock,0,.095)
     drop=flex+(knock('leaf')?kick:0)
     const torque=rad(S.slugL)-rad(S.slugR)
     const target=.319*torque
     let remain=dt
     while(remain>.0001){
       const t=Math.min(.012,remain)
       const inertia=.58+2*(rad(S.slugL)**2+rad(S.slugR)**2)
       omega+=((target-angle)*133/inertia-omega*12)*t;angle+=omega*t;remain-=t
     }
     if(finished){
       angle=tau*(q*q*(3-2*q))
       const next=Math.max(0,finished-dt)
       if(q<.36&&1-next/proofTime>=.36)sfx('strike',4,.47)
       if(q<.9&&1-next/proofTime>=.9)sfx('keeper',4,.71)
       finished=next
       if(!finished){angle=stroke=omega=0;window.finishAssembly();return}
     }
     bearing.position.y=cy-drop
     wheel.rotation.z=angle+(knock('rim')?kick:0)
     for(const part of slugs){
       const dest=part.at||socket(part.s,S[part.key])
       part.g.position.copy(dest);part.g.rotation.z=part.at?.137:angle
     }
     for(const {rim,side,i} of washers)rim.material=knock('rim')?fault:slugs.some(a=>a.s===side&&a.near===i)?cool:nickel
     for(const {foot,s} of feet)foot.position.x=s*width
     pin.position.set(-width,1.073+(shoe?.h??(S.springSeat<0?.119:0)),.281)
     opposite.position.set(width,1.073,.281)
     cap.position.y=-drop
     const stamp=drop+width*10
     if(prior!==stamp){
       for(const {attr,base,part} of foil){
         for(let i=0;i<attr.count;i++){
           const x=base[3*i],q=x/width
           const bend= Math.abs(q)<1?drop*(1-1.5*q*q+.5*Math.abs(q)**3):1.5*drop*(1-Math.abs(q))
           attr.setY(i,base[3*i+1]-bend)
         }
         attr.needsUpdate=true
         part.geometry.computeVertexNormals()
       }
       prior=stamp
     }
     const port=S.coolingPath
     feed.position.copy(loose||terminal(port))
     turns.forEach((o,j)=>o.material=knock('flow')?fault:j===near?cool:brass)
     // The whole charge advances through one continuous line. A longer
     // return takes longer to fill. Each bypassed loop runs dry.
     purge+=(.44+stroke*1.37+Math.min(1,Math.abs(omega))*.17)*dt
     for(const {k,j,run,o} of beads){
       const path=port+1
       const t=path>0?(purge+k*path/3)%path-j:-1
       o.visible=!loose&&t>=0&&t<1
       if(o.visible){
         o.position.copy(run.getPointAt(t));o.position.z+=.034
         o.scale.setScalar(.017+.007*stroke)
       }
     }
     const a=V(.902,.419,.24),b=feed.position.clone(),bendControl=a.clone().lerp(b,.5)
     bendControl.y-=.352;bendControl.z+=.181
     let start=a
     for(let [j,o] of hose.children.entries()){
       const t=(j+1)/hose.children.length
       const end=a.clone().lerp(bendControl,t).lerp(bendControl.clone().lerp(b,t),t)
       spanLink(o,start,end);start=end
     }
     bore.visible=knock('flow')
     for(let [j,o] of leaks.entries()){
       let k=(2.69*clock+j/9)%1
       o.position.set(-.47+k*.257*sin(j),.69+k*.409-k*k*.69,.21+k*.437)
     }
     handle.rotation.z=arm()
     const h=V(.721-.15*cos(arm()),1.622-.15*sin(arm()),.296)
     rodEnd.position.set(.388,1.545-stroke*.134,.161)
     spanLink(link,rodEnd.position.clone().add(V(0,0,.104)),h)
     needle.rotation.z=1.97-stroke*3.86+sin(angle)*.28-.43*rock/.047+(flash?kick*8:0)
   }
 })
}
