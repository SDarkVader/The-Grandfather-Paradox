const fromDisk=!/^https?:$/.test(location.protocol)
const liveGame='https://sdarkvader.github.io/The-Grandfather-Paradox/'
const rootScreen=document.documentElement
const full=()=>document.fullscreenElement||document.webkitFullscreenElement
const enterScreen=rootScreen.requestFullscreen||rootScreen.webkitRequestFullscreen
const installedView=()=>location.hostname==='appassets.androidplatform.net'||navigator.standalone||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
async function expandGame(){
 if(!enterScreen||full())return
 try{await enterScreen.call(rootScreen,{navigationUI:'hide'})}
 catch{notify('Fullscreen unavailable here. Open the live game in your main browser.')}
}
function displayOption(){
 if(full())button('Exit fullscreen',()=>{panel.close();(document.exitFullscreen||document.webkitExitFullscreen).call(document)})
 else if(enterScreen)button('Fullscreen',()=>{panel.close();expandGame()})
}
let promptInstall=null
const statusText=(text,ready=false)=>{
 el('offline').textContent=text
 el('updates').classList.toggle('ready',ready)
 el('updates').title='Check for updates'
}
let added=false
function refreshInstall(){
 if(panel.open&&panel.dataset.view==='install')installPage()
}
window.addEventListener('beforeinstallprompt',e=>{
 if(fromDisk)return
 e.preventDefault();promptInstall=e;refreshInstall()
})
window.addEventListener('appinstalled',()=>{added=true;promptInstall=null;refreshInstall()})
function installPage(){
 menuScreen('Install & download','Meridian Works','install')
 if(fromDisk){
  const link=add(node('a','primary','Open installable game'))
  link.href=liveGame+'#install'
  note('Installation needs the live site. Saves made in this file stay here.')
 }else if(added||(!full()&&installedView()))note('Launch Meridian from your home screen.')
 else{
  if(promptInstall)button('Install on this device',async()=>{
   const event=promptInstall;promptInstall=null
   try{await event.prompt();await event.userChoice} catch{}
   refreshInstall()
  },'primary')
  note('Android · Open this page in Chrome. Choose ⋮ → Add to Home screen → Install. On iPhone use Safari → Share → Add to Home Screen → Open as Web App.')
  note('If the menu is missing, open the link in your main browser outside the in-app viewer.')
 }
 displayOption()
 if(!fromDisk)note('Wait for “Offline ready” before going offline.')
 if(!fromDisk){
  const a=add(node('a','primary','Download game · HTML'))
  a.href='./index.html';a.download='Grandfather-Paradox-'+VERSION+'.html'
  note('The HTML copy includes the full game. Open it in a WebGL browser on a computer. On mobile, home-screen installation is more reliable.')
 }
 note('Progress saves automatically in the browser or app you use to play.')

 if(!fromDisk)button('Check for updates',checkUpdate)
}
function offer(worker){
 waiting=worker;render()
 // Re-send activation for a fully cached update left waiting across tabs.
 if(worker.state==="installed")worker.postMessage("activate")
 statusText('Update ready',true)
}
function watchUpdate(worker){
 if(!worker)return
 const check=()=>{
  if(worker.state==='installed'&&navigator.serviceWorker.controller)offer(worker)
 }
 worker.addEventListener('statechange',check);check()
}
async function checkUpdate(){
 if(fromDisk){
  menuScreen('Get the latest version','Downloaded edition')
  note('Open the live game for automatic updates. A downloaded copy has its own local progress.')

  const a=add(node('a','primary','Open live game'));a.href='https://sdarkvader.github.io/The-Grandfather-Paradox/'
  return
 }
 if(waiting)return updatePage()
 if(!installed){notify('Offline features are unavailable. Reopen online to check for updates.');return}
 try{
  await installed.update()
  if(installed.waiting){offer(installed.waiting);return updatePage()}
  notify(installed.installing?'Downloading update…':'This game is up to date.')
 }catch{notify('Could not reach GitHub Pages. Your saves are still here.')}
}
function updatePage(){
 menuScreen('Update ready','Meridian Works')
 note('The new game is cached. Reload to switch versions. Your saved timelines stay on this device.')
 button('Reload updated game',acceptUpdate,'primary')
 button('Later',()=>panel.close())
}
function acceptUpdate(){
 if(!persist()){notify(storageWarning);return}
 if(waiting?.state==='installed'){
  navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
  waiting.postMessage('activate')
 }else location.reload()
}
async function setupOffline(){
 if(location.hostname==='appassets.androidplatform.net'){
  statusText('Offline ready',true)
  el('install').textContent='App updates'
  el('install').onclick=el('updates').onclick=()=>{
   menuScreen('Android edition','Meridian Works')
   note('Game updates download automatically when you open the app online. Your progress stays on this device.')
   button('Check for updates',()=>{panel.close();location.href='https://appassets.androidplatform.net/check'})
  }
  window.gameUpdateReady=()=>{
   statusText('Update ready',true)
   if(!document.hidden&&!panel.open&&!frame&&!el('landing').hidden&&!document.querySelector('iframe')&&!storageWarning)location.reload()
   else notify('Update ready. Reopen the app to play the new version.')
  }
  return
 }
 if(fromDisk){statusText('Downloaded');return}
 const manifest=node('link');manifest.rel='manifest';manifest.href='./app.webmanifest';document.head.append(manifest)
 if(!('serviceWorker' in navigator))return statusText('Browser play')
 try{
  installed=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  // Both chapters are self-contained. Only replace an idle launcher.
  let pendingReload=false
  const reloadIdle=()=>{
   if(!pendingReload||document.hidden||panel.open||frame||el('landing').hidden||
      document.querySelector('iframe')||storageWarning)return
   pendingReload=false
   location.reload()
  }
  new MutationObserver(reloadIdle).observe(document.body,{
   subtree:true,attributes:true,attributeFilter:['hidden','open'],childList:true
  })
  document.addEventListener('visibilitychange',reloadIdle)
  const compare=worker=>{
   if(!worker)return
   const channel=new MessageChannel()
   channel.port1.onmessage=e=>{
    if(e.data===BUILD){if(!waiting)statusText('Offline ready',true)}
    else if(worker===navigator.serviceWorker.controller){
     offer(worker)
     pendingReload=true
     reloadIdle()
    }
    channel.port1.close()
   }
   worker.postMessage('version',[channel.port2])
  }
  navigator.serviceWorker.addEventListener('controllerchange',()=>compare(navigator.serviceWorker.controller))
  if(installed.waiting)offer(installed.waiting)
  watchUpdate(installed.installing)
  installed.addEventListener('updatefound',()=>watchUpdate(installed.installing))
  const refresh=()=>installed.update().catch(()=>{})
  window.addEventListener('online',refresh)
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  setInterval(()=>{if(!document.hidden&&navigator.onLine)refresh()},15*60*1000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
  refresh()
  const reg=await navigator.serviceWorker.ready
  compare(reg.active)
 }catch{statusText('Online only')}
}
setupOffline()

if(!fromDisk&&location.hash==='#install')installPage()

// A personal fresh start must never reset other players during an update.
function freshStart(){
 if(location.hash!=='#fresh'||frame||storageWarning)return
 history.replaceState(null,'',location.pathname+location.search)
 menuScreen('Fresh start','Meridian Works')
 note('Erase every profile, timeline and chapter checkpoint in this browser on this device? This cannot be undone.')
 button('Erase saves and start fresh',()=>{
  try{
   if(localStorage.getItem(ledgerKey)!==rev){notify('Reload before clearing saves.');return}
   const first=makeProfile('Player 1')
   const old=library
   library={...library,profiles:[first],active:first.id}
   if(!persist()){library=old;return}
   for(const key of Object.keys(localStorage)){
    if(key.startsWith('meridian.trilogy.')||key.startsWith('grandfather.meridian.II.1.')||key.startsWith('meridian.II.SH.')||
       ['meridian.v.01','meridian.v.01.bench','meridian.II.upper.study.1','meridian.II.pressure.study.1'].includes(key))localStorage.removeItem(key)
   }
   panel.close();render()
  }catch{notify('Could not clear all local saves.')}
 })
 button('Cancel',()=>panel.close())
}
window.addEventListener('hashchange',freshStart)
freshStart()

// A suspended mobile GPU may restore itself. Offer recovery only if it stays lost.
function watchGraphics(win){
 win.addEventListener('load',()=>{
  let timer
  const doc=win.contentDocument
  doc.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   clearTimeout(timer)
   timer=setTimeout(()=>{
    if(win.isConnected&&win.contentDocument===doc&&
       confirm('Graphics interrupted. Return to the title screen and resume from your last save?'))location.reload()
   },5000)
  },true)
  doc.addEventListener('webglcontextrestored',()=>clearTimeout(timer),true)
 })
}
