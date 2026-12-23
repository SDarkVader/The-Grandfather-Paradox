"use strict"
// A balanced overhead jib. All dimensions are in metres.
// Its rear saddle leaves the centre track free for the travelling block.
window.buildPodLift=function(parent){
  const ivory=mat(0xe2e4da),ironwork=mat(0x122731),bronze=mat(0xb06e35),nickel=mat(0x839da8)
  const telltale=flat(0xf8a347),current=flat(0x7aeaf0)
  const right=group(parent,.77,0,0)
  const baseX=1.16,baseZ=-1.28,R=Math.hypot(baseX,baseZ),baseY=5.65
  const plane=group(right)
  plane.rotation.y=Math.atan2(-baseZ,baseX)
  const lowPoly=new T.CylinderGeometry(1,1,1,20),hex=new T.CylinderGeometry(1,1,1,6)
  function pin(p,m,x,y,z,r,depth,geo=lowPoly){
    const part=mesh(p,geo,m,x,y,z,r,depth,r)
    part.rotation.x=pi/2
    return part
  }
  function plate(p,m,outline,z,h,b=.009){
    const path=new T.Shape()
    outline.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y))
    path.closePath()
    const shape=new T.ExtrudeGeometry(path,{depth:h,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4})
    mesh(p,shape,m,0,0,z-h/2)
  }
  // Bake colours into rigid bodies, keeping the lamp strips on a separate
  // unlit pass. No matrices are baked across moving hinges.
  const metal=mat(0xffffff);metal.vertexColors=true
  function bake(p){
    p.updateWorldMatrix(true,true)
    const inv=p.matrixWorld.clone().invert(),buckets=new Map()
    p.traverse(o=>{
      if(!o.isMesh)return
      const m=o.material.isMeshPhongMaterial?metal:o.material
      if(!buckets.has(m))buckets.set(m,{pos:[],norm:[],uv:[],idx:[],paint:[]})
      const dst=buckets.get(m),base=dst.pos.length/3
      const g=o.geometry,attr=g.attributes,xf=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
      const normal=new T.Matrix3().getNormalMatrix(xf),v=V()
      for(let i=0;i<attr.position.count;i++){
        v.fromBufferAttribute(attr.position,i).applyMatrix4(xf)
        dst.pos.push(v.x,v.y,v.z)
        v.fromBufferAttribute(attr.normal,i).applyNormalMatrix(normal)
        dst.norm.push(v.x,v.y,v.z)
        if(m===metal){const c=o.material.color;dst.paint.push(c.r,c.g,c.b)}
        dst.uv.push(attr.uv.getX(i),attr.uv.getY(i))
      }
      const n=g.index?g.index.count:attr.position.count
      for(let i=0;i<n;i++)dst.idx.push(base+(g.index?g.index.getX(i):i))
    })
    p.clear()
    for(const [m,a] of buckets){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(a.pos,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(a.norm,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
      if(m===metal)g.setAttribute('color',new T.Float32BufferAttribute(a.paint,3))
      g.setIndex(a.idx)
      mesh(p,g,m,0,0,0)
    }
  }
  function journal(p,x,y,r,thickness){
    pin(p,ironwork,x,y,0,r,thickness)
    for(const side of [-1,1]){
      const face=side*thickness/2
      pin(p,bronze,x,y,face,r*.89,.027)
      pin(p,nickel,x,y,face+.017*side,r*.77,.023)
      pin(p,ironwork,x,y,face+.032*side,r*.53,.024)
      pin(p,nickel,x,y,face+.049*side,r*.31,.021,hex)
      for(let j=0;j<6;j++){
        const a=j*pi/3
        pin(p,ironwork,x+r*.65*cos(a),y+r*.65*sin(a),face+.031*side,.009,.009,hex)
      }
    }
  }
  function pipe(p,m,points,r){
    const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)))
    mesh(p,new T.TubeGeometry(curve,19,r,6,false),m,0,0,0)
  }
  const mount=group(right,baseX,baseY,baseZ)
  // Two trussed outriggers clamp onto the rear upper flange.
  for(const s of [-1,1]){
    const x=s*.275
    box(mount,ironwork,x,.39,.243,.092,.16,.830)
    rod(mount,nickel,[x,.018,.499],[x,.36,-.059],.042)
    box(mount,bronze,x,.23,.502,.176,.43,.416)
    box(mount,ironwork,x,.23,.502,.182,.322,.423)
    for(let h of [.095,.37])pin(mount,nickel,x,h,.726,.034,.041,hex)
  }
  box(mount,ironwork,0,.382,0,.72,.122,.36)
  box(mount,nickel,0,.32,0,.57,.047,.28)
  cyl(mount,bronze,0,.242,0,.194,.13)
  cyl(mount,ironwork,0,.162,0,.229,.043)
  box(mount,ironwork,0,.063,0,.314,.23,.286)
  bake(mount)
  const L1=1.48,L2=1.48
  function link(length,upper){
    const p=group(plane),L=length
    const half=upper?.131:.095
    plate(p,ironwork,[[0,.158],[.31,.19],[L-.15,.129],[L,.096],[L,-.091],[L-.14,-.136],[.26,-.161],[0,-.148]],0,2*half)
    for(const side of [-1,1]){
      const z=side*(half+.018)
      plate(p,ivory,[[.056,.14],[.28,.176],[L-.21,.125],[L-.092,.084],[L-.123,.041],[L-.137,-.07],[L-.208,-.12],[.27,-.144],[.105,-.096],[.15,-.023],[.143,.082]],z,.038)
      plate(p,bronze,[[.218,.074],[.348,.105],[L-.277,.055],[L-.25,.021],[.373,.028],[.238,.004]],z+side*.024,.005,.003)
      plate(p,upper?current:telltale,[[.252,.057],[.355,.089],[L-.289,.05],[L-.273,.032],[.359,.039],[.262,.022]],z+side*.028,.007,.003)
      for(const x of [.205,.358,L-.3,L-.187])pin(p,ironwork,x,-.068,z+side*.026,.014,.02,hex)
      for(let j=0;j<5;j++){
        const tab=box(p,nickel,L-.37-.041*j,-.052,z+side*.022,.018,.068,.007)
        tab.rotation.z=-.44
      }
      const lead=[[.108,.134,z],[.283,.205,z],[.617,.21,z],[L-.298,.181,z],[L-.12,.099,z]]
      pipe(p,ironwork,lead,.024)
      pipe(p,bronze,lead.map(([x,y])=>[x,y+.029,z]),.012)
      for(const x of [.301,L-.331])box(p,nickel,x,x<.5?.20:.17,z,.053,.093,.072)
      const lug=upper?L-.53:.64
      pin(p,nickel,lug,0,side*.17,.056,.147)
      pin(p,ironwork,lug,0,side*.263,.029,.048,hex)
    }
    if(upper){
      // The counterweight rotates with the shoulder's tail, opposite the load.
      box(p,ironwork,-.275,0,0,.43,.128,.173)
      for(let i=0;i<4;i++){
        box(p,i===3?bronze:ironwork,-.37-i*.07,0,0,.062,.273,.329)
        box(p,nickel,-.38-i*.07,0,0,.012,.279,.335)
      }
      journal(p,0,0,.191,.406)
      journal(p,L,0,.15,.362)
    }else journal(p,L,0,.133,.285)
    bake(p)
    return p
  }
  const upper=link(L1,true),fore=link(L2,false)
  // The 2:1 sector and pinion share a module and fixed pitch-centre distance.
  function toothed(teeth,r){
    const g=group(plane),profile=[]
    for(let i=0;i<teeth;i++)for(const [u,step] of [[-.46,-.012],[-.22,.011],[.22,.011],[.46,-.012]]){
      const a=(i+u)*tau/teeth
      profile.push([(r+step)*cos(a),(r+step)*sin(a)])
    }
    plate(g,bronze,profile,0,.038,0)
    pin(g,ironwork,0,0,.018,r*.69,.021)
    pin(g,nickel,0,0,.038,r*.41,.034,hex)
    for(let j=0;j<6;j++){
      const a=j*pi/3
      pin(g,bronze,r*.56*cos(a),r*.56*sin(a),.034,r*.062,.013)
    }
    bake(g)
    return g
  }
  const sector=toothed(24,.127),pinion=toothed(12,.0635)
  const tip=group(plane),jaws=[]
  cyl(tip,ironwork,0,-.109,0,.101,.152)
  cyl(tip,bronze,0,-.168,0,.141,.051)
  cyl(tip,current,0,-.195,0,.108,.025)
  cyl(tip,ironwork,0,-.224,0,.083,.062)
  for(const s of [-1,1]){
    const jaw=group(plane)
    plate(jaw,ivory,[[-.022,.023],[.018,.032],[.158,-.035],[.202,-.147],[.145,-.264],[.074,-.279],[.061,-.246],[.122,-.218],[.148,-.137],[.115,-.076],[-.032,-.017]],0,.098)
    plate(jaw,ironwork,[[.081,-.241],[.145,-.231],[.134,-.266],[.072,-.268]],0,.116,.003)
    journal(jaw,.146,-.075,.044,.108)
    bake(jaw)
    jaws.push({jaw,s})
    pin(tip,bronze,s*.089,-.197,0,.049,.164)
    pin(tip,ironwork,s*.089,-.197,0,.027,.187,hex)
  }
  // Paired operating rods pinned between the two arms. Their stepped
  // sleeves telescope as the elbow folds against the rear beam.
  const barrel=group(plane),shaft=group(plane)
  for(const s of [-1,1]){
    const z=s*.214
    cyl(barrel,ironwork,.225,0,z,.045,.401,'x')
    for(const x of [.081,.369,.406])cyl(barrel,bronze,x,0,z,.054,.035,'x')
    cyl(shaft,nickel,.5,0,z,.022,1,'x')
  }
  bake(barrel);bake(shaft)
  // Parallel bars keep the grab upright even as the elbow passes the wrist.
  const dy=-.261,dx=.17,dragLink=group(plane),elbow=group(plane)
  for(const s of [-1,1]){
    const z=s*.082
    cyl(dragLink,nickel,L2/2,0,z,.022,L2,'x')
    for(const x of [.09,L2-.09])cyl(dragLink,bronze,x,0,z,.033,.096,'x')
    for(const x of [0,L2])pin(dragLink,ironwork,x,0,z,.046,.046)
    for(const p of [elbow,tip]){
      rod(p,ironwork,[0,0,z],[dx,dy,z],.033)
      pin(p,bronze,dx,dy,z,.031,.062)
    }
  }
  bake(dragLink);bake(elbow);bake(tip)
  const follower=group(plane)
  for(const s of [-1,1]){
    const z=s*.082
    cyl(follower,bronze,L1/2,0,z,.025,L1,'x')
    rod(plane,ironwork,[R,baseY,z],[R+dx,baseY+dy,z],.036)
  }
  bake(follower)
  // Mirror the complete train using the same geometry and materials. Only
  // the direct children of the hinge plane move after the rigid parts bake.
  const left=right.clone(true)
  parent.add(left)
  left.position.x=-.77
  left.scale.x=-1
  const mirror=left.children[0].children
  let parked=Number(S.canopyFit),lastY=null,lastOpen=parked,loaded=false
  const smooth=t=>{t=cl(t,0,1);return t*t*(3-2*t)}
  return function update(dt){
    const home=Number(S.canopyFit)
    if(lastY!==null&&parked===home&&lastY===S.roofDrop&&loaded===S.weightHung)return
    const elapsed=podCycle.age('gasket')
    parked=home?cl((elapsed-2.76)/1.72,0,1):0
    const open=smooth(parked/.17),raise=smooth((parked-.14)/.54),fold=smooth((parked-.43)/.57)
    const wx=(R+.16)*fold,wy=4.58-S.roofDrop*(1-raise)+.53*raise+.046*(home?1-smooth((elapsed-.18)/1.34):smooth((S.roofDrop-.94)/.14))
    const tx=wx-R,ty=wy-baseY,length=Math.hypot(tx,ty)
    const a=Math.atan2(ty,tx)+Math.acos(cl((L1*L1+length*length-L2*L2)/(2*L1*length),-1,1))
    const ex=R+L1*cos(a),ey=baseY+L1*sin(a),b=Math.atan2(wy-ey,wx-ex)
    upper.position.set(R,baseY,0);upper.rotation.z=a
    fore.position.set(ex,ey,0);fore.rotation.z=b
    elbow.position.set(ex,ey,0)
    follower.position.set(R+dx,baseY+dy,0);follower.rotation.z=a
    dragLink.position.set(ex+dx,ey+dy,0);dragLink.rotation.z=b
    sector.position.set(ex,ey,.26);sector.rotation.z=b
    pinion.position.set(ex-.1905*cos(a),ey-.1905*sin(a),.26)
    pinion.rotation.z=3*a-2*b+pi/12
    tip.position.set(wx,wy,0)
    for(const {jaw,s} of jaws){
      jaw.position.set(wx+s*.089,wy-.197,0)
      jaw.rotation.order='YXZ';jaw.rotation.y=s<0?pi:0
      jaw.rotation.z=.71*open
    }
    const x0=ex-.53*cos(a),y0=ey-.53*sin(a),rx=.53*cos(a)+.64*cos(b),ry=.53*sin(a)+.64*sin(b)
    barrel.position.set(x0,y0,0);barrel.rotation.z=Math.atan2(ry,rx)
    shaft.position.copy(barrel.position);shaft.rotation.z=barrel.rotation.z;shaft.scale.x=Math.hypot(rx,ry)
    barrel.scale.x=Math.min(1,shaft.scale.x*1.85)
    for(let i=0;i<plane.children.length;i++){
      const src=plane.children[i],dst=mirror[i]
      dst.position.copy(src.position);dst.quaternion.copy(src.quaternion);dst.scale.copy(src.scale)
    }
    telltale.color.setHex(S.weightHung?0xffaf56:0xe87731)
    if(lastY!==null&&S.era==='now'){
      if(open===1&&lastOpen<1)sfx('latch',4,.4)
      if(parked===1&&lastOpen===1)sfx('gear',4,.25)
      if(parked>0&&parked<1||lastY!==S.roofDrop)soundState.wind=Math.max(soundState.wind||0,.36)
    }
    lastY=S.roofDrop;lastOpen=open;loaded=S.weightHung
  }
}
