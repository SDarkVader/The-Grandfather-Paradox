// Enter only from an eligible, witnessed crossing. Each parent timeline owns
// a different child save. No Chapter I state is written by the child.
function enterFracture(slot){
 if(!chapterII.ready(slot)||!current().slots.includes(slot)||frame||window.foldHost)return
 const win=node('iframe')
 win.title='2361 · The Fracture'
 win.allow='autoplay; fullscreen'
 const key='meridian.fracture.1.'+[current().id,slot.id,slot.state.cycle].map(encodeURIComponent).join('/')
 let audio
 try{if(library.sound){audio=new AudioContext();audio.resume().catch(()=>{})}}catch{}
 window.foldHost={key,audio,sound:library.sound,close(){
  if(!win.isConnected)return
  if(audio&&audio.state!=="closed")audio.close().catch(()=>{})
  win.remove();window.foldHost=null;el('landing').hidden=false;render();lights(true)
 }}
 panel.close();el('landing').hidden=true;lights()
 win.srcdoc=FRACTURE
 watchGraphics(win)
 document.body.append(win)
}
