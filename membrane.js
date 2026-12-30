"use strict";
// The sunshade is one sheet with a transverse tear. Each pair of hinged
// triangles shares its corner with both its neighbours and the opposing lip.
{
 const id=stations.length,X=5.35,Y=2.69,Z=-3.58,p=group(scene,X,Y,Z)
 window.shadeIndex=id;stations.push(p);p.userData.id=id;names.push('Sun shield')
 init({shadeFit:false,stitch:0,pleats:[[-2.34,0],[-.89,-.63],[-1.48,.47],[.28,-.75],[1.58,-.21],[.83,.62],[2.34,0]]})
 init({wick:S.cellFit||S.calibrated?.heat?2:0})
 const live=()=>S.era==='future'&&inSolar()&&!S.shadeFit
 const porcelain=mat(0xe3f3ef,87),slate=mat(0x183848,63),graphite=mat(0x071929,74)
 const clear=flat(0xe9fffc),mintLight=flat(0x5cffe2),ember=flat(0xff542c),sunlit=flat(0xffbd40)
 const frame=group(p),spars=[],jaws=[],filament=[]
 const abscissa=i=>(i-3)*.78
 const fixed=(i,s)=>[abscissa(i),s*(i===0||i===6?1.31:1.82),0]
 // Mitred ceramic beams with a recessed conductive strip and internal glazing.
 function beam(a,b,w,d,z,m){
   const dx=b[0]-a[0],dy=b[1]-a[1]
   const q=box(frame,m,(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy)+.035,w,d)
   q.rotation.z=Math.atan2(dy,dx)
 }
 const outline=[]
 for(let s of [1,-1]){
   for(let k=0;k<=6;k++){
     const i=s>0?k:6-k,a=fixed(i,s)
     outline.push(a)
     const brace=group(frame,a[0],a[1],.043)
     brace.rotation.z=s>0?0:pi
     box(brace,graphite,0,-.049,0,.195,.219,.173)
     box(brace,porcelain,0,-.043,.088,.143,.155,.042)
     box(brace,slate,0,-.043,.12,.08,.049,.027)
     if(i!==0&&i!==6)spars.push({i,bulb:box(brace,ember,0,-.043,.138,.055,.021,.011)})
   }
   for(let j=0;j<2;j++){
     const a=[s*(1.53+j*.114),-1.842],b=[s*(1.85-j*.247),-2.65]
     beam(a,b,.146,.34,-.19,j?slate:porcelain)
   }
   box(frame,porcelain,s*1.73,-2.609,-.18,.865,.149,.788)
   box(frame,slate,s*1.73,-2.515,-.18,.707,.064,.596)
 }
 const section=new T.Shape()
 outline.forEach(([x,y],i)=>{
   if(i===0)section.moveTo(x,y);else section.lineTo(x,y)
   let a=outline[i],b=outline[(i+1)%outline.length]
   beam(a,b,.266,.34,-.183,slate)
   beam(a,b,.198,.127,.037,porcelain)
   beam(a,b,.057,.029,.106,graphite)
   beam(a,b,.015,.018,.126,clear)
 })
 section.closePath()
 const glare=tex((c,n)=>{
   const g=c.createRadialGradient(n*.64,n*.58,n*.12,n*.64,n*.58,n*.61)
   g.addColorStop(0,'#ffffe5');g.addColorStop(.18,'#ffdd74');g.addColorStop(.69,'#ff762a');g.addColorStop(1,'#ad2c15')
   c.fillStyle=g;c.fillRect(0,0,n,n)
   for(let i=0;i<n;i+=5){c.fillStyle='#ffdc6d35';c.fillRect(0,i,n,1)}
 })
 glare.repeat.set(1/4.68,1/3.64);glare.offset.set(.5,.5)
 const back=new T.MeshBasicMaterial({map:glare,side:T.DoubleSide})
 mesh(frame,new T.ShapeGeometry(section),back,0,0,-.317)
 batch(frame,true)

 // Shared vertex buffer for the triangular film. Fold height comes from
 // the available span of each pleat, with a raised crease when it buckles.
 const N=6*2*2*9
 const film=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(3*N),3)
 const edge=new T.BufferAttribute(new Float32Array(3*N),3),stress=new T.BufferAttribute(new Float32Array(N),1)
 film.setAttribute('position',xyz);film.setAttribute('bary',edge);film.setAttribute('strain',stress)
 for(let i=0;i<N;i++)edge.setXYZ(i,i%3===0?1:0,i%3===1?1:0,i%3===2?1:0)
 // The moving highlights are reflections in the actual triangular normals.
 const foil=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{quench:{value:0}},
   vertexShader:`
   attribute vec3 bary;
   attribute float strain;
   varying vec3 facet, incident, local, tri;
   varying float heat;
   void main(){
    incident=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
    facet=mat3(modelMatrix)*normal;
    tri=bary;heat=strain;local=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
   uniform float quench;
   varying vec3 facet, incident, local, tri;
   varying float heat;
   void main(){
    vec3 n=normalize(facet);
    vec3 r=reflect(-normalize(incident),n);
    float u=dot(r,vec3(.46,.79,.39));
    float band=pow(max(0.,cos(u*7.3+1.6)),16.);
    float fres=pow(1.-abs(dot(n,normalize(incident))),2.);
    vec3 hue=.5+.5*cos(r.y*3.8+r.x*2.7+vec3(2.25,.25,-1.05));
    vec3 sky=mix(vec3(.035,.16,.31),vec3(.74,.95,1.),smoothstep(-.76,.79,u));
    vec3 pigment=mix(sky,hue,.31)+fres*vec3(.18,.35,.36)+band*vec3(.42,.49,.48);
    float chill=smoothstep(.09,.29,quench*1.1-(2.34-local.x)*.16);
    pigment=mix(pigment,vec3(.026,.094,.148)+pigment*vec3(.26,.54,.64),chill);
    float trace=local.x*72.+local.y*14.;
    pigment*=.976+.024*cos(trace);
    pigment=mix(pigment,vec3(1.,.236,.048)*(.62+.38*abs(u))+band*.47,heat*.87);
    float lip=smoothstep(.008,.012,tri.z);
    float thread=smoothstep(.005,.011,min(tri.x,tri.y));
    vec3 color=mix(vec3(.78,.992,1.),pigment,thread*.41+.59);
    color=mix(vec3(.052,.104,.161),color,lip);
    if(tri.z>.019 && tri.z<.022)color+=.24;
    gl_FragColor=vec4(color,1.);
   }`
 })
 mesh(p,film,foil,0,0,0).frustumCulled=false
 const split=Array.from({length:7},(_,i)=>i<=S.stitch||i===6?0:1)
 const bad=Array(6).fill(false),buckled=Array(7).fill(false)
 const lipSign=i=>i%2?1:-1
 function check(){
   const nodes=S.pleats
   // A reversed signed span puts the silvered face behind the next panel.
   // Stretching a long diagonal can also pull the foil off its frame.
   for(let i=0;i<6;i++){
     const [x,y]=nodes[i],[u,v]=nodes[i+1]
     bad[i]=u-x<.32||Math.hypot(u-x,v-y)>1.42
     for(let j of [i,i+1]){
       let [a,b]=nodes[j]
       if(Math.hypot(a-abscissa(j),Math.abs(b)+1.82)>2.42)bad[i]=true
     }
   }
   for(let i=0;i<=6;i++)buckled[i]=!!(bad[i-1]||bad[i])
 }
 // A tension front travels back from the shuttle dock. Keep the
 // player's seam intact in the save, including any off-centre repairs.
 let tension=S.shadeFit?1:0
 const relax=x=>{
   const u=cl(tension*1.66-(2.34-x)*.139,0,1)
   return u*u*(3-2*u)
 }
 function lip(i,s){
   const [x,y]=S.pleats[i]
   const r=relax(x)
   return [x,y*(1-.66*r)+s*split[i]*.193,i===0||i===6?.097:.12+(buckled[i]?.154:.037)+.052*(i%2)-.107*r]
 }
 let cursor=0
 function triangle(a,b,c,h){
   const dx=b[0]-a[0],dy=b[1]-a[1],area=Math.abs(dx*(c[1]-a[1])-dy*(c[0]-a[0]))
   const fold=relax((a[0]+b[0]+c[0])/3)
   const peak=(.083+.19*cl(1-area/1.63,0,1)+h*.134)*(1-.935*fold)+.107*sin(pi*fold)
   const apex=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3+peak]
   for(let v of [a,b,apex,b,c,apex,c,a,apex]){
     xyz.setXYZ(cursor,...v);stress.setX(cursor++,h)
   }
 }
 function rebuild(){
   cursor=0
   for(let s of [-1,1])for(let i=0;i<6;i++){
     const a=fixed(i,s),b=fixed(i+1,s),c=lip(i,s),d=lip(i+1,s)
     const heat=bad[i]?1:0
     if((i%2===0)===(s===1)){triangle(a,b,c,0);triangle(b,d,c,heat)}
     else{triangle(a,b,d,0);triangle(a,d,c,heat)}
   }
   xyz.needsUpdate=stress.needsUpdate=true;film.computeVertexNormals();film.computeBoundingSphere()
 }
 // Ceramic tangs are bonded into opposite faces of the torn seam. Their
 // black through-slots guide the hot filament, including in a skewed repair.
 function socket(parent,w,h,d,r,m){
   const shape=new T.Shape(),x=w*.5,y=h*.5
   shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.lineTo(x,-y+r)
   shape.lineTo(x,y-r);shape.lineTo(x-r,y);shape.lineTo(-x+r,y)
   shape.lineTo(-x,y-r);shape.lineTo(-x,-y+r);shape.closePath()
   return mesh(parent,new T.ExtrudeGeometry(shape,{depth:d,bevelSize:.008,bevelThickness:.009,bevelSegments:2}),m,0,0,0)
 }
 function tether(m,r){return cyl(p,m,0,0,0,r,1)}
 const up=V(0,1,0),arm=V()
 function join(o,a,b){
   arm.subVectors(b,a);o.scale.y=Math.max(.001,arm.length())
   o.position.copy(a).lerp(b,.5)
   if(arm.lengthSq()>.000001)o.quaternion.setFromUnitVectors(up,arm.normalize())
 }
 function eye(i){
   if(i===0||i===6)return V(abscissa(i),0,.49)
   const a=lip(i,lipSign(i))
   return V(a[0],a[1]+lipSign(i)*.028,.448+(buckled[i]?.134:0)-.237*relax(a[0]))
 }
 for(let i=1;i<=5;i++){
   const tip=group(p),stem=group(tip)
   stem.rotation.z=lipSign(i)>0?0:pi
   socket(stem,.337,.283,.046,.057,graphite)
   socket(stem,.302,.247,.024,.052,porcelain).position.z=.048
   socket(stem,.207,.109,.012,.016,graphite).position.z=.076
   const light=box(stem,ember,0,.087,.084,.15,.021,.015)
   const hinge=tether(slate,.056),strand=tether(sunlit,.015)
   jaws.push({i,tip,light,hinge,strand})
   let initial=null
   bind(tip,{id:'pleat'+i,station:id,name:'Fold anchor',kind:'plane',axis:[0,0,1],enabled:()=>live()&&i>S.stitch,
     hit:()=>eye(i).add(V(X,Y,Z+.092)).toArray(),
     get:()=>S.pleats[i][0]+S.pleats[i][1]*.97,
     start(){initial=S.pleats.map(k=>k.slice())},
     move(delta){
       if(!initial)return
       const [x,y]=initial[i]
       const dx=cl(x+delta.x,-2.035,2.035)-x,dy=cl(y+delta.y,-1.115,1.115)-y

       for(let j=Math.max(i-1,1,S.stitch+1);j<=Math.min(i+1,5);j++){
         const f=i===j?1:.28
         S.pleats[j]=[cl(initial[j][0]+dx*f,-2.035,2.035),cl(initial[j][1]+dy*f,-1.115,1.115)]
       }
       check()
     },
     end(){check();initial=null;sfx(buckled[i]?'click':'latch',2,.43)}
   })
 }
 for(let i=0;i<6;i++)filament.push(tether(mintLight,.021))
 for(let i of [0,6]){
   const q=group(frame,abscissa(i),0,.111)
   socket(q,.312,.492,.268,.074,slate)
   socket(q,.265,.284,.093,.035,porcelain).position.z=.251
   box(q,graphite,0,0,.359,.208,.117,.023)
 }
 const shuttle=group(p),lead=tether(sunlit,.027)
 socket(shuttle,.366,.174,.103,.048,graphite)
 socket(shuttle,.292,.141,.054,.044,sunlit).position.z=.106
 for(let s of [-1,1])box(shuttle,clear,.063,.032*s,.167,.119,.026,.019).rotation.z=-s*.52
 const pulse=group(shuttle,0,0,.227)
 glow(pulse,0,0,0,.61,0xffbe50)
 let start=null,lastPoint=null,origin=0,caught=false,blink=0
 // Project the recessed jaw onto the shuttle plane along the camera ray.
 const targetEye=i=>{
   const v=eye(i),from=cam.position.clone().sub(p.position)
   if(from.z>1)v.lerp(from,(.734-v.z)/(from.z-v.z))
   return v.setZ(.734)
 }
 const parked=()=>targetEye(S.stitch)
 // Sweep the shuttle through the slots. The finite filament cannot skip
 // a torn face to reach a distant slot. A missed pull retains the last weld.
 bind(shuttle,{id:'weave',station:id,name:'Fusion shuttle',kind:'plane',axis:[0,0,1],enabled:live,
    get:()=>S.stitch,
    start(){origin=S.stitch;start=parked();lastPoint=start.clone();caught=false},
    move(delta){
      if(caught||!start)return
      const point=start.clone().add(delta)
      while(S.stitch<6){
        const next=targetEye(S.stitch+1)
        const segment=point.clone().sub(lastPoint)
        const t=cl(next.clone().sub(lastPoint).dot(segment)/Math.max(.000001,segment.lengthSq()),0,1)
        if(lastPoint.clone().addScaledVector(segment,t).distanceTo(next)>.232)break
        if(bad[S.stitch]||buckled[S.stitch+1]){caught=true;blink=.42;sfx('grind',2,.46);return}
        S.stitch++;lastPoint=next
        sfx('latch',2,.49)
        if(S.stitch===6){S.shadeFit=true;sfx('chime',2,.91);return}
      }
      if(point.distanceTo(parked())>1.69){

        caught=true;blink=.42;sfx('grind',2,.52);return
      }
      lastPoint=point;shuttle.position.copy(point)
    },end(){
      // Release exactly one joint only by returning to its preceding socket.
      if(!caught&&origin>0&&origin===S.stitch&&lastPoint&&
         lastPoint.distanceTo(targetEye(origin-1))<.15&&lastPoint.distanceTo(start)>.19){
        S.stitch--;check();sfx('click',2,.48)
      }
      start=null;lastPoint=null
    }
 })
 // The heat sink comes out of the shield's return shoe. The same
 // asymmetric three capillaries and grip are visible at the cell.
 window.solarWick=parent=>{
   const g=group(parent)
   for(const side of [-1,0,1]){
     const h=side===0?.32:.23
     cyl(g,porcelain,.088*side,-h/2,0,.035,h)
     cyl(g,sunlit,.088*side,-h,0,.027,.04)
   }
   cyl(g,slate,0,0,0,.074,.372,'x')
   for(const side of [-1,1])cyl(g,clear,.17*side,0,0,.081,.031,'x')
   ring(g,sunlit,0,.093,0,.107,.026)
   return g
 }
 const nest=group(p,2.34,-.73,.24),wick=window.solarWick(nest)
 box(nest,graphite,0,-.148,0,.39,.443,.234)
 const catches=[]
 for(const side of [-1,1]){
   const latch=group(nest,side*.205,-.186,.182)
   box(latch,porcelain,0,0,0,.068,.337,.084)
   box(latch,slate,-side*.065,.116,.039,.146,.053,.114)
   catches.push(latch)
 }
 let lift=0
 bind(wick,{id:'takeWick',station:id,name:'Capillary comb',kind:'pull',axis:[0,1,0],
   enabled:()=>inSolar()&&S.shadeFit&&S.wick===0,
   get:()=>lift,set:v=>{lift=cl(v,0,.43)},
   end(cancelled){
     if(!cancelled&&lift>.355){
       S.wick=1;sfx('keeper',2,.54);announce('Capillary comb · carried')
       window.wickChase?.()
     }
     lift=0
   }})
 check();rebuild()
 const flare=light(X,Y,Z+1.55,0xff8538,0,5.7)
 station(id,{views:[{name:'Sun shield',at:[X,Y,Z+.29],el:.045,az:-.015,d:5.48,span:4.78,width:6.03}],
 rewind(){start=lastPoint=null;blink=tension=0;caught=false;check();rebuild()},
 note:'Sunlight leaks through the old shield. The seams are scorched.',
 tick(dt){
   p.visible=inSolar()
   const old=tension
   tension=S.shadeFit?Math.min(1,tension+dt*.52):0
   const released=cl(tension*5,0,1)
   wick.visible=S.wick===0
   wick.position.set(0,lift+.065*released,.184+.22*lift)
   catches.forEach((g,i)=>g.rotation.z=(i?-.93:.93)*released)
   foil.uniforms.quench.value=tension
   flare.intensity=p.visible?4.1*(1-tension):0
   if(!p.visible)return
   check()
   blink=Math.max(0,blink-dt)
   let moving=old!==tension
   for(let i=1;i<6;i++){
     const target=i<=S.stitch?0:1
     if(split[i]!==target){split[i]+=cl(target-split[i],-4.5*dt,4.5*dt);moving=true}
   }
   if(moving||drag||start||!S.shadeFit||!p.userData.closed)rebuild()
   p.userData.closed=!!S.shadeFit
   for(const {i,tip,light,hinge,strand} of jaws){
     const a=eye(i),b=V(...lip(i,lipSign(i))),c=V(...lip(i,-lipSign(i)))
     tip.position.copy(a)
     tip.rotation.x=lipSign(i)*relax(a.x)*.48
     light.material=buckled[i]?ember:i<=S.stitch?mintLight:clear
     join(hinge,b,a);join(strand,a,c)
     strand.visible=i>S.stitch
   }
   for(const {i,bulb} of spars)bulb.material=buckled[i]?ember:mintLight
   for(let i=0;i<6;i++){
     filament[i].visible=i<S.stitch
     if(i<S.stitch)join(filament[i],eye(i),eye(i+1))
   }
   if(!start||caught||S.shadeFit)shuttle.position.copy(parked())
   shuttle.rotation.z=blink*.38*sin(blink*57)
   if(S.shadeFit)shuttle.position.z-=.243*relax(2.34)
   shuttle.visible=true
   pulse.visible=tension<.44
   pulse.scale.setScalar(1+.15*sin(clock*4.1))
   lead.visible=!!start&&!caught&&!S.shadeFit
   if(lead.visible)join(lead,eye(S.stitch),shuttle.position)
   back.color.setRGB(1-.991*tension,1-.987*tension,1-.982*tension)
 }})
}
