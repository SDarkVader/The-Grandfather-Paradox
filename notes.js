"use strict"
const dates={now:'1890',future:'2140',past:'1847',home:'NOW  /  2026'}
const opening='1890. Father’s workshop. If I can rebuild his pod, I can get back before she reaches the bridge.'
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
 if(S.locked&&S.receiverCount===2)return 'The little jaws on the back of the mirror have let go. Two dovetails run straight up to the rim.'
 if(S.locked)return S.receiverCount&&S.tideFold<.52?'The warm bolt has slid out of the folded screen. Its outer hinge is fixed. The red edge can travel.':'The fork has lifted the stops on the silver mirror. The two tide ports are cut for different colours of light.'
 if(S.seatEarned&&!S.seatFit&&S.used.seatGrip)return 'The folding grip fits the front of the pilot seat. The carriage tracks run straight into the pod.'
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
let priorStory='',storyUntil=0
function annotations(){
 const a=destination(),old=S.records.at(-1)
 const say=(key,line)=>[key,line]
 function moment(){
   if(S.era==='home'){
     if(S.witnessed)return S.outcome==='saved'
       ?say('safe','03:18  “Dad? We’re across. I’ve still got the boat.”')
       :say('slip','The line went dead again. The recorder printed a return slip. I can pull it free.')
     if(window.crossingBeat===2)return say('impact',S.outcome==='saved'?'One bell. I can still hear her breathing.':S.incident.wet?'The pier went first. I heard the stone crack through her phone.':S.incident.hot?'The relay window went orange. Then the line went quiet.':'Two bells. Both trains were cleared onto the same span.')
     if(window.crossingBeat===1)return say('voice','“Dad, can you see me? First carriage. Look for the boat.”')
     return say('brake','Three seconds before her call cuts out. My hand on the brake is all that’s holding the 03:17.')
   }
   if(S.era==='past')return S.pastFixed?say('well','The well has emptied. Its lamp is shining on the pod.'):S.lampRaft>.96?say('lamp','The lamp is safe on the sill. The well can drain.'):S.iceSplit?say('break','Water under the ice. The lamp can float up to the white line.'):say('ice','1847. The water from the burnt return froze here, years before Father built the works.')
   if(a){
     if(S.evidence)return say('read','I have the last three seconds of her call. The field in the middle of the hall leads back to it.')
     if(window.salvaged()){
       const stage=S.negative?.stage||0
       return say('survey'+stage,stage===2?'Her voice is caught in the probe. The reader is below the glass.':stage===1?'Three echoes of the same bell. Where they meet is the instant she called.':'The survey glass survived. That’s her bridge, before the arches shifted.')
     }
     return say(a[0],({
       'Beam relay':'2140. Two trains took the same signal. The broken light paths end at the relay.',
       Siphon:'The pier cracked under load. Water has reached the records. The siphon can clear it.',
       'Sun shield':'Relay heat tore the sun shield. I can see daylight through the seam.',
       'Thermal cell':'The seam is holding. One drop of coolant has to reach the wick.'
     })[a[0]])
   }
   if(S.boarded)return say('pilot','Her train is still two centuries away. The year drums move when both needles hold steady.')
   if(S.coreFit)return say('carriage','The drive is under the keel. I can get into the pilot seat now.')
   if(S.fabricated)return S.hubTravel>.95?say('governed','The pens have traced the load. I can withdraw the governor to revise it, or lift the ram to commit.'):say('head','The press has seated the weights. Pull the governor fully left to reopen the spring bed.')
   if(assemblyOpen()){
     if(S.slugL!==S.slugR)return say('balance','One side falls harder. Both weights need the same reach.')
     if(old)return say('refit'+S.cycle,faultReport(old))
     return say('bed','Father used this engine to test the bridge. The weights I fit here will set the load on her train.')
   }
   if(S.canopyFit)return say('roof','The seal held. The hands above the roof have let go.')
   if(S.shellFit)return say('sill','The hull is carrying its own weight. The roof can come down.')
   if(S.dock)return say('dock','The sling is clear. Both shoulders are riding the same bridge.')
   if(S.seatEarned)return say('seat','The grip came free. It fits the seat on the pod runners.')
   if(S.cast)return say('cast','The casting has reached the journal bench. Father used this ring to steady the drive.')
   if(S.keelEarned)return say('keel','Pressure lifted the keel. That’s the first piece of my way back to her.')
   if(S.weight)return say('weight','The cup took the load. I heard the canopy counterweight drop beside the pod.')
   return say('start',opening)
 }
 const [key,line]=moment(),m=$('memory')
 if(key!==priorStory){
   priorStory=key;storyUntil=clock+(key==='safe'?12:6.5)
   m.textContent=line||''
   m.style.opacity='0'
 }
 const remaining=storyUntil-clock
 m.hidden=!line||remaining<=0||!!releaseView||transitPass.active||!!drag||!!jump||!$('info').hidden
 if(!m.hidden)m.style.opacity=String(Math.min(1,remaining*2,Number(m.style.opacity||0)+.09))
 else if(releaseView||transitPass.active||jump)storyUntil=clock+5.8
}
function showNotebook(){
 const info=$('info');info.hidden=!info.hidden
 if(info.hidden)return
 $('memory').hidden=true
 const place={now:'Meridian Works',home:'Meridian Viaduct',past:'Foundation well',future:'Survey station'}
 $('folioYear').textContent=dates[S.era].slice(-4)
 $('edition').textContent=place[S.era]+' · Passage '+(S.cycle+1)
 $('imprint').setAttribute('aria-hidden','false')
 $('imprint').setAttribute('aria-label',dates[S.era])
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
