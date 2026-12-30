// A witnessed safe crossing opens the same future for every successful engine.
// The later chapters share a checkpoint scoped to player, timeline and cycle.
const chapterII=(()=>{
 const plan=createPlanner(predictBuild)
 const ready=slot=>!!plan(slot?.state)
 const keyFor=slot=>'meridian.trilogy.'+[current().id,slot.id,slot.state.cycle].map(encodeURIComponent).join('/')
 function checkpoint(slot){
  if(!ready(slot))return null
  try{return JSON.parse(localStorage.getItem(keyFor(slot)))}catch{return null}
 }
 function label(slot){
  const data=checkpoint(slot)
  return data?.ch3?.introSeen?'Chapter III · The Causeway':'Chapter II · The Fold'
 }
 function cross(slot){
  if(!ready(slot)||!current().slots.includes(slot)||frame||window.foldHost)return
  if(playing()!==slot){current().active=slot.id;persist()}
  const win=node('iframe')
  win.title=label(slot)
  win.allow='autoplay; fullscreen'
  const key=keyFor(slot)
  let audio
  try{if(library.sound){audio=new AudioContext();audio.resume().catch(()=>{})}}catch{}
  // Only events the player actually witnessed can weather the later scene.
  // Pass the material consequences, never settings or the full save.
  const scars={wet:false,hot:false,late:false}
  for(const r of slot.state.records)if(r.witnessed&&r.outcome!=='saved'){
   for(const k of Object.keys(scars))scars[k] ||= !!r[k]
  }
  window.foldHost={key,audio,scars,sound:library.sound,exit:isApk?exitApp:null,
   flush(){return win.contentWindow.flushStory?.()===true},
   pause(){win.contentWindow.pauseStory?.()},
   setSound(on){library.sound=on;persist()},
   close(){
    if(!win.isConnected)return
    if(audio&&audio.state!=="closed")audio.close().catch(()=>{})
    win.remove();window.foldHost=null;el('landing').hidden=false;render();lights(true)
   }}
  panel.close();el('landing').hidden=true;lights()
  win.srcdoc=FRACTURE
  watchGraphics(win)
  document.body.append(win)
 }
 return {ready,cross,label,checkpoint,keyFor}
})()
