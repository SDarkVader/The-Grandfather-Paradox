// Staged inside the private title only. Chapter I's current(), persist()
// and launch() are not child-save operations and must never be called to
// switch slots. Do not insert serialized player data into an iframe script.
const chapterDesk=(()=>{
 const titles={'SH-01':'Suspended resonator','SH-02':'Recording archive'}
 const routes={SH:'The Sounding House',WH:'White Horizon',FL:'The Fold'}
 const intended=createPlanner(predictBuild)
 function plan(state){
  const j=intended(state)
  return j&&j.routeId!=='SH'?{...j,routeId:'SH',routeVersion:2}:j
 }
 let active=null
 function offer(slot){
  const target=plan(slot.state)?.routeId
  if(!target)return
  button('Chapter II · The Fracture',()=>enterFracture(slot),'primary')
  button('Chapter II · '+routes[target]+(target==='SH'?'':' · records only'),()=>target==='SH'?cross(slot):open(slot),'primary')
 }
 function open(slot){
  const profile=current(),route=plan(slot.state).routeId
  let ledger
  function guard(fn){
   return (...args)=>{
    try{return fn(...args)}
    catch(e){
     const reason=e.name==='Error'?e.message:'Could not open the journey. Check storage and file format.'
     notify(reason)
    }
   }
  }
  const run=(title,f,cls='')=>button(title,guard(f),cls)
  const action=(title,desc,fn,iconName='book')=>row(iconName,title,desc,guard(fn))
  const back=()=>details(slot)
  const fresh=()=>{
   if(current()!==profile||!profile.slots.includes(slot)||storageWarning||localStorage.getItem(ledgerKey)!==rev)
    throw Error('Reload the original profile before opening Chapter II.')
  }
  function named(title,defaultName,fn,goBack){
   ask(title,'Journey name',defaultName,'Keep',guard(name=>show(fn(name))),goBack)
  }
  function shelf(){
   menuScreen('The things we changed',profile.name+'  /  '+slot.name)
   note('The train crossed. By the time I heard her again, she had stopped calling me Daddy.')
   if(route!=='SH')note('Records only. This destination is not playable in this study.')
   const list=ledger.list()
   for(const s of list){
    const p=s.checkpoint
    const stage=p.lower?.pod?.phase
    const place=s.journey.routeId!=='SH'?routes[s.journey.routeId]+' · archived':stage&&stage!=='dock'?(stage==='flight'?'In transit':stage==='end'?'1890 · Chapter II complete':'The Empty House'):titles[p.location]||routes[route]
    action(s.name,place+' · '+(p.pendingReveal?'Interrupted':s.marks.length+' marks'),()=>show(s.id))
   }
   run(route==='SH'?'Begin Chapter II':'Preserve crossing record',()=>named('A separate journey','Passage '+(slot.state.cycle+1)+' · '+(list.length+1),ledger.create,shelf),'primary')
   if(ledger.legacy())run('Copy earlier resonator study',()=>named('Keep the original study','Earlier study',ledger.migrate,shelf))
   const source=run('Import journey',()=>{
    const input=node('input')
    input.type='file';input.accept='.json,application/json'
    input.onchange=async()=>{
     const file=input.files?.[0]
     if(!file)return
     try{
      if(file.size>256000)throw Error()
      const raw=await file.text()
      fresh()
      if(!panel.open||panel.dataset.view!=='chapter-shelf'||active||!source.isConnected)return
      show(ledger.restore(raw))
     }catch{notify('Import failed. Check the file, crossing and available storage.')}
    }
    input.click()
   })
   note('Each journey has its own save. Imports add a copy to this crossing. Export before deleting the Chapter I timeline.')
   run('Back to Chapter I',back)
   panel.dataset.view='chapter-shelf'
  }
  function show(id){
   const s=ledger.read(id),p=s.checkpoint,again=()=>show(id)
   const stage=p.lower?.pod?.phase
   const place=stage&&stage!=='dock'?(stage==='flight'?'Meridian · In transit':'1890   /   The Empty House'):'1912   /   Sounding House'
   menuScreen(s.name,route==='SH'?place:routes[route]+' · records only')
   if(route!=='SH')note('This journey is preserved. No destination machinery is running.')
   if(p.pendingReveal)note('Something moved in the dark. The moment is still there.')
   for(const k of Object.keys(p.mechanisms).sort((a,b)=>Number(b===p.location)-Number(a===p.location))){
    if(p.pendingReveal&&p.pendingReveal!==k)continue
    const status=p.pendingReveal?'Resume presentation':p.events[k]?'Recorded':p.location===k?'Resume':'Inspect'
    action(titles[k],status,()=>launchStudy(id,k),'play')
   }
   label('Rewind · keeps this journey')
   run('Keep a mark',()=>named('Name this moment','Mark '+(s.marks.length+1),name=>{
    ledger.bookmark(id,name);return id
   },again))
   function branch(index){
    named('Rewind into a copy','Rewind · '+s.name.slice(0,22),name=>ledger.rewind(id,index,name),again)
   }
   s.marks.forEach((mark,i)=>action(mark.name,'Review rewind point',()=>{
    menuScreen(mark.name,s.name)
    run('Rewind into a copy',()=>branch(i),'primary')
    run('Remove this mark',()=>{ledger.forget(id,i);again()})
    run('Back',again)
   },'clock'))
   run('Return to arrival in a copy',()=>branch(-1))
   label('Journey records')
   run('Copy journey',()=>named('Copy journey','Copy · '+s.name.slice(0,24),name=>ledger.duplicate(id,name),again))
   run('Export journey',()=>{
    const blob=new Blob([ledger.backup(id)],{type:'application/json'})
    const a=node('a')
    a.href=URL.createObjectURL(blob);a.download='Meridian-II-'+s.id+'.json'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   })
   run('Delete journey',()=>{
    menuScreen('Delete journey?',s.name)
    note('Only this Chapter II journey and its marks will be removed. The crossing stays saved.')
    run('Cancel',again,'primary')
    run('Delete only this journey',()=>{ledger.remove(id);shelf()})
   })
   run('All journeys',shelf)
  }
  function launchStudy(id,k){
   fresh()
   if(active||frame)return
   const lease=ledger.enter(id,k),win=node('iframe')
   win.title=titles[k];win.style.zIndex=9999
   function leave(){
    if(active?.win!==win)return
    lease.close()
    removeEventListener('message',receive)
    win.remove();active=null
    el('landing').hidden=false;lights(true)
    guard(()=>{fresh();show(id)})()
   }
   function receive(e){
    if(e.source===win.contentWindow&&e.data==='meridian:close')leave()
   }
   active={win,lease,leave,k}
   win.srcdoc=childPages[k]
   addEventListener('message',receive)
   panel.close();el('landing').hidden=true
   lights()
   document.body.append(win)
  }
  guard(()=>{
   fresh()
   ledger=childLedger({storage:localStorage,parentKey:ledgerKey,profile:profile.id,slot:slot.id,
    uid,predictBuild,createPlanner,propose:plan,resonator:{checkpoint},archive:Archive,validateParent:checkState})
   shelf()
  })()
 }
 window.claimMeridianStudy=(win,k)=>{
  if(!active||active.win.contentWindow!==win||k!==active.k)throw Error('Inactive study.')
  const {key,storage,journey}=active.lease
  return {key,storage,journey,sound:library.sound,leave:active.leave}
 }
 function ready(slot){return plan(slot?.state)?.routeId==='SH'}
 function cross(slot){
  if(!ready(slot))return
  contactSound(true)
  menuScreen('The Fold','CHAPTER II')
  button('2361 · The Fracture',()=>enterFracture(slot),'primary')
  note('1912   /   The Sounding House')
  button('Open journeys',()=>open(slot),'primary')
  button('Back to Chapter I',()=>details(slot))
 }
 return {offer,ready,cross}
})()
