'use strict'
// Quasi-static floating ring. Travel and displacement in mm, loads in kN.
// The diaphragm springs and captive stops carry residual pressure.
const Coffin=(()=>{
 const seats=[[-1,-1],[1,-1],[-1,1],[1,1]]
 const clamp=(v,h=1)=>Math.max(0,Math.min(h,v))
 const fresh=()=>({version:1,travel:[0,0,0,0],water:0,gate:0,catch:false,exposed:false,pending:false,media:null})
 function solve(s){
   // Virtual work of unilateral shoes against translation and two tilt modes.
   // Diagonal stiffness of the return springs is 4. Each contact adds
   // [1,x,y] outer [1,x,y]. Maximum tangent eigenvalue is 8.
   let z=0,a=0,b=0,load
   for(let n=0;n<26;n++){
     load=seats.map(([x,y],i)=>Math.max(0,s.travel[i]-z-a*x-b*y))
     let F=-3.2-4*z,A=-2.2-4*a,B=1.6-4*b
     for(let i=0;i<4;i++){F+=load[i];A+=load[i]*seats[i][0];B+=load[i]*seats[i][1]}
     z+=F/8;a+=A/8;b+=B/8
   }
   const seal=seats.map(([x,y],i)=>z+a*x+b*y+.18*load[i])
   const gaps=seal.map(v=>clamp((.48-v)*2))
   const leak=gaps.reduce((u,v)=>u+v,0)/4
   const stable=leak===0&&Math.max(...seal)<1.17&&Math.min(...load)>.35
   return {z,a,b,load,seal,gaps,leak,stable}
 }
 function tick(s,dt){
   if(s.media)return
   const m=solve(s)
   s.water=clamp(s.water+dt*(m.leak*.31-(m.stable?.56:.04)))
   if(!m.stable&&s.gate>.035)s.catch=true
   if(s.catch)s.gate=Math.max(.035,s.gate-dt*.76)
 }
 function move(s,id,value){
   if(s.media||s.pending||!Number.isFinite(value))return
   if(id<4){s.travel[id]=clamp(value,3);return}
   const next=clamp(value)
   if(next<=s.gate){s.gate=next;if(next<.02)s.catch=false;return}
   if(!solve(s).stable||s.catch||s.water>.065){
     if(s.gate<.035)s.gate=Math.min(next,.035)
     return
   }
   s.gate=next
   if(clear(s)&&!s.exposed){s.pending=true;s.exposed=true}
 }
 // Door radius 129, clear opening 133, extra extraction allowance 10.
 function clear(s){return s.gate*320>=272&&solve(s).stable&&!s.catch&&s.water<=.065}
 const envelope=[0,.01,.02,.04,.16,.78,.36,.22,.10,.06,.34,.88,.21,.09,.03,.02,
   .04,.07,.33,.59,.52,.28,.08,.04,.15,.26,.54,.39,.12,.05,.02,0]
 function recording(s){
   if(!s.media||!s.exposed||!clear(s)||s.pending||s.media.id!=='SH-03:foil:1912'||s.media.event!=='SH-03:recovered')return null
   return {station:'SH-03',eventId:s.media.event,mediaId:s.media.id,profile:'SH.foil.1912.v1',envelope:envelope.slice()}
 }
 function take(s){
   if(!s.media&&!s.pending&&clear(s)){
     s.media={id:'SH-03:foil:1912',event:'SH-03:recovered'}
     return true
   }
   return false
 }
 function restore(raw){
   const s=JSON.parse(raw),valid=(n,h=1)=>Number.isFinite(n)&&n>=0&&n<=h
   if(s?.version!==1||!Array.isArray(s.travel)||s.travel.length!==4||!s.travel.every(v=>valid(v,3))||
      !valid(s.water)||!valid(s.gate)||['catch','pending','exposed'].some(k=>typeof s[k]!=='boolean')||
      (s.pending&&(!s.exposed||!clear(s))))throw Error('Invalid pressure record')
   if(s.media!==null){
     const copy={...s,media:null}
     if(!s.exposed||!take(copy)||JSON.stringify(copy.media)!==JSON.stringify(s.media))throw Error('Invalid foil')
   }
   return s
 }
 return {fresh,solve,tick,move,clear,take,restore,seats,clamp,recording,envelope:Object.freeze(envelope)}
})()
if(typeof module!=='undefined')module.exports=Coffin
