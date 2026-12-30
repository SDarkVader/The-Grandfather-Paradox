"use strict";
// A contactless heat pipe. The carrier moves in a second plane, clear of the
// two hot vanes. Only the suspended liquid can touch a vane or reach the wick.
{
 const id=stations.length,X=-5.52,Y=2.2,Z=6.67,p=group(scene,X,Y,Z)
 p.rotation.y=pi;p.visible=false
 window.cellIndex=id;stations.push(p);names.push('Thermal cell');p.userData.id=id
 init({cellFit:false,cellSpills:0})
 const porcelain=mat(0xdfeeea,108),blackGlass=mat(0x102237,116),pearl=mat(0x769bad,98)
 const luminous=flat(0xa4fff5),hotFace=flat(0xff683b),wickLight=flat(0x74ffe0),edge=flat(0xffebbf)
 const vein=flat(0xffb944),fieldLight=flat(0x76fffa),slate=mat(0x1d4255,95)
 const glaze=new T.MeshPhongMaterial({color:0x95dadd,specular:0xebffff,transparent:true,opacity:.19,shininess:126,depthWrite:false})
 const lava=new T.MeshPhongMaterial({color:0xff8c17,emissive:0xd53c0c,specular:0xffffe8,shininess:96})
 const frame=group(p),even=new T.Vector3(0,0,1)
 const source=[-1.62,-.56],drain=[1.62,.56],plane=.43
 function thread(parent,m,pts,r){
   const c=new T.CatmullRomCurve3(pts.map(q=>V(...q)))
   return mesh(parent,new T.TubeGeometry(c,Math.max(11,pts.length*4),r,8,false),m,0,0,0)
 }
 // Elliptical ceramic blades taper on both axes along a curved spine.
 function blade(root,m,pts,width,depth){
   const c=new T.CatmullRomCurve3(pts.map(q=>V(...q)))
   const data=[],idx=[],n=19,k=10
   for(let i=0;i<=n;i++){
     const u=i/n,t=c.getTangent(u),a=c.getPoint(u),b=V().crossVectors(even,t).normalize(),d=V().crossVectors(t,b).normalize()
     const r=Math.pow(Math.max(.001,sin(pi*u)),.55)*(.72+.57*u)
     for(let j=0;j<k;j++){
       const v=tau*j/k,l=a.clone().addScaledVector(b,width*r*cos(v)).addScaledVector(d,depth*r*sin(v))
       data.push(l.x,l.y,l.z)
       if(i<n){
         const f=i*k+j,g=i*k+(j+1)%k
         idx.push(f,g,f+k,g,g+k,f+k)
       }
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(data,3));geo.setIndex(idx);geo.computeVertexNormals()
   return mesh(root,geo,m,0,0,0)
 }
 const bulb=(root,m,x,y,z,w,h,d)=>{
   const o=ball(root,m,x,y,z,1);o.scale.set(w,h,d);return o
 }
 const hotTips=[],feedLines=[],wickLeaves=[],fins=[],retractors=[]
 let cooling=S.cellFit?1:0
 const coolPhase=(start,span)=>{
   const k=cl((cooling-start)/span,0,1)
   return k*k*(3-2*k)
 }
 for(const s of [-1,1]){
   // Twin collectors wrap the working volume like the two halves of a shell.
   // The open centre makes the gap between the hot vanes visible from behind.
   const arc=[[.37,-1.52,-.41],[1.37,-1.49,-.29],[1.98,-1.05,-.18],[2.22,-.31,-.07],[2.14,.78,-.03],[1.59,1.36,-.24],[.47,1.45,-.55],[-.94,1.39,-.55]]
   const flip=pts=>pts.map(([x,y,z])=>[x*s,y*s,z])
   const path=flip(arc)
   thread(frame,blackGlass,path,.173)
   thread(frame,vein,path.map(([x,y,z])=>[x,y,z+.172]),.026)
   for(let i=0;i<18;i++){
     const u=i/17
     const x=2.17-.75*(u-.55)**2,y=-1.32+2.64*u,curve=.42*sin(pi*u)
     const pts=flip([[x-.17,y-.11,-.48],[x+.14,y,-.35],[x+.15+curve*.5,y+.12,-.01],[x-.12,y+.21,.073]])
     blade(frame,i%5?porcelain:pearl,pts,.066,.141)
     if(i%3===1)thread(frame,wickLight,pts.map(([x,y,z])=>[x,y,z+.102]),.011)
   }
   for(let i=0;i<17;i++){
     const x=(i-8)*.178,f=.23*cos(2.61*x)
     const q=flip([[x-.34,1.335,-.65],[x-.044,1.643+f,-.57],[x+.111,1.684+f,-.212],[x+.167,1.326,.04]])
     // Each fin is pinned at its lower heel. The heat front reaches
     // the upper bank first and returns along the opposite collector.
     const [u,v,w]=q[0],heel=group(p,u,v,w)
     blade(heel,i%3?porcelain:pearl,q.map(([x,y,z])=>[x-u,y-v,z-w]),.068,.153)
     fins.push({heel,sign:s,delay:(s>0?.14:.47)+(16-i)*.016})
   }
   const route=flip([[1.62,.56,.18],[1.907,.72,.058],[1.678,1.12,.031],[1.05,1.267,-.04],[.094,1.29,-.17],[-1.227,1.28,-.04]])
   thread(frame,slate,route,.097)
   const glowPath=route.map(([x,y,z])=>[x,y,z+.093])
   thread(frame,s>0?wickLight:vein,glowPath,.025)
   feedLines.push({curve:new T.CatmullRomCurve3(glowPath.map(q=>V(...q))),beads:Array.from({length:7},()=>ball(p,edge,0,0,0,.038))})
   const root=flip([[1.32,-1.35,-.43],[1.57,-1.91,-.28],[1.77,-2.102,.21]])
   // Both floor anchors are below the belly irrespective of collector handedness.
   for(let q of root)q[1]=-Math.abs(q[1])
   thread(frame,slate,root,.142)
   bulb(frame,porcelain,s*1.76,-2.125,.063,.48,.089,.52)
   bulb(frame,blackGlass,s*1.76,-2.166,.063,.494,.055,.56)
   // The tips are hot, sharp ribs in the droplet plane. Their actual length
   // defines the collision capsules used below.
   const x=.598*s,y=-.195*s
   const vane=group(p,x,y,.402);retractors.push({vane,s})
   if(s<0)vane.rotation.z=pi
   blade(vane,blackGlass,[[0,-.113,0],[0,.355,.024],[.021,.861,-.019],[0,1.609,-.358]],.182,.137)
   for(let j of [-1,1]){
     blade(vane,porcelain,[[0,.016,0],[j*.113,.411,.076],[j*.151,1,.023],[j*.25,1.58,-.416]],.058,.085)
     thread(vane,hotFace,[[0,0,.075],[j*.078,.277,.145],[j*.081,.878,.115],[j*.172,1.491,-.143]],.024)
   }
   bulb(vane,hotFace,0,.087,.061,.074,.187,.072)
   bulb(vane,edge,0,.068,.138,.024,.137,.019)
   const tip=group(vane);glow(tip,0,.091,.181,.774,0xff5b19);hotTips.push(tip)
 }
 for(let side of [-1,1]){
   const [x,y]=side<0?source:drain
   const cup=group(frame,x,y,-.063)
   bulb(cup,blackGlass,0,0,.006,.371,.374,.213)
   bulb(cup,side<0?vein:wickLight,0,0,.093,.23,.23,.181)
   for(let j=0;j<10;j++){
     const a=tau*j/10,leaf=group(p,x,y,-.016)
     leaf.rotation.z=a
     const plate=group(leaf)
     blade(plate,side<0?pearl:porcelain,[[.281,0,-.113],[.307,.044,.068],[.288,.072,.258],[.151,.128,.408]],.061,.055)
     thread(plate,side<0?vein:wickLight,[[.294,.045,.11],[.264,.09,.262],[.168,.122,.398]],.012)
     if(side>0)wickLeaves.push(plate)
   }
 }
 const receiver=group(p,drain[0],drain[1]+.286,.35)
 for(const side of [-1,1]){
   cyl(receiver,pearl,side*.208,.217,0,.036,.59)
   cyl(receiver,blackGlass,side*.208,.5,0,.061,.058)
 }
 const comb=window.solarWick(receiver)
 let press=0
 // The empty guide selects the cell. Only bring the loose comb to its
 // rails in inspection, and leave it there permanently once latched.
 bind([comb,receiver],{id:'fitWick',station:id,name:'Capillary comb',kind:'pull',axis:[0,-1,0],
   enabled:()=>inSolar()&&S.shadeFit&&S.wick===1&&!S.cellFit,
   get:()=>press,set:v=>{press=cl(v,0,.46)},
   end(cancelled){
     if(!cancelled&&press>.394){S.wick=2;sfx('latch',0,.66);announce('Capillary comb · seated')}
     press=0
   }})
 batch(frame,true)
 // Moving magnetic yoke. The open bore deliberately leaves a clear sightline
 // onto the fluid and gives a visible air gap when the field loses its hold.
 const grip=group(p),poles=[]
 const threads=[],tracer=new T.LineBasicMaterial({color:0x81fffc,transparent:true,opacity:.58,depthWrite:false})
 for(let j=0;j<3;j++){
   const sector=group(grip)
   sector.rotation.z=tau*j/3+.26
   const pad=group(sector),pts=[]
   for(let i=0;i<8;i++){
     const a=(i-3.5)*.238
     pts.push([.346*cos(a),.346*sin(a),.029*cos(3*a)])
   }
   thread(pad,blackGlass,pts,.077)
   thread(pad,porcelain,pts.map(([x,y,z])=>[x,y,z+.058]),.062)
   thread(pad,fieldLight,pts.map(([x,y,z])=>[x*.918,y*.918,z+.11]),.019)
   bulb(pad,slate,.37,0,.102,.058,.163,.056)
   bulb(pad,luminous,.374,0,.155,.016,.104,.016)
   poles.push(pad)
   for(const sign of [-1,1]){
     const geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(17*3),3)
     geo.setAttribute('position',points)
     const filament=new T.Line(geo,tracer)
     filament.frustumCulled=false
     filament.raycast=()=>{}
     p.add(filament)
     threads.push({filament,points,a:sector.rotation.z,sign})
   }
 }
 // Invisible touch bridge over the bore supports one-thumb grabs at any zoom.
 cyl(grip,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,transparent:true,opacity:0}),0,0,0,.394,.079,'z')
 const liquid=group(p)
 ball(liquid,lava,0,0,0,.137)
 bulb(liquid,glaze,0,0,0,.154,.154,.154)
 bulb(liquid,edge,-.052,.073,.099,.043,.016,.018).rotation.z=.51
 const light=group(liquid);glow(light,0,0,.093,.72,0xffab24)
 const tail=Array.from({length:12},(_,i)=>ball(p,i%4?lava:edge,source[0],source[1],plane,.062*(1-i/13)))
 const fragments=Array.from({length:23},(_,i)=>ball(p,i%3?lava:edge,0,0,0,.027+.023*sin(i)**2))
 const start=S.cellFit?drain:source
 let [x,y]=start,mx=x,my=y,vx=0,vy=0,held=false,ox=x,oy=y,broken=0,dwell=0,age=0,heat=0
 const anchor=()=>[p.position.x-mx,Y+my,Z-.78]
 const place=()=>grip.position.set(mx,my,.78)
 place()
 bind(grip,{id:'magnet',station:id,name:'Flux carrier',kind:'plane',axis:[0,0,-1],hit:anchor,origin:anchor,
   enabled:()=>!S.cellFit&&!broken&&S.era==='future'&&inSolar(),
   get:()=>mx,start(){held=true;ox=mx;oy=my;sfx('click',0,.41)},
   move(v){
     if(!held||broken||S.cellFit)return
     mx=cl(ox-v.x,-1.924,1.924);my=cl(oy+v.y,-1.083,1.083);place()
   },end(){held=false}
 })
 function spill(){
   S.cellSpills++;broken=1;held=false
   heat=dwell=vx=vy=0
   sfx('strike',0,.96)
 }
 function simulate(dt){
   if(S.cellFit)return
   if(broken){
     broken=Math.max(0,broken-dt/1.136)
     const t=1-broken,k=cl((t-.248)/.752,0,1),ease=k*k*(3-2*k)
     mx+=(source[0]-mx)*(1-Math.exp(-13*dt))
     my+=(source[1]-my)*(1-Math.exp(-13*dt))
     for(let [i,o] of fragments.entries()){
       const a=i*2.4,r=(.4+.21*sin(i*5))*sin(pi*Math.sqrt(t))
       o.position.set(x+(source[0]-x)*ease+r*cos(a),y+(source[1]-y)*ease+r*sin(a)-.51*sin(pi*t),plane+.17*cos(i)*sin(pi*t))
     }
     if(!broken){
       mx=x=source[0];my=y=source[1]
       for(let o of tail)o.position.set(x,y,plane)
     }
     place();return
   }
   const steps=Math.max(1,Math.ceil(dt*150)),h=dt/steps
   for(let j=0;j<steps;j++){
     const dx=mx-x,dy=my-y,d=Math.hypot(dx,dy)
     // The edge of the capture field is soft. A rapid swipe leaves the
     // liquid behind, and backing up lets the player recover the same bead.
     const coupling=cl((.835-d)/.388,0,1)
     const drag=3.53+4.64*coupling,pull=52*coupling
     vx+=(dx*pull-vx*drag)*h
     vy+=(dy*pull-vy*drag)*h
     x+=vx*h;y+=vy*h
     heat=!S.shadeFit&&Math.hypot(x-source[0],y-source[1])>.27?heat+h*1.64:Math.max(0,heat-h)
     if(heat>=1||Math.abs(x)>2.04||Math.abs(y)>1.21){spill();return}
     for(let s of [-1,1]){
       if(Math.hypot(x-.598*s,Math.min(0,s*y+.195))<.335){
         spill();return
       }
     }
     const atWick=Math.hypot(x-drain[0],y-drain[1])<.192
     const slow=Math.hypot(vx,vy)<.42
     dwell=atWick&&slow&&S.shadeFit&&S.wick===2?dwell+h:0
     if(dwell>.42){
       S.cellFit=true;held=false
       x=mx=drain[0];y=my=drain[1];vx=vy=0;place()
       save();sfx('chime',0,.96);return
     }
   }
 }
 station(id,{views:[{name:'Thermal cell',at:[X,Y,Z],az:pi,el:0,d:4.3,span:4.7,width:5.57}],
   rewind(){
     cooling=0
     mx=ox=x=source[0];my=oy=y=source[1];vx=vy=heat=dwell=broken=0;held=false
     for(const o of tail)o.position.set(x,y,plane)
     place()
   },
   note:'The cell is still hot. A single bead of coolant survived.',
   tick(dt){
     p.visible=inSolar()
     p.position.x=inFlood()?5.35:X
     if(!p.visible)return
     comb.visible=S.wick===2||S.wick===1&&focus===id
     comb.position.y=S.wick===2?0:.46-press
     age+=dt
     if(S.cellFit){x=mx=drain[0];y=my=drain[1];place()}
     else if(!previewing)simulate(dt)
     const cool=S.cellFit
     cooling=cool?Math.min(1,cooling+dt*.41):0
     const uptake=coolPhase(0,.21),retreat=coolPhase(.23,.57)
     for(const {heel,sign,delay} of fins)heel.rotation.x=-sign*.871*coolPhase(delay,.27)
     for(const {vane,s} of retractors){
       vane.position.y=s*(-.195+.93*retreat)
       vane.position.z=.402-.731*retreat
     }
     const gap=Math.hypot(mx-x,my-y)
     // The field bows across the air gap as the carrier accelerates. A fast
     // sweep visibly breaks all six threads, until the poles return in range.
     tracer.opacity=cl((.835-gap)/.179,0,1)*(held?.88:.39)
     for(const {filament,points,a,sign} of threads){
       filament.visible=!broken&&!cool&&gap<.835
       if(!filament.visible)continue
       for(let j=0;j<=16;j++){
         const t=j/16,lift=sin(pi*t)
         const theta=a+sign*(.29+.42*lift)+.033*lift*sin(7*age+3*t)
         const r=.333-.235*t+.024*lift
         points.setXYZ(j,mx+(x-mx)*t+r*cos(theta),my+(y-my)*t+r*sin(theta),.78-.35*t+.063*lift)
       }
       points.needsUpdate=true
     }
     fieldLight.color.setHex(gap>.737?0xff6035:held?0xffffff:0x5affef)
     vein.color.setHex(cool?0x5bfff4:0xffac33)
     wickLight.color.setHex(S.wick===2?0x61ffe7:0xff592a)
     hotFace.color.setHex(cool?0x5afdfa:0xff4c22)
     for(const g of hotTips)g.visible=!cool
     edge.color.setHex(cool?0xd3fffc:0xffebbf)
     for(const o of fragments)o.visible=!!broken
     liquid.visible=!broken
     const v=Math.hypot(vx,vy),f=1+.19*Math.min(2,v)+.034*sin(6*age)
     liquid.position.set(x,y,plane+.017*sin(age*4)-.224*uptake)
     liquid.rotation.z=Math.atan2(vy,vx)
     liquid.scale.set(f,1/Math.sqrt(f),1/Math.sqrt(f)).multiplyScalar(1-.72*uptake)
     lava.color.setHex(cool?0x46eadb:0xff8c17)
     lava.emissive.setHex(cool?0x07776b:0xd53c0c)
     light.visible=!cool;light.scale.setScalar(1+.56*heat+.115*sin(age*5))
     let prev=liquid
     for(const o of tail){
       o.visible=!broken&&!cool
       o.position.lerp(prev.position,1-Math.exp(-dt*38));prev=o
     }
     for(const o of poles)o.position.x+=((held?.024:cool?.26*uptake:0)-o.position.x)*(1-Math.exp(-dt*14))
     for(const o of wickLeaves)o.rotation.y+=((cool?-.25*uptake:-.063-.071*sin(age*3)+dwell*.42)-o.rotation.y)*(1-Math.exp(-dt*9))
     for(let [j,run] of feedLines.entries()){
       for(let [i,o] of run.beads.entries()){
         o.visible=cool||j===0||S.shadeFit
         const t=(i/7+age*(cool?.349:.142))%1
         run.curve.getPointAt(j?t:1-t,o.position)
       }
     }
   }
 })
}
