// Called from a connected playthrough. Check the actual 3D face, both
// objects and the camera, including when a save bypasses the animation.
'use strict'
const assert=require('node:assert/strict')
module.exports=async function portrait(E,recognition=false){
 const shot=await E(()=>{
  scene.updateMatrixWorld(true)
  const head=scene.getObjectByName('Eye line')
  const [smile,breath]=head.getObjectByName('Expression').morphTargetInfluences
  const eyes=[-.038,.038].map(x=>screenPoint(head.localToWorld(V(x,.002,.106))))
  const mouth=screenPoint(head.localToWorld(V(0,-.072,.10)))
  const anchor=name=>{
   const o=scene.getObjectByName(name)
   return o&&screenPoint(o.getWorldPosition(V()))
  }
  return {eyes,mouth,smile,breath,orig:anchor('Folded ticket'),other:anchor('Weathered fold'),
   playing:!!window.ronLock.skip,pose:[...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov],W,H}
 })
 const {eyes,mouth,smile,breath,orig,other,playing,pose,W,H}=shot
 const [[left,y],[right,v]]=eyes
 const spacing=Math.hypot(right-left,v-y)/H
 assert(spacing>.09&&spacing<.22,'expression too small or cropped: '+spacing)
 for(const [x,y,z] of [...eyes,mouth,orig]){
  assert(x>W*.05&&x<W*.95&&y>H*.14&&y<H*.94&&z<1&&z>-1,'portrait outside safe frame')
 }
 if(recognition){
  assert(playing&&smile>.95&&breath===0&&!other,'reaction arrived too early')
 }else{
  assert(!playing&&smile===0&&breath>.5,'reaction missing')
  assert(other&&other[2]<1&&other[2]>-1&&other[0]>.05*W&&other[0]<left&&other[1]<H*.9&&other[1]>H*.1&&right<orig[0],'reveal framing')
 }
 return pose
}
