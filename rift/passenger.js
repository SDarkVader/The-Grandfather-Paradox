'use strict'
// The passenger on the 03:17. Metres, +Z faces the platform. The head
// pivot and the seat for the hull are empty so the story can dress them.
function passenger(p){
 const root=group(p),body=group(root),head=group(body,0,1.362,0)
 root.name='Passenger';body.name='Peacoat';head.name='Eye line'
 const navy=0x081821,blue=0x112c36,lapel=0x1f4650,piping=0x4c7373,ink=0x060e16
 const red=0x77141b,ruby=0x51101c,scarlet=0x982d24,rose=0xb8684b
 const tan=0x7e4324,glove=0x855130,welt=0xc79562,hide=0x552a19,edge=0x32181b
 const gilt=0xedac57,brass=0xa46734,sole=0x171522,patent=0x392434
 const weave=tile(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#b5b5b5';ctx.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=16)for(let j=-16;j<h;j+=5){
   ctx.strokeStyle=(j+i)%3?'#eee':'#bebebe'
   ctx.lineWidth=2.9;ctx.beginPath();ctx.moveTo(i,j)
   ctx.lineTo(i+8,j+7);ctx.lineTo(i+16,j);ctx.stroke()
  }
 })
 weave.wrapS=weave.wrapT=T.RepeatWrapping
 const wool=new T.MeshStandardMaterial({vertexColors:true,map:weave,bumpMap:weave,bumpScale:.001,roughness:.92})
 const leather=new T.MeshStandardMaterial({vertexColors:true,map:texGrain(),roughness:.72})
 function texGrain(){
  return tile(128,128,(c,w,h)=>{
   c.fillStyle='#ece6dc';c.fillRect(0,0,w,h)
   for(let i=0;i<1200;i++){c.fillStyle=i%2?'#40342e25':'#ad928735';c.fillRect(i*53%127,i*i*29%131,1+i%4,1)}
  })
 }
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.56})
 // Batch all seams, panels and folds that move together. Vertex colours
 // keep the folds and hems legible without one material per trim.
 const batches=new Map()
 function piece(g,col,geo,mat=wool){
  if(!batches.has(g))batches.set(g,new Map())
  const byMat=batches.get(g)
  if(!byMat.has(mat))byMat.set(mat,{position:[],normal:[],uv:[],color:[],indices:[]})
  const b=byMat.get(mat),a=geo.attributes,n=b.position.length/3,tint=new T.Color(col)
  b.position.push(...a.position.array);b.normal.push(...a.normal.array)
  if(a.uv)b.uv.push(...a.uv.array)
  for(let i=0;i<a.position.count;i++){
   const y=a.position.getY(i),x=a.position.getX(i)
   const tone=mat===wool?.78+.08*sin(67*x+13*y)+.068*sin(41*y-6*x)+.04*cos(123*y+40*x):1
   b.color.push(tint.r*tone,tint.g*tone,tint.b*tone)
   if(!a.uv)b.uv.push(0,0)
  }
  if(geo.index)for(const i of geo.index.array)b.indices.push(n+i)
  else for(let i=0;i<a.position.count;i++)b.indices.push(n+i)
  geo.dispose()
 }
 const oval=(g,col,x,y,z,a,b,c,mat=wool,angle=0)=>
  piece(g,col,new T.SphereGeometry(1,14,9).scale(a,b,c).rotateZ(angle).translate(x,y,z),mat)
 const cord=(g,col,path,r,mat=wool,closed=false)=>{
  const points=path.map(pt=>V(...pt))
  const line=points.length===2?new T.LineCurve3(...points):new T.CatmullRomCurve3(points,closed)
  piece(g,col,new T.TubeGeometry(line,points.length===2?1:Math.ceil(points.length*1.6),r,6,closed),mat)
 }
 // Successive tailored cross sections, ordered up the body. The last
 // parameter rounds a near-rectangular section for welted leather.
 function cut(g,col,rows,mat=wool,fold=null,count=24){
  const points=[],tex=[],indices=[]
  const shape=(v,n)=>Math.sign(v)*Math.pow(abs(v),n)
  rows.forEach(([y,w,d,x=0,z=0,n=1],j)=>{
   for(let i=0;i<=count;i++){
    const t=2*PI*i/count
    const pt=[x+w*shape(sin(t),n),y,z+d*shape(cos(t),n)]
    if(fold)fold(pt,t,y)
    points.push(...pt);tex.push(i/count*4,y*5)
    if(j&&i){
     const k=j*(count+1)+i
     indices.push(k-count-2,k-count-1,k,k-count-2,k,k-1)
    }
   }
  })
  const b=new T.BufferGeometry()
  b.setAttribute('position',new T.Float32BufferAttribute(points,3))
  b.setAttribute('uv',new T.Float32BufferAttribute(tex,2));b.setIndex(indices);b.computeVertexNormals()
  // Smooth the seam in the UV unwrap.
  const normal=b.attributes.normal
  rows.forEach((_,j)=>{
   const u=j*(count+1),v=u+count
   const a=V().fromBufferAttribute(normal,u).add(V().fromBufferAttribute(normal,v)).normalize()
   normal.setXYZ(u,a.x,a.y,a.z);normal.setXYZ(v,a.x,a.y,a.z)
  })
  piece(g,col,b,mat)
 }
 function rim(g,col,y,w,d,r,mat=wool,x=0,z=0){
  cord(g,col,Array.from({length:24},(_,i)=>{
   const t=i*PI/12;return [x+w*sin(t),y,z+d*cos(t)]
  }),r,mat,true)
 }
 const skirt=(pt,t,y)=>{
  const flare=clamp((.875-y)/.34)
  pt[2]+=flare*(.008*sin(7*t)+.005*cos(12*t))
  pt[1]-=flare*(.012*cos(2*t)+.009*sin(t))
 }
 cut(body,blue,[
  [.523,.187,.133],[.522,.222,.155],[.532,.227,.162],[.554,.226,.162],
  [.632,.207,.15],[.729,.177,.135],[.798,.151,.115],[.84,.143,.109],
  [.882,.14,.107],[.905,.147,.111],[.991,.161,.121],[1.058,.167,.12],
  [1.108,.174,.107],[1.142,.153,.091],[1.164,.09,.081],[1.169,.015,.015]
 ],wool,skirt,48)
 cut(body,navy,[[.528,.227,.162],[.55,.228,.164]],wool,skirt,48)
 cut(body,piping,[[.55,.228,.164],[.554,.227,.164]],wool,skirt,48)
 // The overlapping fly is pulled slightly off-centre by the fastening.
 cord(body,navy,[[.064,.515,.16],[.056,.631,.15],[.051,.774,.122],[.051,.86,.107],[.058,1,.12],[.058,1.1,.106]],.006)
 for(const side of [-1,1]){
  const a=side
  cord(body,lapel,[[a*.159,.54,.116],[a*.119,.775,.087],[a*.107,.87,.071],[a*.12,1.025,.08],[a*.117,1.117,.076]],.0038)
  cord(body,navy,[[a*.084,.705,.132],[a*.121,.737,.102],[a*.149,.766,.069]],.015)
  cord(body,piping,[[a*.084,.711,.144],[a*.121,.745,.114],[a*.149,.773,.076]],.003)
  cord(body,navy,[[a*.126,.536,-.131],[a*.074,.854,-.096],[a*.091,1.079,-.095]],.005)
  oval(body,navy,a*.094,1.097,.064,.057,.106,.045,wool,-a*.45)
  oval(body,lapel,a*.092,1.107,.066,.056,.101,.043,wool,-a*.45)
 }
 cut(body,navy,[[.815,.149,.114],[.819,.154,.119],[.85,.149,.116],[.855,.145,.112]])
 rim(body,lapel,.826,.152,.119,.003)
 for(const y of [.903,.974,1.045]){
  const z=y<.92?.107:.117
  cord(body,ink,[[-.059,y,z],[0,y-.004,z+.014],[.059,y,z]],.008)
  for(const side of [-1,1]){
   const x=.063*side
   oval(body,ink,x,y,z,.021,.023,.009)
   oval(body,brass,x,y,z+.009,.015,.016,.009,metal)
   oval(body,gilt,x,y+.002,z+.014,.013,.013,.008,metal)
   oval(body,brass,x,y+.002,z+.022,.003,.003,.0015,metal)
  }
 }
 // A satchel slung from the opposite shoulder, with a folded gusset,
 // rolled edge, small buckle and a hinged flap over its front pocket.
 const strap=[[.132,1.151,-.057],[.143,1.156,.04],[.127,1.079,.105],[.041,.985,.144],[-.065,.88,.132],[-.143,.789,.102],[-.188,.75,.077]]
 cord(body,edge,strap,.017,leather)
 cord(body,tan,strap.map(([x,y,z])=>[x-.004,y+.006,z+.012]),.006,leather)
 cord(body,hide,[[.132,1.151,-.057],[.063,1.01,-.129],[-.079,.88,-.12],[-.199,.757,-.071]],.016,leather)
 const bag=group(body,-.214,.747,.003)
 bag.name='Satchel'
 cut(bag,hide,[[-.164,.002,.002],[-.16,.09,.061,0,0,.32],[-.151,.111,.063,0,0,.29],[-.026,.109,.06,0,0,.29],[-.005,.095,.053,0,0,.29],[0,.001,.001]],leather)
 cut(bag,tan,[[-.092,.079,.005,0,.067,.3],[-.081,.103,.011,0,.065,.22],[-.028,.109,.015,0,.062,.3],[.003,.104,.033,0,.035,.44],[.012,.088,.046,0,.014,.55],[.014,.003,.002,0,0]],leather)
 for(const k of [-1,1]){
  cord(bag,edge,[[k*.107,-.022,.054],[k*.11,-.142,.055],[k*.081,-.154,.059],[0,-.155,.06]],.004,leather)
  cord(bag,welt,[[k*.093,-.034,.079],[k*.092,-.071,.078],[k*.074,-.084,.076],[0,-.087,.076]],.0016,leather)
 }
 cord(bag,hide,[[0,-.03,.078],[0,-.077,.079],[0,-.126,.071]],.014,leather)
 cord(bag,gilt,[[-.018,-.069,.09],[.018,-.069,.09],[.018,-.098,.09],[-.018,-.098,.09]],.0035,metal,true)
 oval(bag,gilt,0,-.112,.084,.005,.005,.003,metal)
 // Knitted muffler. The overlapping rolls run on opposing biases.
 oval(body,ruby,0,1.218,0,.068,.073,.068)
 const roll=(pt,t)=>{pt[1]+=.011*sin(t)-.009*cos(t);pt[2]+=.005*sin(4*t)}
 cut(body,red,[[1.107,.078,.08],[1.119,.128,.114],[1.139,.145,.13],[1.16,.142,.128],[1.182,.126,.12],[1.187,.084,.079]],wool,roll,36)
 cut(body,scarlet,[[1.162,.099,.087],[1.168,.128,.123],[1.18,.139,.134],[1.197,.134,.127],[1.212,.115,.11],[1.215,.059,.065]],wool,(pt,t)=>{pt[1]-=.009*sin(t)+.005*cos(t)},36)
 for(let i=0;i<21;i++){
  const t=(i-10)*.13
  cord(body,i%3?red:rose,[[.132*sin(t),1.179-.01*sin(t),.136*cos(t)],[.136*sin(t+.025),1.194-.01*sin(t),.129*cos(t+.025)]],.0019)
 }
 oval(body,ruby,-.102,1.133,.088,.059,.054,.049,wool,-.34)
 const scarf=group(body,-.11,1.131,.096)
 cut(scarf,red,[[-.278,.039,.011,-.021,.067],[-.27,.045,.014,-.021,.068],[-.202,.044,.018,-.015,.078],[-.117,.045,.014,-.026,.05],[-.05,.044,.021,-.016,.038],[0,.04,.022,0,.009]])
 for(const h of [-.249,-.237])cord(scarf,rose,[[-.061,h,.078],[-.02,h-.005,.086],[.021,h,.079]],.003)
 for(let i=0;i<9;i++){
  const x=-.058+i*.009
  cord(scarf,i%2?scarlet:ruby,[[x,-.265,.07],[x-.003,-.286,.068],[x-.006,-.303+.005*cos(i),.07]],.003)
 }
 // The arch motif is taken from the memorial. A tiny enamel brooch
 // pins the loose tail through both wraps of the scarf.
 const pin=group(body,-.097,1.132,.145)
 pin.rotation.y=-.28;pin.rotation.z=.11
 const bezel=(r,z,col,w)=>cord(pin,col,Array.from({length:28},(_,i)=>{
  const t=2*PI*i/28;return [r*sin(t),r*cos(t),z]
 }),w,metal,true)
 oval(pin,edge,0,0,-.008,.043,.043,.012,leather)
 oval(pin,0x07363c,0,0,0,.038,.038,.007,metal)
 bezel(.038,.001,brass,.005);bezel(.031,.004,gilt,.0018)
 cord(pin,gilt,[[-.028,.011,.009],[.028,.011,.009]],.0028,metal)
 for(let k=-1;k<=1;k++){
  const x=.016*k
  cord(pin,gilt,[[x-.008,-.01,.009],[x-.008,0,.009],[x,.007,.009],[x+.008,0,.009],[x+.008,-.01,.009]],.0018,metal)
 }
 oval(pin,0x69cecc,0,.019,.008,.004,.004,.004,metal)
 // Parallel knit ribs follow the wrap rather than crossing the throat.
 for(const y of [1.141,1.153,1.191,1.198]){
  const top=y>1.18
  cord(body,y>1.19?rose:ruby,Array.from({length:25},(_,j)=>{
   const a=(j-12)*.109
   return [.144*sin(a),y+(top?-.009:.011)*sin(a)-.006*cos(a),.132*cos(a)+(top?.002:.005*sin(4*a))]
  }),.00165)
 }
 for(let k=0;k<4;k++){
  const x=-.055+k*.024
  cord(scarf,k===3?rose:ruby,[[x,-.265,.08],[x,-.202,.095],[x-.008,-.127,.071],[x+.011,-.065,.066]],.0017)
 }
 // Sleeves, gauntlets, stockings and storm boots. Segment origins are at
 // the proximal joint. The welt rests precisely at ground level.
 let palm
 const limbs=[-1,1].map(side=>{
  const upper=group(body),lower=group(body),hand=group(body)
  const thigh=group(root),shin=group(root),boot=group(root)
  cut(upper,blue,[[-.289,.012,.015],[-.274,.053,.056],[-.24,.063,.061],[-.227,.061,.061],[-.217,.065,.064],[-.144,.068,.072],[-.037,.074,.079],[0,.073,.071],[.029,.059,.058],[.047,.031,.028],[.051,.001,.001]])
  cord(upper,lapel,[[.031*side,.045,.006],[.075*side,-.02,.007],[.069*side,-.143,.005],[.061*side,-.24,.006]],.0032)
  cut(lower,blue,[[-.222,.05,.047],[-.199,.054,.053],[-.156,.055,.053],[-.137,.061,.056],[-.124,.056,.056],[-.061,.064,.065],[-.031,.063,.06],[-.023,.067,.067],[0,.061,.063],[.028,.039,.039],[.04,.002,.002]])
  cut(lower,navy,[[-.237,.024,.024],[-.23,.057,.056],[-.226,.06,.058],[-.178,.059,.058],[-.174,.055,.054]])
  rim(lower,lapel,-.181,.059,.059,.004)
  rim(lower,piping,-.223,.06,.059,.0025)
  oval(lower,gilt,side*.046,-.202,.038,.008,.009,.008,metal)
  // Palm normal +Y, thumb towards the outer edge of the offered hull.
  // Separate curved fingertips carry the boat just above the glove.
  oval(hand,tan,0,0,.003,.039,.031,.042,leather)
  oval(hand,glove,0,0,.047,.044,.024,.059,leather)
  for(let i=0;i<4;i++){
   const x=(1.5-i)*.019*side,len=[.049,.058,.051,.036][i]
   const curled=side<0
   const end=.084+len*(curled?.66:1),rise=curled?.036:.018
   const path=[[x*.89,0,.068],[x,.002,.087],[x*1.06,.006,.084+len*.54],[x*1.02,rise,end]]
   cord(hand,glove,path,.0096,leather)
   oval(hand,glove,x*1.02,rise,end,.0096,.0096,.0096,leather)
   cord(hand,welt,[[x*.74,-.022,.039],[x*.8,-.022,.061],[x,-.009,.086]],.0011,leather)
  }
  const thumb=[[side*.022,.002,.023],[side*.043,.009,.044],[side*.051,.026,.066],[side*.048,.044,.075]]
  cord(hand,glove,thumb,.014,leather)
  oval(hand,glove,...thumb[3],.014,.014,.014,leather)
  if(side===1){palm=group(hand,0,.024,.067);palm.name='Boat seat'}
  cut(thigh,navy,[[-.347,.031,.03],[-.326,.054,.053],[-.221,.063,.068],[-.07,.071,.078],[.01,.059,.06]],wool,null,16)
  cut(shin,0x36415a,[[-.327,.031,.031],[-.221,.047,.052],[-.126,.058,.056],[-.055,.052,.054],[0,.055,.055],[.036,.023,.025]],wool,null,16)
  cut(shin,patent,[[-.328,.047,.054],[-.295,.051,.059],[-.253,.049,.054],[-.194,.058,.064],[-.15,.062,.066]],leather,null,18)
  cut(shin,edge,[[-.164,.063,.068],[-.138,.065,.068],[-.133,.053,.057]],leather)
  rim(shin,tan,-.147,.064,.069,.003,leather)
  // Upper, toe box and thick tread are separate pieces.
  cut(boot,sole,[[-.088,.003,.002,0,.046],[-.088,.056,.118,0,.052,.73],[-.079,.063,.122,0,.052,.73],[-.06,.064,.122,0,.052,.73],[-.055,.05,.112,0,.052,.73]],leather)
  cut(boot,patent,[[-.062,.062,.119,0,.052,.72],[-.053,.062,.117,0,.052,.7],[-.031,.06,.112,0,.05,.71],[-.017,.058,.095,0,.033],[-.006,.054,.071,0,.01],[.041,.049,.057],[.064,.047,.051]],leather)
  rim(boot,hide,-.054,.063,.12,.003,leather,0,.051)
  rim(boot,edge,.016,.053,.061,.006,leather)
  cord(boot,tan,[[-.05,-.052,.104],[-.031,-.023,.113],[0,-.014,.117],[.031,-.023,.113],[.05,-.052,.104]],.0021,leather)
  return{side,upper,lower,hand,thigh,shin,boot}
 })
 for(const [g,materials] of batches)for(const [mat,b] of materials){
  const geo=new T.BufferGeometry()
  for(const [name,n] of [['position',3],['normal',3],['uv',2],['color',3]])
   geo.setAttribute(name,new T.Float32BufferAttribute(b[name],n))
  geo.setIndex(b.indices)
  mesh(g,geo,mat).castShadow=false
 }
 batches.clear()
 // Two-bone articulation. The foot or wrist is the contact, and the
 // middle joint bends towards its pole without stretching the sleeve.
 const down=V(0,-1,0),axis=V(),bend=V(),joint=V(),dir=V()
 const start=V(),end=V()
 function reach(upper,lower,a,b,x,y,z){
  axis.subVectors(end,start)
  const d=axis.length()
  axis.normalize()
  bend.set(x,y,z);bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  const u=(d*d+a*a-b*b)/(2*d)
  joint.copy(start).addScaledVector(axis,u).addScaledVector(bend,sqrt(max(0,a*a-u*u)))
  upper.position.copy(start);lower.position.copy(joint)
  upper.quaternion.setFromUnitVectors(down,dir.subVectors(joint,start).normalize())
  lower.quaternion.setFromUnitVectors(down,dir.subVectors(end,joint).normalize())
 }
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 function pose(walk,beat,lit,clock,recoil=0){
  const moving=ease(walk/.085)*ease((1-walk)/.105)
  const phase=walk*3.5,cycle=phase*PI*2,swing=sin(cycle),stride=cos(cycle)
  const breath=sin(clock*2.12),lift=clamp(beat),offer=clamp(lit)
  body.position.set(.026*swing*moving,.003*breath+(.015-.046*stride*stride)*moving,.009*offer-.031*recoil)
  body.rotation.y=-stride*.082*moving-.046*offer-.065*recoil
  body.rotation.z=.012*swing*moving-.012*offer
  bag.rotation.set(-.12+.18*stride*moving,.48,.04+.08*swing*moving)
  scarf.rotation.set(-.1+.059*sin(clock*2.41)+.08*moving*stride,.07,.045*sin(clock*1.93)-.078*moving)
  for(const {side,upper,lower,hand,thigh,shin,boot} of limbs){
   // Seven steps over the platform. The planted sole runs backward at
   // the same rate as the body runs forward until the heel releases.
   const f=(phase+(side>0?.5:0))%1,air=f<.5?0:sin((f-.5)*2*PI)
   const fore=f<.5?1-4*f:-cos((f-.5)*2*PI)
   start.set(side*.082+body.position.x,.705+body.position.y,0)
   end.set(side*(.09-.024*moving),.088+.089*air*moving,.243*fore*moving+.039*side*(1-moving))
   reach(thigh,shin,.323,.324,side*.1,0,1)
   boot.position.copy(end)
   boot.rotation.set(.32*air*moving*(.78-f)*4,side*.106,0)
   start.set(.16*side,1.099,0)
   if(side>0){
    // Carry low, draw the hand up in an arc, then offer the boat.
    end.set(.244+.081*lift-.047*offer,
     .722+.459*lift-.038*offer+.006*breath-.018*recoil,
     .193+.102*lift+.078*sin(lift*PI)+.074*offer-.04*recoil+.047*stride*moving*(1-lift))
    reach(upper,lower,.267,.239,.39,-1,-.16)
    hand.rotation.set(-.027+.018*breath,.075-.38*offer,.029-.038*offer)
   }else{
    end.set(-.192,.843+.008*moving*stride,.135)
    reach(upper,lower,.267,.239,-.46,-.93,-.91)
    hand.rotation.set(1.43,.59,PI,'YXZ')
   }
   hand.position.copy(end)
  }
 }
 pose(0,0,0,0)
 // A second cuff seen at the edge of the shot. Share the existing meshes.
 // Anchor it at the elbow so the wrist follows an arc as the arm lifts.
 function reachingArm(parent){
  const elbow=group(parent)
  const sleeve=limbs[1].lower.clone(),wrist=limbs[1].hand.clone()
  elbow.add(sleeve,wrist)
  sleeve.position.set(0,0,0);sleeve.rotation.set(-PI/2,0,0)
  wrist.position.set(0,0,.239);wrist.rotation.set(0,0,0)
  const seat=wrist.getObjectByName('Boat seat')
  seat.clear();seat.rotation.y=.38
  return {elbow,wrist,seat}
 }
 return {root,head,palm,pose,reachingArm}
}
