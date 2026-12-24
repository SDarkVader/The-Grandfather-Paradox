// The origin stays the same across Pages deployments. The save version changes
// only when a migration is required, independently of the published build.
const ledgerKey='grandfather.meridian.library.1'
const copy=o=>JSON.parse(JSON.stringify(o))
const uid=()=>[...crypto.getRandomValues(new Uint32Array(3))].map(n=>n.toString(36)).join('')
const makeProfile=name=>({id:uid(),name,active:null,slots:[]})
const cleanName=(value,alt)=>typeof value==='string'&&value.trim()?value.trim().slice(0,36):alt
const outcomes={collision:'Signal overrun',fire:'Relay fire',collapse:'Pier collapse',cascade:'Cascading failure',saved:'Train clear'}
const eras={now:'1890',future:'2140',home:'Now',past:'1847'}
function workshop(s){
 return [['Waterworks',s.keelEarned],['Transit instrument',s.seatEarned],['Ball race',s.weight],['Foundry',s.cast]]
}
function progress(s){
 if(!s)return 'The workshop'
 if(s.premonition)return 'Premonition · 03:16:57'
 if(s.era==='past')return 'Foundation well'
 if(s.era==='home'&&s.witnessed&&s.outcome==='saved')return 'Chapter I complete'
 if(s.era==='home')return s.witnessed?outcomes[s.outcome]:'Meridian Viaduct'
 if(s.era==='future')return s.evidence?'Return field':'Survey station'
 if(s.coreFit)return 'Pilot cradle'
 if(s.fabricated)return 'Engine head'
 if(s.canopyFit&&s.seatFit&&s.keelFit&&s.ringTrue&&s.shellFit&&s.visor<.05)return s.cycle?'Refit the core':'Bearing bed'
 if(s.shellFit||s.keelFit||s.weightHung)return 'Building the carriage'
 return 'Meridian Works'
}
const describe=s=>eras[s?.era||'now']+'  ·  '+progress(s)
const savedTrain=s=>!!s?.records?.some(r=>r.witnessed&&r.outcome==='saved')
function makeSlot(name,mode,state=null){
 return {id:uid(),name,mode,state,time:Date.now(),marks:[]}
}
function check(test){if(!test)throw Error('This is not a compatible Meridian Works backup.')}
function safeJSON(text){
 if(text.length>4000000)throw Error('This file is too large to be a save.')
 return JSON.parse(text,(k,v)=>{
  check(!['__proto__','constructor','prototype'].includes(k))
  if(typeof v==='number')check(Number.isFinite(v)&&Math.abs(v)<1e16)
  return v
 })
}
function checkState(s){
 check(s&&Object.hasOwn(eras,s.era)&&Number.isInteger(s.cycle)&&s.cycle>=0&&s.cycle<10000)
 const list=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
 const points=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(a=>list(a,2))
 const map=v=>v&&typeof v==='object'&&!Array.isArray(v)
 for(const [k,v] of Object.entries(BENCH)){
  if(v===null||k==='seen')continue
  if(Array.isArray(v))check(Array.isArray(s[k]))
  else if(map(v))check(map(s[k]))
  else check(typeof s[k]===typeof v)
 }
 check(!s.seen||Array.isArray(s.seen))
 for(const k of ['pans','panSlot','height','mirrorSeat','mirrorTilt'])check(list(s[k],BENCH[k].length))
 check(s.pans.concat(s.panSlot).every(n=>[0,1,2].includes(n)))
 check(s.stuck.length===4&&points(s.pleats,7))
 if(s.negative)check(points(s.negative.arms,2)&&list(s.negative.sample,2))
 if(s.era!=='now'||s.coreFit)check(s.incident&&s.outcome===s.incident.outcome)
 if(s.fabricated)check([s.massRadius,s.springSeat,s.coolingPath].every(n=>[0,1,2].includes(n)))
 for(const r of [...s.records,...s.incident?[s.incident]:[]]){
  check(r&&Object.hasOwn(outcomes,r.outcome)&&list(r.parts,3)&&r.parts.every(n=>[0,1,2].includes(n)))
  check([r.shock,r.heat,r.drift].every(Number.isFinite))
 }
 return s
}
let library,storageWarning='',rev=null
const current=()=>library.profiles.find(p=>p.id===library.active)
const playing=()=>current().slots.find(s=>s.id===current().active)
function persist(){
 try{
  if(localStorage.getItem(ledgerKey)!==rev)throw Error('conflict')
  const raw=JSON.stringify(library)
  if(raw.length>3900000)throw Error('capacity')
  localStorage.setItem(ledgerKey,raw)
  if(localStorage.getItem(ledgerKey)!==raw)throw Error('readback')
  rev=raw;storageWarning=''
 }catch(e){
  storageWarning=e.message==='conflict'?'A newer save exists in another tab. Reload to use it.':'Save failed. Allow site storage or free some space, then retry.'
 }
 showWarning()
 return !storageWarning
}
function openLibrary(){
 const first=makeProfile('Player 1')
 library={version:1,profiles:[first],active:first.id,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,sound:true}
 try{
  const raw=localStorage.getItem(ledgerKey)
  if(raw){
   const data=safeJSON(raw)
   check(data.version===1&&data.profiles?.some(p=>p.id===data.active))
   for(const p of data.profiles){
    check(Array.isArray(p.slots))
    for(const slot of p.slots){
     if(slot.state)checkState(slot.state)
     slot.marks??=[]
     slot.marks.forEach(checkState)
    }
   }
   library=data;rev=raw
   return
  }
  // Preserve the old standalone keys in case the player reopens V.
  for(const mode of ['story','core']){
   const old=localStorage.getItem('meridian.v.01'+(mode==='core'?'.bench':''))
   if(!old)continue
   try{
    const slot=makeSlot('Original '+(mode==='story'?'story':'workbench'),mode,checkState(safeJSON(old)))
    first.slots.push(slot);first.active??=slot.id
   }catch{ /* Leave an unsupported standalone save untouched. */ }
  }
 }catch{storageWarning='Could not open the save library. Existing saves are untouched.';return}
 persist()
}
function saveFrame(state){
 const slot=playing()
 if(!slot)return
 const s=copy(state)
 // Save the last reversible arrangement before the bearing press seats it.
 // A branch starts here with only the evidence known at this point.
 if(s.era==='now'&&s.fabricated&&!slot.state?.fabricated){
  const mark=copy(s)
  mark.fabricated=false
  if(mark.trace.at(-1)?.kind==='fabrication')mark.trace.pop()
  slot.marks.push(mark)
  if(slot.marks.length>6)slot.marks.shift()
 }
 slot.state=s;slot.time=Date.now()
 persist()
}
