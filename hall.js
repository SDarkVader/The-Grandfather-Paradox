const T=THREE,$=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi,{sin,cos}=Math,cl=(x,a,b)=>Math.max(a,Math.min(b,x))
let seed=13;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const scene=new T.Scene,cam=new T.PerspectiveCamera(65,1,.045,65),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),canvas=renderer.domElement
document.body.prepend(canvas);scene.background=new T.Color(0x23383f);scene.fog=new T.FogExp2(0x475052,.024)
// Use real backing pixels for fine engraving. Step down under sustained load.
// Keep a fixed camera and world scale when the drawing buffer changes.
const denseDisplay=devicePixelRatio>=2&&renderer.capabilities?.isWebGL2
const renderLevels=[[1.2,1080000],[1.65,1680000],[2,2350000],[2.55,3100000],[3.5,4350000]]
// Large touch surfaces can quadruple fill cost at native density.
const tabletSurface=window.navigator?.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)>=600
// Tablet fill and shadow budgets already favor responsive rendering. Keep
// shared primitive tessellation on the same budget without changing dimensions.
const denseGeometry=denseDisplay&&!tabletSurface
const topLevel=tabletSurface?2:denseDisplay?4:2
let renderLevel=topLevel
function renderScale(){
 const [limit,budget]=renderLevels[renderLevel]
 return Math.min(devicePixelRatio,limit,Math.sqrt((tabletSurface?[760000,1190000,1770000][renderLevel]:budget)/(innerWidth*innerHeight)))
}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=64
 cam.updateProjectionMatrix()
 renderer.setPixelRatio(renderScale());renderer.setSize(innerWidth,innerHeight)
}
let resizeQueued=false;onresize=()=>{if(resizeQueued)return;resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;resize()})};resize()
function tex(draw,n=512){let c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=denseDisplay&&!tabletSurface?8:4;return t}
// Painted ribbed deck plates. Rivets follow the plate joints.
function masonry(deck){
 const t=tex((c,n)=>{
   const w=deck?n/3:n/2,h=deck?n/7:n/3
   c.fillStyle='#203039';c.fillRect(0,0,n,n)
   for(let i=0;i<n/w;i++)for(let j=0;j<n/h;j++){
     const x=w*i,y=j*h,g=158+Math.floor(15*rnd())
     c.fillStyle='rgb('+g+','+(g+5)+','+(g+6)+')';c.fillRect(x,y,w-2,h-2)
     c.fillStyle='#ffffff55';c.fillRect(x,y,w-2,1.5)
     for(let a of [7,w-9])for(let b of [7,h-9]){
       c.fillStyle='#35404a';c.beginPath();c.arc(x+a,y+b,1.6,0,tau);c.fill()
     }
   }
   for(let j=0;j<29500;j++){
     c.fillStyle=rnd()<.48?'#001d2c12':'#fcf4dd16'
     c.fillRect(n*rnd(),n*rnd(),rnd()*(deck?28:3),rnd()*(deck?2:9))
   }
 },768)
 t.repeat.set(deck?4:2,deck?2:1)
 return new T.MeshPhongMaterial({map:t,bumpMap:t,bumpScale:.009,shininess:deck?58:23,specular:0x535960})
}
const brick=masonry(false),floor=masonry(true),mat=(color,shininess=45)=>new T.MeshPhongMaterial({color,shininess,specular:0x665849}),flat=color=>new T.MeshBasicMaterial({color}),iron=mat(0x233538),steel=mat(0x526466),black=mat(0x111819),brass=mat(0xc08742,70),gold=mat(0xf1bc65,82),red=mat(0xb33b1b),oak=mat(0x603b28),green=mat(0x124944),cream=mat(0xded1ae),lit=flat(0xffe2a1),ice=flat(0xbadadd),fire=flat(0xff9428),blue=mat(0x21818b),glass=new T.MeshPhongMaterial({color:0x89ccd5,transparent:true,opacity:.31,side:T.DoubleSide})
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>add(p,new T.Group,...a),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,denseGeometry?48:32),sphere=new T.SphereGeometry(1,24,16)
function mesh(p,g,m,x,y,z,a=1,b=1,c=1){let o=add(p,new T.Mesh(g,m),x,y,z);o.scale.set(a,b,c);return o}
const box=(p,m,x,y,z,a,b,c)=>mesh(p,cube,m,x,y,z,a,b,c),ball=(p,m,x,y,z,r)=>mesh(p,sphere,m,x,y,z,r,r,r)
function cyl(p,m,x,y,z,r,h,axis='y'){let o=mesh(p,cylinder,m,x,y,z,r,h,r);if(axis=='z')o.rotation.x=pi/2;if(axis=='x')o.rotation.z=pi/2;return o}
const ringCache=new Map();function ring(p,m,x,y,z,r,t,axis='z',len=tau){const seg=denseGeometry&&r>.17?112:64,key=r+'/'+t+'/'+seg+'/'+len;let g=ringCache.get(key);if(!g){g=new T.TorusGeometry(r,t,8,seg,len);ringCache.set(key,g)}let o=mesh(p,g,m,x,y,z);if(axis=='y')o.rotation.x=pi/2;if(axis=='x')o.rotation.y=pi/2;return o}
function rod(p,m,a,b,r){let v=V(...b).sub(V(...a)),q=V(...a).addScaledVector(v,.5),o=cyl(p,m,q.x,q.y,q.z,r,v.length());o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function line(p,m,a,r){for(let i=1;i<a.length;i++){rod(p,m,a[i-1],a[i],r);ball(p,m,...a[i],r*1.13)}}
const soft=tex((c,n)=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.24,'#ffffff80');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,n,n)},256)
const glowMats=new Map(),shadowGeo=new T.PlaneGeometry(1,1),shadowMat=new T.MeshBasicMaterial({map:soft,transparent:true,color:0,opacity:.93,depthWrite:false});function glow(p,x,y,z,r,color=0xffb554){let m=glowMats.get(color);if(!m){m=new T.SpriteMaterial({map:soft,color,transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false});glowMats.set(color,m)}let o=add(p,new T.Sprite(m),x,y,z);o.scale.setScalar(r);o.raycast=()=>{}}
function shadow(p,x,z,w,d,y=.012){let o=mesh(p,shadowGeo,shadowMat,x,y,z,w,d,1);o.rotation.x=-pi/2;o.raycast=()=>{}}
function lamp(p,x,y,z){cyl(p,black,x,y+.31,z,.28,.1);cyl(p,lit,x,y,z,.14,.53);cyl(p,brass,x,y-.29,z,.18,.08);glow(p,x,y,z,2)}
function plaque(p,str,x,y,z,w){let map=tex((c,n)=>{c.fillStyle='#0b2224';c.fillRect(0,0,n,n);c.strokeStyle=c.fillStyle='#f1f4dc';c.fillRect(6,86,8,340);c.textAlign='center';c.font='bold 59px sans-serif';c.scale(1,5);c.fillText(str,256,70,458)});mesh(p,new T.PlaneGeometry(w,w*.19),new T.MeshBasicMaterial({map}),x,y,z)}
let hall=group(scene)
// One deck mesh so the transfer well can still swap it out. Cut channels
// into the slab and retain continuous world-space plate texture coordinates.
{
 const vertices=[],uv=[],slab=new T.BufferGeometry()
 function plate(l,r,b,t,y=0){
   const corners=[[l,b],[l,t],[r,t],[r,b]]
   function point(i,h){const [x,z]=corners[i];vertices.push(x,h,z);uv.push(.5+x/21,.5-z/17)}
   for(const i of [0,1,2,0,2,3])point(i,y)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     point(i,y);point(i,-.28);point(j,y);point(j,y);point(i,-.28);point(j,-.28)
   }
 }
 plate(-2.74,2.74,-8.5,8.5)
 for(const s of [-1,1]){
   const strip=(a,b,z1,z2,h)=>plate(s>0?a:-b,s>0?b:-a,z1,z2,h)
   strip(2.74,3.26,-8.5,8.5,-.055)
   strip(7.64,7.76,-8.5,8.5,-.055)
   for(const [a,b] of [[3.26,7.64],[7.76,10.5]]){
     strip(a,b,-8.5,-3.455);strip(a,b,-3.185,3.185);strip(a,b,3.455,8.5)
     for(const z of [-3.32,3.32])strip(a,b,z-.135,z+.135,-.033)
   }
 }
 slab.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 slab.computeVertexNormals()
 mesh(hall,slab,floor,0,0,0)
}
// Floor rails are the longitudinal datum of the whole hall.
for(let s of [-1,1])for(let x of [2.8,3.2,7.7]){
  box(hall,iron,s*x,-.032,0,.11,.046,17)
  box(hall,brass,s*x,-.005,0,.029,.008,17)
}
scene.add(new T.HemisphereLight(0xffefe1,0x788492,0.91))
let sun=add(scene,new T.DirectionalLight(0xffdeb1,2.04),6,10,4)
function light(x,y,z,color,power,dist){return add(scene,new T.PointLight(color,power,dist,1.6),x,y,z)}
const stationFill=light(-6,4,-3,0xb4e8ff,16,10),bedFill=light(0,5,2,0xffe5bb,31,11);let flames=light(6,2,-3.8,0xff6f1f,25,7);const astroFill=light(1,4,-4,0xffedd2,15,8)
const names=['Waterworks','Orrery','Foundry','Gantry','Cradle'],pos=[[-6.2,0,-5.1],[0,0,-6.2],[6.2,0,-5.3],[5,0,1],[0,0,1]],stations=pos.map((v,i)=>{let p=group(scene,...v);p.userData.id=i;shadow(p,0,0,7,5);return p}),[water,orr,forge,hoist,pod]=stations
function wheel(p,x,y,z,r,n,m=brass,teeth=0){
let g=group(p,x,y,z);ring(g,m,0,0,0,r,r*.068);ring(g,gold,0,0,.08*r,r*.91,r*.019);cyl(g,m,0,0,0,r*.21,r*.29,'z');cyl(g,black,0,0,r*.18,r*.12,r*.12,'z')
for(let j=0;j<n;j++){let a=j*tau/n;box(g,m,.54*r*cos(a),.54*r*sin(a),0,r*.86,.075*r,.09*r).rotation.z=a;cyl(g,gold,.82*r*cos(a),.82*r*sin(a),.05*r,.03*r,.04*r,'z')}
for(let j=0;j<teeth;j++){let a=j*tau/teeth;box(g,m,r*1.06*cos(a),r*1.06*sin(a),0,.13*r,3*r/teeth,.145*r).rotation.z=a}return g}
function base(p,w,d){box(p,green,0,.55,0,w,1.1,d);for(let y of [.09,.98,1.1])box(p,y==.98?brass:iron,0,y,0,w+.15,.095,d+.15);for(let x=-w/2+.14;x<w/2;x+=.29)cyl(p,brass,x,.78,d/2,.04,.05,'z')}
let mill=wheel(water,-.38,2.28,0,1.78,12,oak)
for(let i=0;i<24;i++){let a=i*pi/12;box(mill,oak,1.84*cos(a),1.84*sin(a),0,.37,.085,1.04).rotation.z=a+.19}
for(let s of [-1,1]){ring(mill,iron,0,0,.46*s,1.8,.085);ring(mill,brass,0,0,.53*s,1.8,.027);rod(water,green,[-.38,2.28,.8],[-.38+s*1.24,.1,.8],.15)}
cyl(water,brass,-.38,2.28,.28,.18,2.1,'z')
box(water,iron,-.38,.16,0,4.6,.32,2);box(water,blue,-.38,.33,0,4.45,.05,1.88)
let stream=box(water,blue,-2.12,2.5,0,.14,4,.68)
line(water,steel,[[-3.4,5.3,0],[-2.12,5.3,0],[-2.12,4.4,0]],.32)
let valves=[];for(let i=0;i<2;i++){let x=1.49+i*.84;cyl(water,green,x,1.63,.9,.29,3.25);for(let y of [.3,1.2,2.95,3.2])cyl(water,brass,x,y,.9,.33,.12);valves.push(wheel(water,x,1.75,1.3,.38,6,red));line(water,brass,[[x,3,.9],[x,4.6,0],[4,4.6,0]],.09)}
let pulley=wheel(water,-.38,2.28,1.15,.58,6,brass)
// Waterworks owns the complete belt loop and clutch.
let shaft=group(hall,0,5,-3.95);cyl(shaft,steel,0,0,0,.105,17,'x')
for(let x of [-6.58,0,4.9,6.2]){cyl(shaft,brass,x,0,0,.45,.38,'x');for(let j=0;j<8;j++)box(shaft,black,x,.45*cos(j*pi/4),.45*sin(j*pi/4),.4,.046,.046);rod(hall,iron,[x,5,-3.95],[x,6.7,-3.95],.07)}
for(let x of [6.2])line(hall,brass,[[x,5,-3.95],[x,5,-5.9],[x,3,-5.9]],.116)
base(orr,4.4,1.48)
// The clockwork and armillary share the twin pivots defined in orrery.js.

