"use strict"
const dates={now:'1890',future:'2140',past:'1847',home:'NOW  /  2026'}
const opening='My daughter called from the 03:17. I heard the crossing bell twice. Then the line went dead.'
function faultReport(a){
 const line=[]
 if(a.wet)line.push('A shock split the pier below the high water mark. Each tide opened it a little further.')
 if(a.hot)line.push('The winding scorched the relay. The copper inside the signal box fused.')
 if(a.late)line.push('The signal was still clear when the second train entered the span. The governor lost a beat.')
 if(!line.length)line.push('Both trains show on the record, minutes apart. No second bell.')
 return line.join(' ')
}
function logEntry(){
 if(S.era==='home'){
   if(!S.witnessed)return 'Three seconds before the call ends. The brake on my field recorder is holding the train still.'
   if(S.outcome==='saved')return '03:18. Her voice comes back. “Dad? We’re across.” I can hear her folding the ticket. I had forgotten that sound.'
   return faultReport(S.incident)+' My recorder has printed a return slip. I can go back with what I know.'
 }
 if(S.era==='future'){
   if(S.evidence)return faultReport(S.incident)+' I can step into the field at the centre and return to the moment before it happened.'
   if(window.salvaged())return 'The bridge survived as a survey etched in glass. Three instruments heard the crossing. The wavefronts have one point in common.'
   if(!S.beamPower)return 'The signal clock has lost both light paths. The beam relay is on the south-east wall.'
   if(inFlood()&&!S.futureDry)return 'Salt marks on the oldest pier. The transfer membrane in the south-west bay still has power. There is water in the receiver.'
   return S.shadeFit?'The thermal wick has boiled dry. The bead will follow its field if it can keep up.':'The relay caught fire. The sun shield has torn across its folds. Hot triangles pull against the seam.'
 }
 if(S.era==='past')return S.pastFixed?'The lamp is on the sill. I can reach the carriage.':'Water from the ruptured relay has broken through to 1847. My return route lies under the ice.'
 if(S.coreFit)return 'The engine is aboard. The cradle lies just inside the open door. Its two tongues share a buckle. The brake leaf lets the chamber breathe.'
 if(S.cycle)return 'I brought back the record. The dotted traces on the drum are the last test. A wider swing stores more energy. A long spring spares the pier but can let the signal run late. More copper sheds heat and takes longer to circulate. A heavy rotor smooths the beat but hits the foundations harder.'
 if(S.fabricated)return 'The bearing bed is in place. My father’s engraving on the winding reads “Seat the flats before closing the jacket.” The three pens share a governor.'
 if(S.locked&&!S.seatEarned)return S.receiverCount&&S.tideFold<.52?'The warm bolt has slid out of the folded screen. Its outer hinge is fixed. The red edge can travel.':'The fork has lifted the stops on the silver mirror. The two tide ports are cut for different colours of light.'
 if(S.dock&&!S.stuck[0])return 'The hull in the pit has a lifting grip on its back. The shoulders have nowhere to seat until the two catches rise with it.'
 if(S.boundShoe)return 'The '+(S.boundShoe===1?'port':'starboard')+' catch has bitten into its runner. Pressure from the other side only seats it deeper. I can feel the strain through the red grip.'
 if(S.dock&&!S.shellFit)return 'The polished edges of the two runners bear on one bridge. Too much load on either side tips it. A row of red shoes marks where the pressure is trapped.'
 if(S.shellFit&&!S.canopyFit)return 'The overhead arms carry the same weight as the counterpoise on the west side. The canopy springs back without it.'
 if(S.canopyFit&&!S.seatFit)return 'The pilot’s harness folds flat for loading. The headrest sweeps through the space occupied by the curved glass.'
 if(assemblyOpen())return opening+' The engine I build here will become the test rig for the viaduct. Its bearing bed still carries the original date. The archive of 2140 has the last recording.'
 return opening+' The 1890 test rig stood on the same foundations. I need a carriage to reach the archive in 2140. The waterworks, foundry, ball race and transit instrument supplied parts to the central bay.'
}
function destination(){
 if(S.era!=='future')return null
 if(S.evidence)return ['Return field',0,1]
 if(!S.beamPower)return ['Beam relay',5.35,6.74]
 if(inFlood()&&!S.futureDry)return ['Siphon',-5.68,6.74]
 if(inSolar()&&!S.shadeFit)return ['Sun shield',5.35,-3.58]
 if(inSolar()&&!S.cellFit)return ['Thermal cell',inFlood()?5.35:-5.52,6.67]
 return ['Fracture archive',-5.35,-4.1]
}
function enterCaption(){
 const place=S.era==='now'?(S.cycle?'Return '+S.cycle+'   /   Refit the core':'Meridian Works'):
  S.era==='home'?'Meridian Viaduct':S.era==='past'?'Foundation well':'Survey station'
 $('date').textContent=dates[S.era]+'   /   '+place
}
let priorStory=''
function annotations(){
 const a=destination()
 const msg=S.era==='home'?(S.witnessed?S.outcome:'brake'):S.era==='past'?(S.pastFixed?'well':'ice'):S.era==='future'?(S.evidence?'evidence':a[0]):S.boarded?'pilot':S.coreFit?'carriage':S.fabricated?'head':S.cycle?'return':assemblyOpen()?'core':'start'
 if(msg!==priorStory){
   priorStory=msg
   const line=({
     start:opening,core:S.cycle?'':opening,head:'The winding head slides over the bearing bed.',
     carriage:'The pilot cradle is inside the carriage.',pilot:'The gauges run at different speeds.',
     brake:'Three seconds left. The brake is holding time still.',
     well:'The light is safe. Back to the carriage.',ice:'The displaced water froze here, before the works existed.',
     return:'My evidence came back with me. The engine is still warm.',
     saved:'03:18     “Dad? We’re across.”',collapse:'The footing gave way.',fire:'The relay caught fire.',
     cascade:'Several systems failed together.',collision:'The second train never saw a red light.',
     evidence:'Record recovered. The return field has opened.'
   })[msg]||''
   $('memory').textContent=line
   $('memory').hidden=!line
   clearTimeout(annotations.timer)
   annotations.timer=setTimeout(()=>$('memory').hidden=true,msg==='saved'?12000:6200)
 }
 if(a){
   let angle=Math.atan2(eye.x-a[1],eye.z-a[2])-yaw
   let d=Math.atan2(sin(angle),cos(angle))
   $('bearing').textContent=(d>.51?'‹  ':'')+a[0]+(d<-.51?'  ›':'')
 }else $('bearing').textContent=''
 $('stamp').hidden=zoom>1.08||S.boarded||!!drag||!$('info').hidden
}
function showNotebook(){
 const info=$('info');info.hidden=!info.hidden
 if(info.hidden)return
 $('memory').hidden=true
 $('edition').textContent='Meridian   /   '+dates[S.era]+'   /   Passage '+(S.cycle+1)
 $('log').textContent=logEntry()
 const seen=S.seen||[]
 const list=specs.map((s,i)=>s.note&&(seen.includes(i)||allowed(i)&&stations[i]?.visible)?'<details><summary>'+names[i]+'</summary><p>'+s.note+'</p></details>':'').join('')
 const evidence=S.records.map((a,i)=>{
   const previous=S.records[i-1]
   const numbers=['shock','heat','drift'].map((k,j)=>{
     let difference=previous?Math.round(1000*(a[k]-previous[k]))/10:0
     return '<tr><td>'+['Footing','Relay heat','Signal lag'][j]+'</td><td class="'+(a[k]>1?'high':'')+'">'+figure(a[k])+'</td><td>'+(difference?(difference>0?'+':'')+difference+' pp':'')+'</td></tr>'
   }).join('')
   return '<article><small>Passage '+(i+1)+'  /  '+(a.witnessed?incidentNames[a.outcome]:'Archive 2140')+'</small><h3>'+buildName(a)+'</h3><table>'+numbers+'</table><p>'+faultReport(a)+'</p></article>'
 }).reverse().join('')
 $('reports').innerHTML=evidence?'<small>Rotor / Leaf span / Cooling</small><p>100% is the working limit. Changes are in percentage points against the previous crossing.</p>'+evidence:''
 $('entries').innerHTML=list
 info.scrollTop=0
}
