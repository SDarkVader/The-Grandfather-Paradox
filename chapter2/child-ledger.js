'use strict'

// Parent storage is read-only. A single envelope per witnessed passage keeps
// all station writes, bookmarks and reveal flags in one storage operation.
function childLedger({storage, parentKey, profile, slot, predictBuild, createPlanner,
                      resonator, archive, uid, validateParent=()=>{}, propose, gallery}){
 const fail=(message='Incompatible Chapter II record.')=>{throw Error(message)}
 const requireThat=(b,msg)=>{if(!b)fail(msg)}
 const isID=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x)
 const uint=n=>Number.isSafeInteger(n)&&n>=0&&n<Number.MAX_SAFE_INTEGER
 const json=JSON.stringify
 const clone=x=>JSON.parse(json(x))
 function parse(raw,max=500000){
  requireThat(typeof raw==='string'&&raw.length<=max)
  return JSON.parse(raw,(k,v)=>{
   requireThat(!['__proto__','prototype','constructor'].includes(k))
   if(typeof v==='number')requireThat(Number.isFinite(v))
   return v
  })
 }
 function fields(o,keys){
  requireThat(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&
   keys.every(k=>Object.hasOwn(o,k)))
 }
 function unique(list,id){
  requireThat(Array.isArray(list))
  const found=list.filter(x=>x?.id===id)
  requireThat(found.length===1,'The original timeline is unavailable.')
  return found[0]
 }
 requireThat(isID(profile)&&isID(slot))
 const original=storage.getItem(parentKey),parent=parse(original,4000000)
 requireThat(parent.version===1&&parent.active===profile,'Profile changed. Reload before continuing.')
 const state=unique(unique(parent.profiles,profile).slots,slot).state
 validateParent(state)
 // Never change v1 semantics when adding a new selection policy. Only
 // creation invokes propose. Restore validates the saved version by name.
 const v1=createPlanner(predictBuild)
 const inherited=v1(state)
 const policies=new Map([[1,inherited]])
 if(inherited&&inherited.routeId!=='SH')policies.set(2,{...inherited,routeId:'SH',routeVersion:2})
 requireThat(inherited&&uint(inherited.sourceCycle),'No eligible witnessed crossing.')
 const sourceSlot=profile+'.'+slot
 const key='grandfather.meridian.II.1.'+sourceSlot+'.'+inherited.sourceCycle
 const legacyKey='meridian.II.SH.'+sourceSlot
 requireThat(parentKey!==key&&parentKey!==legacyKey)
 function checkJourney(j){
  fields(j,['sourceSlot','routeId','routeVersion','sourceCycle','sourceBuild'])
  const model=policies.get(j.routeVersion)
  requireThat(model&&j.sourceSlot===sourceSlot&&j.routeId===model.routeId&&j.sourceCycle===model.sourceCycle,
   'Journey belongs to a different passage or route version.')
  fields(j.sourceBuild,['parts','shock','heat','drift'])
  requireThat(json(j.sourceBuild.parts)===json(model.sourceBuild.parts)&&
   ['shock','heat','drift'].every(k=>j.sourceBuild[k]===model.sourceBuild[k]),'Inherited build changed.')
 }
 const first='SH-01',second='SH-02'
 const event1='SH-01/1912/tracing'
 const blankOne=j=>resonator.checkpoint({getItem:()=>null},first,clone(j)).state
 function initial(j){
  return {location:null,mechanisms:j.routeId==='SH'?{[first]:blankOne(j),[second]:archive.initial()}:{},
   events:{},pendingReveal:null,evidence:null}
 }
 function events(m,lower){
  const out={}
  if(m[first]?.complete)out[first]=event1
  if(m[second]?.event)out[second]=m[second].event
  if(lower?.hatch.media)out['SH-03']=lower.hatch.media.event
  if(lower?.ear.relief)out['SH-04']=lower.ear.relief.event
  return out
 }
 // Before spindle support only a small subset of permutations can
 // physically exist. Cache membership, not paths. Once supported, the
 // exhaustive station test covers every nonterminal permutation in range.
 let unsupported=null
 function checkRack(b){
  archive.restore(json(b))
  if(b.event)requireThat(b.seats[6]===null)
  if(archive.mounted(b,'liner'))return
  if(!unsupported){
   const base=archive.initial()
   const known=new Set([json(base.seats)])
   for(const packed of known){
    const seats=JSON.parse(packed)
    for(const [i,id] of seats.entries())if(id){
     for(const j of archive.neighbours(i)){
      if(seats[j]||archive.sweep({...base,seats},i,j).hit)continue
      const next=seats.slice()
      next[j]=id;next[i]=null
      known.add(json(next))
     }
    }
   }
   unsupported=known
  }
  requireThat(unsupported.has(json(b.seats)))
 }
 function checkPoint(j,p){
  const keys=['location','mechanisms','events','pendingReveal','evidence']
  // Run 02 saves have no walking pose. Lazy extension on the first
  // deliberate walk; copying or reading an old mark never rewrites it.
  if(p&&Object.hasOwn(p,'hall')){
   requireThat(j.routeId==='SH'&&gallery?.valid(p.hall))
   keys.push('hall')
  }
  if(p?.lower){
   requireThat(j.routeId==='SH'&&p.hall)
   if(p.lower.pod&&p.lower.pod.phase!=='dock')requireThat(gallery.reachable(p.hall,'pod'))
   keys.push('lower')
   ;(typeof Lower==='undefined'?require('./lower.js'):Lower).validate(p.lower,p.mechanisms[second],p.mechanisms[first])
  }
  fields(p,keys)
  const m=p.mechanisms
  fields(m,j.routeId==='SH'?[first,second]:[])
  requireThat(json(p.evidence)===json(p.lower?.ear.relief&&m[first]?.complete?p.lower.ear.relief:null)&&(p.location===null||typeof p.location==='string'&&Object.hasOwn(m,p.location)))
  if(j.routeId==='SH'){
   const a=m[first],b=m[second]
   requireThat(a&&b&&typeof a==='object'&&typeof b==='object')
   fields(a,Object.keys(blankOne(j)))
   checkJourney(Object.fromEntries(Object.keys(j).map(k=>[k,a[k]])))
   requireThat(uint(a.revision)&&uint(b.revision))
   resonator.checkpoint({getItem:()=>json(a)},first,j)
   checkRack(b)
   if(a.revision===0)requireThat(!a.complete&&a.recording===null&&a.shoe===0)
   if(b.revision===0)requireThat(json(b)===json(archive.initial()))
  }
  const expected=events(m,p.lower),pending=Object.keys(m).filter(k=>m[k].pendingReveal)
  fields(p.events,Object.keys(expected))
  requireThat(Object.keys(expected).every(k=>p.events[k]===expected[k]))
  requireThat(pending.length<=1&&p.pendingReveal===(pending[0]??null)&&
   (!pending.length||p.location===pending[0]))
 }
 const validName=n=>typeof n==='string'&&n.length<=48&&n.trim().length>0&&!/[\x00-\x1f]/.test(n)
 function checkSlot(s){
  fields(s,['schema','id','name','revision','journey','checkpoint','marks'])
  requireThat(s.schema===1&&isID(s.id)&&validName(s.name)&&uint(s.revision))
  checkJourney(s.journey)
  checkPoint(s.journey,s.checkpoint)
  requireThat(Array.isArray(s.marks)&&s.marks.length<=6)
  for(const mark of s.marks){
   fields(mark,['name','checkpoint'])
   requireThat(validName(mark.name))
   checkPoint(s.journey,mark.checkpoint)
  }
 }
 function validate(book){
  fields(book,['schema','revision','slots'])
  requireThat(book.schema===1&&uint(book.revision)&&Array.isArray(book.slots)&&book.slots.length<=24)
  const ids=new Set()
  for(const s of book.slots){
   checkSlot(s)
   requireThat(!ids.has(s.id))
   ids.add(s.id)
  }
  return book
 }
 let prior=storage.getItem(key)
 let book=validate(prior===null?{schema:1,revision:0,slots:[]}:parse(prior))
 const get=id=>unique(book.slots,id)
 function fresh(){
  requireThat(storage.getItem(parentKey)===original&&storage.getItem(key)===prior,
   'Timeline changed. Reload to use its latest save.')
 }
 function commit(edit){
  fresh()
  const draft=clone(book)
  const result=edit(draft.slots)
  draft.revision++
  // Unmodified slots were validated on open. Do not re-run every
  // resonator's mode comparison on each pixel of a neighbouring drag.
  const raw=json(draft),checked=parse(raw)
  requireThat(uint(checked.revision))
  const seen=new Set()
  for(const child of checked.slots){
   requireThat(!seen.has(child.id))
   seen.add(child.id)
   const old=book.slots.find(s=>s.id===child.id)
   if(!old||old.revision!==child.revision)checkSlot(child)
  }
  fresh()
  try{
   storage.setItem(key,raw)
   requireThat(storage.getItem(key)===raw)
  }catch{fail('Save not confirmed. Check available storage and reopen the journey.')}
  prior=raw;book=checked
  return result
 }
 function insert(name,j,point,marks=[]){
  const id=uid()
  commit(list=>{
   requireThat(list.length<24,'This crossing has 24 journeys. Back up and remove one before adding another.')
   list.unshift({schema:1,id,name,revision:0,journey:j,checkpoint:point,marks})
  })
  return id
 }
 function create(name){
  const j={...(propose?propose(clone(state)):inherited),sourceSlot}
  checkJourney(j)
  return insert(name,j,initial(j))
 }
 function migrate(name){
  const j={...inherited,sourceSlot}
  requireThat(j.routeId==='SH')
  const point=initial(j)
  point.location=first
  point.mechanisms[first]=parse(storage.getItem(legacyKey),16000)
  point.events=events(point.mechanisms)
  point.pendingReveal=point.mechanisms[first].pendingReveal?first:null
  checkPoint(j,point)
  return insert(name,j,point)
 }
 function change(id,edit){
  commit(list=>{
   const s=unique(list,id)
   edit(s);s.revision++
  })
 }
 function bookmark(id,name){
  change(id,s=>{
   requireThat(s.marks.length<6,'Six marks already kept. Remove one first.')
   s.marks.push({name,checkpoint:clone(s.checkpoint)})
  })
 }
 function forget(id,index){
  change(id,s=>{
   requireThat(uint(index)&&index<s.marks.length)
   s.marks.splice(index,1)
  })
 }
 function rewind(id,index,name){
  const s=get(id)
  requireThat(index===-1||uint(index)&&index<s.marks.length)
  return insert(name,s.journey,index===-1?initial(s.journey):s.marks[index].checkpoint,s.marks.slice(0,index+1))
 }
 function duplicate(id,name){
  const s=get(id)
  return insert(name,s.journey,s.checkpoint,s.marks)
 }
 function remove(id){
  commit(list=>{
   const child=unique(list,id)
   list.splice(list.indexOf(child),1)
  })
 }
 function backup(id){
  fresh()
  return json({format:'Meridian.II.Journey',version:1,child:get(id)})
 }
 function restore(raw,name){
  const b=parse(raw,64000)
  fields(b,['format','version','child'])
  requireThat(b.format==='Meridian.II.Journey'&&b.version===1)
  checkSlot(b.child)
  const s=b.child
  return insert(name??s.name,s.journey,s.checkpoint,s.marks)
 }
 // One revocable station adapter. Even a cached iframe can never write a
 // peer payload, resurrect a deleted child, or replay an acknowledged event.
 let currentLease=null
 function enter(id,station){
  fresh()
  const before=get(id).checkpoint
  requireThat(!before.lower?.pod||before.lower.pod.phase==='dock')
  requireThat(typeof station==='string'&&Object.hasOwn(before.mechanisms,station))
  requireThat(!before.pendingReveal||before.pendingReveal===station,'Return to the interrupted presentation first.')
  if(before.location!==station)change(id,s=>{s.checkpoint.location=station})
  const token=Symbol(station)
  currentLease=token
  let lease=book.revision
  const read=()=>{
   fresh()
   requireThat(currentLease===token&&lease===book.revision,'Station session expired.')
   return get(id).checkpoint.mechanisms[station]
  }
  const adapter={
   getItem(k){requireThat(k===station);return json(read())},
   setItem(k,raw){
    requireThat(k===station)
    const old=read(),value=parse(raw,16000)
    requireThat(value?.revision===old.revision+1)
    if(old.complete||old.event){
     requireThat(old.pendingReveal&&json(value)===json({...old,revision:value.revision,pendingReveal:false}))
    }else if(value.complete||value.event)requireThat(value.pendingReveal===true)
    change(id,s=>{
     const p=s.checkpoint
     p.mechanisms[station]=value
     p.events=events(p.mechanisms,p.lower)
     if(p.lower?.ear.relief&&p.mechanisms[first].complete)p.evidence=clone(p.lower.ear.relief)
     p.pendingReveal=value.pendingReveal?station:null
    })
    lease=book.revision
   }
  }
  return {storage:adapter,key:station,journey:clone(get(id).journey),close(){lease=null}}
 }
 function walk(id,pose,lower){
  requireThat(gallery?.valid(pose))
  change(id,s=>{
   requireThat(s.journey.routeId==='SH'&&!s.checkpoint.pendingReveal)
   const p=s.checkpoint
   if(p.lower?.pod&&p.lower.pod.phase!=='dock')requireThat(lower&&json(p.hall)===json(pose))
   if(lower){
    requireThat(lower.revision===(p.lower?.revision||0)+1)
    if(p.lower?.pod||lower.pod){
     const model=typeof Lower==='undefined'?require('./lower.js'):Lower
     model.transition(p.lower?.pod,lower.pod)
     if(json(p.lower?.pod)!==json(lower.pod)){
      requireThat(p.evidence&&p.lower&&!lower.floor&&!p.lower.floor&&gallery.reachable(pose,'pod'))
      requireThat(json(lower.ear)===json(p.lower.ear)&&json(lower.hatch)===json(p.lower.hatch))
     }
    }
    p.lower=clone(lower)
    p.events=events(p.mechanisms,lower)
    if(p.mechanisms[first].complete)p.evidence=clone(lower.ear.relief)
   }
   p.hall=gallery.restore(pose)
  })
 }
 return {key,walk,create,enter,bookmark,forget,rewind,duplicate,remove,backup,restore,migrate,
  legacy:()=>inherited.routeId==='SH'&&storage.getItem(legacyKey)!==null,
  list:()=>clone(book.slots),read:id=>clone(get(id))}
}
if(typeof module!=='undefined')module.exports={childLedger}
