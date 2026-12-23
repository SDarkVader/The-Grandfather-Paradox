"use strict"
// The carriage has two rigid bodies. Everything above the trunnions moves
// with the harness grip. The side instruments and runner move with the seat.
window.buildPilotSeat=(couch,chair)=>{
  const pan=group(couch),back=group(chair)
  pan.name='Pilot / seat sled'
  back.name='Pilot / folding harness'
  let seed=1783
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const hide=tex((ctx,n)=>{
    const img=ctx.createImageData(n,n)
    for(let j=0;j<img.data.length;j+=4){
      const c=208+random()*45
      img.data.set([c,c,c,255],j)
    }
    ctx.putImageData(img,0,0)
    ctx.fillStyle='#292d3330'
    for(let j=0;j<3000;j++)ctx.fillRect(random()*n,random()*n,1.6,1)
  },256)
  function leather(c){
    const m=mat(c,28)
    m.map=m.bumpMap=hide
    m.bumpScale=.00075
    m.specular.setHex(0x485452)
    return m
  }
  const teal=leather(0x244449),edge=leather(0x14282e),web=leather(0x364149)
  const steel=mat(0x879c98,72),brushed=mat(0xb8c5b8,96),alloy=mat(0xb77839,53)
  const iron=mat(0x14232b,60),grip=mat(0xd34728,48),cord=mat(0x8e6e4d,16)
  const amber=flat(0xffcb80),glacier=flat(0x86eae7)
  const signed=(x,k)=>Math.sign(x)*Math.abs(x)**k

  // Loft elliptical seams. The width, bolster rise and foam crown are
  // independent along each section and close on a much smaller last row.
  function loft(root,material,rows,seat=false,power=.68,sides=20){
    // Monotone cubic tangents soften the moulded leather without overshoot
    // into the runner clearances. Keep hard corners on the woven straps.
    if(material!==web){
      const slopes=rows.map((row,j)=>row.map((v,k)=>{
        const before=j?rows[j-1]:row,after=j+1<rows.length?rows[j+1]:row
        const left=j?(v-before[k])/(row[0]-before[0]):0
        const right=j+1<rows.length?(after[k]-v)/(after[0]-row[0]):0
        if(!j||j===rows.length-1)return left+right
        return left*right>0?2*left*right/(left+right):0
      }))
      const smooth=[]
      for(let i=0;i<rows.length-1;i++){
        const a=rows[i],b=rows[i+1],step=b[0]-a[0]
        smooth.push(a)
        for(const t of [1/3,2/3]){
          const f=t*t*(3-2*t)
          smooth.push(a.map((v,k)=>v*(1-f)+f*b[k]+step*t*(1-t)*((1-t)*slopes[i][k]-t*slopes[i+1][k])))
        }
      }
      rows=smooth.concat([rows.at(-1)])
    }
    const pos=[],uv=[],indices=[]
    for(let j=0;j<rows.length;j++){
      const [h,w,c,d,off=0]=rows[j]
      for(let k=0;k<sides;k++){
        const a=k*tau/sides
        const x=off+w*signed(sin(a),power),z=c+d*signed(cos(a),power)
        if(seat)pos.push(x,z,-h)
        else pos.push(x,h,z)
        uv.push(k/sides,j/(rows.length-1))
        if(j){
          const b=(j-1)*sides,u=b+k,v=b+(k+1)%sides
          indices.push(u,v,u+sides,v,v+sides,u+sides)
        }
      }
    }
    const last=(rows.length-1)*sides
    for(let i=1;i<sides-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices);g.computeVertexNormals()
    return mesh(root,g,material,0,0,0)
  }
  function welt(root,m,path,r,n=15,closed=false){
    const spline=new T.CatmullRomCurve3(path.map(p=>V(...p)),closed)
    return mesh(root,new T.TubeGeometry(spline,n,r,6,closed),m,0,0,0)
  }
  const pin=(p,m,x,y,z,r,h,axis='x')=>{
    const part=mesh(p,new T.CylinderGeometry(r,r,h,r<.03?10:24),m,x,y,z)
    if(axis==='x')part.rotation.z=pi/2
    if(axis==='z')part.rotation.x=pi/2
    return part
  }

  // Rolled seat pan, saddle, thigh bolsters and the two rail shoes.
  loft(pan,iron,[[-.454,.29,.612,.005],[-.421,.377,.608,.028],[-.309,.419,.577,.042],
    [-.086,.417,.555,.058],[.24,.403,.561,.053],[.412,.415,.612,.052],[.48,.363,.62,.03]],true,.38)
  loft(pan,teal,[[-.409,.164,.651,.005],[-.394,.244,.652,.031],[-.36,.273,.653,.052],
    [-.304,.275,.652,.064],[-.253,.279,.648,.066],[-.07,.27,.639,.054],
    [.126,.252,.632,.047],[.31,.256,.634,.04],[.407,.219,.637,.024]],true,.56)
  for(const s of [-1,1]){
    const x=v=>s*v
    loft(pan,edge,[[-.423,.02,.657,.014,x(.304)],[-.399,.078,.656,.038,x(.302)],
      [-.30,.11,.65,.063,x(.31)],[-.205,.101,.679,.082,x(.334)],
      [.01,.092,.692,.083,x(.34)],[.18,.096,.664,.065,x(.339)],
      [.31,.09,.644,.039,x(.327)],[.408,.058,.643,.035,x(.33)]],true)
    welt(pan,cord,[[x(.18),.669,.401],[x(.221),.704,.313],[x(.235),.698,.2],
      [x(.22),.676,-.052],[x(.207),.675,-.249],[x(.21),.653,-.371]],.0031)
    welt(pan,steel,[[x(.306),.625,.446],[x(.393),.608,.36],[x(.414),.59,.11],
      [x(.412),.578,-.095],[x(.404),.597,-.237],[x(.409),.65,-.371]],.012)
    box(pan,iron,x(.383),.54,-.035,.082,.088,.681)
    for(const z of [-.317,.206]){
      pin(pan,steel,x(.397),.549,z,.059,.073)
      pin(pan,alloy,x(.438),.549,z,.039,.014)
      pin(pan,iron,x(.45),.549,z,.021,.009)
    }
    box(pan,steel,x(.311),.629,.42,.058,.068,.138).rotation.x=-.47
    pin(pan,brushed,x(.316),.661,.485,.056,.037)
    pin(pan,iron,x(.355),.661,.485,.044,.022)
  }
  // Raked back, side rolls and floating three-piece head restraint. All
  // forward upholstery is set behind the folding axis to clear the saddle.
  loft(back,iron,[[.005,.37,-.146,.042],[.104,.39,-.172,.064],[.313,.36,-.219,.056],
    [.542,.398,-.251,.058],[.68,.425,-.253,.057],[.764,.372,-.246,.042],
    [.836,.278,-.234,.044],[.97,.265,-.224,.055],[1.05,.207,-.191,.049],
    [1.077,.128,-.171,.032]],false,.49)
  loft(back,teal,[[.021,.157,-.115,.031],[.058,.234,-.109,.054],[.177,.232,-.109,.073],
    [.273,.228,-.115,.064],[.415,.239,-.143,.058],[.575,.284,-.154,.054],
    [.707,.29,-.158,.058],[.775,.258,-.147,.046],[.813,.18,-.148,.026]],false,.6)
  loft(back,teal,[[.78,.12,-.132,.019],[.802,.201,-.121,.051],[.846,.219,-.115,.068],
    [.959,.219,-.114,.076],[1.025,.194,-.121,.059],[1.053,.138,-.135,.044],
    [1.062,.059,-.15,.026]],false,.56)
  for(const s of [-1,1]){
    const x=v=>s*v
    loft(back,edge,[[.043,.047,-.132,.033,x(.264)],[.135,.076,-.122,.064,x(.274)],
      [.24,.093,-.114,.069,x(.296)],[.397,.084,-.119,.071,x(.305)],
      [.497,.057,-.151,.062,x(.312)],[.583,.068,-.147,.072,x(.328)],
      [.69,.09,-.129,.081,x(.337)],[.749,.074,-.124,.063,x(.321)],
      [.771,.046,-.133,.026,x(.294)]])
    loft(back,edge,[[.806,.015,-.089,.015,x(.174)],[.83,.059,-.082,.043,x(.197)],
      [.951,.074,-.086,.064,x(.217)],[1.019,.056,-.103,.048,x(.197)],
      [1.048,.029,-.12,.019,x(.171)]])
    welt(back,cord,[[x(.235),.076,-.079],[x(.243),.227,-.054],[x(.243),.406,-.07],
      [x(.28),.53,-.115],[x(.282),.684,-.059],[x(.255),.75,-.087]],.0038)
    welt(back,cord,[[x(.112),.808,-.064],[x(.134),.918,-.043],[x(.127),1.007,-.061],
      [x(.1),1.031,-.074],[0,1.041,-.078]],.0035)
    welt(back,steel,[[x(.399),.002,0],[x(.387),.124,-.133],[x(.354),.355,-.19],
      [x(.399),.585,-.201],[x(.419),.709,-.19],[x(.33),.763,-.192],
      [x(.269),.844,-.186],[x(.242),1.001,-.199],[x(.165),1.058,-.181]],.022)
    // Harness run follows the lumbar crown. Twin stitched selvages, three
    // rounded rectangular catches and a pin in the keeper on each strap.
    const run=[[.055,.082,-.036],[.107,.094,-.025],[.195,.118,-.016],
      [.319,.137,-.034],[.51,.16,-.068],[.653,.178,-.078],[.744,.188,-.075],[.803,.19,-.102]]
    loft(back,web,run.map(([h,u,z])=>[h,.047,z,.012,x(u)]),false,.29,12)
    const belt=new T.CatmullRomCurve3(run.map(([h,u,z])=>V(x(u),h,z)))
    for(let k=0;k<2;k++){
      const off=k?.036:-.036
      for(let i=0;i<32;i++){
        const a=belt.getPointAt((i+.15)/32),b=belt.getPointAt((i+.76)/32)
        const thread=box(back,cord,a.x+off,a.y,a.z+.013,.0025,a.distanceTo(b),.0019)
        thread.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
      }
    }
    for(const v of [.135,.433,.885]){
      const center=belt.getPointAt(v),axis=belt.getTangentAt(v)
      const clip=group(back,center.x,center.y,center.z+.018)
      clip.quaternion.setFromUnitVectors(V(0,1,0),axis)
      const ends=[[-.058,0,0],[-.053,.03,0],[-.042,.036,0],[.042,.036,0],
        [.053,.03,0],[.058,0,0],[.053,-.03,0],[.042,-.036,0],[-.042,-.036,0],[-.053,-.03,0]]
      welt(clip,brushed,ends,.0084,24,true)
      pin(clip,brushed,0,0,.002,.008,.113)
      box(clip,alloy,0,.017,.009,.021,.034,.012)
      if(v!==.433)box(clip,grip,0,-.026,.007,.075,.01,.007)
    }
    pin(back,iron,x(.408),0,0,.089,.155)
    pin(back,steel,x(.48),0,0,.083,.031)
    pin(back,alloy,x(.501),0,0,.058,.016)
    pin(back,iron,x(.514),0,0,.037,.011)
    box(back,brushed,x(.521),0,0,.006,.014,.058).rotation.x=.75
    // Centerline of the original grip is also the resolver's hit position.
    welt(back,steel,[[x(.246),.948,-.134],[x(.241),1.035,-.134],
      [x(.239),1.084,-.082],[x(.239),1.084,0]],.022)
    pin(back,brushed,x(.233),1.084,0,.048,.043)
    pin(back,iron,x(.29),1.084,0,.038,.016)
    for(const u of [.139,.165,.191])pin(back,alloy,x(u),1.084,0,.041,.009)

    // Inboard-facing wrist desks. Recessed needle gauges have an amber
    // inspection light beneath the cowl and two cut-off switch stems.
    const wrist=group(pan,x(.499),.832,.168)
    wrist.rotation.y=-s*.21
    welt(pan,iron,[[x(.49),.666,-.351],[x(.5),.742,-.207],[x(.51),.797,.116],[x(.508),.82,.237]],.047)
    welt(pan,alloy,[[x(.527),.64,-.318],[x(.537),.713,-.184],[x(.549),.761,.116],[x(.541),.796,.22]],.011)
    loft(pan,teal,[[-.119,.038,.825,.019,x(.507)],[-.064,.067,.83,.041,x(.508)],
      [.106,.074,.816,.051,x(.504)],[.193,.042,.795,.038,x(.497)],[.22,.018,.792,.015,x(.494)]],true)
    const panel=group(wrist,0,.017,.037)
    panel.rotation.x=-.67
    loft(panel,iron,[[-.113,.057,0,.018],[-.108,.076,0,.027],[-.09,.083,0,.033],
      [.086,.083,0,.033],[.104,.074,0,.028],[.108,.063,0,.019]],false,.34,16)
    box(panel,steel,0,.101,.033,.169,.016,.031)
    box(panel,amber,0,.089,.039,.117,.009,.01)
    pin(panel,alloy,0,.015,.038,.06,.025,'z')
    pin(panel,iron,0,.015,.055,.05,.011,'z')
    for(let i=-4;i<=4;i++){
      const a=i*.48
      box(panel,i===3?amber:brushed,.039*sin(a),.015+.039*cos(a),.062,.004,.011,.003).rotation.z=-a
    }
    box(panel,glacier,x(.011),.027,.064,.006,.046,.004).rotation.z=-s*.63
    pin(panel,brushed,0,.015,.067,.009,.006,'z')
    for(const i of [-1,0,1])pin(panel,i===s?amber:steel,i*.04,-.073,.041,.012,.015,'z')
    glow(panel,0,.085,.053,.195,0xffa84d)
  }
  pin(back,grip,0,1.084,0,.042,.578)
  // The reverse of the tipped seat is the first surface the player sees.
  // Two formed braces protect the inspection louvres during handling.
  for(const s of [-1,1]){
    welt(back,steel,[[s*.315,.028,-.164],[s*.289,.174,-.249],[s*.241,.349,-.283],
      [s*.216,.616,-.317],[s*.219,.732,-.298],[s*.113,.938,-.278]],.02)
    for(let j=0;j<4;j++)pin(back,alloy,s*.212,.507+.051*j,-.334,.014,.018,'z')
  }
  for(let j=0;j<6;j++){
    const y=.381+.046*j
    const vent=box(back,iron,0,y,-.299-.013*Math.sin(j*.41),.336,.026,.033)
    vent.rotation.x=.48
    box(back,steel,0,y-.005,vent.position.z-.018,.321,.005,.006)
  }
  pin(back,edge,0,1.084,0,.043,.176)
  for(let j=-3;j<=3;j++)pin(back,cord,j*.022,1.084,0,.044,.0035)

  // Collapse the rigid lofts and fittings to a single indexed mesh per
  // material per body. Preserve the panel normals, including hard edges.
  function weld(root){
    const buckets=new Map(),remove=[]
    root.updateWorldMatrix(true,true)
    const inv=root.matrixWorld.clone().invert(),p=V(),n=V()
    root.traverse(o=>{
      if(!o.isMesh)return
      const m=o.material,geo=o.geometry,at=geo.attributes
      if(!buckets.has(m))buckets.set(m,{xyz:[],normal:[],uv:[],indices:[]})
      const b=buckets.get(m),start=b.xyz.length/3
      const matrix=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
      const normal=new T.Matrix3().getNormalMatrix(matrix)
      for(let i=0;i<at.position.count;i++){
        p.fromBufferAttribute(at.position,i).applyMatrix4(matrix)
        n.fromBufferAttribute(at.normal,i).applyNormalMatrix(normal)
        b.xyz.push(p.x,p.y,p.z)
        b.normal.push(n.x,n.y,n.z)
        b.uv.push(at.uv.getX(i),at.uv.getY(i))
      }
      if(geo.index)for(const index of geo.index.array)b.indices.push(index+start)
      else for(let i=0;i<at.position.count;i++)b.indices.push(start+i)
      remove.push(o)
    })
    for(const obj of remove)obj.removeFromParent()
    for(const [m,b] of buckets){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
      g.setIndex(b.indices)
      mesh(root,g,m,0,0,0)
    }
  }
  weld(pan)
  weld(back)
}
