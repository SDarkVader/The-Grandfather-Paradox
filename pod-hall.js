"use strict"
// Rolled-iron service galleries and glazed roof lantern of the plate shop.
// All elevations are measured from the existing slipway.
window.buildPodHall=function(parent){
 const raw=new T.Group()
 parent.userData.architecture=true
 const paint=(t,k)=>{const m=mat(t,k);m.side=T.DoubleSide;return m}
 const coal=paint(0x101d22,20),oil=paint(0x183340,48),teal=paint(0x246071,54)
 const band=paint(0x56696d,86),tin=paint(0xb7c7bf,95),br=paint(0xa7703e,69)
 const cork=paint(0x5c2c1a,24)
 const gold=flat(0xffab57),wick=flat(0xffdfa3),ray=flat(0x88eff6),cool=flat(0x3ea7b4)
 for(const m of [gold,wick,ray,cool])m.side=T.DoubleSide
 const amber=new T.MeshBasicMaterial({map:soft,color:0xff7d25,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.47,side:T.DoubleSide})
 const blue=amber.clone();blue.color.setHex(0x3bd5f8);blue.opacity=.29
 const haze=new T.MeshBasicMaterial({color:0x0b2a39,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 const quad=(p,m,x,y,z,w,h)=>mesh(p,plane,m,x,y,z,w,h,1)
 const stud=new T.CylinderGeometry(1,1,1,8)
 const nut=(p,m,x,y,z,r,h)=>mesh(p,stud,m,x,y,z,r,h,r).rotation.x=pi/2
 const pipe=(p,m,path,r,n=18)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>V(...a))),n,r,5),m,0,0,0)
 // One strip of a rolled section. Seams between strips retain their hard
 // normals while the radius on each arch remains smooth.
 function sweep(p,pts,axis=[0,0,1]){
  const dir=V(...axis)
  const edge=pts.map((v,i)=>{
   const dv=V(...pts[Math.min(i+1,pts.length-1)]).sub(V(...pts[Math.max(0,i-1)]))
   return dv.cross(dir).normalize()
  })
  return (m,a,u,b,v)=>{
   const pos=[],uv=[],index=[]
   pts.forEach((point,i)=>{
    for(let j=0;j<2;j++){
     const q=V(...point).addScaledVector(edge[i],j?b:a).addScaledVector(dir,j?v:u)
     pos.push(q.x,q.y,q.z);uv.push(i/(pts.length-1),j)
    }
    if(i){const t=i*2;index.push(t-2,t-1,t,t,t-1,t+1)}
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index);g.computeVertexNormals()
   mesh(p,g,m,0,0,0)
  }
 }
 function rounded(w,h,r){
  const points=[]
  for(let j=0;j<4;j++){
   const x=(j===0||j===3?1:-1)*(w*.5-r),y=(j<2?1:-1)*(h*.5-r)
   for(let i=0;i<=7;i++){
    const a=pi*.5*(j+i/7)
    points.push([x+r*cos(a),y+r*sin(a),0])
   }
  }
  return points.concat([points[0]])
 }
 function jamb(p,w,h,r){
  const lip=sweep(p,rounded(w,h,r))
  lip(coal,-.024,-.03,-.019,.099)
  lip(band,-.019,.099,.012,.126)
  lip(teal,.012,.126,.094,.124)
  lip(tin,.094,.124,.109,.145)
  lip(oil,.109,.145,.157,.143)
  lip(coal,.157,.143,.195,.071)
  lip(oil,.195,.071,.205,-.023)
 }
 function sconce(p,x,y,z,h=.65){
  const g=group(p,x,y,z)
  box(g,coal,0,0,0,.187,h+.2,.079)
  box(g,br,0,0,.045,.125,h+.111,.064)
  box(g,gold,0,0,.081,.083,h,.036)
  box(g,wick,0,0,.106,.044,h-.028,.017)
  for(let j of [-1,1]){
   box(g,tin,0,j*(h/2+.04),.085,.137,.055,.103)
   box(g,coal,j*.059,0,.093,.013,h,.038)
  }
  quad(g,amber,0,0,.149,1.1,h*2.9)
  quad(g,amber,0,0,.139,.47,h*1.7)
 }
 // The brass edge and shadow line follow the bowed inspection walk.
 function gallery(g,pts,d=.99){
  const rail=sweep(g,pts,[0,1,0])
  rail(oil,-d,0,0,0)
  rail(coal,-d,-.192,-.017,-.192)
  rail(teal,-.017,-.192,.063,-.119)
  rail(band,.063,-.119,.061,-.031)
  rail(tin,.061,-.031,0,0)
  rail(coal,.062,-.108,.064,-.079)
  rail(br,.062,-.069,.064,-.059)
  rail(coal,.032,-.171,.031,-.228)
  rail(cool,.031,-.228,-.042,-.244)
  for(const [h,r,m] of [[.385,.014,band],[.84,.026,br]]){
   rail(m,0,h-r,r,h-.004)
   rail(m,r,h-.004,0,h+r)
   rail(m,0,h+r,-r,h)
  }
  let length=0
  for(let j=0;j<pts.length;j++){
   const [x,y,z]=pts[j]
   if(j)length+=V(...pts[j-1]).distanceTo(V(x,y,z))
   if(j===0||length>.86||j===pts.length-1){
    mesh(g,stud,band,x,y+.417,z,.017,.836,.017)
    mesh(g,stud,br,x,y+.088,z,.032,.155,.032)
    length=0
   }
  }
 }
 function barLamp(g,x,y,z,w){
  box(g,coal,x,y,z,w+.188,.166,.162)
  box(g,br,x,y,z+.082,w+.12,.105,.083)
  box(g,gold,x,y,z+.124,w,.066,.037)
  box(g,wick,x,y,z+.15,w-.029,.035,.024)
  quad(g,amber,x,y,z+.194,w*1.73,.94)
  quad(g,amber,x,y,z+.201,w*1.34,.47)
 }
 for(let s of [-1,1]){
  const wall=group(raw,s*9.24,0,.47)
  wall.rotation.y=-s*pi/2
  const line=[]
  for(let k=-18;k<=18;k++){
   const f=k/18
   line.push([5.86*f,4.05,1.21-.92*Math.pow(f,8)])
  }
  gallery(wall,line,1.36)
  quad(wall,haze,0,2.16,-.54,15.83,2.83)
  quad(wall,oil,0,4.781,-.289,15.78,2.32)
  for(let x of [-4.2,-1.4,1.4,4.2]){
   const frame=group(wall,x,4.908,-.2)
   jamb(frame,2.235,1.217,.212)
   quad(frame,coal,0,0,-.023,2.259,1.289)
   for(let j=-3;j<=3;j++){
    box(frame,band,.293*j,0,.014,.022,1.125,.037)
    if((x<0?j:j+1)%3===0)box(frame,br,.293*j-.112,-.32,.021,.125,.156,.044)
   }
   box(frame,cool,0,.512,.019,1.8,.027,.023)
   for(let i=0;i<2;i++)pipe(frame,coal,[[-.811,.412,.102],[-.685,-.111,.362],[-.431,-.195-i*.159,.374],[.061,.184,.297],[.846,.511,.085]],.023,14)
  }
  for(const level of [1.26,3.38,3.66]){
   box(wall,oil,0,level,.082,15.95,.136,.209)
   box(wall,band,0,level+.062,.194,15.95,.028,.044)
  }
  for(const z of [-5.13,-2.47,.28,3,5.7]){
   const col=group(wall,s*(z-.47),0,0)
   const edge=sweep(col,[[0,.04,.362],[0,.34,.362],[0,.52,.295],[0,.76,.184],[0,.93,.145],
    [0,2.96,.145],[0,3.15,.176],[0,3.37,.292],[0,3.58,.516],[0,3.76,.806],[0,3.87,1.043]],[1,0,0])
   edge(oil,0,-.204,0,.204)
   for(let j of [-1,1]){
    edge(band,-.018,j*.176,.014,j*.142)
    edge(coal,.014,j*.142,.014,j*.103)
    edge(teal,0,j*.204,-.43,j*.204)
   }
   box(col,coal,0,.21,.187,.58,.42,.49)
   box(col,br,0,.43,.2,.55,.052,.49)
   sconce(col,0,2.02,.194,.791)
  }
  // Glazed cases of spare windings in the lee of the structural ribs.
  for(const z of [-3.8,-1.11,1.64,4.35]){
   const p=group(wall,s*(z-.47),1.905,.211)
   const tall=z===1.64
   if(tall&&s<0){
    // West cabinet rides down in front of the stationary press.
    window.westCabinet=p
    p.name='West winding display'
    p.position.set(-8.05,1.905,z);p.rotation.y=pi/2
    parent.add(p)
    const pocket=group(wall,s*(z-.47),1.875,.244)
    box(pocket,coal,0,0,-.075,2.52,3.38,.12)
    for(const side of [-1,1]){
     box(pocket,oil,side*1.214,0,.425,.112,3.75,1.02)
     box(pocket,band,side*1.172,0,.923,.047,3.75,.052)
     box(pocket,br,side*1.17,0,.96,.018,3.75,.028)
    }
    box(pocket,coal,0,-1.71,.422,2.41,.328,1.03)
    box(pocket,band,0,-1.537,.45,2.4,.029,1.05)
    box(pocket,oil,0,1.635,.433,2.43,.273,1.07)
    barLamp(pocket,0,1.61,.986,1.45)
   }
   const h=tall?2.63:1.86
   if(tall||z===-1.11){
    box(p,coal,0,0,-.142,2.265,h+.31,.24)
    box(p,oil,0,0,-.024,2.04,h+.202,.059)
    jamb(p,1.941,h,.221)
    const rows=tall?4:3
    for(let y=0;y<rows;y++){
     const row=group(p,0,-h*.5+.137+y*(h-.26)/rows,.026)
     box(row,band,0,0,0,1.92,.057,.172)
     box(row,br,0,-.019,.083,1.871,.012,.021)
     for(let j=-2;j<=2;j++){
      const x=j*.354,h=.246+.091*(1+sin(y*3.72+j*53+s))
      const color=[br,cork,teal,band][(j+6+y)%4]
      mesh(row,stud,color,x,.022+h*.5,0,.12,h,.114)
      for(let off of [.055,h+.014])mesh(row,stud,band,x,off,0,.144,.045,.137)
      const warm=(y+j*7+s)%3===0
      if(warm||color===teal){
       mesh(row,stud,warm?gold:cool,x,h*.63,0,.128,.032,.123)
       box(row,tin,x,h*.427,.118,.074,.034,.018)
      }else box(row,br,x,h*.58,.118,.098,.043,.011)
     }
     quad(row,y%2?blue:amber,0,.29,.133,2.48,.91)
    }
    quad(p,haze,0,0,.168,1.901,h-.073)
    barLamp(p,0,h*.5-.052,.166,1.24)
    box(p,coal,0,-h*.5-.187,.07,2.15,.12,.247)
   }else{
    // A turned reveal connects the observation glass to the architrave.
    jamb(p,1.975,2.04,.357)
    const reveal=sweep(p,rounded(1.975,2.04,.357))
    reveal(oil,-.022,-.026,.038,-.72)
    reveal(coal,.199,-.019,.228,-.343)
    reveal(band,.228,-.343,.226,-.682)
    box(p,coal,0,1.192,-.102,2.166,.355,.462)
    box(p,oil,0,-1.53,-.162,2.237,.885,.62)
    box(p,band,0,-1.187,-.136,2.237,.036,.648)
    box(p,br,0,-1.263,-.136,2.237,.023,.648)
    barLamp(p,0,1.386,.135,1.02)
   }
  }
  // Insulated feeds run under the balcony before turning into each bay.
  for(let z of [-2.56,3.026]){
   for(let j=0;j<2;j++){
    pipe(wall,j?oil:coal,[[z-1.08,3.866,.67],[z-.827,3.419-j*.13,.744],
      [z-.413,3.367-j*.09,.698],[z+.042,3.596-j*.08,.675],[z+.954,3.884,.492]],.022,14)
   }
  }
 }

 // Upper north flybridge between the drive housings. The central glass
 // stays clear so the lighthouse can still be sighted across the field.
 const north=group(raw,0,0,-7.39)
 mesh(north,new T.CircleGeometry(3.128,80),haze,0,4.49,-.53)
 const shell=new T.Shape()
 shell.moveTo(-3.881,-4.6);shell.lineTo(-3.881,5.10)
 shell.lineTo(3.881,5.1);shell.lineTo(3.881,-4.6);shell.closePath()
 const opening=new T.Path()
 opening.absarc(0,0,3.703,0,tau,false)
 shell.holes.push(opening)
 mesh(north,new T.ShapeGeometry(shell,48),oil,0,4.49,-.414)
 const northWalk=[]
 for(let i=-24;i<=24;i++){
  const t=i/24
  northWalk.push([7.37*t,5.86,.64+.18*cos(t*pi*2)])
 }
 gallery(north,northWalk,1.25)
 const crown=group(north,0,0,.417)
 const lintel=sweep(crown,[[-1.621,4.529,0],[0,4.529,0],[1.621,4.529,0]])
 lintel(oil,-.18,0,.18,0)
 for(let side of [-1,1]){
  lintel(band,.146*side,.015,.173*side,.015)
  lintel(coal,.18*side,0,.211*side,-.39)
 }
 box(crown,cool,0,0,.016,2.42,.031,.02)
 for(const s of [-1,1]){
  const shoulder=group(north,s*3.06,0,0)
  const rise=[[0,.08,0],[0,3.07,0],[.041,3.477,0],[.162,3.85,0],[.393,4.2,0],[.662,4.388,0],[1,4.49,0],[1.5,4.53,0]]
  const face=sweep(shoulder,rise.map(([x,y])=>[-s*x,y,.417]))
  face(oil,-.18,0,.18,0)
  for(const sign of [-1,1]){
   face(band,.146*sign,.015,.173*sign,.015)
   face(coal,.18*sign,0,.211*sign,-.39)
  }
  sconce(shoulder,0,2.27,.469,.836)
  box(shoulder,teal,0,.46,.306,.462,.92,.381)
  box(shoulder,br,0,.916,.306,.493,.054,.403)
  const arcPts=Array.from({length:34},(_,i)=>{
   const a=(.057+i/33*.333)*pi
   return [s*3.473*cos(a),4.49-3.473*sin(a),-.108]
  })
  pipe(north,ray,arcPts,.019,33)
  for(let j=0;j<2;j++){
   pipe(north,j?oil:coal,[[s*.73,5.706,.422],[s*1.016,5.023-j*.093,.616],[s*1.563,4.871-j*.156,.615],
    [s*2.424,5.224,.415],[s*2.732,5.749,.284]],.028,19)
  }
  barLamp(north,s*2.09,4.406,.476,1.43)
  for(const x of [1.34,1.68,2.02,2.36,2.7]){
   box(north,coal,s*x,.56,-.233,.323,.963,.406)
   box(north,oil,s*x,.56,-.02,.279,.872,.036)
   box(north,br,s*x,.821,.017,.142,.066,.037)
   box(north,band,s*x,.675,.025,.092,.052,.037)
  }
  box(north,teal,s*2.055,1.049,-.202,1.81,.111,.594)
  // Light and joinery on the dividers separating the four work areas.
  for(const [x,z,sign] of [[3.12,-4.42,1],[s===1?3.03:3.09,6.43,-1]]){
   const shaft=group(raw,s*x,0,z)
   shaft.rotation.y=sign>0?0:pi
   box(shaft,teal,0,2.072,.076,.329,4.128,.224)
   for(let j of [-1,1]){
    box(shaft,band,j*.137,2.095,.205,.038,4.073,.043)
    box(shaft,coal,j*.082,2.095,.207,.031,4.073,.037)
   }
   for(const y of [.905,3.127])for(let j of [-1,1])nut(shaft,tin,.103*j,y,.222,.028,.035)
   for(let y of [.42,3.712]){
    box(shaft,oil,0,y,.122,.442,.751,.303)
    box(shaft,br,0,y+.27,.122,.46,.051,.321)
    for(let j of [-1,1])nut(shaft,tin,.128*j,y,.278,.039,.031)
   }
   sconce(shaft,0,2.342,.265,.70)
   const brace=sweep(shaft,[[0,3.914,.211],[0,4.19,.208],[0,4.449,.136],[0,4.74,-.035],
    [0,4.989,-.36],[0,5.193,-.788],[0,5.335,-1.291],[0,5.524,-1.452]],[1,0,0])
   brace(teal,0,-.149,0,.149)
   for(let j of [-1,1]){
    brace(coal,0,.149*j,-.273,.149*j)
    brace(band,-.011,.15*j,-.043,.159*j)
   }
   brace(cool,.001,-.025,.001,.025)
  }
 }
 // Departure doors. The old bulkhead is still visible within a deep,
 // rounded casing and through the observation gallery above.
 const south=group(raw,0,0,7.76)
 south.rotation.y=pi
 jamb(group(south,0,1.994,0),3.804,3.944,.49)
 barLamp(south,0,4.39,-.013,2.23)
 const balcony=[]
 for(let i=-15;i<=15;i++){
  const t=i/15
  balcony.push([3.15*t,4.988,.53+.28*cos(t*pi)])
 }
 gallery(south,balcony,1.079)
 for(const s of [-1,1]){
  sconce(south,2.354*s,2.12,.07,.952)
  const pane=group(south,1.596*s,6.25,-.338)
  box(pane,oil,0,.122,-.019,3.176,2.5,.115)
  jamb(pane,2.66,1.833,.318)
  box(pane,teal,0,0,.066,2.65,1.80,.038)
  for(let a=-2;a<=2;a++){
   box(pane,coal,a*.524,0,.108,.467,1.662,.049)
   for(let i=0;i<6;i++)box(pane,band,a*.524,.64-.25*i,.126,.393,.034,.039)
  }
  barLamp(pane,0,.729,.132,2.28)
 }
 // Spandrels under the old arched roof. Shallow cable loops and crown
 // lights outline each truss above the crane's full swept clearance.
 // Place the last spandrel behind the moving armillary.
 for(let z of [-5.13,-2.47,.28,3,7.57]){
  const arch=group(raw,0,-.74,z)
  const points=[]
  for(let j=0;j<=57;j++){
   const t=.598+(pi-1.196)*j/57
   points.push([9.827*cos(t),9.827*sin(t),0])
  }
  const face=sweep(arch,points)
  face(oil,0,-.192,0,.192)
  for(let sign of [-1,1]){
   face(band,0,sign*.19,.084,sign*.243)
   face(teal,.084,sign*.243,.374,sign*.19)
   face(coal,.141,sign*.246,.282,sign*.194)
   face(tin,.093,sign*.248,.105,sign*.247)
  }
  face(ray,-.015,-.019,-.015,.019)
  for(let s of [-1,1]){
   const foot=group(arch,s*7.516,5.786,0)
   foot.rotation.z=-s*.905
   box(foot,teal,0,0,0,.278,.486,.598)
   for(let sign of [-1,1])box(foot,br,.157*sign,0,0,.047,.538,.626)
   for(let i=0;i<2;i++){
    const x=(6.587+.24*i)*s
    const y=Math.sqrt(9.827**2-x*x)
    pipe(arch,coal,[[x,y,0],[x-.19*s,y-.41,.113],[x-.44*s,y-.554,.259],[x-.76*s,y-.411,.278],[x-1.11*s,y+.63,.118]],.024,12)
   }
  }
 }
 // Crown over the pod with a circular coffer, rolled lips, cast spokes,
 // a blue-white light well and concentric polished inspection rails.
 const roof=group(raw,0,7.435,1)
 // Leave a clear swept sphere around Transit, including the outboard lamp trim.
 roof.scale.set(.835,1,.835)
 const circle=(r,h,n=80)=>Array.from({length:n+1},(_,i)=>[r*cos(tau*i/n),h,r*sin(tau*i/n)])
 const annulus=sweep(roof,circle(1,0,128),[0,1,0])
 const profile=[
  [1.08,.641,coal],[1.092,.56,ray],[1.116,.426,teal],[1.182,.34,band],
  [1.285,.31,tin],[1.396,.298,oil],[1.41,.155,coal],[1.571,.157,teal],
  [1.609,.11,ray],[1.793,.022,oil],[2.078,0,teal],[2.109,.059,band],
  [2.312,.067,coal],[2.337,.054,tin],[2.984,.19,oil],[3.002,.27,band],
  [3.108,.274,teal],[3.142,.281,ray],[3.202,.302,coal],[3.64,.64,oil],[3.722,.64,band],
  [3.813,.529,teal],[3.837,.508,cool],[4.147,.452,oil],[4.165,.417,band],
  [4.326,.399,coal],[4.366,.347,band],[5.139,.093,oil],[5.176,.07,coal],
  [5.226,.023,teal],[5.908,-.402,oil],[6.022,-.495,coal],[6.066,-.539,band],
  [6.456,-.894,oil],[6.572,-1.18,teal],[6.661,-1.869,coal],[6.773,-1.879,band]
 ]
 for(let i=1;i<profile.length;i++){
  const [r,y,m]=profile[i],[q,h]=profile[i-1]
  annulus(m,1-q,h,1-r,y)
 }
 const lens=mesh(roof,new T.CircleGeometry(1.09,72),flat(0xcdfaff),0,.64,0)
 lens.rotation.x=pi/2
 for(let i=0;i<20;i++){
  const p=group(roof)
  p.rotation.y=tau*i/20
  box(p,oil,0,.609,.59,.035,.04,.973)
  box(p,coal,0,-.008,1.94,.039,.032,.318)
  if(i%2===0){
   box(p,teal,0,.107,2.66,.17,.196,.904).rotation.x=-.149
   box(p,band,0,.045,2.66,.041,.097,.846).rotation.x=-.149
   box(p,br,0,.009,2.39,.205,.085,.112)
   const rib=sweep(p,[[0,.152,3.117],[0,.237,3.417],[0,.29,3.813],[0,.207,4.162],
    [0,-.1,5.099],[0,-.632,5.91],[0,-1.162,6.429],[0,-1.871,6.53]],[1,0,0])
   rib(oil,0,-.145,0,.145)
   for(let j of [-1,1]){
    rib(band,.002,.134*j,.026,.161*j)
    rib(teal,.026,.161*j,-.35,.161*j)
   }
   const seg=Array.from({length:14},(_,i)=>{
    const a=.083+.456*i/13
    return [4.516*sin(a),.232,4.516*cos(a)]
   })
   const detail=sweep(p,seg,[0,1,0])
   detail(coal,-.117,.017,.116,.093)
   detail(ray,-.025,.026,.03,.044)
   const rim=Array.from({length:9},(_,i)=>{
    const a=.17+.298*i/8
    return [6.469*sin(a),-1.09,6.469*cos(a)]
   })
   const insert=sweep(p,rim,[0,1,0])
   insert(oil,-.043,-.264,-.043,.206)
   insert(br,.004,.144,.004,.202)
   insert(gold,.006,.168,.006,.192)
   insert(coal,-.036,.202,.008,.202)
   const s=group(p)
   s.rotation.y=.318
   quad(s,amber,0,-.928,6.451,2.68,.835)
   for(let x of [-.596,.596])box(s,br,x,-1.184,6.414,.067,.29,.041)
   const lightSlot=group(s,0,-2.071,6.572)
   lightSlot.rotation.x=pi*.63
   barLamp(lightSlot,0,0,0,.848)
  }
  if(i===3||i===5||i===13||i===18){
   for(let j of [-1,1])pipe(p,coal,[[.06*j,.018,2.194],[.09*j,-.334,2.551],[.046*j,-.527+j*.12,2.98],[0,-.442,3.42],[0,.61,3.623]],.028,17)
  }
 }
 gallery(roof,circle(6.483,-1.783,96),1.091)
 mesh(roof,stud,band,0,.575,0,.225,.13,.225)
 mesh(roof,stud,ray,0,.495,0,.171,.043,.171)
 quad(roof,blue,0,-.025,0,5.236,5.236).rotation.x=pi/2
 // Every repeated trim, tube and panel shares one indexed buffer per
 // finish. Keep all fixed shell components out of the shadow caster pass.
 // Batch the moving display independently in cabinet-local space.
 const cabinet=window.westCabinet
 const pos=cabinet.position.clone()
 cabinet.position.set(0,0,0);cabinet.rotation.y=0
 const carriage=group(parent,...pos.toArray());carriage.rotation.y=pi/2
 merge(cabinet,carriage)
 parent.remove(cabinet);window.westCabinet=carriage
 merge(raw,parent)
 function merge(raw,parent){
 raw.updateMatrixWorld(true)
 const batches=new Map(),normalMatrix=new T.Matrix3()
 const t=V()
 raw.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material,g=o.geometry
  if(!batches.has(m))batches.set(m,{positions:[],normals:[],uv:[],index:[]})
  const a=batches.get(m),off=a.positions.length/3
  const {position,normal,uv}=g.attributes
  normalMatrix.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<position.count;i++){
   t.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   a.positions.push(t.x,t.y,t.z)
   t.fromBufferAttribute(normal,i).applyMatrix3(normalMatrix).normalize()
   a.normals.push(t.x,t.y,t.z)
   a.uv.push(uv.getX(i),uv.getY(i))
  }
  for(let i=0;i<(g.index?.count??position.count);i++)a.index.push(off+(g.index?g.index.getX(i):i))
 })
 for(const [m,a] of batches){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a.positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(a.normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
  g.setIndex(a.index)
  const o=mesh(parent,g,m,0,0,0)
  if(m.transparent){o.renderOrder=m===haze?1:2;m.forceSinglePass=true}
 }
}
}
