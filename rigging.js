"use strict";
// West lifting road and folding observatory. All distances in metres.
{
  const rivet=new T.SphereGeometry(1,10,7)
  const ball=(p,m,x,y,z,r)=>mesh(p,r<.091?rivet:sphere,m,x,y,z,r,r,r)
  function pool(p){
    // Merge small identical pins after all hinge points are fixed.
    const inv=new T.Matrix4(), sets=new Map()
    p.updateWorldMatrix(true,true);inv.copy(p.matrixWorld).invert()
    p.traverse(o=>{if(o.geometry!==rivet||o.isInstancedMesh)return
      if(!sets.has(o.material))sets.set(o.material,[])
      sets.get(o.material).push(o)
    })
    for(let [m,list] of sets)if(list.length>2){
      let inst=new T.InstancedMesh(rivet,m,list.length)
      list.forEach((o,j)=>{inst.setMatrixAt(j,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()})
      p.add(inst)
    }
  }
  const bed=.33,maxLift=2.27
  const carbon=mat(0x10232c,46), nickel=mat(0xe3edf1,92), titanium=mat(0x637785,75), enamel=mat(0x9dbdba,75)
  const coral=mat(0xea5432,42),sky=flat(0x5ef3eb),opal=flat(0xffecc0),danger=flat(0xff6629)
  const polish=tex((c,n)=>{
    c.fillStyle='#f6f9ff';c.fillRect(0,0,n,n)
    for(let k=0;k<2800;k++){c.fillStyle=k%2?'#4d848e05':'#ffffff14';c.fillRect(rnd()*n,rnd()*n,25+rnd()*118,.94)}
  },256)
  for(let m of [nickel,enamel,titanium,carbon]){
    m.map=polish
    m.specular.setHex(0xddeafa)
  }
  init({keelFit:false,ks:0,seatFit:false,chair:0,cs:0,weightHung:false,mass:0,ringFit:false,rail:0,
    spin:0,padL:0,padR:0,ringTrue:false,travel:10,cable:.62,clevis:0,dock:false,
    height:[0,0,0,0],stuck:[false,false,false,false],shellFit:false,canopyFit:false,visor:1.72,roofDrop:0})
  if(!S.canopyFit)S.visor=1.72
  const greenLight=flat(0xc8ffbc), darkGlass=glass.clone()
  darkGlass.opacity=.26
  let retreat=S.dock?1:0, movement=0, rotation=0, shake=0
  const car=group(hoist), deck=group(hoist), hook=group(hoist), ropes=[]
  const x=()=>S.travel/2, rail=()=>S.dock?5*cl((retreat-.46)/.54,0,1):x()
  const y=()=>bed+S.cable, free=()=>(S.keelFit||S.weightHung)&&!S.dock
  // Stow each independent fixture only after the last part leaves it.
  // Reconstruct a parked shop immediately when loading a completed save.
  const ease=t=>t*t*(3-2*t)
  const moveTo=(v,target,step)=>v+cl(Number(target)-v,-step,step)
  let mastPark=Number(S.canopyFit),standPark=Number(S.ringTrue),keelPark=Number(S.keelFit)
  const aprons=[]
  function reject(){sfx("grind",3,.41)}
  function stepSound(a,b,pitch,kind,index){
    if(Math.floor(a/pitch)!==Math.floor(b/pitch))sfx(kind,index,Math.min(.95,.38+Math.abs(a-b)/pitch*.25))
  }
  function motion(ds){if(Math.abs(ds)>.0001)movement=1}
  function jam(){if(shake<.08)sfx('heavy',3,.85);shake=.22}
  function bolt(p,a,b,c){cyl(p,brass,a,b,c,.053,.067,'z');cyl(p,black,a,b,c+.04,.025,.017,'z')}
  // Trolley, four flanged rollers and a grooved winding drum.
  box(car,green,0,0,0,1.86,.29,1.97)
  const drum=group(car,0,-.3,0)
  cyl(drum,red,0,0,0,.29,1.65,'x')
  for(let s of [-1,1]){
    for(let t of [-1,1])cyl(car,iron,s*.67,.18,t*.89,.27,.19,'z')
    cyl(drum,brass,s*.77,0,0,.395,.12,'x')
    for(let i=0;i<5;i++)cyl(drum,black,s*(.52+i*.047),0,0,.314,.028,'x')
    // Each lower block carries two falls. The standing end is fixed to
    // the trolley, and the running end winds onto the inboard drum.
    const block=group(hook,s*.72,.73,0)
    cyl(block,titanium,0,0,0,.145,.099,'x')
    for(let t of [-1,1]){
      box(block,iron,t*.063,-.086,0,.031,.34,.29)
      cyl(block,nickel,t*.087,0,0,.046,.031,'x')
      ropes.push({s,t,fall:cyl(hoist,carbon,0,0,0,.026,1)})
    }
    box(car,titanium,s*.72,-.201,-.147,.114,.28,.095)
    rod(hook,iron,[s*.72,.51,0],[s*.72,.51,.76],.058)
    cyl(hook,steel,s*.72,.51,.78,.113,.12,'z')
    box(hook,red,s*.64,.51,.84,.18,.18,.13)
  }
  const bar=group(hook,0,.51,.86)
  cyl(bar,gold,.04,0,0,.061,1.68,'x');ring(bar,red,.96,0,0,.15,.048)
  const handle=group(car,0,-.18,1.14)
  for(let s of [-1,1])rod(handle,brass,[s*.48,.17,0],[s*.48,-.25,0],.062)
  cyl(handle,red,0,-.25,0,.102,1.08,'x')
  plaque(car,'WEST     ◇     EAST',0,.025,1,1.54)
  // The crossing pipes clear both trolley ropes but obstruct a panel cassette.
  // Both aprons approach the load at z ±0.7, leaving a narrow transfer pocket.
  for(let s of [-1,1]){
    const a=group(hoist,-1.26,0,.76*s), b=group(hoist,-3.62,0,.76*s)
    aprons.push({a,b})
    for(let [p,mid,len] of [[a,1.11,2.22],[b,4.25,1.74]]){
      cyl(p,green,0,mid,0,.205,len)
      for(let end of [-1,1])cyl(p,brass,0,mid+end*(len/2-.12),0,.243,.156)
      cyl(p,iron,0,mid,0,.218,.146)
      for(let j=-1;j<=1;j++)box(p,gold,0,mid+j*.21,.214,.34,.055,.05).rotation.z=.56
      cyl(p,red,0,mid,0,.13,.13,'z')
    }
    cyl(b,iron,0,5.43,0,.084,.65)
  }
  // A pair of retractable hand lines drive opposed pawls. Pay out one
  // stroke on either side, then the unloaded line returns under spring force.
  const low=3.74, high=1.38, radius=1.015, min=1.99, max=.75
  const tackle=group(hoist), lines=[], stroke=1.16, rest=2.32, pitch=.058
  box(tackle,titanium,1.248,5.55,1.48,1.278,.169,.184)
  for(let t of [-1,1]){
    rod(tackle,titanium,[.797,5.52,.74+t*.12],[1.248+t*.48,5.55,1.48],.071)
    rod(tackle,carbon,[1.248+t*.427,5.55,1.48],[1.248+t*.427,3.74,1.48],.03)
    // Enclosed control cables connect the opposed dogs to the clutch at
    // the right end of the drum, clear of the lower block at full lift.
    tube(tackle,carbon,[[1.248+t*.291,3.77,1.48],[1.248+t*.291,5.12,1.48],
      [1.181+t*.132,5.24,1.24],[1.051+t*.067,5.24,.331]],.027)
    cyl(tackle,nickel,1.248+t*.291,3.842,1.48,.046,.147)
  }
  cyl(tackle,titanium,.969,5.24,0,.173,.43,'x')
  box(tackle,carbon,1.057,5.24,.083,.277,.436,.582)
  for(let h of [5.111,5.369])box(tackle,titanium,1.057,h,.372,.252,.048,.037)
  box(tackle,carbon,1.248,3.63,1.48,1.097,.36,.255)
  for(let off of [-.16,.16])box(tackle,titanium,1.248,3.63+off,1.48,1.123,.046,.284)
  const lamp=cyl(tackle,fire,1.248,3.63,1.63,.062,.041,'z')
  for(const sign of [1,-1]){
    const dx=1.248-sign*.336, material=sign===1?coral:enamel
    const hand=group(tackle,dx,rest,1.48)
    const strand=cyl(tackle,oak,dx,0,1.48,.029,1)
    const pawl=group(tackle,dx,3.63,1.64)
    box(pawl,material,0,0,0,.2,.117,.065)
    cyl(pawl,nickel,0,0,.04,.031,.024,'z')
    cyl(tackle,titanium,dx,3.445,1.48,.081,.128)
    cyl(tackle,carbon,dx,3.379,1.48,.058,.041)
    for(let side of [-1,1]){
      rod(hand,titanium,[side*.192,0,0],[side*.029,.232,0],.036)
      cyl(hand,carbon,side*.182,0,0,.077,.051,'x')
      // Arrow stamped into the line ferrule indicates the load direction.
      box(hand,opal,side*.037,.292,.066,.104,.026,.012).rotation.z=-sign*side*.689
    }
    box(hand,carbon,0,.283,0,.189,.145,.115)
    cyl(hand,material,0,0,0,.066,.342,'x')
    cyl(hand,titanium,0,.362,0,.061,.081)
    for(let i=-3;i<=3;i++)cyl(hand,carbon,i*.039,0,0,.068,.01,'x')
    const whipping=group(tackle,dx,rest,1.48)
    for(let i=0;i<4;i++)cyl(whipping,material,0,.424+.123*i,0,.037,.041)
    batch(hand,true)
    const line={hand,strand,whipping,pawl,sign,pull:0,held:false}
    lines.push(line)
    bind([hand,strand],{station:3,id:sign===1?'hoistLine':'brakeLine',
      name:sign===1?'Haul line':'Lowering brake',kind:'pull',axis:[0,-1,0],
      hit:()=>[x()+dx,rest-line.pull,2.48,.134],
      enabled:()=>!S.dock,get:()=>line.pull,start:()=>{line.held=true},
      set:v=>{
        if(!free())return reject()
        const next=cl(v,0,stroke)
        // Only the downward stroke carries the load. Feeding the line upward
        // leaves the dog engaged, even when reversing during a single drag.
        const teeth=Math.floor((next+.00001)/pitch)-Math.floor((line.pull+.00001)/pitch)
        line.pull=next
        if(teeth<=0)return
        let n=cl(S.cable+sign*teeth*pitch/2,0,maxLift)
        if(Math.abs(x()-low)<radius-.001&&n<min){n=min;jam()}
        if(Math.abs(x()-high)<radius-.001&&n>max){n=max;jam()}
        if(n===S.cable){jam();return}
        stepSound(n,S.cable,.087,'ratchet',3)
        motion(S.cable-n);S.cable=n
      },end:()=>{line.held=false;if(line.pull>.03)sfx('latch',3,.45)}})
  }
  bind([handle,car],{station:3,id:'traverse',name:'Travelling beam',kind:'pull',axis:[1,0,0],
    enabled:()=>!S.dock,get:x,set:v=>{
      if(!free())return reject()
      let n=cl(v,0,5)
      for(let [at,blocked] of [[low,S.cable<min],[high,S.cable>max]])if(blocked){
        if(x()>at&&n<at+radius){jam();n=at+radius}
        if(x()<at&&n>at-radius){jam();n=at-radius}
      }
      stepSound(n,x(),.32,'gear',3)
      motion(x()-n);S.travel=n*2
    },end:()=>sfx('latch',3)})
  bind(bar,{station:3,id:'clevis',name:'Sling pin',kind:'pull',axis:[1,0,0],enabled:()=>!S.dock,get:()=>S.clevis,
    set:v=>{
      if(S.dock)return
      if(x()>.055||S.cable>.032){jam();say('The pin binds under load.');return}
      S.clevis=cl(v,0,.74)
      if(S.clevis>=.71){S.travel=S.cable=0;S.dock=true;sfx('heavy',3)}
    },end:()=>{if(!S.dock)S.clevis=0}})
  const keel=group(pod), couch=group(pod,0,.33,0), gantry=group(pod,0,.33,0)
  // No vehicle geometry is exposed in the empty bed until a station releases it.
  for(let [h,r,d,m] of [[.08,2.16,.16,black],[.17,2,.06,titanium],[.23,1.97,.08,carbon],[.29,1.48,.08,carbon]])
    cyl(pod,m,0,h,0,r,d)
  for(let r of [1.18,1.5,1.86,2.12])ring(pod,r===1.86?sky:nickel,0,.32,0,r,.022,'y')
  for(let i=0;i<48;i++){let a=i*pi/24;box(pod,i%6?titanium:lit,1.69*cos(a),.302,1.69*sin(a),i%6?.11:.28,.061,.034).rotation.y=-a}
  batch(pod)
  for(let [h,r,d,m] of [[.12,.91,.23,black],[.23,.96,.064,nickel],[.38,.91,.23,carbon],[.53,.91,.076,titanium]])
    cyl(keel,m,0,h,0,r,d)
  const roof=group(gantry),chair=group(couch,0,.682,-.411)
  const hide=mat(0x24445b,16), binding=mat(0x121926,14)
  const grain=tex((c,n)=>{
    c.fillStyle='#ddbb9b';c.fillRect(0,0,n,n)
    for(let i=0;i<31000;i++){
      c.fillStyle=i%2?'#f4d69f66':'#5c391957'
      c.fillRect(n*rnd(),n*rnd(),.4+2*rnd(),.5+2*rnd())
    }
  },256)
  for(let m of [hide,binding]){m.map=grain;m.bumpMap=grain;m.bumpScale=.016}
  function tube(p,m,points,r,n=16){
    const path=new T.CatmullRomCurve3(points.map(a=>V(...a)))
    return mesh(p,new T.TubeGeometry(path,n,r,8,false),m,0,0,0)
  }
  function panel(p,m,samples,at) {
    let vertices=[],uv=[],idx=[]
    for(let i=0;i<=samples;i++){
      for(let a of [0,1]){vertices.push(...at(i/samples,a));uv.push(i/samples,a)}
      const k=2*i
      if(i<samples)idx.push(k,k+2,k+1,k+2,k+3,k+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    return mesh(p,g,m,0,0,0)
  }
  function pad(p,x,y,z,w,h,d){let b=ball(p,hide,x,y,z,1);b.scale.set(w,h,d)}
  for(let i=0;i<6;i++)pad(couch,0,.646,-.348+.134*i,.428,.081,.101)
  box(chair,binding,0,.516,0,.774,1.008,.112)
  for(let i=0;i<8;i++){
    pad(chair,0,.092+.118*i,.069,.416,.086,.091)
    for(let s of [-1,1])ball(chair,titanium,s*.318,.091+.118*i,.125,.013)
  }
  pad(chair,0,.963,.136,.273,.153,.067)
  for(let s of [-1,1]){
    tube(chair,titanium,[[s*.4,0,0],[s*.42,.55,0],[s*.376,1.018,0],[s*.282,1.066,0],[0,1.066,0]],.047)
    cyl(chair,nickel,.418*s,0,0,.106,.152,'x')
    cyl(chair,carbon,.506*s,0,0,.067,.062,'x')
    for(let side of [-1,1])box(chair,titanium,s*.21+side*.053,.43,.204,.009,.715,.008).rotation.z=-s*.137
    box(chair,binding,s*.21,.43,.181,.102,.757,.045).rotation.z=-s*.137
    for(let h of [.261,.706]){
      let buckle=group(chair,s*(.21+(h-.43)*.138),h,.218)
      buckle.rotation.z=-s*.137
      for(let sign of [-1,1]){
        box(buckle,nickel,sign*.055,0,0,.016,.111,.019)
        box(buckle,titanium,0,sign*.055,.001,.124,.017,.018)
      }
      box(buckle,nickel,0,.029,.008,.016,.062,.019)
    }
    for(let k=0;k<6;k++)cyl(chair,black,s*(.205+.009*k),.391+k*.041,.213,.009,.01,'z')
    box(couch,carbon,s*.473,.748,.005,.08,.353,.488)
    pad(couch,s*.469,.942,0,.099,.058,.287)
    for(let h of [.742,.815])box(couch,titanium,s*.473,h,.25,.092,.016,.016)
    // Driver's map lamps and instrument column.
    let ledge=group(couch,s*.59,.795,-.243);ledge.rotation.y=-s*.43
    cyl(ledge,titanium,0,0,0,.095,.096,'z')
    cyl(ledge,cream,0,0,.051,.076,.021,'z')
    box(ledge,black,0,.012,.065,.009,.083,.012).rotation.z=-s*.51
    cyl(ledge,lit,0,.162,.009,.039,.117)
    cyl(ledge,titanium,0,.234,.009,.056,.024)
    glow(ledge,0,.156,.062,.46)
  }
  cyl(chair,coral,0,1.084,0,.057,.59,'x')

  const skin=enamel.clone(),lining=carbon.clone(),formed=titanium.clone()
  skin.side=lining.side=formed.side=T.DoubleSide
  // Four curved deep-drawn leaves hang on separate tracks. Tabs stagger at the
  // entrance so the gantry can always withdraw a dropped or fouled leaf.
  const cheeks=[],grips=[],faults=[]
  const leafStep=.552
  const riseFor=j=>.24+leafStep*(3-j)
  function looseFrom(j){
    for(let k=j;k<4;k++){S.stuck[k]=false;S.height[k]=0}
    S.shellFit=false
  }
  for(let j=0;j<4;j++){
    const shell=group(deck),r=[.942,.988,.957,.886][j]
    cheeks.push(shell)
    const theta=t=>.807+t*(tau-1.614), pt=(t,h,dr=0)=>[(r+dr)*sin(theta(t)),h,(r+dr)*cos(theta(t))]
    // Shaped lip and saddle arc. Radius swells at the shoulder, tapers toward the foot.
    const rLo=[.971,.968,.906,.813][j],rHi=[.908,.971,.968,.906][j]
    const profile=f=>rLo+(rHi-rLo)*f+.016*sin(f*pi)
    for(let k=0;k<5;k++)panel(shell,skin,64,(t,b)=>pt(t,(k+b)*.111,profile((k+b)/5)-r))
    panel(shell,lining,48,(t,b)=>pt(t,b*.555,profile(b)-r-.021))
    const bead=(m,h,R,radius)=>{
      const edge=ring(shell,m,0,h,0,R,radius,'y',tau-1.614)
      edge.rotation.order='YXZ';edge.rotation.y=-.807-pi/2
      return edge
    }
    bead(nickel,.547,rHi,.023)
    bead(carbon,.031,rLo,.026)
    bead(nickel,.067,rLo+.003,.006)
    faults.push(bead(danger,.001,rLo,.022))
    for(let i=0;i<=6;i++){
      const q=group(shell,...pt(i/6,.294,.008))
      q.rotation.y=theta(i/6)
      box(q,titanium,0,0,0,.068,.531,.026).rotation.x=Math.atan((rHi-rLo)/.55)
      for(let s of [-1,1])cyl(q,carbon,0,s*.179,.012+s*(rHi-rLo)*.325,.017,.023,'z')
    }
    for(let s of [-1,1]){
      const jamb=group(shell,s*.661,.275,.658)
      box(jamb,carbon,0,0,0,.12,.57,.096)
      cyl(jamb,nickel,-s*.051,0,.043,.016,.545)
      box(jamb,sky,0,0,.053,.017,.446,.016)
      // A formed return carries the load from the door pillar into each skin.
      const side=s===1?0:1, along=u=>side+s*u
      const point=(t,f,depth)=>pt(along(t),.555*f,profile(f)-r+depth)
      for(const f of [.19,.73]){
        panel(shell,formed,12,(u,b)=>point(.146*u,f+.08*b,.017))
        panel(shell,lining,12,(u,b)=>point(.146*u,f,.018*b))
      }
      // Recessed heat exchangers in the two middle sections. Their frames,
      // throats and individual angled vanes follow the changing hull radius.
      if(j===1||j===2){
        const span=(u,f,d)=>point(.032+.092*u,f,d)
        panel(shell,lining,16,(u,b)=>span(u,.284+b*.427,.012))
        for(let k=0;k<6;k++){
          const f=.309+k*.067
          panel(shell,skin,12,(u,b)=>span(.051+u*.898,f+b*.035,.034-b*.021))
        }
      }else{
        const access=group(shell,...point(.077,.491,.013))
        access.rotation.order='YXZ';access.rotation.y=theta(along(.077))
        access.rotation.x=Math.atan((rHi-rLo)/.555)
        box(access,carbon,0,0,0,.278,.184,.017)
        box(access,titanium,0,0,.012,.266,.172,.02)
        for(let t of [-1,1])cyl(access,carbon,t*.103,0,.026,.014,.009,'z')
        box(access,carbon,0,0,.023,.127,.033,.009)
        box(access,nickel,0,.011,.028,.115,.011,.008)
      }
    }
    // Tally cuts indicate lap order without a number overlay.
    let dx=[1.727,.793,1.421,1.109][j], dz=.793
    batch(shell,true);pool(shell)
    let g=group(shell,dx,.252,dz);grips.push(g)
    rod(g,titanium,[.697-dx,.08-j*.05,.59-dz],[0,.04,-.133],.026)
    box(g,carbon,0,0,0,.231,.324,.141)
    box(g,coral,0,0,.073,.19,.265,.046)
    for(let i=0;i<=j;i++)box(g,opal,0,(i-j*.5)*.051,.101,.114,.021,.014)
    batch(g,true)
    bind(shell,{station:3,id:'fin'+(j+1),name:'Overlapping plate',kind:'pull',axis:[0,1,0],
      enabled:()=>S.dock&&!S.canopyFit,views:[3],
      hit:()=>[dx,.888+S.height[j],1+dz+.105,.111],
      get:()=>S.height[j],set:v=>{
        const n=cl(v,0,riseFor(j)+.12)
        if(Math.abs(n-S.height[j])<.002)return
        if(S.stuck[j]&&n<S.height[j]-.01)looseFrom(j)
        S.height[j]=n
      },end:()=>{
        const seat=riseFor(j),right=S.stuck.slice(0,j).every(Boolean)
        if(S.height[j]<seat-.066){looseFrom(j);sfx('click',3);return}
        S.height[j]=seat+(right?0:.127)
        S.stuck[j]=right
        S.shellFit=S.stuck.every(Boolean)
        sfx(right?'latch':'grind',3)
      }})
  }
  const jamb=cheeks[0]
  for(let s of [-1,1]){
    tube(jamb,nickel,[[s*.624,.075,.701],[s*.573,.381,.761],[s*.381,.476,.833],[0,.501,.883]],.038)
    const lamp=group(jamb,s*.529,.19,-.262)
    cyl(lamp,carbon,0,0,0,.063,.263)
    cyl(lamp,sky,0,0,.025,.066,.189)
    glow(lamp,0,0,.041,.285,0x99eeed)
  }
  // The curved door has three nesting panes. Each hinge lies on a common vertical pintle.
  // Condensation on the returning carriage. Salt outlines two palms on the
  // same curved sheet as the pilot's view, visible even at a grazing angle.
  const traces=solar=>tex((ctx,n)=>{
    const haze=ctx.createRadialGradient(254,255,35,252,255,254)
    haze.addColorStop(0,'#c2eef54f');haze.addColorStop(1,'#ecf9fc00')
    ctx.fillStyle=haze;ctx.fillRect(0,0,n,n)
    let state=982;const noise=()=>((state=state*48271%2147483647)/2147483647)
    function palm(x,y,w,s,a){
      ctx.save();ctx.translate(x,y);ctx.scale(w*s,w*1.56);ctx.rotate(a)
      function dab(x,y,rx,ry,angle){
        ctx.save();ctx.translate(x,y);ctx.rotate(angle)
        for(let j=0;j<rx*ry*1.28;j++){
          const angle=noise()*tau,r=Math.sqrt(noise())
          ctx.fillStyle=noise()>.58?'#aff7ffb1':'#fff8cbd4'
          ctx.fillRect(rx*r*cos(angle),ry*r*sin(angle),.45+noise()*1.36,.47+noise()*.53)
        }
        ctx.restore()
      }
      dab(0,5,42,32,0);dab(-21,25,25,41,-.28);dab(19,35,18,31,.38)
      for(let [x,y,a,w] of [[-32,-75,-.17,9],[ -9,-88,-.045,9.1],[14,-79,.062,8.6],[35,-59,.204,7.1],[-69,-4,-.99,12]]){
        for(let j=0;j<3;j++)dab(x-j*w*2.2*sin(a),y+j*w*2.2*cos(a),w,w*1.14,a)
      }
      ctx.restore()
    }
    palm(168,264,1.38,1,-.08)
    if(!solar)palm(334,354,.91,-1,-.19)
    else{
      // The mast's discharge etched the opposite side of the glass.
      ctx.shadowBlur=8;ctx.shadowColor='#ff9b30'
      function branch(x,y,a,length,level){
        for(let i=0;i<length;i++){
          a+=.41*(noise()-.5)
          const u=x+5*cos(a),v=y+6*sin(a)
          ctx.strokeStyle=level>1?'#ffedb3ec':'#ffa94294'
          ctx.lineWidth=(1+level)*.76*(1-i/length*.85)
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
          if(level&&noise()<.16)branch(u,v,a+(noise()<.5?-1:1)*.76,Math.ceil(length*.48),level-1)
          x=u;y=v
        }
      }
      branch(359,517,-1.64,96,3);branch(359,516,-1.1,45,2)
      ctx.shadowBlur=0
    }
    for(let j=0;j<4000;j++){ctx.fillStyle=noise()<.5?'#fff9e83a':'#cdfafb33';ctx.fillRect(noise()*n,noise()*n,noise()*2,noise()*3)}
  })
  const salt=traces(false),scorch=traces(true)
  const prints=new T.MeshBasicMaterial({map:salt,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.91})
  let tracePane
  const visor=group(gantry,.714,1.59,.767), panes=[]
  for(let j=0;j<3;j++){
    const pane=group(visor,-.714,0,-.767),r=.671-j*.017
    panes.push(pane)
    const front=x=>.763+.152*(1-(x/.63)**2)+j*.019
    const edge=x=>j===2?.278*Math.sqrt(Math.max(0,1-(x/r)**4)):0
    const foot=x=>j===0?.134*(1-Math.sqrt(Math.max(0,1-(x/r)**4))):0
    const top=x=>(j===2?.46:.704)+edge(x)
    const shell=(u,h)=>{let x=(2*u-1)*r;return [x,h?top(x):foot(x),front(x)]}
    panel(pane,darkGlass,48,shell)
    if(j===1){tracePane=panel(pane,prints,48,(u,h)=>{let [x,y,z]=shell(u,h);return [x,y,z+.006]});tracePane.renderOrder=3}
    for(let side of [0,1]){
      const edgePoints=Array.from({length:33},(_,k)=>shell(k/32,side))
      tube(pane,side===1&&j===2?nickel:titanium,edgePoints,side===1&&j===2?.049:.026,40)
    }
    if(j===0||j===2){
      const outline=(u,v)=>{
        let [x,y,z]=shell(u,j===2?1:0)
        return [x,y+v*(j===2?-.093:.191),z+.006]
      }
      panel(pane,skin,48,outline)
      tube(pane,nickel,Array.from({length:33},(_,k)=>outline(k/32,1)),.015,32)
      for(let k of [1,13]){let [x,y,z]=outline(k/14,.52);cyl(pane,carbon,x,y,z+.012,.017,.009,'z')}
    }
    for(let s of [-1,1]){
      let h=top(r)-foot(r),x=r*s
      box(pane,skin,x,foot(r)+h/2,front(x),.098,h+.03,.081)
      cyl(pane,nickel,x-s*.041,foot(r)+h/2,front(x)+.036,.014,h+.03)
      box(pane,carbon,x+s*.032,foot(r)+h/2,front(x)+.042,.017,h,.013)
    }
    for(let s of [-1,1]){
      let h=.296+s*.092
      cyl(pane,titanium,.714,h,.767,.058,.084)
      box(pane,titanium,.642,h,.764,.169,.061,.079)
    }
    cyl(pane,carbon,.714,.296,.767,.049,.089)
    for(let h of [.145,.446])cyl(pane,nickel,.714,h,.767,.071,.039)
    if(j===1){
      for(let h of [.085,.609]){
        cyl(pane,nickel,-.61,h,.865,.051,.23,'z')
        ball(pane,titanium,-.61,h,.98,.066)
      }
      cyl(pane,coral,-.61,.348,.98,.051,.537)
      for(let h of [.179,.524])cyl(pane,nickel,-.61,h,.98,.057,.026)
    }
    batch(pane,true)
  }
  mesh(roof,new T.SphereGeometry(.94,40,15,0,tau,0,pi/2),darkGlass,0,0,0,1,.73,1)
  for(let i=0;i<12;i++){
    let p=group(roof);p.rotation.y=i*pi/6
    const section=(a,x)=>[.948*cos(x)*sin(a),.697*sin(x),.948*cos(x)*cos(a)]
    if(i>1&&i<11)panel(p,skin,16,(u,h)=>section(u*pi/6,h?.386:0))
    if(i%2){
      const spar=Array.from({length:17},(_,k)=>section(0,k*.083))
      tube(p,carbon,spar,.042,18)
      tube(p,titanium,spar.map(([x,y,z])=>[x,y*1.029,z*1.023]),.031,18)
    }
  }
  for(let a of [.01,.38,1.285])ring(roof,titanium,0,.702*sin(a),0,.95*cos(a),.03,'y')
  ring(roof,nickel,0,.039,0,.954,.012,'y')
  cyl(roof,carbon,0,.654,0,.274,.123)
  cyl(roof,titanium,0,.726,0,.239,.038)
  cyl(roof,nickel,0,.75,0,.149,.068)
  batch(roof,true)
  const yoke=group(roof)
  for(let s of [-1,1])rod(yoke,titanium,[s*.293,.272,.824],[s*.293,.272,1.02],.046)
  cyl(yoke,coral,0,.272,1.02,.062,.609,'x')
  for(let h of [-.273,-.183,.183,.273])cyl(yoke,nickel,h,.272,1.02,.069,.02,'x')
  // Independent nickel cassettes ride in from their own delivery beds.
  const ghost=group(pod)
  const thread=new T.MeshBasicMaterial({color:0x84f7ee,transparent:true,opacity:.24,depthWrite:false})
  for(let r of [.94,.973])ring(ghost,thread,0,3.11,0,r,.007,'y')
  for(let i=0;i<8;i++){
    const g=group(ghost);g.rotation.y=i*pi/4
    rod(g,thread,[0,.87,.955],[0,3.1,.955],.005)
    tube(g,thread,[[0,3.1,.955],[0,3.47,.809],[0,3.74,.411],[0,3.8,0]],.006)
  }
  const keelRails=group(pod)
  for(let s of [-1,1]){
    box(keelRails,carbon,-1.98,.266,s*.437,4.6,.119,.121)
    box(keelRails,nickel,-1.98,.332,s*.437,4.6,.02,.085)
    for(let j=0;j<6;j++)cyl(keelRails,nickel,-2.14-j*.36,.314,s*.437,.054,.186,'z')
    box(keelRails,titanium,-3.92,.131,s*.437,.19,.263,.321)
  }
  batch(keelRails,true)
  const keelGrip=group(keel)
  cyl(keelGrip,coral,0,.392,1,.056,.709,'x')
  for(let s of [-1,1])box(keelGrip,titanium,.302*s,.392,.908,.094,.118,.199)
  bind(keel,{id:'keel',station:4,name:'Ballast',kind:'pull',axis:[1,0,0],enabled:()=>S.keelEarned&&!S.keelFit,
    get:()=>S.ks,hit:()=>[S.ks-3.35,.724,2,.13],set:v=>{
      v=cl(v,0,3.35);stepSound(v,S.ks,.33,'ratchet',4);S.ks=v
    },end:()=>{if(S.ks>3.24){S.ks=3.35;S.keelFit=true;sfx('heavy',4)}}})
  const seatTrack=group(pod)
  // The rear seat lip rises clear of its rails when the hinge is pulled.
  for(let s of [-1,1])box(seatTrack,titanium,.398*s,.878,.64,.051,.072,2.04)
  cyl(couch,coral,0,.661,.485,.05,.7,'x')
  bind(couch,{id:'couch',station:4,name:'Seat runner',kind:'pull',axis:[0,0,-1],enabled:()=>S.seatEarned&&S.cs<1.25,
    get:()=>S.cs,hit:()=>[0,1,2.735-S.cs,.13],set:v=>{S.cs=cl(v,0,1.25)},
    end:()=>{if(S.cs>1.13){S.cs=1.25;sfx('latch',4)}}})
  bind(chair,{station:4,id:'seatback',kind:'pull',name:'Harness',axis:[0,1,0],
    enabled:()=>S.seatEarned&&S.cs===1.25&&!S.coreFit,
    hit:()=>[0,1.065+S.chair,.59+1.067*cos(Math.asin(S.chair/1.06)),.139],
    get:()=>S.chair,set:v=>{
      if(S.canopyFit&&S.visor<1.33)return
      S.chair=cl(v,0,1.06)
    },end:()=>{if(S.chair>.974){S.chair=1.06;sfx('latch',4)} S.seatFit=S.chair===1.06}})
  // Counterweight rides a sprung rail. Hanging the mass also takes up hoist slack.
  const weightRail=group(pod,-1.62,0,-.48),mass=group(weightRail)
  for(let i of [-1,1]){
    cyl(weightRail,titanium,i*.225,1.82,0,.032,3.08)
    box(weightRail,carbon,0,1.8+i*1.49,0,.584,.137,.195)
  }
  cyl(weightRail,coral,0,2.74,.061,.056,.57,'x')
  for(let [r,h,d,m] of [[.177,0,.439,nickel],[.194,.2,.041,carbon],[.178,.247,.02,mint],[.194,-.207,.046,carbon]]){
    cyl(mass,m,0,h,0,r,d)
  }
  cyl(mass,coral,0,0,.243,.055,.468,'x')
  for(let s of [-1,1])rod(mass,carbon,[s*.157,0,0],[s*.157,0,.234],.034)
  const pulleyLine=cyl(weightRail,carbon,0,2.44,0,.019,1)
  // The bell-crank at the top of the guide carries the return over the shoulder.
  const sheave=wheel(weightRail,.158,3.29,.004,.139,5,nickel)
  cyl(weightRail,carbon,.296,3.832,0,.016,1.094)
  const idler=wheel(weightRail,.434,4.381,.004,.139,5,nickel)
  cyl(weightRail,carbon,.853,4.52,0,.016,.856,'x')
  cyl(weightRail,titanium,.437,4.984,-.056,.035,1.33)
  const sling=cyl(weightRail,carbon,1.272,4.39,0,.016,.32)
  bind(mass,{station:4,id:'counter',kind:'pull',axis:[0,1,0],name:'Counterweight',get:()=>S.mass,
    hit:()=>[-1.62,1+S.mass,.765,.134],enabled:()=>S.weight&&!S.weightHung,
    set:v=>{S.mass=cl(v,0,1.6)},end:()=>{if(S.mass>1.46){S.mass=1.6;S.weightHung=true;sfx('latch',4)}}})
  // A release rail sits above the bed; the perimeter gasket compresses against the last skin.
  const ropesTop=[]
  for(let s of [-1,1])ropesTop.push(cyl(pod,carbon,s*.55,4.4,0,.018,1))
  bind(roof,{station:4,id:'canopy',kind:'pull',name:'Canopy yoke',axis:[0,-1,0],
    enabled:()=>S.weight&&!S.canopyFit,get:()=>S.roofDrop,
    hit:()=>[0,4.462-S.roofDrop,2.02,.15],
    set:v=>{
      const limit=S.shellFit&&S.weightHung?1.08:S.shellFit?.8:.48
      v=cl(v,0,limit);stepSound(v,S.roofDrop,.155,'ratchet',4);S.roofDrop=v
    },end:()=>{if(S.roofDrop>.991){S.roofDrop=1.08;S.canopyFit=true;sfx('heavy',4)}else S.roofDrop=0}})
  bind(visor,{station:4,id:'hatch',kind:'turn',axis:[0,-1,0],name:'Hinged glass',origin:[.714,1.92,1.767],
    enabled:()=>S.canopyFit&&!S.coreFit,get:()=>-S.visor,
    hit:()=>[.714-1.324*cos(S.visor)+.213*sin(S.visor),1.968,1.767+1.324*sin(S.visor)+.213*cos(S.visor),.14],
    set:v=>{S.visor=cl(-v,S.seatFit?0:.41,1.72)},end:()=>{if(S.visor<.128){S.visor=0;sfx('latch',4)}}})
  // Two journal pads set concentricity. Loose bearings precess; over-tight ones seize.
  const pads=[]
  const axle=group(pod,-1.44,1.14,1.19),skid=group(axle),rotor=group(skid),bearingCage=group(axle)
  const ringGold=mat(0xb99563,55)
  const halo=ring(rotor,ringGold,0,0,0,.563,.081)
  for(let h of [-.061,.061])ring(rotor,nickel,0,0,h,.565,.023)
  for(let i=0;i<13;i++){let a=i*tau/13;box(rotor,i?carbon:coral,.567*cos(a),.567*sin(a),.081,.108,.031,.015).rotation.z=a}
  box(axle,carbon,0,-.361,-.221,.537,.774,.217)
  cyl(axle,titanium,0,0,-.178,.447,.139,'z')
  cyl(axle,carbon,0,0,-.071,.347,.114,'z')
  const fly=wheel(axle,0,0,-.021,.462,6,nickel)
  const rotorLamp=cyl(axle,carbon,0,0,.112,.073,.082,'z')
  for(let i of [0,1]){
    const s=i?1:-1, target=i?.31:.22, key=i?'padR':'padL',arm=group(bearingCage)
    pads.push(arm)
    box(bearingCage,titanium,s*.911,0,-.115,.621,.13,.168)
    box(bearingCage,mint,s*(1.056-target),0,.011,.035,.382,.059)
    box(arm,carbon,0,0,.039,.269,.199,.141)
    cyl(arm,coral,0,0,.111,.088,.076,'z')
    box(arm,nickel,0,0,.161,.019,.154,.011)
    bind(arm,{id:key,station:4,name:'Bearing shoe',kind:'pull',axis:[-s,0,0],
      enabled:()=>S.ringFit&&!S.coreFit,get:()=>S[key],
      hit:()=>[-1.44+s*(1.056-S[key]),1.14,2.35,.104],
      set:v=>{if(Math.abs(S[key]-v)>.001){S.ringTrue=false;runLength=0} S[key]=cl(v,0,.411)},
      end:()=>{if(Math.abs(S[key]-target)<.048){S[key]=target;sfx('click',4)}}})
  }
  let speed=0,runLength=0,inHand=false,clink=0
  const error=()=>Math.abs(.22-S.padL)+Math.abs(.31-S.padR)
  const seized=()=>S.padL>.274||S.padR>.364
  const railStock=group(pod,-2.57,.447,1.19)
  box(railStock,carbon,0,0,0,2.868,.082,.203)
  cyl(railStock,nickel,0,.042,0,.027,2.886,'x')
  bind(skid,{id:'ringRail',station:4,kind:'pull',axis:[1,0,0],name:'Cast rim',
    enabled:()=>S.cast&&!S.ringFit,get:()=>S.rail,
    hit:()=>[-3.31+S.rail,1.712,2.27,.13],
    set:v=>{S.rail=cl(v,0,1.87)},end:()=>{if(S.rail>1.72){S.rail=1.87;S.ringFit=true;sfx('heavy',4)}}})
  function turn(diff){
    let next=S.spin+diff
    if(Math.abs(Math.floor(next/tau)-Math.floor(S.spin/tau))&&error()>.05)sfx('grind',4)
    runLength+=diff
    S.spin=next
    if(Math.abs(runLength)>=tau&&error()<.05&&!S.ringTrue){S.ringTrue=true;sfx('chime',4)}
  }
  bind([rotor,fly],{id:'spin',station:4,kind:'turn',origin:[-1.44,1.14,2.24],name:'Drive rim',
    enabled:()=>S.ringFit&&!S.coreFit,get:()=>S.spin,
    start:()=>{inHand=true;speed=0},
    set:v=>{
      if(seized()){if(clink<=0){sfx('grind',4);clink=.2}return}
      const diff=v-S.spin
      speed=cl(diff*20,-9,9); turn(diff)
    },end:()=>{inHand=false}})
  const lightIn=light(0,1.86,1,0x96eaff,0,4)
  // Engraved ground dial, paired carbon runners and inspection lamps.
  const dial=tex((c,n)=>{
    c.translate(n/2,n/2);c.lineCap='round'
    c.fillStyle='#10232f';c.beginPath();c.arc(0,0,490,0,tau);c.fill()
    for(let j=0;j<50000;j++){c.fillStyle=j%2?'#ffb3540c':'#07151723';c.fillRect(rnd()*n-n/2,rnd()*n-n/2,.7+rnd()*15,1)}
    c.strokeStyle=c.fillStyle='#cddbe0'
    for(let r of [318,325,374,377,464,471,481]){
      c.lineWidth=r===374?4:1.5;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    c.font='bold 19px Georgia';c.textAlign='center'
    for(let i=0;i<240;i++){
      c.fillRect(-.66,-462,1.32,i%5?7:i%10?15:23)
      if(i%10===0)c.fillText(String(i/10||24),0,-411)
      if(i%30===0){c.beginPath();c.moveTo(-22,-354);c.lineTo(0,-341);c.lineTo(22,-354);c.stroke()}
      c.rotate(tau/240)
    }
  },1024)
  mesh(pod,new T.CircleGeometry(1.98,96),new T.MeshPhongMaterial({map:dial}),0,.307,0).rotation.x=-pi/2
  const trim=group(pod), cornice=group(roof), cart=group(car), hull=group(keel)
  for(let i=0;i<48;i++){
    const a=i*pi/24, u=sin(a), v=cos(a)
    cyl(trim,titanium,2.067*u,.16,2.067*v,.029,.035)
    if(i%2===1){
      box(hull,titanium,.909*u,.394,.909*v,.052,.17,.026).rotation.y=a
    }
    if(i%6===0){
      const clamp=group(hull,.919*u,.398,.919*v)
      clamp.rotation.y=a
      box(clamp,titanium,0,0,0,.109,.197,.053)
      for(let sign of [-1,1])cyl(clamp,carbon,0,.062*sign,.029,.017,.012,'z')
    }
  }
  for(let s of [-1,1]){
    for(let t of [-1,1]){
      const p=group(trim,1.12*s,0,1.31*t)
      cyl(p,carbon,0,.365,0,.127,.11)
      cyl(p,carbon,0,.457,0,.094,.17)
      cyl(p,lit,0,.559,0,.065,.117)
      cyl(p,titanium,0,.636,0,.116,.048)
      glow(p,0,.556,0,.49)
    }
    box(trim,nickel,1.536*s,.469,0,.919,.043,.112)
    for(let j=0;j<7;j++)box(trim,nickel,(1.265+j*.086)*s,.489,.187,.023,.017,.092)
    for(let k=0;k<4;k++)bolt(cart,s*(.482+.115*k),-.011,1.005)
    box(cart,titanium,0,s*.115,1.003,1.78,.017,.03)
    box(cart,carbon,s*.936,0,0,.062,.34,2.03)
  }
  ring(cornice,carbon,0,-.014,0,.955,.027,'y')
  for(let a of [.31,.46])ring(hull,nickel,0,a,0,.926,.015,'y')
  for(let p of [trim,cornice,cart,hull,chair,drum])batch(p,true)
  for(let p of [fly,rotor])batch(p)
  for(let p of [...panes,roof,chair,trim,hull])pool(p)
  // The lifting frame and all test gear stay with the works. The four skins
  // move from the crane datum into the vehicle's local coordinates on transit.
  const fixedRig=group(pod)
  for(const o of [...pod.children])if(![fixedRig,keel,couch,gantry].includes(o))fixedRig.add(o)
  const vehicle=group(pod), carrier=group(vehicle,5,0,0), feet=group(vehicle)
  vehicle.add(keel,couch,gantry)
  mesh(feet,new T.CylinderGeometry(.858,.586,.217,12),carbon,0,.23,0)
  for(let i=0;i<4;i++){
    const leg=group(feet)
    leg.rotation.y=pi/4+i*pi/2
    box(leg,carbon,0,.035,.91,.36,.07,.41)
    box(leg,titanium,0,.095,.91,.328,.062,.354)
    for(let s of [-1,1]){
      box(leg,titanium,s*.106,.225,.785,.064,.112,.44).rotation.x=.59
      box(leg,carbon,s*.106,.165,.932,.078,.097,.087)
    }
  }
  batch(feet,true)
  let away=false
  window.legacyOff=flag=>{
    away=!!flag
    fixedRig.visible=hoist.visible=!away
    const frame=away?carrier:hoist
    if(deck.parent!==frame)frame.add(deck)
    deck.userData.id=away?4:3
    // No floating parts if looking through the observatory before assembly.
    vehicle.visible=!away||!!(S.keelFit&&S.seatFit&&S.shellFit&&S.canopyFit)
    feet.visible=away
  }
  window.legacyOff(false)
  station(3,{
    views:[{name:'Runway',at:[2.8,2.82,1.75],az:0,el:.1,d:5.95,span:6.8,width:8.9},
           {name:'Sling',at:()=>[x(),y()+.75,1.48],az:.1,el:.21,d:3.55,span:3.85},
           {name:'Tackle',at:()=>[x()+.79,2.29,2.13],az:.05,el:.057,d:4.03,span:4.03,width:3.88},
           {name:'Laps',at:[.58,1.82,1],az:0,el:.09,d:4.75,span:4.3,width:4.3}],
    note:'A high dent on the west pipe. A low one on the east. The uppermost edge of each plate carries the witness marks of the next.',
    status:()=>S.shellFit?'Four seams close.':S.dock?'One leaf can hold the next off its bed.':'The hoist bears against two separate anchors.',
    tick(dt){
      retreat=S.dock?Math.min(1,retreat+dt*.63):0
      movement=Math.max(0,movement-dt*3)
      soundState.wind=S.dock&&retreat<1?.7:movement
      shake=Math.max(0,shake-dt)
      const park=ease(cl(retreat/.46,0,1))
      // The lower crossing beams return into the deck and the high ones
      // retract into the roof before the empty trolley heads back east.
      for(const {a,b} of aprons){
        a.position.y=-2.26*park;b.position.y=2.29*park
        a.visible=b.visible=park<1
      }
      tackle.position.x=rail()-5
      for(let line of lines){
        if(!line.held)line.pull=Math.max(0,line.pull-3.72*dt)
        const h=rest-line.pull+.684*park
        line.hand.position.y=h
        line.whipping.position.y=h
        for(const o of line.whipping.children)o.visible=o.position.y+h<3.37
        line.strand.position.y=(3.39+h+.352)/2
        line.strand.scale.y=3.39-h-.352
        line.pawl.rotation.z=line.sign*.31*sin(line.pull*pi/pitch)
      }
      lamp.material=free()?greenLight:danger
      car.position.set(rail()-5,5.54,0)
      deck.position.set(x()-5,y(),0)
      deck.rotation.z=.06*shake*sin(shake*42)
      hook.position.set(rail()-5,y()+3.82*cl(retreat/.46,0,1),0)
      hook.visible=retreat<.45
      bar.position.x=S.clevis
      drum.rotation.x=(S.cable+3.82*cl(retreat/.46,0,1))*2/.3
      for(let {s,t,fall} of ropes){
        const bottom=hook.position.y+.73
        fall.position.set(rail()-5+s*.72,(5.22+bottom)/2,t*.147)
        fall.scale.y=5.22-bottom
      }
      cheeks.forEach((o,j)=>{
        o.position.y=.305+S.height[j]
        faults[j].visible=S.dock&&!S.stuck[j]&&S.height[j]>=riseFor(j)
        grips[j].visible=!S.canopyFit&&(!S.shellFit||focus===3&&sub===3)
      })
    }
  })
  station(4,{
    views:[{name:'Cradle',at:[0,2.162,1.04],az:-.177,el:.222,d:5.36,span:6.21,width:5.36},
           {name:'Keel',at:[-1.66,.67,1],az:.12,el:.72,d:5.25,span:4.21,width:6.1},
           {name:'Seat',at:[0,1.41,1.52],az:.36,el:.61,d:3.65,span:3.29},
           {name:'Rotor',at:[-2.29,1.14,2.14],az:.03,el:.173,d:3.38,span:3.01,width:4.25},
           {name:'Hinge',at:()=>S.canopyFit?[.191,1.98,1.48]:[0,3.33,1.042],az:-.18,el:.301,d:4.03,span:4.47}],
    note:'A loose journal chatters once per revolution. A tight one won’t turn at all. On the test stand my father used the thin line of light between the bearing shoes.',
    status:()=>S.canopyFit?'The hinge carries the glass.':'A bed with six different couplings.',
    tick(dt){
      keelPark=moveTo(keelPark,S.keelFit,dt*2.2)
      keel.visible=!!S.keelEarned;keelRails.visible=S.keelEarned&&keelPark<1
      keelRails.position.y=-.41*ease(keelPark)
      keelGrip.position.z=-.27*ease(keelPark)
      keelGrip.visible=keelPark<1
      keel.position.set(S.ks-3.35,.33,0)
      keel.rotation.z=(S.keelFit?0:-.05)*(1-S.ks/3.35)
      couch.visible=!!S.seatEarned;seatTrack.visible=S.seatEarned&&!S.seatFit
      couch.position.z=1.25-S.cs
      chair.rotation.x=1.51-Math.asin(S.chair/1.06)*.96
      mastPark=moveTo(mastPark,S.canopyFit,dt*.94)
      const mast=ease(mastPark)
      weightRail.visible=!!S.weight&&mastPark<1
      weightRail.position.y=5.55*mast
      roof.visible=!!S.weight
      yoke.position.z=-.355*ease(Math.min(1,2*mastPark))
      yoke.visible=mastPark<.5
      trim.position.y=-.39*mast
      trim.visible=mastPark<1
      mass.position.y=S.mass+1
      sheave.rotation.z=-S.mass/.139;idler.rotation.z=-S.roofDrop/.139
      sling.position.y=4.38-.5*S.roofDrop;sling.scale.y=.291+S.roofDrop
      pulleyLine.position.y=(4.29+S.mass)/2
      pulleyLine.scale.y=2.29-S.mass
      tracePane.visible=S.era==='now'&&S.cycle>0;prints.map=S.records.at(-1)?.hot?scorch:salt
      visor.visible=!!S.weight;visor.rotation.y=S.visor
      // The three window leaves deploy down the common pintle with the crown.
      const reach=S.roofDrop/1.08
      visor.position.y=3.65-2.06*reach
      roof.position.y=3.861-S.roofDrop
      ropesTop.forEach(o=>{
        o.visible=S.weight&&mastPark<1
        o.scale.y=(.98+S.roofDrop)*(1-mast)
        o.position.y=5.334-o.scale.y/2
      })
      for(let j=0;j<3;j++)panes[j].position.y=(.553+.737*j-1.59)*reach+(1-reach)*(.064*j-.276)
      ghost.visible=focus===4&&sub===0&&!!(S.keelFit||S.seatFit||S.weightHung)&&!S.dock
      // The test bench drops out of the assembly bay after the rotor runs
      // true. Selecting its inspection view makes both journals accessible
      // again, including after a save, until the drive is installed.
      const inspection=focus===4&&sub===3&&!S.coreFit
      standPark=inspection?0:moveTo(standPark,S.ringTrue&&!inHand,dt*1.28)
      axle.visible=!!S.cast&&standPark<1
      axle.position.y=1.14-1.88*ease(standPark)
      rotor.visible=!!S.cast;railStock.visible=S.cast&&!S.ringFit
      bearingCage.visible=S.ringFit
      pads[0].position.x=-1.056+S.padL; pads[1].position.x=1.056-S.padR
      skid.position.x=S.rail-1.87
      if(!inHand&&Math.abs(speed)>.019&&!seized()){
        turn(dt*speed)
        speed*=Math.exp(-dt*(.91+error()*4))
      }
      clink=Math.max(0,clink-dt)
      rotor.rotation.z=fly.rotation.z=S.spin
      rotor.rotation.y=S.ringFit?cl(error()*.78,0,.386)*sin(S.spin):0
      rotor.position.z=.064+(S.ringFit?cl(error(),0,.16)*cos(S.spin):.032)
      rotorLamp.material=S.ringTrue?sky:S.ringFit?danger:carbon
      lightIn.intensity=!vehicle.visible?0:S.run?4.1+sin(clock*2.6):S.shellFit?.72:0
    }
  })
}
