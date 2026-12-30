const isApk=location.hostname==='appassets.androidplatform.net'
function exitApp(){if(isApk)location.href='/exit'}
window.pauseForExit=()=>{
 if(frame&&!paused)pauseGame()
 window.foldHost?.pause()
}
window.saveForExit=()=>{
 if(frame&&!paused)frame.contentWindow.onblur?.()
 if(window.foldHost&&!window.foldHost.flush())return false
 return persist()
}
const el=id=>document.getElementById(id)
const paths={
 x:'M5 5l14 14M5 19 19 5',down:'M5 9l7 7 7-7',next:'M9 5l7 7-7 7',plus:'M12 4v16M4 12h16',
 play:'M6 4v16l13-8z',check:'M4 12l5 5 11-11',
 settings:'M9 2h6l.7 3 2.1 1.2 3-.9 2 4-2.1 2v2l2 2-2.2 4-2.9-.9-2.1 1.2-.6 2.5H9l-.7-2.6-2.1-1.2-2.9.8-2.1-4 2.1-1.9v-2.4l-2-1.9 2.2-4 2.8 1 2.1-1.2z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 archive:'M3 8h18V4H3zM5 8v12h14V8M10 12h4',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 branch:'M10 4l2-2 2 2-2 2zM12 6v4M5 16v-3l7-3 7 3v3M5 16l3 3-3 3-3-3zM19 16l3 3-3 3-3-3z',
 refresh:'M20 10a8 8 0 0 0-14-3L3 10m0-6v6h6m-5 4a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
 light:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 sound:'M4 9h4l6-5v16l-6-5H4zM17 8q4 4 0 8m2-11q7 7 0 14',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
 book:'M3 4q5-1 9 2q4-3 9-2v15q-5-1-9 2q-4-3-9-2ZM12 6v15',
 pod:'M5 16V9a7 7 0 0 1 14 0v7l-3 3H8zM9 15V9a3 3 0 0 1 6 0v6zM4 22h16',
 tool:'M6 6h12v12H6zM2 9h4m-4 6h4M18 9h4m-4 6h4M9 2v4m6-4v4M9 18v4m6-4v4M10 10h4v4h-4z',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0Z'
}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" '+(name==='play'?'style="fill:currentColor"':'')+'><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const panel=el('panel'),content=el('contents')
let frame=null,session=null,noticeTimer,paused=false,installed=null,waiting=null
function showWarning(){
 el('warning').hidden=!storageWarning
 el('warning').textContent=storageWarning
}
function notify(message){
 clearTimeout(noticeTimer)
 const n=el('notice');n.textContent=message;n.hidden=false
 if(panel.open)panel.append(n);else document.body.append(n)
 noticeTimer=setTimeout(()=>n.hidden=true,3700)
}
// Read this slot's checkpoint, including saves that have not yet been
// reopened since 0.11.5. The new ending is reached only after the crossing.
function laterProgress(slot){
 if(!chapterII.ready(slot))return null
 const saved=chapterII.checkpoint(slot),c=saved?.ch3
 const demo=!!(c?.now&&c.done&&c.carry===3)
 const legacy=!!(c?.done&&c.carry===2&&(c.legacyComplete||saved.transmission==null))
 const third=!!(c?.introSeen||demo||legacy)
 const title=demo?'Chapter III · 03:18 · End of demo':legacy?'Chapter III · Complete':
  third?'Chapter III · The Causeway':'Chapter II · The Fold'
 return {title,third,demo,complete:legacy||demo}
}
function render(){
 directControls()
 const p=current(),slot=playing(),later=laterProgress(slot)
 lights(true)

 el('player').textContent=p.name
 // On short landscape screens the line with the save name is hidden.
 el('play').lastElementChild.textContent=later?.demo?'End of demo':later?.third?'Chapter III':later?'Chapter II':slot?'Continue story':'New game'
 el('resumeNote').hidden=el('new').hidden=!slot
 el('resumeNote').textContent=slot?(later?.title||'Passage '+((slot.state?.cycle||0)+1))+'  /  '+slot.name:''
 el('upgrade').hidden=!waiting||!!frame
 showWarning()
}
function node(tag,cls,text){
 const n=document.createElement(tag);if(cls)n.className=cls
 if(text!=null)n.textContent=text
 return n
}
function add(n){content.append(n);return n}
const note=text=>add(node('p','',text))
const label=text=>add(node('small','label',text))
function button(text,action,cls='',parent=content){
 const n=node('button',cls,text);n.type='button';n.onclick=action;parent.append(n);return n
}
function row(key,title,body,action,selected=false){
 const n=button('',action,'row'+(selected?' selected':''))
 n.innerHTML='<i>'+icon(key)+'</i><span></span><i>'+icon(selected?'check':'next')+'</i>'
 n.children[1].append(node('strong','',title),node('em','',body));return n
}
function menuScreen(name,kicker='Meridian Works',view=''){
 panel.dataset.view=view
 el('notice').hidden=true
 el('heading').textContent=name;el('kicker').textContent=kicker
 content.replaceChildren()
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 el('dismiss').focus({preventScroll:true})
}
function ask(title,placeholder,value,submit,action,back){
 menuScreen(title,current().name)
 const form=add(node('form')),input=node('input')
 input.placeholder=placeholder;input.setAttribute('aria-label',placeholder)
 input.value=value;input.maxLength=32;input.required=true
 const b=node('button','primary',submit)
 form.append(input,b)
 form.onsubmit=e=>{e.preventDefault();if(input.value.trim())action(input.value.trim())}
 if(back)button('Back',back)
 input.focus();input.select()
}
function profiles(){
 menuScreen('Profiles','On this device')
 for(let p of library.profiles){
  row('user',p.name,p.slots.length+' saved '+(p.slots.length===1?'game':'games'),()=>{
   library.active=p.id;persist();render();panel.close()
  },current()===p)
 }
 button('Fresh start',()=>{location.hash='fresh'})
 button('Create profile',()=>ask('New profile','Player name','','Create profile',name=>{
  const p=makeProfile(name);library.profiles.push(p);library.active=p.id;persist();panel.close();render()
 },profiles),'primary')
 button('Rename current profile',()=>ask('Rename profile','Player name',current().name,'Rename',name=>{
  current().name=name;persist();render();profiles()
 },profiles))

}
function start(slot){
 const p=current()
 if(!p.slots.includes(slot))p.slots.unshift(slot)
 p.active=slot.id;persist();render();launch()
}
function cloneSlot(source,name,activate){
 const p=current(),active=p.active,slot={...copy(source),name,id:uid(),time:Date.now()}
 // Later chapters live outside the ledger. Copy them before publishing the
 // new timeline, so a storage failure cannot leave a half-finished branch.
 let key
 try{
  if(chapterII.ready(source)){
   const raw=localStorage.getItem(chapterII.keyFor(source))
   if(raw!==null){
    key=chapterII.keyFor(slot)
    localStorage.setItem(key,raw)
   }
  }
 }catch{notify('Could not copy the chapter checkpoint. Check available storage.');return}
 p.slots.unshift(slot)
 if(activate)p.active=slot.id
 if(persist())return slot
 p.slots.shift();p.active=active
 if(key)try{localStorage.removeItem(key)}catch{}
 notify(storageWarning)
}
function podCheckpoint(){
 // Keep the foundry ring, counterweight and keel from the workshop run.
 // The first unfinished operation is raising the docked rear bulkhead.
 const s=copy(BENCH)
 for(const id of ['fin1','fin2','fin3','fin4','couch','seatback','canopy','hatch'])delete s.used[id]
 return Object.assign(s,{
  height:[0,0,0,0],stuck:[false,false,false,false],shellFit:false,
  canopyFit:false,visor:1.72,roofDrop:0,seatFit:false,chair:0,cs:0,
  pose:{era:'now',x:1.72,z:-6.42,yaw:2.915,pitch:.104,zoom:1}
 })
}
function newGame(){
 menuScreen('New game',current().name,'start')
 const crossing=add(node('div','lastTrain'))
 crossing.style.backgroundImage='url('+BAYS.crossing+')'
 const clock=node('span','', '03:16:57')
 crossing.append(clock)
 note('Meridian Works  /  First passage')
 const p=current(),next=p.slots.length+1
 row('book','Begin the story','Three seconds before the collision.',()=>start(makeSlot('Story '+next,'story')))
 row('pod','Build the pod','Fit the hull, seat, canopy and core.',()=>start(makeSlot('Pod '+next,'pod',podCheckpoint())))
 row('tool','Start at the workbench','Build the core in the finished pod.',()=>start(makeSlot('Workbench '+next,'core',copy(BENCH))))
 note('Each start gets its own save.')
}
const date=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
function saves(){
 const p=current()
 menuScreen('Save games',p.name)
 if(!p.slots.length)note('Your first save begins when you start a game.')
 for(const s of [...p.slots].sort((a,b)=>b.time-a.time)){
  const place=laterProgress(s)?.title||describe(s.state)
  row(s.mode==='core'?'tool':s.mode==='pod'?'pod':'book',s.name,place+' · '+date(s.time),()=>details(s),s===playing())
 }
 button('New game',newGame,'primary')

}
function details(s){
 const later=laterProgress(s)
 menuScreen(s.name,later?.title||describe(s.state),'save')
 note(date(s.time))
 if(later)button(later.title,()=>chapterII.cross(s),'primary')
 button(later?'Revisit Chapter I':'Continue story',()=>start(s),'primary')
 button('Story map',()=>storyMap(s))
 button('Branch from this save',()=>ask('New timeline','Name','Branch '+(current().slots.length+1),'Open branch',name=>{
  const branch=cloneSlot(s,name,true)
  if(!branch)return
  render()
  if(chapterII.ready(branch))chapterII.cross(branch)
  else launch()
 },()=>details(s)))
 button('Rename',()=>ask('Rename save','Name',s.name,'Save name',name=>{
  s.name=name;persist();render();details(s)
 },()=>details(s)))
 button('Delete save',()=>{
  menuScreen('Delete save?',s.name)
  note('This will remove this timeline and its rewind points. Other saves will stay intact.')
  button('Cancel',()=>details(s),'primary')
  button('Delete this timeline',()=>{
   if(chapterII.ready(s))try{localStorage.removeItem(chapterII.keyFor(s))}catch{}
   const p=current();p.slots=p.slots.filter(v=>v!==s)
   if(p.active===s.id)p.active=p.slots[0]?.id||null
   persist();render();saves()
  })
 })
 button('All saves',saves)
}
function storyMap(slot){
 const s=slot?.state||{},later=laterProgress(slot)
 menuScreen('Story map',slot?.name||'Chapter I · The Last Crossing','chart')
 if(slot)note(later?.title||describe(s)+' · Passage '+((s.cycle||0)+1))
 else note('Four machines supply the carriage. The order you explore them is yours. Each engine changes the next journey.')
 const route=add(node('div','map'))
 const attempt=s.records?.find(r=>r.cycle===(s.cycle||0))
 const step=(name,met,parent=route,here=false)=>{
  const n=node('div','node'+(met?' met':''),name)
  if(here)n.setAttribute('aria-current','step')
  n.setAttribute('aria-label',name+(here?', here':met?', reached':', ahead'));parent.append(n)
 }
 step('1890  /  Meridian Works',!!slot,route,s.era==='now')
 const branches=node('div','fork');route.append(branches)
 for(const [name,met] of workshop(s))step(name,met,branches)
 step('Carriage assembled',s.canopyFit&&s.ringTrue&&s.keelFit&&s.seatFit&&s.shellFit)
 step('Core fitted',s.coreFit)
 const visited=s.era==='future'||(attempt&&(attempt.instrument!=='known'||
    s.trace?.some(t=>t.cycle===s.cycle&&t.to==='future')))
 step('2140  /  Survey station',visited,route,s.era==='future'&&!s.evidence)
 const signals=[['Siphon','pump','wet'],['Solar shield','heat','hot'],['Beam relay','signal','late']].filter(([n,k,key])=>s.incident?.[key])
 if(signals.length){
  const forks=node('div','fork');route.append(forks)
  for(const [title,k,key] of signals)step(title,(s.era!=='future'&&s.calibrated?.[k])||({wet:s.futureDry&&s.datumPlug===2,hot:s.cellFit,late:s.beamPower})[key],forks)
 }
 step('Recover the crossing record',attempt)
 if(s.era==='future'&&s.evidence)step('Return field',true,route,true)
 step('Now  /  Meridian Viaduct',attempt?.witnessed||s.era==='home',route,s.era==='home'&&!s.witnessed)
 if(s.era==='past')step('1847  /  Foundation well',true,route,true)
 step('Meridian Viaduct clear',!!later)
 step('2361  /  The Fold',later?.third,route,!!later&&!later.third)
 step('The Causeway',later?.complete,route,later?.third&&!later.complete)
 if(later?.demo)step('03:18  /  End of demo',true,route,true)
 if(slot?.marks.length){
  label('Revisit a build')
  note('Return to the moment before the press closed. Each choice below opens a new timeline and keeps this one intact.')
  for(const point of slot.marks.slice().reverse()){
   const title='Passage '+(point.cycle+1)
   const desc='Before the press closed'
   row('branch',title,desc,()=>start(makeSlot('Branch '+(current().slots.length+1),slot.mode,copy(point))))
  }
 }
 button(later?.demo?'View ending':slot?'Continue story':'New game',()=>later?chapterII.cross(slot):slot?start(slot):newGame(),'primary')
}
function directControls(){
 for(const [id,on,path,tip] of [
  ['motion',library.motion,library.motion?'M8 5v14M16 5v14':paths.play,'title motion'],
  ['volume',library.sound,library.sound?paths.sound:'M4 9h4l6-5v16l-6-5H4zM17 9l6 6m0-6-6 6','game sound']]){
  const control=el(id)
  control.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
  control.setAttribute('aria-pressed',String(on))
  control.title=(on?'Disable ':'Enable ')+tip
 }
}
function pauseGame(){
 if(!frame||paused)return
 paused=true;frame.contentWindow.haltGame(true)
 pauseMenu()
}
function pauseMenu(){
 menuScreen('Paused',current().name+' · '+playing().name,'pause')
 note(describe(playing().state))
 note(storageWarning||'Saved on this device at '+date(playing().time))
 button('Resume',()=>panel.close(),'primary')
 const later=laterProgress(playing())
 if(later)button(later.title,()=>{leave();chapterII.cross(playing())},'primary')
 if(frame.contentWindow.canRefit?.())button('Reopen spring bed',()=>{
  frame.contentWindow.refit();panel.close()
 })
 if(isApk)button('Exit game',exitApp)
 else displayOption()
 button('Save a copy',()=>ask('Save a copy','Save name','Checkpoint '+(current().slots.length+1),'Save game',name=>{
  if(!cloneSlot(playing(),name,false))return
  pauseMenu();notify('Saved '+name)
 },pauseMenu))

 if(waiting)button('Save & update',acceptUpdate)
 button('Save & exit to title',()=>{
  if(!persist()){notify(storageWarning);return}
  leave()
 })
}
function leave(){
 if(!frame)return
 frame.contentWindow.haltGame?.(true)
 const ctx=session?.audioContext
 if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
 document.getElementById('nextChapter')?.remove()
 const old=frame;session=null;frame=null;paused=false
 old.remove();panel.close();el('loading').hidden=true
 el('landing').hidden=false;render();lights(true)
}
// Fit the actual visible surface as system bars and fullscreen change.
// The portrait fallback rotates the entire parent, including this frame.
function fitGame(){
 if(!frame)return
 const v=window.visualViewport,portrait=matchMedia('(orientation:portrait)').matches
 const w=Math.min(innerWidth,v?.width||innerWidth),h=Math.min(innerHeight,v?.height||innerHeight)
 frame.style.width=Math.floor(portrait?h:w)+'px'
 frame.style.height=Math.floor(portrait?w:h)+'px'
 frame.style.left=(portrait?v?.offsetTop||0:v?.offsetLeft||0)+'px'
 frame.style.top=(portrait?innerWidth-w-(v?.offsetLeft||0):v?.offsetTop||0)+'px'
}
window.visualViewport?.addEventListener('resize',fitGame)
window.visualViewport?.addEventListener('scroll',fitGame)
window.addEventListener('resize',fitGame)
function launch(){
 if(frame)return
 panel.close()
 if((navigator.maxTouchPoints||fromDisk)&&!installedView())expandGame()
 el('loading').hidden=false;el('landing').hidden=true
 el('upgrade').hidden=true
 const slot=playing(),id=uid()
 frame=node('iframe');frame.title='Meridian Works · The Last Crossing'
 frame.allow='autoplay; fullscreen'
 lights()
 // Request mobile audio on the trusted play tap, before WebGL starts.
 let audioContext=null
 if(library.sound){
  try{
   if(navigator.audioSession)navigator.audioSession.type='playback'
   const Audio=window.AudioContext||window.webkitAudioContext
   audioContext=new Audio({latencyHint:'interactive'})
   audioContext.resume().catch(()=>{})
  }catch{}
 }
 session={id,audioContext,firstVision:slot.mode==='story'&&!slot.state,state:copy(slot.state||{}),sound:library.sound,
  save(state){if(session?.id===id&&playing()===slot)saveFrame(state)},
  onSound(value){if(session?.id===id){library.sound=value;persist()}},
  pause:pauseGame,
  crossing(){
   if(session?.id!==id||!chapterII.ready(slot)||document.getElementById('nextChapter'))return
   const next=node('button','primary',laterProgress(slot).title+'  ›')
   next.id='nextChapter'
   next.style.cssText='position:absolute;bottom:clamp(78px,22%,112px);right:4%;z-index:1000;padding:12px 20px;background:#10252c;color:#ffe2ac;border:1px solid #c49557;border-radius:24px'
   const cross=()=>{if(!paused&&session?.id===id){leave();chapterII.cross(slot)}}
   // Chromium can omit the compatibility click immediately after the brake drag.
   let press=null
   next.onpointerdown=e=>{
    if(e.pointerType==='touch')press=e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
   }
   next.onpointercancel=()=>{press=null}
   next.onpointermove=e=>{
    if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>=14)press=null
   }
   next.onpointerup=e=>{
    if(press?.id!==e.pointerId)return
    const {x,y}=press;press=null
    if(Math.hypot(e.clientX-x,e.clientY-y)<14&&next.contains(document.elementFromPoint(e.clientX,e.clientY)))cross()
   }
   next.onclick=e=>{
    if(!e.detail||e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents)cross()
   }
   document.body.append(next)
  },
  ready(){
   if(session?.id!==id)return
   el('loading').hidden=true;frame.focus();session.crossing()
  }}
 window.Meridian=session
 watchGraphics(frame)
 frame.srcdoc=GAME
 fitGame()
 document.body.append(frame)
}
panel.addEventListener('close',()=>{
 if(paused&&frame){
  paused=false;frame.contentWindow.haltGame(false);frame.focus()
 }
})
el('abort').onclick=leave
el('dismiss').onclick=()=>panel.close()
el('profile').onclick=profiles
el('new').onclick=newGame
// Use the same physical catches as the carriage. No separate network asset.
let contactContext
function closeContact(){
 const ctx=contactContext
 contactContext=null
 if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
}
function contactSound(chapter=false){
 closeContact()
 if(!library.sound||document.hidden||!window.AudioContext)return
 try{
  let volume=1
  if(chapter)volume=(Number(localStorage.getItem('meridian.II.volume.1')??100)/100)**2
  if(!volume)return
  const take=GAME.match(/window\.podContacts=(\{[^}]+\})/)
  const pcm=atob(JSON.parse(take[1])[chapter?'seal':'keeper'])
  const ctx=contactContext=new AudioContext()
  ctx.resume().catch(()=>{})
  const buf=ctx.createBuffer(1,pcm.length/2,24000),d=buf.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=((pcm.charCodeAt(2*i)|pcm.charCodeAt(2*i+1)<<8)<<16>>16)/32768
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=ctx.createGain()
  src.buffer=buf;src.playbackRate.value=chapter?.78:.95
  filter.frequency.value=chapter?1300:2350
  out.gain.value=.16*Math.min(volume,1)
  src.connect(filter).connect(out).connect(ctx.destination)
  src.onended=()=>{if(ctx===contactContext)closeContact()}
  src.start()
 }catch{closeContact()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)closeContact()})
