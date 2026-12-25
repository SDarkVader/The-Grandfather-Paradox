'use strict'
// Per-station air and contact voices. The gallery owns the final fader.
function mechanismAudio(ctx,output){
 const buf=ctx.createBuffer(1,48000,24000),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
 const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
 filter.type='bandpass';filter.Q.value=.84;air.buffer=buf;air.loop=true
 level.gain.value=0;air.connect(filter).connect(level).connect(output);air.start()
 let next=0,last=-1
 return {
  airflow(frequency,amp){
   const now=ctx.currentTime
   if(now<next&&amp!==0||amp===0&&last===0)return
   last=amp;next=now+.045
   level.gain.setTargetAtTime(amp,now,.045)
   filter.frequency.setTargetAtTime(frequency,now,.067)
  },
  knock(f,amp,len=.14,ratio=.65){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
   o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*ratio,t+len)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.006)
   g.gain.exponentialRampToValueAtTime(.00001,t+len)
   o.connect(g).connect(output);o.start(t);o.stop(t+len+.01)
  }
 }
}
