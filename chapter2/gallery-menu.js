// Journey-menu hook in the walking preview only. A pending reveal resumes
// in place; otherwise the only path into a station is a local selection.
const phase=p.lower?.pod?.phase
const away=phase&&phase!=='dock'
if(s.journey.routeId==='SH')action(away?(phase==='flight'?'Resume return':'The Empty House'):p.pendingReveal?'Resume presentation':'Enter the gallery',
 away?(phase==='end'?'1890 · Chapter II complete':phase==='flight'?'Meridian · In transit':'1890 · Now'):p.lower?.floor?'Return to the lower hall':p.hall?'Return to the upper hall':'The Sounding House · upper hall',()=>{
 fresh()
 if(active||frame)return
 panel.close()
 el('landing').hidden=true;lights()
 active={hall:true}
 function leave(){
  active=null;el('landing').hidden=false;lights(true)
  guard(()=>{fresh();show(id)})()
 }
 try{
  walkHall({read:()=>ledger.read(id).checkpoint,
   walk:(pose,lower)=>ledger.walk(id,pose,lower),enter:key=>ledger.enter(id,key),sound:library.sound,leave})
 }catch(e){leave();throw e}
},'play')
