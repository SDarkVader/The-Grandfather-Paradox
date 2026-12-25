'use strict'
// No synthetic crossing, no imported slots. This direct entry is a
// separate mechanical study. All three snapshots share one CAS envelope.
function standaloneHall(){
 const key='meridian.II.upper.study.1',journey={sourceSlot:'gallery',sourceCycle:0,routeId:'SH',routeVersion:1}
 let db,volatile=false
 try{
  db=localStorage
  const probe=key+'.write'
  db.setItem(probe,'1');db.removeItem(probe)
 }catch{
  volatile=true
  const data=new Map()
  db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 }
 function readBook(raw){
  const book=JSON.parse(raw)
  if(book.version!==1||!Gallery.valid(book.hall))throw Error()
  const getItem=k=>JSON.stringify(book.mechanisms[k])
  const a=checkpoint({getItem},'SH-01',journey).state
  const b=Archive.restore(getItem('SH-02'))
  if(a.pendingReveal&&b.pendingReveal)throw Error()
  if(book.lower?.pod&&book.lower.pod.phase!=='dock'&&!Gallery.reachable(book.hall,'pod'))throw Error()
  return {...(book.lower?{lower:Lower.validate(book.lower,b,a)}:{}),version:1,hall:book.hall,mechanisms:{'SH-01':a,'SH-02':b}}
 }
 let prior=db.getItem(key),state=prior===null?{version:1,hall:Gallery.start(),mechanisms:{
  'SH-01':checkpoint({getItem:()=>null},'SH-01',journey).state,'SH-02':Archive.initial()
 }}:readBook(prior)
 function commit(value){
  if(value.lower?.pod)Lower.transition(state.lower?.pod,value.lower.pod)
  const raw=JSON.stringify(value),next=readBook(raw)
  if(db.getItem(key)!==prior)throw Error('Changed in another window')
  db.setItem(key,raw)
  if(db.getItem(key)!==raw)throw Error('Readback failed')
  prior=raw;state=next
 }
 const read=()=>({...state,pendingReveal:Object.keys(state.mechanisms).find(k=>state.mechanisms[k].pendingReveal)})
 walkHall({read,volatile,walk:(hall,lower=state.lower)=>commit({...state,hall,lower}),enter:k=>{
  let closed=false
  const getItem=id=>{
   if(closed||id!==k||db.getItem(key)!==prior)throw Error()
   return JSON.stringify(state.mechanisms[id])
  }
  return {key:k,journey,storage:{getItem,setItem(id,raw){
   const payload=JSON.parse(raw)
   if(payload.revision!==JSON.parse(getItem(id)).revision+1)throw Error()
   commit({...state,mechanisms:{...state.mechanisms,[id]:payload}})
  }},close(){closed=true}}
 }})
}
try{standaloneHall()}catch(err){
 document.body.textContent='Gallery unavailable. Your stored journey has not been replaced.'
 console.error(err)
}
