'use strict'
// Sculpt in millimetres around the eye line. The facial planes, lashes and
// catchlights have to survive a head height of ~50 pixels on a phone.
function passengerPortrait(head){
 const bust=group(head)
 bust.scale.setScalar(.001)
 const {exp,pow}=Math
 const bell=(x,y,w,h)=>exp(-(x*x/(w*w)+y*y/(h*h)))
 const paint=c=>new T.Color(c)
 const solid=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81,metalness:0})
 // Batch each rigid section separately so a blink costs no buffer updates.
 function surface(g,cols,rows,fn){
  const pos=[],index=[],rgb=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,c]=fn(i/cols,j/rows)
   pos.push(x,y,z);rgb.push(c.r,c.g,c.b)
   if(i&&j){
    const d=j*(cols+1)+i,a=d-cols-2
    index.push(a,a+1,d,a,d,d-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(index);geo.computeVertexNormals()
  g.push(geo)
 }
 function skin(parent,geos){
  const pos=[],nor=[],rgb=[],indices=[]
  for(const geo of geos){
   const k=pos.length/3
   for(const i of geo.index.array)indices.push(i+k)
   for(const [to,attr] of [[pos,'position'],[nor,'normal'],[rgb,'color']]){
    for(const n of geo.attributes[attr].array)to.push(n)
   }
   geo.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  geo.setIndex(indices)
  const o=mesh(parent,geo,solid)
  o.castShadow=false;o.receiveShadow=false
  return o
 }
 const sculpt=[],lids=[],brows=[],whites=[]
 function bead(g,x,y,z,w,h,d,color){
  surface(g,12,9,(u,v)=>{
   const a=2*PI*u,b=PI*(v-.5)
   return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b),paint(color)]
  })
 }
 function sweep(g,pts,radius,col,end,d=1,n=20){
  const path=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
  surface(g,8,n,(u,t)=>{
   const p=path.getPoint(t),dir=path.getTangent(t)
   const left=V(0,0,1).cross(dir).normalize(),front=dir.clone().cross(left)
   const a=u*PI*2,r=radius*(.04+pow(max(0,sin(PI*pow(t,1.34))),.64))
   p.addScaledVector(left,r*sin(a)).addScaledVector(front,d*r*cos(a))
   return [p.x,p.y,p.z,paint(col).lerp(paint(end),.12+.83*max(0,cos(a+.64))**4)]
  })
 }
 // Profile at chin, jaw, cheek, temple, crown. Each ring has independent
 // width, brow depth and occiput, with soft tissue added in face space.
 const profile=[[-126,2,50,48],[-122,24,69,23],[-111,47,80,-12],[-92,68,86,-51],
 [-63,83,92,-83],[-32,94,97,-102],[0,96,98,-110],[31,98,101,-110],
 [65,96,96,-103],[92,87,80,-91],[115,69,58,-70],[132,39,28,-41],[139,1,-6,-8]]
 function contour(y){
  let i=1
  while(i<profile.length-1&&y>profile[i][0])i++
  const a=profile[i-1],b=profile[i],p=profile[max(0,i-2)],q=profile[min(profile.length-1,i+1)]
  const h=b[0]-a[0],f=(y-a[0])/h
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*f*f*(3-2*f)
    +h*f*(1-f)*((1-f)*(b[k]-p[k])/(b[0]-p[0])-f*(q[k]-a[k])/(q[0]-a[0])))
 }
 function relief(x,y){
  const u=abs(x)
  return 10*bell(x,y+18,12,33)+13*bell(x,y+39,14,13)+7*bell(u-13,y+43,7,6)
   -1.6*bell(x,y+52,12,5)-8*bell(u-40,y,27,16)+6*bell(u-49,y+30,28,22)
   +3*bell(u-38,y-23,29,9)+6*bell(x,y+72,36,16)+4*bell(x,y+104,25,16)
 }
 function depth(x,y){
  const [w,f,b]=contour(y)
  return (b+f)/2+(f-b)/2*pow(max(0,1-(x/w)**2),.43)+relief(x,y)
 }
 surface(sculpt,100,76,(u,v)=>{
  const a=(u-.5)*2*PI,y=-126+v*265,[w,f,b]=contour(y),x=w*sin(a)
  const z=cos(a)>0?depth(x,y):(b+f)/2+(f-b)/2*cos(a)
  const flesh=paint(0xc68b6e).lerp(paint(0x773c35),.52*bell(abs(x)-39,y-2,27,19))
   .lerp(paint(0xc15d49),.62*bell(abs(x)-56,y+32,24,19)+.54*bell(x,y+40,17,12))
   .lerp(paint(0x794334),.31*bell(x,y+51,18,6)+.3*bell(x,y+83,24,6))
   .lerp(paint(0x6c392f),.7*clamp((y-39+abs(x)*.23)/52))
  return [x,y,z,flesh]
 })
 for(const k of [-1,1]){
  bead(sculpt,k*92,-18,0,11,21,10,0xb56b59)
  bead(sculpt,k*11,-45,depth(11,-45),3.1,1.7,1.2,0x743930)
  const upper=[],lower=[],brow=[],lash=[]
  for(let i=0;i<=8;i++){
   const t=i/8,x=k*(19+43*t),h=sin(PI*t)
   let y=-3+t*4+h*10
   upper.push([x,y,depth(x,y)+2.4])
   lower.push([x,y-17*h,depth(x,y-17*h)+1.5])
   lash.push([x,y+5,depth(x,y+5)+.7])
   y=23+5*h-9*t
   brow.push([x,y,depth(x,y)+1.2])
  }
  sweep(brows,brow,3.12,0x30191a,0x522b21,.55)
  sweep(lids,lash,1.1,0x743f34,0x8d5540)
  // Shape the opening from two lid contours, keeping the iris under both.
  surface(whites,40,14,(u,v)=>{
   const x=k*(19+43*u),y=-3+u*4+sin(PI*u)*(v*17-7)
   return [x,y,depth(x,y)+1.45+sin(PI*u)*sin(PI*v)*2.8,paint(0xffffff).multiplyScalar(.57+.42*sin(v*PI))]
  })
  sweep(lids,upper,2.6,0x170e14,0x2f1e20,.76)
  sweep(lids,lower,1.05,0x703633,0x884435)
  for(let i=0;i<11;i++){
   const x=k*(19+(i*17+4*k)%45),y=-20-(47*i*i+53*i+13*k*i+19)%17
   bead(sculpt,x,y,depth(x,y)+.45,.8+i%3*.28,1.1,.6,0xac6a53)
  }
 }
 // Keep the eye round as the lids narrow. One map serves both eyes.
 const iris=tile(256,256,c=>{
  c.fillStyle='#ecdaca';c.fillRect(0,0,256,256)
  const disk=(x,y,r,fill)=>{
   c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  const rim=c.createLinearGradient(128,88,128,168)
  rim.addColorStop(0,'#13222c');rim.addColorStop(1,'#568583')
  disk(128,128,41,'#1d1921');disk(128,128,35,rim)
  disk(128,128,19,'#120f18');disk(117,120,7,'#fff6e8');disk(146,138,3,'#c7dfe6')
 })
 const eyes=group(bust)
 skin(eyes,lids)
 const gaze=skin(eyes,whites)
 gaze.material=solid.clone();gaze.material.map=iris
 const cornea=gaze.geometry.attributes.position,uv=[]
 for(let i=0;i<cornea.count;i++){
  const x=cornea.getX(i)
  uv.push(.5+(x-Math.sign(x)*39)/64,cornea.getY(i)/64)
 }
 gaze.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const brow=skin(bust,brows)
 const raised=brow.geometry.attributes.position.clone()
 for(let i=0;i<raised.count;i++){
  const x=raised.getX(i),y=raised.getY(i)
  const Y=y+5+7*bell(abs(x)-36,0,23,1)+(x>0?1.2:0)
  raised.setXYZ(i,x,Y,depth(x,Y)+raised.getZ(i)-depth(x,y))
 }
 brow.geometry.morphAttributes.position=[raised];brow.updateMorphTargets()
 // Same edge loops for rest, recognition and a small intake of breath.
 // The upper teeth only show in the smile. Leave a dark opening as it fades.
 function mouthPose(width,corner,gap,teeth,drop){
  const parts=[]
  function strip(band,color){
   surface(parts,40,6,(u,v)=>{
    const t=2*u-1,x=width*t,h=sin(PI*u)**.8
    const mid=-71+corner*t*t+.65*t-drop*h
    const top=mid+.38*gap*h,bottom=mid-.62*gap*h
    const y=band===0?top+v*h*(4+1.9*bell(abs(x)-7,0,5,1))
     :band===1?bottom-v*h*5.7:band===2?top-v*h*teeth:top-v*h*gap
    return [x,y,depth(x,y)+(band<2?1.8+sin(v*PI)*h*2:band===2?2.3:2),paint(color)]
   })
  }
  strip(0,0x9a403a);strip(1,0xd4655b);strip(2,0xffe8d4);strip(3,0x491b21)
  return parts
 }
 const lips=skin(bust,mouthPose(27,3,1.5,0,0))
 lips.name='Expression'
 const expressions=[mouthPose(32,11.8,7.1,4.5,1),mouthPose(18,-2.6,15,.5,2)]
 for(const key of ['position','normal']){
  lips.geometry.morphAttributes[key]=expressions.map(parts=>new T.Float32BufferAttribute(
   parts.flatMap(g=>Array.from(g.attributes[key].array)),3))
 }
 for(const parts of expressions)for(const part of parts)part.dispose()
 lips.updateMorphTargets()
 // Sweep the front from a high side part. Darker underlayers and fine
 // loose strands keep the fringe separate from the temples in profile.
 surface(sculpt,48,22,(u,v)=>{
  const a=PI*2*u,b=PI/2-(1.1+1.26*(1-max(0,cos(a))))*v
  return [108*sin(a)*cos(b),21+131*sin(b),-10+117*cos(a)*cos(b),paint(0x261619)]
 })
 for(let i=0;i<18;i++){
  const a=1.08+4.12*i/17,k=sin(a),z=cos(a)
  const x=k*112,t=-109-19*cos(i*2)
  sweep(sculpt,[[22,141,-22],[x*.77,107,z*81-12],[x,42,z*112-12],[x*1.02,-43,z*112-10],[x*1.15,t,z*107-21],[x*.9,t-53,z*84-26]],25,0x21131a,i%3===1?0x683726:0x4d2c26,.86)
 }
 for(const k of [-1,1])for(let i=0;i<7;i++){
  const x=k*(95+i*1.8),y=i*8
  const lock=[[31,99+y*.7,71-i*8],[k<0?-21:69,k<0?71+y:73+y*.79,90-i*4],
   [k<0?-75:91,k<0?34+y*.66:39+y*.65,79-i*7],[x,-4+i*4,44-i*6],[x*1.01,-59+i*4,49-i*6],[x*.91,-90-i*8,32-i*8]]
  sweep(sculpt,lock,13.4,0x29171a,i%2?0x633423:0x4a2a22,.76)
  if(i<3)sweep(sculpt,lock.map(([x,y,z])=>[x,y-4,z+10]),.94,0x693521,0xb56e40)
 }
 sweep(sculpt,[[35,102,75],[12,68,96],[-12,55,102],[-47,41,93],[-80,6,72]],4.2,0x37201b,0x613626)
 sweep(sculpt,[[-82,52,61],[-90,5,57],[-88,-38,54],[-101,-77,46]],3.1,0x251416,0x64402e)
 // Pull a lock behind the ear with a brass clasp. Several shorter curls
 // fall forward independently of the broad mass of the hair.
 for(let j=0;j<2;j++)sweep(sculpt,[[75,36+9*j,89],[92,40+9*j,82],[108,51+8*j,66]],2.8,0xc88b39,0xffdf85)
 bead(sculpt,91,44,83,6.3,6.3,3,0xeab05b)
 bead(sculpt,91,44,86,4,4,2,0x1b6b70)
 for(let i=0;i<10;i++){
  const d=i*3
  sweep(sculpt,[[33,130,39-d],[13-d,96+d,86-d],[-51-d,65+d,98-d],[-91-d*.31,12+d,68-d],[-99-i,-58,44-d]],2.3,0x2b1618,0x774731)
 }
 for(const k of [-1,1]){
  sweep(sculpt,[[k*83,61,73],[k*88,33,72],[k*90,-11,65],[k*91,-58,57],[k*104,-92,49],[k*99,-115,53]],5,0x251318,0x714128)
  sweep(sculpt,[[k*94,38,66],[k*84,-7,65],[k*89,-47,51],[k*86,-74,55]],1.65,0x2a1416,0x814f32)
 }
 skin(bust,sculpt)
 return (t,smile=0,startle=0,look=0,breath=0,alert=0)=>{
  lips.morphTargetInfluences[0]=smile
  lips.morphTargetInfluences[1]=breath
  brow.morphTargetInfluences[0]=startle
  const blink=min(abs(1.57-t%5.9),abs(4.9-t%8.8))
  eyes.scale.y=.06+(.94-.117*smile+.31*startle)*max(alert,clamp(blink/.115))
  iris.repeat.y=eyes.scale.y
  iris.offset.set((6.4*look-.9)/64,.5+(5.5*look-1.6)/64)
 }
}
