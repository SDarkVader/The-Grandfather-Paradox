'use strict'
// The old viaduct survives here as a civic railway hung from the roof of
// the fault. Its missing district passes through the cut on the other clock.
function buildCity(){
 const shell=group(world),lost=group(shell)
 shell.scale.set(2.39,1.96,1.98)
 sky.scale.setScalar(1.32)
 let state=2361
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 scene.fog=new T.FogExp2(0x31476d,.0091)
 sky.material.color.setRGB(.52,.64,.88)
 const ink=mat(0x141927,.55,.49),ceramic=mat(0x283043,.58,.34)
 const ice=glow(0x458dff),gold=glow(0xffba70)
 // Cylindrical facade, three deep reveals for each occupied storey.
 function quarters(intact){
  const map=tile(1024,512,c=>{
   c.fillStyle='#090f1a';c.fillRect(0,0,1024,512)
   for(let y=0;y<512;y+=32){
    const occupied=intact||rand()>.09
    c.fillStyle='#2f4158';c.fillRect(0,y+2,1024,2)
    c.fillStyle='#111723';c.fillRect(0,y+6,1024,20)
    for(let x=0;x<1024;x+=16){
     const fire=rand()<.51
     if(!occupied||rand()>(intact?.84:.6))continue
     const g=c.createLinearGradient(0,y,0,y+23)
     g.addColorStop(0,fire?'#733820':'#204379')
     g.addColorStop(1,fire?'#ffe5b4':'#99dcff')
     c.fillStyle=g;c.globalAlpha=.74+.26*rand();c.fillRect(x+1,y+9,13,14)
     c.globalAlpha=1;c.fillStyle='#121520'
     c.fillRect(x+7,y+9,1,14);c.fillRect(x+1,y+18,4+rand()*7,6)
    }
   }
  })
  map.minFilter=T.LinearMipmapLinearFilter
  return new T.MeshBasicMaterial({map,toneMapped:false,color:new T.Color(1.62,1.55,1.45)})
 }
 const windows=quarters(false),memory=quarters(true)
 const batches=new Map(),dummy=new T.Object3D()
 const housing=new T.CylinderGeometry(.5,.42,1,12,1,true)
 const tier=new T.CylinderGeometry(.5,.41,1,12)
 const tooth=new T.CylinderGeometry(.5,.065,1,6)
 const stone=new T.CylinderGeometry(.47,.26,1,6)
 const needle=new T.OctahedronGeometry(1)
 const orbit=new T.TorusGeometry(1,.017,5,72)
 function part(m,g,x,y,z,w,h,d,rx=0,ry=0,rz=0,parent=shell){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d)
  dummy.updateMatrix()
  const key=parent.id+'/'+m.id+'/'+g.id
  if(!batches.has(key))batches.set(key,{m,g,parent,data:[]})
  batches.get(key).data.push(dummy.matrix.clone())
 }
 const up=V(0,1,0)
 function strut(m,a,b,w,d,parent=shell){
  const axis=b.clone().sub(a),l=axis.length()
  dummy.quaternion.setFromUnitVectors(up,axis.normalize())
  const e=new T.Euler().setFromQuaternion(dummy.quaternion,'YXZ')
  part(m,cube,...a.clone().lerp(b,.5).toArray(),w,l+.012,d,e.x,e.y,e.z,parent)
 }
 // Polygonal strata taper away from both sides of the horizontal fissure.
 for(let j=0;j<102;j++){
  const a=2*PI*j/102,r=34+rand()*33,x=r*cos(a),z=r*sin(a)
  const depth=17+rand()*21
  part(basalt,stone,x,48-depth*.5,z,9+rand()*13,depth,13,rand()*.32-.16,a,.25*cos(5*a))
  part(basalt,stone,x,-37+rand()*7,z,15,32+rand()*13,16,PI+.16*sin(a),a,.33*sin(a*3))
 }
 part(ink,tier,0,51,0,162,12,162)
 // Fused cut stone and load-bearing blades beside the observation windows.
 for(let i=0;i<8;i++){
  const a=(i+.5)*PI/4,dx=cos(a),dz=sin(a)
  for(let j=-2;j<=2;j++){
   const h=16+rand()*8
   part(basalt,stone,dx*23-dz*j*1.46,29-h/2,dz*23+dx*j*1.46,3.1,h,5,.11*cos(j),-a,.18)
  }
  for(let j=-2;j<=2;j++){
   const x=dx*18-dz*j*.72,z=dz*18+dx*j*.72
   const b=V(x,-13,z),e=V(x+dx*1.9,6+cos(j),z+dz*1.9),u=V(dx*14.8-dz*j*.72,20,dz*14.8+dx*j*.72)
   strut(j%2?ink:ceramic,b,e,.76,.74)
   strut(ink,e,u,.81,.68)
   if(j===0)strut(ice,b.add(V(-dx*.49,0,-dz*.49)),e.add(V(-dx*.49,0,-dz*.49)),.07,.07)
  }
 }
 function residence(x,z,y,d,top=34,parent=shell){
  const h=top-y,isPast=parent===lost
  const add=(m,g,Y,w,H,r=0,off=0)=>part(m,g,x+off*cos(r),Y,z+off*sin(r),w,H,w,0,-r,0,parent)
  add(ink,tooth,y+h*.51,d*.93,h*1.05)
  const n=Math.max(2,Math.round(h/(d*1.76)))
  for(let i=0;i<n;i++){
   const span=h/n,w=d*(.46+.71*i/n),b=y+span*i
   add(isPast?memory:windows,housing,b+span*.5,w,span)
   add(ceramic,tier,b+span*.078,w*.99,span*.15)
   add(ink,tier,b+span*.185,w*.916,span*.075)
   if(i%2===0)add(i?ice:cold,tier,b+span*.161,w*.92,.041)
   if(i===1||i===n-1){
    add(ink,tier,b+span*.38,w*1.44,span*.19)
    add(armor,tier,b+span*.49,w*1.27,span*.031)
    add(i===1?ice:gold,tier,b+span*.31,w*1.36,.068)
   }
  }
  for(let j=0;j<5;j++){
   const a=Math.PI*.4*j+.1,r=V(cos(a),0,sin(a)),v=V(x,y,z)
   const b=v.clone().addScaledVector(r,d*.21),t=v.clone().addScaledVector(r,d*.72)
   t.y=top;b.y+=d*(.2+rand()*.94)
   strut(ink,b,t,d*.078,d*.09,parent)
   if(!(j%2))strut(ice,b.addScaledVector(r,.065*d),t.addScaledVector(r,.065*d),.045,.045,parent)
  }
  add(ink,tooth,y-.21*d,d*.45,.91*d)
  add(ice,needle,y-.73*d,.044,d*.28)
  add(cold,tier,y-.46*d,d*.264,.095)
 }
 residence(-3,-23,1.2,6)
 residence(-7,-28,4,3.15)
 residence(4,-26,4,5)
 residence(14,-28,2,4.8)
 residence(4,25,4,5.3)
 for(let j=0;j<17;j++){
  const a=j*2*PI/17,r=36+rand()*13
  residence(cos(a)*r,sin(a)*r,rand()*14-5,2.5+rand()*4)
  if(j%2)residence(cos(a)*r,sin(a)*r,-33,3+rand()*3,-8-rand()*5)
 }
 // Helical transit viaducts. Each plays a slightly different suspended profile.
 for(const [r,y,tilt] of [[22,11,-2.4],[33,6,4.7],[26,-10,3.7]]){
  const at=(a,dy,dr)=>V((r+dr)*cos(a),y+dy+tilt*sin(a+.81)+1.7*cos(a*3),(r+dr)*sin(a))
  for(let i=0;i<80;i++){
   const a=i*PI/40,b=(i+1)*PI/40
   strut(ink,at(a,0,0),at(b,0,0),.84,.92)
   strut(ice,at(a,-.17,-.63),at(b,-.17,-.63),.048,.049)
   if(i%4===0)strut(ceramic,at(a,.24,0),at(a+.08,7,1.5),.16,.19)
  }
 }
 // Inverted transit concourse. Splayed trusses define a clear oculus.
 for(let j=0;j<24;j++){
  const a=j*PI/12
  const at=(r,y,b=0)=>V(r*cos(a+b),y,r*sin(a+b))
  strut(ink,at(8,16),at(16,9,.16),.54,.81)
  if(j%2===0)strut(ice,at(7.87,15.5),at(15.87,8.5,.16),.05,.05)
  strut(ceramic,at(8,15.6),at(16,8.6,.16),.18,.37)
  strut(ink,at(8,16),at(4,32,.29),.75,1.26)
 }
 for(const [r,y,m] of [[16,9,ceramic],[16,8.69,ice],[8,16,ceramic],[8,15.71,ice],[5,26,ice],[9,-8,ice],[9,-7.75,ink]]){
  part(m,orbit,0,y,0,r,r,m===ice?r*.17:r,PI/2)
 }
 // The returning street has continuous power, occupied windows and a train.
 for(let j=-2;j<=2;j++)residence(j*7,-19+cos(j)*1.8,-6+sin(8*j)*2,4.6,22,lost)
 // The drowned lower districts reach up toward the suspended city.
 for(let i=0;i<96;i++){
  const a=i*2*PI/96,r=44+rand()*11,x=cos(a)*r,z=sin(a)*r
  const h=14+rand()*13,w=.83+rand()*2.9
  part(windows,housing,x,-21+h*.5,z,w,h,w)
  part(ink,tooth,x,-21+h,z,w*.73,h*.26,w*.73,PI)
  part(ice,needle,x,-21+h*1.19,z,.035,.84,.035)
  if(i%3===0){
   part(ink,tooth,x+2,h*.45+3,z+2,w*.53,h,w*.53)
   part(ice,needle,x+2,3-h*.046,z+2,.022,1,.022)
  }
 }
 const train=group(lost)
 part(ceramic,cube,0,2.4,-16,128,.49,.69,0,0,0,lost)
 part(gold,cube,0,2.42,-15.63,128,.053,.03,0,0,0,lost)
 for(let i=0;i<6;i++){
  part(ink,cube,i*3.6,1.8,-16,3.56,.95,.93,0,0,0,train)
  for(let j=0;j<9;j++)part(gold,cube,i*3.6+j*.36-1.44,1.84,-15.52,.31,.41,.038,0,0,0,train)
 }
 const echoes=new Map()
 for(const {m,g,parent,data} of batches.values()){
  if(parent!==shell&&!echoes.has(m)){
   const echo=m.clone()
   echo.transparent=true;echo.depthWrite=false
   if(m===memory||m===gold){
    echo.blending=T.AdditiveBlending
    echo.color.setRGB(2.3,1.45,.91)
   }
   echoes.set(m,echo)
  }
  const strip=new T.InstancedMesh(g,parent===shell?m:echoes.get(m),data.length)
  data.forEach((matrix,i)=>strip.setMatrixAt(i,matrix))
  parent.add(strip)
 }
 // Airborne ash drifts up toward the ceiling's inhabited side.
 const ash=new T.BufferGeometry(),pts=[]
 for(let i=0;i<700;i++)pts.push(rand()*44-22,rand()*34-14,rand()*44-22)
 ash.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const air=new T.Points(ash,new T.PointsMaterial({color:0x9cbcf4,size:.037,transparent:true,opacity:.47,depthWrite:false}))
 shell.add(air)
 updates.push(()=>{
  const t=(clock+22)%36
  lost.visible=t<11
  if(lost.visible){
   lost.position.x=-23+t*4.2;lost.position.y=.52*sin(t*.68)
   train.position.x=39-10*t
   for(const m of echoes.values())m.opacity=.64*clamp(t*.66)*clamp((11-t)*.66)
  }
  air.rotation.y=clock*.006;air.position.y=2.3*sin(clock*.14)
 })
}
