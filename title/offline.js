const fromDisk=location.protocol==='file:'
let promptInstall=null
const statusText=(text,ready=false)=>{
 el('offline').textContent=text
 el('updates').classList.toggle('ready',ready)
 el('updates').title='Check for updates'
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
function installPage(){
 screen('Install & download','Play anywhere')
 if(promptInstall)button('Install on this device',async()=>{
  const event=promptInstall;promptInstall=null;await event.prompt();panel.close()
 },'primary')
 note('On iPhone or iPad, open the game in Safari. Choose Share, then Add to Home Screen. On Android, open the Chrome menu and choose Install app or Add to Home screen.')
 note('Wait for “Offline ready” in the browser you intend to play in. Your phone can remove cached data when storage is low.')
 if(!fromDisk){
  const a=add(node('a','primary','Download game · HTML'))
  a.href='./index.html';a.download='Grandfather-Paradox-'+VERSION+'.html'
  note('The HTML copy includes the full game. Open it in a WebGL browser on a computer. On mobile, home-screen installation is more reliable.')
 }else note('This downloaded copy stays on version '+VERSION+'. Open the live game to get future versions.')
 note('Progress saves automatically in the browser or app you use to play.')

 button('Check for updates',checkUpdate)
}
function offer(worker){
 waiting=worker;render()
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
  screen('Get the latest version','Downloaded edition')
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
 screen('Update ready','Meridian Works')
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
 if(fromDisk){statusText('Downloaded');return}
 const manifest=node('link');manifest.rel='manifest';manifest.href='./app.webmanifest';document.head.append(manifest)
 if(!('serviceWorker' in navigator))return statusText('Browser play')
 try{
  installed=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const compare=worker=>{
   if(!worker)return
   const channel=new MessageChannel()
   channel.port1.onmessage=e=>{
    if(e.data===BUILD){if(!waiting)statusText('Offline ready',true)}
    else offer(worker)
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
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
  refresh()
  const reg=await navigator.serviceWorker.ready
  compare(reg.active)
 }catch{statusText('Online only')}
}
setupOffline()
