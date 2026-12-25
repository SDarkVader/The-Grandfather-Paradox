'use strict'
// Two opposed dogs retain the ears of the wax carrier. Only the ring
// latches. A partly withdrawn carrier returns along its guides on release.
function createMount(){
 const carrier=group(rig,0,0,-.635), grips=[]
 ring(rig,iron,0,0,-.839,.83,.101)
 ring(carrier,bronze,0,0,0,.795,.061)
 ring(carrier,gold,0,0,.043,.798,.021)
 const reference=group(rig,0,.795,-.555)
 for(const side of [-1,1]){
  const lug=group(carrier)
  lug.rotation.z=side===1?0:pi
  box(foil,silver,0,side*.506,-.012,.19,.324,.083)
  pin(foil,0,side*.596,.032,.04)
  box(lug,bronze,0,.70,0,.142,.226,.072)
  const grip=disc(lug,red,0,.795,.035,.104,.09)
  grips.push(grip)
  ring(lug,gold,0,.795,.08,.088,.012)
  pin(lug,0,.795,.078,.044)
  for(let k=0;k<2;k++){
   const stop=group(rig)
   stop.rotation.z=lug.rotation.z+(k?-pi/2-.205:.205)
   box(stop,iron,0,.868,-.78,.10,.15,.325)
   pin(stop,0,.865,-.614,.035)
  }
  for(let k=0;k<=16;k++){
   const a=k*pi/32
   const mark=box(rig,k%4?bronze:gold,side*.91*sin(a),side*.91*cos(a),-.8,.017,k%4?.04:.086,.017)
   mark.rotation.z=-a
  }
  disc(foil,iron,.315*side,-.27,.129,.049,.075)
 }
 rod(foil,silver,[-.315,-.27,.155],[.315,-.27,.155],.026)
 let turn=s.bayonet===true||s.media?1:0, pull=s.media?1:0, held=false
 function update(dt){
  if(!held){
   turn+=((s.bayonet||s.media?1:0)-turn)*(1-Math.exp(-dt*20))
   pull+=((s.media?1:0)-pull)*(1-Math.exp(-dt*14))
  }
  carrier.rotation.z=-turn*pi/2
  // Clear the lip before the bail hinges down.
  foil.position.z=-.8+min(1,pull*2.1)*1.23+pull*.31
  foil.position.y=-max(0,pull-.43)*1.76
  foil.rotation.x=-.28*pull
 }
 function pick(x,y){
  if(s.media||s.pending||!C.clear(s))return null
  const [cx,cy]=project(carrier),radius=Math.max(1,cy-project(reference)[1])
  const gripDistance=min(...grips.map(g=>{
   const [u,v]=project(g)
   return Math.hypot(x-u,y-v)
  }))
  const centre=Math.hypot(x-cx,y-cy)
  if(centre>1.55*radius&&gripDistance>26)return null
  held=true
  if(centre>.63*radius&&gripDistance<max(28,.53*radius))
   return {cx,cy,theta:Math.atan2(y-cy,x-cx),turn,ring:true}
  return {y,radius}
 }
 function move(a,x,y){
  if(!held||s.media||!C.clear(s))return
  if(a.ring){
   if(Math.hypot(y-a.cy,x-a.cx)<9)return
   const d=Math.atan2(y-a.cy,x-a.cx)-a.theta
   turn=C.clamp(a.turn+Math.atan2(sin(d),cos(d))*2/pi)
   if(turn>.943&&!s.bayonet){s.bayonet=true;knock(510,.043)}
   if(turn<.85&&s.bayonet){s.bayonet=false;knock(315,.04)}
  }else{
   const v=C.clamp((y-a.y)/(1.34*a.radius))
   if(!s.bayonet){
    if(v>.09&&!a.stopped){knock(212,.05);a.stopped=true}
    pull=min(v,.016)
   }else{
    pull=v
    if(v===1&&C.take(s)){knock(364,.043);save()}
   }
  }
  update(0)
 }
 function release(){held=false;save()}
 update(0)
 return {update,pick,move,release}
}
