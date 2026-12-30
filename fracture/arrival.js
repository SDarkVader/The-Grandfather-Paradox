// The paper boat in the first carriage. One folded hull, seen in two
// incompatible places. The light stripe goes through both layers of paper.
window.meridianBoat=function(parent,scale){
 const craft=group(parent,0,0,0)
 craft.name='Folded ticket'
 craft.scale.setScalar(scale)
 const face=(tint,...corners)=>{
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3))
  mesh(craft,geom,new T.MeshBasicMaterial({color:tint,side:T.DoubleSide}),0,0,0)
 }
 for(const k of [-1,1]){
  const base=[0,0,k*.09],chine=[0,.176,k*.13],peak=[0,.427,0]
  for(const d of [-1,1]){
   const stern=[d*.5,.243,0],foot=[d*.31,0,0],fin=[d*.186,.188,k*.034]
   face(d===k?0xf9e8ba:0xb59771,base,foot,stern)
   face(d===k?0xfffae7:0xe3cd9c,base,stern,chine)
   face(d===k?0xf5cf98:0xfffaec,fin,peak,chine)
   face(0x914331,[0,.113,k*.121],[0,.135,k*.125],stern)
  }
 }
 return craft
}
if(connected){
 const plaque=group(scene,0,1.425,13.225)
 plaque.name='Viaduct memorial'
 const scars=host?.scars||{}
 panel(plaque,bronze,0,0,0,2.2,.671,.062,.04)
 panel(plaque,onyx,0,0,.029,2.16,.634,.045,.04)
 const mat=tile(1280,384,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,h)
  grad.addColorStop(0,'#183238');grad.addColorStop(.52,'#0a1923');grad.addColorStop(1,'#172934')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  // The tide line, scorched rim and doubled rail are scars from this
  // timeline. They never turn into a list of past attempts.
  if(scars.wet){
   c.fillStyle='#44675f';c.fillRect(0,298,w,86)
   for(let j=0;j<300;j++){c.fillStyle='#91a498';c.fillRect(j*4.3,294+sin(j*.13)*4,3,1+(j*73%13))}
  }
  if(scars.hot){
   const burn=c.createRadialGradient(w,0,16,w,0,538)
   burn.addColorStop(0,'#110f0e');burn.addColorStop(.57,'#391f1d');burn.addColorStop(.79,'#7e472c');burn.addColorStop(1,'#492a1400')
   c.fillStyle=burn;c.fillRect(0,0,w,h)
  }
  const arches=(ox,oy,col)=>{
   c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.moveTo(ox,oy);c.lineTo(w+ox,oy)
   for(let i=0;i<14;i++){
    const x=i*94+ox
    c.moveTo(x,oy+65);c.lineTo(x,oy+52);c.arc(x+45,oy+52,45,PI,2*PI);c.lineTo(x+90,oy+65)
   }
   c.stroke()
  }
  if(scars.late)arches(20,316,'#4dbfb7')
  arches(0,301,'#997958')
  c.fillStyle='#eab880';c.font='bold 35px monospace';c.fillText('M E R I D I A N   /   V I A D U C T',46,63)
  c.fillStyle='#f6efe1';c.font='bold 104px Georgia';c.fillText('03:17',48,187)
  c.fillStyle='#b9e0e3';c.font='bold 39px monospace';c.fillText('IN MEMORY OF THOSE LOST',51,258)
  c.strokeStyle='#d4a572';c.lineWidth=3;c.strokeRect(12,13,w-24,h-26)
 })
 const sign=mesh(plaque,new T.PlaneGeometry(2.1,.59),new T.MeshBasicMaterial({map:mat}),0,0,.055)
 sign.name='03:17'
 const shelf=group(plaque,.644,-.155,.157)
 box(shelf,bronze,0,-.018,0,.674,.036,.212)
 for(const k of [-1,1])box(shelf,steel,.325*k,.18,0,.012,.365,.206)
 box(shelf,edge,0,.36,0,.671,.014,.206)
 const glassPane=box(shelf,new T.MeshBasicMaterial({transparent:true,opacity:.09,depthWrite:false,color:0x8cdcff}),0,.18,.103,.65,.36,.006)
 glassPane.castShadow=false
 const boat=window.meridianBoat(shelf,.548)
 boat.rotation.y=-.12
}
// The last passing windows of the 03:17 stretch into the cuts in the basalt.
const throat=group(scene)
const streaks=[]
for(let j=0;j<44;j++){
 const cage=group(throat)
 cage.rotation.z=j*PI/22
 const o=box(cage,j%4?ion:white,0,1.41,0,j%4?.014:.061,.024,1)
 streaks.push(o)
}
const wheels=[]
for(let i=0;i<7;i++){
 const o=group(throat)
 for(let k=0;k<3;k++)sweep(o,i<4?bronze:edge,0,0,0,1.44,.062,k*PI*2/3,1.91)
 wheels.push(o)
}
const glass=mesh(throat,new T.CircleGeometry(1.8,56),new T.MeshBasicMaterial({color:0x070c13,transparent:true,fog:false}),0,0,-3.3)
const windows=group(throat,0,0,-3.1)
for(let j=0;j<20;j++){
 const car=group(windows,j*.91,0,0)
 panel(car,carbon,0,0,0,.89,.48,.12,.048)
 for(let i=-2;i<=2;i++)box(car,i===1?amber:white,i*.154,.048,.08,.118,.17,.04)
 box(car,bronze,0,-.13,.08,.87,.018,.037)
}
function arriving(t){
 const u=clamp((t-.27)/(connected?.21:.68)),v=u*u*(3-2*u)
 cam.fov=68+18*sin(v*PI)-7*v
 cam.position.lerpVectors(V(-2.65,1.58,11.75),V(s.x,1.68,s.z),v)
 cam.rotation.set(s.pitch*v,s.yaw*v,0,'YXZ')
 if(connected){
  // Match the passing windows to the inscription, then turn away from
  // the memorial at the same point on the walkway as the player's view.
  const ease=a=>{a=clamp(a);return a*a*(3-2*a)}
  const approach=ease((t-.29)/.22),turn=ease((t-.697)/.303)
  const finish=max(61,2*180/PI*Math.atan(1.045/cam.aspect))
  cam.position.set((1-turn)*(-.26+.45*approach),1.56+.12*turn,15.17-.48*approach-.69*turn)
  const close=max(48,360/PI*Math.atan(1.21/(1.4*cam.aspect)))
  cam.fov=68+(close-68)*approach+(finish-close)*turn
  cam.rotation.set(-.10*(1-turn),.13*approach*(1-turn)+s.yaw*turn,0,'YXZ')
 }
 throat.position.copy(cam.position);throat.quaternion.copy(cam.quaternion)
 windows.position.x=-18.56+t*58
 glass.material.opacity=1-clamp((t-.26)*5)
 if(connected){
  // The last carriage and the glass are behind the stone at normal scale.
  throat.scale.setScalar(.36)
  throat.visible=t<.50
 }else throat.visible=t<.945
 glass.visible=t<.47
 for(let j=0;j<streaks.length;j++){
 const m=streaks[j]
 m.position.z=-1.9+((t*9+j*.167)%2)
 m.position.y=.96+j%5*.115+v*v*4
 m.scale.z=.16+sin(PI*v)*2.6
 }
 wheels.forEach((o,i)=>{
 o.position.z=-3+i*.326+4.5*v
 o.rotation.z=(i%2?1:-1)*v*2+i*.11
 })
}
throat.visible=false
