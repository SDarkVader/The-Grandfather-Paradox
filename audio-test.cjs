// Node-only Web Audio graph tests. No sound device, browser or network needed.
const assert=require('node:assert/strict')
const buffers=[],params=[],listeners={},scheduled=[],sources=[]
let ctx,contextCount=0,waiting,firstBlocked=true
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function param(value=0){
 const p={value,calls:0,setTargetAtTime(next,when,time){
  assert(Number.isFinite(next)&&when>=0&&time>0)
  this.value=next;this.calls++
 }}
 params.push(p)
 return p
}
function node(init={}){
 return {outputs:[],connect(next){assert(next.connect);this.outputs.push(next);return next},disconnect(){this.outputs=[]},...init}
}
class FakeContext{
 constructor(){
  ctx=this;contextCount++
  this.currentTime=0;this.sampleRate=48000;this.destination=node();this.state='suspended'
 }
 createGain(){return node({gain:param(1)})}
 createStereoPanner(){return node({pan:param()})}
 createBiquadFilter(){return node({frequency:param(),Q:param(),gain:param()})}
 createWaveShaper(){return node()}
 createConvolver(){return node()}
 createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
 createBuffer(count,length,sr){
  const a=Array.from({length:count},()=>new Float32Array(length))
  buffers.push(a)
  return {duration:length/sr,getChannelData:i=>a[i]}
 }
 createBufferSource(){
  return node({start(time=0){
   this.started=time
   assert(this.buffer&&this.outputs.length)
   sources.push(this)
  },stop(time=0){this.stopped=time},playbackRate:param(1)})
 }
 async resume(){
  // Mobile pointer down can leave resume pending until a trusted touch end.
  if(firstBlocked){firstBlocked=false;return new Promise(done=>waiting=done)}
  this.state='running'
  waiting?.()
 }
 async suspend(){this.state='suspended'}
}
global.document={hidden:false,addEventListener:(name,fn)=>listeners[name]=fn}
global.window={
 AudioContext:FakeContext,
 navigator:{audioSession:{type:'auto'}},
 addEventListener:(name,fn)=>listeners[name]=fn,
 requestIdleCallback:fn=>scheduled.push(fn)
}
window.podContacts={}
for(const id of ['keeper','seal']){
 const raw=require('node:fs').readFileSync(__dirname+'/audio/'+id+'.wav')
 window.podContacts[id]=raw.subarray(raw.indexOf('data')+8).toString('base64')
}
require('./audio.js')
const a=window.WorksSound
function connected(o){
 return o===ctx.destination||o.outputs.some(connected)
}
function mobileBand(data){
 // Approximate energy in a small speaker's passband with two one-pole filters.
 let low=0,high=0,power=0
 const count=Math.min(data.length,12000)
 for(let i=0;i<count;i++){
  low+=.081*(data[i]-low);high+=.66*(data[i]-high)
  power+=(high-low)**2
 }
 return Math.sqrt(power/count)
}
function refresh(state={},interval=.5){
 ctx.currentTime+=interval
 a.update(interval,{eye:[0,2.5,7],forward:[0,0,-1],...state})
}
async function test(){
 assert(!a.isActive())
 a.play('latch',0);a.update(.016,{})
 assert.equal(contextCount,0)
 console.time('First gesture')
 const pending=a.unlock()
 assert(!a.isActive())
 assert.equal(sources.length,1,'start the opening sound in the gesture handler')
 assert(sources[0].loop,'starting playback must not trigger a one-shot impact')
 assert(connected(sources[0]),'the opening sound reaches the speakers')
 assert.equal(window.navigator.audioSession.type,'playback')
 assert(await a.unlock())
 assert(await pending)
 assert(await a.unlock())
 assert.equal(contextCount,1)
 assert.equal(sources.length,1,'consecutive gestures must not replay the entrance')
 console.timeEnd('First gesture')
 const band=mobileBand(sources[0].buffer.getChannelData(0))
 assert(band>.017,'entrance must contain audible midrange')
 console.log('Entrance midrange RMS',band.toFixed(3))
 console.time('Deferred beds')
 while(scheduled.length)scheduled.shift()()
 console.timeEnd('Deferred beds')
 const firstPass=sources.length
 a.play('transit',1)
 const voices=sources.slice(firstPass)
 assert(voices.length>4&&voices.every(connected),'Transfer layers must reach the mix')
 assert(voices.some(v=>v.started>ctx.currentTime+4),'Missing upper bearing contact')
 assert(voices.some(v=>v.loop&&v.stopped>ctx.currentTime+8),'Missing race tail')
 ctx.currentTime+=2.75
 a.play('transitStop',1)
 assert(voices.every(v=>v.stopped>=ctx.currentTime&&v.stopped<ctx.currentTime+.12),
   'Skipping the rail pass left a scheduled voice behind')
 assert(!sources[0].stopped,'Cancelling a shot stopped the room')
 console.log('Transfer contact, race tail and interruption verified')

 // The three structural events have different contact patterns. Ensure
 // they can be cancelled mid-stroke, including scheduled yoke release.
 const trigger=(name)=>{
   const first=sources.length
   a.play(name,name==='cradle'?3:4)
   const cue=sources.slice(first)
   assert(cue.length&&cue.every(connected),name+' did not reach the listener')
   return cue
 }
 const earlyStop=voices=>voices.every(src=>src.stopped>ctx.currentTime&&src.stopped<ctx.currentTime+.12)
 const cradle=trigger('cradle')
 assert(cradle.some(v=>v.loop&&v.stopped>=ctx.currentTime+3),'No overhead retraction')
 refresh()
 const hooks=trigger('interlock')
 assert(earlyStop(cradle),'Wire continued to run into interlock')
 const dogs=hooks.filter(v=>v.started<ctx.currentTime+1.4)
 assert.equal(dogs.length,6)
 for(let i=0;i<dogs.length;i+=2){
  const pans=dogs.slice(i,i+2).map(src=>src.outputs[0].outputs[0].pan.value)
  assert(pans[0]<0&&pans[1]>0,'The paired hooks closed on the same side')
 }
 refresh()
 a.play('podStop',4)
 assert(earlyStop(hooks),'Skipping left scheduled cam contacts')
 const seal=trigger('pressureSeal')
 assert(seal.some(v=>v.started>=ctx.currentTime+2.9),'Missing yoke release')
 assert.equal(seal.filter(v=>v.started<ctx.currentTime+1.5).length,3)
 refresh()
 listeners.blur()
 assert(earlyStop(seal),'Backgrounded yoke still audible')
 assert(!sources[0].stopped)
 console.log('Cradle release, opposed hooks, pressure seal and interruption verified')

 for(const name of ['keeper','seal']){
  refresh()
  a.play(name,4)
  const first=sources.at(-1)
  assert.equal(first.buffer.duration,Buffer.from(window.podContacts[name],'base64').length/48000)
  assert(mobileBand(first.buffer.getChannelData(0))>.01)
  refresh();a.play(name,4)
  assert.equal(first.buffer,sources.at(-1).buffer)
 }
 const loops=sources.filter(o=>o.loop&&o.stopped===undefined)
 assert.equal(loops.length,16)
 for(const src of loops)assert(connected(src))
 // Source -> startup fade -> live level. Order follows loop definitions.
 const gain=i=>loops[i].outputs[0].outputs[0].gain.value
 const active={flow:1,heat:1,power:1,wind:1,spin:1,clutch:1,pour:1,roll:1,beam:true,field:2}
 const machines=[3,4,5,6,7,8,9]
 refresh(active)
 assert(machines.every(i=>gain(i)>0))
 for(const era of ['future','solar','past']){
  a.era(era)
  refresh({...active,tide:1})
  assert(machines.every(i=>gain(i)===0),era+' must silence old machinery')
  if(era==='solar'){
   const before=gain(14)
   assert(before>0&&gain(12)===0&&gain(1)===0)
   refresh({...active,shadeFit:true,cellFit:true})
   assert(gain(14)<before,'shade should reduce resonant skin noise')
  }
  if(era==='future'){
   assert(gain(12)>0&&gain(14)===0)
   refresh({...active,beam:false})
   assert.equal(gain(12),0,'no live diaphragm while unpowered')
   refresh({walking:true})
   const beds=[0,1,15]
   const moving=beds.map(gain)
   assert(moving.every(v=>v>0))
   refresh({archive:true,tide:1,beam:true})
   assert(loops.every((_,i)=>gain(i)===0),'Archive beds still active')
   refresh({walking:true})
   assert.deepEqual(beds.map(gain),moving)
   refresh({},8)
   assert(beds.every(i=>gain(i)===0))
   console.log('Air, surf, shimmer gains',moving.map(n=>n.toFixed(4)).join('/'),'→ zero on inspection and idle, restored on movement')
  }
 }
 a.era('home');refresh({...active,railX:-4,train:1});assert(gain(10)>0&&machines.every(i=>gain(i)===0),'train should replace factory noises')
 const trainBase=gain(10),airBase=gain(0)
 refresh({train:1,bridgeLoad:1})
 assert(gain(10)>trainBase,'deck flex must reinforce the passing train')
 refresh({passage:1})
 assert(gain(0)>airBase&&gain(10)===0,'flash swells air without restarting the train')
 refresh({})
 assert.equal(gain(0),airBase)
 const actions=['click','ratchet','grind','hiss','strike','latch','heavy','chime','gear','pour','step','crack','horn','bell']
 const steps=new Set()
 for(const era of ['now','future','solar','past','home']){
  a.era(era)
  refresh({tide:1,walking:true})
  steps.add(sources.at(-1).buffer)
  for(let i=0;i<125;i++){
   const n=i%65/65
   refresh({field:n*2,roll:n,railX:n*15-7.5,train:n,clutch:n*1.56,beam:true,tide:n,eye:[n,2,-2],forward:[n,.2,-1],flow:1-n,power:n,wind:n,heat:1,pour:n,spin:n,walking:true,focus:i%6-1},1/60)
   a.play(actions[i%actions.length],i%6,n)
  }
  for(let index=-1;index<6;index++)for(const name of actions){
   refresh({eye:{x:0,y:3,z:-1},forward:{x:0,y:0,z:-1},field:.67,roll:.91,spin:1,clutch:1.52,tide:1})
   a.play(name,index,1)
  }
 }
 assert(steps.size>=4)
 let memory=0
 for(const channel of buffers.flat()){
  let peak=0,power=0
  memory+=channel.length*4
  for(const v of channel){assert(Number.isFinite(v));peak=Math.max(Math.abs(v),peak);power+=v*v}
  assert(peak>0&&peak<1&&power>0&&Math.sqrt(power/channel.length)<.5)
 }
 console.log('Five eras validated, sample buffers',buffers.length,'memory MB',(memory/1e6).toFixed(2))
 for(const src of sources)src.onended?.()
 document.hidden=true;listeners.visibilitychange()
 assert(!a.isActive())
 await sleep(210);assert.equal(ctx.state,'suspended')
 document.hidden=false;listeners.visibilitychange()
 await sleep(15);assert(a.isActive())
 ctx.state='interrupted'
 assert(!a.isActive())
 assert(await a.unlock())
 assert.equal(contextCount,1)
 assert(!a.mute())
 await sleep(185)
 listeners.focus()
 assert(!a.isActive(),'user mute must survive refocus')
 assert.equal(ctx.state,'suspended')
 const countBeforeResume=sources.length
 assert(await a.toggle())
 assert.equal(sources.length,countBeforeResume,'resuming must not replay an entry impact')
 assert(!await a.toggle())
 assert(await a.unlock())
 ctx.state='closed'
 assert(await a.unlock(),'a discarded audio session can be recreated')
 assert.equal(contextCount,2)
 assert.equal(ctx.state,'running')
 console.log('OK',sources.length,'playbacks,',params.reduce((n,q)=>n+q.calls,0),'parameter changes')
}
test().catch(e=>{console.error(e);process.exitCode=1})
