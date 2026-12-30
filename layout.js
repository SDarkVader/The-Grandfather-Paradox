"use strict";
// Each wing has a clear working apron. Reverse the south fixtures in space,
// including world-space constraints, without changing their internal mechanics.
const partitions=[]
{
 function faceSouth(i,x,z,filter=()=>true,move=stations[i]){
   const g=stations[i],prev=g.position.clone()
   const transform=(a,position=true)=>{
     let q=typeof a==='function'?a():a
     return [(position?prev.x+x:0)-q[0],q[1],(position?prev.z+z:0)-q[2],...q.slice(3)]
   }
   for(const c of controls.filter(t=>t.station===i&&filter(t))){
     for(const k of ['origin','hit'])if(c[k]){let h=c[k];c[k]=()=>transform(h)}
     c.axis=transform(c.axis||[0,0,1],false)
     if(c.move){let f=c.move;c.move=v=>f(V(-v.x,v.y,-v.z))}
   }
   if(move===g){move.position.set(x,prev.y,z);move.rotation.y=pi}
 }
 faceSouth(5,-5.99,7.17)
 faceSouth(window.opticsIndex,5.35,6.74)
 faceSouth(1,5.91,7.15)
 faceSouth(6,-5.68,6.74,t=>['fieldR','fieldL','throat','receiver'].includes(t.id),null)
 const eraRoom=group(scene),divider=group(eraRoom)
 window.buildPodHall(group(eraRoom))
 const coal=mat(0x101f29),milk=mat(0xc0c8bc),linen=mat(0x747975)
 function wall(x,z,angle,w,h,code,title,color,desk=false){
   const side=group(eraRoom,x,0,z);side.rotation.y=angle
   const accent=mat(color)
   // A continuous backing blocks unrelated mechanical silhouettes.
   box(side,coal,0,h*.5,0,w,h,.13)
   box(side,accent,0,h*.5,.073,w-.15,h-.18,.035)
   for(let s of [-1,1]){
     box(side,iron,s*(w*.5-.07),h*.5,.123,.136,h,.19)
     box(side,milk,s*(w*.5-.173),h*.5,.112,.018,h-.36,.031)
   }
   const legend=tex((c,n)=>{
     c.fillStyle='#142731';c.fillRect(0,0,n,n)
     c.scale(1,6);c.fillStyle='#c6e2df';c.fillRect(13,7,59,68)
     c.fillStyle='#172526';c.font='bold 35px sans-serif';c.fillText(code,22,55,45)
     c.fillStyle='#e4ece2';c.font='bold 38px sans-serif';c.fillText(title,98,55,387)
   },512)
   if(code!=='04')mesh(side,new T.PlaneGeometry(2.6,.427),new T.MeshBasicMaterial({map:legend}),0,h-.38,.159)
   box(side,black,0,h+.027,.157,w+.074,.097,.356)
   for(let j=-2;j<=2;j++)box(side,steel,j*w/6,h*.39,.099,.022,h*.66,.048)
   batch(side)
 }
 wall(-6.15,-7.38,0,6.2,5.37,'01','WATERWORKS',0x11454d)
 wall(6.07,-7.38,0,6.28,5.37,'02','CASTING  BAY',0x583123)
 wall(-5.99,8.02,pi,5.77,4.81,'03','BALL  RACE',0x3a443f)
 wall(5.91,8.02,pi,5.73,5.74,'04','TRANSIT',0x213153)
 // Small side cheeks separate the four corners without dividing the walkways.
 for(const [x,z,w] of [[-3.12,-5.84,3.08],[3.12,-5.84,3.08],[-3.09,7.15,1.68],[3.03,7.15,1.68]]){
   const cheek=group(eraRoom,x,2.045,z)
   box(cheek,coal,0,0,0,.115,4.09,w)
   box(cheek,steel,0,0,-Math.sign(z)*w*.5,.158,4.16,.084)
   box(cheek,milk,0,.34,-Math.sign(z)*(w*.5+.045),.139,1.08,.012)
   cheek.userData.baffle=true
   cheek.userData.intersects=(a,b)=>Math.abs(a-x)<.26&&Math.abs(b-z)<w/2+.16
   partitions.push(cheek)
 }
 for(let i of [-1,1]){
   for(let k=0;k<2;k++)box(divider,milk,i*(3.05+.096*k),-.014,0,.019,.02,11.04)
   for(let j of [-1,1]){
     box(divider,black,i*5.98,-.028,3.32*j,5.44,.01,.266)
     for(let n=0;n<68;n++)box(divider,iron,i*(3.30+n*.08),-.014,3.32*j,.042,.018,.255)
     for(let k=0;k<6;k++)box(divider,brass,i*(3.4+.134*k),-.005,3.32*j,.052,.008,.204).rotation.y=.53
   }
 }
 batch(divider)
 // The metal craft that crossed in 1890 is held inside the field in 2140.
 // Its return throat is a sculpted double skin. It opens only after repair.
 const returnGate=group(scene,0,0,1),routes=group(scene)
 const graphite=mat(0x091420),pearl=mat(0xe9f7ff),cerulean=flat(0x96ecff)
 const dark=mat(0x23384c),memory=group(returnGate,0,1.55,0)
 const panels=[]
 function ribbon(g,side,a,b,r,t,m){
   const v=[],faces=[]
   for(let k=0;k<=60;k++){
     let u=k/60,q=a+u*(b-a),bulge=sin(pi*u)**.58
     for(let j of [-1,1]){
       let x=(r+j*t*(.08+.92*bulge))*sin(q)
       v.push(side*x,1.91+(1.89+j*t*bulge)*cos(q),.61*sin(2.45*q)+j*.086*bulge)
     }
     let l=2*k;if(k)faces.push(l-2,l-1,l,l-1,l+1,l)
   }
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(faces);geom.computeVertexNormals()
   m.side=T.DoubleSide;mesh(g,geom,m)
 }
 for(let side of [-1,1]){
   const panel=group(returnGate);panels.push(panel)
   ribbon(panel,side,.055,pi,1.27,.194,pearl)
   ribbon(panel,side,.28,pi-.07,1.45,.053,dark)
   ribbon(panel,side,.033,pi-.13,1.051,.021,cerulean)
   ribbon(panel,side,.71,pi-.41,1.62,.064,graphite)
 }
 for(let r of [.91,1.02,1.48])ring(returnGate,r===1.02?cerulean:pearl,0,.029,0,r,.015,'y')
 const heart=mesh(memory,new T.IcosahedronGeometry(.31,1),dark)
 const lattice=mesh(memory,new T.IcosahedronGeometry(.324,1),new T.MeshBasicMaterial({color:0xc7f3ff,wireframe:true}))
 for(let j=0;j<3;j++)ring(memory,j===1?pearl:cerulean,0,0,0,.423+j*.078,j===1?.026:.009).rotation.set(.72*j,.51*j,.52)
 glow(memory,0,.05,.25,1.66,0x5ae9ff)
 // The empty gate stays in the hall. Only a recorded crossing supplies an orb.
 const gateId=stations.length
 window.returnIndex=gateId
 stations.push(returnGate);names.push('Return field');returnGate.userData.id=gateId
 station(gateId,{views:[],tick(){}})
 const volume=ball(memory,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,0,0,.78)
 bind(memory,{station:gateId,id:'returnOrb',kind:'tap',name:'Return field',
   enabled:()=>restored()&&memory.visible&&!jump,
   hit:()=>[0,memory.position.y,1],
   tap(){if(restored()&&inspection?.station===gateId&&!jump)eraShift('home')}})
 const trail=flat(0x64ecff),strand=group(routes)
 // A moving light travels from the aperture to the damaged circuit.
 const railMat=mat(0x2e4652),conduit=group(strand)
 for(let i of [-1,1])box(conduit,railMat,i*.042,0,.5,.018,.012,1)
 box(conduit,trail,0,.002,.5,.039,.012,1)
 const pulse=Array.from({length:7},(_,i)=>ball(strand,cerulean,0,0,0,.038-.003*i))
 const spark=ball(routes,trail,0,0,0,.084)
 glow(spark,0,0,0,.68,0x83ffdc)
 // Glazed channels run from the race at the south wall to both machines.
 const feedLight=flat(0x169aff),pumpLight=flat(0x49eaff)
 const cabling=group(eraRoom)
 const channel=(m,pts)=>{
   for(let i=1;i<pts.length;i++){
     const [x,z]=pts[i-1],[u,v]=pts[i],len=Math.hypot(x-u,z-v)
     const g=group(cabling,(x+u)/2,.009,(z+v)/2)
     g.rotation.y=Math.atan2(u-x,v-z)
     box(g,railMat,0,0,0,.152,.024,len+.13)
     box(g,m,0,.015,0,.078,.014,len+.078)
   }
 }
 cyl(cabling,brass,-7.901,.064,6.378,.079,.118)
 const trunk=[[-7.901,6.378],[-8.1,3.96],[-8.42,3.64],[-8.42,-2.46],[-7.95,-2.93],[-6.58,-2.93]]
 const feed=[...trunk,[-4.29,-2.93],[-4.29,-3.55]]
 channel(feedLight,feed)
 channel(feedLight,[[-6.58,-2.93],[-6.58,-4.33]])
 channel(pumpLight,[[-4.29,-2.93],[-3.12,-2.93],[-3.12,-2.48],[-3.6,-2],[-3.6,.6]])
 channel(pumpLight,[[-8.42,-2.46],[-8.7,-2.18],[-8.7,1.62]])
 batch(cabling,true)
 const racePulse=flat(0xb3faff)
 const feeds=[feed,[...trunk,[-6.58,-4.33]]].map(points=>{
   const path=new T.CurvePath()
   const vertices=points.map(([x,z])=>V(x,.054,z))
   vertices.slice(1).forEach((v,i)=>path.add(new T.LineCurve3(vertices[i],v)))
   const head=ball(eraRoom,racePulse,0,0,0,.058)
   glow(head,0,0,0,.79,0x239bff)
   return {path,head,length:path.getLength()}
 })
 let open=0
 window.tickHall=dt=>{
   const ancient=S.era==='now'
   eraRoom.visible=ancient
   const distance=releaseView?.name==='race'?(clock-releaseView.start-1.35)*5.15:-1
   for(const [i,{head,path,length}] of feeds.entries()){
     head.visible=distance>=0&&distance<=length&&(!i||distance>=length-1.4)
     if(head.visible)head.position.copy(path.getPoint(distance/length))
   }
   feedLight.color.setHex(S.weight?0x168cff:0x132a35)
   pumpLight.color.setHex(!S.cast?(S.keelEarned?0x54ecff:0x132a35):driven()?0x54ecff:0xff7626)
   pumpLight.color.multiplyScalar(S.cast&&!driven()?.61+.35*sin(clock*4):1)
   for(let o of partitions)o.visible=ancient
   returnGate.visible=S.era==='future'
   routes.visible=returnGate.visible
   if(!returnGate.visible){open=0;return}
   const linked=restored(),t=releaseView?.name==='signal'?clock-releaseView.start:10
   const charge=linked?cl((t-6.12)/.7,0,1):0
   open+=(charge-open)*(1-Math.exp(-7*dt))
   // The aperture indexes on its floor bearing after the charge arrives.
   // Keep the opening clear even when approached along the archive wall.
   const bearing=returnGate.rotation.y
   const delta=Math.atan2(eye.x,eye.z-1)-bearing
   if(!linked)returnGate.rotation.y=0
   else if(t>6.95)returnGate.rotation.y+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*6))
   const surface=surfaceLevel()
   if(routes.visible){
     const [label,x,z]=linked?['Fracture archive',-5.35,-4.1]:destination()
     const archive=label==='Fracture archive'
     const endX=archive?x+1.32:x,endZ=archive?z-.18:z
     const len=Math.hypot(endX,endZ-1),start=1.02,end=archive?len:len-1.02
     strand.position.set(0,surface+.04,1)
     strand.rotation.y=Math.atan2(endX,endZ-1)
     conduit.position.z=start;conduit.scale.z=end-start
     pulse.forEach((o,j)=>{
       const phase=(clock*.56-j*.014+1)%1
       o.visible=!linked||t>6.85
       o.position.set(0,.014,start+(end-start)*(linked?1-phase:phase))
     })
     spark.visible=linked&&t>=4.02&&t<6.86
     if(spark.visible){
       const u=cl((t-4.14)/2.36,0,1),lift=cl((t-6.04)/.76,0,1)
       spark.position.set(endX*(1-u),surface+.109+1.49*lift*lift,1+(endZ-1)*(1-u))
     }
   }
   trail.color.setHex(restored()?0x94edb5:inSolar()?0xffbb61:0x43f9ff)
   cerulean.color.setHex(restored()?0xb0ffae:inSolar()?0xff964a:0x73eaff)
   panels.forEach((p,i)=>p.position.x=(i?1:-1)*open*.8)
   memory.position.y=1.6+surface*.35+.081*sin(clock*1.53)
   memory.rotation.set(clock*.15,clock*.425,clock*.245)
   memory.visible=!!linked&&charge>0
   memory.scale.setScalar(charge*(jump?.to==='home'?1-cl(jump.t/.57,0,1):1))
 }
}
