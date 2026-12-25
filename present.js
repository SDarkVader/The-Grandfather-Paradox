"use strict";
// Meridian Viaduct. 03.16.57 on the service pier, facing the opening span.
{
 const id=stations.length,desk=group(scene),site=group(scene)
 desk.userData.id=id;stations.push(desk);names.push('Meridian viaduct')
 window.presentIndex=id
 // Keep scenery out of the grip raycaster so the platform itself accepts footsteps.
 desk.visible=site.visible=false
 window.presentFloor=(x,z)=>Math.abs(x)<8.54&&z>=1.42&&z<=7.34&&!(Math.abs(x)<.94&&Math.abs(z-2.765)<.64)&&
    !(Math.abs(Math.abs(x)-4.72)<.29&&z<1.73)&&!(Math.abs(x)>4.83&&z>6.22)
 const seed0=seed
 const sea=mat(0x152e3c,90),tar=mat(0x0d1923),slab=mat(0x7a8389),porc=mat(0xe6ece9),silver=mat(0x9eb0b7,106),slate=mat(0x244352),
  stripe=mat(0xe6ac38),orange=mat(0xde4b20),paint=mat(0x097379),rubber=mat(0x10191c),salmon=mat(0xbd413b),
  warm=flat(0xffe8a8),cool=flat(0xc8f4ff),scarlet=flat(0xff3522),lemon=flat(0xffcc54),safe=flat(0x50ffd5),smoke=flat(0x243843)
 const scenery=group(site),platform=group(site),dock=group(site)
 const smooth=x=>{x=cl(x,0,1);return x*x*(3-2*x)}
 function beam(p,a,b,w,h,m){
   const from=V(...a),to=V(...b),mid=from.clone().lerp(to,.5),o=box(p,m,...mid.toArray(),w,from.distanceTo(to),h)
   o.quaternion.setFromUnitVectors(V(0,1,0),to.sub(from).normalize())
   return o
 }
 function plate(p,x,y,z,w,h,draw,size=512){
   const map=tex((ctx,n)=>{ctx.scale(n/1000,n/h*w/1000);draw(ctx,1000,1000*h/w)},size)
   return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 }
 function type(c,text,x,y,height,color,max=980,align='left'){
   c.fillStyle=color;c.font='bold '+height+'px sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y,max)
 }
 function vent(p,x,y,z,w,h,material){
   for(let i=-2;i<=2;i++)box(p,material,x,y+i*h*.2,z,w,h*.095,.014)
 }

 // Wind and the light beneath the bridge. The near water carries the point
 // of impact from the failing central bearing rather than a screen overlay.
 const waterMat=new T.ShaderMaterial({
   uniforms:{tm:{value:0},fall:{value:0},blaze:{value:0}},
   vertexShader:`uniform float tm;uniform float fall;varying vec3 world;
   void main(){
     vec3 a=position;
     float d=length(a.xz-vec2(0.,-6.4));
     a.y+=.053*sin(2.61*a.z+tm*.99)+.031*sin(2.96*a.x+tm*1.36);
     a.y+=fall*.35*sin(6.*d-tm*7.)*exp(-.13*d);
     world=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);
   }`,
   fragmentShader:`varying vec3 world;
   uniform float tm;uniform float blaze;
   float hash(vec2 p){return fract(sin(dot(p,vec2(89.39,68.14)))*31807.181);}
   float noise(vec2 p){
     vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 i=floor(p);
     return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
   }
   void main(){
     vec2 p=world.xz;
     float a=noise(p*vec2(.86,8.)+vec2(tm*.8,tm*.4)),b=noise(p*vec2(2.4,16.)-tm*.4);
     float h=.67*a+.33*b;
     float glint=smoothstep(.49,.74,h);
     vec3 approach=normalize(cameraPosition-world);
     float sun=pow(max(0.,dot(approach,normalize(vec3(-.373,0.,1.)))),24.);
     vec3 color=mix(vec3(.008,.048,.088),vec3(.16,.21,.31),glint)*(.5+max(0.,-world.z)*.061);
     color+=vec3(1.,.43,.15)*sun*glint;
     color+=vec3(1.,.251,.031)*blaze*(.16+glint)/(1.+.26*dot(p-vec2(0.,-5.7),p-vec2(0.,-5.7)));
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`})
 const waterGeo=new T.PlaneGeometry(75,48,114,92)
 waterGeo.rotateX(-pi/2);waterGeo.translate(0,-1.6,-17)
 mesh(site,waterGeo,waterMat,0,0,0)
 // Port cranes, aviation lights and stacks of container flats on both banks.
 for(let side of [-1,1]){
   const quay=group(dock,side*17,-1.72,-18.1)
   box(quay,slab,0,.87,-5,19,1.74,14)
   for(let i=0;i<19;i++){
     const x=-8+16*rnd(),z=-4*rnd(),m=[sea,slate,paint,salmon,stripe][i%5]
     const levels=1+Math.floor(rnd()*3)
     for(let k=0;k<levels;k++){
       box(quay,m,x,2.22+k,z,2.8,.97,1.09)
       for(let q=0;q<11;q++)box(quay,m,x-1.21+.242*q,2.23+k,z+.554,.047,.87,.05)
     }
   }
   for(let q=0;q<2;q++){
     const crane=group(quay,side*(q*7.3-6.2),1.75,-4.1+q*3.6)
     crane.scale.setScalar(q?1.2:.94)
     for(let t of [-1,1]){
       beam(crane,[1.7*t,0,0],[t*.65,5,0],.28,.41,slate)
       beam(crane,[.75*t,5.2,0],[0,9.4,0],.17,.21,slate)
     }
     box(crane,orange,0,5.3,0,3.6,1.3,1.6);box(crane,tar,0,5.42,.801,3.55,.46,.035)
     const tip=-side*5.8
     beam(crane,[2*side,5.94,0],[tip,8.62,0],.34,.45,slate)
     rod(crane,slate,[0,9.52,0],[tip,8.62,0],.046)
     rod(crane,slate,[2*side,5.94,0],[0,9.52,0],.05)
     rod(crane,tar,[tip,8.62,0],[tip,5.63,0],.023)
     box(crane,orange,tip,5.52,0,.312,.246,.23)
     ball(crane,scarlet,0,9.54,0,.075)
   }
 }
 batch(dock,true)

 // Weatherproof inspection pier. The edges of the canopy frame the crossing.
 const paving=tex((c,n)=>{
   c.fillStyle='#708491';c.fillRect(0,0,n,n)
   for(let i=0;i<14200;i++){
     c.fillStyle=i%2?'#2226371f':'#ffffff1c'
     c.fillRect(rnd()*n,rnd()*n,.3+3*rnd(),.2+2*rnd())
   }
   for(let i=0;i<4;i++){
     c.fillStyle='#263139';c.fillRect(i*n/4,0,2,n);c.fillRect(0,i*n/4,n,2)
     c.fillStyle='#e7ffff7a';c.fillRect(i*n/4+2,0,1,n);c.fillRect(0,i*n/4+2,n,1)
   }
 })
 paving.repeat.set(4,2)
 const stone=new T.MeshPhongMaterial({map:paving,bumpMap:paving,bumpScale:.015,shininess:36})
 box(platform,stone,0,-.2,5,18,.42,8)
 box(platform,sea,0,-.55,4.97,18.17,.34,8.17)
 box(platform,stripe,0,.018,1.37,18,.015,.141)
 box(platform,porc,0,.018,1.54,18,.017,.036)
 for(let i=-9;i<=9;i++){
   box(platform,tar,i,.447,1.1,.048,.875,.042)
   box(platform,silver,i,.52,1.116,.014,1.04,.01)
 }
 for(let h of [.39,.82])cyl(platform,silver,0,h,1.1,.019,18,'x')
 box(platform,sea,0,4.81,5.2,18.7,.23,8.53)
 for(let x=-9;x<=9;x+=3){
   for(let h of [-1,1])box(platform,slab,x+h*.6,4.664,5.1,1.14,.068,8.1)
   box(platform,cool,x,4.62,5.18,.055,.044,7.63)
 }
 for(let s of [-1,1]){
   for(let z of [1.34,7.9]){
     box(platform,sea,s*4.72,2.34,z,.264,4.68,.292)
     box(platform,silver,s*4.72,2.36,z+.16,.173,4.61,.037)
     box(platform,orange,s*4.72,1.62,z,.319,.52,.344)
     box(platform,tar,s*4.72,.21,z,.42,.42,.48)
     for(let k of [-1,1])beam(platform,[s*4.72,3.34,z],[s*4.72+k*1.63,4.6,z],.165,.165,sea)
   }
   // Vinyl bench, tubular stainless base.
   for(let j=-2;j<3;j++){
     box(platform,slate,s*6.67+j*.644,.468,6.93,.601,.122,.679)
     box(platform,slate,s*6.67+j*.644,.866,7.31,.601,.831,.134).rotation.x=.18
   }
   for(let j of [-1,1]){
     box(platform,silver,s*6.67+j,.23,6.93,.104,.46,.56)
     box(platform,silver,s*6.67+j,.401,6.93,.68,.068,.382)
   }
   for(let z of [1.34,7.86]){
     box(platform,sea,s*8.79,2.14,z,.372,4.32,.42)
     box(platform,slate,s*8.79,2.76,z,.38,.386,.46)
   }
 }
 for(let i=-9;i<=9;i++){
   box(platform,i%3?slab:sea,i,2.26,8.36,.988,4.54,.216)
   box(platform,sea,i,1.7,8.22,.99,.251,.083)
 }
 const board=group(platform,0,3.98,1.432)
 for(let s of [-1,1])box(board,silver,s*1.49,.43,0,.041,.67,.04)
 box(board,tar,0,0,0,4.02,.631,.164)
 plate(board,0,0,.09,3.898,.517,(c,w,h)=>{
   c.fillStyle='#0b2029';c.fillRect(0,0,w,h)
   c.fillStyle='#ec663b';c.fillRect(0,0,h,h)
   type(c,'M',h/2,h*.535,93,'#fffbed',110,'center')
   type(c,'MERIDIAN',171,h*.52,73,'#f3f4e2',392)
   type(c,'EAST  VIADUCT',977,h*.527,43,'#a8bac0',381,'right')
 },1024)
 for(let i of [-1,1]){
   const side=group(platform,i*7.02,2.23,1.217)
   box(side,sea,0,0,0,2.52,.71,.17)
   plate(side,0,0,.09,2.415,.588,(c,w,h)=>{
     c.fillStyle='#0a212c';c.fillRect(0,0,w,h)
     type(c,i<0?'01    North pier':'02    Anchorage',39,h*.51,106,'#e6eff0',925)
   })
 }
 batch(platform,true)

 // Viaduct halves hinge about their end bearings. The deck, ties and live
 // conduit travel as one rigid piece. The old pier below can fail separately.
 const Z=-6.64,Y=1.07,L=6.4,spans=[],signals=[]
 function section(center,len){
   const beamwork=group(center)
   box(beamwork,sea,0,-.417,0,len,.419,2.661)
   for(let s of [-1,1]){
     box(beamwork,silver,0,-.038,s*.687,len,.084,.083)
     for(let h of [-.235,-.614])box(beamwork,slate,0,h,s*1.39,len,.067,.186)
     const n=Math.round(len/.492)
     for(let j=0;j<n;j++){
       const x=(j+.5)*len/n-len*.5
       box(beamwork,slate,x,-.414,s*1.364,.056,.447,.065).rotation.z=j%2?.804:-.804
       if(s<0)box(beamwork,tar,x,-.15,0,.18,.14,2.236)
     }
   }
   cyl(beamwork,orange,0,-.439,1.465,.052,len,'x')
   batch(beamwork,true)
 }
 for(let s of [-1,1]){
   const span=group(site,s*L,Y,Z)
   spans.push({span,s})
   section(group(span,-s*L/2),L)
   section(group(site,s*(L+9.65),Y,Z),19.3)
   for(let j=0;j<4;j++){
     const x=s*(L+j*5.41)
     box(scenery,slab,x,-1.17,Z,1.088,3.057,2.94)
     box(scenery,sea,x,.309,Z,1.651,.226,3.17)
     box(scenery,porc,x,-.124,Z+1.49,.554,.189,.07)
     if(j%2===0){
       const mast=group(scenery,x,0,Z-1.516)
       box(mast,slate,0,2.94,0,.143,6.55,.143)
       box(mast,slate,0,5.75,1.23,.119,.121,2.9)
       rod(mast,slate,[0,5.033,0],[0,5.75,1.519],.044)
       cyl(mast,tar,0,5.554,1.415,.082,.37)
       for(let k=0;k<4;k++)cyl(mast,slab,0,5.45+k*.08,1.415,.114,.041)
     }
   }
   const head=group(site,s*3.52,1.1,Z+1.623)
   box(head,silver,0,.941,0,.099,2.909,.095)
   box(head,tar,0,1.848,.036,.429,1.071,.28)
   const bulbs=[]
   for(let k=0;k<3;k++){
     box(head,tar,0,2.341-k*.308,.26,.319,.058,.353).rotation.x=.19
     const b=cyl(head,tar,0,2.164-k*.307,.212,.137,.144,'z')
     const aura=group(head,0,2.164-k*.307,.319)
     glow(aura,0,0,0,1.13,[0xff3214,0xffc02b,0x73ffca][k])
     bulbs.push({b,aura})
   }
   plate(head,0,1.148,.161,.395,.172,(c,w,h)=>{
     c.fillStyle='#eeeecc';c.fillRect(0,0,w,h)
     type(c,s<0?'M 03':'M 17',500,h*.545,327,'#0a1b2a',925,'center')
   },128)
   signals.push({head,bulbs,s})
 }
 const pier=group(site,0,0,Z)
 box(pier,slab,0,-1.08,0,1.225,2.756,2.968)
 box(pier,tar,0,.358,0,1.74,.131,3.176)
 for(let i=-1;i<=1;i++)box(pier,stripe,i*.41,-.043,1.51,.187,.427,.028).rotation.z=.376
 const wires=[]
 for(let s of [-1,1]){
   rod(scenery,tar,[s*6.4,5.33,Z],[s*25,5.33,Z],.022)
   const wire=group(site,s*L,5.33,Z)
   box(wire,tar,-s*L/2,0,0,L,.032,.033)
   wires.push({s,wire})
 }
 for(let i=-18;i<19;i++){
   if(Math.abs(i)<7)continue
   box(scenery,i%3?warm:cool,i,.086,Z+1.577,.089,.084,.083)
 }
 batch(scenery,true)

 // Articulated two-car coastal unit. The profile has a raked cab, bevelled
 // roof, traction cabinets, insulated pantograph and independent bogies.
 function unit(maintenance=false,coach=false){
   const cab=group(site,0,Y,Z),g=group(cab),width=maintenance?5.1:7.82
   const livery=maintenance?stripe:paint,tone=maintenance?salmon:porc
   const profile=new T.Shape()
   profile.moveTo(-width,.509)
   for(const [x,y] of [[-.14,.509],[.032,.715],[.032,1.43],[-.371,2.381],[-.664,2.557],[-width+.19,2.557],[-width,2.409]])profile.lineTo(x,y)
   profile.closePath()
   mesh(g,new T.ExtrudeGeometry(profile,{depth:2.01,bevelThickness:.119,bevelSegments:3,bevelSize:.079}),tone,0,0,-1.005)
   box(g,livery,-width*.5,.749,0,width+.119,.321,2.294)
   box(g,rubber,-width*.51,.462,0,width-.29,.206,1.95)
   box(g,tar,-width*.5,2.71,0,width-1.64,.183,1.53)
   for(let side of [-1,1]){
     const w=width-1.41
     box(g,livery,-width/2-.27,2.366,side*1.124,w+.51,.147,.033)
     box(g,tar,-width/2-.23,1.821,side*1.121,w+.61,.71,.047)
     box(g,slate,-width/2-.251,.515,side*1.096,w,.142,.094)
     const n=maintenance?5:8
     for(let i=0;i<n;i++){
       const x=-width+.39+(i+.5)*w/n
       if(i===1||i===n-2){
         box(g,livery,x,1.561,side*1.17,.775,1.708,.059)
         box(g,tar,x,1.562,side*1.21,.028,1.671,.032)
         for(let j of [-1,1])box(g,smoke,x+.181*j,1.832,side*1.214,.249,.49,.039)
       }else{
         box(g,i===0||i===5?sea:warm,x,1.846,side*1.155,.619,.513,.046)
         if(!maintenance&&!coach&&i===5&&side===1){
           // The passenger's folded ticket sits on the dark window sill.
           const paper=group(g,x,1.711,1.212)
           for(const s of [-1,1]){
             const fold=new T.BufferGeometry()
             fold.setAttribute('position',new T.Float32BufferAttribute([
               0,0,0, .149*s,0,0, .235*s,.117,.026,
               0,0,0, .235*s,.117,.026, 0,.079,.052,
               0,.079,.052, .104*s,.096,.034, 0,.239,0],3))
             fold.computeVertexNormals();mesh(paper,fold,new T.MeshBasicMaterial({side:T.DoubleSide,color:s<0?0xffdbaa:0xffffff}),0,0,0)
           }
         }
         box(g,tar,x-.076,1.834,side*1.19,.022,.528,.012)
         box(g,slate,x,1.632,side*1.185,.641,.076,.025)
       }
     }
     for(let k=1;k<=3;k++)box(g,slate,-k*.11-.131,1.892,side*1.14,.085,.862,.031).rotation.z=.399
   }
   box(g,sea,-.028,1.886,0,.22,.881,2.117).rotation.z=.399
   box(g,tar,.106,1.188,0,.091,.451,2.034)
   for(let t of [-1,1]){
     const light=group(g,.188,1.196,.803*t)
     cyl(light,coach?scarlet:cool,0,0,0,.115,.065,'x')
     glow(light,.14,0,.07,1.34,coach?0xff3511:0xddf7ff)
   }
   for(let k=0;k<2;k++){
     const x=k?-width+1.04:-1.18
     box(g,slate,x,.349,0,1.37,.182,1.86)
     for(let s of [-1,1]){
       cyl(g,tar,x+s*.443,.271,0,.286,1.74,'z')
       cyl(g,slab,x+s*.443,.271,.888,.175,.074,'z')
       cyl(g,rubber,x+s*.443,.271,.934,.094,.031,'z')
     }
   }
   for(let j=-3;j<=3;j++)box(g,silver,-width*.5+j*.138,2.806,0,.043,.052,1.411)
   if(!maintenance&&!coach){
     for(let z of [-.517,.517]){
       beam(g,[-5,2.812,z],[-3.96,3.612,z],.043,.054,sea)
       beam(g,[-3.96,3.612,z],[-5.195,4.171,z],.043,.054,sea)
     }
     box(g,tar,-5.202,4.211,0,.072,.064,1.64)
   }
   if(!maintenance)plate(g,-3.64,1.101,1.156,1.11,.29,(c,w,h)=>{
     c.fillStyle='#dddcd4';c.fillRect(0,0,w,h)
     type(c,'M   COAST',500,h*.53,177,'#135465',907,'center')
   },256)
   batch(g,true)
   if(maintenance)g.rotation.y=pi
   return cab
 }
 const train=unit(),tail=unit(false,true),shunter=unit(true)
 const arc=group(site,0,0,Z+1.41)
 const burn=add(arc,new T.PointLight(0xff5214,0,9,1.6),0,2.44,0)
 const impact=add(site,new T.PointLight(0xffe0aa,0,15,1.7),0,2.5,-4.1)
 const fumes=[]
 for(let j=0;j<36;j++){
   const m=new T.SpriteMaterial({map:soft,transparent:true,color:j<12?0xff7620:0x33293b,depthWrite:false,blending:j<12?T.AdditiveBlending:T.NormalBlending})
   const p=add(arc,new T.Sprite(m))
   fumes.push({p,seed:rnd(),i:j})
 }
 const bits=[],debris=group(site)
 for(let i=0;i<68;i++){
   const x=(rnd()-.5)*2,z=(rnd()-.5)*2
   const o=box(debris,lemon,0,0,0,.036,.13,.036)
   bits.push({o,x,z,r:rnd(),s:rnd(),pitch:rnd()*tau})
 }
 // The tide recorder physically holds the last few seconds open. An
 // incomplete pull lets the crossing wind back as the brake settles.
 const recorder=group(desk,0,0,2.74),shell=group(recorder)
 box(shell,tar,0,.009,0,1.432,.091,.648)
 for(let s of [-1,1]){
   box(shell,slate,.515*s,.338,0,.115,.624,.345)
   box(shell,silver,.515*s,.351,.189,.062,.608,.044)
 }
 box(shell,tar,0,.927,0,1.437,.818,.45)
 box(shell,slate,0,1.316,0,1.46,.098,.471)
 box(shell,silver,0,.954,.237,1.304,.697,.036)
 box(shell,sea,0,.954,.26,1.249,.639,.028)
 for(let s of [-1,1]){
   box(shell,slate,.68*s,.933,0,.133,.839,.515)
   for(let r of [-1,1])cyl(shell,silver,.68*s,.926+.298*r,.262,.034,.036,'z')
   box(shell,orange,.679*s,.87,.273,.115,.086,.018)
 }
 box(shell,tar,-.231,1.122,.287,.682,.193,.071)
 const clockFace=plate(shell,-.231,1.12,.33,.634,.162,()=>{})
 function readout(t){
   const c=clockFace.material.map.image.getContext('2d'),n=c.canvas.width
   c.setTransform(n/1000,0,0,n*.634/.162/1000,0,0)
   c.fillStyle='#011722';c.fillRect(0,0,1000,257)
   const seconds=57+Math.floor(t)
   type(c,S.witnessed&&S.outcome==='saved'?'LINE CLEAR':'03'+(t%1<.71?':':' ')+(seconds<60?'16':'17')+':'+String(seconds%60).padStart(2,'0'),499,138,211,S.witnessed&&S.outcome==='saved'?'#6cecc5':'#ffca59',946,'center')
   clockFace.material.map.needsUpdate=true
 }
 const hatch=group(recorder,-.217,.967,.318)
 box(shell,tar,-.218,.848,.295,.661,.345,.053)
 vent(shell,-.217,.845,.317,.55,.25,slate)
 const strip=group(hatch)
 box(strip,silver,0,0,0,.535,.254,.054)
 const tickets=['1890','1847'].map(year=>{
 const paper=group(strip)
 plate(paper,0,0,.03,.496,.209,(c,w,h)=>{
   c.fillStyle='#0e414e';c.fillRect(0,0,w,h)
   type(c,year,461,h*.55,312,'#ffefd0',699,'center')
   c.fillStyle='#ffdd92';c.beginPath();c.moveTo(830,216);c.lineTo(890,102);c.lineTo(954,216);c.fill()
 },256)
 return paper
 })
 box(strip,safe,0,.132,0,.522,.033,.068)
 const returnLight=group(strip);glow(returnLight,0,.142,.051,.784,0x5affe8)
 const handle=group(recorder,.368,.938,.316),brake=group(handle)
 for(let s of [-1,1]){
   cyl(shell,tar,.367+.146*s,.938,.293,.128,.044,'x')
   cyl(handle,silver,.15*s,0,0,.091,.068,'x')
   box(brake,silver,.147*s,.124,0,.043,.29,.079)
 }
 box(shell,tar,.378,.935,.297,.413,.618,.027)
 for(let i of [-1,1])box(shell,silver,.365+.174*i,.936,.328,.013,.555,.016)
 box(brake,orange,0,.261,0,.446,.112,.143)
 for(let j of [-1,0,1])box(brake,porc,.109*j,.26,.074,.044,.106,.012).rotation.z=-.34
 plate(shell,.368,1.307,.248,.511,.083,(c,w,h)=>{
   c.fillStyle='#132433';c.fillRect(0,0,w,h)
   type(c,'TIME  BRAKE',500,h*.54,119,'#fff4d1',938,'center')
 },256)
 plate(shell,.366,.744,.318,.147,.16,(c,w,h)=>{
   c.fillStyle='#0c171d';c.fillRect(0,0,w,h);c.strokeStyle='#ffcc65';c.lineWidth=131
   c.beginPath();c.moveTo(150,367);c.lineTo(500,775);c.lineTo(850,367);c.stroke()
 },128)
 batch(shell,true)
 let stroke=0,live=false,held=false,t=0,lift=0,printed=0,lastRead=-1,lastCycle=-1
 const complete=9
 window.crossingInMotion=()=>S.era==='home'&&live
 window.finishCrossing=()=>{if(window.crossingInMotion()){stroke=.51;t=complete}}
 const attached=()=>S.era==='home'&&!S.witnessed&&!live
 bind(brake,{id:'timeBrake',name:'Time brake',station:id,kind:'pull',axis:[0,-1,0],
   get:()=>stroke,
   hit:()=>[.368,.938+.261*cos(stroke/.51*2.89),3.08+.261*sin(stroke/.51*2.89)],
   enabled:attached,
   start(){held=true;sfx('click',4,.69)},
   set(value){stroke=cl(value,0,.51)},
   end(){
     held=false
     if(stroke>.371){live=true;sfx('horn',-1,.96)}
     else sfx('latch',4,.58)
   }
 })
 bind(strip,{id:'returnStrip',name:'Return record',station:id,kind:'pull',axis:[0,1,0],
   enabled:()=>S.era==='home'&&S.witnessed&&S.outcome!=='saved'&&printed>.79,
   get:()=>lift,set(v){lift=cl(v,0,.415)},
   end(){if(lift>.344){sfx('latch',4,.87);window.rebuild()}lift=0}
 })
 function rewind(){
   stroke=lift=t=printed=0;live=held=false;lastRead=-1
   if(S.witnessed){stroke=.51;t=complete;printed=1}
 }
 const damage=new T.MeshBasicMaterial({color:0x331516})
 const splinter=group(pier,0,.241,1.497)
 for(let i=0;i<8;i++){
   const d=.105*sin(i*3.6)
   beam(splinter,[d,-i*.162,0],[.105*sin((i+1)*3.6),-(i+1)*.162,0],.028,.018,damage)
 }
 const furnace=group(site,0,0,0)
 const flareMat=new T.SpriteMaterial({map:soft,color:0xff6915,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 const lightFlare=add(furnace,new T.Sprite(flareMat),0,2.6,Z+1.5)
 lightFlare.scale.setScalar(5)
 station(id,{
   views:[],rewind,
   note:'The service pier recorder stopped at 03.17. The windows of the first carriage are still lit.',
   tick(dt){
     const home=S.era==='home'
     desk.visible=site.visible=home
     if(!home){lastCycle=-1;return}
     if(lastCycle!==S.cycle){lastCycle=S.cycle;rewind()}
     const hit=S.incident||{},wet=hit.shock>1,hot=hit.heat>1,signal=hit.drift>1,fail=wet||hot||signal
     const lastT=t
     tickets[1].visible=!!(hit.hot&&hit.wet&&!S.pastFixed)
     tickets[0].visible=!tickets[1].visible
     if(S.witnessed){stroke=.51;t=complete}
     else if(!live){
       if(!held)stroke=Math.max(0,stroke-dt*.89)
       t=stroke*3.8
     }else{
       stroke=cl(stroke+dt*2.2,0,.51)
       t=Math.min(complete,t+dt)
       if(t===complete){live=false;window.observeNow();sfx('latch',4,.65)}
     }
     window.crossingBeat=live?(t>=3?2:1):0
     handle.rotation.x=stroke/.51*2.89
     hatch.visible=!!S.witnessed&&S.outcome!=='saved'
     printed=cl(printed+dt*(S.witnessed?2.73:-4),0,1)
     hatch.position.y=.659+.202*smooth(printed)+lift
     hatch.position.z=.323+.106*smooth(printed)+lift*.124
     returnLight.scale.setScalar(1+.154*sin(clock*4))
     if(Math.floor(t*3)!==lastRead){readout(t);lastRead=Math.floor(t*3)}
     const crossed=a=>lastT<a&&a<=t
     if(live){
       if(crossed(2.1))sfx('bell',-1,.86)
       if(crossed(2.46))sfx('strike',5,.84)
       if(fail&&crossed(2.75))sfx('bell',-1,.8)
       if(crossed(3.02))sfx(fail?'heavy':'strike',4,.95)
       if(crossed(3.09)&&signal)sfx('grind',4,.79)
       if(crossed(3.28)&&wet)sfx('crack',4,.98)
       if(crossed(3.6)&&hot)sfx('hiss',4,.93)
       if(crossed(4.09)&&wet)sfx('surge',4,.97)
       if(crossed(4.64)&&fail)sfx('strike',4,.71)
       if(!fail){
         for(let i=0;i<6;i++)if(crossed(3.51+i*.36))sfx('strike',5,.41)
         if(crossed(6.4))sfx('horn',-1,.74)
       }
     }
     // Dynamic loads arrive at the old pier at t=3. Its two deck ends drop
     // on distinct paths. Cars follow the rail pitch until they foul the gap.
     const clockTime=t+(S.witnessed?clock*.83:0)
     const after=Math.max(0,t-3),crash=fail?smooth(after/.79):0
     const drop=wet?smooth(after/(1.45/cl(hit.shock,1,1.57))):0
     const blaze=hot?smooth(after*1.36):0
     const blow=signal?smooth(after*3.54):0
     const progress=t<=3?(-6.6+t*1.77+t*t*.1433333333):fail?-.135*blow+.652*smooth(after/.44)*(1-blow):2.63*after+.27*after*after
     // Same load envelope as the deflection of the two deck ends.
     const flex=Math.exp(-Math.abs(progress*.37))*(hit.shock||.7)
     soundState.bridgeLoad=live?flex*(1-crash):0
     soundState.railX=progress-2.7
     soundState.train=live?(fail?1-crash:1-smooth((t-5.3)/2.46)):0
     const jitter=fail?.086*sin(31*after)*Math.exp(-2.4*after):0
     const bend=.408*drop,central=1.32*drop
     for(const {span,s} of spans){
       span.rotation.z=s*bend
       span.position.y=Y-.049*flex+jitter
     }
     for(const {wire,s} of wires){
       wire.rotation.z=s*(bend*.6+blaze*.371)
       wire.scale.x=1/Math.max(.72,cos(wire.rotation.z))
     }
     pier.position.y=-2*central
     pier.rotation.z=.39*drop
     splinter.visible=wet
     splinter.scale.x=1+drop*1.06
     const burnLead=.93*blaze+.26*blow
     train.position.set(progress,Y-2.47*drop+jitter+.141*blow,Z+.42*crash)
     train.rotation.z=-bend+.051*blow
     train.rotation.x=burnLead*.14-.17*blow
     train.rotation.y=-.162*blow
     tail.position.x=progress-8.31+blow*.17
     tail.position.y=Y-.17*blow
     tail.rotation.z=.022*blow
     shunter.visible=signal
     shunter.position.set(-Math.min(progress,0)+.304*blow,Y+.317*blow-2.55*drop,Z-.23*blow)
     shunter.rotation.z=bend-.097*blow
     shunter.rotation.x=-blow*.21
     shunter.rotation.y=-.19*blow
     for(let {head,s,bulbs} of signals){
       head.rotation.z=s*bend*1.58
       head.position.y=1.1-drop*1.19
       const state=fail&&t>3?0:t<1?1:s<0||signal?2:0
       for(let [i,{b,aura}] of bulbs.entries()){
         b.material=i===state?[scarlet,lemon,safe][i]:tar
         aura.visible=state===i;aura.scale.setScalar(1+.12*sin(clock*6))
       }
     }
     // Different matter leaves the break as sprays, burning insulation or fragments.
     const intensity=cl(Math.max(hit.heat||.7,hit.shock||.7,hit.drift||.7),1,1.59)
     const burst=fail?Math.max(0,1-2.75*after)*Number(after>0):0
     debris.visible=fail&&after>0
     if(debris.visible)for(const {o,x,z,r,s,pitch} of bits){
       const life=after-r*.49
       const ash=hot&&life>1.3
       const v=ash?(clockTime+r*2.2)%1.6:life
       const water=wet&&(!hot||s>.43)
       o.material=ash?lemon:water?cool:s<.51?lemon:smoke
       o.visible=v>=0&&v<(ash?1.6:1.48)&&(!ash||!water)
       o.scale.set(.034,.128,.03).multiplyScalar(.39+r*.96)
       o.position.set(x*(.12+v*2.65),ash?1.89+v*2.94:
         (water?.09:2.53)+v*(2.47+4*s)*intensity-4.91*v*v,Z+1.66+z*v*2.3)
       o.rotation.z=pitch+x*v*4.49
     }
     waterMat.uniforms.tm.value=clockTime
     waterMat.uniforms.fall.value=drop*(1-smooth((after-1.4)*.4))
     waterMat.uniforms.blaze.value=blaze
     arc.visible=furnace.visible=blaze>.001
     burn.intensity=blaze*(32+8*sin(clock*18))
     impact.intensity=burst*113
     if(arc.visible){
       lightFlare.material.opacity=blaze*(.49+.114*sin(clock*19))
       for(let {p,seed,i} of fumes){
         const flame=i<12
         const k=(clock*(flame?.74:.218)+seed)%1
         const y=(flame?2.6:6.8)*k
         p.position.set(sin(i*2.731)*(.823+k*.55)+k*k*(flame?.37:2.317),1.317-.794*drop+y,sin(i*27)*.57)
         p.material.opacity=blaze*(1-k)*(flame?1:.845)
         p.scale.set((flame?1.57:2.34)*(1+k),flame?2.78:2.67+k*2.42,1)
       }
     }
   }
 })
 seed=seed0
}
