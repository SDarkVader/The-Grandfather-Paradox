"use strict";
// 1890. Two eight-kilogram flyweights on a 1.25 kg m² hub. The
// cantilever spring rate varies with inverse free span cubed. The next
// three dimensionless response curves are tuned game models. They express
// reaction load, accumulated relay heating and the delay of the signal.
// The narrow last term is spring / flywheel resonance near the test speed.
function stress(r,s,c){
 const radius=[.18,.29,.40][r],span=[.47,.40,.33][s]
 const inertia=1.25+16*radius**2, j=inertia/2.5956, k=(.40/span)**3
 const shock=.81*Math.sqrt(j*k)*(.94+.062*c**2)
 const heat=(.414+.42*j+.17*(k-1)**2)*(1+.08*c)/(.717+.37*c)
 const drift=.384/j+.284/k+.084*c+.086*Math.sqrt(k)+.20/(1+22*(k/j-1)**2)
 return {radius,span,inertia,shock,heat,drift,wet:shock>1,hot:heat>1,late:drift>1}
}
function predictBuild(m,s,c){
 const a=stress(m,s,c)
 const n=Number(a.wet)+Number(a.hot)+Number(a.late)
 const outcome=n>1?'cascade':a.wet?'collapse':a.hot?'fire':a.late?'collision':'saved'
 return {...a,outcome,parts:[m,s,c]}
}
function currentBuild(){return predictBuild(S.massRadius,S.springSeat,S.coolingPath)}
const assemblyReady=()=>S.shellFit&&S.ringTrue&&S.seatFit&&S.keelFit&&S.canopyFit&&S.visor<.05&&!S.coreFit
const assemblyOpen=()=>S.era==='now'&&assemblyReady()&&!S.fabricated
const inSolar=()=>S.era==='future'&&!!S.incident?.hot
const inFlood=()=>S.era==='future'&&!!S.incident?.wet
const inSignal=()=>S.era==='future'&&!!S.incident?.late
const dryHall=()=>S.era==='future'&&!inFlood()
const restored=()=>S.era==='future'&&window.salvaged()&&S.evidence
const surfaceLevel=()=>inFlood()?(1-S.pastWater)*Math.min(1.06,.59+.88*(S.incident.shock-1)):0
const incidentNames={collapse:'Viaduct lost',fire:'Relay fire',collision:'Signal overrun',cascade:'Cascading failure',saved:'Train clear'}
const componentNames=[['Inner','Mid','Outer'],['Long','Medium','Short'],['Bypass','Single','Double']]
const buildName=a=>a.parts.map((n,j)=>componentNames[j][n]).join(' / ')
const figure=n=>(n*100).toFixed(1)+'%'
const futureInitial=()=>({
 evidence:false,witnessed:false,pastWater:0,returnWater:0,futureDry:false,primed:false,receiver:0,throat:0,fieldL:1.14,fieldR:1.14,
 beamPower:false,mirrorSeat:[0,4,5],mirrorTilt:[-pi/6,pi/2,-pi/4],
 wick:0,datumPlug:0,shadeFit:false,cellFit:false,stitch:0,cellSpills:0,pleats:[[-2.34,0],[-.89,-.63],[-1.48,.47],[.28,-.75],[1.58,-.21],[.83,.62],[2.34,0]]
})
init({cycle:0,records:[],incident:null,outcome:null,fabricated:false,calibrated:{},...futureInitial()})
// Recover saves made with an open hatch behind a completed press.
if(S.era==='now'&&S.fabricated&&!S.coreFit){S.visor=0;S.hubTravel=Math.max(0,S.hubTravel||0)}
// Only a witnessed, flooded crossing on this timeline can carry a pump
// calibration forward. A loose flag from a legacy checkpoint is insufficient.
const pumpRecorded=()=>!!S.calibrated?.pump&&S.records.some(r=>r.wet&&r.witnessed&&r.cycle<S.cycle)
if(S.cellFit)S.wick=2
if(S.evidence||pumpRecorded()||S.negative?.stage>=2)S.datumPlug=2
const archiveReady=()=>window.salvaged()&&(!inFlood()||S.datumPlug===2)
const waterReturned=()=>S.futureDry&&S.pastWater===1&&S.throat===0
if(S.incident?.wet&&['now','future'].includes(S.era)){
 const recorded=S.evidence&&S.records.some(r=>r.wet&&r.cycle===S.cycle)
 if(recorded){
   S.futureDry=true;S.pastWater=1;S.throat=0
 }else{
   // Old saves may contain a latched switch without a matching transfer.
   // A primed column can flow back to equilibrium (.39) but never below it.
   if(!waterReturned())S.futureDry=false
   if(!pumpRecorded()&&S.primed&&S.pastWater<.38){S.primed=false;S.receiver=0}
 }
}
window.salvaged=()=>S.era==='future'&&(!inSignal()||S.beamPower)&&(!inFlood()||waterReturned())&&(!inSolar()||S.cellFit)
window.finishAssembly=()=>{
 if(!assemblyOpen()||![S.massRadius,S.springSeat,S.coolingPath].every(n=>Number.isInteger(n)&&n>=0&&n<=2))return
 S.fabricated=true
 S.trace.push({kind:'fabrication',cycle:S.cycle,parts:currentBuild().parts})
 save()
}
// Records are scoped to the current timeline. Older releases only had the
// survey and, on later passages, double exposure.
function investigation(s){
 const a=s.incident,b=s.records.at(-1)
 if(!b)return 'survey'
 if(s.records.some(r=>r.parts.every((v,i)=>v===a.parts[i])))return 'known'
 const seen=new Set(s.records.map((r,i)=>r.instrument??(i?'plates':'survey')))
 const changes=['shock','heat','drift'].map((key,i)=>({
   key,delta:Math.abs(a[key]-b[key]),cross:(a[key]>1)!==(b[key]>1)
 })).filter(c=>c.delta>1e-7)
 const choices=changes.filter(c=>!seen.has(c.key))
 if(!seen.has('plates')&&changes.length>1)
   choices.push({key:'plates',cross:changes.filter(c=>c.cross).length>=2,delta:changes.reduce((v,c)=>v+c.delta,0)*.54})
 choices.sort((x,y)=>Number(y.cross)-Number(x.cross)||y.delta-x.delta)
 return choices[0]?.key||'known'
}
function commitBuild(){
 if(S.coreFit||!S.fabricated)return
 const build=currentBuild()
 S.incident=build
 S.outcome=S.incident.outcome
 S.coreFit=true;S.coreStroke=.54
 S.trace.push({kind:'engine',cycle:S.cycle,build:S.incident})
 // Previously recovered instruments stay calibrated. The damage is still
 // present in the archive and at the crossing until the actual build changes.
 const cal=S.calibrated,a=S.incident
 S.beamPower=!a.late||!!cal.signal
 if(cal.signal){S.mirrorSeat=[0,1,2];S.mirrorTilt=[pi/6,pi/6,pi/6]}
 if(a.wet&&pumpRecorded()){S.datumPlug=2;S.primed=true;S.receiver=1}
 if(cal.heat&&a.hot){
   S.wick=2;S.stitch=6;S.shadeFit=true;S.cellFit=true
   S.pleats=Array.from({length:7},(_,i)=>[(i-3)*.78,0])
 }
 sfx('heavy',4)
 save()
}
function coveredPassage(){
 const a=S.incident,c=S.calibrated
 return S.era==='now'&&S.coreFit&&a&&investigation(S)==='known'&&
   (!a.wet||pumpRecorded())&&(!a.hot||c.heat)&&(!a.late||c.signal)
}
function recoverClear(){
 const last=S.records.at(-1)
 if(S.era!=='now'||S.coreFit||S.fabricated||!last?.witnessed||last.outcome!=='saved'||
    S.cycle!==last.cycle+1||!last.parts.every((v,i)=>v===currentBuild().parts[i]))return
 Object.assign(S,{era:'home',cycle:last.cycle,incident:{...last},outcome:'saved',
   witnessed:true,evidence:true,coreFit:true,fabricated:true,visor:0,pose:null})
}
window.recordEvidence=()=>{
 if(!archiveReady()||S.evidence)return
 archiveRecord(S.negative?.instrument||"survey")
 save()
}
function archiveRecord(instrument){
 S.evidence=true
 const a=S.incident
 const cal=S.calibrated
 if(a.wet)cal.pump=true
 if(a.hot)cal.heat=true
 if(a.late)cal.signal=true
 S.records.push({...a,instrument,cycle:S.cycle,witnessed:false})
 S.trace.push({kind:'archive',cycle:S.cycle})
}
window.observeNow=()=>{
 if(S.era!=='home'||S.witnessed||!S.evidence)return
 S.witnessed=true
 const record=S.records[S.records.length-1]
 record.witnessed=true
 S.trace.push({kind:'crossing',cycle:S.cycle,outcome:S.outcome})
 save()
 window.storyHost?.crossing?.()
}
window.rebuild=()=>{
 if(S.era!=='home'||!S.witnessed||S.outcome==='saved'||jump)return
 // Water forced through a burnt return manifold has nowhere to go in
 // 1890. Catch it at the original sluice before lifting the old engine.
 eraShift(S.incident.hot&&S.incident.wet&&!S.pastFixed?'past':'now')
}
function backToWorks(){
 S.cycle++
 Object.assign(S,futureInitial(),{fabricated:false,coreFit:false,incident:null,outcome:null,visor:0,
  coreStroke:0,hubTravel:0,coreSpin:0,burst:false,clipY:0,used:{},run:false})
 for(const spec of specs)spec.rewind?.()
}

// Back the carrier out before the ram transfers it. Keep the three settings,
// fitting work and the original record of the crossing for a direct comparison.
function reopenBed(){
 if(S.era!=='now'||!S.fabricated||S.coreFit||jump)return false
 Object.assign(S,{fabricated:false,coreStroke:0,coreSpin:0,hubTravel:0,visor:0})
 if(S.trace.at(-1)?.kind==='fabrication')S.trace.pop()
 specs[window.assemblyIndex].rewind()
 sfx('release',4)
 save()
 return true
}
