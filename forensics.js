"use strict";
// A surviving survey of the viaduct and a warped glass negative share the
// same two-point baseline. Three independent receivers recorded the event.
{
 const id=stations.length,X=-5.35,Y=2.56,Z=-4.1,p=group(scene,X,Y,Z)
 p.visible=false;p.userData.id=id;window.archiveIndex=id
 stations.push(p);names.push('Fracture archive')
 init({negative:null})
 const ink=mat(0x111827),silver=mat(0xc1d5dc,110),opal=mat(0xf3f1df,68),blue=mat(0x294659,92)
 const iceLight=flat(0xb8f8ff),amber=flat(0xffad46),coral=flat(0xff5940),cool=flat(0x51ffd7),violet=flat(0xaa97fd)
 const body=group(p),datum=group(p,0,0,.018),glassTwin=group(p),field=group(p)
 function shell(parent,m,x,y,z,w,h,d,r){
   const a=w*.5,b=h*.5,q=new T.Shape()
   q.moveTo(-a,-b+r);q.quadraticCurveTo(-a,-b,-a+r,-b);q.lineTo(a-r,-b)
   q.quadraticCurveTo(a,-b,a,-b+r);q.lineTo(a,b-r);q.quadraticCurveTo(a,b,a-r,b)
   q.lineTo(-a+r,b);q.quadraticCurveTo(-a,b,-a,b-r);q.closePath()
   return mesh(parent,new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:2,curveSegments:7}),m,x,y,z)
 }
 function strokes(parent,m,pts,r=.013){
   return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),32,r,7,false),m)
 }
 // Cantilevered porcelain back shell on a pair of rolled, split spines.
 shell(body,blue,0,.044,-.57,4.32,3.04,.26,.61)
 shell(body,opal,0,.044,-.313,4.39,3.17,.14,.57)
 shell(body,ink,0,.044,-.17,4.22,3.02,.127,.53)
 for(const s of [-1,1]){
   const foot=group(body,s*1.32,-Y+.11,-.16)
   shell(foot,blue,0,0,-.29,1.07,.189,.63,.085)
   shell(foot,silver,0,.14,-.21,.777,.132,.489,.06)
   for(let i=0;i<2;i++){
     let q=group(body);q.scale.x=s
     strokes(q,i?blue:silver,[[1.22+i*.231,-2.34,-.15],[1.38+i*.18,-1.69,-.19],[1.93+i*.153,-1.27,-.245],[2.192+i*.109,-.25,-.17],[2.17+i*.086,.66,-.26],[1.74,1.42,-.38]],i?.079:.116)
     if(!i)strokes(q,iceLight,[[1.19,-2.29,-.036],[1.38,-1.69,-.073],[1.93,-1.27,-.129],[2.192,-.25,-.054],[2.17,.66,-.144],[1.74,1.42,-.264]],.012)
   }
   for(let j=0;j<7;j++){
     const k=(j-3)*.214
     const tab=box(body,j===0?iceLight:silver,(2.186-k*k*.164)*s,k,-.203,.305,.034,.30)
     tab.rotation.z=-s*k*.29
   }
   box(body,blue,s*1.48,-1.129,-.023,.57,.025,.035)
   for(let i=0;i<8;i++)box(body,i===0?iceLight:blue,s*(1.26+i*.065),-1.059,-.021,.014,i%3===0?.092:.043,.039)
 }
 const back=tex((c,n)=>{
   const g=c.createRadialGradient(526,436,0,494,489,641)
   g.addColorStop(0,'#173555');g.addColorStop(.73,'#111c30');g.addColorStop(1,'#060d1d')
   c.fillStyle=g;c.fillRect(0,0,n,n)
   for(let j=0;j<72;j++){
     c.fillStyle=j%6?'#9bd1ff12':'#9bd1ff34'
     c.fillRect(0,j*n/72,n,1.2);c.fillRect(j*n/72,0,1.2,n)
   }
   c.strokeStyle='#a1f7ff46';c.lineWidth=2
   for(let j=0;j<=42;j++){
     c.beginPath();c.moveTo(j*n/42,n*.78);c.lineTo(n/2+(j/42-.5)*n*4,n);c.stroke()
   }
   for(let j=0;j<12;j++)c.fillRect(0,n*(.78+.22*(j/12)**1.73),n,2)
 },1024)
 back.repeat.set(1/4.05,1/2.88);back.offset.set(.5,.5)
 shell(body,new T.MeshBasicMaterial({map:back}),0,.044,-.043,4.04,2.84,.02,.43)
 const statusPanel=group(p,0,1.281,.122)
 shell(statusPanel,ink,0,0,-.104,3.148,.338,.095,.166)
 const statusMap=tex(()=>{},1024),ctx=statusMap.image.getContext('2d')
 mesh(statusPanel,new T.PlaneGeometry(2.97,.29),new T.MeshBasicMaterial({map:statusMap}),0,0,.01)
 const lamp=box(statusPanel,violet,-1.433,0,.031,.029,.119,.024)
 const lightWell=light(X,Y+.25,Z+1.11,0x9cebff,0,4.5)
 let previous=''
 function legend(text,colour,detail){
   if(previous===text+detail)return
   previous=text+detail
   ctx.setTransform(1,0,0,10.24,0,0);ctx.clearRect(0,0,1024,100)
   ctx.fillStyle='#0a1522';ctx.fillRect(0,0,1024,100)
   ctx.fillStyle=colour;ctx.textAlign='left';ctx.font='bold 53px sans-serif'
   ctx.fillText(text,53,68,545);ctx.font='bold 38px monospace';ctx.textAlign='right';ctx.fillStyle='#d6f2ff'
   ctx.fillText(detail,974,64,350);statusMap.needsUpdate=true
 }
 // The survey is a relief model cast in a single slab. The second layer is
 // translucent. Slightly displaced copies produce long diverging lines.
 const stone=flat(0x436576),sites=flat(0x75939c),trace=flat(0xffb334)
 const layer=group(glassTwin),contrast=flat(0x8dd1ed)
 // The archive is a relief cut on the original bearing centres. Returning
 // the exposure lifts that relief through the glass. Both damaged spans
 // stay captive at their far ends while the failed footing settles.
 const west=group(datum,-1.386,0,0),middle=group(datum,.462,0,0)
 const shoe=group(datum,-.462,0,0)
 const signalArm=group(west,1.386-.841,.542,0)
 const lampGlass=flat(0x8dd1ed)
 const incidentLight=group(datum,.863,.333,.158)
 glow(incidentLight,0,0,0,1.238,0xff7225)
 const train=group(datum)
 for(let j=0;j<3;j++){
   const g=group(train,-j*.313,.197,.167)
   shell(g,j?blue:cool,0,0,0,.283,.132,.052,.039)
   for(let k=-1;k<=1;k++)box(g,j?iceLight:ink,.072*k,.006,.058,.039,.043,.014)
   if(j)box(g,silver,.156,-.048,.022,.054,.017,.026)
   for(let k of [-1,1])cyl(g,silver,k*.086,-.079,.032,.022,.048,'z')
 }
 batch(train,true)
 function viaduct(root,ghost){
   const archM=ghost?trace:stone,fine=ghost?trace:contrast,span=ghost?trace:sites
   // Preserve the registration of the flat negative. Only the physical
   // relief breaks into rigid bodies, including the rail above each arch.
   let part=root
   function piece(m,x,y,z,w,h,d=.021){return box(part,m,x-(part===root?0:part.position.x),y,z,w,h,d)}
   function edge(a,b,w,m=fine){
     const dx=b[0]-a[0],dy=b[1]-a[1]
     piece(m,(a[0]+b[0])/2,(a[1]+b[1])/2,.084,Math.hypot(dx,dy)+.009,w).rotation.z=Math.atan2(dy,dx)
   }
   for(let j=0;j<3;j++){
     if(!ghost)part=[west,middle,root][j]
     const x=(j-1)*.924
     for(let k=0;k<13;k++){
       const a=pi*(k+.5)/13
       piece(k===6?fine:archM,x+.462*cos(a),-.534+.462*sin(a),.052,.117,k===6?.149:.101,.096).rotation.z=a+pi/2
     }
   }
   for(let j=0;j<4;j++){
     if(!ghost)part=j===1?shoe:root
     const x=(j-1.5)*.924
     piece(archM,x,-.667,.029,.132,.313,.067)
     piece(span,x,-.537,.053,.187,.072,.089)
     piece(fine,x,-.821,.041,.252,.042,.083)
     piece(span,x,-.863,.028,.286,.049,.066)
   }
   for(let j=0;j<3;j++){
     if(!ghost)part=[west,middle,root][j]
     const l=[-1.572,-.462,.462][j],r=[-.462,.462,1.572][j]
     piece(archM,(l+r)/2,.007,.032,r-l,.153,.115)
     // Put the exposed rail under the wheel centres. The rear handrail
     // is further into the relief, so the two still separate at oblique views.
     if(!ghost){
       piece(fine,(l+r)/2,.084,.199,r-l,.024,.027)
       piece(archM,(l+r)/2,.051,.137,r-l,.052,.129)
     }
     for(let y of [.061,-.031,.186])piece(fine,(l+r)/2,y,y===.186?.038:.114,r-l,.018)
   }
   for(let k=-14;k<=14;k++){
     const x=k*.105
     if(!ghost)part=x<-.462?west:x<.462?middle:root
     piece(span,x,.128,.041,.013,.14)
   }
   part=root
   // Guard cabin and relays.
   piece(archM,.865,.282,.037,.53,.382,.116)
   for(let j=0;j<3;j++){
     piece(ghost?fine:lampGlass,.745+j*.125,.331,.117,.082,.133)
   }
   edge([.526,.443],[.886,.668],.064);edge([.886,.668],[1.201,.443],.064)
   piece(span,1.052,.623,.046,.113,.23,.089)
   // The semaphore is recognizable even at a large offset.
   if(!ghost)part=west
   piece(fine,-.837,.418,.098,.049,.673)
   piece(archM,-.837,.688,.044,.104,.162,.058)
   if(ghost)edge([-.841,.542],[-1.198,.387],.077)
   else{
     box(signalArm,fine,-.1785,-.0775,.084,.399,.077,.021).rotation.z=Math.atan2(.155,.357)
     cyl(signalArm,stone,0,0,.098,.071,.029,'z')
   }
   piece(fine,-.833,.796,.046,.126,.062)
   for(let k=0;k<7;k++)piece(span,-.919,.246+k*.063,.101,.123,.018)
   piece(span,-.98,.403,.076,.017,.49)
   batch(root)
 }
 viaduct(datum,false);viaduct(layer,true)
 batch(west);batch(middle)
 let exposure=S.evidence?1:0
 function projectIncident(dt,read){
   exposure=read?Math.min(1,exposure+dt*.235):0
   const u=(t,d)=>{const v=cl((exposure-t)/d,0,1);return v*v*(3-2*v)}
   const {wet,hot,late,shock}=S.incident
   // The cradle retracts, the slab rises, then the stored loads act.
   datum.position.z=.018+.226*u(.047,.156)
   const drop=wet?cl(.135+.198*(shock-1),.135,.245)*u(.218,.204):0
   shoe.position.y=-drop
   west.rotation.z=-Math.asin(drop/.924)
   middle.rotation.z=-west.rotation.z
   const slip=late?u(.201,.22):0
   signalArm.rotation.z=slip*(-1.481+.113*sin(56*exposure)*Math.exp(-3*slip))
   signalArm.children[0].material=slip>.3?coral:contrast
   incidentLight.visible=hot&&exposure>.19
   const burn=hot?u(.19,.16)*(.87+.11*sin(93*exposure)+.02*sin(163*exposure)):0
   incidentLight.children[0].material.opacity=burn
   lampGlass.color.setRGB(.267+.733*burn,.638-.481*burn,.847-.803*burn)
   const clear=!hot&&!late&&!wet
   train.visible=clear&&read&&exposure>.205
   if(train.visible)train.position.x=-.864+2.241*u(.208,.755)
 }

 const filmMaterial=new T.MeshBasicMaterial({transparent:true,color:0xffb956,opacity:.056,side:T.DoubleSide,depthWrite:false})
 mesh(layer,new T.PlaneGeometry(3.23,1.861),filmMaterial)
 for(let s of [-1,1])for(let i of [-1,1]){
   box(layer,amber,1.482*s,.921*i,.112,.244,.019,.018)
   box(layer,amber,1.592*s,.81*i,.112,.018,.23,.018)
 }
 glassTwin.position.z=.152
 // Two opposed gimbals project a direct similarity onto the negative. The
 // camera is free. The baseline rather than the viewing angle determines fit.
 const B=1.59
 const live=()=>S.era==='future'&&!!S.incident&&archiveReady()&&!S.evidence
 const N=()=>S.negative
 const place=(x,y,z)=>[X+x,Y+y,Z+z]
 const redress=()=>Math.max(...N().arms.map(([x,y],i)=>Math.hypot(x-(i?B:-B),y)))
 const up=V(0,1,0),diff=V()
 function fit(o,a,b){
   diff.subVectors(b,a);o.scale.y=Math.max(.0001,diff.length())
   o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(up,diff.normalize())
 }
 const constraints=[]
 for(let i=0;i<2;i++){
   const s=i?1:-1,lever=group(p),pad=group(lever)
   shell(pad,ink,0,0,-.11,.317,.525,.126,.14)
   shell(pad,silver,0,0,.021,.286,.463,.061,.129)
   const jawFace=shell(pad,amber,0,0,.086,.197,.324,.036,.082)
   for(let j=-1;j<=1;j++)box(pad,ink,0,.067*j,.131,.113,.021,.018)
   const stems=[]
   for(const k of [-1,1]){
     const pin=V(1.977*s,k*.949,.122)
     cyl(body,blue,...pin.toArray(),.136,.137,'z')
     cyl(body,silver,pin.x,pin.y,.199,.087,.047,'z')
     stems.push({k,pin,a:cyl(p,blue,0,0,0,.058,1),b:cyl(p,opal,0,0,0,.034,1),dot:ball(p,iceLight,0,0,0,.052)})
   }
   const anchor=()=>place(...N().arms[i],.466)
   constraints.push({lever,stems,s,jawFace})
   let ox=0,oy=0
   bind(lever,{id:i?'glassEast':'glassWest',station:id,name:i?'Eastern plate jaw':'Western plate jaw',kind:'plane',
     axis:[0,0,1],hit:anchor,origin:anchor,enabled:()=>live()&&N()?.stage===0,
     get:()=>N().arms[i][0]+N().arms[i][1],start(){[ox,oy]=N().arms[i]},
     move(d){
       N().arms[i]=[s*cl((ox+d.x)*s,1.011,1.816),cl(oy+d.y,-.782,.797)]
     },
     end(){
       if(redress()>.112){sfx('click',2,.51);return}
       N().arms=[[-B,0],[B,0]];N().stage=1;sfx('chime',2,.86)
     }})
 }
 // The projected circles are constant time-of-flight surfaces. Every
 // receiver uses a real distance to one common locus. A pair is ambiguous.
 const sources=[[-1.177,-.655],[1.177,-.655],[.029,.911]]
 const pins=sources.map(([x,y],i)=>{
   let g=group(field,x,y,.19)
   cyl(g,ink,0,0,0,.063,.04,'z')
   const o=mesh(g,new T.OctahedronGeometry(.06),[iceLight,amber,violet][i],0,0,.031)
   return o
 })
 const waves=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{matchLevel:{value:new T.Vector3()},hits:{value:sources.map(([x,y])=>V(x,y,0))},fail:{value:0}},
  vertexShader:`varying vec2 point;
    void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
    varying vec2 point;
    uniform float fail; uniform vec3 matchLevel; uniform vec3 hits[3];
    void main(){
      vec3 col=vec3(0.);
      float o=0.;
      for(int i=0;i<3;i++){
        vec2 v=point-hits[i].xy;
        float r=length(v),d=r-hits[i].z;
        float w=abs(d);

        float agreement=matchLevel[i];
        float contour=1.-smoothstep(.007,.016,w);
        float ping=agreement*.82*exp(-18.*w);
        float line=(.39+.61*agreement)*contour+.14*exp(-32.*w)+ping;
        vec3 ink=i==0?vec3(.32,.943,1.):i==1?vec3(1.,.724,.246):vec3(.858,.51,1.);
        col+=line*mix(mix(ink,vec3(1.),.52*step(.999,agreement)),vec3(1.,.217,.126),fail*.45);
        o+=line;
      }
      float mask=1.-smoothstep(1.06,1.114,abs(point.y));
      gl_FragColor=vec4(col,min(1.,o*1.33)*mask);
    }`
 })
 mesh(field,new T.PlaneGeometry(3.574,2.26),waves,0,0,.173)
 const probe=group(p),holder=group(p,0,-1.14,.26),reader=group(p)
 shell(holder,ink,0,0,-.209,.967,.363,.178,.122)
 shell(holder,blue,0,0,-.021,.803,.281,.071,.107)
 shell(holder,ink,0,0,.054,.441,.177,.022,.063)
 // Both halves of the dock light up when the sample is in the hand.
 const dockLight=flat(0xffac46)
 const bezel=ring(reader,dockLight,0,-1.055,.405,.191,.012)
 const errorAt=(i,x,y,[u,v])=>{
   const [a,b]=sources[i]
   return Math.abs(Math.hypot(x-a,y-b)-Math.hypot(u-a,v-b))
 }
 const tolerance=.138
 const mouths=[]
 for(let s of [-1,1]){
   const jaw=group(holder,s*.364,0,.104);mouths.push(jaw)
   shell(jaw,silver,0,0,0,.22,.28,.129,.056)
   box(jaw,dockLight,0,0,.131,.126,.03,.018)
 }
 const scan=group(probe)
 ring(scan,ink,0,0,.001,.175,.043);ring(scan,opal,0,0,.039,.17,.029)
 const rim=ring(scan,amber,0,0,.06,.145,.013)
 const shard=mesh(scan,new T.OctahedronGeometry(.132),cool,0,0,.05,1,1.33,.57)
 const cross=group(scan)
 for(let j=0;j<4;j++){
   const h=group(cross);h.rotation.z=pi*.5*j
   box(h,iceLight,0,.101,.057,.014,.057,.021)
 }
 const probeLens=cyl(scan,new T.MeshBasicMaterial({transparent:true,color:0xbbeeff,opacity:.109,depthWrite:false}),0,0,.008,.141,.042,'z')
 const hand=group(scan)
 shell(hand,blue,0,-.208,-.026,.231,.183,.116,.054)
 shell(hand,amber,0,-.212,.081,.178,.121,.021,.03)
 const cable=Array.from({length:14},(_,j)=>cyl(reader,j%2?silver:blue,0,0,0,.02,1))
 let slip=0,held=false,offset,deploy=.001
 const cradle=[0,-1.055]
 // Four reversible sections of a double exposure. The two styluses
 // share the same paper feed, but record different crossing loads.
 const rack=group(p,0,0,.38),pitch=.81,slot=i=>(i-1.5)*pitch
 const plates=[],edges=[]
 let pulling=null,painted=null
 function comparison(){
   const old=S.records.at(-1)
   if(!S.cycle||!old)return null
   const key=a=>a.parts.reduce((v,x)=>3*v+x,0)
   const seed=key(old)*27+key(S.incident)
   const order=[1,3,0,2]
   for(let i=3,k=seed;i>0;i--,k=Math.floor(k/(i+1))){
     const j=k%(i+1);[order[i],order[j]]=[order[j],order[i]]
   }
   if(order.filter((a,i)=>a===i).length>1)order.unshift(order.pop())
   return order.map((a,i)=>(a+1)*((1+seed%14)&(1<<i)?-1:1))
 }
 function finishRecord(){
   N().stage=3;sfx('chime',2,.96)
   window.recordEvidence()
   if(restored())releaseView={name:'signal',start:clock}
 }
 function face(root,w){
   const map=tex(()=>{},256),m=new T.MeshBasicMaterial({map})
   mesh(root,new T.PlaneGeometry(w,1.62),m,0,0,.077)
   return map
 }
 for(const s of [-1,1]){
   const g=group(rack,s*1.7,0,0)
   edges.push(face(g,.16))
 }
 for(let i=0;i<4;i++){
   const arm=group(rack),leaf=group(arm)
   shell(leaf,blue,0,0,-.058,.762,1.686,.105,.065)
   const reverse=group(leaf);reverse.rotation.x=pi
   const maps=[face(leaf,.784),face(reverse,.784)]
   for(const s of [-1,1]){
     cyl(arm,silver,s*.362,0,0,.077,.065,'x')
     for(const side of [-1,1]){
       box(leaf,silver,0,s*.807,side*.08,.68,.035,.033)
       box(leaf,blue,0,s*.799,side*.102,.28,.079,.035)
       for(let k=-1;k<=1;k++)box(leaf,amber,k*.057,s*.799,side*.123,.021,.043,.01)
     }
   }
   plates.push({arm,leaf,maps})
   const anchor=()=>place(arm.position.x,0,.45)
   bind(arm,{id:'witness'+i,station:id,name:'Reversible trace',kind:'plane',axis:[0,0,1],origin:anchor,hit:anchor,
     enabled:()=>live()&&!!N()?.plates&&N().stage===1,
     get:()=>N().plates.indexOf(i+1)-N().plates.indexOf(-i-1),
     start(){pulling={i,x:0,y:0}},
     move(d){pulling={i,x:d.x,y:d.y}},
     end(){
       if(pulling?.i!==i)return
       const {x,y}=pulling,a=N().plates,j=a.findIndex(v=>Math.abs(v)===i+1)
       pulling=null
       if(Math.abs(y)>Math.abs(x)&&Math.abs(y)>.34)a[j]*=-1
       else{
         const k=cl(j+Math.round(x/pitch),0,3)
         if(j===k)return
         ;[a[j],a[k]]=[a[k],a[j]]
       }
       sfx('latch',2,.63)
       if(a.every((v,k)=>v===k+1))finishRecord()
     }})
 }
 const stripMap=tex(()=>{},1024)
 stripMap.image.height=100
 const strip=mesh(p,new T.PlaneGeometry(3.35,.31),new T.MeshBasicMaterial({map:stripMap}),0,-1.095,.265)
 function engrave(n){
   const records=[S.records.at(S.evidence?-2:-1),S.incident]
   // Keyed joint heights keep the direction readable even on identical builds.
   function traceY(a,x,b){
     const base=[.2,.62,.32,.72,.47],i=Math.min(3,Math.floor(x)),t=x-i
     const loads=[a.shock,a.heat,a.drift,Math.max(a.shock,a.heat,a.drift)]
     const load=loads[i],h=t*t*(3-2*t)
     const strain=j=>j===0||j===4?0:.043*Math.tanh(3*(loads[j-1]-1))
     const offset=strain(i)*(1-h)+strain(i+1)*h
     return offset+base[i]*(1-h)+base[i+1]*h+b*.125+
       .138*Math.sin(pi*t)**2*Math.sin(4*pi*t)*cl(load,.35,1.65)
   }
   function draw(map,i,edge=false){
     const c=map.image.getContext('2d')
     c.setTransform(.5,0,0,.5,0,0);c.fillStyle='#081c30';c.fillRect(0,0,512,512)
     c.fillStyle='#1c4254'
     for(let k=0;k<512;k+=32){c.fillRect(0,k,512,1);c.fillRect(k,0,1,512)}
     records.forEach((a,b)=>{
       c.strokeStyle=b?'#69ffdb':'#c49aff';c.lineWidth=edge?15:9;c.beginPath()
       for(let k=0;k<=512;k+=2)c.lineTo(k,512*traceY(a,i+(edge?0:k/512),b))
       c.stroke()
     })
   }
   edges.forEach((m,k)=>{draw(m,4*k,true);m.needsUpdate=true})
   plates.forEach(({maps},i)=>{
     draw(maps[0],i)
     const c=maps[1].image.getContext('2d')
     c.save();c.translate(0,256);c.scale(1,-1);c.drawImage(maps[0].image,0,0);c.restore()
     maps.forEach(m=>m.needsUpdate=true)
   })
   const ctx=stripMap.image.getContext('2d')
   ctx.setTransform(1,0,0,1,0,0)
   ctx.fillStyle='#071929';ctx.fillRect(0,0,1024,100)
   ctx.textAlign='center';ctx.font='bold 39px monospace'
   ;['shock','heat','drift'].forEach((key,j)=>{
     const x=175+j*337
     ctx.fillStyle='#e1faff';ctx.fillText(traceNames[key],x,39)
     records.forEach((a,b)=>{
       ctx.fillStyle=b?'#69ffdb':'#c49aff'
       ctx.fillText(Math.round(a[key]*100)+'%',x+(b?71:-71),85)
     })
   })
   stripMap.needsUpdate=true
   painted=n
 }
 function articulate(n,dt){
   const fresh=painted!==n
   if(fresh){pulling=null;engrave(n)}
   const k=fresh?1:1-Math.exp(-17*dt)
   plates.forEach(({arm,leaf},i)=>{
     const j=n.plates.findIndex(v=>Math.abs(v)===i+1),d=pulling?.i===i?pulling:null
     const turn=d&&Math.abs(d.y)>Math.abs(d.x)
     const x=slot(j)+(d&&!turn?cl(d.x,-j*pitch,(3-j)*pitch):0)
     const angle=(n.plates[j]<0?pi:0)+(turn?cl(-d.y*3,-1.5,1.5):0)
     arm.position.x+=(x-arm.position.x)*k
     arm.position.z+=((d?(turn?.68:.27):0)-arm.position.z)*k
     const delta=angle-leaf.rotation.x
     leaf.rotation.x+=Math.atan2(sin(delta),cos(delta))*k
     arm.position.y=(i%2?1:-1)*2*cl((exposure-.045)*8,0,1)
   })
   rack.scale.y=1-cl((exposure-.045)*8,0,.999)
 }
 // The interchangeable instruments share the archive lift and its physical
 // coordinate frame. Only the installed cassette accepts pointer events.
 // Keep the headings engraved on the 1890 proof paper, including on refits.
 const traceNames={shock:'IMPACT',heat:'HEAT',drift:'LAG'}
 const toolsByLoad={},titles={shock:'STRUCTURAL MEMORY',heat:'CAUSAL INTERFERENCE',drift:'TEMPORAL FRACTURE'}
 function cassette(key){
   const g=group(p,0,0,.36)
   g.visible=false
   shell(g,ink,0,0,-.18,3.49,2.04,.087,.18)
   for(const s of [-1,1])box(g,silver,0,s*.991,-.058,3.12,.018,.028)
   toolsByLoad[key]={g}
   return g
 }
 function handle(o,key,index,name,loc,action){
   let start
   const anchor=()=>place(...loc(),.54)
   bind(o,{id:key+index,name,station:id,kind:'plane',hit:anchor,origin:anchor,axis:[0,0,1],
     enabled:()=>live()&&N()?.instrument===key&&N().stage===1,
     get:()=>N().work[index],start(){start=[...N().work]},
     move(d){action(start,d,false)},
     end(){
       if(!start)return
       const n=N()
       const changed=n.work.some((v,i)=>v!==start[i])
       action(start,null,true);start=null
       if(!changed)return
       if(toolsByLoad[key].done(n))finishRecord()
       else sfx('click',2,.46)
     }})
 }
 const deck=cassette('shock'),beams=[],shoes=[]
 const spanX=i=>(i-1)*1.08
 for(let i=0;i<3;i++){
   const x=spanX(i),g=group(deck,x,0,0)
   for(let k=-2;k<=2;k++)box(deck,silver,x,-.54+k*.16,.002,.69,.018,.037)
   for(const side of [-1,1])cyl(deck,blue,x+side*.29,-.39,.032,.037,.986)
   shell(g,blue,0,0,.079,.68,.145,.059,.041)
   box(g,amber,0,0,.15,.31,.078,.03)
   for(let j=-1;j<2;j++)box(g,ink,j*.069,0,.173,.019,.061,.01)
   const jack=cyl(deck,silver,x,0,.052,.071,1)
   const tips=[-1,1].map(s=>box(g,silver,s*.32,0,.161,.068,.063,.026))
   shoes.push({g,jack,tips})
   handle(g,'shock',i,'Hydraulic shoe',()=>[x,g.position.y],(a,d,end)=>{
     if(!end)N().work[i]=cl(a[i]+Math.round(d.y/.16),-2,2)
   })
 }
 for(let i=0;i<2;i++){
   const g=group(deck,(i-.5)*1.08,.46,.091)
   box(g,silver,0,0,0,1.055,.115,.08)
   box(g,blue,0,.093,0,1.055,.048,.06)
   for(let j=-3;j<=3;j++)box(g,blue,j*.134,-.119,0,.104,.118,.054).rotation.z=.22*j
   const stripe=box(g,coral,0,0,.06,.94,.035,.02)
   beams.push({g,stripe})
 }
 for(const side of [-1,1])box(deck,cool,side*1.41,.46,.14,.52,.037,.02)
 // A centre jack carries both spans. Lifting its shoe draws fluid from
 // both outside rams. A level deck must also meet the abutments.
 function pierOffset(n,i){
   const e=n.work.map((v,j)=>v-n.load[j])
   return (e[i]-(i===1?(e[0]+e[2])*.25:e[1]*.5))*.085
 }
 toolsByLoad.shock.done=n=>n.work.every((_,i)=>Math.abs(pierOffset(n,i))<.001)
 toolsByLoad.shock.tick=(n,k)=>{
   const y=i=>.46+pierOffset(n,i)
   shoes.forEach(({g,jack,tips},i)=>{
     const held=drag?.c?.id==='shock'+i
     for(const tip of tips)tip.material=held?cool:silver
     g.position.y+=(-.54+.16*n.work[i]-g.position.y)*k
     fit(jack,V(spanX(i),g.position.y,.052),V(spanX(i),y(i),.052))
   })
   beams.forEach(({g,stripe},i)=>{
     const a=y(i),b=y(i+1)
     g.position.y+=((a+b)/2-g.position.y)*k
     g.rotation.z+=(Math.atan2(b-a,1.08)-g.rotation.z)*k
     stripe.material=Math.abs(a-b)<.01?cool:coral
   })
 }
 const bench=cassette('heat'),gates=[],rays=[],colours=[violet,amber,cool]
 const lane=i=>.59*(1-i)
 function paths(bits){
   const steps=[[0,1,2]]
   bits.forEach((bit,i)=>{
     const row=steps.at(-1).slice(),j=i%2
     if(bit)[row[j],row[j+1]]=[row[j+1],row[j]]
     steps.push(row)
   })
   return steps
 }
 for(let j=0;j<3;j++){
   cyl(bench,colours[j],-1.56,lane(j),.051,.09,.113,'z')
   rays.push({out:cyl(bench,blue,1.56,lane(j),.051,.105,.113,'z'),
     lines:Array.from({length:4},()=>cyl(bench,iceLight,0,0,0,.021,1))})
 }
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.78,y=i%2?-.295:.295,g=group(bench,x,y,.133)
   for(const s of [-1,1]){
     box(g,silver,s*.206,0,0,.039,.72,.051)
     box(g,blue,0,s*.342,0,.41,.052,.046)
   }
   const prism=group(g)
   box(prism,iceLight,0,0,.03,.058,.49,.047)
   shell(g,blue,0,0,.067,.26,.211,.038,.071)
   box(g,amber,0,0,.12,.167,.064,.02)
   gates.push(prism)
   handle(g,'heat',i,'Folding prism',()=>[x,y],(a,d,end)=>{
     if(!end&&Math.abs(d.y)>.15)N().work[i]=d.y>0?1:0
   })
 }
 const outputs=[[1,2,0],[2,0,1],[2,1,0]]
 toolsByLoad.heat.done=n=>paths(n.work).at(-1).every((v,i)=>v===outputs[n.variant][i])
 toolsByLoad.heat.tick=(n,k)=>{
   const rows=paths(n.work)
   gates.forEach((g,i)=>g.rotation.z+=((n.work[i]?1:-1)*.67-g.rotation.z)*k)
   rays.forEach(({out,lines},j)=>{
     out.material=colours[outputs[n.variant][j]]
     lines.forEach((o,i)=>{
       o.material=colours[j]
       fit(o,V(-1.56+i*.78,lane(rows[i].indexOf(j)),.02+j*.021),V(-.78+i*.78,lane(rows[i+1].indexOf(j)),.02+j*.021))
     })
   })
 }
 const tracks=cassette('drift'),cars=[],railX=i=>(i-3)*.478
 for(const s of [-1,1]){
   box(tracks,silver,0,s*.22,0,3.24,.04,.049)
   for(let i=0;i<3;i++)box(tracks,s<0?cool:violet,s*(i+1)*.478,s*.68,0,.36,.068,.045)
   for(let i=0;i<3;i++){
     const g=group(tracks,0,0,.106),j=cars.length
     shell(g,blue,0,0,0,.38,.353,.071,.08)
     for(const sign of [-1,1]){
       box(g,s<0?violet:cool,0,sign*.05,.099,.138,.036,.03).rotation.z=s*sign*.71
       cyl(g,silver,sign*.115,-.163,.07,.052,.042,'z')
     }
     cars.push(g)
     handle(g,'drift',j,'Time carriage',()=>[g.position.x,0],(a,d,end)=>{
       if(end)return
       const target=a[j]+Math.round(d.x/.478),distance=Math.abs(target-a[j])
       const middle=a.indexOf((target+a[j])/2)
       const jump=distance===2&&middle>=0&&(middle<3)!==(j<3)
       N().work[j]=target>=0&&target<=6&&!a.includes(target)&&(distance===1||jump)?target:a[j]
     })
   }
 }
 toolsByLoad.drift.done=n=>n.work.every((x,j)=>j<3?x>3:x<3)
 toolsByLoad.drift.tick=(n,k)=>cars.forEach((g,j)=>{
   const dx=railX(n.work[j])-g.position.x
   g.position.x+=dx*k
   g.position.y=(j<3?1:-1)*Math.min(.5,Math.abs(dx)*.81)*(1-k)
 })
 let activeSheet
 function prepare(n){
   const seen=S.records.some(r=>r.instrument==='plates'||!r.instrument&&r.cycle>0)
   n.instrument=n.plates&&!seen?'plates':investigation(S)
   n.plates=n.instrument==='plates'?(n.plates||comparison()):null
   const a=S.incident,b=S.records.at(-1)
   if(!b)return
   n.variant=a.parts[2]
   if(n.instrument==='shock'){
     n.load=[a.shock>b.shock?2:-2,a.parts[1]-1,a.parts[0]===0?-1:1]
     n.work=[0,0,0]
   }
   if(n.instrument==='heat')n.work=[0,0,0,0]
   if(n.instrument==='drift')n.work=[0,1,2,4,5,6]
 }
 function newExposure(){
   const {shock,heat,drift}=S.incident
   // Misregistration comes from distortion of the two structural supports.
   // Heat contracts the projected span, drift shears the negative in time.
   return {cycle:S.cycle||0,stage:S.evidence?3:S.cycle>0?1:0,
     arms:S.cycle>0?[[-B,0],[B,0]]:[[-B+cl(.337*heat,.19,.56),-cl(.348*shock,.191,.68)],[B-cl(.308*shock,.209,.555),cl(.342*drift,.204,.674)]],
     sample:[...cradle],plates:null}
 }
 function locus(){
   const {shock,heat,drift}=S.incident
   const peak=Math.max(shock,heat,drift)
   if(peak<=1)return [cl(.297*(heat-drift),-.172,.172),.039,3]
   if(peak===shock)return [-.462+cl((heat-drift)*.124,-.089,.089),-.63+cl(.23*(shock-1),0,.168),0]
   if(peak===heat)return [.839+cl((shock-drift)*.155,-.087,.087),.297+cl(.233*(heat-1),0,.168),1]
   return [-.872+cl((heat-shock)*.139,-.09,.09),.526+cl(.156*(drift-1),0,.161),2]
 }
 const moved=()=>Math.hypot(N().sample[0],N().sample[1]-cradle[1])
 function probeAnchor(){
   const [x,y]=N().sample
   return place(x,y,.324)
 }
 bind(probe,{id:'echoProbe',station:id,name:'Time-of-flight sampler',kind:'plane',axis:[0,0,1],hit:probeAnchor,origin:probeAnchor,
   enabled:()=>live()&&!N()?.plates&&!toolsByLoad[N()?.instrument]&&N()?.stage>0&&N()?.stage<3,
   get:()=>N().sample[0]+N().sample[1],
   start(){held=true;offset=[...N().sample]},
   move(d){
     if(!held)return
     N().sample=[cl(offset[0]+d.x,-1.371,1.371),cl(offset[1]+d.y,-1.055,.965)]
   },
   end(){
     if(!held)return
     held=false
     if(Math.hypot(N().sample[0]-offset[0],N().sample[1]-offset[1])<.008)return
     if(N().stage===1&&moved()>.169){
       const [x,y]=N().sample
       const point=locus()
       if(sources.every((_,i)=>errorAt(i,x,y,point)<tolerance)){
         N().stage=2;sfx('latch',2,.98)
       }else{
         slip=.32;sfx('click',2,.34)
       }
     }else if(N().stage===2&&Math.abs(N().sample[0])<.31&&moved()<.32){
       N().sample=[...cradle];finishRecord()
     }
   }})
 batch(body,true)
 // Keep the recorder clear of both the sampler cradle and the exposure
 // strip. A seated recorder remains in its socket throughout playback.
 const datumReader=group(p,-1.96,-1.21,.38)
 shell(datumReader,blue,0,0,-.21,.65,.47,.19,.096)
 for(const s of [-1,1])box(datumReader,silver,.201*s,0,0,.063,.48,.135)
 const datumSlot=group(datumReader)
 cyl(datumSlot,ink,0,-.13,.034,.157,.17)
 const datumRim=ring(datumSlot,iceLight,0,-.047,.034,.145,.014,'y')
 const datumDrum=group(datumReader)
 cyl(datumDrum,opal,0,0,0,.109,.46)
 for(let j=-2;j<=2;j++)cyl(datumDrum,j%2?iceLight:silver,0,j*.082,0,.133,.041)
 ring(datumDrum,amber,0,.287,0,.093,.029)
 let seating=0
 bind([datumSlot,datumDrum],{station:id,id:'fitDatum',name:'Pressure recorder',kind:'pull',axis:[0,-1,0],
   enabled:()=>inFlood()&&S.datumPlug===1&&!S.evidence,
   hit:()=>(datumDrum.visible?datumDrum:datumSlot).getWorldPosition(V()).toArray(),get:()=>seating,
   set:v=>{seating=cl(v,0,.32)},
   end:cancel=>{
     if(!cancel&&seating>.24){S.datumPlug=2;sfx('latch',0);announce('Pressure recorder · seated')}
     seating=0
   }})
 const flash=group(probe)
 glow(flash,0,0,.108,.817,0xffc062)
 station(id,{
   views:[{name:'Archive',at:[X,Y,Z],el:.07,az:0,d:4.2,span:3.32,width:4.86}],
   note:'The survey glass preserves the bridge as it stood on the morning of the crossing.',
   rewind(){S.negative=null;slip=exposure=0;held=false;deploy=.001;previous=''},
   tick(dt){
     p.visible=S.era==='future'&&!!S.incident
     lightWell.intensity=0
     if(!p.visible)return
     if(!N()||N().cycle!==(S.cycle||0))S.negative=newExposure()
     datumReader.visible=inFlood()
     datumDrum.visible=S.datumPlug===2||S.datumPlug===1&&focus===id
     datumDrum.position.y=S.datumPlug===2?.08:.4-seating
     datumRim.material=S.datumPlug===2?cool:iceLight
     const n=N(),ready=archiveReady()
     if(!n.instrument){
       if(n.stage===1&&S.cycle)prepare(n)
       else n.instrument=n.plates?'plates':'survey'
     }
     if(ready&&n.instrument==='known'&&!S.evidence){
       n.stage=3
       window.recordEvidence()
       faceReturn()
     }
     const stage=n.stage,tool=toolsByLoad[n.instrument]
     const point=locus(),[x,y,kind]=point
     // A previously analysed crossing has no new motion to demonstrate.
     if(n.instrument==='known'&&stage===3)exposure=1
     projectIncident(dt,stage===3)
     lightWell.intensity=ready?3.75:.64
     slip=Math.max(0,slip-dt)
     const before=n.arms[0],after=n.arms[1]
     const dx=after[0]-before[0],dy=after[1]-before[1]
     glassTwin.position.x=(before[0]+after[0])*.5;glassTwin.position.y=(before[1]+after[1])*.5
     glassTwin.rotation.z=Math.atan2(dy,dx)
     glassTwin.scale.setScalar(Math.hypot(dx,dy)/(2*B))
     glassTwin.visible=ready&&stage===0
     const movement=1-Math.exp(-dt*8)
     deploy+=(Number(stage>0)-deploy)*movement
     constraints.forEach(({lever,stems,s,jawFace},i)=>{
       const [x,y]=n.arms[i]
       jawFace.material=Math.hypot(x-s*B,y)<=.112?iceLight:amber
       lever.position.set(x+deploy*.341*s,y,.335-deploy*.06)
       lever.rotation.z=glassTwin.rotation.z
       for(const {k,pin,a,b,dot} of stems){
         const apex=lever.position.clone().add(V(0,k*.139,-.02))
         dot.position.copy(pin).lerp(apex,.449)
         fit(a,pin,dot.position);fit(b,dot.position,apex)
       }
     })
     for(const t of Object.values(toolsByLoad)){
       t.g.visible=t===tool&&ready&&exposure<.17
       if(t.g.visible){
         t.g.scale.y=1-cl((exposure-.045)*8,0,.999)
         t.tick(n,activeSheet===n?1-Math.exp(-16*dt):1)
         activeSheet=n
       }
     }
     strip.visible=!!n.plates&&ready
     if(strip.visible&&painted!==n&&stage===3)engrave(n)
     rack.visible=!!n.plates&&ready&&exposure<.17
     holder.visible=ready&&!tool&&!n.plates
     if(rack.visible)articulate(n,dt)
     field.visible=!tool&&!n.plates&&(stage===1||stage===2)
     let matches=0
     waves.uniforms.fail.value=slip/.32
     for(let i=0;i<3;i++){
       const v=waves.uniforms.hits.value[i];v.z=Math.hypot(x-v.x,y-v.y)
       const err=errorAt(i,n.sample[0],n.sample[1],point),locked=err<tolerance
       if(locked)matches++
       const level=locked?1:.8*cl(1-(err-tolerance)/.58,0,1)
       waves.uniforms.matchLevel.value.setComponent(i,level)
       pins[i].rotation.y=i+level*pi*.5
       pins[i].scale.setScalar(1+.72*level)
     }
     if(!ready)legend('ARCHIVE','#948aa8','OFFLINE')
     else if(!stage)legend('VIADUCT   /   1890','#ffa63d',redress()<.112?'IN REGISTER':'OFFSET '+Math.ceil(redress()*100))
     else if(stage===1&&tool)legend(titles[n.instrument],'#81fff3',traceNames[n.instrument])
     else if(stage===1&&n.plates)legend('PASSAGE   /   '+S.cycle+'   →   '+(S.cycle+1),'#bda2ff','DOUBLE EXPOSURE')
     else if(stage===1)legend('03.17   /   ECHO','#9befff',matches+' / 3 IN PHASE')
     else if(stage===2)legend('SAMPLE   /   03.17','#ffb649','UNRECORDED')
     else {
       // The sampler follows the strongest echo, but playback shows every fault.
       const {wet,hot,late}=S.incident
       const damage=wet&&hot?'FRACTURE + FIRE':wet&&late?'FRACTURE + DRIFT':hot&&late?'FIRE + DRIFT':
         ['FOOTING FRACTURE','RELAY FIRE','SIGNAL DRIFT','SPAN INTACT'][kind]
       legend(damage,'#73ffd4','ARCHIVED')
     }
     bezel.visible=stage===2
     const proximity=cl(1-moved()/1.42,0,1)
     dockLight.color.setHex(stage===3?0x73ffd4:stage===2?0xffb649:0xb8f8ff)
     if(stage===2)dockLight.color.multiplyScalar(.29+.71*proximity)
     bezel.scale.setScalar(1+.48*(1-proximity))
     lamp.material=!ready?violet:stage===3?cool:stage===1?iceLight:amber
     mouths.forEach((o,i)=>o.position.x=(i?1:-1)*(.286+.159*deploy-.183*cl(exposure/.12,0,1)))
     const [u,v]=n.sample
     reader.visible=field.visible
     probe.visible=field.visible||!tool&&!n.plates&&stage===3&&exposure<.16
     probe.position.set(u,v,.314-.695*cl(exposure/.16,0,1))
     rim.material=slip?coral:stage===3?cool:amber
     shard.material=stage===3?cool:amber
     cross.visible=stage===1;flash.visible=stage===3;shard.visible=stage>=2
     shard.rotation.y=clock*1.53
     if(probe.visible){
       let a=V(0,-1.14,.227)
       for(let i=0;i<cable.length;i++){
         const r=(i+1)/cable.length,b=V(u*r+.137*sin(pi*r),-1.14+(v+.956)*r,.227+.081*r)
         fit(cable[i],a,b);a=b
       }
     }
   }
 })
}
