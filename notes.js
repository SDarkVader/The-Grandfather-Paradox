"use strict"
const dates={now:'1890',future:'2140',past:'1847',home:'NOW  /  2026'}
const opening='1890. Father’s workshop. If I can rebuild his pod, I can get back before she reaches the bridge.'
// One page for the present moment. No build history or instrument readouts.
function logEntry(){
 if(S.era==='home'){
   if(!S.witnessed)return 'She said she’d hold the boat up to the window. I can see every window from here. I’m afraid to count them.'
   return S.outcome==='saved'?'03:18. “Dad? We’re across.” I can hear her folding the ticket. I had forgotten that sound.':'I kept the phone at my ear until my hand went numb. A man on the platform asked if I was waiting for someone.'
 }
 if(S.era==='future')return S.evidence?'Three seconds of her voice. I played them until the words ran together. I miss the little intake of breath just before she says Dad.':'For a moment I saw her in the glass. I turned round before I realised whose eyes she’d inherited.'
 if(S.era==='past')return 'The cold comes up through the soles of my boots. From here I can see the bank where Father will build the works. There’s a tree growing where his desk should be.'
 if(S.boarded)return 'The seat is still too big for me. Father used to fold his coat behind my back.'
 if(S.cycle)return 'I came back with my hand still cupped around the place where the phone had been.'
 if(S.dock||S.canopyFit)return 'I’ve put my thumb through the paper where I drew the carriage. She used to do that, rubbing out the same line over and over.'
 if(S.cast||S.seatEarned||S.keelEarned)return 'There’s a mug on the windowsill with the handle glued back on. I broke it when I was nine. I thought he’d thrown it away.'
 return opening
}
function letter(){
 if(S.era==='home'&&S.witnessed&&S.outcome==='saved')return 'You asked why I was crying. I told you it was the wind on the platform. You let me get away with it.'
 if(S.era==='future')return 'I wonder what you would make of this place. You always wanted to know what a city sounded like after the last person went home.'
 if(S.era==='past')return 'You once asked if a river remembers the shape of a boat. I wish I’d asked you what you thought.'
 return 'You left your paper boat in my coat. I found it on the train home, flattened between the lining and my ticket. I spent the whole journey trying to get the bow right.'
}
function destination(){
 if(S.era!=='future')return null
 if(S.evidence)return ['Return field',0,1]
 if(!S.beamPower)return ['Beam relay',5.35,6.74]
 if(inFlood()&&!S.futureDry)return ['Siphon',-5.68,6.74]
 if(inFlood()&&!S.datumPlug)return ['Siphon',-5.68,6.74]
 if(inSolar()&&(!S.shadeFit||!S.wick))return ['Sun shield',5.35,-3.58]
 if(inSolar()&&!S.cellFit)return ['Thermal cell',inFlood()?5.35:-5.52,6.67]
 return ['Fracture archive',-5.35,-4.1]
}
let priorStory='',storyUntil=0
function annotations(){
 const a=destination()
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
   if(S.cast&&!driven())return say('unloaded','The wheel is still turning, but the pump has fallen silent. The gauges have shifted.')
   if(S.fabricated)return say('head','The whole room smells of hot oil.')
   if(assemblyOpen()){
     return say('bed'+S.cycle,S.cycle?'Her voice is fading. I can still hear the train.':'Father stood here once. His hands left dark patches on the brass.')
   }
   if(S.canopyFit)return say('roof','The seal held. The hands above the roof have let go.')
   if(S.shellFit)return say('sill','The hull took its own weight. I felt the last bolt go home through the soles of my boots.')
   if(S.dock)return say('dock','The sling is clear. Both shoulders are riding the same bridge.')
   if(S.seatEarned)return say('seat','The grip came free. It bears the mark of the pilot’s cradle.')
   if(S.cast)return say('cast','The bronze has cooled. Father used a ring like this to steady the drive.')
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
 const carried=[S.wick===1&&'capillary comb',S.datumPlug===1&&'pressure recorder',S.castCollected&&!S.rimLoaded&&!S.ringTrue&&'cast rim',S.rimTaken&&!S.ringTrue&&'trued ring',S.haulDog===1&&'ratchet pawl',S.brakeCam===1&&'brake eccentric'].filter(Boolean)
 $('log').textContent=logEntry()+(carried.length?' · Carrying '+carried.join(' and '):'')
 $('entries').textContent=letter()
 for(const button of document.querySelectorAll('#leaves [data-leaf]'))button.onclick=()=>openLeaf(button.dataset.leaf)
 openLeaf('entry')
 $('close').focus()
}
