'use strict'
function buildPast(archive,transit){
 const m=s.past
 m.print??=0;m.faces??=[.8,-.8];m.caught??=0;m.flight??=null
 // Every root has a continuous earlier and later half. Only the earlier
 // part can be bent. A free barb needs the adjacent barb for a fulcrum
 // and the lower throat clear for its return stroke.
 const p=archive.p
 const fins=[]
 const bent=i=>!!(m.print&(1<<i))
 const foul=i=>{
  if(i===0)return -1
  if(!bent(i-1))return i-1
  for(let j=0;j<i-1;j++)if(bent(j))return j
  return -1
 }
 const stamp=group(p)
 for(let k of [-1,1]){
  const arc=t=>V(.19*k*sin(PI*t),.84*t-.42,.14*cos(t*PI))
  ribbon(stamp,edge,arc,.09,2.8)
 }
 shard(stamp,cold,0,0,0,.068,.31,.08)
 let insertion=s.items[2]===2?1:0
 control(archive,stamp,[1.59,0,0],()=>insertion,v=>{
  insertion=v
  if(v===1){s.items[2]=2;pulse(176,.36,.06,2)}
 },()=>s.items[2]===1)
 const mantle=group(p,1.24,0,-.35)
 mesh(mantle,new T.IcosahedronGeometry(1,2),onyx).scale.set(.95,1.4,.42)
 for(let j=0;j<23;j++){
  const t=j*2*PI/23
  const q=shard(mantle,j%3?armor:steel,1.02*cos(t),1.47*sin(t),0,.153,.46,.19)
  q.rotation.z=t-PI*.61
 }
 const quill=group(p,1.42,0,.23)
 for(let k of [-1,1]){
  ribbon(quill,steel,t=>V(.25*k*sin(t*PI),1.92*t-.96,.22*cos(t*PI*2)),.13,2.6)
  ribbon(quill,ion,t=>V(.17*k*sin(t*PI),1.86*t-.93,.25*cos(t*PI*2)),.024,1.7)
 }
 const relic=group(p,1.36,.02,.44)
 for(let j=0;j<7;j++){
  const t=j*.84
  shard(relic,j===3?cold:edge,.19*cos(t),.25*sin(t),.06*j,.094,.226,.093).rotation.z=t
 }
 for(let i=0;i<4;i++){
  const y=(i-1.5)*.701
  const root=group(p,-1.38,y,.06)
  const finger=group(root,0,0,.43)
  const grip=shard(finger,steel,-.38,0,.29,.266,.124,.13)
  shard(finger,ion,-.46,0,.41,.104,.067,.04)
  for(let k of [-1,1]){
   ribbon(finger,k===1?armor:edge,t=>V(-.47*t,k*.12*sin(PI*t),.26*t),.105,k*1.8)
   const curve=t=>V(1.67*t,k*.21*sin(PI*t)-.17*t*sin(i),-.16+.21*sin(PI*t))
   ribbon(root,k===1?carbon:steel,curve,.14,PI*.81)
  }
  const arm=group(p,.25,y,.42)
  // The later surface is an articulated sheath. Each root changes the
  // curvature of its own extended blade and raises its own hard shadow.
  const leaf=t=>V(t*1.84,.32*sin(PI*t+i*.2)-y*t*.44,.42*sin(t*PI))
  ribbon(arm,armor,leaf,.31,2.18)
  ribbon(arm,cold,t=>leaf(t).add(V(0,.083,.092)),.017,1.91)
  const claw=group(arm,1.84,-y*.44,0)
  for(let k=0;k<4;k++)shard(claw,k===0?steel:carbon,-.12*k,.043*k,.09*k,.34,.089,.17).rotation.z=.21*k
  const hook=shard(root,carbon,.053,.244,.25,.124,.21,.116)
  const plate=shard(root,edge,-.46,0,.03,.45,.24,.153)
  const crease=ribbon(root,ghost,t=>V(1.78*t,-.047-.07*cos(PI*t*3),.055+.06*sin(PI*t)),.043,.9)
  const f={arm,root,grip,plate,hook,finger,crease,bump:0,lift:bent(i)?1:0}
  fins.push(f)
  hand(archive,grip,()=>!s.archive,(h,x)=>{
   if(h.done||abs(x-h.x)<.071*H)return
   h.done=true
   const j=foul(i)
   if(s.items[2]!==2||j>=0||((x<h.x)!==bent(i))){
    fins[j<0?i:j].bump=1
    pulse(73,.22,.064);return
   }
   m.print^=1<<i
   pulse(310-i*44,.3,.058,bent(i)?.57:1.56)
  },.072)
 }
 function extract(o,dy,id,enabled){
  let lift=0
  control(archive,o,[.63,dy,0],()=>lift,v=>{
   lift=v
   if(v===1){
    s.items[id]=1
    if(id===7){s.archive=true;save();transfer(archive,foundry,7)}
    else pulse(185,.7,.08,2)
   }
  },()=>!s.items[id]&&enabled())
  archive.tick.push(()=>{
   o.visible=!s.items[id]
   if(!enabled())lift=0
   o.position.set(1.41+.63*lift,lift*dy,(id===5?.54:.143)+lift*.38)
   o.rotation.y=.3*sin(clock*1.8)+2.4*lift
  })
 }
 extract(relic,-1.2,5,()=>bent(3))
 extract(quill,1.17,7,()=>s.items[5]&&m.print===15)
 updates.push(dt=>{
  stamp.visible=s.items[2]>0;stamp.position.set(-2.92+1.59*insertion,-1.47,.45)
  fins.forEach(({arm,grip,root,finger,hook},i)=>{
   const f=fins[i]
   f.bump=max(0,f.bump-3.2*dt)
   const a=f.lift+=clamp(+bent(i)-f.lift,-dt*2.74,dt*2.74)
   f.crease.scale.x=.37+.63*a
   f.crease.material.opacity=.084+.39*a+.44*sin(PI*a)
   f.plate.rotation.x=.81*a
   f.plate.rotation.z=.24*sin(a*PI)
   finger.rotation.y=a*2.4
   root.position.x=-1.38+.137*sin(PI*f.bump)
   hook.rotation.z=.72-a*1.68
   hook.material=f.bump?amber:carbon
   grip.material=f.bump?amber:foul(i)<0&&s.items[2]===2?edge:steel
   arm.rotation.y=-1.31*a
   arm.rotation.z=(i<2?-1:1)*.76*a
   arm.position.z=.434+.083*sin(1.62*clock+i)+.15*sin(a*PI)
  })
 })
 // Suspended transit. Simulate in the launch direction so a return
 // journey physically strikes the other membrane first.
 const w=transit.p,craft=group(w),wings=[],pads=[]
 const starts=[[-1.18,-.4],[1.03,-.04]]
 mesh(craft,new T.IcosahedronGeometry(.156,2),edge)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  shard(craft,j%2?ion:steel,0,.139*cos(a),.139*sin(a),.298,.046,.046)
 }
 const installation=group(w)
 for(let i=0;i<7;i++)shard(installation,i===3?cold:edge,.19*cos(.84*i),.25*sin(.84*i),.06*i,.094,.226,.093).rotation.z=.84*i
 let installed=s.items[5]===2?1:0
 control(transit,installation,[.98,0,0],()=>installed,v=>{
  installed=v
  if(v===1){s.items[5]=2;pulse(280,.4,.05,1.6)}
 },()=>s.items[5]===1)
 for(let i=0;i<2;i++){
  const k=i?1:-1
  const web=group(w)
  const tip=shard(web,edge,.719,0,0,.119,.102,.217)
  for(let n=-3;n<=3;n++){
   const strip=ribbon(web,n===0?cold:n%2?armor:steel,t=>V(1.44*t-.72,.03*abs(n)*sin(t*PI),.13*n),.052,.75)
   strip.rotation.x=1.23
  }
  for(let j of [-1,1]){
   ribbon(web,carbon,t=>V(.75*j*t,-.74+.744*t**2,.12*sin(PI*t)),.15,1.8)
   shard(web,ion,.71*j,0,.223,.08,.048,.052)
  }
  wings.push({web,tip,flex:0,speed:0})
  hand(transit,tip,()=>s.items[5]===2&&m.caught<2,(h,x,y)=>{
   h.v??=m.faces[i]
   m.faces[i]=clamp(h.v+(h.y-y)/(.18*H),-1,1)
  })
  const sink=group(w,k*2.48,i?.76:.34,0)
  const blades=[]
  const impulses=new T.InstancedMesh(new T.OctahedronGeometry(1),cold,25)
  impulses.frustumCulled=false;w.add(impulses)
  const arc=new T.CatmullRomCurve3([V(sink.position.x,sink.position.y,.02),V(2.85*k,1.26,-.25),V(1.62*k,1.76,-.64),V(.57*k,1.35,-.12),V(0,1.29,.16)])
  mesh(w,new T.TubeGeometry(arc,48,.016,5),ghost)
  const bead=new T.Object3D()
  for(let b=0;b<8;b++){
   const u=group(sink)
   u.rotation.x=b*PI/4
   const wing=ribbon(u,b%2?carbon:steel,t=>V(k*(.65*t-.32),.54-.26*sin(t*PI),.29*t),.117,1.3)
   shard(u,ion,-k*.29,.44,0,.105,.061,.052)
   blades.push(wing)
  }
  pads.push({sink,blades,arc,impulses,bead})
 }
 const motor=group(w,0,1.29,.15)
 for(let i=0;i<12;i++){
  const g=group(motor);g.rotation.z=i*PI/6
  shard(g,i%3?armor:ion,.37,0,0,.29,.055,.126).rotation.z=.48
 }
 const core=mesh(motor,new T.IcosahedronGeometry(.253,1),carbon)
 hand(transit,craft,()=>!m.flight&&m.caught<2,(h,x,y)=>{
  if(h.done||y-h.y<.093*H)return
  h.done=true
  if(s.items[5]!==2||!s.gravity){pulse(67,.23,.07);return}
  m.flight={x:-2.54,y:1.05,u:m.caught?2.8:2.6,v:-.25,t:0,hits:0}
  pulse(162,.49,.06,.48)
 })
 let out=0
 control(transit,motor,[0,-1.4,0],()=>out,v=>{
  out=v
  if(v===1){s.items[8]=1;s.impulse=true;save();transfer(transit,well,8)}
 },()=>m.caught===2&&!s.impulse)
 const drift=[]
 for(let j=0;j<33;j++)drift.push(shard(w,j%3?steel:ghost,0,0,0,.025,.064,.024))
 function advance(b,k){
  b.u+=k*.003;b.v-=.074
  b.x+=b.u/120;b.y+=b.v/120;b.t++
  for(const [i,[u,v]] of starts.entries()){
   const idx=k>0?i:1-i,q=k*m.faces[idx]*.345,C=cos(q),S=sin(q)
   const a=(b.x-u)*C+(b.y-v)*S,d=(b.y-v)*C-(b.x-u)*S
   const velocity=b.v*C-b.u*S
   if(abs(a)<.675&&d>.05&&d<.17&&velocity<0){
    const impulse=-1.865*velocity
    b.u-=impulse*S;b.v+=impulse*C;b.hits|=1<<i
    wings[idx].speed-=impulse*.4
    pulse(175+16*impulse,.23,.055,1.4)
   }
  }
  if(b.x>=2.32||b.y< -1.82||b.x< -3||b.t>420){
   if(b.x>=2.32&&b.hits===3&&abs(b.y-(k>0?.76:.34))<.182){
    m.caught++;shift=1;pulse(180,.7,.076,2.5)
   }else{b.miss=.001;pulse(77,.38,.063);return}
   m.flight=null;save()
  }
 }
 let carry=0,shift=0
 updates.push(dt=>{
  const b=m.flight,k=m.caught===1?-1:1
  if(b&&!b.miss){
   carry+=dt*120
   while(carry>=1&&m.flight&&!b.miss){advance(b,k);carry--}
   if(!m.flight||b.miss)carry=0
  }
  if(b&&b.miss){
   b.miss=clamp(b.miss+dt*.95)
   if(b.miss===1){m.flight=null;save()}
  }
  const a=b?.miss||0
  shift=max(0,shift-1.3*dt)
  craft.visible=m.caught<2
  craft.scale.setScalar(b?1:1-shift)
  craft.position.set(k*(b?(1-a)*b.x-2.54*a:-2.54),b?(1-a)*b.y+1.05*a-.9*sin(PI*a):1.05,.1+.48*sin(PI*a))
  craft.rotation.x=clock*(b?6:1)
  motor.rotation.z+=dt*(m.caught**2+.12)
  motor.visible=!s.impulse;motor.position.y=1.29-1.4*out
  motor.position.z=.15+.59*out
  core.material=m.caught===2?cold:m.caught===1?ion:carbon
  installation.visible=s.items[5]>0
  installation.position.set(-.98+.98*installed,-1.28,.19)
  wings.forEach((f,i)=>{
   const [x,y]=starts[k>0?i:1-i]
   f.speed+=(-31*f.flex-8*f.speed)*dt
   f.flex+=dt*f.speed
   f.web.position.set(k*x,y+f.flex,0)
   if(m.caught===1&&shift>0){
    f.web.position.x+=shift*(starts[i][0]-k*x)
    f.web.position.y+=shift*(starts[i][1]-y)
   }
   f.web.rotation.z=.345*m.faces[i]
   const {sink,blades,arc,impulses,bead}=pads[i]
   impulses.visible=m.caught>1-i
   if(impulses.visible){
    for(let j=0;j<25;j++){
     const t=(clock*.73+j*.006)%1
     bead.position.copy(arc.getPoint(t))
     const a=t*13+.8*j,r=.068*sin(PI*t)
     bead.position.add(V(0,r*cos(a),r*sin(a)))
     bead.scale.setScalar(.016+.054*(1-j/25))
     bead.updateMatrix();impulses.setMatrixAt(j,bead.matrix)
    }
    impulses.instanceMatrix.needsUpdate=true
   }
   sink.rotation.x+=dt*(m.caught>1-i?2:.17)
   blades.forEach(o=>o.rotation.z+=(+(m.caught>1-i)-o.rotation.z)*min(1,3*dt))
  })
  drift.forEach((o,i)=>{
   const v=(clock*.47+i*.183)%1
   o.position.set(2.73*sin(i*4.79)+.23*v*k,s.gravity?1.73-3.34*v*v:1.29*cos(i+clock*.34),-.32)
  })
 })
}
