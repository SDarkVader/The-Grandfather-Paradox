"use strict";
// The central assembly is built on a trunnion at the foot of the carriage.
// Each carriage subassembly leaves a mating machine part on this bed.
const coreIndex=stations.length
{
 const id=coreIndex,bed=group(scene,0,.45,3.23)
 bed.userData.id=id;stations.push(bed);names.push('Engine head')
 const enamel=mat(0xcedccc),oxid=mat(0x175d61),ink=mat(0x152a32),cu=mat(0xd0824a),strip=flat(0xffb548),ready=flat(0x8df6e3)
 init({spindle:.75,cheekL:0,cheekR:0,sealA:0,sealB:0,collar:-1.2,coreSpin:0,coreStroke:0,hubTravel:0})
 const center=group(bed),cx=[0,1.09,3.23]
 let shake=0,run=0,spin=0
 function jam(){if(shake<=0)sfx('grind',4,.63);shake=.31}
 const meshed=()=>S.cheekL===1&&S.cheekR===1
 const seated=()=>meshed()&&S.sealA===1&&S.sealB===1
 const index=()=>Math.abs(sin(S.spindle))<.125
 const clamped=()=>Math.abs(S.collar)<.11&&seated()
 const installed=()=>S.hubTravel>=.957
 const loadOK=()=>S.fabricated&&installed()&&clamped()&&driven()&&S.canopyFit&&S.shellFit&&S.ringTrue&&S.seatFit&&S.keelFit&&S.weightHung&&S.visor<.05
 const arming=()=>S.coreSpin>=tau&&loadOK()
 function grab(obj,key,name,kind,axis,get,set,end,enabled=()=>true,hit){
 bind(obj,{station:id,id:key,name,kind,axis,get,set,end,enabled:()=>!S.coreFit&&enabled(),hit})}
 function sector(p,m,r,w,start,end,z,h){
 let path=new T.Shape()
 path.absarc(0,0,r,start,end,false);path.absarc(0,0,r-w,end,start,true);path.closePath()
 let o=mesh(p,new T.ExtrudeGeometry(path,{depth:h,steps:1,bevelSegments:2,bevelThickness:.009,bevelSize:.008,curveSegments:28}),m,0,0,z)
 return o
 }
 // Concentric graduated shaft with two flats. No prebuilt rotor.
 for(let i of [-1,1]){
 box(bed,steel,.59*i,-.27,-.37,.14,.3,1.21)
 box(bed,ink,.59*i,-.1,-.37,.06,.054,1.21)
 cyl(bed,cu,.59*i,-.32,.21,.093,.22,'z')
 cyl(bed,iron,.59*i,.01,-.16,.123,.21,'x')
 }
 box(bed,ink,0,-.26,-.33,1.16,.16,.87)
 const dock=group(center)
 cyl(dock,oxid,0,0,-.065,.756,.125,'z')
 for(let r of [.73,.66,.53,.38])ring(dock,r===.66?enamel:brass,0,0,.01,r,.012)
 for(let i=0;i<60;i++){let a=i*pi/30
 box(dock,i%5?steel:gold,.693*cos(a),.693*sin(a),.014,i%5?.043:.078,.009,.012).rotation.z=a}
 for(let s of [-1,1]){
 box(dock,steel,.77*s,0,-.06,1,.18,.085);box(dock,ink,.77*s,0,-.011,1,.055,.016)
 box(dock,enamel,0,.64*s,-.05,.2,.738,.072)
 for(let k of [-1,1])box(dock,steel,k*.066,.64*s,-.006,.024,.715,.023)
 }
 batch(dock)
 const arbor=group(center)
 cyl(arbor,ink,0,0,.102,.181,.19,'z');cyl(arbor,brass,0,0,.19,.139,.056,'z')
 ring(arbor,enamel,0,0,.238,.127,.012)
 for(let s of [-1,1]){
 box(arbor,cu,s*.194,0,.131,.162,.085,.08)
 box(arbor,ink,s*.079,0,.224,.08,.037,.015)
 box(arbor,ready,s*.107,0,.24,.042,.017,.01)
 }
 const cleat=box(arbor,oxid,0,0,.247,.32,.038,.04)
 grab(arbor,'spindle','Crosshead','turn',[0,0,1],()=>S.spindle,a=>{
 if(S.cheekL>.81||S.cheekR>.81||S.sealA>.1||S.sealB>.1)return jam()
 S.spindle=a
 },()=>{if(index()){S.spindle=Math.round(S.spindle/pi)*pi;sfx('latch',4)}})
 const cheeks=[],halves=[],flanges=[]
 for(let s of [-1,1]){
 const piece=group(center),key=s===-1?'cheekL':'cheekR',angle=s===1?0:pi
 cheeks.push(piece)
 sector(piece,ink,.423,.146,angle-1.55,angle+1.55,.044,.107)
 for(let j of [-1,1]){
 let b=angle+j*.79
 sector(piece,cu,.341,.139,b-.64,b+.64,.058,.118)
 for(let k=-2;k<=2;k++){
 let a=b+.24*k
 box(piece,brass,.316*cos(a),.316*sin(a),.169,.19,.047,.041).rotation.z=a}
 }
 sector(piece,enamel,.424,.067,angle-1.52,angle+1.52,.153,.051)
 cyl(piece,red,s*.375,0,.237,.054,.14,'z')
 for(let j of [-1,1])screw(piece,.237*s,j*.314,.211,.019)
 // The slot ends stop against the shaft unless the flats pass through both forks.
 grab(piece,key,s<0?'Port winding':'Starboard winding','pull',[-s,0,0],()=>.707*S[key],v=>{
 if(S.sealA>.09||S.sealB>.09||S.hubTravel>.03)return jam()
 let next=cl(v/.707,0,1)
 if(next>.82&&!index()){next=.8;jam()}
 S[key]=next
 },()=>{if(S[key]>.95){S[key]=1;sfx('strike',4)}else if(S[key]>.63)S[key]=.56},()=>!S.coreFit,()=>[s*(.375+.707*(1-S[key])),1.09,3.49,.08])
 // Two half jackets meet on a stepped lap. The plain white lip goes below the copper one.
 const half=group(center),kk=s>0?'sealB':'sealA',a=s>0?0:pi
 halves.push(half)
 sector(half,steel,.586,.129,a+.023,a+pi-.023,.048,.123)
 sector(half,s<0?enamel:oxid,.578,.117,a+.029,a+pi-.029,.169,.046)
 for(let j of [-1,1]){
 box(half,s===1?gold:steel,.52*j,.014*s,s<0?.101:.197,.1,.083,.035)
 screw(half,.498*j,.153*s,.224,.027)
 }
 for(let j=-2;j<3;j++){
 let u=pi/2+j*.414
 box(half,s>0?cu:steel,.519*cos(u),s*.527*sin(u),.225,.034,.074,.022).rotation.z=s*(u-pi/2)
 }
 cyl(half,red,0,.523*s,.246,.049,.097,'z')
 grab(half,kk,s>0?'Outer jacket':'Inner jacket','pull',[0,-s,0],()=>S[kk]*.373,v=>{
 if(!meshed()||Math.abs(S.collar)<.82||S.hubTravel>.03)return jam()
 let next=cl(v/.373,0,1)
 if(s<0&&S.sealB>.81){jam();return}
 S[kk]=next
 },()=>{if(S[kk]>.88){S[kk]=1;sfx('latch',4)}else if(S[kk]<.1)S[kk]=0},()=>true,()=>[0,1.09+s*(.523+.373*(1-S[kk])),3.5,.06])
 batch(piece);batch(half)
 }
 const lock=group(center)
 for(let i=0;i<2;i++){
 let g=group(lock);g.rotation.z=pi*i
 sector(g,brass,.651,.041,-.85,.85,.238,.036)
 box(g,oxid,.565,0,.282,.204,.099,.085);box(g,lit,.53,0,.331,.085,.012,.007)
 cyl(g,red,.679,0,.316,.059,.115,'z')
 }
 grab(lock,'sleeve','Compression shoes','turn',[0,0,1],()=>S.collar,v=>{
 if(S.hubTravel>.03)return jam()
 if(!seated()&&v>-.88){jam();v=-.88}
 S.collar=cl(v,-1.24,.12)
 },()=>{if(clamped()){S.collar=0;sfx('heavy',4)}else S.collar=-1.2},()=>true,()=>[.68*cos(S.collar),1.09+.68*sin(S.collar),3.59,.06])
 // A governor and an actual spring-driven proof test, not an on-screen switch.
 const carriage=group(center),rail=group(center)
 for(let s of [-1,1]){
  box(rail,steel,-.652,s*.232,.295,1.213,.044,.042)
  box(rail,ink,-.652,s*.232,.323,1.213,.018,.011)
  box(carriage,ink,0,s*.196,.33,.245,.066,.059)
  cyl(carriage,enamel,0,s*.196,.373,.021,.05,'z')
 }
 cyl(carriage,steel,0,0,.307,.191,.093,'z')
 ring(carriage,ink,0,0,.362,.145,.032)
 const hand=group(carriage,0,0,.41)
 cyl(hand,oxid,0,0,.062,.096,.11,'z')
 cyl(hand,cu,0,0,.126,.052,.035,'z')
 box(hand,brass,0,0,.057,.354,.042,.045)
 const balls=[-1,1].map(s=>{
   let arm=group(hand)
   rod(arm,steel,[.04*s,0,.01],[.163*s,0,.056],.02)
   cyl(arm,cu,.146*s,0,.051,.056,.09,'z')
   return arm
 })
 grab(carriage,'governor','Centrifugal regulator','pull',[1,0,0],()=>S.hubTravel,v=>{
  S.hubTravel=cl(v,0,.96)
 },()=>{if(S.hubTravel>.91){S.hubTravel=.96;sfx('latch',4)}else S.hubTravel=0},()=>clamped()&&S.fabricated,()=>[S.hubTravel-.96,1.09,3.69])
 // Revolving paper drum. Three sprung pencils respond to actual test loads.
 // Paper travel is locked to the governor, with the last trace retained.
 const plot=group(center,0,.953,.098),band=group(plot)
 box(plot,ink,0,0,-.082,1.994,.459,.111)
 box(plot,oxid,0,0,-.022,1.965,.414,.044)
 let page=tex((g,n)=>{},768)
 const paper=mesh(band,new T.PlaneGeometry(1.861,.365),new T.MeshBasicMaterial({map:page}),0,0,.007)
 const arms=[]
 for(let s of [-1,1]){
   cyl(plot,brass,s*.955,0,.041,.033,.451)
   cyl(plot,steel,s*.955,0,.041,.046,.316)
   box(plot,steel,.88*s,-.21,-.104,.062,.38,.056)
 }
 for(let i=0;i<3;i++){
   const arm=group(plot,(i-1)*.62,.143,.042)
   const m=[mat(0x154255),rust,mat(0x195c48)][i]
   cyl(arm,m,0,-.15,0,.012,.281)
   cyl(arm,gold,0,-.297,0,.014,.066)
   ball(arm,ink,0,-.328,0,.019)
   arms.push(arm)
 }
 let printKey=''
 function readings(){
   if(!plot.visible)return
   const a=currentBuild(),q=cl(S.coreSpin/tau,0,1)
   const stamp=[S.cycle,...a.parts,Math.round(q*60)].join()
   if(printKey===stamp)return
   printKey=stamp
   const g=page.image.getContext('2d')
   g.setTransform(1,0,0,1,0,0);g.scale(1,5)
   g.fillStyle='#efdfb7';g.fillRect(0,0,768,154)
   const loads=[a.shock,a.heat,a.drift]
   for(let j=0;j<3;j++){
     const x=j*256
     g.fillStyle='#5c4b3560'
     for(let r=0;r<=10;r++)g.fillRect(x+13+23*r,48,1,98)
     for(let r=0;r<=5;r++)g.fillRect(x+13,48+r*19,230,1)
     g.fillStyle='#af3e2b';g.fillRect(x+13,82,230,2)
     g.fillStyle='#122833';g.font='bold 27px serif';g.textAlign='center'
     g.fillText(['IMPACT','HEAT','LAG'][j],x+128,34)
     g.fillRect(x,0,3,154)
     const curve=(n,u)=>[
       Math.max(Math.exp(-((u-.25)**2)*91),.28*Math.max(0,sin(29*u))*Math.exp(-1.2*u)),
       (1-Math.exp(-5*u))/(1-Math.exp(-5)),.5-.5*cos(u*pi*4)][n]
     if(S.cycle&&S.records.length){
       const before=S.records.at(-1)[['shock','heat','drift'][j]]
       g.strokeStyle='#816947';g.lineWidth=2.4;g.setLineDash([6,5]);g.beginPath()
       for(let r=0;r<=128;r++)g.lineTo(x+13+230*r/128,144-before*62*curve(j,r/128))
       g.stroke();g.setLineDash([])
     }
     g.strokeStyle=['#143048','#ae371c','#006245'][j];g.lineWidth=4;g.beginPath()
     let y=144
     for(let r=0;r<=q*128;r++){
       let u=r/128
       const shape=curve(j,u)
       y=144-loads[j]*62*shape
       g.lineTo(x+13+230*u,y)
     }
     g.stroke()
     arms[j].position.x=(j-1)*.62+(.55*q-.275)
     arms[j].position.y=.328+.364*(.5-y/154)
   }
   page.needsUpdate=true
 }
 let lamps=[]
 const rack=group(center)
 for(let j=0;j<5;j++){
 let x=(j-2)*.158
 cyl(dock,iron,x,-.733,.063,.069,.096,'z')
 lamps.push(cyl(dock,black,x,-.733,.121,.043,.035,'z'))
 }
 let bay=group(center,.989,-.586,.131)
 box(bay,steel,0,0,-.071,.225,.758,.085)
 cyl(bay,brass,0,0,.03,.026,.704)
 let shoe=group(bay,0,-.27,.062)
 cyl(shoe,red,0,0,.029,.065,.33,'x')
 for(let i of [-1,1])cyl(shoe,brass,.146*i,0,.029,.074,.035,'x')
 grab(shoe,'ram','Transfer ram','pull',[0,1,0],()=>S.coreStroke,v=>{
 if(!arming()){jam();return}
 S.coreStroke=cl(v,0,.54)
 if(S.coreStroke>.514)commitBuild()
 },()=>{if(!S.coreFit)S.coreStroke=0})
 let placed=S.coreFit?1:0
 const podLamp=light(0,.9,2.23,0x81f9ff,0,3.9)
 station(id,{
 views:[{name:'Rotor',at:cx,az:-.016,el:.12,d:3.3,span:2.79,width:3.02},{name:'Spindle',at:[0,1.09,3.4],az:.06,el:.06,d:1.97,span:1.68,width:1.71}],
 note:'The shaft flats have to clear both forks. The green jacket overlaps the white lip. Slide the regulator into the centre to print the three test traces. The red line marks the nominal load. The ram transfers the whole assembly.',
 tick(dt){
 placed=S.coreFit?Math.min(1,placed+dt*.95):0
 let working=assemblyReady()&&S.fabricated?1:0
 let up=S.coreFit?1-placed:working
 center.position.set(0,.04+up*.6,-placed*2.13)
 center.rotation.x=-(1-up)*pi*.5
 center.scale.setScalar(.82+.18*up)
 bed.visible=S.era==='now'&&!previewing&&!!(working||S.coreFit&&placed<1)
 dock.visible=S.keelEarned;arbor.visible=S.keelEarned
 cheeks[0].visible=S.seatEarned;cheeks[1].visible=S.cast
 halves[0].visible=S.weight;halves[1].visible=S.shellFit
 plot.visible=bed.visible&&clamped();readings();lock.visible=meshed();carriage.visible=clamped()&&S.fabricated;rail.visible=carriage.visible&&!installed();bay.visible=seated()
 carriage.position.x=S.hubTravel-.96
 if(S.cycle&&S.coreFit&&S.era==='now'&&placed>=1&&!jump)eraShift('future')
 if(loadOK()&&!S.coreFit){
   const rate=5.4*Math.sqrt(2.5956/currentBuild().inertia)
   if(S.coreSpin<tau&&S.coreSpin+dt*rate>=tau)sfx('heavy',4,.64)
   S.coreSpin+=dt*rate;run=.44
 }
 spin+=(run>0?1-spin:-spin)*Math.min(1,dt*6)
 balls.forEach((g,j)=>g.position.x=(j?1:-1)*spin*.043)
 lamps.forEach((o,i)=>{o.material=[driven(),S.ringTrue,S.shellFit,S.canopyFit&&S.seatFit&&S.visor<.05,S.coreSpin>=tau][i]?ready:shake>0?strip:ink})

 if(S.coreFit&&S.era!=='home'&&!S.boarded&&!S.run)S.visor=Math.min(1.72,S.visor+dt*1.1)
 shoe.position.y=S.coreStroke-.27
 podLamp.position.set(working?.81:0,working?2.2:.9,working?4.84:2.23)
 podLamp.intensity=S.era!=='now'?0:working?4.9:placed*4.3
 podLamp.color.setHex(working?0xfff2dc:S.era==='home'?0xffb36a:0x81f9ff)
 if(!loadOK()||!clamped()){S.coreSpin=0}
 shake=Math.max(0,shake-dt);run=Math.max(0,run-dt)
 hand.rotation.z=S.coreSpin;arbor.rotation.z=S.spindle
 arbor.position.x=.032*shake*sin(clock*43)
 lock.rotation.z=S.collar
 cheeks.forEach((o,i)=>o.position.x=(i?1:-1)*.707*(1-S[i?'cheekR':'cheekL']))
 halves.forEach((o,i)=>o.position.y=(i?1:-1)*.373*(1-S[i?'sealB':'sealA']))
 }})
}