el('play').onclick=()=>{
 contactSound()
 chapterII.ready(playing())?chapterII.cross(playing()):playing()?launch():newGame()
}
el('volume').onclick=()=>{
 library.sound=!library.sound;if(!library.sound)closeContact();persist();directControls();lights(true)
}
el('motion').onclick=()=>{
 library.motion=!library.motion;persist();lights(true);directControls()
}
el('saves').onclick=saves
el('story').onclick=()=>storyMap(playing())
el('install').onclick=installPage
el('updates').onclick=checkUpdate
el('upgrade').onclick=updatePage
openLibrary()
if(isApk){
 const quit=node('button','','Exit')
 quit.onclick=exitApp
 quit.setAttribute('aria-label','Exit game')
 document.querySelector('header nav').append(quit)
}
const lights=illuminate()
render()
window.addEventListener('storage',e=>{
 if(e.key!==ledgerKey||e.newValue===rev)return
 if(frame||panel.open||storageWarning){storageWarning='Another tab is using this profile. Reload to use its latest save.';showWarning()}
 else{openLibrary();render();lights(true)}
})

// Older home-screen webviews can still claim a downward drag. Cancel only
// movement on the title artwork, leaving taps and scrollable menus alone.
el('landing').addEventListener('touchmove',event=>{
 if(event.cancelable)event.preventDefault()
},{passive:false})
