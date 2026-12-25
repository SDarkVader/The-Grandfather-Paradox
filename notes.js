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
   return faultReport(S.incident)+' The recorder kept a trace of the crossing.'
 }
 if(S.era==='future'){
   if(S.evidence)return faultReport(S.incident)+' The central field has taken the imprint of her last call.'
   if(window.salvaged())return 'The bridge survived as a survey etched in glass. Three instruments heard the crossing. The wavefronts have one point in common.'
   if(!S.beamPower)return 'The signal clock has lost both light paths. The beam relay is on the south-east wall.'
   if(inFlood()&&!S.futureDry)return 'Salt marks on the oldest pier. The transfer membrane in the south-west bay still has power. There is water in the receiver.'
   return S.shadeFit?'The thermal wick has boiled dry. The bead will follow its field if it can keep up.':'The relay caught fire. The sun shield has torn across its folds. Hot triangles pull against the seam.'
 }
 if(S.era==='past')return S.pastFixed?'The lamp is on the sill. I can reach the carriage.':'Water from the ruptured relay has broken through to 1847. My return route lies under the ice.'
 if(S.coreFit)return 'The engine is aboard. The pilot’s station is lit.'
 if(S.cycle)return 'The drum still carries the dotted traces from the last crossing. I copied the readings into the crossing record.'
 if(S.fabricated)return 'The bearing bed is seated. Father’s three pens are still above the drum.'
 if(S.locked&&S.receiverCount===2)return 'Something shifted inside the mirror housing when the second port caught the light.'
 if(S.locked)return 'The silver mirror has come free at the transit instrument.'
 if(S.seatEarned&&!S.seatFit&&S.used.seatGrip)return 'The transit instrument carries the same stamp as the pilot’s cradle.'
 if(S.dock&&!S.stuck[0])return 'The hull has reached the assembly pit. Two empty shoulders flank the rear frame.'
 if(S.boundShoe)return 'The hull is under strain. I can hear the runners creaking in the assembly pit.'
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
       ?say('safe','Chapter I complete  ·  03:18  “Dad? We’re across. I’ve still got the boat.”')
       :say('slip','The line went dead again. Something stirred inside the recorder.')
     if(window.crossingBeat===2)return say('impact',S.outcome==='saved'?'One bell. I can still hear her breathing.':S.incident.wet?'The pier went first. I heard the stone crack through her phone.':S.incident.hot?'The relay window went orange. Then the line went quiet.':'Two bells. Both trains were cleared onto the same span.')
     if(window.crossingBeat===1)return say('voice','“Dad, can you see me? First carriage. Look for the boat.”')
     return say('brake','Three seconds before her call cuts out. The service pier is frozen in time.')
   }
   if(S.era==='past')return S.pastFixed?say('well','The well has emptied. Its lamp is shining on the pod.'):S.lampRaft>.96?say('lamp','The lamp is safe on the sill. The well is still full.'):S.iceSplit?say('break','Water under the ice. There’s a light below the surface.'):say('ice','1847. The water from the burnt return froze here, years before Father built the works.')
   if(a){
     if(S.evidence&&S.negative?.instrument==='known')return say('recognised'+S.cycle,'The archive recognises the signal. '+faultReport(S.incident))
     if(S.evidence)return say('read','I have the last three seconds of her call. The field in the middle of the hall leads back to it.')
     if(window.salvaged()){
       const stage=S.negative?.stage||0
       const key=S.negative?.instrument
       if(key==='shock')return say(key,'The bridge remembers the load. Even the centre pier is moving under her train.')
       if(key==='heat')return say(key,'The relay glass fused. Three separate signals went in. The colours came out in the wrong places.')
       if(key==='drift')return say(key,'Her train is crossing in both directions. Only one section of track is empty.')
       if(S.negative?.plates)return say('comparison','The violet trace is the crossing I remember. The green one is the crossing I just built. Both carry her train.')
       return say('survey'+stage,stage===2?'Her voice is caught in the probe. The reader below the glass is empty.':stage===1?'Three echoes of the same bell. Where they meet is the instant she called.':'The survey glass survived. That’s her bridge, before the arches shifted.')
     }
     return say(a[0],({
       'Beam relay':'2140. Two trains took the same signal. The broken light paths end at the relay.',
       Siphon:'The pier cracked under load. Water has reached the records. The siphon can clear it.',
       'Sun shield':'Relay heat tore the sun shield. I can see daylight through the seam.',
       'Thermal cell':'The seam is holding. One drop of coolant has to reach the wick.'
     })[a[0]])
   }
   if(S.boarded)return say('pilot','Her train is still two centuries away. The instruments at the helm are waking up.')
   if(S.coreFit)return say('carriage','The drive is under the keel. I can get into the pilot seat now.')
   if(S.fabricated)return S.hubTravel>.95?say('governed','The pens have traced the load. The engine is still on the test stand.'):say('head','The press has seated the weights. The engine head has come forward.')
   if(assemblyOpen()){
     if(S.slugL!==S.slugR)return say('balance','One side falls harder. I can feel the vibration through the bed.')
     const prior=S.records.find(r=>r.witnessed&&r.outcome!=='saved'&&r.parts.every((v,i)=>v===[S.slugL,S.springSeat,S.coolingPath][i]))
     if(prior)return say('repeat'+prior.cycle,'I’ve already tried this engine. '+faultReport(prior))
     if(old)return say('refit'+S.cycle,faultReport(old))
     return say('bed','Father used this engine to test the bridge. The weights I fit here will set the load on her train.')
   }
   if(S.canopyFit)return say('roof','The seal held. The hands above the roof have let go.')
   if(S.shellFit)return say('sill','The hull is carrying its own weight. The roof can come down.')
   if(S.dock)return say('dock','The sling is clear. Both shoulders are riding the same bridge.')
   if(S.seatEarned)return say('seat','The grip came free. It bears the mark of the pilot’s cradle.')
   if(S.cast)return say('cast','The casting has reached the journal bench. Father used this ring to steady the drive.')
   if(S.keelEarned)return say('keel','Pressure lifted the keel. That’s the first piece of my way back to her.')
   if(S.weight)return say('weight','The cup took the load. I heard the canopy counterweight drop beside the pod.')
   return say('start',opening)
 }
 const [key,line]=moment(),m=$('memory')
 if(key!==priorStory){
   priorStory=key;storyUntil=clock+(key==='safe'?Infinity:6.5)
   m.textContent=line||''
   m.style.opacity='0'
 }
 const remaining=storyUntil-clock
 m.hidden=!line||remaining<=0||!!releaseView||transitPass.active||!!drag||!!jump||!$('info').hidden
 if(!m.hidden)m.style.opacity=String(Math.min(1,remaining*2,Number(m.style.opacity||0)+.09))
 else if(releaseView||transitPass.active||jump)storyUntil=clock+5.8
}
function openLeaf(id){
 for(const button of document.querySelectorAll('#leaves [data-leaf]')){
   const active=button.dataset.leaf===id
   button.setAttribute('aria-pressed',String(active))
   $(button.dataset.leaf).hidden=!active
 }
 $('paper').scrollTop=0
}
function closeBook(){
 $('info').hidden=true;last=performance.now();$('notes').focus()
}
function showNotebook(){
 if(drag||pinch||jump)return
 dismissSight();keys={};stick=[0,0];walkTo=null

 const info=$('info');info.hidden=!info.hidden
 if(info.hidden)return
 $('memory').hidden=true
 const place={now:'Meridian Works',home:'Meridian Viaduct',past:'Foundation well',future:'Survey station'}
 $('folioYear').textContent=dates[S.era].slice(-4)
 $('placeName').textContent=place[S.era]
 $('edition').textContent='Passage '+(S.cycle+1)+'  /  '+dates[S.era]
 $('imprint').setAttribute('aria-hidden','false')
 $('imprint').setAttribute('aria-label',dates[S.era])
 const carried=[S.haulDog===1&&'ratchet pawl',S.brakeCam===1&&'brake eccentric'].filter(Boolean)
 $('log').textContent=logEntry()+(carried.length?' · Carrying '+carried.join(' and '):'')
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
 if(!evidence)$('reports').textContent='No crossings recorded yet.'
 for(const button of document.querySelectorAll('#leaves [data-leaf]'))button.onclick=()=>openLeaf(button.dataset.leaf)
 openLeaf('entry')
 $('close').focus()
}
