"use strict";
{
  // Water displaced from the basin must be recovered after the crossing.
  const id=stations.length, X=-5.78,Z=-2.58, p=group(scene,X,0,Z)
  window.tideIndex=id
  stations.push(p);p.userData.id=id;names.push('Tide works')
  const world=(x,y,z)=>[X+x,y,Z+z],sea=group(scene),future=group(p),past=group(p)
  const frameF=group(future),frameP=group(past),rocks=group(past)
  const nickel=mat(0xbddee6,90),navy=mat(0x103342),white=mat(0xd1ede6),copper=mat(0xaa633b),enamel=mat(0xba4320),leather=mat(0x63402c)
  const frost=mat(0xb8e5f1,83), blueInk=mat(0x106f8f),flowLine=flat(0x7cf9fd),pips=flat(0xffc976),chalk=flat(0xe3fffa)
  const liquid=new T.MeshPhongMaterial({color:0x117a92,emissive:0x054052,specular:0x93eafe,shininess:81,transparent:true,opacity:.78,depthWrite:false})
  const pane=new T.MeshPhongMaterial({color:0x7ad6ea,specular:0xffffff,transparent:true,opacity:.136,depthWrite:false})
  const tomorrow=()=>S.era==='future'&&inFlood(),yesterday=()=>S.era==='past'
  init({futureDry:false,pastFixed:false,pastWater:0,
        ramLift:0,ramVel:0,spill:0,sluice:0,iceSplit:false,lampRaft:0,returnWater:0,basinLevel:0})
  function part(o,era,options){
    bind(o,{station:id,axis:[0,0,1],kind:'turn',enabled:()=>era===future?tomorrow()&&!S.futureDry:yesterday()&&!S.pastFixed,...options})
  }
  function cock(parent,x,y,z,r,material){
    let gate=group(parent,x,y,z)
    cyl(parent,black,x,y,z-.061,r+.076,.134,'z')
    ring(parent,material,x,y,z+.021,r+.042,.034)
    cyl(gate,material,0,0,.055,r,.098,'z')
    box(gate,navy,0,0,.11,.158,r*1.92,.033)
    box(gate,flowLine,0,0,.134,.073,r*1.89,.012)
    for(let s of [-1,1]){
      cyl(gate,nickel,s*.137,0,.09,.036,.12,'z')
      cyl(gate,black,s*.137,0,.154,.022,.006,'z')
    }
    cyl(gate,enamel,0,r+.055,.069,.066,.205)
    ball(gate,enamel,0,r+.179,.072,.109)
    return gate
  }
  let bump=0
  function stop(){if(!bump){sfx('strike',0,.76);bump=.29}}
  function clicks(x,y){if(Math.floor(3*x)!==Math.floor(3*y))sfx('ratchet',0,.35)}
  // A shallow wind field and intersecting caustics leave depth cues at the
  // floor joints. The high-water line remains on the pillars after drainage.
  const ripples=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0}},
    vertexShader:`
      varying vec3 at; uniform float t;
      void main(){
        vec3 v=position;
        v.z=.017*sin(v.x*2.3+t)*cos(v.y*1.8-t*.9)+.011*sin(v.x*2.2+v.y*3.+t*1.2);
        at=(modelMatrix*vec4(v,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
      }`,
    fragmentShader:`
      varying vec3 at;uniform float t;
      void main(){
       vec2 q=at.xz;
       float a=sin(q.x*6.1+sin(q.y*3.+t)+.66*t)+sin(q.y*8.8+.81*t+sin(3.*q.x+t));
       float line=1.-smoothstep(0.,.18,abs(a));
       float sheen=max(0.,cos(q.x*2.45+sin(q.y*4.1+t)+a*.51));
       float l=pow(sheen,7.)*.4+line*.3;
       float bank=1.-smoothstep(0.,.073,abs(length(q-vec2(0.,1.))-2.16-.018*a));
       vec3 c=mix(vec3(.012,.09,.124),vec3(.18,.52,.63),l+bank);
       gl_FragColor=vec4(c,.61+.27*l);
       #include <colorspace_fragment>
      }`
  })
  const flood=mesh(sea,new T.PlaneGeometry(20.1,16.3,48,38),ripples,0,1,0)
  flood.rotation.x=-pi/2
  const wrecks=[]
  // Wafer-thin fragments of the fractured field above the flood.
  for(let i=0;i<12;i++){
    const f=group(sea,cos(1.9*i)*(2.6+i*.41),1,sin(1.9*i)*5.8)
    wrecks.push(f)
    mesh(f,new T.CylinderGeometry(.38,.404,.031,6),navy)
    for(let k=0;k<5;k++){
      const a=k*tau/6,b=(k+1)*tau/6
      rod(f,k%2?nickel:flowLine,[.38*cos(a),.032,.38*sin(a)],[.38*cos(b),.032,.38*sin(b)],.014)
    }
  }
  // Future • two levitated pole pieces pinch the necks of a compliant bladder.
  // Incompressibility couples the travel of the floating yoke to both tanks.
  init({fieldL:1.14,fieldR:1.14,throat:0})
  const porcelain=mat(0xe2f6f7,85),obsidian=mat(0x081d2a,102),pearl=mat(0x9fbecb,88)
  porcelain.emissive.setHex(0x263739)
  const feedLight=flat(0x344657),optical=flat(0x79fffb)
  const wells=mat(0x02457c,67),gel=mat(0x0476ab,114)
  wells.emissive.setHex(0x032c4f);gel.emissive.setHex(0x033858)
  const shell=new T.MeshPhongMaterial({color:0xb5ecff,opacity:.21,transparent:true,depthWrite:false,shininess:100,specular:0xf7ffff})
  function form(root,m,x,y,z,w,h,d,r){
    const a=w*.5,b=h*.5,sh=new T.Shape()
    sh.moveTo(a-r,-b);sh.lineTo(-a+r,-b);sh.quadraticCurveTo(-a,-b,-a,-b+r)
    sh.lineTo(-a,b-r);sh.quadraticCurveTo(-a,b,-a+r,b);sh.lineTo(a-r,b)
    sh.quadraticCurveTo(a,b,a,b-r);sh.lineTo(a,-b+r);sh.quadraticCurveTo(a,-b,a-r,-b)
    const g=new T.ExtrudeGeometry(sh,{depth:d,bevelSegments:3,bevelThickness:.022,bevelSize:.019,curveSegments:9})
    g.translate(0,0,-d*.5)
    return mesh(root,g,m,x,y,z)
  }
  function filament(g,m,coords,r){
    const spine=new T.CatmullRomCurve3(coords.map(t=>V(...t)))
    return mesh(g,new T.TubeGeometry(spine,38,r,8,false),m,0,0,0)
  }
  const lumenY=1.839,rf=.542,top=1.14,throwY=.755
  form(frameF,obsidian,0,.718,-.34,3.24,1.801,.466,.489)
  form(frameF,porcelain,0,2.072,-.271,4.23,2.808,.384,.543)
  form(frameF,pearl,0,2.064,-.048,4.116,2.702,.061,.495)
  form(frameF,obsidian,0,2.07,.023,3.994,2.588,.098,.438)
  // The same optical bench grid is etched behind the flexible pump.
  const backing=tex((g,n)=>{
    g.fillStyle='#081c2a';g.fillRect(0,0,n,n)
    g.strokeStyle='#73bbc228';g.lineWidth=1
    for(let i=0;i<24;i++){
      g.beginPath();g.moveTo(n*i/24,0);g.lineTo(n*i/24,n);g.stroke()
      g.beginPath();g.moveTo(0,n*i/24);g.lineTo(n,n*i/24);g.stroke()
    }
    g.fillStyle='#b5e2ed';g.font='bold 15px monospace';g.fillText('03 / TRANSFER',35,41)
    g.fillStyle='#5c9baa';g.font='12px monospace';g.fillText('ΔV  •  0.50',35,60)
  })
  mesh(frameF,new T.PlaneGeometry(2.77,2.535),new T.MeshBasicMaterial({map:backing}),0,2.069,.105)
  for(let s of [-1,1]){
    form(frameF,pearl,1.34*s,.356,-.129,.31,.926,.32,.131)
    form(frameF,navy,1.34*s,.349,.057,.226,.829,.12,.094)
    for(let j=0;j<6;j++)box(frameF,obsidian,2.059*s,1.57+j*.185,-.025,.159,.091,.123)
    for(let j=0;j<4;j++)box(frameF,pearl,1.34*s,.096+j*.132,.139,.196,.048,.016)
  }
  const lead=[[2,3.4,0],[1.59,3.441,.16],[1.26,3.205,.19],[.82,3.164,.19],[.193,3.164,.19]]
  filament(frameF,navy,lead,.079)
  filament(frameF,feedLight,lead.map(([x,y,z])=>[x,y,z+.071]),.029)
  form(frameF,porcelain,0,3.164,.18,.589,.169,.102,.076)
  form(frameF,feedLight,0,3.164,.266,.438,.051,.013,.023)
  for(let x of [-.108,0,.108])box(frameF,obsidian,x,3.164,.294,.017,.096,.026)
  const reservoirs=[],fields=[],neckLights=[]
  init({primed:false,receiver:0})
  const tailPipe=group(future),socket=group(future,2.329,1.18,.29)
  const siphonTube=cyl(tailPipe,navy,0,0,0,.089,1),siphonCore=cyl(tailPipe,optical,0,0,0,.032,1)
  const magnet=flat(0x385569)
  for(let j of [-1,1]){
    box(socket,pearl,.275*j,0,0,.066,.526,.178)
    box(socket,magnet,.27*j,.02,.116,.032,.367,.037)
  }
  box(socket,pearl,0,-.198,0,.609,.081,.158)
  for(let j=0;j<3;j++)for(let side of [-1,1])box(socket,magnet,.051*side,.055+j*.1,.109,.136,.031,.021).rotation.z=side*.57
  const offsets=()=>[.674*S.receiver,-1.217*S.receiver,.296*S.receiver]
  function dry(){
    if(S.pastWater>.998&&S.throat<.004&&!S.futureDry){
      S.pastWater=1;S.throat=0;S.futureDry=true;sfx('chime',0,.78)
    }
  }
  let blocked=0,flowA=0,flowB=0,settled=0
  function pulseFailure(){if(blocked<=0)sfx('click',0,.45);blocked=.48}
  const reach=(i,a)=>[i*(1.448-rf*cos(a)),lumenY+.051+rf*sin(a)]
  for(let s of [-1,1]){
    const x=s*1.645
    const unit=group(future),can=group(unit,x,2.011,.216)
    form(can,porcelain,0,0,-.054,.662,2.304,.095,.318)
    form(can,navy,0,0,.009,.568,2.198,.054,.282)
    cyl(can,shell,0,0,.176,.247,1.824)
    for(let j of [-1,1]){
      const collar=ball(can,porcelain,0,j*.87,.152,.265)
      collar.scale.y=.141
      cyl(can,obsidian,0,j*.792,.176,.266,.069)
      cyl(can,feedLight,0,j*.741,.176,.251,.021)
      for(let i=0;i<9;i++)box(can,i%4?nickel:chalk,j*.191,-.66+i*.165,.354,i%4?.025:.067,.013,.017)
    }
    const waterColumn=cyl(unit,wells,x,2.011,.382,.223,1.45)
    const surface=cyl(unit,optical,x,2.701,.382,.225,.019)
    const bubbles=Array.from({length:8},()=>ball(unit,optical,x,2,.49,.009))
    reservoirs.push({s,waterColumn,surface,bubbles,unit})
    if(s>0){
      const clip=group(can,.24,.58,.233)
      box(clip,magnet,0,0,0,.112,.334,.102)
      box(clip,porcelain,-.091,.117,0,.171,.073,.114)
      box(clip,porcelain,-.091,-.117,0,.171,.073,.114)
      part(unit,future,{id:'receiver',kind:'pull',axis:[.54,-.976,.237],name:'Suspended receiver',
        hit:()=>world(1.874+.674*S.receiver,2.59-1.217*S.receiver,.468+.296*S.receiver),get:()=>S.receiver*1.247,
        set:v=>{if(!S.primed){pulseFailure();return}S.receiver=cl(v/1.247,0,1)},
        end(){S.receiver=S.receiver>.81?1:0;sfx('latch',0,.74)}})
      box(frameF,pearl,1.643,2.011,.289,.35,.034,.059)
    }
    // Recessed field emitters echo the curve swept by each contact shoe.
    const orbit=Array.from({length:12},(_,j)=>[...reach(s,j*top/11),.14])
    filament(frameF,navy,orbit,.106);filament(frameF,feedLight,orbit,.013)
    for(let i=0;i<11;i++){
      let a=top*i/10,[x,y]=reach(s,a)
      const m=box(frameF,i===0||i===10?porcelain:pearl,x,y,.254,.101,.012,.022)
      m.rotation.z=-s*a
    }
    const key=s<0?'fieldL':'fieldR'
    const jaw=group(future)
    form(jaw,porcelain,0,.081,0,.343,.267,.24,.102)
    form(jaw,obsidian,0,.081,.141,.266,.177,.041,.074)
    const slit=flat(0x26ceff);neckLights.push(slit)
    form(jaw,slit,0,.081,.186,.177,.05,.034,.021)
    for(let j of [-1,1]){
      const finger=mesh(jaw,new T.CapsuleGeometry(.05,.198,4,12),porcelain,j*.119,-.062,-.166)
      finger.rotation.x=pi/2
    }
    form(frameF,porcelain,s*.909,lumenY-.225,.372,.391,.103,.317,.051)
    form(frameF,slit,s*.909,lumenY-.213,.563,.232,.032,.023,.016)
    fields.push({s,jaw,key})
    part(jaw,future,{id:key,kind:'turn',name:s<0?'Intake field':'Outlet field',axis:[0,0,-s],
      origin:world(s*1.448,lumenY+.051,.624),
      hit:()=>[...world(...reach(s,S[key]),.648),.161],get:()=>S[key],
      set:v=>{if(!S.beamPower)return pulseFailure()
        S[key]=cl(v,0,top)
      },
      end(){if(!S.beamPower)return
        S[key]=S[key]<.445?0:top
        sfx('click',0,.52)
      }})
  }
  // Rounded pressure shell and the diaphragm's ceramic lifting lip.
  form(frameF,pearl,0,1.427,.156,1.367,.219,.116,.109)
  form(frameF,feedLight,0,1.427,.239,1.144,.033,.021,.014)
  const yoke=group(future),chevron=group(yoke,0,.221,.029)
  form(yoke,porcelain,0,.025,0,.846,.184,.25,.088)
  form(yoke,obsidian,0,.036,.166,.598,.116,.031,.055)
  form(yoke,feedLight,0,.036,.205,.437,.03,.015,.013)
  for(let s of [-1,1]){
    const arc=Array.from({length:9},(_,i)=>[s*(.194+.343*i/8),.011-.209*(i/8)**2,-.081])
    filament(yoke,porcelain,arc,.066)
    const tooth=box(chevron,feedLight,.055*s,0,0,.173,.036,.04)
    tooth.rotation.z=-s*.563
  }
  // Real mesh deformation along the gel line. The moving throat creates volume;
  // a sealed neck collapses in both cross-sectional directions independently.
  const segments=86,sides=14
  function tube(m,r){
    const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((segments+1)*sides*3),3),idx=[]
    for(let i=0;i<segments;i++)for(let k=0;k<sides;k++){
      let a=i*sides+k,b=i*sides+(k+1)%sides
      idx.push(a,b,a+sides,b,b+sides,a+sides)
    }
    geo.setIndex(idx);geo.setAttribute('position',pos)
    const o=mesh(future,geo,m,0,0,0)
    o.frustumCulled=false
    return {geo,pos,r,o}
  }
  const sheath=tube(shell,.032),sleeve=tube(gel,0)
  function shapeAt(x){
    const gap=cl((x<0?S.fieldL:S.fieldR)/.398,0,1)
    const neck=Math.exp(-Math.pow((Math.abs(x)-.905)/.17,4))*(1-gap)
    const fluid=Math.exp(-Math.pow(x/.604,4))*S.throat
    return [lumenY+.5*fluid-.103*neck,.118+.49*fluid-.107*neck,.144+.09*fluid+.052*neck]
  }
  function shapeLine({geo,pos,r}){
    for(let i=0;i<=segments;i++){
      const x=(i/segments-.5)*3.12,[y,h,d]=shapeAt(x)
      for(let j=0;j<sides;j++){
        let a=tau*j/sides
        pos.setXYZ(i*sides+j,x,y+(h+r)*cos(a),.405+(d+r)*sin(a))
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
  }
  let initial=true,lastShape=''
  const aperture=v=>cl(v/.432,0,1)**2
  const reserve=()=>Math.max(0,1-S.pastWater-.5*S.throat/throwY)
  part([yoke,sleeve.o,sheath.o],future,{id:'throat',kind:'pull',name:'Elastic diaphragm',axis:[0,1,0],
    origin:world(0,lumenY+.2,.658),hit:()=>[...world(0,lumenY+.215+S.throat,.668),.203],get:()=>S.throat,
    set:v=>{
      if(!S.beamPower||S.primed)return pulseFailure()
      const a=aperture(S.fieldL),b=aperture(S.fieldR)
      if(a+b<.01)return pulseFailure()
      const requested=(cl(v,0,throwY)-S.throat)*.5/throwY
      // Parallel throats split the intake in proportion to their open areas.
      // A closed valve cannot draw from its reservoir. Backwards strokes undo work.
      let left=requested*a/(a+b),right=requested-left
      if(requested>0){
        const l=reserve(),r=S.pastWater
        if(right>r&&a>.01)left+=right-r
        if(left>l&&b>.01)right+=left-l
        left=Math.min(left,l);right=Math.min(right,r)
      }
      if(Math.abs(requested)>.012&&Math.abs(left+right)<.001)return pulseFailure()
      S.throat=cl(S.throat+(left+right)*2*throwY,0,throwY)
      S.pastWater=cl(S.pastWater-right,0,1)
      flowA+=left;flowB-=right
      if(S.pastWater>=.498&&S.throat<.004){
        S.primed=true;sfx('latch',0,.83)
      }
    }})
  const beads=Array.from({length:24},(_,i)=>ball(future,i%4?optical:chalk,0,0,0,.02))
  function softTick(dt){
    const litUp=!!S.beamPower
    blocked=Math.max(0,blocked-dt)
    feedLight.color.setHex(blocked>.01?0xff733c:litUp?0x90ffef:0x374d64)
    gel.emissive.setHex(litUp?0x084c77:0x032537)
    // The first displacement wets the high bend. Now it is an open
    // siphon. With both jaws clear the head, including the receiver's
    // elevation and the pressure on the pickup, determines the flow direction.
    if(S.primed&&!S.futureDry){
      const a=aperture(S.fieldL)*aperture(S.fieldR)
      const head=1-2*S.pastWater+1.37*S.receiver-.22
      const flow=cl(dt*a*.33*Math.sign(head)*Math.sqrt(Math.abs(head)),-S.pastWater,1-S.pastWater)
      S.pastWater+=flow;flowA+=flow;flowB+=flow;dry()
    }
    const [u,v,w]=offsets()
    reservoirs[1].unit.position.set(u,v,w)
    magnet.color.setHex(S.primed?0xffa34b:0x365164)
    const a=V(1.456,lumenY,.408),b=V(1.645+u,2.686+v,.411+w)
    for(const part of [siphonTube,siphonCore]){
      part.position.copy(a).lerp(b,.5);part.scale.y=a.distanceTo(b)
      part.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
    }
    siphonCore.position.z+=.078
    siphonCore.visible=S.primed
    const stamp=S.fieldL+'/'+S.fieldR+'/'+S.throat
    if(initial||lastShape!==stamp){
      shapeLine(sheath);shapeLine(sleeve)
      lastShape=stamp;initial=false
    }
    fields.forEach(({s,key,jaw},i)=>{
      const [x,y]=reach(s,S[key])
      jaw.position.set(x,y+.006,.536)
      jaw.rotation.z=-s*S[key]*.273
      neckLights[i].color.setHex(!litUp?0x637c91:S[key]<.24?0xff8474:0x8dfbff)
    })
    yoke.position.set(0,lumenY+.215+S.throat,.52)
    chevron.rotation.x=pi*cl((S.throat-.245)/.24,0,1)
    settled+=(S.throat-settled)*(1-Math.exp(-dt*8))
    const pulse=Math.abs(settled-S.throat)
    beads.forEach((o,i)=>{
      const s=i<12?-1:1,flux=s<0?flowA:flowB
      const x=1.515*((i/12+flux*2.25+20)%1)-(s<0?1.515:0)
      const [y,h,d]=shapeAt(x)
      o.position.set(x,y+.19*h*cos(i+time),.405+1.02*d)
      o.visible=litUp&&h>.037&&S[s<0?'fieldL':'fieldR']>.16
      o.scale.set(.019+pulse*.14,.014,.015)
    })
    reservoirs.forEach(({s,waterColumn,surface,bubbles})=>{
      const q=s<0?reserve():S.pastWater
      const ht=1.446*q
      waterColumn.scale.y=Math.max(.001,ht)
      waterColumn.position.y=1.288+ht/2
      waterColumn.visible=q>.001
      surface.position.y=1.288+ht
      bubbles.forEach((o,i)=>{
        o.visible=litUp&&q>.08
        o.position.set(s*1.645+sin(i*4+time)*.117,1.288+ht*((time*.246+.173*i)%1),.574)
      })
    })
  }
  // A rectangular opening in the Past deck reveals the transfer well below.
  const oldFloor=hall.children.find(o=>o.material===floor)
  const hatch=group(rocks)
  function plate(x1,x2,z1,z2){
    box(hatch,floor,(x1+x2)*.5-X,-.12,(z1+z2)*.5-Z,x2-x1,.24,z2-z1)
  }
  if(oldFloor){
    plate(-10.5,X-2.32,-8.5,8.5);plate(X+2.32,10.5,-8.5,8.5)
    plate(X-2.32,X+2.32,-8.5,Z-.813);plate(X-2.32,X+2.32,Z+2.28,8.5)
  }
  box(hatch,black,0,-1.692,.704,4.718,.102,3.53)
  box(hatch,iron,0,-.807,-.825,4.83,1.691,.18)
  box(hatch,iron,0,-.807,2.298,4.83,1.691,.18)
  for(let side of [-1,1]){
    box(hatch,iron,2.334*side,-.813,.713,.15,1.715,3.492)
    box(hatch,brass,2.267*side,.046,.713,.145,.09,3.198)
  }
  for(let s of [-1,1])box(hatch,brass,0,.036,s>0?2.185:-.736,4.63,.107,.138)
  for(let x=-2.13;x<2.21;x+=.287)cyl(hatch,steel,x,.092,2.186,.038,.033)
  // Past • gravity drives a free falling pile driver. Only displaced volume can lift the lamp.
  const oldIron=mat(0x43615f),PX=-1.377,sheaveY=1.514,gateX=-.396,gateY=-.513
  box(frameP,oldIron,0,-.132,-.51,4.338,2.737,.399)
  for(let x of [-2.045,-.713,-.053,.895,2.086]){
    cyl(frameP,brass,x,-.299,.077,.062,2.513)
    for(let y of [-1.39,.827])cyl(frameP,copper,x,y,.106,.093,.193)
  }
  box(frameP,iron,-.048,-1.332,0,4.285,.137,.676)
  for(let s of [-1,1]){
    box(frameP,steel,PX+.516*s,1.133,0,.117,1.82,.295)
    for(let y of [.413,1.956])box(frameP,brass,PX+s*.51,y,0,.197,.136,.38)
  }
  box(frameP,oak,PX,1.816,-.192,1.283,.222,.514)
  cyl(frameP,copper,PX,1.537,.039,.193,.63)
  const hammer=group(past,PX,.71,.394)
  for(let side of [-1,1]){
    cyl(frameP,nickel,PX+.369*side,1.247,.45,.027,1.622)
    box(hammer,copper,.369*side,.062,0,.104,.245,.17)
    box(hammer,enamel,.413*side,.074,.16,.078,.206,.196)
    box(frameP,chalk,PX+side*.527,1.528,.211,.154,.064,.04)
  }
  box(hammer,iron,0,.071,.021,.669,.281,.359)
  box(hammer,oldIron,0,.098,.194,.624,.151,.055)
  cyl(hammer,copper,0,.348,.223,.059,.64,'x')
  for(let side of [-1,1])rod(hammer,steel,[.25*side,.192,.12],[.25*side,.348,.223],.041)
  mesh(hammer,new T.ConeGeometry(.154,.281,6),nickel,0,-.207,.031).rotation.x=pi
  const spillJet=group(past,.921,.207,.39)
  for(let i=0;i<7;i++)cyl(spillJet,i%2?liquid:flowLine,.031*i,-.61,0,.019,1.32)
  box(frameP,copper,.913,.378,.33,.278,.079,.257)
  box(frameP,chalk,.92,.432,.453,.29,.012,.021)
  let grasp=false

  const piston=group(past,PX,.876,.059)
  cyl(piston,steel,0,.972,0,.087,2.06)
  for(let k=0;k<13;k++)cyl(piston,brass,0,.17+k*.119,0,.113,.036)
  cyl(piston,black,0,.044,0,.485,.111)
  cyl(piston,brass,0,.119,0,.466,.053)
  mesh(piston,new T.ConeGeometry(.233,.43,12),steel,0,-.185,0).rotation.x=pi
  const shards=[]
  for(let j=0;j<10;j++){
    let a=tau*j/10,t=group(past,PX,.349,.064)
    let sh=new T.Shape;sh.moveTo(0,0);sh.lineTo(.49*cos(a),.49*sin(a));sh.lineTo(.49*cos(a+.601),.49*sin(a+.601));sh.closePath()
    const shape=new T.ExtrudeGeometry(sh,{depth:.161,bevelSize:.004,bevelThickness:.008,bevelSegments:1})
    shape.rotateX(-pi/2)
    mesh(t,shape,j%3?frost:chalk,0,0,0);shards.push(t)
  }
  const reservoir=box(past,liquid,PX,-.41,0,1.016,1.77,.637)
  const plungerClear=()=>S.sluice>1.31
  part(hammer,past,{id:'hammer',kind:'pull',name:'Drop hammer',axis:[0,1,0],
    enabled:()=>yesterday()&&!S.iceSplit,get:()=>S.ramLift,
    hit:()=>world(PX,1.058+S.ramLift,.617),
    start(){grasp=true;S.ramVel=0},
    set:v=>{S.ramLift=cl(v,0,1.07)},
    end(){grasp=false}
  })
  line(frameP,brass,[[-1.232,-.905,.337],[-.832,-.905,.337],[-.832,gateY,.337],[.125,gateY,.337],[.125,-1.188,.337]],.092)
  cyl(frameP,copper,gateX,-1.023,.294,.111,1.006)
  const diverter=cock(past,gateX,gateY,.528,.304,copper)
  part(diverter,past,{id:'sluice',name:'Cistern sluice',get:()=>S.sluice,set:v=>{
    if(!S.iceSplit||S.spill>0){stop();return}
    S.sluice=cl(v,0,pi/2)
  },end(){if(S.sluice>1.309)S.sluice=pi/2;if(S.sluice<.239)S.sluice=0;sfx('latch',0,.67)}})
  const pond=box(past,liquid,.441,-1.222,.029,.811,.183,.614)
  const crest=box(past,flowLine,.441,-1.134,.031,.834,.028,.634)
  // The platform is a cork float, without a linkage to the crank. The tongue
  // travels horizontally only while the two guide slots overlap.
  const raft=group(past,.441,-1.11,.068)
  box(raft,oak,0,.012,0,.783,.145,.699)
  for(let s of [-1,1])box(raft,brass,.238*s,.02,0,.058,.177,.716)
  box(raft,white,0,.122,.24,.812,.034,.239)
  const high=.154
  const perch=group(frameP,1.526,high,.068)
  box(perch,copper,0,.024,0,1.251,.152,.784)
  box(perch,white,0,.122,.24,1.237,.037,.239)
  for(let x of [-.452,.452]){
    box(perch,oldIron,x,-.72,0,.174,1.46,.42)
    cyl(perch,brass,x,.594,0,.038,1.206)
  }
  box(perch,brass,0,1.175,0,1.147,.109,.332)
  // Keeper shoulders leave exactly the width of the feet and bronze shoe.
  for(let y of [-.021,.392]){
    box(perch,iron,-.584,y,.262,.179,.158,.213)
    box(perch,gold,-.584,y,.376,.153,.039,.026)
  }
  const lantern=group(past,.441,-.314,.068)
  box(lantern,brass,0,.187,0,.585,.091,.497)
  for(let y of [.302,.784])cyl(lantern,copper,0,y,0,.265,.095)
  for(let x of [-.188,.188])for(let z of [-.132,.132])cyl(lantern,brass,x,.541,z,.019,.46)
  const wick=cyl(lantern,cream,0,.546,0,.151,.414)
  ring(lantern,enamel,0,.908,0,.134,.037)
  const halo=group(lantern,0,.562,.147);glow(halo,0,0,0,1.61)
  const lampHeight=()=>-1.11+1.684*S.basinLevel
  part(lantern,past,{id:'lampRaft',name:'Lamp carriage',kind:'pull',axis:[1,0,0],
    enabled:()=>yesterday()&&!S.pastFixed&&S.lampRaft<.97,get:()=>S.lampRaft,set:v=>{
      if(S.spill>0||plungerClear()||Math.abs(lampHeight()-high)>.088){stop();return}
      S.lampRaft=cl(v,0,1.089)
    },end(){S.lampRaft=S.lampRaft>.87?1.089:0;sfx('latch',0,.81)}
  })
  const escape=box(past,flowLine,gateX,-1.17,.445,.131,.854,.094)
  const frostFloor=group(past)
  const fractures=tex((c,n)=>{
    c.fillStyle='#b0d8e5';c.fillRect(0,0,n,n)
    let r=49;const noise=()=>((r=16807*r%2147483647)/2147483647)
    for(let j=0;j<38;j++){
      let x=n*noise(),y=n*noise(),a=noise()*tau;c.beginPath();c.moveTo(x,y)
      for(let k=0;k<18;k++){x+=8*cos(a);y+=8*sin(a);a+=(noise()-.5)*1.4;c.lineTo(x,y)}
      c.strokeStyle=j%3?'#499cbe59':'#f3ffff';c.lineWidth=j%3?.9:2;c.stroke()
    }
  })
  fractures.repeat.set(4.5,3.4)
  const iceWater=new T.MeshPhongMaterial({map:fractures,transparent:true,opacity:.59,bumpMap:fractures,bumpScale:.018,shininess:105})
  for(let [x,y,z,w,d] of [[5.78,.029,6.39,20.1,7.96],[5.78,.029,-3.35,20.1,4.95],[7.01,.029,.78,9.24,3.18],[-3.31,.029,.78,1.67,3.18]])
    mesh(frostFloor,new T.PlaneGeometry(w,d),iceWater,x,y,z).rotation.x=-pi/2
  // Frost-cracked masonry surrounds a service hatch sunk below deck level.
  const stone=mat(0x616d71,9),grout=mat(0x394952,7)
  box(frameP,grout,0,1.305,-.841,4.63,2.77,.422)
  for(let i=0;i<10;i++){
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.762+(i%2?.106:-.106),y=-1.086+i*.396
      box(frameP,(j+i)%7?stone:iron,x,y,-.576,.739,.372,.16)
    }
  }
  for(let s of [-1,1]){
    for(let j=0;j<8;j++){
      const q=pi*(j+.5)/8
      box(frameP,(j%2?frost:stone),1.094*s+.991*cos(q),1.154+1.02*sin(q),-.372,.377,.213,.231).rotation.z=q-pi/2
    }
    for(let j=0;j<7;j++)box(frameP,j%2?stone:grout,2.105*s,-1.17+j*.388,-.319,.235,.351,.356)
    for(let k=0;k<11;k++)box(frameP,steel,2.272*s,.126,-.564+.238*k,.159,.064,.072)
    box(frameP,brass,-1.374+.503*s,.343,.184,.226,.142,.216)
    const rodX=.441+s*.41
    for(let k=0;k<12;k++)box(frameP,k===8?chalk:copper,rodX,-1.037+k*.149,.406,.089,k===8?.048:.023,.061)
  }
  // The ice can be read through a pair of dark fault lines before it splits.
  for(let i=0;i<9;i++){
    let n=group(shards[i])
    n.rotation.y=tau*(i+.19)/10
    box(n,blueInk,.257,.165,0,.359,.011,.012).rotation.y=.168
  }
  for(let i=0;i<5;i++){
    box(frameP,oldIron,1.549,-.916+i*.209,.117,.842,.073,.135)
    box(frameP,brass,1.549,-.916+i*.209,.197,.415,.013,.024)
  }
  for(let i=0;i<7;i++){
    cyl(frameP,brass,.354+i*.164,.929,-.146,.038,.038,'z')
    box(frameP,frost,.354+i*.164,.849,-.178,.069,.061,.042).rotation.z=pi/4
  }
  box(frameP,oldIron,.852,.927,-.245,1.33,.101,.156)
  line(frameP,copper,[[1.53,1.329,-.19],[1.53,1.726,-.19],[1.153,1.726,-.19],[1.153,2.293,-.19]],.046)
  const iris=group(past,1.153,1.726,-.137)
  cyl(iris,brass,0,0,0,.203,.118,'z')
  const pilot=cyl(iris,black,0,0,.087,.149,.064,'z')
  ring(iris,gold,0,0,.121,.152,.016)
  batch(frameF,true);batch(frameP,true)
  let time=0,crumble=S.iceSplit?1:0
  const average=(a,b,d)=>a+(b-a)*(1-Math.exp(-d*6))
  p.visible=sea.visible=false
  station(id,{views:[{name:'Tide works',at:()=>world(tomorrow()?.23:0,tomorrow()?1.79:.41,.134),el:.404,az:0,d:3.86,span:4.73,width:5.53}],
    rewind(){blocked=flowA=flowB=settled=bump=crumble=0;grasp=false;initial=true},
    status:()=>'',note:'A pinch isolates a column of water. Half a tank will prime the siphon and free the receiver. Water always seeks the lowest open vessel. In the old well a white line marks the lamp sill. An open sluice cannot support a crossing. The overflow drains back to the well.',
    tick(dt){
      const glimpse=previewing&&inFlood()
      p.visible=tomorrow()||yesterday()||glimpse;sea.visible=future.visible=tomorrow()||glimpse;past.visible=yesterday()
      future.position.set(-5.68-X,0,6.74-Z);future.rotation.y=pi
      if(oldFloor)oldFloor.visible=!past.visible&&S.era!=='home'
      if(!p.visible)return
      time+=dt
      bump=Math.max(0,bump-dt)
      if(tomorrow()||glimpse){
        const surface=surfaceLevel()
        flood.visible=surface>.025;flood.position.y=surface;ripples.uniforms.t.value=time
        wrecks.forEach((o,i)=>{
          const min=.028
          o.position.y=Math.max(min,surface+.048*sin(time*1.54+i*2))
          o.rotation.z=.083*cos(i+time)*cl(surface-min,0,1)
          o.rotation.x=.103*sin(time*1.4+i)*cl(surface-min,0,1)
        })
        softTick(dt)
      }else{
        diverter.rotation.z=S.sluice
        if(!drag||drag.c?.id!=='hammer')grasp=false
        if(!grasp&&!S.iceSplit&&S.ramLift>0){
          let v0=S.ramVel
          S.ramVel-=dt*8.4
          S.ramLift+=dt*(v0+S.ramVel)/2
          if(S.ramLift<=0){
            const v=Math.sqrt(Math.max(0,S.ramVel*S.ramVel+16.8*S.ramLift))
            S.ramLift=0;S.ramVel=0;sfx('strike',0,cl(v/3,.26,1))
            if(v>=3.38){S.iceSplit=true;sfx('crack',0,.95)}
          }
        }
        hammer.position.y=.71+S.ramLift-(S.iceSplit?.107:0)
        spillJet.visible=S.spill>0

        crumble=S.iceSplit?Math.min(1,crumble+dt*1.18):0
        shards.forEach((o,i)=>{
          const t=crumble,a=tau*i/10
          o.visible=t<1
          o.position.set(PX+cos(a)*t*.28,.349-t*t*(.71+i*.061),.064-sin(a)*t*.29)
          o.rotation.z=t*cos(a)*2
        })
        const landed=S.lampRaft>.96
        if(landed&&S.sluice<.19)S.returnWater=Math.min(1,S.returnWater+dt*.531)
        const volume=1-S.returnWater
        // Trap the supporting column at the sill. The primed overflow siphon
        // empties back to the plunger if the water ever reaches its crest.
        if(S.spill>0){
          S.sluice=0;S.basinLevel=Math.max(0,S.basinLevel-dt*.66)
          if(!S.basinLevel)S.spill=0
        }else if(S.lampRaft<.032&&S.iceSplit){
          S.basinLevel+=dt*.174*Math.pow(sin(S.sluice),2)*Math.sqrt(Math.max(.1,1-.51*S.basinLevel))
          if(S.basinLevel>.912){S.spill=1;sfx('hiss',0,.9)}
        }
        if(landed)S.basinLevel=Math.min(S.basinLevel,volume*.759)
        piston.position.y=.982-.425*crumble-1.481*S.basinLevel
        reservoir.scale.y=.031+Math.max(0,volume-.703*S.basinLevel)*1.781
        reservoir.position.y=-1.256+reservoir.scale.y/2
        pond.scale.y=Math.max(.014,.113*volume+1.684*S.basinLevel)
        pond.position.y=-1.25+pond.scale.y/2
        crest.position.y=pond.position.y+pond.scale.y/2
        raft.position.y=lampHeight()
        lantern.position.set(.441+S.lampRaft,landed?high:raft.position.y,.068)
        halo.visible=landed;wick.material=landed?lit:cream;pilot.material=landed?lit:black
        escape.visible=landed&&S.sluice<.19&&S.returnWater<1
        iceWater.opacity=.59*volume
        if(S.returnWater>=1&&!S.pastFixed){S.pastFixed=true;sfx('chime',0,.98)}
      }
  }})
}
