"use strict"
// A marine instrument shed. The north wall is the measuring face of the tide clock.
{
 const frame=group(scene)
 const shell=mat(0xcac8b9),seam=mat(0x344957),sill=mat(0x177283),linework=mat(0xa1bdbc)
 const dial=mat(0x0b303b),paint=mat(0xd9d3bf),dim=flat(0xe8ede0)
 const cleat=new T.CylinderGeometry(1,1,1,6)
 function pin(p,x,y,z,r=.041){mesh(p,cleat,brass,x,y,z,r,.028,r).rotation.x=pi/2}
 function arc(p,m,x,y,z,r,t,depth,span=pi,a=0,n=42) {
   const theta=span/n,w=2*r*sin(theta/2)
   for(let i=0;i<n;i++){
     const k=a+(i+.5)*theta
     box(p,m,x+r*cos(k),y+r*sin(k),z,w+.008,t,depth).rotation.z=k+pi/2
   }
 }
 // Measure through a genuine aperture, so the distant beacon moves in
 // parallax with the deck, the astronomical rings and their graduated rim.
 const aperture=group(frame,0,4.49,-8.09)
 const profile=new T.Shape()
 profile.moveTo(-3.895,-4.55);profile.lineTo(-3.895,5.44)
 profile.lineTo(3.895,5.44);profile.lineTo(3.895,-4.55);profile.closePath()
 const hole=new T.Path()
 hole.absarc(0,0,3.179,0,tau,false);profile.holes.push(hole)
 const face=new T.ExtrudeGeometry(profile,{steps:1,depth:.16,bevelEnabled:false,curveSegments:60})
 mesh(aperture,face,shell,0,0,0)
 for(let [r,t,d,z,m] of [[3.153,.147,.48,.185,seam],[3.384,.377,.23,.247,dial],[3.583,.083,.38,.197,brass],[3.688,.125,.134,.188,sill],[3.02,.065,.066,.158,gold]]){
   arc(aperture,m,0,0,z,r,t,d,tau,0,99)
 }
 for(let j=0;j<120;j++){
   const k=tau*j/120,w=j%10===0?.301:j%5===0?.228:.084,r=3.22+w/2
   box(aperture,j%10===0?gold:cream,r*cos(k),r*sin(k),.379,w,j%10===0?.055:.023,.023).rotation.z=k
   if(j%5===0)pin(aperture,3.686*cos(k),3.686*sin(k),.271,.047)
 }
 for(let j=0;j<4;j++){
   const p=group(aperture);p.rotation.z=pi*j/2
   box(p,seam,0,2.852,.099,.042,.49,.11)
   box(p,gold,0,2.838,.16,.017,.47,.018)
   box(p,seam,0,2.603,.117,.129,.066,.083)
 }
 for(let i of [-1,1]){
   const x=3.82*i
   box(frame,seam,x,4.52,-7.842,.224,9.12,.317)
   box(frame,brass,x,4.52,-7.656,.056,9.12,.037)
   for(let y=.34;y<8.76;y+=.418)pin(frame,x,y,-7.621)
 }
 // Riveted, curved frames line the slip. The transoms are kept thin to allow
 // the sea horizon to pass behind all three rear machines.
 const radius=10.44, offset=-.74
 for(let z of [-7.88,-5.13,-2.47,.28,3,5.7,7.91]){
   const arch=group(frame,0,offset,z)
   const a=.41
   for(let [r,t,d,m] of [[radius,.34,.123,seam],[radius-.19,.072,.396,sill],[radius+.18,.081,.305,shell]]){
     arc(arch,m,0,0,0,r,t,d,pi-2*a,a,40)
   }
   for(let s of [-1,1]){
     const x=9.58*s
     box(frame,seam,x,1.89,z,.36,3.84,.24)
     box(frame,shell,x-s*.21,1.92,z,.057,3.83,.446)
     box(frame,sill,x-s*.255,.84,z,.065,1.6,.52)
     for(let y of [1.565,3.442])box(frame,brass,x,y,z,.635,.115,.562)
     rod(frame,seam,[s*9.58,2.98,z],[s*8.05,5.65,z],.049)
     rod(frame,steel,[s*9.58,3.85,z],[s*9.13,4.72,z],.081)
   }
 }
 // Curved enamelling, set behind the cross frames. Long clerestory lights
 // alternate with opaque roof plates.
 for(let j=0;j<35;j++){
   const k=.4+(pi-.8)*(j+.5)/35
   const m=(j>=13&&j<=21&&j!==17)?ice:brick
   const x=10.73*cos(k),y=offset+10.73*sin(k)
   box(frame,m,x,y,0,.735,.091,16.35).rotation.z=k+pi/2
   if(j%4===1)box(frame,brass,x-.109*cos(k),y-.109*sin(k),0,.08,.18,16.34)
 }
 for(let s of [-1,1]){
   const x=9.92*s
   box(frame,sill,x,.451,0,.15,.92,16.2)
   box(frame,brass,x,.908,0,.27,.069,16.21)
   for(let y of [1.08,2.74,3.53])box(frame,seam,x,y,0,.18,.069,16.2)
   for(let j=-7;j<=7;j++)box(frame,steel,x,2.25,j*1.098,.083,2.63,.033)
   const rear=group(frame,6.98*s,0,-7.98)
   box(rear,sill,0,.66,0,6.31,1.33,.15)
   for(let y of [1.38,4.09,6.78])box(rear,seam,0,y,0,6.28,.084,.204)
   for(let j=-2;j<=2;j++){
     box(rear,seam,j*1.122,5.03,0,.078,7.4,.158)
     box(rear,brass,j*1.122,4.1,0,.121,.18,.243)
   }
   // The old service walkways have no loose crates or false interactors.
   for(let k of [1,4.48]){
     const win=group(frame,x-s*.47,1.1,k)
     box(win,iron,0,0,0,.914,.078,3.28)
     for(let i of [-1,0,1])cyl(win,brass,-s*.404,.47,i*1.622,.041,.92)
     cyl(win,brass,-s*.404,.93,0,.048,3.27,'z')
     cyl(win,sill,-s*.404,.42,0,.024,3.27,'z')
   }
   for(let j=0;j<2;j++){
     const x1=s*(7.28+.24*j)
     // Terminate both east conduits at the last truss before Transit.
     const end=s>0?3.06:8.11
     cyl(frame,j?seam:steel,x1,6.12+j*.194,(end-8.11)/2,.099,end+8.11,'z')
     for(let z of [-7.88,-5.13,-2.47,.28,3,5.7,7.91]){
       if(z<=end)cyl(frame,brass,x1,6.12+j*.194,z,.139,.113,'z')
     }
   }
 }
 // A sliding bulkhead door and the datum rails carry the room's geometry
 // through to the starting platform.
 box(frame,brick,0,4.95,8.16,20.1,10,.23)
 for(let s of [-1,1]){
   box(frame,sill,s*.85,1.83,7.993,1.67,3.64,.121)
   box(frame,brass,s*1.752,1.82,7.905,.106,3.78,.22)
   box(frame,paint,s*.847,1.98,7.902,1.694,.116,.049)
   cyl(frame,ice,s*.85,2.76,7.925,.446,.09,'z')
   ring(frame,brass,s*.85,2.76,7.865,.458,.06)
   box(frame,green,s*5.862,1.12,7.94,8.1,2.24,.2)
   for(let i=0;i<4;i++){
     const x=s*(2.92+i*1.912)
     box(frame,seam,x,3.49,7.971,1.7,2.1,.167)
     if(s<0||!i)for(let j=0;j<15;j++)box(frame,paint,x,2.6+j*.128,7.849,1.651,.084,.134).rotation.x=.33
   }
   box(frame,black,s*3,.017,0,.365,.012,16)
   for(let i=-61;i<=61;i++)box(frame,i%6?iron:brass,s*3,.026,i*.13,.307,.014,.046)
 }
 box(frame,brass,0,3.76,7.87,3.702,.173,.221)
 for(let x of [-6.58,0,4.9,6.2]){
   const y=Math.sqrt(radius**2-x**2)+offset
   rod(frame,iron,[x,6.6,-3.95],[x,y,-5.15],.049)
   for(let s of [-1,1]){
     cyl(frame,brass,x+.22*s,5,-3.95,.177,.064,'x')
     rod(frame,steel,[x+s*.213,5,-3.95],[x,5.68,-3.95],.034)
   }
 }
 // A circular survey dial is engraved on the dry dock floor.
 const graticule=group(frame,0,.018,1);graticule.rotation.x=-pi/2
 for(let r of [2.243,2.562,2.657])arc(graticule,r>2.6?brass:shell,0,0,0,r,.024,.009,tau,0,99)
 for(let i=0;i<96;i++){
   const a=tau*i/96
   box(graticule,i%8?paint:gold,2.391*cos(a),2.391*sin(a),0,i%8?.069:.242,i%8?.021:.052,.014).rotation.z=a
 }
 // The shaft register in the rock is the only structure all three ages share.
 function prefab(raw) {
   raw.updateMatrixWorld(true)
   const g=group(hall),parts=new Map()
   g.userData.architecture=true
   raw.traverse(o=>{
     if(!o.isMesh)return
     const k=o.geometry.uuid+o.material.uuid
     if(!parts.has(k))parts.set(k,[])
     parts.get(k).push(o)
   })
   for(const list of parts.values()){
     const o=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
     list.forEach((v,i)=>o.setMatrixAt(i,v.matrixWorld))
     g.add(o)
   }
   raw.removeFromParent()
   return g
 }
 const loft=prefab(frame),yards=group(scene),floodgate=group(scene)
 const snow=mat(0xe4f1ff,12),timber=mat(0x674738,11),pine=mat(0xa67951,13),slate=mat(0x596673,7)
 const basalt=mat(0x485260)
 const tar=mat(0x201b1b,12),rope=mat(0xa68a6b,11)
 const rod8=new T.CylinderGeometry(1,1,1,8)
 function section(p,m,a,b,w,h=w,circular=false){
   const v=V(...b).sub(V(...a)),q=V(...a).addScaledVector(v,.5)
   const o=mesh(p,circular?rod8:cube,m,q.x,q.y,q.z,w,v.length(),h)
   o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
   return o
 }
 function cable(p,m,a,b,r){return section(p,m,a,b,r,r,true)}
 function frozen(x,y,z,w,h,d){
   box(yards,timber,x,y,z,w,h,d)
   box(yards,snow,x,y+h*.5+.036,z,w+.042,.076,d+.025)
 }
 const splinter=new T.ConeGeometry(1,1,6)
 // Wind scours the apron clear in the middle. Snow gathers against the
 // uprights, between the landing shoes and on the lee side of the hatch.
 const bank=new T.PlaneGeometry(2,2,20,14)
 const points=bank.attributes.position
 for(let i=0;i<points.count;i++){
   const x=points.getX(i),z=points.getY(i)
   const h=(1-x*x)*(1-z*z)*(.77+.12*sin(5*x+4*z)+.13*sin(10*z-4*x)+.04*sin(19*x+9*z))
   points.setXYZ(i,x,h-.13,-z)
 }
 points.needsUpdate=true;bank.computeVertexNormals()
 const powder=new T.MeshPhongMaterial({color:0xecf7ff,shininess:5,specular:0x384361})
 powder.map=tex((c,n)=>{
   c.fillStyle='#edf5ff';c.fillRect(0,0,n,n)
   for(let j=0;j<7700;j++){
     c.fillStyle=j%2?'#55779517':'#ffffffa6'
     c.fillRect(rnd()*n,rnd()*n,rnd()*4,.4+rnd())
   }
 },256)
 powder.bumpMap=powder.map;powder.bumpScale=.0026
 function drift(x,z,w,h,d,angle=0){
   mesh(yards,bank,powder,x,.029,z,w,h,d).rotation.y=angle
 }
 for(let s of [-1,1]){
   for(let i=0;i<19;i++){
     drift(s*(9.37+rnd()*.32),i*.92-8,.54+rnd()*.84,.22+.26*rnd(),.96+rnd(),.16*rnd())
     drift(i*1.12-10,s*(7.73+rnd()*.45),1+rnd(),.22+.26*rnd(),.8+rnd()*.66,.16*rnd())
   }
   for(let k of [-1,1]){
     drift(.808*s,1+.824*k,.427,.054,.24,.22*s)
     drift(.484*s,1+.773*k,.23,.063,.127,.53*k)
   }
 }
 for(let i=0;i<10;i++)drift(-8+i*.454,-.116+rnd()*.074,.59,.052+rnd()*.084,.22)
 for(let i=0;i<24;i++){
   const x=rnd()*15-7.5,z=rnd()*12-6
   if(Math.hypot(x,z-1)>2.05&&(x>-2.42||z>1.17||z< -4.32))drift(x,z,.65+rnd()*.55,.049+rnd()*.035,.17+rnd()*.18,.27)
 }
 // 1847. The tide gauge was cast outdoors between two scaffold towers.
 const quarry=group(yards,0,4.49,-8.16)
 for(let j=0;j<32;j++){
   const a=tau*(j+.5)/32,d=.26+.11*rnd(),h=3.179+d*.5
   box(quarry,j%3?slate:timber,h*cos(a),h*sin(a),0,.679,d,.31).rotation.z=a+pi*.5
   if(sin(a)>.25)box(quarry,snow,(h+d*.5)*cos(a),(h+d*.5)*sin(a),.012,.702,.102,.39).rotation.z=a+pi*.5
   if(j%4===0)box(quarry,pine,3.167*cos(a),3.167*sin(a),.165,.41,.1,.097).rotation.z=a
 }
 for(let s of [-1,1]){
   const x=s*3.58
   frozen(x,3.39,-8.22,.327,6.78,.407)
   for(let y of [1.24,4.35,6.04]){
     section(yards,pine,[x,y,-8.21],[s*(y>5?2.79:3.21),y+.36,-8.12],.174)
     for(let k=0;k<4;k++)box(yards,rope,x,y+.051*k,-8.20,.389,.034,.488)
   }
   // Rough bond: staggered salt-stained granite with snow on the coping.
   for(let j=0;j<5;j++)for(let k=-2;k<13;k++){
     const u=k*1.51-7.84+(j%2)*.74,y=j*.388+.195
     for(let back of [true,false]){
       if(!back&&(u< -8.35||u>8.35))continue
       let x=back?u:9.95*s,z=back?8.38*s:u,h=.57+.24*rnd()
       box(yards,rnd()<.64?slate:basalt,x,y,z,back?1.49:h,.373,back?h:1.49)
       if(j===4)box(yards,snow,x,y+.206,z,back?1.56:h+.045,.13+rnd()*.083,back?h+.045:1.56)
     }
   }
   // Tall A frames, different heights and uneven bays. Open sky above.
   const height=s<0?7.25:5.78
   for(let i=0;i<3;i++){
     const x=s*(4.06+2.2*i),z=-8.35
     section(yards,timber,[x-s*.42,0,z],[x,height+1,z],.33)
     section(yards,timber,[x+.06,0,z-2],[x,height+1,z-.52],.29)
     frozen(x,height+.22,z-.69,.26,.24,3.2)
     for(let j of [2.45,4.53,height]){
       box(yards,pine,x,j,z,.41,.28,.52)
       if(i<2)section(yards,pine,[x,j-.18,z],[x+2.16*s,j+1.84,z],.105)
     }
     cable(yards,rope,[x,height+.2,z+.72],[x,2.08,z+.61],.024)
     for(let j=0;j<5;j++){
       const h=.21+rnd()*.51
       mesh(yards,splinter,snow,x+(j-2)*.065,height-.13-h*.5,z+.74,.045,h,.041).rotation.z=pi
     }
   }
   for(let j of [2.45,4.53,height]){
     frozen(s*6.61,j,-8.12,6.03,.15,.49)
     if(j===height){
       for(let k=0;k<7;k++)box(yards,pine,s*(3.81+k*.9),j+.486,-8.19,.063,.95,.062)
       box(yards,timber,s*6.51,j+.886,-8.19,5.62,.075,.075)
     }
   }
   // Hand-driven headache ball on a timber derrick, beyond the seawall.
   const head=[s*11.8,10.84,-11.9],foot=[s*15,1,-10.5]
   section(yards,timber,foot,head,.42)
   section(yards,timber,[s*15,5,-10.5],[s*7.36,7.53,-11.9],.3)
   cable(yards,tar,head,[s*7.36,7.55,-11.9],.052)
   cable(yards,tar,head,[s*22,0,-10.5],.043)
   for(let off of [0,.115])cable(yards,tar,[s*7.36+off,7.55,-11.9],[s*7.36+off,4.04,-11.9],.023)
   frozen(s*7.36,3.81,-11.9,.38,.51,.28)
   for(let k=0;k<4;k++){
     const z=-6.36+k*4.14
     frozen(s*9.98,2.2,z,.255,4.4,.3)
     frozen(s*9.98,3.62,z+1.24,.166,.162,4.3)
     section(yards,timber,[s*9.98,.94,z],[s*9.98,3.62,z+3.36],.153)
   }
 }
 // The datum in the headland is the only surviving part of the old shed.
 // Everything around it is cast in long continuous shells. Collect all
 // surfaces of the same finish in one mesh, including the distant city.
 const winter=prefab(yards),solarium=group(hall)
 hall.add(floodgate)
 const savedSeed=seed
 seed=34137
 function canopy(root,day){
   root.userData.architecture=true
   const batches=new Map()
   function skin(m,nu,nv,point){
     let a=batches.get(m)
     if(!a){a={vert:[],index:[],uv:[]};batches.set(m,a)}
     const start=a.vert.length/3
     for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
       let u=i/nu,v=j/nv
       a.vert.push(...point(u,v));a.uv.push(u,v)
       if(i&&j){
         let k=start+i*(nv+1)+j
         a.index.push(k-nv-2,k-1,k,k,k-nv-1,k-nv-2)
       }
     }
   }
   function flush(parent){
     parent.userData.architecture=true
     for(const [m,a] of batches){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(a.vert,3))
       g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
       g.setIndex(a.index);g.computeVertexNormals()
       m.side=T.DoubleSide
       const o=mesh(parent,g,m)
       o.userData.sunshade=day&&m===silicon
       o.frustumCulled=false
     }
     batches.clear()
   }
   // Elliptic section swept in a frame parallel to the centreline.
   function vein(m,path,r,depth=r,n=32,axis=[0,0,1]){
     const ref=V(...axis)
     let p,t,b,h
     skin(m,Math.max(3,Math.round(n*(r<.15?.78:.89))),r>.15?10:5,(u,v)=>{
       if(!v){
         p=V(...path(u))
         t=V(...path(u+.0001)).sub(V(...path(u-.0001))).normalize()
         b=t.clone().cross(ref).normalize()
         h=b.clone().cross(t).normalize()
       }
       const k=tau*v
       return p.clone().addScaledVector(b,r*cos(k)).addScaledVector(h,depth*sin(k)).toArray()
     })
   }
   const enamel=mat(day?0xedddc7:0xd8f1ff,71)
   enamel.emissive.setHex(day?0x2a170e:0x18415a)
   const night=mat(day?0x3a2734:0x0b234a,85)
   const lightline=flat(day?0xffc452:0x62fff1),hot=flat(day?0xfe3f17:0xff6786)
   const lens=new T.MeshPhongMaterial({color:0x68cddd,transparent:true,opacity:.16,shininess:105,depthWrite:false})
   const silicon=mat(0xffffff,69)
   silicon.map=tex((c,n)=>{
     c.fillStyle='#746e7a';c.fillRect(0,0,n,n)
     for(let i=0;i<16;i++)for(let j=0;j<8;j++){
       let x=i*32,y=j*64
       c.fillStyle=day?(rnd()<.5?'#2e2836':'#372f41'):'#144061'
       c.fillRect(x+1,y+1,30,62)
       c.fillStyle='#aaaae12e'
       for(let k=1;k<13;k++)c.fillRect(x+2,y+5*k,28,1)
       c.fillStyle='#d7ab7e';c.fillRect(x+3,y,1,64)
     }
   })
   const facade=mat(0xffffff,37)
   facade.map=tex((c,n)=>{
     c.fillStyle=day?'#cdbba7':'#0e203f';c.fillRect(0,0,n,n)
     for(let j=0;j<72;j++)for(let i=0;i<32;i++){
       c.fillStyle=day?(rnd()<.65?'#404359':'#786052'):rnd()<.24?(rnd()<.9?'#4cfcec':'#ff649c'):'#15284c'
       c.fillRect(j*7.12,i*16,5.82,14.5)
     }
     for(let i=0;i<5;i++){
       c.fillStyle=day?'#e4d2c2':'#354a75'
       c.fillRect(0,i*108,n,5)
     }
   })
   if(!day){facade.emissiveMap=facade.map;facade.emissive.setHex(0xbaddff)}
   const cityWall=mat(day?0xe2c6a4:0x4787ab)
   // An inhabited estuary, with solar chimneys above the condenser towers.
   for(let k=0;k<63;k++){
     const a=tau*k/63+.018*sin(k*76.1),R=23+rnd()*12,x=R*sin(a),z=-R*cos(a)
     if(z<0&&Math.abs(x)<5.13)continue
     const eclipse=day&&z<0&&x<0&&x/z>.22&&x/z<.63
     const h=eclipse?3+rnd()*1.4:3.1+(k%5?11:17)*rnd(),r=.67+rnd()*1.34
     function wall(u,v,d=0){
       const a=v*tau,p=r*(1-.37*u+.15*sin(u*7+k)+d)
       return [x+p*cos(a)+u*u*1.41*cos(k),h*u-.67+.75*u*sin(a+k),z+.78*p*sin(a)]
     }
     skin(facade,9,12,wall)
     for(const q of [.93,.68,.3])skin(cityWall,1,12,(u,v)=>wall(q+.018*u,v,.032))
     for(let i=0;i<3;i++){
       const v=i/3
       skin(k%4?cityWall:lightline,9,1,(u,w)=>wall(u,v+.083*u+.023*w,.033))
     }
     if(k%3===0)skin(lightline,1,16,(u,v)=>wall(.982+.017*u,v,.027))
     skin(cityWall,1,12,(u,v)=>{
       let [a,b,c]=wall(1,v)
       return [a*(1-u)+(x+1.41*cos(k))*u,b*(1-u)+(h-.66)*u,c*(1-u)+z*u]
     })
   }
   // High-speed coastal transit sits well behind the inhabited deck.
   for(let i=0;i<2;i++){
     const p=(u,d)=>[19*sin(tau*u),3.1+i*2.5+1.65*sin(tau*u*3+i*.63)+d,17*cos(tau*u)]
     vein(cityWall,u=>p(u,0),.21,.35,108,[0,1,0])
     vein(lightline,u=>p(u,-.36),.049,.043,108,[0,1,0])
   }
   // Unbroken rim at the old survey coordinates, with two halves removed
   // in the dry landscape to expose the horizon to the collector.
   const datum=(u,r,z)=>[r*cos(u),4.49+r*sin(u),z]
   for(const [r,z,w,d,m] of [[3.41,-8.19,.294,.49,enamel],[3.13,-8.09,.099,.357,night],[3.024,-7.927,.034,.104,lightline],[3.46,-7.692,.046,.028,night]]){
     if(day){
       for(let s of [-1,1])vein(m,u=>datum(s*(.51+2.31*u)-pi*.5,r,z),w,d,40)
     }else vein(m,u=>datum(u*tau,r,z),w,d,88)
   }
   if(!day){
     // The tide pavilion is supported by two continuous bifurcating
     // shells. Slotted light guides trace the load paths over the glass.
     for(let s of [-1,1]){
       const curl=(t,z,d=0)=>[s*(10.12-6.21*t**3+.27*sin(z*.72)-d),.04+8.36*sin(1.52*t)+.488*cos(z*.77+t),z+1.15*t*t]
       skin(lens,23,46,(u,v)=>curl(u,16.9*v-8.44))
       for(let j=0;j<5;j++){
         const z=j*3.93-8.01
         const path=(u,d=0)=>curl(u,z+1.25*sin(5.1*u+j*.89),d)
         vein(enamel,u=>path(u),.27,.56,36)
         vein(night,u=>path(u,.23),.138,.34,36)
         vein(lightline,u=>path(u,.36),.045,.073,36)
         const arm=u=>curl(u*.61+.39,z+1.25*sin(5.1*(u*.61+.39)+j*.89)+u*u*3.93)
         vein(enamel,arm,.159,.27,26)
       }
       const lip=(u,y)=>[s*(4.1+1.3*cos(u*6.36)),y+.61*cos(9*u),-8.9+18*u]
       vein(enamel,u=>lip(u,8.12),.51,1.05,60,[0,1,0])
       vein(lightline,u=>lip(u,7.06),.08,.044,60,[0,1,0])
       for(let k=0;k<2;k++){
         const f=(u,d)=>[s*(3.24+7.12*u),4.4+(1-k*2)*(3.2*sin(u*2.19)+.27)+d,-8.12+.28*cos(u*4.7)]
         vein(enamel,u=>f(u,0),.31,.65)
         vein(night,u=>f(u,.29),.104,.36)
         vein(lightline,u=>f(u,.39),.043,.15)
       }
       skin(lens,22,1,(u,v)=>[s*(3+7.24*u),v*7.74,-8.19+.28*cos(u*4.7)])
     }
     for(let j=0;j<3;j++){
       const high=(u,y)=>[(4.1+j*.68)*cos(u*tau),y+j*.81+.72*sin(u*tau),-.82+(5.14+j)*sin(u*tau)]
       vein(enamel,u=>high(u,7.78),.31,.22,78,[0,1,0])
       vein(lightline,u=>high(u,7.55),.077,.036,78,[0,1,0])
     }
     for(let i=0;i<22;i++){
       const a=tau*i/22
       const suspended=(u,d)=>[cos(a)*(4.05-.984*sin(u*pi)),6.86+2.66*u+.92*sin(a*2)+d,-.88+5.1*sin(a)]
       vein(i%3?night:enamel,u=>suspended(u,0),.098,.204,18)
       vein(lightline,u=>suspended(u*.32,0),.106,.211,7)
     }
   }else{
     // The dry city runs on a field of ceramic collectors. Leaf edges
     // curl up toward the sun. Each black inner skin is a grid of cells.
     for(let s of [-1,1]){
       for(let i=0;i<6;i++){
         const z=-8.4+i*3.11
         const mast=(u,d)=>[s*(9.83+1.19*sin(pi*u)-1.96*u**3+d),-.3+u*(7.24+.47*cos(i)),z-.98*u]
         vein(enamel,u=>mast(u,0),.384,.713,27)
         vein(night,u=>mast(u,-.35),.071,.292,27)
         vein(hot,u=>mast(.54+.21*u,-.42),.038,.066,10)
         for(let j=0;j<2;j++){
           const blade=(u,v,h)=>[s*(8.19-(s<0&&i<3?2.06:4.98+.9*cos(i*.8))*u+1.69*j),
              6.65+1.18*j+.73*cos(i*.8)+1.39*u*u-.23*sin(pi*u)+.44*(v-.5)**2+h,
              z+1.68*u*u+(v-.5)*(3.5-1.65*u*u)]
           skin(silicon,16,5,(u,v)=>blade(u,v,0))
           for(let k of [0,1]){
             vein(enamel,u=>blade(u,k,0),.094,.126,21)
             vein(night,u=>blade(u,k,-.094),.028,.042,21)
           }
           vein(enamel,v=>blade(1,v,0),.11,.14,8,[1,0,0])
         }
       }
       for(let i=0;i<3;i++){
         const arch=(u,h)=>[s*(3.44+6.85*u),1.13+.52*i+u*u*(4.02+i*.63)+h,-8.36+.89*sin(pi*u)-.54*i]
         vein(enamel,u=>arch(u,0),.243,.416)
         vein(night,u=>arch(u,-.222),.061,.366)
       }
     }
     // One displaced canopy segment hangs from its surviving edge.
     flush(root)
     const damaged=group(root,3.27,7.68,-5.58)
     const panel=(u,v)=>[4.7*u,1.09*u*u+.12*sin(pi*v),3.21*v-1.62+.52*u]
     skin(silicon,24,6,panel)
     for(let v of [0,1]){
       vein(enamel,u=>panel(u,v),.09,.15)
       vein(hot,u=>[4.7*u,1.09*u*u-.091,3.21*v-1.62+.52*u],.031,.06)
     }
     for(let u of [0,.5,1])vein(enamel,v=>panel(u,v),.08,.103,8,[1,0,0])
     flush(damaged)
     damaged.rotation.z=-.588
     window.trackSolarShade=amount=>{
       damaged.rotation.z=(1-amount)*(-.588+.046*sin(clock*1.62)+.014*cos(clock*3.1))
       damaged.updateMatrixWorld(true)
     }
   }
   for(let k=0;k<4;k++){
     const p=(u,d)=>[u*21-10.5,1.15+k*1.62+.88*cos(8*u+k)+d,8.8-.4*sin(11*u)]
     vein(enamel,u=>p(u,0),.233,.45,48)
     vein(day?night:lightline,u=>p(u,.226),.044,.27,48)
   }
   // Continuous low lip around the perimeter and a tactile luminous
   // boundary strip set into the wet deck.
   for(let k=0;k<4;k++){
     const s=k%2?-1:1
     const edge=(u,y)=>k<2?[s*9.72,y,16.8*u-8.4]:[19.45*u-9.73,y,s*8.25]
     const axis=k<2?[1,0,0]:[0,0,1]
     vein(enamel,u=>edge(u,.27),.34,.37,4,axis)
     vein(day?night:lightline,u=>edge(u,.604),.052,.193,4,axis)
     skin(lens,1,1,(u,v)=>edge(u,.2+1.19*v))
   }
   flush(root)
 }
 canopy(floodgate,false)
 canopy(solarium,true)
 // A skirt of wind-carved sand beyond the solarium. It stops at the deck
 // rather than flying across the beacon and its survey opening.
 const sand=mat(0xe6ad68,4)
 sand.map=tex((g,n)=>{
   g.fillStyle='#f2dec8';g.fillRect(0,0,n,n)
   for(let j=0;j<129;j++){
     g.strokeStyle=j%2?'#fff5d336':'#95452a29'
     g.beginPath()
     for(let x=0;x<=n;x+=6)g.lineTo(x,j*4+3*cos(x*.06+j*.086)+1.41*sin(x*.147+j*.084))
     g.stroke()
   }
   for(let i=0;i<28000;i++){g.fillStyle=i%2?'#65281832':'#fff1ca6e';g.fillRect(rnd()*n,rnd()*n,rnd()*4,1)}
 })
 sand.bumpMap=sand.map;sand.bumpScale=.009
 const terrain=new T.PlaneGeometry(78,78,78,78)
 const e=terrain.attributes.position
 for(let i=0;i<e.count;i++){
   const x=e.getX(i),z=-e.getY(i),r=Math.hypot(x,z)
   const h=-1.73+.71*cos(x*.51+z*.27)+.89*cos(.46*z+.22*x+.661*sin(.8*x))+.24*sin(.51*x+.95*z)
   e.setXYZ(i,x,r<11?-2.6:Math.min(.23,h),z)
 }
 terrain.computeVertexNormals()
 mesh(solarium,terrain,sand,0,0,0)
 // One instanced set of small drifts gives the wind-blown grit at the
 // plinth and deck edge a silhouette when seen from walking height.
 const sandbank=new T.PlaneGeometry(2,2,8,6)
 const sp=sandbank.attributes.position
 for(let i=0;i<sp.count;i++){
   const x=sp.getX(i),z=sp.getY(i)
   sp.setXYZ(i,x,(1-x*x)*(1-z*z)*(.9+.1*sin(x*6+z*4))-.13,-z)
 }
 sandbank.computeVertexNormals()
 const dune=new T.InstancedMesh(sandbank,sand,70)
 const lump=new T.Object3D()
 for(let i=0;i<70;i++){
   let side=i%2?-1:1
   lump.position.set(i<36?9.58*side:18*rnd()-9,0,i<36?16*rnd()-8:side*8)
   lump.scale.set(.83+1.3*rnd(),.05+.54*rnd(),.56+1.3*rnd());lump.rotation.y=.33
   lump.updateMatrix();dune.setMatrixAt(i,lump.matrix)
 }
 solarium.add(dune)
 // Colonies of light-emitting plankton trace eddies as the floor drains.
 // All colonies share a single draw call.
 const motile=new T.BufferGeometry(),spores=[]
 for(let i=0;i<2130;i++){
   let k=rnd()*47|0
   let turn=.77*k+7.53*rnd(),d=rnd()**1.4
   spores.push(8.31*cos(k*1.76)+d*1.28*cos(turn),rnd()*tau,6.71*sin(k*5.61)+d*.305*sin(turn))
 }
 motile.setAttribute('position',new T.Float32BufferAttribute(spores,3))
 const colony=new T.Points(motile,new T.PointsMaterial({map:soft,color:0x4cffe8,size:.085,opacity:.85,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 colony.renderOrder=2
 colony.onBeforeRender=()=>{
   const p=motile.attributes.position,t=clock,level=surfaceLevel()
   colony.material.opacity=.84*cl(level*4,0,1)
   for(let j=0;j<spores.length;j+=3){
     const x=spores[j],a=spores[j+1],z=spores[j+2]
     p.array[j]=x+.21*sin(z*.73+t*.67+a*.27)
     p.array[j+1]=level+.027+.019*sin(a+t*1.31)
     p.array[j+2]=z+.092*sin(x+t*.58)
   }
   p.needsUpdate=true
 }
 floodgate.add(colony)
 seed=savedSeed
 window.architecturalAge=era=>{
   winter.visible=era==='past'
   floodgate.visible=era==='future'
   solarium.visible=era==='solar'
   loft.visible=era!=='home'&&!winter.visible&&!floodgate.visible&&!solarium.visible
 }
 window.architecturalAge('now')
 // Beyond the north face the headland carries a working range light.
 const island=group(hall,-4.7,0,-23.6)
 const rockForm=new T.DodecahedronGeometry(1)
 const rock=mat(0x4c5959),lime=mat(0xe7e5d8),signal=mat(0xb04028)
 for(let j=0;j<14;j++){
   let g=mesh(island,rockForm,rock,rnd()*6-3,-.75+rnd()*.38,rnd()*3-1.5,2.4,.86,1.72)
   g.rotation.y=rnd()*2.6
 }
 mesh(island,new T.CylinderGeometry(.548,1,6.58,26),lime,0,3.092,0)
 for(let [y,r,h,m] of [[2.61,.846,1.107,signal],[4.93,.725,.931,signal],[6.43,.963,.178,seam],[6.642,.652,.256,signal],[7.534,.708,.165,seam]])
   cyl(island,m,0,y,0,r,h)
 for(let i=0;i<6;i++){
   const a=tau*i/6
   cyl(island,seam,.581*sin(a),7.08,.581*cos(a),.031,.884)
   cyl(island,seam,.922*sin(a),6.76,.922*cos(a),.013,.47)
 }
 ring(island,seam,0,6.989,0,.922,.026,'y')
 mesh(island,new T.ConeGeometry(.721,.496,20),signal,0,7.86,0)
 batch(island)
 window.beaconLamp=cyl(scene,dim,-4.7,7.08,-23.6,.501,.734)
 const aura=add(scene,new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffcf75,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})), -4.7,7.08,-22.89)
 aura.scale.set(6.15,6.15,1)
 // The returning range light sweeps across the water once every nine seconds.
 const beam=group(scene,-4.7,7.08,-23.6)
 const cone=tex((c,n)=>{
   for(let j=0;j<n;j++){
     const x=j/n,w=n*(.034+.41*x)
     const g=c.createLinearGradient(0,n*.5-w,0,n*.5+w)
     for(let [u,v] of [[0,0],[.21,.45],[.5,1],[.79,.45],[1,0]])
       g.addColorStop(u,'rgba(255,247,188,'+v*(1-x)**2+')')
     c.fillStyle=g;c.fillRect(j,0,1,n)
   }
 },256)
 const beamMat=new T.MeshBasicMaterial({map:cone,transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false})
 const beamMesh=mesh(beam,new T.PlaneGeometry(14.6,4.3),beamMat,7.3,0,0)
 aura.onBeforeRender=()=>{
   const t=typeof clock==='number'?clock:performance.now()*.001
   const a=-t*tau/9
   beam.rotation.y=a
   beam.updateMatrixWorld(true)
   aura.material.opacity=.57+.43*Math.pow(Math.max(0,-sin(a)),8)
 }
 beamMesh.frustumCulled=false
 beamMesh.renderOrder=2
 window.lightBeacon=litNow=>{
   beam.visible=litNow
   aura.visible=litNow
   dim.color.setHex(litNow?0xffebaa:0x495760)
 }
 window.lightBeacon(false)
 window.tideHall={shell,seam,sill,linework,paint,dial,rock,lime,signal}
}
