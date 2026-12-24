// The installed app owns orientation. Some mobile systems ignore the manifest
// or reject runtime locking. Keep a landscape viewport for the game in either case.
;(()=>{
 if(window!==window.top)return
 const lock=async()=>{
   try{await window.screen?.orientation?.lock?.('landscape')}catch{}
 }
 const installed=()=>window.navigator?.standalone||window.matchMedia?.('(display-mode: standalone), (display-mode: fullscreen)').matches
 if(installed())lock()
 document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)lock()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&installed())lock()})
 window.addEventListener('pageshow',()=>{if(installed())lock()})
})()
