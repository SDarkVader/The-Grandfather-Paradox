'use strict'
// The two machines exchange the growing nucleus and its orbital cast.
// Coordinates in both simulations are local to their respective machines.
function buildMatter(foundry,orchard){
 const m=s.matter
 m.cell??=0;m.mouth??=[0,0,0,0,0];m.fields??=[-.9,-.9];m.pods??=0
 m.flying??=null;m.last??=[];m.fed??={}
 function crystal(p,r,colour){
  const g=group(p)
  mesh(g,new T.IcosahedronGeometry(r,1),colour)
  for(let j=0;j<5;j++){
   const q=shard(g,j%2?steel:onyx,0,0,0,r*.52,r*1.92,r*.48)
   q.rotation.z=j*PI/5;q.rotation.x=.56*sin(j*3)
  }
  return g
 }
 function grow(f,id,start,end,r){
  const g=id<2?group(f.p):crystal(f.p,r,amber)
  // Preserve the mating profile of each component in the rock cavities.
  if(id===0){
   for(let j=0;j<4;j++)ribbon(g,j%2?edge:steel,t=>V(.44*cos(4*t),.26*sin(4*t),.24*t),.089,PI).rotation.z=j*1.57
  }else if(id===1){
   for(const k of [-1,1])ribbon(g,edge,t=>V(k*.27*sin(4*t),t-.5,.28*t),.147,2)
  }
  if(id<2)g.scale.setScalar(.67)
  const d=end.clone().sub(start)
  control(f,g,d.toArray(),()=>m.fed[id]||0,v=>{
   m.fed[id]=v
   if(v===1){s.items[id]=2;pulse(128,.48,.074,2.45)}
  },()=>s.items[id]===1)
  f.tick.push(()=>{
   g.visible=s.items[id]>0&&cut?.item!==id
   const v=m.fed[id]||0
   g.position.copy(start).lerp(end,v)
   g.rotation.z=v*3.14+clock*.28
  })
 }
 function inst(p,n,material){
  const g=new T.InstancedMesh(new T.OctahedronGeometry(1),material,n)
  g.frustumCulled=false;g.castShadow=true;p.add(g)
  return g
 }
 const o=new T.Object3D()
 function set(g,i,x,y,z,w,h,d,rot,a=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,0,rot)
  o.updateMatrix();g.setMatrixAt(i,o.matrix)
 }
 // A split mould forms a throat at each pleat. The same crystalline matter
 // cannot occupy two pleats. A lifted lip therefore extrudes its neighbour.
 {
  const f=foundry,p=f.p
  grow(f,0,V(-2.42,1.27,.51),V(-2.42,.38,.54),.188)
  grow(f,4,V(2.49,-1.26,.44),V(2.49,-.37,.54),.174)
  const fins=[-1,1,-1,-1,1]
  const x=i=>(i-2.5)*.934
  const strips=inst(p,5*2*28*7,armor)
  const wires=inst(p,5*2*28,ion)
  const bed=group(p)
  for(const k of [-1,1]){
   for(let j=0;j<9;j++){
    ribbon(bed,j===5?cold:j%2?onyx:carbon,t=>{
     const a=PI*t
     return V(5.44*(t-.5),k*(.37+1.08*sin(a)**.5+.044*j+.17*sin(t*12+j*.25)),-.84+.5*sin(a*2+j*.1))
    },j===5?.017:.135,3)
   }
  }
  const core=crystal(p,.211,amber),shell=[]
  const needle=shard(core,edge,0,0,.11,.074,.18,.079)
  const hook=shard(core,cold,0,0,.185,.046,.102,.062)
  for(let i=0;i<5;i++){
   const piece=ribbon(core,i%2?cold:steel,t=>V(.27*cos(4*t),.29*sin(4*t),t*.46-.19),.089,PI)
   piece.rotation.z=i*1.257;shell.push(piece)
  }
  const reverse=()=>s.items[3]>0
  const tooth=i=>(reverse()?-1:1)*fins[i]
  const throat=i=>x(i+.5)
  const tips=[],limit=[],opening=m.mouth.slice()
  let stuck=-1,heat=0,body=x(m.cell),target=x(m.cell)
  // The vanes project into the cavity on one side only. A nib of the
  // wrong polarity catches at the lip, never half way through a solid.
  hand(f,core,()=>!s.cast&&(!reverse()||s.archive&&s.gravity&&s.items[4]===2),(h,u,v)=>{
   if(h.used||abs(u-h.x)<.113*H)return
   const dir=Math.sign(u-h.x),i=m.cell-(dir<0?1:0)
   if(i<0||i>4)return
   h.used=true
   if(s.items[0]!==2||m.mouth[i]!==tooth(i)){
    heat=clock+.59;stuck=i;pulse(73,.38,.06,.62);return
   }
   m.cell+=dir;target=x(m.cell)
   m.mouth[i]=0
   pulse(144+21*i,.26,.07,1.6)
   if(m.cell===5&&!reverse()){
    s.items[3]=1;save();transfer(foundry,orchard,3)
   }else if(m.cell===0&&reverse()){
    s.cast=true;s.items[6]=1;save();transfer(foundry,well,6)
   }
  },.081)
  for(let i=0;i<5;i++){
   const rim=group(p,throat(i),0,.14)
   for(let k of [-1,1]){
    const tip=shard(rim,k>0?edge:steel,0,.11*k,.145,.227,.19,.081)
    tip.rotation.z=k*.25
   }
   const spur=shard(rim,amber,0,0,.27,.062,.121,.046)
   tips.push(rim);limit.push(spur)
   hand(f,rim,()=>!s.cast,(h,u,v)=>{
    if(h.used||abs(v-h.y)<.1*H)return
    h.used=true
    const d=Math.sign(h.y-v)
    // The overlap is a continuous sheet, pushing on one end forces
    // adjacent open mouths shut before the new throat can widen.
    for(let j=0;j<5;j++)if(abs(j-i)===1)m.mouth[j]=0
    m.mouth[i]=d
    pulse(164+i*12,.22,.045,d>0?1.5:.55)
   },.091)
  }
  updates.push(dt=>{
   let w=0,a=0
   body+=(target-body)*(1-Math.exp(-dt*14))
   core.visible=!s.cast&&(!reverse()||s.archive&&s.items[4]===2)
   core.position.set(body+.145*(heat>clock?sin((heat-clock)*10):0),.08*sin(clock*2),.41)
   const sign=tooth(clamp(m.cell-(reverse()?1:0),0,4))
   needle.position.y=sign*.22;hook.position.y=sign*.33
   shell.forEach((q,i)=>{q.visible=reverse()&&i>=m.cell;q.rotation.z=clock*.7+i*1.257})
   if(f!==inspect&&f.p.getWorldPosition(V()).distanceTo(cam.position)>19)return
   const load=s.gravity?1:.85
   for(let i=0;i<5;i++){
    const v=opening[i]+=(m.mouth[i]-opening[i])*(1-Math.exp(-dt*10))
    const span=.065+abs(v)*.375
    const y=.237*v
    const err=stuck===i&&heat>clock
    tips[i].position.set(throat(i),y+.58*v,.21+.13*Number(err))
    tips[i].scale.setScalar(1-.52*abs(v))
    limit[i].material=err?amber:ion
    for(const k of [-1,1]){
     for(let j=0;j<28;j++){
      const u=j/27,alpha=sin(PI*u)
      const len=1.56-.134*abs(i-2)+.11*sin(i*6+u*5)
      const lip=k*(span+.024*sin(5*j+clock)) + y
      const z=-.096-.52*u+.31*alpha*cos(i*2+u*3+clock*.34)
      const b=throat(i)+alpha*.135*sin(i+clock*.58)
      const h=(1-u)*lip+k*u*len*load
      const theta=.5*k*sin(i+u*4+clock*.37)
      for(let j2=-3;j2<=3;j2++){
       const d=j2*.125*(.81+.19*sin(PI*u))
       set(strips,w++,b+d,h-.08*abs(j2)*u,z-d*d*1.4,.095,.192-.027*abs(v),.119,theta,u*.32)
      }
      set(wires,a++,b-.124,h,z+.115,.014,.106,.02,theta)
     }
    }
   }
   strips.instanceMatrix.needsUpdate=wires.instanceMatrix.needsUpdate=true
  })
 }
 // Two grafts bend grain paths in an inverted orchard. Seedlings leave
 // the split husks with identical impulse, but opposite background gravity.
 {
  const f=orchard,p=f.p
  grow(f,1,V(-2.51,0,.4),V(-1.45,0,.41),.169)
  grow(f,3,V(2.48,0,.4),V(1.46,0,.41),.173)
  const roots=m.roots??=[-.95,1],wells=[]
  const dust=inst(p,184,cold)
  const trail=inst(p,160,ghost)
  const nodes=[],targets=[],tendrils=[]
  const seeds=crystal(p,.177,amber)
  hand(f,seeds,()=>!m.flying&&!s.gravity,(h,x,y)=>{
   if(h.used||x-h.x<H*.091)return
   h.used=true
   if(s.items[1]!==2||s.items[3]!==2){pulse(69,.38,.076);return}
   m.flying={x:-2.35,y:m.pods?.8:-.8,u:1.8,v:0,time:0}
   m.last=[];pulse(182,.9,.065,2.61)
  })
  for(let j=0;j<2;j++){
   const g=group(p,roots[j],m.fields[j],0)
   const k=j===0?-1:1
   mesh(g,new T.IcosahedronGeometry(.175,2),onyx)
   const branches=[]
   for(let i=0;i<5;i++){
    const leaf=group(g);leaf.rotation.z=i*PI*.4
    const arc=t=>V(.087+.215*sin(PI*t),.61*(t-.5),.2*sin(t*5))
    ribbon(leaf,i%2?armor:steel,arc,.068,3)
    ribbon(leaf,cold,t=>arc(t).add(V(.044,0,.015)),.011,3)
    branches.push(leaf)
   }
   wells.push({g,branches})
   // No control rail. The root attracts and carries the whole field.
   hand(f,g,()=>!s.gravity,(h,x,y)=>{
    h.root??=m.fields[j];h.x0??=roots[j]
    roots[j]=k*clamp(k*(h.x0+(x-h.x)*4.875/H),.46,1.57)
    m.fields[j]=clamp(h.root+(h.y-y)*4.875/H,-1.2,1.2)
   },.11)
   for(const side of [-1,1]){
    const tree=group(p,side*2.35,k*.8,-.12)
    const spines=[]
    for(let i=0;i<6;i++){
     const leaf=group(tree)
     for(const [z,material] of [[0,carbon],[.013,i%3?steel:cold]]){
      ribbon(leaf,material,t=>V(side*(.51-.63*t),.38*sin(2.08*t),.12*sin(PI*t)+z),z?.019:.139,2)
     }
     spines.push(leaf)
    }
    ;(side>0?targets:nodes).push(spines)
    const put=group(tree)
    shard(put,amber,0,0,.125,.138,.169,.14)
    shard(put,steel,0,0,.057,.19,.25,.124)
    tendrils.push({put,j,side})
    for(let l=-2;l<=2;l++)ribbon(tree,l===0?ion:armor,t=>V(side*(.41+.26*sin(4*t+l*.1)),k*(t*1.35),.171*l-.48*t),l?.062:.013,3)
   }
  }
  function accel(x,y,flip){
   let ax=0,ay=flip?1:-1
   for(let j=0;j<2;j++){
    const dx=roots[j]-x,dy=m.fields[j]-y
    const weight=7.5/(dx*dx+dy*dy+.33)**1.5
    ax+=dx*weight;ay+=dy*weight
   }
   return [ax,ay]
  }
  const motes=Array.from({length:184},(_,i)=>[sin(65*i)*2.5,cos(i*24)*1.69,0,0])
  function fly(q){
   // Fixed substeps keep the narrow capture membrane from being skipped.
   const [a,b]=accel(q.x,q.y,m.pods)
   q.u+=a/120;q.v+=b/120
   q.x+=q.u/120;q.y+=q.v/120;q.time+=1/120
   if(m.last.length<160)m.last.push([q.x,q.y])
   if(q.x<2.3&&q.x>=-2.62&&abs(q.y)<1.75&&q.time<2.4)return
   m.flying=null
   if(q.x>=2.3&&abs(q.y-(m.pods?-.8:.8))<.32){
    m.pods++;pulse(209,.57,.077,1.79)
    if(m.pods===2){
     s.gravity=true;s.items[4]=1;save();transfer(orchard,foundry,4)
    }
   }else pulse(137,.42,.064,.34)
   save()
  }
  let pending=0
  updates.push(dt=>{
   if(m.flying){
    pending+=dt
    while(m.flying&&pending>=1/120){fly(m.flying);pending-=1/120}
   }else pending=0
   const q=m.flying
   seeds.visible=!s.gravity
   seeds.position.set(q?q.x:-2.35,q?q.y:m.pods?.8:-.8,.388)
   seeds.rotation.z+=dt*(q?q.u*2:.6)
   for(const {put,j,side} of tendrils)put.visible=side>0?m.pods>1-j:j>m.pods
   for(let j=0;j<2;j++){
    const {g,branches}=wells[j]
    g.position.set(roots[j],m.fields[j],0)
    g.rotation.z+=dt*(m.pods===1?-.74:.74)
    branches.forEach((o,i)=>o.rotation.x=.47*sin(2*clock+i))
    for(let i=0;i<6;i++){
     const a=i*PI/3
     nodes[j][i].rotation.x=a
     targets[j][i].rotation.x=a
     const opening=m.pods>1-j?.34:1
     targets[j][i].scale.y+=(opening-targets[j][i].scale.y)*clamp(dt*6)
     nodes[j][i].scale.y=j===m.pods?.96:.43
    }
   }
   if(f!==inspect&&f.p.getWorldPosition(V()).distanceTo(cam.position)>19)return
   trail.count=m.last.length
   m.last.forEach(([x,y],j)=>set(trail,j,x,y,.36,.024,.024,.018,0))
   trail.instanceMatrix.needsUpdate=true
   motes.forEach((v,i)=>{
    const [ax,ay]=accel(v[0],v[1],m.pods===1)
    v[2]=v[2]*Math.exp(-dt*1.4)+ax*dt*.24
    v[3]=v[3]*Math.exp(-dt*1.4)+ay*dt*.24
    v[0]+=v[2]*dt;v[1]+=v[3]*dt
    if(abs(v[0])>2.8||abs(v[1])>1.83||clock%2.7<dt&&i%3===Math.floor(clock/2.7)%3){
     v[0]=2.54*sin(i*7+clock);v[1]=1.69*cos(i*37+clock*.67);v[2]=v[3]=0
    }
    set(dust,i,v[0],v[1],-.34+.21*cos(i),.011,.016+.028*hypot(v[2],v[3]),.011,atan2(-v[2],v[3]))
   })
   dust.instanceMatrix.needsUpdate=true
  })
 }
}
