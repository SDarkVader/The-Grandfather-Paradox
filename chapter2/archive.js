'use strict'
// SH–02. Metres in the elevation plane (+y down). A common travelling dog
// engages one saddle at a time. Only seats own media; the dog borrows one.
const Archive = (()=>{
 const pitch=1.24, stroke=.073, stamp='SH-02/1912/voice', voice='03:17', lever='09:42'
 const nodes=[[-1.86,-.62],[-.62,-.62],[.62,-.62],[-1.86,.62],[-.62,.62],[.62,.62],[1.86,.62],[1.86,-.62]]
 const edges=[[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[5,6],[6,7]]
 const stock=[voice,lever,'14:05','21:33',null,'06:11',null,null]
 const parts=['liner','keeper'], clamp=(v,b=1)=>Math.max(0,Math.min(v,b))
 const neighbours=i=>edges.flatMap(([a,b])=>i===a?[b]:i===b?[a]:[])
 const axis=(a,b)=>nodes[b].map((v,i)=>Math.round((v-nodes[a][i])/pitch))
 const mounted=(s,p)=>s.parts[p].owner==='mounted'
 const blank=()=>({owner:'world',cover:0,pull:0,fit:0})
 function initial(){
  return {schema:1,revision:0,seats:[...stock],dog:null,parts:{liner:blank(),keeper:blank()},
   event:null,pendingReveal:false}
 }
 const complete=s=>s.seats[7]===voice && mounted(s,'liner') && mounted(s,'keeper')
 function recording(s){
  if(!complete(s)||s.event!==stamp)return null
  return {station:'SH-02',eventId:stamp,mediaId:voice,profile:'SH.wax.1912.v1',
   envelope:[0,.04,.03,.16,.61,.72,.32,.21,.04,.02,.06,.08,.39,.84,.63,.25,
    .16,.24,.49,.35,.18,.07,.06,.05,.16,.37,.23,.11,.06,.03,.02,0]}
 }
 // Drawing and sweep share these orthogonal solids. Nose pads have compliant
 // backs. The dog-leg winding bail projects into a different track's sweep.
 const pads=[[-1,0],[1,0],[0,-1],[0,1]]
 const bail=[[.46,.26,.16,.05],[.62,.415,.05,.255],[.94,.62,.37,.05]]
 const hull=[[0,0,.34,.34],...pads.map(([x,y])=>[x*.4,y*.4,x?.06:.32,x?.32:.06])]
 const solids=id=>id===lever?hull.concat(bail):hull
 // In the cutaway, travel over the scarf imposes radial drop or axial
 // runout. At the guide clearance the hard shoulder takes the load.
 // A seated insert takes up the play; partial fits cannot bear load.
 const guides={
  liner:{from:5,to:6,clearance:.108,slope:.4,pad:2},
  keeper:{from:6,to:7,clearance:.141,slope:.3,pad:3}
 }
 function deflection(s,p){
  const g=guides[p],d=s.dog
  if(!d||g.from!==d.from||g.to!==d.to)return 0
  return Math.min(g.clearance*(mounted(s,p)?.05:1),d.travel*g.slope)
 }
 function sweep(s,from,to){
  const [dx,dy]=axis(from,to),[x,y]=nodes[from],id=s.seats[from]
  let result={limit:pitch,hit:null}
  const stop=(d,hit)=>{if(d<result.limit)result={limit:d,hit}}
  // An unsupported split track drops until the safety shoulder catches;
  // without the thrust fork a drifting collar strikes the upper guide.
  for(const kind of parts){
   const g=guides[kind]
   if(from!==g.from||to!==g.to||mounted(s,kind))continue
   const q=g.clearance/g.slope,tip=q+.46
   stop(q,{kind,at:[x+dx*tip,y+dy*tip],pad:g.pad})
  }
  s.seats.forEach((other,j)=>{
   if(!other||j===from)return
   const [u,v]=nodes[j]
   solids(id).forEach(([cx,cy,w,h],m)=>{
    solids(other).forEach(([rx,ry,r,t],n)=>{
     const X=x+cx,Y=y+cy,U=u+rx,V=v+ry
     const l=Math.max(X-w,U-r),right=Math.min(X+w,U+r)
     const top=Math.max(Y-h,V-t),bottom=Math.min(Y+h,V+t)
     if(dx?bottom<=top:l>=right)return
     const d=dx?dx*(U-X)-w-r:dy*(V-Y)-h-t
     if(d<0)return
     stop(d,{kind:m>4||n>4?'bail':'carrier',other,at:[
      dx?X+dx*(w+d):(l+right)/2,dy?Y+dy*(h+d):(top+bottom)/2
     ],pad:m})
    })
   })
  })
  return result
 }
 function position(s,i){
  const d=s.dog
  if(d?.from!==i)return nodes[i]
  return nodes[i].map((v,k)=>v+axis(i,d.to)[k]*d.travel)
 }
 function contact(s){
  const d=s.dog
  if(!d)return null
  const {limit,hit}=sweep(s,d.from,d.to)
  return d.travel>=limit?hit:null
 }
 // Signed change in requested stroke. Excess past solid contact goes only
 // into the spring. No work is queued behind a stop, even after a long drag.
 function drive(s,from,to,delta){
  if(s.event||!Number.isFinite(delta)||!s.seats[from]||!neighbours(from).includes(to))return false
  const d=s.dog
  if(d&&(d.from!==from||d.to!==to))return false
  const {limit,hit}=sweep(s,from,to)
  const q=clamp((d?d.travel+d.spring:0)+delta,limit+(hit?stroke:0))
  if(q<1e-7){s.dog=null;return !!d}
  if(!hit&&q>=pitch-1e-7){
   s.seats[to]=s.seats[from];s.seats[from]=null;s.dog=null
   if(complete(s)){s.event=stamp;s.pendingReveal=true}
  }else s.dog={from,to,id:s.seats[from],travel:Math.min(limit,q),spring:Math.max(0,q-limit)}
  return true
 }
 function step(s,held){
  if(!held&&s.dog?.spring>0){
   s.dog.spring=Math.max(0,s.dog.spring-.009)
   return true
  }
  return false
 }
 function acknowledge(s){
  if(!s.pendingReveal)return false
  s.pendingReveal=false;return true
 }
 // Cover, extraction and press are separate physical strokes. Coordinates
 // belong to the owner; there is no inventory count or second journal copy.
 const seats={liner:[-1.24,-.29,0,1.31],keeper:[1.24,.29,0,-1.31]}
 function grips(s,face){
  if(s.event)return []
  if(face==='rack')return s.seats.flatMap((id,i)=>{
   if(!id||s.dog&&s.dog.from!==i)return []
   const [x,y]=position(s,i)
   return [{id,kind:'sled',i,x,y,r:.35}]
  })
  if(face==='bed')return parts.flatMap(p=>{
   const a=s.parts[p],[x,y,u,v]=seats[p]
   if(a.owner!=='carried')return []
   return [{id:p,kind:'fit',p,x:x+u*(1-a.fit),y:y+v*(1-a.fit),u:-u,v:-v,r:.32}]
  })
  if(!parts.includes(face))return []
  const a=s.parts[face],list=[]
  if(a.owner!=='world')return list
  const rotary=(kind,cx,cy,r,start,arc)=>{
   const t=start+arc*a[kind]
   list.push({id:kind,kind,p:face,x:cx+r*Math.cos(t),y:cy+r*Math.sin(t),cx,cy,arc,r:.25})
  }
  if(face==='liner'){
   if(!a.pull)rotary('cover',0,0,.99,Math.PI,Math.PI)
   if(a.cover===1)list.push({id:'pull',kind:'pull',p:face,x:0,y:.45+.79*a.pull,u:0,v:.79,r:.35})
  }else{
   if(!a.pull)list.push({id:'cover',kind:'cover',p:face,x:-.87,y:-.58+1.38*a.cover,u:0,v:1.38,r:.28})
   if(a.cover===1)rotary('pull',.12,.48,.92,-Math.PI/2,Math.PI/2)
  }
  return list
 }
 function movePart(s,face,id,q){
  const g=grips(s,face).find(g=>g.id===id)
  if(!g?.p||!Number.isFinite(q))return false
  const a=s.parts[g.p]
  a[g.kind]=clamp(q)
  if(a[g.kind]===1){
   if(g.kind==='pull')a.owner='carried'
   if(g.kind==='fit'){
    if(contact(s)?.kind===g.p)s.dog.spring=0
    a.owner='mounted'
   }
  }
  return true
 }
 function journal(s){
  return parts.filter(p=>s.parts[p].owner!=='world').map(p=>({part:p,owner:s.parts[p].owner}))
 }
 const snapshot=s=>JSON.stringify(s)
 function restore(raw){
  const s=JSON.parse(raw),ok=b=>{if(!b)throw Error('Incompatible archive')}
  const same=(a,b)=>ok(a&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>Object.hasOwn(a,k)))
  const valid=n=>Number.isFinite(n)&&n>=0&&n<=1
  same(s,initial())
  ok(s.schema===1&&Number.isSafeInteger(s.revision)&&s.revision>=0)
  ok(Array.isArray(s.seats)&&s.seats.length===8&&s.seats.every(x=>stock.includes(x))&&
   s.seats.slice().sort().join()===stock.slice().sort().join())
  same(s.parts,initial().parts)
  for(const p of parts){
   const a=s.parts[p];same(a,blank())
   ok([a.cover,a.pull,a.fit].every(valid)&&(!a.pull||a.cover===1)&&(!a.fit||a.pull===1))
   ok(a.owner===(a.fit===1?'mounted':a.pull===1?'carried':'world'))
  }
  ok((!s.seats[6]&&!s.seats[7]||mounted(s,'liner'))&&(!s.seats[7]||mounted(s,'keeper')))
  ok(s.event===(complete(s)?stamp:null)&&typeof s.pendingReveal==='boolean'&&(!s.pendingReveal||s.event))
  if(s.dog!==null){
   const {from,to,id,travel,spring}=s.dog
   same(s.dog,{from,to,id,travel,spring})
   ok(!s.event&&Number.isInteger(from)&&neighbours(from).includes(to)&&id&&id===s.seats[from])
   const {limit,hit}=sweep(s,from,to)
   ok(travel>0&&travel<pitch&&travel<=limit&&Number.isFinite(travel)&&valid(spring)&&spring<=stroke+1e-9&&
    (!spring||(hit&&travel===limit)))
  }
  return s
 }
 function checkpoint(storage,key){
  let prior=storage.getItem(key),state=prior===null?initial():restore(prior)
  return {read:()=>restore(snapshot(state)),write(s){
   if(s.revision!==state.revision||storage.getItem(key)!==prior)throw Error('Stale archive')
   const raw=snapshot({...s,revision:s.revision+1}),next=restore(raw)
   storage.setItem(key,raw)
   if(storage.getItem(key)!==raw)throw Error('Archive unavailable')
   prior=raw;state=next;s.revision=next.revision
  }}
 }
 return {pitch,stroke,voice,lever,nodes,edges,parts,initial,axis,neighbours,bail,pads,solids,
  mounted,seats,clamp,position,guides,deflection,sweep,contact,drive,step,movePart,grips,journal,complete,recording,
  acknowledge,snapshot,restore,checkpoint}
})()
if(typeof module!=='undefined')module.exports=Archive
