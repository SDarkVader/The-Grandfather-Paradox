"use strict";
// The governor bench. Coordinates and the free rolling equations are in metres.
{
 const bench=group(scene,-6.73,0,1.82);bench.userData.id=5;stations.push(bench);names.push('Ball race')
 const L=1.56,R=.109,levels=[3.18,2.43,1.68]
 init({leverA:0,leverB:0,stage:0,bx:-1.48,bv:0,brake:0,weight:false,delivery:0,raiser:0,by:0})
 const slopes=()=>[S.leverA,S.leverB,-(S.leverA+S.leverB)/2]
 const g=group(bench),pivot=[],shoes=[],rods=[]
 const brassBall=mat(0xd2edec,90),signal=flat(0xffbb65),enamel=mat(0x166272),hazard=mat(0xb03918)
 shadow(bench,0,0,7,3.5)
 box(g,oak,0,.44,0,4.76,.87,1.38)
 box(g,black,0,.905,0,4.96,.096,1.49)
 box(g,brass,0,.961,0,4.8,.025,1.42)
 box(g,enamel,0,2.42,-.36,4.73,3,.16)
 for(let s of [-1,1]){
 box(g,iron,s*2.36,2.4,-.25,.154,3.28,.36)
 for(let y of [1,1.29,3.65,3.97])box(g,brass,s*2.36,y,-.24,.221,.074,.385)
 box(g,iron,0,2.43+1.51*s,-.19,4.84,.085,.21)
 for(let i=0;i<13;i++)screw(g,s*2.356,1.03+i*.243,-.046,.035)
 for(let x=.6;x<2.3;x+=1.1){if(s>0&&x>1)continue;box(g,iron,s*x,.41,.694,1,.654,.04);box(g,enamel,s*x,.41,.73,.924,.57,.055);cyl(g,gold,s*x,.47,.794,.041,.12,'z')}
 }
 for(let i=0;i<3;i++){
 let y=levels[i],h=group(bench,0,y,.105);pivot.push(h)
 box(h,brassBall,0,-.054,0,L*2,.105,.316)
 box(h,iron,0,-.063,.16,L*2,.069,.016)
 for(let x=-L+.11;x<L;x+=.18)cyl(h,gold,x,-.06,.18,.019,.018,'z')
 for(let s of [-1,1]){
 let x=1.145*s
 rod(h,steel,[0,-.244,-.092],[x,-.08,-.092],.039)
 box(h,gold,x,-.1,0,.094,.17,.39)
 cyl(h,red,x,-.125,.218,.055,.077,'z')
 cyl(g,black,s*1.76,y-.24,-.245,.146,.05,'z')
 ring(g,gold,s*1.76,y-.24,-.198,.136,.019)
 }
 cyl(h,iron,0,-.114,.028,.148,.49,'z')
 cyl(h,gold,0,-.114,.317,.104,.11,'z')
 box(h,red,0,-.114,.38,.023,.168,.017)
 box(h,steel,(i===1?1:-1)*L,.109,0,.06,.258,.337)
 if(i<2)bind(h,{id:'rail'+i,name:i?'Return beam':'Feed beam',kind:'turn',station:5,origin:[-6.73,y,1.98],hit:()=>[-5.585,y-.125+1.145*sin(slopes()[i]),2.147],enabled:()=>!S.weight,get:()=>i?S.leverB:S.leverA,set:v=>tilt(i,v),end:()=>sfx('click',5,.34)})
 for(let j=1;j<=6;j++){let x=j*.179;for(let s of [-1,1])cyl(g,brass,x*s,y-.355,-.234,.019,.03,'z')}
 batch(h)
 }
 function tilt(i,v){
 let k=i?'leverB':'leverA',n=cl(v,-.2,.2)
 if(Math.floor(S[k]*30)!==Math.floor(n*30))sfx('ratchet',5,.32)
 S[k]=n
 }
 for(let i=0;i<2;i++){
 let s=i?1:-1,x=s*1.29
 // Exposed rods connect the two hand-tilted beams to the lower bridle.
  for(let j=0;j<2;j++){let a=s*(1.17+j*.22);cyl(g,steel,a,2.175,-.14,.036,2.45);cyl(g,gold,a,1.31,-.14,.064,.22)}
 let end=group(bench,-s*1.692,levels[i]-.37,.09)
 shoes.push(end);box(end,red,0,0,0,.325,.055,.43)
 for(let j=-1;j<=1;j++)box(end,gold,j*.089,.002,.22,.025,.084,.012).rotation.z=.5
 let x2=-s*1.92
 for(let j of [-1,1]){cyl(g,brass,x2,levels[i]-.375,j*.194+.09,.024,.96)
 cyl(g,brass,-s*1.48,levels[i]-.373,j*.194+.09,.022,.54)}
 mesh(g,new T.CylinderGeometry(.225,.204,.64,28,1,true),glass,-s*1.703,levels[i]-.35,.08)
 for(let y of [levels[i]-.05,levels[i]-.7])ring(g,gold,-s*1.703,y,.087,.211,.029,'y')
 let link=cyl(bench,brass,0,0,0,.033,.69);rods.push(link)
 }
 const finger=group(bench,-.49,2.47,.113)
 cyl(finger,steel,0,.24,0,.044,.52);cyl(finger,brass,0,.437,.136,.049,.32,'z');ball(finger,red,0,.44,.36,.094)
 bind(finger,{id:'catch',enabled:()=>!S.weight&&S.stage<2,station:5,name:'Spring stop',kind:'pull',axis:[0,1,0],get:()=>S.brake,set:n=>S.brake=cl(n,0,.41),end:()=>{S.brake=S.brake>.24?.41:0;sfx('latch',5,.4)}})
 // Return channel in front of the balance beams and its manually operated lift.
 let trace=group(g,0,1.189,.573);trace.rotation.z=.083
 box(trace,black,0,0,0,4.27,.093,.29);box(trace,brass,0,.054,.14,4.27,.032,.026)
 for(let x of [-2.247,-1.925])cyl(g,brass,x,2.34,.413,.024,2.68)
 const cage=group(bench,-2.068,1.07,.52)
 cyl(cage,iron,0,0,0,.178,.11);box(cage,red,0,.01,.174,.281,.069,.091);ring(cage,gold,0,0,.251,.102,.021)
 bind(cage,{id:'cage',enabled:()=>S.stage===5,name:'Return lift',station:5,kind:'pull',axis:[0,1,0],get:()=>S.raiser,set:v=>{if(S.stage===5)S.raiser=cl(v,0,2.65)},end:()=>{
 if(S.raiser>2.47){S.stage=0;S.brake=0;S.bx=-1.42;S.bv=0;sfx('latch',5)}
 S.raiser=0}})
 let cup=group(bench,1.774,1.308,.088)
 cyl(cup,iron,0,-.054,0,.173,.137);ring(cup,gold,0,.033,0,.177,.038,'y')
 // A front service hatch carries the lower end of the weigh-pan rod.
 // Its two leaves translate on tracks as the latch drops. The spring
 // unwinds behind them, drawing the release cable into the floor.
 const locker=group(bench,1.7,.41,.718),leaves=[],spring=group(locker,0,0,.082)
 box(locker,black,0,0,0,1,.68,.04)
 for(const s of [-1,1]){
   box(locker,steel,0,s*.309,.132,1.08,.042,.068)
   const leaf=group(locker)
   leaves.push({leaf,s})
   box(leaf,enamel,0,0,.153,.466,.567,.033)
   box(leaf,brassBall,-s*.228,0,.173,.012,.545,.012)
   box(leaf,gold,-s*.143,0,.174,.09,.026,.013)
   for(const t of [-1,1])cyl(leaf,iron,s*.139,t*.263,.17,.026,.043,'z')
 }
 const stem=group(bench,1.774,0,0)
 cyl(stem,steel,0,1.075,.09,.054,.353)
 box(stem,steel,0,.814,.446,.081,.071,.764)
 cyl(stem,brass,0,.766,.821,.033,.166)
 cyl(locker,iron,0,0,.055,.218,.057,'z')
 ring(locker,steel,0,0,.086,.211,.014)
 const turns=Array.from({length:71},(_,i)=>{
   const r=.053+.00185*i,a=i*.318
   return V(r*cos(a),r*sin(a),.021)
 })
 mesh(spring,new T.TubeGeometry(new T.CatmullRomCurve3(turns),100,.010,6,false),brassBall,0,0,0)
 cyl(spring,gold,0,0,.033,.051,.055,'z')
 box(spring,iron,0,0,.064,.077,.013,.007)
 cyl(spring,signal,.122,0,.041,.026,.037,'z')
 const cable=group(locker,.211,0,.074)
 cyl(locker,black,.211,-.2,.074,.013,.47)
 for(let i=0;i<5;i++)cyl(cable,brassBall,0,-.023-i*.036,0,.017,.018)
 plaque(g,'CENTRIFUGAL   •   No. 6',0,3.745,-.177,1.34)

 const orb=group(bench);ball(orb,brassBall,0,0,0,R)
 for(let t of [-1,1])ring(orb,gold,0,t*.027,0,.107,.009,'y')
 // The spent ball compresses the runway's sprung weigh-pan. The yoke turns
 // over a nickel pulley and draws the canopy counterweight out of its brake.
 const yoke=group(bench,2.118,1.499,.152)
 const counter=group(bench,2.13,1.84,.155)
 cyl(yoke,brass,0,0,0,.157,.137,'z')
 ring(yoke,brassBall,0,0,.082,.119,.016)
 box(yoke,black,0,0,.113,.037,.263,.03)
 cyl(yoke,brassBall,0,0,.166,.049,.12,'z')
 cyl(counter,brassBall,0,0,0,.08,.27)
 cyl(counter,red,0,.06,0,.085,.077)
 cyl(counter,black,0,.927,0,.014,1.63)
 box(cup,steel,.169,-.066,.039,.45,.056,.076)
 for(let u of [-1,1])cyl(g,brass,1.774+.228*u,1.24,.027,.027,.45)
 let chain=box(bench,black,1.977,1.377,.151,.023,.232,.033)
 for(let y of [1.347,1.855,3.372])box(g,brass,2.13,y,-.131,.31,.076,.221)
 const tickMarks=[]
 // Upon reading the orrery, the matching inlaid limits stand out. These marks
 // never move or steer the beams. A successful blind run is equally valid.
 for(let i=0;i<3;i++)for(let side of [-1,1]){
   const x=side*1.17
   const target=i===0?-.19:i===1?.19:-.19
   let track=group(bench,x,levels[i]-.067+x*Math.tan(target),-.068)
   tickMarks.push(track)
   box(track,signal,0,0,0,.235,.021,.054).rotation.z=target
   cyl(track,signal,0,0,0,.032,.064,'z')
   if(i===0){
     let ret=group(bench,x,levels[i]-.067+x*Math.tan(.19),-.06)
     tickMarks.push(ret);box(ret,mint,0,0,0,.249,.024,.059).rotation.z=.19
     cyl(ret,mint,0,0,0,.032,.064,'z')
   }
 }
 const brakeLight=cyl(bench,black,-.48,2.709,-.21,.074,.14,'z')
 const clear=i=>i?slopes()[2]<-.128:S.leverB>.08
 let falling=null
 function move(dt){
 let i=S.stage
 if(i<3){
 let slope=slopes()[i],s=i===1?-1:1
 S.bv=(S.bv-9.81*5/7*sin(slope)*dt)*Math.exp(-.43*dt)
 S.bx+=S.bv*dt
 let bound=-s*(L-R-.03)
 if(s*S.bx<s*bound){S.bx=bound;S.bv=0}
 if(i===1&&S.bx<-.7)S.brake=0; if(i===1&&S.brake<.245&&S.bx>=-.446&&S.bx<-.338){if(S.bv<-.22)sfx('strike',5,.6);S.bx=-.338;S.bv=0}
 orb.position.set(S.bx,levels[i]+R+Math.tan(slope)*S.bx,.112)
 orb.rotation.z-=S.bv*dt/R
 if(s*S.bx>=L){
 let ok=i===2||clear(i)
 falling={src:orb.position.clone(),target:ok?i===2?6:i+1:4,elapsed:0}
 S.stage=3;sfx(ok?'click':'heavy',5,.75)
 }
 }else if(i===3){
 if(!falling){S.stage=5;return}
 const f=falling,j=f.target,t=cl((f.elapsed+=dt)/(j===4?.48:.27),0,1),side=Math.sign(f.src.x)
 let dest=j===6?V(1.774,1.45,.09):j===4?V(side*1.77,1.35+.083*side*1.77,.563):V(side*1.415,levels[j]+R+side*1.415*Math.tan(slopes()[j]),.11)
 orb.position.copy(f.src).lerp(dest,t*t);orb.position.x+=side*.224*sin(pi*t)
 if(t===1){S.stage=j;S.bx=dest.x;S.bv=0;falling=null;sfx(j===6?'chime':'strike',5,.64)}
 }else if(i===4){S.bv-=1.16*dt;S.bx+=S.bv*dt;orb.position.set(S.bx,1.35+.083*S.bx,.565)
 if(S.bx<=-2.05){S.stage=5;sfx('latch',5,.67)}}
 else if(i===5)orb.position.set(-2.068,1.226+S.raiser,.522)
 else if(i===6)orb.position.set(1.774,1.45+stem.position.y,.09)
 }
 batch(g,true)
 station(5,{views:[{name:'Balance beams',at:[-6.73,2.05,2.07],az:0,el:.045,d:4.89,span:5.99,width:5.96},
 {name:'Transfer',at:[-6.73,2.47,2.09],az:0,el:.095,d:4.63,span:3.84,width:5.64}],
 note:'The upper two beams share a bridle underneath. Raise one end and look down at the third beam. There is a sprung catch on the return run.',
 status:()=>S.weight?'The loaded cup has released the counterweight.':S.stage===6?'The spring compresses beneath the flyweight.':S.stage===5?'The return lift holds the rejected ball.':S.stage===4?'The ball rolls into the return channel.':S.stage===1?'The spring stop checks the ball.':'Shared bridle. The shutters share a linkage.',
 tick(dt){
 slopes().forEach((v,i)=>{pivot[i].rotation.z=v
 if(i<2){shoes[i].position.z=clear(i)?-.31:.09;let a=V((i?1:-1)*1.145,levels[i]-.12+v*(i?1:-1)*1.145,-.09),b=V(a.x,levels[2]-.12+slopes()[2]*a.x,-.09);rods[i].scale.y=a.distanceTo(b);rods[i].position.copy(a.lerp(b,.5))}})
 finger.position.y=2.42+S.brake-.49*S.leverB
 brakeLight.material=clear(1)?mint:black
 cage.position.y=1.07+S.raiser
 if(S.stage===6){
    const last=S.delivery
    S.delivery=Math.min(1,S.delivery+dt*.76)
    if(last<.362&&S.delivery>=.362)sfx('pin',5,.46)
    if(S.delivery>=1&&!S.weight){
      S.weight=true;sfx('latch',5,.84);sfx('heavy',5,.57)
    }
 }
 const smooth=t=>t*t*(3-2*t)
 const stroke=smooth(cl(S.delivery/.39,0,1))
 const wind=cl((S.delivery-.42)/.58,0,1)
 stem.position.y=-.183*stroke
 cup.position.y=1.308+stem.position.y
 counter.position.y=1.84-stem.position.y
 yoke.rotation.z=1.53*stroke
 chain.scale.y=.232-stem.position.y;chain.position.y=1.377+stem.position.y*.5
 for(const {leaf,s} of leaves)leaf.position.x=s*(.235+.283*smooth(cl((stroke-.28)/.72,0,1)))
 spring.rotation.z=-6.88*(1-(1-wind)**2)
 cable.position.y=-((-.211*spring.rotation.z)%.036)
 orb.visible=true
 for(const o of tickMarks)o.visible=S.seatEarned
 if(S.stage===6)orb.position.set(1.774,1.45+stem.position.y,.09)
 if(!S.weight)for(let t=0;t<dt;t+=.01)move(Math.min(dt-t,.01))
 }})
}
