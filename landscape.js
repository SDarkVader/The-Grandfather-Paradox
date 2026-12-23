// Enforce the same landscape play surface in the installed app, web tab
// and single-file editions. The host also covers any open modal dialog.
;(()=>{
 if(!window.matchMedia)return
 const upright=matchMedia('(orientation: portrait)')
 let wasPlaying=false
 if(window===window.top){
  const guard=document.createElement('div')
  guard.id='landscape'
  guard.innerHTML='<svg width="88" height="68" viewBox="0 0 88 68" fill="none" stroke-width="2"><path d="M8 23V7h20M8 7l19 17" stroke="#f29649"/><rect x="15" y="26" width="63" height="35" rx="5" stroke="#9ddfe0"/><path d="M71 39v9" stroke="#9ddfe0"/></svg><span>Rotate to landscape</span>'
  const style=document.createElement('style')
  style.textContent='#landscape{display:none}@media(orientation:portrait){body{background:#05151d;overflow:hidden}body>*:not(#landscape){visibility:hidden!important}dialog::backdrop{background:transparent;backdrop-filter:none}#landscape{display:flex;position:fixed;inset:0;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#05151d;color:#dce9e4;font:600 14px monospace;text-transform:uppercase;letter-spacing:.09em}#landscape svg{width:88px;height:68px}}'
  document.head.append(style)
  document.body.append(guard)
 }
 function orient(){
  if(!window.haltGame)return
  if(upright.matches){
   wasPlaying=!window.halted
   if(wasPlaying)window.haltGame(true)
  }else if(wasPlaying){
   wasPlaying=false
   window.haltGame(false)
  }
 }
 upright.addEventListener('change',orient)
 orient()
})()
