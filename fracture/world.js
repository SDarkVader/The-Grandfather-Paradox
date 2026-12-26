'use strict'
const T=THREE,V=(...a)=>new T.Vector3(...a),$=id=>document.getElementById(id)
const {sin,cos,abs,max,min,hypot,sqrt,atan2,PI}=Math,clamp=(a,l=0,h=1)=>max(l,min(h,a))
let seed=8369
function rnd(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
const canvas=document.querySelector("canvas"),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,2,.025,180)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.21
scene.fog=new T.FogExp2(0x647184,.024)
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(...a)=>add(a[0],new T.Group(),...a.slice(1)),world=group(scene)
function mesh(p,g,m,...a){
 const o=add(p,new T.Mesh(g,m),...a)
 o.castShadow=o.receiveShadow=!!m.isMeshStandardMaterial
 return o
}
function tile(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const worn=tile(512,512,(c,w,h)=>{
 c.fillStyle='#c6c6c6';c.fillRect(0,0,w,h)
 for(let i=0;i<55000;i++){
 c.fillStyle=i%2?'#191b2470':'#ffffff42'
 c.fillRect(rnd()*w,rnd()*w,1+rnd()**9*32,1+rnd()*2)}
})
const rockmap=tile(512,512,(c,w,h)=>{
 c.fillStyle='#686773';c.fillRect(0,0,w,h)
 for(let k=40;k>=1;k/=2)for(let j=0;j<55000/k;j++){
 c.fillStyle=rnd()<.5?'#0f101957':'#e9e4e543';c.fillRect(rnd()*w,rnd()*w,k*rnd(),k*3*rnd())}
})
const mat=(color,metalness=.72,roughness=.38,map=worn)=>new T.MeshStandardMaterial({color,metalness,roughness,map,roughnessMap:map})
const steel=mat(0x9faabd),edge=mat(0xf2f4ff,.83,.29),carbon=mat(0x384153,.53),armor=mat(0x5b6271),onyx=mat(0x101321,.42),rubber=mat(0x080910,.06,.86),bronze=mat(0xc18146),deck=mat(0x717986,.32,.81),basalt=mat(0x484853,.07,.94,rockmap)
basalt.bumpMap=rockmap;basalt.bumpScale=.036
deck.bumpMap=worn;deck.bumpScale=.008
const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false})
const ion=glow(0x2275ff),cold=glow(0x89dfff),amber=glow(0xff893e),white=glow(0xfff3db),jade=glow(0x49efd7)
const inlay=glow(0x1d4f9e)
const ghost=new T.MeshBasicMaterial({color:0x377eff,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending})
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16)
function box(p,m,x,y,z,w,h,d){const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
function beam(o,a,b){const v=b.clone().sub(a);o.position.lerpVectors(a,b,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
const bar=(p,m,a,b,w,d=w)=>beam(box(p,m,0,0,0,w,1,d),V(...a),V(...b))
function pin(p,m,x,y,z,w,d){const o=mesh(p,cyl,m,x,y,z);o.scale.set(w,d,w);o.rotation.x=PI/2;return o}
const shapes={}
function panel(p,m,x,y,z,w,h,d,b=.07){
 const id=[w,h,d,b].join()
 if(!shapes[id]){
 const path=new T.Shape(),u=w/2-b/3,v=h/2-b/3
 path.moveTo(-u+b,-v);path.lineTo(u,-v);path.lineTo(u,v-b);path.lineTo(u-b,v);path.lineTo(-u,v);path.lineTo(-u,-v+b);path.closePath()
 shapes[id]=new T.ExtrudeGeometry(path,{depth:d-b*.4,bevelSegments:1,bevelSize:b*.26,bevelThickness:b*.2}).translate(0,0,b*.2-d/2)
 }
 return mesh(p,shapes[id],m,x,y,z)
}
function label(p,x,y,z,w,h,str){
 const map=tile(768,128,c=>{c.font='bold 97px monospace';c.fillStyle='#ebeef8';c.textAlign='center';c.fillText(str,384,98,744)})
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);o.castShadow=false;return o
}
const sun=add(scene,new T.DirectionalLight(0xffe7d0,3.64),12,21,-10)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
Object.assign(sun.shadow.camera,{left:-23,right:23,top:21,bottom:-21,near:.5,far:64});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.016
add(scene,new T.HemisphereLight(0xe2edff,0x887969,2.08))
add(scene,new T.DirectionalLight(0xb0d7ff,1.12),-4,6,9)
const skyMap=new T.TextureLoader().load('rift.webp')
skyMap.colorSpace=T.SRGBColorSpace
skyMap.mapping=T.EquirectangularReflectionMapping
const reflection=tile(512,256,c=>{
 const g=c.createLinearGradient(0,0,0,256)
 for(const [v,color] of [[0,'#bfcde6'],[.4,'#667086'],[.53,'#262933'],[1,'#484a59']])g.addColorStop(v,color)
 c.fillStyle=g;c.fillRect(0,0,512,256)
 for(let x of [12,132,256,305,410]){
 c.fillStyle='#171c27';c.fillRect(x,52,44,162)
 c.fillStyle='#eef6ff';c.fillRect(x,56,42,52);c.fillRect(x,108,5,66)
 c.fillStyle='#4e9aff';c.fillRect(x+41,100,2,67)
 }
})
reflection.mapping=T.EquirectangularReflectionMapping
scene.environment=reflection
const taskLight=add(scene,new T.PointLight(0xc4deff,16,8),0,0,0)
const sky=mesh(scene,new T.SphereGeometry(121,80,40),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,fog:false,toneMapped:false}))
sky.rotation.y=PI/2
// Faceted columns are deep foundations. Galleries occupy actual voids between strata.
function rock(x,y,z,w,h,d){
 const geo=new T.CylinderGeometry(.66,1,1,7,4,false),a=geo.attributes.position
 const slope=(rnd()-.5)*.55
 for(let i=0;i<a.count;i++){
  const t=a.getY(i)+.5,k=.85+rnd()*.24
  a.setXYZ(i,a.getX(i)*k+slope*t,a.getY(i)+t*(rnd()-.5)*(y+h<4?.022:.17),a.getZ(i)*k)
 }
 geo.computeVertexNormals()
 const o=mesh(world,geo,basalt,x,y+h/2,z);o.scale.set(w,h,d);return o
}
for(let i=0;i<68;i++){
 const x=i%2?-17-rnd()*6:22+rnd()*10
 rock(x,-19,rnd()*45-28,2+rnd()*4,20+rnd()*17,2+rnd()*4)
}
for(let i=0;i<25;i++)rock(-13+rnd()*8,-20,-15-rnd()*7,2+rnd()*4,24+rnd()*13,3)
for(const x of [-9,16]){
 for(let j=0;j<32;j++)rock(x+(x<0?-2.2:2.2)+rnd()*6-3,-25,rnd()*10-11,1.4+rnd()*2,25+rnd()*3,2)
 for(let i=0;i<5;i++){
 const g=group(world,x+(i-2)*2.1,0,-12)
 panel(g,carbon,0,2,0,2,13,1,.28)
 panel(g,armor,.08,6.3,.55,1.43,5,.21,.19)
 box(g,inlay,-.71,4,.67,.11,7,.05)
 }
}
for(let i=0;i<14;i++){
 const x=rnd()*50-24,h=6+rnd()*21,z=-33-rnd()*12
 rock(x,-23,z,4,22,5)
 panel(world,onyx,x,0,z,2,h*1.5,2,.47)
 for(let k=0;k<3;k++){
 box(world,carbon,x+k*.48,h*.34,z+1,.43,h*(.5+rnd()*.4),.51)
 box(world,ion,x+k*.48,h*.41,z+1.264,.07,h*.29,.02)}
}
function floor(x,y,z,w,d){
 box(world,carbon,x,y-.38,z,w,.6,d)
 const n=Math.ceil(w/2.35),k=Math.ceil(d/2.6)
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){
 const u=x-w/2+(i+.5)*w/n,v=z-d/2+(j+.5)*d/k
 box(world,deck,u,y-.068,v,w/n-.022,.136,d/k-.022)
 for(let a=0;a<3;a++)box(world,carbon,u-w/n*.32+a*.079,y+.003,v+d/k*.37,.043,.006,.26)
 }
}
floor(-4,0,8.5,18,13);floor(-9,3.6,-7,10,10);floor(18,3.6,-7,10,10)
for(let i=0;i<40;i++)rock(-4+rnd()*16,-21,3+rnd()*11,2,20.3,2.6)
for(let j=0;j<21;j++){
 const y=j*3.6/21,z=8.5-j*.5
 box(world,carbon,-11,y-.24,z,4,.47,.52)
 box(world,steel,-11,y-.039,z+.24,4,.074,.039)
 for(let x of [-12.85,-9.15])box(world,ion,x,y,z,.056,.025,.51)
}
function fence(x,y,z,n,a=0){
 const g=group(world,x,y,z);g.rotation.y=a
 for(let i=0;i<=n;i++){
 box(g,carbon,i*1.6,.53,0,.085,1.13,.11)
 box(g,steel,i*1.6,1,0,.107,.12,.116)}
 for(let h of [1.08,.47,.24])box(g,armor,n*.8,h,0,n*1.6,.056,.072)
}
fence(4.9,0,10.1,3,-PI/2);fence(-4.12,3.6,-11.7,2,-PI/2)
fence(-8.9,3.6,-2.17,3)
function line(a,b){
 bar(world,rubber,a,b,.155,.155)
 bar(world,ion,a.map((v,i)=>i===1?v+.065:v),b.map((v,i)=>i===1?v+.065:v),.044)
}
for(let x of [-1,1]){
 line([0,-.06,8],[x*3,-.06,6]);line([x*3,-.06,6],[x*4,-.06,6])
}
line([0,-.06,14],[0,-.06,8]);line([-4,-.06,6],[-9,-.06,8.25])
line([-11,3.54,-2],[-11,3.54,-4]);line([-11,3.54,-4],[-7,3.54,-4])
// The incongruous old shell left on the platform
const pod=group(world,-4.4,0,11)
pod.rotation.y=1.14
for(let i=0;i<3;i++)pin(pod,i===1?bronze:carbon,0,1.65,-.55-i*.59,3.5-i*.19,.62)
for(let a=0;a<2*PI;a+=PI/9){
 const g=group(pod,0,1.65,0);g.rotation.z=a
 box(g,bronze,0,1.71,-.95,.069,.104,1.4)
 pin(g,steel,0,1.56,-.15,.1,.22)
}
for(let j=0;j<3;j++)mesh(pod,new T.TorusGeometry(1.54-j*.14,.079,8,50),[bronze,steel,carbon][j],0,1.65,-.22+j*.045)
pin(pod,rubber,0,1.65,-.16,2.54,.07)
panel(pod,armor,0,1.47,.01,1,1.84,.4,.25)
for(let i=0;i<7;i++)box(pod,carbon,0,1.15+i*.123,.225,.82,.097,.1)
label(pod,0,2.16,.235,.8,.12,'MERIDIAN')
box(pod,bronze,0,.52,.3,1.95,.14,.96)
for(let i=0;i<120;i++){
 const m=mesh(world,new T.DodecahedronGeometry(.04+rnd()**4*.39),basalt,-8+rnd()*12,.015,2+rnd()*.82)
 m.scale.y=.38
}
const dust=new T.BufferGeometry(),dustPos=new Float32Array(1200*3)
for(let i=0;i<dustPos.length;i++)dustPos[i]=rnd()*40-20
dust.setAttribute('position',new T.BufferAttribute(dustPos,3))
const ash=add(scene,new T.Points(dust,new T.PointsMaterial({size:.026,color:0xc8c6c5,transparent:true,opacity:.34})))
function fall(dt){
 for(let i=0;i<dustPos.length;i+=3){
 dustPos[i]+=dt*.54;dustPos[i+1]-=dt*(.29+.12*sin(i))
 if(dustPos[i]>20)dustPos[i]-=40
 if(dustPos[i+1]<-12)dustPos[i+1]+=36
 }
 dust.attributes.position.needsUpdate=true
}
// Batch repeated rigid sections on the same parent, preserving moving joints.
function batch(parent){
 const map=new Map()
 for(const m of parent.children){
 if(!m.isMesh||m.material.transparent||m.userData.keep)continue
 const id=m.geometry.uuid+m.material.uuid
 if(!map.has(id))map.set(id,[])
 map.get(id).push(m)
 }
 for(const ms of map.values())if(ms.length>2){
 const inst=new T.InstancedMesh(ms[0].geometry,ms[0].material,ms.length)
 inst.castShadow=inst.receiveShadow=ms[0].castShadow
 ms.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);parent.remove(o)})
 parent.add(inst)
 }
}
for(let i=0;i<33;i++)rock(8+rnd()*4,-16,2+rnd()*11,2+rnd()*2.5,20+rnd()*10,1+rnd()*2.4)
for(let i=0;i<20;i++)rock(-9+rnd()*6,-16,-rnd()*2,1.35,17+rnd()*2,.8)
for(let i=0;i<12;i++)rock(-13+rnd()*3,-12,-9,1.4,17+rnd()*3,1.75)
for(let i=0;i<12;i++){
 let p=group(world,6.45,0,4.7+i*.5);p.rotation.y=-PI/2
 panel(p,carbon,0,2,-.43,.49,6+rnd(),2,.12)
 box(p,steel,.19,2,.58,.042,4,.064)
 box(p,ion,.19,3.94,.632,.022,1.32,.02)
}
for(let x of [-8.3,17.7]){
 const g=group(world,x,-2,-7)
 panel(g,armor,0,0,0,.65,11,3.9,.23)
 for(const k of [-1,1]){
 box(g,onyx,0,0,1.96,.62,10,.07)
 box(g,ion,k*.21,0,2.02,.046,10,.068)
 }
}
world.traverse(o=>{if(o.isGroup)batch(o)})

