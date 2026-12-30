"use strict"
// The shell is laid out from a common set of waterlines. Each pressure joint
// has an outside skin, a cut edge and its own inner gasket. World +Z is the nose.
// Only a released joint starts a stroke. A loaded save reconstructs
// the final hardware from the earned state without replaying a close-up.
const podCycle={
 starts:{},loading:false,
 get side(){return S.lastShoulder===1?-1:1},
 start(kind){this.starts[kind]=clock},
 age(kind){return kind in this.starts?clock-this.starts[kind]:100},
 finish(kind){delete this.starts[kind]}
}
window.pressureCarriage=({pod,deck,keel,gantry,roof,prints})=>{
 const both=m=>(m.side=T.DoubleSide,m)
 const alloy=(color,spec,shine,reflection)=>{
   const m=both(mat(color,shine));m.specular.setHex(spec)
   m.userData.coating=reflection
   return m
 }
 const pearl=alloy(0xd8ddd5,0xf1f6ec,81,.16),frost=alloy(0x94b3b6,0xd8feff,64,.25),
  ink=alloy(0x08171e,0x749398,57,.18),carbon=alloy(0x090f14,0x374049,32,.028),
  teal=alloy(0x13434b,0x8bcece,72,.2),brassEdge=alloy(0xb5713d,0xffbc86,65,.24),
  chrome=alloy(0x92aeb2,0xc4d6db,91,.48),steelBlue=alloy(0x365160,0x87a1b4,52,.23),
  redGrip=alloy(0xe2521e,0xffc693,58,.16),obsidian=alloy(0x061322,0x9fbdc7,110,.38)
 const screen=alloy(0x03202d,0xb3e6f5,110,.31)
 screen.transparent=true;screen.opacity=.61;screen.depthWrite=false
 const glass=alloy(0x739a9c,0xf0f5ed,98,.52)
 glass.transparent=true;glass.opacity=.25;glass.depthWrite=false
 const cyan=both(flat(0x9afffd)),blue=both(flat(0x109aab)),orange=both(flat(0xf17b21)),warm=both(flat(0xffdead))
 const signal=both(flat(0x43888a)),warning=both(flat(0xff6735)),dark=both(flat(0x051619))
 const smooth=t=>{t=cl(t,0,1);return t*t*(3-2*t)}
 const mix=(a,b,t)=>a+(b-a)*t
 // Merge rigid parts by coating, retaining separate pivots for all movable items.
 function weld(parent){
  const byMat=new Map(),inv=new T.Matrix4()
  parent.updateWorldMatrix(true,true);inv.copy(parent.matrixWorld).invert()
  parent.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.children.length)return
   if(!byMat.has(o.material))byMat.set(o.material,[])
   byMat.get(o.material).push(o)
  })
  for(const [m,parts] of byMat)if(parts.length>1){
   const pts=[],norm=[],uv=[],idx=[],v=V()
   for(const part of parts){
    const g=part.geometry,attrs=g.attributes,base=pts.length/3
    const mx=new T.Matrix4().multiplyMatrices(inv,part.matrixWorld),nx=new T.Matrix3().getNormalMatrix(mx)
    for(let j=0;j<attrs.position.count;j++){
      v.fromBufferAttribute(attrs.position,j).applyMatrix4(mx);pts.push(v.x,v.y,v.z)
      v.fromBufferAttribute(attrs.normal,j).applyMatrix3(nx).normalize();norm.push(v.x,v.y,v.z)
      uv.push(attrs.uv.getX(j),attrs.uv.getY(j))
    }
    if(g.index)for(const n of g.index.array)idx.push(base+n)
    else for(let i=0;i<attrs.position.count;i++)idx.push(base+i)
    part.removeFromParent()
   }
   const g=new T.BufferGeometry()
   for(const [key,data,n] of [['position',pts,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
   g.setIndex(idx);mesh(parent,g,m,0,0,0)
  }
 }
 function patch(p,m,nu,nv,at){
   const pts=[],uv=[],idx=[]
   for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    pts.push(...at(i/nu,j/nv));uv.push(i/nu,j/nv)
    const a=i*(nv+1)+j,b=a+nv+1
    if(i<nu&&j<nv)idx.push(a,b,b+1,a,b+1,a+1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   return mesh(p,g,m,0,0,0)
 }
 function pipe(p,m,r,a,n=22,closed=false){
   const path=new T.CatmullRomCurve3(a.map(x=>V(...x)),closed)
   return mesh(p,new T.TubeGeometry(path,n,r,r<.013?5:9,closed),m,0,0,0)
 }
 const arc=(p,m,r,at,n=34)=>pipe(p,m,r,Array.from({length:n+1},(_,i)=>at(i/n)),n)
 const loop=(p,m,r,at,n=100)=>pipe(p,m,r,Array.from({length:n},(_,i)=>at(i*tau/n)),n,true)
 function stud(p,x,y,z,a,rad=.018){
   const q=group(p,x,y,z);q.rotation.y=a
   cyl(q,ink,0,0,0,rad,.009,'z')
   cyl(q,chrome,0,0,.005,rad*.75,.006,'z')
   box(q,carbon,0,0,.009,rad*1.1,rad*.22,.003).rotation.z=.48
 }
 const handle=(p,x,y,z,vertical=false,w=.38)=>{
   const g=group(p,x,y,z)
   if(vertical)g.rotation.z=pi*.5
   for(const k of [-1,1]){
    cyl(g,steelBlue,k*w*.46,0,-.064,.041,.14,'z')
    cyl(g,chrome,k*w*.47,0,0,.051,.058,'x')
    cyl(g,warm,k*w*.36,0,0,.047,.011,'x')
   }
   cyl(g,redGrip,0,0,0,.052,w,'x')
   for(let k of [-1,1])box(g,orange,0,0,k*.052,w*.61,.012,.008)
   for(let i=-3;i<=3;i++)cyl(g,brassEdge,i*w*.068,0,0,.054,.005,'x')
   weld(g);return g
 }
 const glowLine=(p,m,w,r,at,n=64)=>{
  const path=Array.from({length:n+1},(_,k)=>at(k/n))
  pipe(p,m,r,path,n)
  for(const [size,opacity] of [[1.84,.18],[3.8,.042]]){
   const bloom=new T.MeshBasicMaterial({color:w,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})
   const bulb=pipe(p,bloom,r*size,path,n)
   bulb.renderOrder=2
  }
 }
 // The sling transports a rigid annular bearing seat. The lower hull
 // waits in a pit beneath the slipway, clear of the narrow transfer road.
 const cradle=group(deck)
 for(const [r,y,m,w] of [[.94,.134,ink,.092],[.97,.219,frost,.016],[.997,.148,cyan,.021],[.84,.165,steelBlue,.029],[.787,.12,chrome,.01]]){
   ring(cradle,m,0,y,0,r,w,'y')
 }
 for(let i=0;i<24;i++){
   const q=group(cradle);q.rotation.y=i*pi/12
   box(q,steelBlue,0,.13,.887,.161,.111,.248)
   if(i%3===0){box(q,chrome,0,.246,.906,.162,.147,.089);box(q,orange,0,.245,.954,.093,.019,.012)}
 }
 weld(cradle)
 const parts=[group(pod),group(pod),group(pod),group(pod)],grips=[],faults=[]
 const [back,left,right,base]=parts
 const plinth=group(pod)
 // Radial slipway with foundation sockets and an inset luminous track.
 for(const [y,r1,r2,h,m] of [[.045,2.17,2.22,.09,ink],[.13,1.95,2.13,.10,steelBlue],[.20,1.73,1.93,.14,ink],[.29,1.68,1.74,.057,teal]]){
   mesh(plinth,new T.CylinderGeometry(r1,r2,h,112),m,0,y,0)
 }
 for(const [r,y,m,w] of [[1.69,.312,chrome,.012],[1.79,.224,brassEdge,.019],[2.07,.138,warm,.009],[2.162,.079,steelBlue,.026],[2.21,.047,blue,.011],[2.5,.027,brassEdge,.009],[2.57,.031,cyan,.016],[2.65,.022,ink,.019],[2.78,.017,chrome,.009]]){
   ring(plinth,m,0,y,0,r,w,'y')
 }
 for(let i=0;i<24;i++){
   const q=group(plinth);q.rotation.y=i*tau/24
   patch(q,i%3?steelBlue:teal,10,1,(u,v)=>[(1.73+.29*v)*sin((u-.5)*.247),.298-.165*v,(1.73+.29*v)*cos((u-.5)*.247)])
   for(const s of [-1,1])cyl(q,chrome,s*.155,.238,1.829,.015,.023)
   if(i%3===0){
    box(q,carbon,0,.196,1.923,.27,.103,.104)
    for(let j=-3;j<=3;j++)box(q,j%3?brassEdge:ink,.031*j,.225,1.947,.011,.085,.046).rotation.x=-.5
   }
   for(let k=-4;k<=4;k++)box(q,k?steelBlue:frost,2.69*sin(k*.027),.024,2.69*cos(k*.027),.011,.02,k?.048:.117).rotation.y=k*.027
 }
 weld(plinth)
 const foot=group(keel)
 for(const [r,y,m,w] of [[1.062,.075,steelBlue,.052],[1.063,.115,blue,.034],[1.081,.12,cyan,.014],[1,.18,chrome,.011]])ring(foot,m,0,y,0,r,w,'y')
 for(let i=0;i<32;i++){
   const g=group(foot);g.rotation.y=i*pi/16
   box(g,ink,0,.173,.982,.196,.173,.081).rotation.x=.33
   if(i%4)box(g,brassEdge,0,.171,1.03,.164,.061,.025).rotation.x=.33
 }
 weld(foot)
 // An oblate pressure shell, with outboard shoulders flanking a low entry.
 const shoulder=a=>smooth((.99-cos(a))/.38)
 const sill=a=>.882+.501*shoulder(a)
 const top=2.545,pivot=2.22
 const radius=h=>Math.sqrt(Math.max(.00001,1-((h-1.398)/1.692)**2))
 const surface=(a,h,d=0)=>[(radius(h)*2.347+d)*sin(a),h,(radius(h)*1.795+d)*cos(a)-.084*(h-1.41)]
 // Lower monocoque and the twin insulated conductors. The inner edge
 // is open for the keel's transfer shoe and the pilot's sliding seat.
 const waist=(a,b,d=0)=>{
  const y=sill(a),r=1-b
  let [x,h,z]=surface(a,y,d-.76*r*r)
  return [x,y-(.415+.36*shoulder(a))*r,z]
 }
 patch(base,ink,132,14,(u,v)=>waist(u*tau,v))
 for(const [lo,hi,m,de] of [[.023,.256,steelBlue,.012],[.283,.38,teal,.012],[.448,.622,ink,.011],[.77,.961,pearl,.011]]){
  for(let j=0;j<12;j++)patch(base,m,12,4,(u,v)=>waist(tau*(j+.011+u*.978)/12,mix(lo,hi,v),de))
 }
 for(const [f,d,r,m] of [[.086,.01,.012,chrome],[.33,.014,.049,carbon],[.355,.036,.032,orange],[.368,.057,.011,warm],[.473,.013,.009,chrome],[.685,.011,.057,carbon],[.679,.037,.025,blue],[.798,.019,.009,chrome],[.978,0,.036,steelBlue]]){
   loop(base,m,r,a=>waist(a,f,d),128)
 }
 glowLine(base,cyan,0x21eefe,.015,u=>waist(tau*u,.687,.057),128)
 for(let j=0;j<12;j++){
   const a=j*pi/6,q=group(base,...waist(a,.335,.064));q.rotation.y=a
   box(q,brassEdge,0,0,0,.031,.084,.054)
   for(const s of [-1,1])stud(base,...waist(a+.036*s,.867,.019),a,.013)
 }
 patch(base,teal,100,6,(u,v)=>{
   let [x,y,z]=waist(tau*u,1)
   const k=mix(.44,1,v)
   return [k*x,mix(.819,y,v**3),k*z]
 })
 for(let i=0;i<13;i++)box(base,steelBlue,0,.877,1.575-i*.047,.965,.018,.027)
 for(const s of [-1,1])box(base,chrome,s*.524,.881,1.295,.027,.022,.65)
 for(let s of [-1,1]){
  for(let j=0;j<9;j++){
    const a=s*(1.175+j*.055)
    const f=group(base,...waist(a,.18,.009));f.rotation.y=a;f.rotation.x=-.72
    box(f,carbon,0,0,0,.067,.118,.02)
    box(f,chrome,0,0,.01,.011,.116,.01)
  }
 }
 weld(base);grips[3]=handle(base,0,.72,1.818,false,.429)
 const mouth=h=>{
   let u=cl((h-.882)/(top-.882),0,1)
   return .442*(1-.38*(1-smooth(u*6))-.286*smooth((u-.79)/.21))
 }
 const section=(p,m,l,r,start,end,d=0,n=28)=>patch(p,m,n,18,(u,v)=>{
   const a=mix(l,r,u)
   return surface(a,mix(sill(a),top,mix(start,end,v)),d)
 })
 const rib=(p,a,m,w,d=0,b=0,e=1)=>arc(p,m,w,t=>surface(a,mix(sill(a),top,mix(b,e,t)),d),30)
 const contour=(p,m,l,r,v,d,w)=>arc(p,m,w,t=>{
  const a=mix(l,r,t)
  return surface(a,mix(sill(a),top,v),d)
 },36)
 // The back wall is a travelling pressure bulkhead. Exposed fingers at each
 // joint receive the return on the cheeks. A top crosshead carries both dogs.
 section(back,teal,pivot,tau-pivot,0,1,-.104)
 section(back,obsidian,pivot,tau-pivot,0,1)
 for(let i=-2;i<=2;i++){
   const a=pi+i*.34
   rib(back,a,i?steelBlue:ink,i?.018:.048,.012)
   rib(back,a,i?chrome:brassEdge,.029,-.115)
   rib(back,a,i?steelBlue:cyan,.011,-.145,.14,.91)
 }
 for(const s of [-1,1]){
   const a=s*pivot
   for(let d of [-.085,-.022])rib(back,a,chrome,.035,d)
   for(let y of [1.46,1.94,2.39]){
    const q=group(back,...surface(a,y,-.039));q.rotation.y=a
    box(q,steelBlue,0,0,0,.164,.13,.197)
    box(q,brassEdge,-s*.085,0,0,.23,.06,.071)
   }
   let q=group(back,s*.231,2.32,-1.68)
   cyl(q,chrome,0,0,.142,.037,.38,'z')
 }
 for(let i=0;i<3;i++)contour(back,[chrome,cyan,steelBlue][i],pivot,tau-pivot,[.01,.1,.966][i],-.108,.014)
 // Recessed clevis receivers. The projecting strike plates disappear
 // inside these pockets once the left and right cheek have passed the stop.
 const rearPins=[]
 for(const side of [-1,1]){
   const lug=group(back,...surface(side*2.69,2.057,.033));lug.rotation.y=side*2.69
   box(lug,ink,0,0,0,.184,.484,.094)
   for(let t of [-1,1])box(lug,chrome,.081*t,0,.049,.012,.452,.012)
   for(let k=-2;k<=2;k++)box(lug,teal,0,.077*k,.056,.104,.043,.014)
   const pin=group(back)
   box(pin,brassEdge,0,0,0,.174,.076,.034)
   box(pin,cyan,0,0,.022,.137,.011,.006)
   rearPins.push(pin)
 }
 // A low service rail gives the travelling bulkhead a visible lifting point.
 for(let s of [-1,1]){
   const dock=group(back,s*.359,2.31,-1.629)
   box(dock,ink,0,0,0,.115,.281,.141)
   box(dock,chrome,0,.074,-.083,.109,.071,.048)
   box(dock,warm,0,.066,-.112,.084,.016,.008)
 }
 for(const pin of rearPins)pin.removeFromParent()
 // Reattach moving pins after batching the stationary parts of the casting.
 weld(back)
 for(let i=0;i<2;i++){
   const a=(i?1:-1)*2.69,pin=rearPins[i]
   pin.rotation.y=a;back.add(pin)
   pin.position.set(...surface(a,2.057,.099))
 }
 grips[0]=handle(back,0,2.32,-1.797,false,.487);grips[0].rotation.y=pi
 // Port and starboard shells have structural returns at the door, curved
 // windscreens, conductive glass edges and removable ceramic cheeks.
 for(const [part,s,j] of [[left,-1,1],[right,1,2]]){
  const jamb=(t,d=0,delta=0)=>{
   const h=mix(.882,top,t)
   return surface(s*(mouth(h)+delta),h,d)
  }
  const front=(u,v,d)=>{
    const h=mix(.882,top,v),a=mix(mouth(h),.92,u)
    return surface(s*a,mix(sill(a),top,v),d)
  }
  for(const [b,e,m,d] of [[0,.118,teal,-.119],[.93,1,teal,-.119],[0,1,screen,0],[0,.118,pearl,.009],[.93,1,ink,.009]]){
   patch(part,m,26,30,(u,v)=>front(u,mix(b,e,v),d))
  }
  patch(part,pearl,8,42,(u,v)=>front(.17*u,v,.018))
  patch(part,steelBlue,3,42,(u,v)=>jamb(v,mix(-.19,.019,u)))
  for(const [m,w,d,b] of [[carbon,.066,-.034,0],[chrome,.018,.032,.012],[signal,.014,-.115,0],[brassEdge,.01,-.172,0]]){
    arc(part,m,w,t=>jamb(t,d,b),52)
  }
  for(const [m,w,u] of [[ink,.015,.177],[chrome,.008,.204],[steelBlue,.008,.66]]){
    arc(part,m,w,t=>front(u,t,.016))
  }
  for(const [v,m] of [[.13,blue],[.153,chrome],[.925,steelBlue]])arc(part,m,.009,t=>front(t,v,.018))
  const plate=(a,b,v0,v1,m,depth=0)=>section(part,m,s*a,s*b,v0,v1,depth)
  plate(.916,pivot,0,1,teal,-.105)
  plate(.918,pivot,0,1,ink)
  // Rear quarter window and lapped return flange.
  plate(1.75,2.201,.064,.942,obsidian,.014)
  for(const a of [.925,1.725,1.775,2.195,pivot])rib(part,s*a,chrome,.016,.012)
  const flank=(u,v,d=0)=>{
   const a=.946+.775*u+.111*(v-.5)+.02*sin(pi*v)
   return surface(s*a,mix(sill(a),top,v),d)
  }
  patch(part,pearl,46,28,(u,v)=>flank(u,v,.025))
  for(const [u,m] of [[0,steelBlue],[.042,chrome],[.943,steelBlue],[1,ink]]){
   arc(part,m,.012,t=>flank(u,t,.031))
  }
  for(const [a,b,m] of [[.031,.08,ink],[.092,.101,brassEdge],[.117,.14,signal],[.88,.89,steelBlue]]){
   patch(part,m,40,4,(u,v)=>flank(u,mix(a,b,v),.034))
  }
  for(const u of [.061,.917])for(const v of [.181,.798]){
    stud(part,...flank(u,v,.04),s*(1.05+.63*u),.019)
  }
  for(let k=0;k<6;k++){
    const v=.415+k*.043
    patch(part,carbon,12,1,(u,t)=>flank(.713+.167*u,v+.022*t,.035))
  }
  // Flush works plate, etched directly on the compound curve.
  const label=tex((c,n)=>{
    c.fillStyle='#203b42';c.fillRect(0,0,n,n)
    c.fillStyle='#ebddaf';c.textAlign='center';c.font='bold 74px sans-serif'
    c.fillText('M E R I D I A N',n/2,258,440)
    c.fillStyle='#8bcfd1';c.font='54px monospace';c.fillText('W O R K S    /    01',n/2,386,410)
   },512)
  const print=both(new T.MeshBasicMaterial({map:label}))
  patch(part,print,30,6,(u,v)=>flank(.155+.453*(s<0?1-u:u),.297+.246*v,.035))
  // The keel lock is visible through both service ports until the carrier closes.
  for(let i=0;i<4;i++){
   const a=s*(.77+.358*i)
   rib(part,a,steelBlue,.048,-.129)
   rib(part,a,i%2?brassEdge:chrome,.024,-.176)
   for(const v of [.19,.68])stud(part,...surface(a,mix(sill(a),top,v),-.191),a+pi)
  }
  for(const v of [.18,.88])contour(part,v<.5?chrome:warm,s*.48,s*pivot,v,-.145,.013)
  for(let i=0;i<4;i++)contour(part,i===2?cyan:steelBlue,s*.92,s*pivot,.016+i*.021,.026,i===2?.009:.013)
  for(const v of [.19,.854])contour(part,chrome,s*1.795,s*2.17,v,.016,.008)
  weld(part)
  grips[j]=handle(part,...front(.08,.405,.154),true,.354)
  grips[j].rotation.order='YXZ';grips[j].rotation.y=s*.404
 }
 // A single molded glass hatch follows a curved runner in the head jamb.
 // Its offset keeps the inner surface clear of the glazing on the port side.
 const runner=group(gantry),track=group(runner),door=group(track)
 const ratio=1.795/2.347
 runner.scale.z=ratio
 door.scale.z=1/ratio
 const gate=(u,v,d=0)=>{
   const h=mix(.9,top-.025,v)
   return surface((2*u-1)*mouth(h),h,d+.086)
 }
 patch(door,glass,44,24,gate)
 const tracePane=patch(door,prints,30,22,(u,v)=>gate(u,v,.005));tracePane.renderOrder=5
 for(const [a,b] of [[0,.054],[.955,1]]){
   patch(door,ink,36,3,(u,v)=>gate(u,mix(a,b,v),.011))
   arc(door,chrome,.024,t=>gate(t,(a+b)/2,.017))
 }
 for(const s of [0,1]){
   for(const [m,d,r] of [[ink,0,.044],[chrome,.028,.021],[cyan,.047,.007]]){
    arc(door,m,r,v=>gate(s,v,d),36)
   }
   for(let v of [.1,.91])stud(door,...gate(s,v,.058),s?.35:-.35,.032)
 }
 weld(door)
 const pull=handle(door,...gate(.905,.492,.138),true,.429)
 const insidePull=handle(door,...gate(.905,.492,-.12),true,.429)
 insidePull.rotation.y=pi
 const hatchGrip=()=>inspection?.face==='Pilot'?insidePull:pull
 const crown=group(roof)
 // Continuous roof mould, matching the shoulders at its spring line.
 // Latitude parametrisation gives a smooth horizontal tangent at the crown.
 const crownAt=(a,v,d=0)=>{
   const t=mix(Math.asin((top-1.398)/1.692),pi*.5,v)
   const x=cos(t),h=1.398+1.692*sin(t)
   return [(2.347*x+d)*sin(a),h-top+d*.6,(1.795*x+d)*cos(a)-.084*(h-1.41)]
 }
 patch(crown,obsidian,120,26,(u,v)=>crownAt(u*tau,v))
 patch(crown,teal,86,15,(u,v)=>crownAt(u*tau,v,-.098))
 for(let j=0;j<8;j++){
   const a=j*pi/4
   patch(crown,j===0||j===4?obsidian:j%2?steelBlue:pearl,24,16,(u,v)=>crownAt(a+(u-.5)*.774,.016+v*.697,.011))
   arc(crown,chrome,.009,t=>crownAt(a+pi/8,t*.771,.012))
   arc(crown,ink,.038,t=>crownAt(a+pi/8,t*.88,-.117))
   if(j%2)arc(crown,brassEdge,.011,t=>crownAt(a+.355,t*.68,.014))
 }
 for(const [m,w,v,d] of [[chrome,.035,0,0],[teal,.018,.08,.013],[steelBlue,.014,.71,.015],[chrome,.013,.78,.015],[warm,.021,.46,-.105]]){
   loop(crown,m,w,a=>crownAt(a,v,d))
 }
 for(const s of [-1,1]){
   cyl(crown,ink,s*.77,.459,0,.184,.076)
   cyl(crown,chrome,s*.77,.502,0,.149,.034)
   cyl(crown,steelBlue,s*.77,.534,0,.115,.049)
   ring(crown,brassEdge,s*.77,.541,0,.119,.014,'y')
 }
 cyl(crown,steelBlue,0,.543,-.144,.254,.024)
 ring(crown,chrome,0,.557,-.144,.231,.012,'y')
 ring(crown,signal,0,.563,-.144,.192,.009,'y')
 // Interior light well and recessed soffit strips over the pilot.
 cyl(crown,ink,0,.352,-.14,.545,.087)
 for(const [r,m] of [[.437,cyan],[.49,brassEdge],[.537,chrome]])ring(crown,m,0,.309,-.14,r,.019,'y')
 for(const s of [-1,1]){
  const g=group(crown,s*.777,.132,-.07);g.rotation.z=-s*.21
  box(g,steelBlue,0,0,0,.172,.117,.784)
  box(g,warm,0,-.062,0,.118,.019,.68)
  for(let i=-3;i<=3;i++)box(g,carbon,0,-.073,i*.092,.114,.014,.008)
 }
 weld(crown)
 const yoke=handle(roof,0,.149,1.311,false,.604)
 // Six knuckle latches sit across the split between the slipped-in
 // shoulders and the rising sill. Each fork folds over a fixed cross-pin.
 const dogs=[],sealLocks=[],vents=[],sockets=[]
 for(const side of [-1,1]){
   const part=parts[side<0?1:2]
   for(const [i,arc] of [.57,.759,.961].entries()){
     const a=side*arc,h=sill(a)
     const hinge=group(base,...surface(a,h-.084,.064))
     hinge.rotation.y=Math.atan2(sin(a)/2.347,cos(a)/1.795)
     const lug=group(part,...surface(a,h+.091,.063))
     lug.rotation.y=hinge.rotation.y
     box(lug,ink,0,0,-.038,.175,.133,.087)
     for(const s of [-1,1]){
       box(lug,chrome,.069*s,0,.012,.027,.096,.071)
       cyl(lug,brassEdge,.082*s,0,.056,.034,.017,'x')
     }
     cyl(lug,chrome,0,0,.055,.024,.177,'x')
     box(hinge,ink,0,-.013,-.033,.182,.116,.107)
     cyl(hinge,chrome,0,0,.029,.037,.193,'x')
     weld(lug);weld(hinge)
     const fork=group(hinge,0,0,.03)
     for(const s of [-1,1]){
       box(fork,steelBlue,.041*s,.091,.032,.027,.201,.047)
       box(fork,chrome,.041*s,.204,.014,.028,.025,.079)
       cyl(fork,brassEdge,.041*s,0,0,.045,.037,'x')
     }
     box(fork,pearl,0,.072,.056,.125,.119,.026)
     box(fork,ink,0,.069,.071,.075,.024,.011)
     weld(fork)
     const tell=box(fork,warm,0,.069,.078,.056,.012,.005)
     dogs.push({fork,tell,side,i})
   }
   // Sliding keys inside the crown chase. At the end of each stroke
   // the crossbar rotates into an undercut below the glass line.
   for(const [i,a] of [.54,1.12,2.28].entries()){
     const angle=a*side
     const slot=group(roof,...crownAt(angle,0,.049))
     slot.rotation.y=Math.atan2(sin(angle)/2.347,cos(angle)/1.795)
     box(slot,ink,0,.024,0,.264,.158,.065)
     for(const s of [-1,1]){
       box(slot,chrome,s*.079,.035,.047,.025,.144,.035)
       cyl(slot,brassEdge,s*.079,.098,.053,.02,.03,'z')
     }
     weld(slot)
     const key=group(slot)
     box(key,steelBlue,0,.055,.037,.111,.199,.048)
     box(key,pearl,0,.089,.066,.091,.09,.018)
     const head=group(key,0,-.034,.071)
     box(head,ink,0,0,0,.041,.14,.037)
     cyl(head,chrome,0,0,.018,.033,.024,'z')
     box(head,teal,0,0,.035,.012,.045,.006)
     const stud=box(slot,warm,0,.109,.089,.068,.012,.01)
     sealLocks.push({side,i,key,head,stud})
   }
   // Two sets of axial vent reeds surround the real lifting sockets.
   const relief=group(roof,.77*side,.44,.191)
   relief.rotation.x=.18
   box(relief,ink,0,0,0,.393,.027,.205)
   for(let i=-3;i<=3;i++){
     const vane=group(relief,.048*i,.014,0)
     box(vane,frost,.019,0,0,.042,.011,.172)
     box(vane,brassEdge,.036,0,0,.006,.016,.157)
     vents.push({side,vane,i})
   }
   const socket=group(roof,.77*side,.581,0)
   cyl(socket,teal,0,0,0,.093,.035)
   cyl(socket,chrome,0,.022,0,.069,.012)
   ring(socket,cyan,0,.03,0,.043,.005,'y')
   sockets.push(socket)
 }
 const testRing=group(roof,0,.569,-.144)
 const meterSectors=[]
 for(let j=0;j<12;j++){
   const p=group(testRing);p.rotation.y=j*pi/6
   box(p,ink,0,0,.151,.073,.011,.051)
   meterSectors.push(box(p,teal,0,.007,.151,.061,.007,.034))
 }
 const packing=group(roof)
 loop(packing,teal,.026,a=>crownAt(a,0,.018))
 loop(packing,chrome,.011,a=>crownAt(a,0,.04))
 // Recessed toggle head driven by the sill handle.
 const catchHead=group(base,0,.736,1.753)
 cyl(catchHead,ink,0,0,0,.133,.041,'z')
 ring(catchHead,chrome,0,0,.024,.114,.011)
 const tongue=group(catchHead,0,0,.046)
 for(const s of [-1,1]){
   box(tongue,brassEdge,.082*s,0,0,.085,.049,.021)
   cyl(tongue,chrome,.105*s,0,.012,.022,.02,'z')
 }
 cyl(tongue,steelBlue,0,0,.013,.077,.035,'z')
 box(tongue,cyan,0,0,.034,.087,.014,.008)
 // A relieved, split collet clamps the underside of the ring as the
 // sling comes off. It remains visible if the ballast was fitted first.
 const sectors=[]
 for(let i=0;i<8;i++){
   const p=group(pod);p.rotation.y=(i+.5)*pi/4
   const slide=group(p)
   box(slide,ink,0,.376,0,.227,.119,.36)
   box(slide,frost,0,.469,-.074,.192,.11,.14)
   box(slide,brassEdge,0,.544,-.116,.172,.041,.225)
   box(slide,chrome,0,.57,-.184,.177,.025,.092)
   for(const s of [-1,1])cyl(slide,steelBlue,.063*s,.573,-.086,.017,.022)
   weld(slide)
   sectors.push(slide)
 }
 function fittings(){
   const lock=podCycle.age('interlock'),test=podCycle.age('gasket'),land=podCycle.age('unship')
   for(const [i,block] of sectors.entries()){
     block.visible=S.dock
     block.position.z=1.494-.284*smooth((land-.04-.039*(i%4))/.47)
   }
   for(const {fork,tell,side,i} of dogs){
     const start=[.42,.88,1.37][i]+(side===podCycle.side?0:.096)
     const t=lock-start,u=S.shellFit?smooth((t+.39)/.39):0
     fork.rotation.x=1.91*(1-u)+.018*u
     fork.position.z=.03+.024*(1-smooth(t/.128))
     tell.material=u===1?cyan:orange
   }
   tongue.rotation.z=S.shellFit?pi*.5*smooth((lock-1.46)/.54):0
   for(const {side,i,key,head,stud} of sealLocks){
     const at=[.43,.91,1.48][i]
     const t=test-at
     key.position.y=S.canopyFit?.026-.157*smooth((t+.4)/.33):.026
     const a=S.canopyFit?smooth((t+.17)/.17):0
     head.rotation.z=side*a*pi/2
     stud.material=a===1?cyan:warm
   }
   const compressed=S.canopyFit?smooth((test-.22)/1.31):0
   packing.position.y=-.046+.041*compressed
   const proof=S.canopyFit?smooth((test-1.49)/1.26):0
   for(let j=0;j<12;j++)meterSectors[j].material=j<Math.round(12*proof)?cyan:teal
   for(const {vane,side,i} of vents){
     const t=test-1.58-.039*(side*i+3)
     vane.rotation.z=S.canopyFit?side*1.24*smooth(t/.31)*(1-smooth((t-.59)/.39)):0
   }
   for(const p of sockets)p.position.y=.58-.107*(S.canopyFit?smooth((test-3.06)/.34):0)
 }
 // Four independent load paths. A floating bridge couples the left and
 // right shoes. Leading by more than its travel forces the bridge against stop.
 // Existing saves stored back travel up to 1.896 m. A raised rear
 // cassette shortens the exposed stroke and keeps the handle above the lip.
 const travel=[.99,1.344,.792,.24]
 if(S.stuck[0])S.height[0]=travel[0]
 init({boundShoe:0})
 const progress=j=>cl(S.height[j]/travel[j],0,1)
 const direction=[[0,1,0],[1,0,0],[-1,0,0],[0,1,0]]
 const name=['Rear bulkhead','Port pressure shell','Starboard pressure shell','Sill seal']
 const guides=group(pod),shoes=[],detents=[]
 for(const s of [-1,1]){
  const q=group(guides,s*1.407,.319,.984)
  box(q,ink,0,.091,0,1.568,.136,.256)
  for(const z of [-.093,.093])box(q,chrome,0,.158,z,1.578,.033,.042)
  for(let i=0;i<14;i++)box(q,steelBlue,s*(i*.098-.646),.163,0,.033,.024,.104)
  const u=group(guides)
  box(u,steelBlue,0,.583,.984,.27,.314,.228)
  box(u,ink,0,.756,.984,.19,.071,.203)
  for(const x of [-.103,.103])box(u,chrome,x,.555,1.101,.018,.176,.044)
  shoes.push(u)
  const m=both(flat(0xff9444));detents.push(m)
  box(u,m,0,.593,1.114,.144,.032,.022)
  const j=s===1?2:1
  const guide=group(parts[j],s*1.384,1.01,.984)
  box(guide,ink,s*.49,-.259,.051,1.22,.119,.275)
  box(guide,steelBlue,s*.565,.044,.054,.216,.617,.203)
  box(guide,chrome,s*.565,-.003,.163,.118,.438,.033)
  box(guide,m,s*.565,-.036,.183,.086,.025,.009)
  box(guide,ink,0,0,0,.161,.593,.172)
  box(guide,chrome,0,-.08,.098,.089,.304,.026)
  box(guide,m,0,.033,.119,.049,.104,.011)
  faults.push(guide)
 }
 const rocker=group(guides,0,.384,1.954)
 box(rocker,ink,0,0,0,1.92,.111,.124)
 box(rocker,brassEdge,0,.034,.068,1.875,.018,.012)
 for(let s of [-1,1])cyl(rocker,chrome,s*.886,0,.063,.064,.041,'z')
 cyl(rocker,chrome,0,0,.057,.118,.056,'z')
 box(rocker,orange,0,.061,.091,.022,.079,.008)
 let impact=0,stalled=-1
 const stall=j=>{
   if(impact<=0)sfx('grind',4,.57)
   impact=.23;stalled=j
 }
 const latch=j=>{
  const p=progress(j)
  if(S.boundShoe&&S.boundShoe===j)return
  if(p>.955){
   S.height[j]=travel[j];S.stuck[j]=true
   if(j===1||j===2)S.lastShoulder=j
   if(j!==3)sfx('keeper',4,.97)
  }else{
   if(j===0||j===3)S.height[j]=0
   else if(!S.boundShoe&&p>.475&&p<.56)S.height[j]=travel[j]*.5
   sfx('click',3,.55)
  }
  const prior=S.shellFit
  S.shellFit=S.stuck.every(Boolean)
  if(!prior&&S.shellFit){
    podCycle.start('interlock');sfx('interlock',4)
    reveal(3,'interlock')
  }
 }
 for(let j=0;j<4;j++){
  const grip=grips[j]
  bind(parts[j],{station:3,id:'fin'+(j+1),name:name[j],kind:'pull',axis:direction[j],
   enabled:()=>S.dock&&!S.canopyFit&&!S.shellFit&&!S.stuck[j],
   hit:()=>grip.getWorldPosition(V()).toArray(),origin:()=>grip.getWorldPosition(V()).toArray(),
   get:()=>S.height[j],set:v=>{
    if(j===0||j===3){
      const max=j===3&&!S.stuck.slice(0,3).every(Boolean)?.087:travel[j]
      if(v>max+.017&&max<travel[j])stall(j)
      S.height[j]=cl(v,0,max);return
    }
    const other=progress(3-j)
    // A dog falls into the loaded shoe when the bridge is forced past
    // its slot. Motion of the opposite shoe cannot release a trapped dog.
    if(S.boundShoe){
      if(S.boundShoe!==j||v>=S.height[j]){stall(S.boundShoe);return}
      S.height[j]=cl(v,0,travel[j])
      if(progress(j)-other<.36){
        S.boundShoe=0;sfx('keeper',4,.67)
      }
      return
    }
    const stop=S.stuck[0]?Math.min(1,other+.58):.154
    const n=cl(v,Math.max(0,other-.58)*travel[j],stop*travel[j])
    if(v>n+.015&&stop<1)stall(j)
    if(S.stuck[0]&&stop<1&&v>n+.041){
      S.boundShoe=j;sfx('heavy',4,.75)
    }
    if(Math.floor(n*11)!==Math.floor(S.height[j]*11))sfx('click',3,.28)
    S.height[j]=n
   },end:()=>latch(j)})
 }
 bind(door,{station:4,id:'hatch',kind:'pull',axis:[1,0,0],name:'Pressure glass',
   hit:()=>hatchGrip().getWorldPosition(V()).toArray(),origin:()=>hatchGrip().getWorldPosition(V()).toArray(),
   enabled:()=>S.canopyFit&&!S.coreFit&&!S.fabricated,get:()=>-S.visor,
   set:v=>{
     const seated=inspection?.face==='Pilot'&&S.seatFit&&S.ringTrue
     S.visor=cl(-v,seated?0:Math.min(S.visor,.41),1.72)
   },
   end:()=>{if(inspection?.face==='Pilot'&&S.seatFit&&S.ringTrue&&S.visor<.128){S.visor=0;sfx('seal',4,.89)}else if(!S.seatFit)sfx('grind',4,.42)}})
 // Mounts under the two shoulder sections. Short service trays leave the
 // reference plane as the delivery carriage clears the floor.
 const pawls=[]
 for(const j of [1,2]){
   const side=j===1?-1:1
   const housing=group(parts[j],...surface(side*.513,1.275,.068))
   housing.rotation.y=side*.53
   box(housing,carbon,0,0,0,.254,.226,.079)
   box(housing,chrome,0,-.111,.035,.246,.024,.038)
   for(let k=-2;k<=2;k++)box(housing,steelBlue,k*.041,-.052,.048,.018,.068,.018)
   const lever=group(housing,side*.096,.054,.066)
   box(lever,steelBlue,-side*.092,0,0,.222,.069,.052)
   box(lever,detents[j-1],-side*.114,0,.031,.136,.027,.009)
   cyl(lever,chrome,0,0,.039,.038,.021,'z')
   cyl(lever,redGrip,-side*.183,0,.03,.028,.077,'z')
   weld(lever)
   pawls.push(lever)
 }
 const docks=group(pod)
 for(const s of [-1,1]){
   const q=group(docks,s*2.898,0,-.58)
   box(q,ink,0,.123,0,.799,.216,2.46)
   for(let x of [-.301,.301])box(q,chrome,x,.231,0,.067,.035,2.4)
   for(let y of [-.768,.24,.796]){
    box(q,steelBlue,0,.71,y,.22,.997,.328)
    box(q,teal,0,1.235,y,.58,.19,.367)
    box(q,orange,0,1.277,y+.188,.304,.031,.012)
   }
 }
 weld(docks)
 let parks=Number(S.shellFit)
 // Forty travelling pressure pads support the side closures. Each pad
 // follows the local shoe above it. A strip of orange shows trapped load.
 const pads=group(pod), count=40
 const pucks=new T.InstancedMesh(new T.CylinderGeometry(.149,.149,.71,6),steelBlue,count)
 const bed=group(pads)
 for(const side of [-1,1]){
   const p=group(bed,side*2.693,0,1.19)
   box(p,ink,0,.09,0,3.012,.176,.685)
   for(const z of [-.339,.339]){
     box(p,steelBlue,0,.131,z,3.02,.208,.042)
     box(p,chrome,0,.23,z,3.02,.026,.055)
     box(p,teal,0,.118,z,2.94,.048,.045)
     for(let n=0;n<18;n++)box(p,n%3?steelBlue:brassEdge,-1.39+n*.165,.138,z,.04,.106,.053).rotation.z=.354
   }
 }
 weld(bed)
 const shoesLit=new T.InstancedMesh(new T.CylinderGeometry(.141,.154,.035,6),frost,count)
 const contact=new T.InstancedMesh(new T.CylinderGeometry(.109,.109,.011,6),both(flat(0xffffff)),count)
 const matrix=new T.Matrix4(),tint=new T.Color(),positions=[]
 for(let mesh of [pucks,shoesLit,contact]){
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false;pads.add(mesh)
 }
 for(let side of [-1,1])for(let row=0;row<2;row++)for(let i=0;i<10;i++)
   positions.push([side,row,(1.332+i*.282+.141*row),1.062+.257*row])
 function support(transitHeight){
   pads.visible=S.dock&&parks<1
   if(!pads.visible)return
   bed.position.y=-.25*(1-transitHeight+smooth(parks))
   for(let i=0;i<count;i++){
    const [side,row,r,z]=positions[i], j=side<0?1:2
    const u=progress(j), travelEdge=1.39+(1-u)*travel[j]+.69
    const f=smooth(1-Math.abs(r-travelEdge)/1.09)
    const unloaded=S.shellFit?smooth((podCycle.age('interlock')-1.36-.28*(r-1.33))/.55):0
    const y=(.42+.253*f-.084*row)*(1-unloaded)*transitHeight
    const place=(g,dy)=>g.setMatrixAt(i,matrix.makeTranslation(side*r,y+dy,z))
    place(pucks,-.357);place(shoesLit,.011);place(contact,.034)
    const hot=S.boundShoe===j||stalled===j&&impact>0||stalled===3&&impact>0&&!S.stuck[j]
    contact.setColorAt(i,tint.setHex(hot&&f>.1?0xff4024:S.stuck[j]&&f>.12?0x72e8f1:f>.16?0xffad63:0x132d37))
   }
   for(const g of [pucks,shoesLit,contact])g.instanceMatrix.needsUpdate=true
   contact.instanceColor.needsUpdate=true
 }

 const curtain=group(pod)
 // Removable light well behind the pressure bulkhead. The slots on either
 // side indicate exactly where the two keeper tongues have to meet.
 for(const s of [-1,1]){
   const q=group(curtain,s*1.193,0,-1.114)
   box(q,steelBlue,0,1.438,0,.154,2.279,.189)
   box(q,brassEdge,0,1.45,.1,.087,2.12,.018)
   box(q,cyan,0,1.45,.113,.019,2.089,.007)
   for(let i of [0,1,2])box(q,ink,0,.555+i*.87,.01,.213,.132,.26)
 }
 weld(curtain)
 const liftUpdate=window.buildPodLift(group(pod))
 return {yoke,shells:[back,left,right,base],update:(dt,retreat,mast)=>{
   const trans=smooth((retreat-.33)/.48)
   impact=Math.max(0,impact-dt)
   const lock=podCycle.age('interlock')
   parks=S.shellFit?smooth((lock-1.53)/.86):0
   fittings()
   support(trans)
   docks.visible=trans<1;docks.position.y=-1.62*trans
   guides.visible=S.dock&&parks<1;guides.position.y=-smooth(parks)
   curtain.visible=parks<1;curtain.position.y=-2.72*smooth(parks)
   back.position.y=-(1-progress(0))*travel[0]
   back.position.z=-.65*(1-trans)
   for(let j=1;j<=2;j++){
     const s=j===1?-1:1,u=progress(j),d=travel[j]*(1-u)
     const p=parts[j]
     rearPins[j-1].position.y=1.898+.316*u
     p.position.set(s*d,(1-trans)*.064,-1.19*(1-trans))
     p.rotation.z=-s*(1-u)*.069
     if(stalled===j&&impact>0)p.position.x+=s*impact*.096*sin(clock*85)
     const locked=S.stuck[j],jam=S.boundShoe===j
     const pawl=pawls[j-1],tilt=jam?.837:locked?-.27:.088
     pawl.rotation.z+=(s*tilt-pawl.rotation.z)*(1-Math.exp(-dt*26))
     shoes[j-1].position.x=s*(1.384+d)
     detents[j-1].color.setHex(locked?0x81edda:jam||stalled===j&&impact>0?0xff2b10:0xffb75c)
     faults[j-1].visible=parks<1&&S.dock
     faults[j-1].position.y=1.01-parks*.94
   }
   rocker.rotation.z=cl((progress(2)-progress(1))*.42,-.213,.213)
   for(let j=0;j<4;j++)grips[j].visible=!S.stuck[j]&&S.dock
   if(S.shellFit){
     grips[3].visible=lock<2.11
     grips[3].position.z=1.818-.204*smooth((lock-1.49)/.62)
   }
   base.position.y=-(1-progress(3))*.24-1.26*(1-trans)
   base.visible=trans>0
   signal.color.setHex(S.coreFit?0xc5fffd:S.canopyFit?0x7adfdb:S.shellFit?0xffbf79:0x367d86)
   const takeUp=S.canopyFit?.046*(1-smooth((podCycle.age('gasket')-.18)/1.34)):0
   roof.position.y=top-.33+1.08-S.roofDrop+(S.canopyFit?takeUp:.046*smooth((S.roofDrop-.94)/.14))
   yoke.visible=!!S.weight&&mast<.57;yoke.position.z=1.311-.214*mast
   door.visible=true
   door.position.y=roof.position.y-top
   track.rotation.y=-S.visor*.56
   tracePane.visible=S.era==='now'&&S.cycle>0
   liftUpdate(dt)
 }}
}
