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
 const u=clamp((t-.27)/.68),v=u*u*(3-2*u)
 cam.fov=68+18*sin(v*PI)-7*v
 cam.position.lerpVectors(V(-2.65,1.58,11.75),V(s.x,1.68,s.z),v)
 cam.rotation.set(s.pitch*v,s.yaw*v,0,'YXZ')
 throat.position.copy(cam.position);throat.quaternion.copy(cam.quaternion)
 windows.position.x=-18.56+t*58
 glass.material.opacity=1-clamp((t-.26)*5)
 glass.visible=t<.47
 throat.visible=t<.945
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
