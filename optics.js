"use strict";
// A breached waveguide. The two receivers drive opposite field shoes at the sump.
{
 const id=stations.length,X=5.35,Y=3.04,Z=-3.58,p=group(scene,X,Y,Z)
 window.opticsIndex=id;stations.push(p);p.userData.id=id;names.push('Beam relay')
 init({beamPower:false,mirrorSeat:[0,4,5],mirrorTilt:[-pi/6,pi/2,-pi/4]})
 const white=mat(0xd8ebe9),edge=mat(0x66868e),ink=mat(0x072235),silica=mat(0x449bb7),aqua=flat(0x47ffd9),amber=flat(0xff9850),hot=flat(0xf1ffff),blue=flat(0x44abff)
 const bed=group(p),live=()=>S.era==='future'&&!S.beamPower
 const sockets=[[-1.3,-.9],[-1.3+1.55/Math.sqrt(3),.65],[.025,-.9],[-1.73,.65],[.84,.65],[1.72,-.9]]
 const stops=[[-1.3,-.068],[.81,-.9]]
 for(const [x,y] of stops){
   let c=group(bed,x,y,.076)
   box(c,edge,0,0,0,.328,.324,.163)
   box(c,ink,0,0,.092,.277,.273,.04)
   for(let i=-1;i<=1;i++)box(c,amber,i*.076,0,.122,.031,.193,.028).rotation.z=-.46
 }
 const nodes=[],optics=[],lightPath=[],leds=[],sources=[]
 function tablet(w,h,r,d,z,m){
   let x=w/2,y=h/2,path=new T.Shape()
   path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
   path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y);path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r)
   path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
   mesh(bed,new T.ExtrudeGeometry(path,{steps:1,depth:d,bevelSegments:4,bevelSize:.026,bevelThickness:.016}),m,0,0,z)
 }
 tablet(5.54,4.06,.55,.36,-.57,white);tablet(5.17,3.78,.38,.07,-.208,edge)
 tablet(5.06,3.66,.35,.11,-.148,ink)
 const map=tex((g,n)=>{
  g.fillStyle='#081c2a';g.fillRect(0,0,n,n)
  g.strokeStyle='#73bbc230';g.lineWidth=1
  for(let k=0;k<=40;k++){
   if(k<29){g.beginPath();g.moveTo(0,k*n/28);g.lineTo(n,k*n/28);g.stroke()}
   g.beginPath();g.moveTo(k*n/40,0);g.lineTo(k*n/40,n);g.stroke()
  }
  g.fillStyle='#b5e2ed';g.font='bold 14px monospace';g.fillText('02 / PHOTONICS',22,33)
  g.fillStyle='#5c9baa';g.font='11px monospace';g.fillText('λ  •  488 / 520',22,50)
 })
 mesh(bed,new T.PlaneGeometry(4.86,3.45),new T.MeshBasicMaterial({map}),0,0,-.009)
 for(let s of [-1,1]){
   for(let j=0;j<6;j++)box(bed,edge,2.641*s,-.67+.186*j,-.194,.18,.103,.077)
   box(bed,white,1.87*s,-2.39,-.28,.341,1.73,.43)
   box(bed,edge,1.87*s,-2.29,-.057,.162,1.54,.092)
   box(bed,hot,1.87*s,-2.29,.005,.038,1.54,.035)
 }
 box(bed,white,-2.454,-.9,.113,.317,.56,.364)
 box(bed,hot,-2.29,-.9,.165,.106,.313,.173)
 glow(bed,-2.25,-.9,.218,.63,0x53efff)
 // The receiving combs unfold independently. The relay fibre carries
 // light only after both combs clear, starting at the two real sockets.
 const combs=[],branches=[]
 const junction=[0,1.955,.222]
 for(let [x,y,a] of [[2.39,.65,0],[.025+2.59/Math.sqrt(3),1.69,pi/2]]){
   let cell=group(p,x,y,.109);cell.rotation.z=a
   box(cell,white,0,0,0,.227,.665,.26)
   box(cell,ink,-.082,0,.122,.172,.49,.14)
   const slats=[]
   for(let j=-3;j<=3;j++){
     const louvre=group(cell,-.032,.063*j,.20)
     box(louvre,silica,-.092,0,0,.184,.047,.029)
     box(louvre,hot,-.177,0,.013,.021,.046,.018)
     slats.push(louvre)
   }
   combs.push({slats,angle:S.beamPower?1:0})
   const route=[[x,y,.22],[x+(a?0:.179),y+(a?.214:0),.224],
     ...(a?[]:[[2.567,1.46,.224],[2.336,1.754,.224]]),junction]
   const curve=new T.CatmullRomCurve3(route.map(t=>V(...t)))
   mesh(bed,new T.TubeGeometry(curve,36,.054,8),edge)
   const strand=mesh(p,new T.TubeGeometry(curve,36,.023,8),a?aqua:blue,0,0,.052)
   branches.push(strand)
   leds.push(box(cell,amber,-.198,0,.09,.076,.353,.16))
   const bloom=group(cell,-.2,0,.205);glow(bloom,0,0,0,.87,0x29ffe4);sources.push(bloom)
 }
 for(const [x,y] of sockets){
   const g=group(bed,x,y,.016)
   for(let j=0;j<4;j++){
    const q=group(g);q.rotation.z=pi*j/2
    box(q,edge,.208,.165,0,.128,.024,.027)
    box(q,edge,.156,.216,0,.024,.122,.027)
   }
   const pad=box(g,blue,0,0,0,.155,.155,.021);pad.rotation.z=pi/4
   nodes.push(pad)
 }
 // Drag the centre of a carrier in the plane. Its projecting end is an independent pivot.
 for(let i=0;i<3;i++){
   const g=group(p),arm=group(g),cap=group(g,0,0,.28),tile={g,arm,cap,held:false}
   optics.push(tile)
   box(arm,i?edge:silica,0,0,.09,.994,.134,.133)
   box(arm,i?hot:blue,0,0,.164,.868,.057,.028)
   for(let s of [-1,1]){
     box(arm,white,s*.465,0,.135,.153,.275,.177)
     box(arm,amber,s*.468,0,.24,.073,.219,.059)
   }
   box(cap,ink,0,0,-.07,.316,.316,.14).rotation.z=pi/4
   box(cap,i?white:blue,0,0,.003,.244,.244,.042).rotation.z=pi/4
   box(cap,ink,0,0,.037,.133,.133,.035).rotation.z=pi/4
   if(i)box(cap,aqua,0,0,.059,.078,.078,.03).rotation.z=pi/4
   const name=['splitter','opticA','opticB'][i]
   bind(i?arm:g,{id:name,station:id,name:i?'Dielectric mirror':'Beam splitter',kind:'turn',axis:[0,0,1],enabled:live,
    origin:()=>[X+g.position.x,Y+g.position.y,Z+.12],
    hit:()=>[X+g.position.x+.47*cos(S.mirrorTilt[i]),Y+g.position.y+.47*sin(S.mirrorTilt[i]),Z+.238],
    get:()=>S.mirrorTilt[i],set:v=>S.mirrorTilt[i]=v,
    end(){S.mirrorTilt[i]=Math.round(S.mirrorTilt[i]*12/pi)*pi/12;sfx('click',2,.38)}
   })
   if(i)bind(cap,{id:'lift'+i,station:id,name:'Magnetic carrier',kind:'plane',enabled:live,axis:[0,0,1],
    get:()=>S.mirrorSeat[i],
    move:v=>{tile.held=true;const [x,y]=sockets[S.mirrorSeat[i]]
     g.position.set(cl(x+v.x,-1.81,1.81),cl(y+v.y,-1.24,1.21),.31)},
    end(){let k=-1,best=.51
     for(let [j,[x,y]] of sockets.entries()){
       const d=Math.hypot(x-g.position.x,y-g.position.y)
       if(d<best&&!S.mirrorSeat.includes(j)){best=d;k=j}
     }
     if(k>=0){S.mirrorSeat[i]=k;sfx('latch',2,.46)}else sfx('click',2,.4)
     tile.held=false
    }})
 }
 // Route the real incident and reflected vectors against the finite widths
 // of the three blades. Light can miss a face, double back, or reach either load.
 for(let j=0;j<12;j++){
   const g=group(p)
   let core=box(g,hot,.5,0,0,1,.026,.029),aura=box(g,new T.MeshBasicMaterial({transparent:true,opacity:.31,color:0x38d8ff,depthWrite:false}),.5,0,0,1,.094,.065)
   lightPath.push({g,core,aura})
 }
 const cable=group(scene)
 const run=[[X,4.995,6.518],[X,5.08,7.05],[X,6.41,7.05],[-2.68,6.41,7.05],[-2.68,6.41,-4],[-5.35,6.41,-4],[-5.35,4.12,-4]]
 const trunk=[]
 let cableLength=0,closure=S.beamPower?1:0
 for(let j=1;j<run.length;j++){
  let a=run[j-1],b=run[j]
  rod(cable,white,a,b,.104)
  const begin=V(...a),end=V(...b),span=begin.distanceTo(end)
  const lit=rod(cable,aqua,a,b,.109)
  trunk.push({begin,end,span,lit,offset:cableLength});cableLength+=span
  ball(cable,edge,...a,.143)
 }
 const glimmer=light(X,3,5,0x82e6ff,0,5.5)
 batch(bed,true)
 let hold=0,prior=0
 function trace(){
   let k=0,power=0
   const path=(x,y,t,kind,depth=0)=>{
     if(k>=lightPath.length||depth>6)return
     const a=cos(t),b=sin(t),hx=(Math.sign(a)*2.39-x)/a,hy=(Math.sign(b)*1.69-y)/b
     let length=Math.min(Math.abs(a)<.0001?100:hx,Math.abs(b)<.0001?100:hy),hit=-1
     for(let [i,{g,held}] of optics.entries()){
       if(held)continue
       const u=cos(S.mirrorTilt[i]),v=sin(S.mirrorTilt[i]),d=a*v-b*u
       if(Math.abs(d)<1e-5)continue
       const w=g.position.x-x,h=g.position.y-y,l=(w*v-h*u)/d,r=(w*b-h*a)/d
       if(l>.003&&l<length&&Math.abs(r)<.451){length=l;hit=i}
     }
     for(const [x0,y0] of stops){
       const f=(x0-x)*a+(y0-y)*b,u=Math.abs((x0-x)*b-(y0-y)*a)
       if(u<.186&&f>0&&f<length){length=f-Math.sqrt(.186*.186-u*u);hit=-1}
     }
     let {g,core,aura}=lightPath[k++]
     g.visible=true;g.position.set(x,y,.189);g.rotation.z=t;g.scale.x=length
     core.material=kind===1?aqua:kind===2?blue:hot
     aura.material.color.copy(core.material.color)
     x+=length*a;y+=length*b
     if(hit<0){
       if(x>2.38&&Math.abs(y-.65)<.17)power|=1
       if(y>1.68&&Math.abs(x-.025-2.59/Math.sqrt(3))<.17)power|=2
       return
     }
     if(hit===0)path(x,y,t,2,depth+1)
     path(x,y,2*S.mirrorTilt[hit]-t,hit===0?1:kind,depth+1)
   }
   path(-2.27,-.9,0,0)
   for(;k<lightPath.length;k++)lightPath[k].g.visible=false
   leds.forEach((o,i)=>{o.material=(power&(1<<i))?aqua:amber;sources[i].visible=o.material===aqua})
   if(power!==prior&&power&&live())sfx('chime',2,.43)
   prior=power;return power
 }
 station(id,{views:[{name:'Photonics',at:[X,Y,Z],el:.022,az:0,d:5.1,span:4.95,width:6.02}],
 rewind(){hold=prior=closure=0;for(const c of combs)c.angle=0},
 note:'Two receivers powered the bridge signal. Both timestamps need light. The white carriers lift off their diamond mounts. Amber tips swivel the glass. A blue plate passes half the light straight through. The black heat sinks swallow light.',
 tick(dt){
   cable.visible=p.visible=inSignal()
   glimmer.intensity=p.visible?11:0
   if(!p.visible)return
   optics.forEach(({g,arm,held},i)=>{if(!held)g.position.set(...sockets[S.mirrorSeat[i]],0);arm.rotation.z=S.mirrorTilt[i]})
   const result=trace()
   hold=result===3&&!drag?hold+dt:0
   if(hold>.46&&!S.beamPower&&!previewing){S.beamPower=true;sfx('chime',2,.84)}
   combs.forEach((c,i)=>{
     const target=S.beamPower||result&(1<<i)?1:0
     c.angle+=cl(target-c.angle,-dt*3.7,dt*2.9)
     c.slats.forEach((o,j)=>{
       const u=cl((c.angle-.054*Math.abs(j-3))/.838,0,1)
       o.rotation.y=1.19*u*u*(3-2*u)
     })
   })
   closure=S.beamPower?Math.min(1,closure+dt*.46):0
   for(const o of branches)o.geometry.setDrawRange(0,48*Math.floor(36*cl(closure/.22,0,1)))
   const runLength=cableLength*cl((closure-.22)/.78,0,1)
   for(const {begin,end,span,lit,offset} of trunk){
     const len=cl(runLength-offset,0,span)
     lit.visible=len>0
     if(lit.visible){lit.position.copy(begin).lerp(end,len/(2*span));lit.scale.y=len}
   }
 }})
}
