"use strict";
const transitPass={active:false,t:0,stop:null}
{
init({sun:0,luna:0,fork:0,seatEarned:false,locked:false})
const world=(x,y,z)=>[x,y,z-6.2]
// Twin pendulums and the two bearings of the sill. The striking pins
// drive slotted pushrods at equal distances down the two unequal rods.
const nickel=mat(0xbcd3d6,67),porcelain=mat(0x155569),ink=mat(0x092736)
const litPass=flat(0xaeffec),coral=mat(0xf25c36),dead=mat(0x241e1a)
const pivotY=2.61,ax=[-.665,.665],length=[1.127,.805],r=.752
const rack=group(orr,0,0,1.062),carrier=[],pallet=[],push=[],windows=[]
const angle=[0,0],velocity=[0,0], opening=[.34,.40]
// Completed timelines and both construction starts retain the seat. The
// old build left the fork down forever with both receivers illuminated.
init({skyPhase:0,tideX:0,tideY:0,receiverCount:0,recheck:false})
if(S.seatEarned){S.recheck=false;S.locked=false;S.receiverCount=2;S.tideFold=.52}
const light=(i)=>S.locked||angle[i]>opening[i]
const fits=()=>light(0)&&light(1)
// The instrument has four depths. The orbital yoke and bearing columns
// carry two rocking eccentrics, then the strike slides and the bobs.
const fixed=group(rack),drive=[],link=[],pump=[],orbits=[]
const bronze=mat(0xc17a39),azur=mat(0x11666e),rubber=mat(0x07151a)
const turquoise=flat(0x7ce9ed),honey=flat(0xffb756)
const cast=mat(0xffffff,80),litFace=flat(0xffffff)
cast.userData.coating=.19
cast.vertexColors=litFace.vertexColors=true
// Keep each real hinge separate but combine its turned parts into a
// single buffer, including their enamel, brass and nickel face colours.
function consolidate(parent){
 parent.updateWorldMatrix(true,true)
 const inv=parent.matrixWorld.clone().invert()
 const parts=[]
 parent.traverse(o=>{
  if(o.isMesh&&!o.material.map&&!o.material.transparent)parts.push(o)
 })
 for(const m of [cast,litFace]){
  const position=[],normal=[],color=[],uv=[],index=[]
  for(const o of parts){
   if(Boolean(o.material.isMeshBasicMaterial)!==(m===litFace))continue
   const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   const a=g.attributes,start=position.length/3
   for(let j=0;j<a.position.count;j++){
    position.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j))
    normal.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j))
    uv.push(a.uv.getX(j),a.uv.getY(j))
    const c=o.material.color
    color.push(c.r,c.g,c.b)
   }
   for(let j=0;j<(g.index?.count??a.position.count);j++)index.push(start+(g.index?g.index.getX(j):j))
   o.removeFromParent()
  }
  if(!index.length)continue
  const geo=new T.BufferGeometry()
  for(let [key,data,n] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
  geo.setIndex(index);mesh(parent,geo,m,0,0,0)
 }
}
function rim(p,m,x,y,z,r,t,n=40){
 return mesh(p,new T.TorusGeometry(r,t,7,n),m,x,y,z)
}
function arc(p,m,x,y,z,r,w,d,start,span){
 // A radial section with curved faces and solid ends.
 const s=new T.Shape()
 s.absarc(0,0,r+w*.5,start,start+span,false)
 s.absarc(0,0,r-w*.5,start+span,start,true);s.closePath()
 mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:28}),m,x,y,z-d*.5)
}
function pipe(p,m,path,r){
 mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v=>V(...v))),20,r,8),m,0,0,0)
}
function flange(p,x,y,z,r){
 cyl(p,rubber,x,y,z,r,.072,'z')
 cyl(p,bronze,x,y,z+.036,r*.86,.042,'z')
 cyl(p,nickel,x,y,z+.064,r*.61,.049,'z')
 cyl(p,ink,x,y,z+.092,r*.41,.012,'z')
 nut(p,x,y,z+.106,r*.23,nickel)
}
const frameY=4.94,frameZ=.39
for(const s of [-1,1]){
 const x=1.802*s
 cyl(fixed,azur,x,2.057,-.322,.116,1.96)
 for(const y of [1.206,1.322,2.896,3.024]){
  cyl(fixed,bronze,x,y,-.322,.146,.051)
  cyl(fixed,nickel,x,y+.039,-.322,.129,.018)
 }
 box(fixed,ink,x,2.08,-.147,.093,1.887,.172)
 box(fixed,turquoise,x,2.063,-.058,.016,1.354,.008)
 // Outboard trunnions leave the centre open. Their split shafts turn
 // independently, even when the two pendulums exchange momentum.
 const rail=[[x,2.846,-.32],[x,3.195,-.32],[s*1.80,3.628,-.264],[s*1.752,4.174,.082],[s*1.754,frameY-.25,frameZ],[s*1.754,frameY,frameZ]]
 pipe(fixed,porcelain,rail,.091)
 pipe(fixed,bronze,rail.map(([u,y,z])=>[u+s*.052,y,z+.073]),.022)
 cyl(fixed,azur,s*1.761,frameY,frameZ,.162,.213,'x')
 for(const x of [1.655,1.85])cyl(fixed,bronze,s*x,frameY,frameZ,.171,.032,'x')
 cyl(fixed,ink,s*.665,2.612,-.596,.151,1.381,'z')
 cyl(fixed,azur,s*.665,2.009,-.865,.106,1.702)
 for(let y of [1.202,2.052,2.453,2.831])cyl(fixed,bronze,s*.665,y,-.865,.144,.045)
}
for(const y of [1.169,2.99]){
 cyl(fixed,ink,0,y,-.32,.081,3.57,'x')
 cyl(fixed,nickel,0,y-.043,-.241,.026,3.56,'x')
 for(let s of [-1,1])cyl(fixed,bronze,1.64*s,y,-.32,.097,.065,'x')
}
// A deep, quarter-barrel roof joins the back wall to the underside of
// the gallery. Its clear radius exceeds the entire swept armillary.
const vault=group(fixed,0,frameY,frameZ)
const enamelSky=tex((c,n)=>{
 const g=c.createLinearGradient(0,0,0,n)
 for(const [t,v] of [[0,'#0a1c29'],[.39,'#102d40'],[.63,'#112c3b'],[1,'#0c222c']])g.addColorStop(t,v)
 c.fillStyle=g;c.fillRect(0,0,n,n)
 let seed=377
 const u=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<560;i++){
   const x=u()*n,y=u()*n,r=.43+u()**9*1.66
   c.fillStyle=i%4?'#a4bac4':'#dfca95';c.globalAlpha=.16+.57*u()
   c.beginPath();c.arc(x,y,r,0,tau);c.fill()
   if(r>1.94){c.fillRect(x-.5,y-6,1,12);c.fillRect(x-5,y-.5,10,1)}
 }
},768)
const roofline=[[-2.08,-1.792]]
for(let j=0;j<=36;j++){
 const a=j*pi/72
 roofline.push([1.792*sin(a),-1.792*cos(a)])
}
roofline.push([1.792,1.19])
const panel=new T.PlaneGeometry(4.63,1,1,roofline.length-1)
const p=panel.attributes.position
for(let i=0;i<p.count;i++){
 const [y,z]=roofline[i>>1]
 p.setXYZ(i,p.getX(i),y,z)
 panel.attributes.uv.setY(i,Math.min(.999,(2.08+y+1.792+z)/6.854))
}
panel.computeVertexNormals()
mesh(vault,panel,new T.MeshBasicMaterial({map:enamelSky,side:T.DoubleSide}),0,0,0)
for(let s of [-1,1]){
 const trim=roofline.map(([y,z])=>[s*2.29,y,z])
 pipe(vault,azur,trim,.049)
 pipe(vault,bronze,trim.map(([x,y,z])=>[x-s*.055,y,z]),.016)
}
cyl(vault,azur,0,1.792,1.19,.048,4.624,'x')
// The light is captive between the poles of the innermost globe.
const head=group(rack,0,frameY,frameZ),bridles=[]
head.name='Transit · open suspension'
ball(head,lit,0,0,0,.137)
glow(head,0,0,.081,1.126,0xffa536)
// Hand-coloured globes. Sample the pigment in spherical coordinates so
// the cloud strata and marbling meet continuously at the longitude seam.
function globe(i){
 const palette=[
  [[67,17,31],[163,40,22],[241,91,33],[255,166,78],[255,226,180]],
  [[5,27,101],[0,103,180],[9,195,207],[124,243,204],[240,255,248]],
  [[33,34,76],[42,68,143],[83,149,191],[157,221,224],[246,255,255]],
  [[71,41,68],[163,75,40],[229,154,90],[251,215,156],[255,244,223]]
 ][i]
 const map=tex((c,n)=>{
  const image=c.createImageData(n,n)
  for(let v=0;v<n;v++){
   const t=pi*(v+.5)/n,y=cos(t),s=sin(t)
   for(let u=0;u<n;u++){
    const a=tau*u/n,x=s*cos(a),z=s*sin(a)
    const flow=sin(6*x+3*z+sin(9*y))+sin(9*z-6*y+2*sin(3*x))+sin(7*x+5*y-5*z)
    const swirl=sin(12*y+4*x+2*flow)+sin(17*z+9*x+flow)
    const fine=sin(45*x+20*z+4*swirl)+sin(83*y+11*z+7*flow)
    const lat=y+.018*flow+.012*swirl
    let f=.52+.156*flow+.117*swirl+.044*fine
    if(i===1)f+=.43*Math.max(0,sin(14*y+2*flow+swirl))**4
    if(i===3)f=.61+.196*sin(24*lat)+.13*sin(44*lat+2)+.097*sin(98*lat)+.034*fine
    const k=4*cl(f,0,.999),j=Math.floor(k),p=4*(v*n+u)
    for(let h=0;h<3;h++)image.data[p+h]=palette[j][h]*(1-k+j)+palette[j+1][h]*(k-j)
    image.data[p+3]=255
   }
  }
  c.putImageData(image,0,0)
 },256)
 const enamel=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.42,specular:0xddddcc,shininess:32})
 enamel.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge = pow(1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
   float lightSide = max(dot(normal,normalize(vec3(-.54,.68,.54))),0.0);
   outgoingLight = outgoingLight*.42 + diffuseColor.rgb*(.13+.99*lightSide)
    + vec3(.34,.52,.66)*edge + vec3(.95,.89,.81)*pow(max(dot(normal,normalize(vec3(-.33,.42,.86))),0.0),75.0);
   #include <opaque_fragment>
  `)
 }
 return enamel
}
// Each open ring is its own rigid body. Axes intersect at the lamp.
// The outer two run on coaxial shafts. A pair of cross journals carries
// the inner two, so a change of inclination also moves the light source.
const radius=[.427,.779,1.137,1.511],bodies=[],plates=[]
for(let i=3;i>=0;i--){
 const g=orbits[i]=group(i>1?head:orbits[i+1]),r=radius[i]
 const size=[.111,.141,.14,.168][i],a=[-.84,2.39,-2.42,-.67][i]
 g.name=['Ember','Ocean','Ice','Crown'][i]+' carrier'
 const gap=Math.asin((size*.955)/r)
 // Curved fork cut around the planet. End caps clamp its two polar pins.
 const plate=plates[i]=group(g),travel=group(plate);travel.rotation.z=a
 const metal=i%2?gold:nickel
 arc(travel,i%2?bronze:steel,0,0,0,r,.039,.042,gap,tau-2*gap)
 for(const s of [-1,1]){
  arc(travel,metal,0,0,.021*s,r,.024,.008,gap,tau-2*gap)
  cyl(travel,nickel,r*cos(gap),s*(size+.01),0,.034,.067)
  cyl(travel,bronze,r*cos(gap),s*(size+.039),0,.044,.019)
  if(i>0)arc(travel,metal,0,0,0,r+.031,.013,.041,pi+s*.42-.217,.434)
 }
 // The counterpoise and graticule turn with the ring. The lamp, lenses
 // and all four globes stay in the same coordinate system as their pivots.
 arc(travel,azur,0,0,0,r,.076,.083,pi-.214,.428)
 for(let s of [-1,1]){
  arc(travel,metal,0,0,0,r,.084,.091,pi+s*.173-.017,.034)
  cyl(travel,metal,-r,0,s*.051,.039,.031,'z')
 }
 if(i>1)for(let j=0;j<72;j++){
   const t=j*tau/72
   if(Math.abs(t-pi)<.22||Math.min(t,tau-t)<gap+.04)continue
   box(travel,j%6?ink:cream,r*cos(t),r*sin(t),.026,j%6?.019:.036,j%6?.008:.018,.004).rotation.z=t
 }
 const b=bodies[i]=group(plate,r*cos(a),r*sin(a),0)
 b.rotation.z=a
 mesh(b,new T.SphereGeometry(size,40,24),globe(i),0,0,0)
 if(i===3){
  for(const [inner,outer,tint] of [[.187,.196,0xf6bd7d],[.199,.232,0xffe6bc],[.236,.247,0xe39852],[.256,.263,0xffcd88]]){
   mesh(b,new T.RingGeometry(inner,outer,72),new T.MeshBasicMaterial({color:tint,side:T.DoubleSide,transparent:true,opacity:.87,depthWrite:false}),0,0,0).rotation.x=pi/2
  }
 }
 for(const s of [-1,1]){
   // Only the outer pair uses the common axle. Ice carries Ocean at Y
   // and Ocean carries Ember at X. Neither inner journal is world-fixed.
   const axis=i===1?'y':'x',end=i===3?1.936:radius[i+1]
   const polar=(m,u,w,h)=>cyl(g,m,axis==='x'?s*u:0,axis==='y'?s*u:0,0,w,h,axis)
   polar(nickel,(r+end)*.5,.025,end-r)
   polar(azur,r,.061,.131)
   for(let d of [-.059,.059])polar(metal,r+d,.065,.019)
   if(i<3)polar(bronze,end-.052,.047,.052)
   if(i===0){
     cyl(g,nickel,0,s*.275,0,.014,.343)
     cyl(g,bronze,0,s*.154,0,.044,.056)
   }
 }
 // The rolling scale turns in its bearing independently of the fixed pins.
 consolidate(plate);g.remove(plate)
 consolidate(g);g.add(plate)
}
// Enamel plate fixed to the front sill, below the full throw.
const enamel=tex((c,n)=>{
 c.fillStyle='#09222a';c.fillRect(0,0,n,n)
 c.scale(1,6);c.fillStyle='#b4d8d7';c.fillRect(14,10,62,66)
 c.font='bold 38px sans-serif';c.fillStyle='#09222a';c.fillText('04',23,57)
 c.fillStyle='#f7efd3';c.font='bold 41px serif';c.fillText('T R A N S I T',116,57)
 c.fillStyle='#d38a49';c.fillRect(448,19,4,48);c.fillRect(462,19,4,48)
})
box(fixed,bronze,.085,1.202,.19,1.224,.224,.071)
mesh(fixed,new T.PlaneGeometry(1.18,.196),new T.MeshBasicMaterial({map:enamel}),.085,1.202,.229)
for(let s of [-1,1])cyl(fixed,nickel,.542*s,1.202,-.033,.039,.438,'z')
// Each exposed eccentric shares the exact angular travel of its forearm.
// A connecting rod of fixed length translates it into damper travel.
const crank=.405,rodLength=.873,guide=1.383
const homeY=pivotY-Math.sqrt(rodLength**2-(guide-.665-crank)**2)
const throwRadius=.516
// The sliding crossheads connect the same crank pins to the upper
// trunnions. Their slots take up the change in depth as the arms rock.
function suspension(s,shaft){
 const x=s*1.959,h=frameY-homeY
 box(shaft,steel,s*.288,.019,0,.626,.077,.062)
 cyl(shaft,nickel,s*.576,h/2,0,.032,h)
 for(const y of [.043,h-.104,h-.192])cyl(shaft,bronze,s*.576,y,0,.061,.057)
 for(let y of [2.305,3.692]){
   box(fixed,steel,s*1.867,y,-.313,.172,.078,.13)
   cyl(fixed,azur,x,y,-.313,.078,.177)
   for(let u of [-1,1])cyl(fixed,bronze,x,y+u*.084,-.313,.085,.021)
 }
 for(let j of [-1,1]){
   box(shaft,nickel,s*.576,h+j*.066,.247,.079,.034,.56)
   box(shaft,bronze,s*.576,h,.247+j*.262,.079,.154,.037)
 }
 const lever=group(head,s*1.907,0,0)
 box(lever,azur,0,0,-throwRadius/2,.071,.113,throwRadius)
 box(lever,nickel,.037*s,0,-throwRadius/2,.012,.041,.381)
 cyl(lever,bronze,0,0,0,.122,.069,'x')
 cyl(lever,nickel,0,0,-throwRadius,.046,.216,'x')
 cyl(lever,bronze,s*.112,0,-throwRadius,.064,.025,'x')
 consolidate(lever)
 bridles.push(lever)
}
for(let i=0;i<2;i++){
 const s=i?1:-1,x=ax[i],rotor=group(rack,x,pivotY,-.449)
 drive.push(rotor)
 rim(rotor,azur,0,0,0,crank,.054)
 rim(rotor,bronze,0,0,.045,crank,.017)
 arc(rotor,porcelain,0,0,0,.306,.141,.048,i?pi*.65:-pi*.35,pi*.7)
 for(let j=0;j<6;j++){
  const a=j*pi/3
  box(rotor,bronze,.249*cos(a),.249*sin(a),0,.31,.048,.059).rotation.z=a
  cyl(rotor,nickel,crank*cos(a),crank*sin(a),.05,.025,.033,'z')
 }
 cyl(rotor,bronze,s*crank,0,.093,.05,.196,'z')
 consolidate(rotor)
 const beam=group(rack,0,0,-.27)
 link.push(beam)
 box(beam,nickel,0,-rodLength/2,0,.088,rodLength,.046)
 box(beam,ink,0,-rodLength/2,.027,.039,rodLength-.178,.016)
 for(const y of [0,-rodLength])flange(beam,0,y,.016,.083)
 consolidate(beam)
 const shaft=group(rack,s*guide,0,-.313)
 pump.push(shaft)
 cyl(shaft,nickel,0,-.416,0,.041,.832)
 cyl(shaft,bronze,0,-.152,0,.064,.047)
 suspension(s,shaft)
 consolidate(shaft)
 for(const [h,rad,d,m] of [[1.171,.151,.115,ink],[1.322,.119,.251,azur],[1.408,.13,.061,bronze],[1.463,.102,.049,nickel]]){
  cyl(fixed,m,s*guide,h,-.313,rad,d)
 }
}
// The divided arcs belong to the unequal pendulums. Pale metal denotes
// the sector where that pendulum clears its own shutter.
for(let i=0;i<2;i++){
 const lengthI=length[i],x=ax[i],sign=i?-1:1
 const pathRadius=lengthI+(i?.232:.123)
 const lead=i?.222:.84,start=-pi/2-lead
 arc(fixed,ink,x,pivotY,-.02,pathRadius,.131,.048,start,.84+lead)
 arc(fixed,bronze,x,pivotY,.011,pathRadius+.06,.013,.019,start,.84+lead)
 arc(fixed,turquoise,x,pivotY,.012,pathRadius-.059,.011,.016,opening[i]-pi/2,.84-opening[i])
 for(let k=i?-4:-16;k<=16;k++){
   const a=k*.05
   box(fixed,a>opening[i]?litPass:k%4?nickel:honey,x+pathRadius*sin(a),pivotY-pathRadius*cos(a),.014,.013,k%4?.041:.086,.022).rotation.z=a
 }
 for(const s of [-1,1]){
  const a=i&&s<0?.18:.784
  const x0=x+s*pathRadius*sin(a),y0=pivotY-pathRadius*cos(a)
  cyl(fixed,nickel,x0,y0,-.286,.021,.535,'z')
 }
 const g=group(rack,x,pivotY,.262)
 carrier.push(g)
 for(let side of [-1,1]){
  box(g,nickel,.034*side,-lengthI*.51,0,.032,lengthI,.049)
  box(g,bronze,.031*side,-lengthI*.51,.027,.009,lengthI,.011)
 }
 box(g,azur,0,-lengthI*.45,0,.043,lengthI*.77,.023)
 box(g,steel,0,.122,0,.044,.312,.049)
 cyl(g,ink,0,0,-.091,.082,.292,'z')
 flange(g,0,0,.046,.129)
 rim(g,turquoise,0,0,.089,.113,.009)
 box(g,honey,0,-.093,.135,.016,.055,.014)
 const shoe=group(rack,x,2.838,.248);pallet.push(shoe)
 box(fixed,black,x,2.838,.161,.251,.278,.071)
 windows.push(box(rack,litPass,x,2.838,.209,.151,.222,.028))
 box(shoe,steel,0,0,0,.169,.255,.042)
 for(let j=-1;j<=1;j++)box(shoe,ink,j*.042,0,.026,.014,.194,.008)
 for(let y of [2.723,2.973])cyl(fixed,nickel,x,y,.213,.019,.678,'x')
 for(let s of [-1,1])box(fixed,bronze,x+s*.302,2.845,.182,.037,.288,.083)
 consolidate(shoe)
 // The roller pin drives a vertical slot, so the two contact faces meet
 // on a horizontal axis even though the pendulums travel in arcs.
 const striker=group(rack,x,pivotY-r,.123);push.push(striker)
 box(striker,nickel,.254*sign,0,0,.557,.081,.044)
 box(striker,ink,.254*sign,0,.024,.486,.027,.009)
 box(striker,bronze,.507*sign,0,0,.046,.159,.13)
 box(striker,nickel,.539*sign,0,0,.021,.158,.132)
 for(let j of [-1,1]){
  box(striker,azur,.052*j,.108,0,.038,.357,.064)
  box(striker,bronze,0,.108+j*.169,0,.121,.034,.066)
 }
 cyl(g,nickel,0,-r,-.102,.03,.144,'z')
 consolidate(striker)
 const weight=group(g,0,-lengthI,.035)
 if(i){
   cyl(weight,ink,0,0,0,.163,.097,'z')
   rim(weight,nickel,0,0,.045,.16,.021)
   rim(weight,turquoise,0,0,.069,.124,.008)
   mesh(weight,new T.OctahedronGeometry(.116),nickel,0,0,.107,1,1.23,.68)
 }else{
   // Lift the crossbar up the curve. End of grip restores gravity.
   cyl(weight,red,0,.015,0,.181,.16,'z')
   cyl(weight,coral,0,.015,.084,.16,.055,'z')
   rim(weight,bronze,0,.015,.114,.15,.015)
   rim(weight,honey,0,.015,.115,.112,.009)
   nut(weight,0,.015,.121,.056,nickel)
   for(let side of [-1,1]){
    box(weight,bronze,.148*side,-.094,.129,.042,.151,.151)
    cyl(weight,nickel,.162*side,-.147,.198,.067,.048,'x')
   }
   cyl(weight,coral,0,-.147,.198,.054,.286,'x')
   for(let j=-3;j<=3;j++)cyl(weight,red,.032*j,-.147,.198,.058,.013,'x')
 }
 consolidate(g)
}
for(const side of [-1,1]){
 cyl(fixed,bronze,side*.953,2.97,-.036,.051,.561,'z')
 cyl(fixed,ink,side*.953,2.971,.209,.086,.118)
 cyl(fixed,bronze,side*.953,3.381,.256,.061,.048)
 cyl(fixed,bronze,side*.953,2.732,.256,.061,.048)
}
consolidate(fixed)
const fork=group(rack,0,3.245,.276)
box(fork,ink,0,0,0,1.969,.119,.118)
for(const s of [-1,1])cyl(fork,nickel,0,s*.056,.04,.019,1.944,'x')
for(let s of [-1,1]){
 cyl(rack,brass,s*.953,3.037,.256,.031,.676)
 cyl(fork,ink,s*.953,0,0,.067,.176)
 box(fork,nickel,s*.665,-.096,-.02,.119,.166,.051)
 screw(fork,s*.665,0,.077)
}
const trip=group(fork,0,0,.106)
const gripPaint=mat(0xca3f1d,24)
gripPaint.userData.coating=.061
gripPaint.specular.setHex(0x371307)
cyl(trip,gripPaint,0,0,0,.127,.579,'x')
for(let i of [-1,1])box(trip,cream,i*.054,0,.127,.148,.036,.023).rotation.z=i*.68
for(let i of [-1,1]){
 cyl(trip,bronze,.286*i,0,0,.135,.051,'x')
 cyl(trip,ink,.333*i,0,0,.092,.052,'x')
 for(let j=0;j<3;j++)cyl(trip,red,(.171+j*.032)*i,0,0,.133,.013,'x')
}
let held=false,drawX=0,drawY=0,fall=0,bounced=false,recoil=0
const bobHit=()=>[...world(ax[0]+length[0]*sin(angle[0]),pivotY-length[0]*cos(angle[0]),1.46),.219]
bind(carrier[0],{id:'bob',station:1,name:'Driving bob',kind:'plane',views:[0,1],
 origin:()=>bobHit().slice(0,3),hit:bobHit,get:()=>angle[0],enabled:()=>!S.seatEarned&&!S.locked,
 start:()=>{
   held=true;velocity[0]=0
   drawX=length[0]*sin(angle[0]);drawY=length[0]*cos(angle[0])
 },
 move:v=>{
   const proposed=Math.atan2(drawX+v.x,Math.max(.15,drawY-v.y))
   angle[0]=cl(proposed,-.812,.015)
 },
 end:()=>{held=false;if(angle[0]<-.22)sfx('click',1,.69)}
})
bind(fork,{id:'fork',station:1,name:'Gravity fork',kind:'tap',views:[0,1],enabled:()=>!S.seatEarned&&!S.locked,
 hit:()=>[...world(0,3.245-S.fork,1.46),.201],
 tap:()=>{
   if(fall||S.fork>.002)return
   sfx('ratchet',1,.62);fall=.22;bounced=false
 }})
// On reload the spring unloads any unfinished stroke.
S.fork=S.locked?.372:0
// A fixed integration step keeps the hammer collision independent of frame rate.
let carry=0,pass=false
function step(dt){
 // Once through both shutters the fork arrests the shafts as well as
 // the light. The seat release lets the clock train run on again.
 if(S.locked){
   S.fork=Math.min(.372,S.fork+1.78*dt)
   angle[0]=S.sun;angle[1]=S.luna;velocity.fill(0)
   return
 }
 for(let i=0;i<2;i++){
   if(i===0&&held)continue
   let q=angle[i],v=velocity[i],damp=S.receiverCount===2?4:i&&held?8:.278
   v-=dt*(9.81/length[i]*sin(q)+damp*v)
   angle[i]=q+v*dt
   velocity[i]=v
 }
 const a=cos(angle[0])*r,b=cos(angle[1])*r
 const overlap=r*(sin(angle[0])-sin(angle[1]))-.231
 if(overlap>0&&!held&&!S.locked){
   const rel=a*velocity[0]-b*velocity[1]
   const left=a*a/(length[0]**2),right=b*b/(.93*length[1]**2)
   const impact=1.74*Math.max(0,rel)/(left+right)
   velocity[0]-=impact*left/a
   velocity[1]+=impact*right/b
   angle[0]-=overlap/a
   if(rel>.25)sfx('strike',1,cl(rel*.61,.22,.77))
 }
 if(!S.locked&&fits()&&!pass)sfx('click',1,.95)
 pass=fits()
 if(!fall&&S.fork>0)S.fork=Math.max(0,S.fork-.87*dt)
 if(!S.locked&&fall){
   fall+=dt*(bounced?-7.7:9.81);S.fork+=fall*dt
   if(!bounced&&S.fork>=.107){
     if(fits()&&!held){
       S.locked=true;S.skyPhase=rev
       S.sun=angle[0];S.luna=angle[1]
       fall=0;save();reveal(1,'capture')
       sfx('latch',1);sfx('chime',1,.89)
     }else{
       S.fork=.107;fall=-1.31;bounced=true;recoil=.19;sfx('strike',1,.39)
     }
   }
   if(S.fork<=0){S.fork=fall=0;bounced=false}
 }
}
function beat(dt){
 carry+=dt
 while(carry>=1/240){step(1/240);carry-=1/240}
 recoil=Math.max(0,recoil-dt)
 for(let i=0;i<2;i++){
   carrier[i].rotation.z=angle[i]
   const side=i?1:-1
   drive[i].rotation.z=angle[i]
   const x=ax[i]+side*crank*cos(angle[i]),y=pivotY+side*crank*sin(angle[i])
   const dx=side*guide-x,dy=Math.sqrt(rodLength**2-dx**2)
   link[i].position.set(x,y,-.27)
   link[i].rotation.z=Math.atan2(dx,dy)
   pump[i].position.y=y-dy
   const rock=Math.asin(cl((y-dy-homeY)/throwRadius,-1,1))
   bridles[i].rotation.x=rock
   orbits[3-i].rotation.x=(i?2.865:.317)+rock
   const gap=cl(sin(angle[i])/sin(opening[i]),0,1)
   pallet[i].position.x=ax[i]-.184*(S.locked?1:gap)
   push[i].position.x=ax[i]+r*sin(angle[i])
   windows[i].material=light(i)?litPass:dead
 }
 fork.position.y=3.245-S.fork
 fork.rotation.z=recoil*.059*sin(clock*49)
 trip.children[1].material=trip.children[2].material=fits()?litPass:cream
}
// Transit has one optical bench. The pendulum fork physically draws back
// two stops. The silvered face remains mounted on its trunnions throughout.

const mount=group(orr,0,.593,1.08)
const mirrorAt=V(0,.645,2.022), faceZ=1.224
const yoke=group(orr,...mirrorAt.toArray()),mirror=group(yoke)
const receivers=[],clamps=[],zAxis=V(0,0,1),beamColor=[0xffac53,0x59f5ff]
const lensOpen=()=>S.locked&&S.receiverCount<2
box(mount,rubber,0,0,-.114,3.52,.905,.257)
for(const s of [-1,1]){
 box(mount,bronze,0,.434*s,.032,3.56,.04,.07)
 box(mount,azur,0,.39*s,.041,3.52,.032,.068)
 box(mount,nickel,s*1.74,0,.01,.048,.88,.112)
 for(const h of [-.345,.345])nut(mount,1.655*s,h,.071,.039,nickel)
 box(mount,steel,s*.486,-.351,.521,.121,.11,1.009)
 box(mount,ink,s*.486,-.154,.943,.113,.431,.137)
 cyl(mount,nickel,s*.466,.052,.943,.085,.213,'x')
 cyl(mount,bronze,s*.541,.052,.943,.094,.031,'x')
 const pin=group(orr,s*.396,.641,2.025)
 box(pin,bronze,0,0,0,.163,.059,.076)
 box(pin,coral,-s*.055,0,.043,.041,.063,.019)
 clamps.push(pin)
 const j=s===1?0:1
 const target=group(orr,s*1.092,j?.426:.792,faceZ)
 const field=flat(beamColor[j]),illum=flat(0x101619)
 cyl(target,azur,0,0,-.065,.225,.116,'z')
 rim(target,bronze,0,0,-.009,.213,.016)
 cyl(target,rubber,0,0,0,.184,.021,'z')
 rim(target,field,0,0,.021,.147,.012)
 for(let n=0;n<8;n++){
   const t=n*pi/4
   box(target,n%2?nickel:field,.184*cos(t),.184*sin(t),.029,.031,.012,.016).rotation.z=t
 }
 cyl(target,illum,0,0,.018,.109,.024,'z')
 rim(target,field,0,0,.039,.065,.007)
 const bolt=group(orr,s*1.092,j?.426:.792,faceZ+.043)
 box(bolt,nickel,s*.347,0,0,.414,.046,.039)
 box(bolt,bronze,s*.296,0,.029,.051,.103,.036)
 receivers[j]={target,bolt,field,illum,travel:S.receiverCount>j?1:0}
}
for(let j=0;j<14;j++){
 const x=(j+.5)*.111
 for(const s of [-1,1])box(mount,steel,s*x,.007,.031,.052,.012,.018)
}
consolidate(mount)
rim(yoke,bronze,0,0,0,.352,.027)
for(let n=0;n<24;n++){
 const t=n*pi/12
 box(yoke,n%3?nickel:honey,.356*cos(t),.356*sin(t),.032,.021,.008,.006).rotation.z=t
}
consolidate(yoke)
const quicksilver=mat(0x87a6b8,114)
quicksilver.userData.coating=.75
cyl(mirror,quicksilver,0,0,0,.304,.049,'z')
rim(mirror,nickel,0,0,0,.302,.028)
rim(mirror,azur,0,0,.024,.269,.014)
for(let s of [-1,1]){
 cyl(mirror,nickel,0,s*.31,0,.039,.079)
 cyl(mirror,coral,0,s*.341,0,.046,.057)
}
const optic=flat(0x3f5860)
rim(mirror,optic,0,0,.026,.244,.008)
cyl(mirror,rubber,0,0,.032,.098,.03,'z')
cyl(mirror,optic,0,0,.057,.074,.033,'z')
rim(mirror,bronze,0,0,.045,.099,.01)
// The seat has one removable cross-grip. Fold its two knuckles into
// recesses in the reverse of the mirror. The same object goes on the sled.
const reverse=group(mirror,0,0,-.043)
reverse.rotation.x=pi
const seatBar=window.carriageHandle=group(reverse,0,0,.094)
const knees=[],dogs=[]
cyl(reverse,ink,0,0,0,.288,.037,'z')
rim(reverse,nickel,0,0,.023,.264,.009)
rim(reverse,bronze,0,0,.026,.245,.007)
for(let s of [-1,1]){
 const lock=group(reverse,.186*s,0,.051)
 box(lock,bronze,0,0,0,.082,.074,.045)
 cyl(lock,nickel,0,0,.023,.027,.031,'z')
 box(lock,ink,0,0,.041,.034,.006,.01)
 dogs.push(lock)
 box(reverse,steel,s*.114,-.014,.043,.045,.256,.042)
 box(reverse,bronze,s*.114,-.143,.065,.051,.042,.069)
 for(let j of [-1,1])box(reverse,turquoise,s*.114+j*.023,.183,.034,.069,.012,.012).rotation.z=-j*.73
 const link=group(seatBar,s*.094,0,0)
 knees.push(link)
 cyl(link,ink,.105*s,0,0,.051,.204,'x')
 cyl(link,coral,.105*s,0,0,.052,.172,'x')
 for(let j=0;j<7;j++)cyl(link,gripPaint,s*(.04+j*.022),0,0,.053,.006,'x')
 cyl(link,nickel,.211*s,0,0,.059,.038,'x')
 cyl(link,bronze,.234*s,0,0,.038,.024,'x')
 cyl(link,steel,0,0,0,.054,.126,'z')
 cyl(link,nickel,0,0,.063,.038,.022,'z')
 nut(link,0,0,.076,.024,bronze)
 consolidate(link)
}
cyl(seatBar,bronze,0,0,0,.045,.20,'x')
cyl(seatBar,ink,0,0,0,.053,.113,'x')
for(let j of [-1,1])box(seatBar,litPass,j*.022,0,.054,.064,.011,.012).rotation.z=-j*.69
let liftBar=0,flip=S.locked&&S.receiverCount===2?1:0,openingBar=flip
const gripAt=()=>world(0,.645+liftBar,2.16+.109*openingBar)
const spread=t=>{for(let i=0;i<2;i++)knees[i].rotation.z=(i?1:-1)*(1-t)*pi/2}
const smooth=t=>{t=cl(t,0,1);return t*t*(3-2*t)}
const tipped=new T.Quaternion().setFromAxisAngle(V(1,0,0),pi)
const restFace=new T.Quaternion().setFromAxisAngle(V(1,0,0),-.116)
const lastFace=restFace.clone()
bind(seatBar,{id:'seatGrip',station:1,kind:'pull',name:'Carriage grip',axis:[0,1,0],
 hit:gripAt,origin:gripAt,enabled:()=>!S.seatEarned&&S.receiverCount===2&&openingBar===1,
 get:()=>liftBar,set:n=>{liftBar=cl(n,0,.325)},
 end:cancelled=>{
   if(cancelled||liftBar<.245)return
   S.seatEarned=S.scout=true
   announce('Carriage grip · carried')
   finishTransit()
 }})
function finishTransit(){
 runningStart=rev
 S.locked=S.recheck=false
 fall=0;liftBar=0
 sfx('seal',1,.76)
}
function reversePlate(dt){
 const open=S.locked&&S.receiverCount===2
 const prev=flip
 flip=cl(flip+dt*(open?.85:-1.53),0,1)
 openingBar=smooth((flip-.68)/.32)
 if(!S.seatEarned){
   if(drag?.c?.id!=='seatGrip')liftBar=Math.max(0,liftBar-1.49*dt)
   seatBar.position.set(0,liftBar,.094+.109*openingBar)
 }
 spread(S.seatEarned?1:openingBar)
 for(const lock of dogs)lock.position.x=Math.sign(lock.position.x)*(.186+.065*smooth(flip/.21))
 if(flip>0){
   // Retract the pins, return the trunnions to square, then turn the casting.
   mirror.quaternion.copy(lastFace).slerp(restFace,smooth(flip/.19))
   mirror.quaternion.slerp(tipped,smooth((flip-.19)/.51))
   if(prev<.69&&flip>=.69)sfx('ratchet',1,.53)
   if(prev<1&&flip===1)sfx('keeper',1,.8)
 }else if(!rays.visible)mirror.quaternion.copy(restFace)
}
// Four rigid facets share a fixed outer hinge. The first tide bolt
// crosses the free edge. The leaves can stack only after it withdraws.
init({tideFold:S.seatEarned?.52:0})
const fan=group(orr,-1.415,.428,1.343),pleats=[]
const span=.158,full=.52
for(let j=0;j<4;j++){
 const leaf=group(fan)
 pleats.push(leaf)
 box(leaf,j%2?azur:ink,span*.5,0,0,span-.004,.472,.019)
 cyl(leaf,nickel,0,0,0,.013,.478)
 for(const s of [-1,1]){
   box(leaf,bronze,span/2,s*.214,.016,.155,.012,.013)
   const a=j%2?.14:.043,b=j%2?.043:.14
   rod(leaf,nickel,[0,s*a,.016],[span,s*b,.016],.006)
 }
 consolidate(leaf)
}
const edge=group(fan),stopPin=group(fan,.653,.17,.071)
box(edge,nickel,0,0,.016,.064,.481,.065)
cyl(edge,coral,0,0,.079,.043,.289)
for(let s of [-1,1])cyl(edge,bronze,0,s*.163,.079,.049,.046)
box(stopPin,bronze,0,0,0,.225,.061,.073)
box(stopPin,ink,.008,0,.039,.12,.021,.012)
const lip=()=>world(-1.415+.606-S.tideFold,.428,1.455)
bind(edge,{id:'fan',station:1,name:'Folding light baffle',kind:'pull',axis:[-1,0,0],
 enabled:()=>lensOpen()&&S.receiverCount===1&&S.tideFold<full,
 hit:lip,origin:lip,get:()=>S.tideFold,set:v=>{S.tideFold=cl(v,0,full)},
 end:()=>{
   if(S.tideFold>.472){S.tideFold=full;sfx('keeper',1,.73)}
   else if(S.tideFold<.1)S.tideFold=0
 }})
function foldBaffle(){
 const dx=(.606-S.tideFold)/4,angle=Math.acos(dx/span)
 const reach=Math.sqrt(span*span-dx*dx)
 for(const [j,leaf] of pleats.entries()){
   leaf.position.set(j*dx,0,j%2?reach:0)
   leaf.rotation.y=j%2?angle:-angle
 }
 edge.position.x=4*dx
 stopPin.position.x=.653+receivers[0].travel*.176
}
const rays=group(orr),shaftLight=new T.MeshBasicMaterial({color:0xffd995,transparent:true,opacity:.84,depthWrite:false})
const haloMat=shaftLight.clone();haloMat.opacity=.127
const lightPipes=[.009,.034].map((r,i)=>[0,1].map(()=>cyl(rays,i?haloMat:shaftLight,0,0,0,r,1)))
// A shutter sweeps the shaft of light down the stopped instrument.
// The moving terminus is the ray itself, not a screen-space hint.
let brakeTime=S.locked?2:0
// Transit closes a mechanical contact. The pulse is drawn on the actual
// divided scale, up the two insulated risers and across the split axle.
const leads=[],shuttles=[],rollers=[],discharge=group(rack)
// A momentary amber filament under the live handle dies as the shoe
// takes the load. Keep the copper visible through the spill.
const filaments=group(carrier[0],0,-length[0]-.147,.233)
const warmth=new T.MeshBasicMaterial({color:0xffb558,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
for(let j=-3;j<3;j++)cyl(filaments,warmth,(j+.5)*.032,0,0,.055,.009,'x')
glow(filaments,0,0,.062,.54,0xff6325)
const amber=filaments.children.at(-1)
amber.scale.y=.315
const phos=flat(0xb6ffff),palladium=mat(0xadc2c7,86)
function luminousRail(parent,points,radius,shade){
 const path=new T.CatmullRomCurve3(points.map(a=>V(...a)))
 const n=132
 const ink=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{progress:{value:0},amplitude:{value:0}},
   vertexShader:`varying float u;
    void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float u;uniform float progress,amplitude;
    void main(){
      float h=progress-u;
      float hot=smoothstep(-.009,.003,h);
      float v=exp(-max(0.,h)*26.);
      gl_FragColor=vec4(mix(vec3(.04,.69,.93),vec3(.85,1.,1.),v),amplitude*hot*(.23+.77*v));
    }`
 })
 const tube=mesh(parent,new T.TubeGeometry(path,n,radius,7),ink,0,0,0)
 tube.renderOrder=3
 const bead=group(parent)
 ball(bead,phos,0,0,0,radius*1.8)
 const flares=[]
 for(const [r,m] of [[.58,shade],[.22,0xe8ffff],[.82,shade]]){
   glow(bead,0,0,.009,r,m)
   const sprite=bead.children.at(-1)
   if(r>.8)sprite.scale.y=.058
   flares.push(sprite)
 }
 const tails=[]
 for(let k=0;k<9;k++){
   const spark=mesh(bead,new T.OctahedronGeometry(1),phos,0,0,0)
   tails.push(spark)
 }
 return (phase,alpha,t)=>{
   const p=cl(phase,0,1)
   ink.uniforms.progress.value=p;ink.uniforms.amplitude.value=alpha
   tube.visible=phase>0&&alpha>.01
   bead.visible=phase>0&&phase<1
   if(!bead.visible)return
   path.getPointAt(p,bead.position)
   const intensity=Math.min(1,Math.sin(p*pi)*11)*(.87+.11*sin(82*t))
   flares.forEach((g,j)=>g.material.opacity=intensity*(j===2?.51:1))
   for(let k=0;k<tails.length;k++){
     const a=k*2.4+Math.sin(t*9+k),q=(t*4.8+k*.447)%1
     const len=(.045+k*.011)*q
     const spark=tails[k]
     spark.position.set(len*cos(a),len*sin(a),q*.09)
     spark.scale.set(.003,.051,.003).multiplyScalar((1-q)*intensity)
     spark.rotation.z=a-pi/2
   }
 }
}
for(let i=0;i<2;i++){
 const side=i?1:-1,r=length[i]+(i?.232:.123)
 const arclight=[]
 for(let j=0;j<=50;j++){
   const a=i?-.211+1.03*j/50:.821-1.64*j/50
   arclight.push([ax[i]+r*sin(a),pivotY-r*cos(a),.047])
 }
 const [x,y,z]=arclight.at(-1),lane=side*1.676
 const track=[[x,y,z],[lane,y+.109,.104],[lane,2.18,.14],[lane,2.72,.14],[lane,3.175,.14],
  [side*1.54,3.41,.157],[side*1.54,3.82,.197],[side*1.606,4.314,.292],
  [side*1.747,4.695,.424],[side*1.752,frameY,.552],[side*1.521,frameY,.422]]
 // Recessed porcelain chase with a silver ribbon and captive sliding shoe.
 const bed=group(rack)
 const insulator=track.map(([x,y,z])=>[x,y,z-.049])
 pipe(bed,ink,insulator,.055)
 for(let s of [-1,1])pipe(bed,palladium,insulator.map(([x,y,z])=>[x+s*.044,y,z+.014]),.012)
 for(const h of [2.143,2.398,2.996,3.134]){
   box(bed,porcelain,lane,h,.081,.174,.063,.185)
   box(bed,bronze,lane,h,.168,.115,.026,.032)
 }
 for(const h of [3.47,3.53,3.61,3.69,3.77]){
   cyl(bed,nickel,side*1.54,h,.14,.074,.012)
 }
 for(const h of [2.12,3.09]){
   box(bed,ink,lane-side*.099,h,.092,.108,.08,.091)
   nut(bed,lane-side*.113,h,.162,.032,nickel)
 }
 consolidate(bed)
 const w=group(rack,lane,2.07,.148)
 for(let j of [-1,1]){
   box(w,nickel,j*.09,0,-.019,.046,.225,.224)
   cyl(w,bronze,0,j*.092,.098,.029,.198,'x')
   for(let s of [-1,1])cyl(w,ink,.078*s,j*.09,.098,.038,.029,'x')
 }
 box(w,porcelain,0,0,.069,.197,.153,.052)
 box(w,bronze,0,0,.102,.128,.09,.019)
 for(let j of [-1,1])box(w,turquoise,j*.023,0,.115,.061,.015,.014).rotation.z=-j*.72
 // The ivory pin stripe around each independent bearing makes its
 // rotation readable from beside the carriage.
 for(const side of [-1,1]){
   box(w,palladium,.119*side,.02,.015,.016,.188,.074)
   for(const end of [-1,1]){
     const tyre=group(w,side*.119,end*.09,.074)
     cyl(tyre,ink,0,0,0,.053,.036,'x')
     cyl(tyre,bronze,side*.019,0,0,.046,.016,'x')
     cyl(tyre,nickel,side*.032,0,0,.033,.011,'x')
     box(tyre,porcelain,side*.039,0,0,.006,.014,.058)
     consolidate(tyre);tyre.removeFromParent()
     rollers.push({tyre,w,end,side})
   }
 }
 consolidate(w)
 for(const link of rollers)if(link.w===w)w.add(link.tyre)
 glow(w,0,0,.156,.525,0x46e9ff)
 shuttles.push(w)
 leads.push([luminousRail(discharge,arclight,.018,0x4edfff),luminousRail(discharge,track,.021,0x47eaff)])
}
// Narrow light shafts from the lamp have a soft falloff at both ends.
// Their mouths stay on the journal even as the view crosses under it.
const column=group(discharge,0,frameY,frameZ)
const veil=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 uniforms:{energy:{value:0},time:{value:0}},
 vertexShader:`varying vec2 q;
 void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float energy,time;
 void main(){
   float x=q.x*6.283185;
   float lace=.3+.20*sin(x*12.+time)+.1*cos(x*29.-time*2.)+.16*cos(x*7.+time*.5);
   float a=energy*pow(q.y,1.68)*smoothstep(.0,.06,q.y)*(.08+.31*lace);
   gl_FragColor=vec4(mix(vec3(.14,.69,.98),vec3(1.,.83,.45),q.y),a);
 }`
})
mesh(column,new T.CylinderGeometry(.084,1.007,3.51,64,1,true),veil,0,-1.755,0)
glow(column,0,0,.143,2.05,0xffd28b)
const radiant=column.children.at(-1)
glow(column,0,0,.137,3.63,0x87eaff)
const streak=column.children.at(-1);streak.scale.y=.133
const timeEase=(t,start,span)=>smooth((t-start)/span)
function conduct(t){
 const running=t>0
 discharge.visible=running
 filaments.visible=running
 const hotGrip=timeEase(t,.42,.67)*(1-timeEase(t,1.45,1.01))
 amber.material.opacity=.86*hotGrip;warmth.opacity=.87*hotGrip
 if(!running){
   for(const o of shuttles){o.position.y=2.065;o.children.at(-1).visible=false}
   return
 }
 const p=timeEase(t,.76,1.68),q=timeEase(t,2.19,2.96)
 const flux=.96*(1-timeEase(t,4.89,.82))
 for(let i=0;i<2;i++){
   leads[i][0](p,flux,t)
   leads[i][1](q,flux,t)
   const spark=shuttles[i].children.at(-1)
   spark.visible=t>2.37&&t<4.28
   spark.material.opacity=.86*timeEase(t,2.37,.56)*(1-timeEase(t,3.52,.76))*(.78+.22*sin(38*t))
   shuttles[i].position.y=2.065+.918*timeEase(t,2.62,1.02)*(1-timeEase(t,5.13,1.24))
 }
 for(const {tyre,w} of rollers)tyre.rotation.x=(w.position.y-2.065)/.053
 const rotation=timeEase(t,4.68,3.63),tail=timeEase(t,5.02,3.4)
 // The sliding shoe closes a single-turn clutch on each outer spindle.
 // Inner carriers co-rotate with their parents and return to the captured
 // phase so the optical solution is identical after a skip or a reload.
 orbits[3].rotation.x+=rotation*tau
 orbits[2].rotation.x-=tail*tau
 orbits[1].rotation.y+=tail*tau
 orbits[0].rotation.x-=rotation*tau*2
 for(let i=0;i<4;i++)plates[i].rotation.z=(i%2?1:-1)*tau*(i===3?tail:rotation)
 const arc=timeEase(t,4.63,.65)*(1-timeEase(t,9.25,.75))
 const focus=timeEase(t,7.42,.98)*(1-timeEase(t,9.01,.9))
 veil.uniforms.energy.value=arc*(.82+.77*focus)
 veil.uniforms.time.value=t*1.46
 radiant.material.opacity=.46*arc+.45*focus
 streak.material.opacity=.22*arc+.71*focus
}

transitPass.stop=()=>{
 if(!transitPass.active)return
 transitPass.active=false
 sfx('transitStop',1)
 brakeTime=2;withdraw=1
 for(const plate of plates)plate.rotation.z=0
 conduct(0)
}
const pinchPlates=[]
for(const side of [-1,1]){
 const holder=group(head,side*1.763,0,0)
 cyl(holder,bronze,0,0,0,.17,.084,'x')
 for(const end of [-1,1]){
   const shoe=group(holder)
   const geo=new T.TorusGeometry(.188,.035,8,22,pi*.81)
   geo.rotateZ(.095*pi);geo.rotateY(pi/2)
   mesh(shoe,geo,nickel,0,0,0)
   box(shoe,azur,0,.218,0,.154,.099,.147)
   box(shoe,bronze,0,.226,.075,.103,.044,.012)
   cyl(shoe,steel,0,.329,0,.023,.144)
   shoe.rotation.z=end===1?0:pi
   pinchPlates.push({end,shoe})
   consolidate(shoe)
 }
}
glow(bodies[0],0,0,.054,1.11,0xff9828)
const corona=bodies[0].children.at(-1)
const spot=group(rays)
ball(spot,lit,0,0,0,.048)
rim(spot,optic,0,0,0,.084,.009)
glow(spot,0,0,.019,.51,0xfff2bb)
let startX=0,startY=0,withdraw=S.locked?1:0,clash=0
// The orbital drive is arrested by the fork. A ray from the selected
// planet reaches the steering mirror, then the rim of a fixed tide port.
const originPin=()=>world(mirrorAt.x,mirrorAt.y,mirrorAt.z+.049)
function beam(){
 const i=S.receiverCount===1?1:0
 // Trace through the actual nested journal transforms, including the
 // world-space reversal of the south wall and the position of its base.
 const source=orr.worldToLocal(bodies[i].getWorldPosition(V(0,0,0)))
 const incident=source.clone().sub(mirrorAt).normalize()
 const exit=V(S.tideX,S.tideY,faceZ-mirrorAt.z).normalize()
 const n=incident.clone().add(exit).normalize()
 const reflected=incident.negate().reflect(n)
 const contact=mirrorAt.clone().addScaledVector(reflected,(faceZ-mirrorAt.z)/reflected.z)
 return {source,n,contact}
}
function beamTo(which,p,q){
 const d=q.clone().sub(p),len=d.length()
 d.normalize()
 for(const pair of lightPipes){
   const tube=pair[which]
   tube.position.copy(p).lerp(q,.5)
   tube.scale.y=len
   tube.quaternion.setFromUnitVectors(V(0,1,0),d)
 }
}
bind([mirror,yoke],{id:'lens',station:1,name:'Tide mirror',kind:'plane',axis:[0,0,1],origin:originPin,hit:originPin,
 get:()=>S.tideX,enabled:()=>lensOpen()&&brakeTime>=1.5&&withdraw>.98&&(!S.receiverCount||S.tideFold===full),
 start:()=>{startX=S.tideX;startY=S.tideY},
 move:v=>{
   S.tideX=cl(startX+1.8*v.x,-1.58,1.58)
   S.tideY=cl(startY+1.8*v.y,-.424,.352)
 },
 end:()=>{
   if(Math.hypot(S.tideX-startX,S.tideY-startY)<.001)return
   const {contact}=beam()
   const j=receivers.findIndex(r=>contact.distanceTo(r.target.position)<.11)
   if(j===S.receiverCount&&(j===0||S.tideFold===full)){
     S.receiverCount++
     sfx('keeper',1)
     if(S.receiverCount===2){
       if(S.seatEarned)finishTransit()
       else {lastFace.copy(mirror.quaternion);sfx('heavy',1,.61);reveal(1,'unfold')}
     }
   }else if(j!==-1){
     // A return hit on the first shutter unloads its latch.
     S.receiverCount=0;S.tideFold=0;clash=.44;sfx('strike',1,.6)
   }
 }})
function optics(dt){
 if(!S.receiverCount&&S.tideFold>0)S.tideFold=Math.max(0,S.tideFold-dt*1.04)
 foldBaffle()
 const prev=brakeTime
 brakeTime=transitPass.active?cl(transitPass.t-8.11,0,2):S.locked?Math.min(2,brakeTime+dt):0
 const squeeze=smooth((brakeTime-.38)/.34)
 if(prev<.72&&brakeTime>=.72)sfx('ratchet',1,.48)
 for(const {end,shoe} of pinchPlates)shoe.position.y=end*.132*(1-squeeze)
 corona.material.opacity=brakeTime>.51&&brakeTime<1.48?Math.sin(pi*(brakeTime-.51)/.97)*.86:0
 withdraw=cl(withdraw+dt*(brakeTime>1.03?3.7:-2.8),0,1)
 clash=Math.max(0,clash-dt)
 for(const pin of clamps)pin.position.x=Math.sign(pin.position.x)*(.396+.164*withdraw)
 const live=lensOpen(),active=S.receiverCount===1?1:0
 rays.visible=live&&brakeTime>.77&&(!S.receiverCount||S.tideFold===full)
 for(const [j,r] of receivers.entries()){
   const latched=S.receiverCount>j
   r.travel=cl(r.travel+dt*(latched?4.2:-3.7),0,1)
   r.illum.color.setHex(latched?0x8af2d3:0x14222c)
   r.bolt.position.x=Math.sign(r.target.position.x)*(1.092+.235*smooth(r.travel))
   r.field.color.setHex(clash?0xf84118:latched?0x8af2d3:beamColor[j])
 }
 optic.color.setHex(live?beamColor[active]:S.seatEarned?0x72fbe1:0x6d8994)
 reversePlate(dt)
 if(!rays.visible)return
 const {n,source,contact}=beam()
 mirror.quaternion.setFromUnitVectors(zAxis,n.negate())
 if(brakeTime<1.3)mirror.quaternion.slerp(restFace,1-smooth((brakeTime-1.03)/.27))
 shaftLight.color.copy(optic.color);haloMat.color.copy(optic.color)
 spot.position.copy(contact);spot.position.z+=.061
 const sweep=smooth((brakeTime-.77)/.57)
 beamTo(0,source,source.clone().lerp(mirrorAt,sweep))
 spot.visible=sweep===1
 for(const pair of lightPipes)pair[1].visible=spot.visible
 if(spot.visible)beamTo(1,mirrorAt,mirrorAt.clone().lerp(spot.position,smooth((brakeTime-1.34)/.16)))
}
let rev=S.skyPhase,runningStart=rev
let gate=group(forge,.37,2.48,1.185)
cyl(gate,black,0,0,0,.65,.08,'z')
for(let i=-2;i<=2;i++)box(gate,steel,0,i*.186,.05,.89,.046,.056)
ring(gate,brass,0,0,.05,.606,.033)
let plume=[]
for(let j=0;j<38;j++)plume.push(ball(forge,j%2?fire:lit,0,0,0,.011+rnd()*.014))
station(1,{views:[{name:'Orrery',at:world(0,2.93,.6),az:0,el:.035,d:5.75,span:7,width:4.98},{name:'Escapement',at:world(0,1.83,1.15),az:0,el:.04,d:3.89,span:4.28,width:4.4},{name:'Tide mirror',at:world(0,.62,1.055),az:0,el:.054,d:2.49,span:1.77,width:2.63}],
note:'The transit instrument kept time for the whole works. Even the glass bears the mark of the observatory.',
status:()=>S.locked&&S.receiverCount===2?'The grip is free of the dogs.':S.seatEarned?'Both port bolts are drawn. The seat is free.':S.locked?'The stops on the Tide Mirror are withdrawn.':fits()?'Daylight through both bearings.':light(0)||light(1)?'One tooth faces metal.':'The hammer hangs between unequal pendulums.',
tick(dt){
 beat(dt)
 if(!S.locked)rev+=dt*(S.seatEarned?.55:.19)
 if(S.seatEarned){
   // The clock drive takes over the two concentric shafts once the
   // carriage is released. Keep the common centre and both journal axes.
   S.skyPhase=rev%tau
   orbits[3].rotation.x+=(rev-runningStart)*.46
   orbits[2].rotation.x-=(rev-runningStart)*.71
 }
 orbits[1].rotation.y=1.29-rev*.64
 orbits[0].rotation.x=1.01+rev*1.68
 if(transitPass.active){
   transitPass.t+=dt
   if(transitPass.t>=10.72)transitPass.active=false
 }
 conduct(transitPass.active?transitPass.t:0)
 optics(dt)
 gate.position.y+=((hot()?3.81:2.48)-gate.position.y)*(1-Math.exp(-dt*3))
 flames.intensity=hot()?31+4*sin(clock*21):6+sin(clock*9)
 plume.forEach((o,i)=>{o.visible=hot();let p=(clock*(.53+.022*i)+.213*i)%1;o.position.set(.32+sin(i*3)*(.35+.27*p),2.33+1.15*p,1.28+sin(i)*p*.26);o.scale.setScalar((1-p)*.026)})
}})
}