base(forge,3.75,2)
cyl(forge,green,.37,2.42,-.38,1.32,3.2);for(let y of [1.4,2.72,3.62,4.06])cyl(forge,iron,.37,y,-.38,1.39,.16)
cyl(forge,iron,.37,6.51,-.38,.47,5.21);cyl(forge,fire,.37,2.48,.92,.66,.17,'z');ring(forge,black,.37,2.48,1.03,.68,.13);glow(forge,.37,2.48,1.22,2.9)
for(let i=-2;i<=2;i++)box(forge,iron,.37+i*.21,2.48,1.05,.046,1.15,.08)
for(let s of [-1,1]){box(hall,green,0,5.88,1+s*.78,18.7,.3,.22);for(let y of [5.68,6.08])box(hall,brass,0,y,1+s*.78,18.7,.074,.38);for(let i=-9;i<9;i++){box(hall,steel,i+.5,5.89,1+s*.91,1.04,.04,.055).rotation.z=.29*(i%2?1:-1)}}
line(hall,steel,[[5,5,-3.95],[5,5.66,-3.95],[5,5.66,1],[8.7,5.66,1],[8.7,-.19,1]],.113)
// Flanged return into the underfloor manifold, clear of the lifting bay.
cyl(hall,iron,8.7,.018,1,.26,.042)
cyl(hall,brass,8.7,.091,1,.151,.137)
for(let i=0;i<8;i++)cyl(hall,steel,8.7+.209*cos(i*pi/4),.043,1+.209*sin(i*pi/4),.021,.021)
let dust=new T.BufferGeometry;dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1450},()=>[(rnd()-.5)*19,rnd()*7,(rnd()-.5)*15]).flat(),3));let motes=add(scene,new T.Points(dust,new T.PointsMaterial({size:.024,color:0xffdf9f,transparent:true,opacity:.52})))
// Batch rigid details within each mechanical assembly.
function batch(root,deep=false){let groups=new Map(),arr=[];root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert()
function pick(o){if(o.isMesh&&!o.material.transparent&&o.geometry!==undefined&&!o.children.length&&[cube,cylinder,sphere].includes(o.geometry)){let k=o.geometry.uuid+o.material.uuid;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}}
if(deep)root.traverse(o=>{if(o.parent!==shaft)pick(o)});else root.children.forEach(pick)
for(let a of groups.values())if(a.length>1){let o=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((v,i)=>{o.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,v.matrixWorld));v.removeFromParent()});root.add(o)}}
batch(hall,true);for(let g of [mill,...valves,pulley,shaft])batch(g)
// The reinforced floor persists under the later reconstruction.
const lineShaftWorks=hall.children.filter(o=>o.material!==floor)
