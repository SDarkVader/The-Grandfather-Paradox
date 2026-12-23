// Render the actual synthesis graph. Suspend offline rendering on each cue
// so that sources, release tails and listener updates use the audio clock.
const fs=require('fs'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage()
 const js=fs.readFileSync(__dirname+'/audio.js','utf8')
 .replace('if(window.requestIdleCallback)window.requestIdleCallback(start,{timeout:delay+165})','if(true)start()')
 .replace('let sound, enabled=false','window.createMix=(c)=>{enabled=true;sound=engine(c);sound.setVolume(true);return sound};let sound, enabled=false')
 await p.addScriptTag({content:js})
 const result=await p.evaluate(async()=>{
  const rate=44100,ctx=new OfflineAudioContext(2,rate*27,rate),audio=window.createMix(ctx)
  audio.update(0,{eye:[0,1.68,6.9],forward:[0,0,-1]})
  const events=[[.5,'step',-1,.51],[1.02,'step',-1,.55],[1.63,'strike',0,.76],[2.24,'strike',0,.61],[2.66,'heavy',0,.95],[3.45,'latch',0,.79],
   [4.2,'gear',1,.49],[4.96,'latch',1,.66],[5.48,'click',5,.47],[6.66,'strike',5,.61],[7.93,'chime',5,.82],[8.8,'heavy',4,.84],
   [9.06,'click',4,.64],[9.4,'latch',4,.72],[11.34,'heavy',4,1],[12.9,'step',-1,.91],[13.51,'step',-1,.74],[14,'chime',2,.81],
   [14.64,'click',0,.72],[15.54,'latch',0,.62],[16.8,'chime',0,.87],[18.7,'strike',0,1],[18.8,'crack',0,.84],[19.36,'hiss',0,.76],[20.01,'latch',0,.84]]
  events.push([21.3,'step',-1,.8],[21.83,'step',-1,.75],[22.3,'latch',2,.94],[22.91,'grind',2,.76],[23.42,'latch',2,.94],[24.1,'chime',2,.88],[25.31,'chime',0,.94])
  for(let i=1;i<270;i++){
    ctx.suspend(i/10).then(async()=>{
      const t=i/10
      if(i===120)WorksSound.era('future')
      if(i===173)WorksSound.era('past')
      if(i===209)WorksSound.era('solar')
      const focus=t<4?0:t<5.4?1:t<8.6?5:t<12?4:t<14.4||t>=20.9&&t<24.3?2:0
      const eye=focus===0&&(t>24.2||t>14&&t<17.3)?[-5.62,1.68,3.6]:[[-5,2,-1],[5.9,2,3],[4,2,-1],[],[0,2,3],[-6,2,5]][focus]
      audio.update(.1,{eye,forward:[0,0,eye[2]>0&&focus!==4?1:-1],focus,shadeFit:t>24.1,cellFit:t>25.3,flow:t>2.7?.78:0,power:t>3.5?1:0,heat:t>4?.9:.25,
       roll:t>5.45&&t<8?1.67*Math.abs(Math.sin(2.66*(t-5.45))):0,spin:t>9&&t<12?(t-9)*.35:0,clutch:t>9.5&&t<12?(t-9.5)*.53:0,
       field:t>14.7&&t<16.7?Math.abs(Math.sin(2.5*t)):0,tide:Math.min(1,Math.max(0,(17-t)*.5)),beam:t>=14&&t<17.3})
      while(events[0]?.[0]<=t)audio.play(...events.shift().slice(1))
      if(i===263)audio.setVolume(false)
      if(i===266)audio.setVolume(true)
      await ctx.resume()
    })
  }
  const data=await ctx.startRendering(),a=data.getChannelData(0),b=data.getChannelData(1)
  function db(from,to){
    const lo=Math.round(from*rate),hi=Math.round(to*rate)
    let sum=0
    for(let j=lo;j<hi;j++)sum+=a[j]**2+b[j]**2
    return 10*Math.log10(sum/(2*(hi-lo))+1e-12)
  }
  const pcm=new Int16Array(a.length*2)
  let peak=0,sum=0,stereo=0
  for(let i=0;i<a.length;i++){
    peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]))
    sum+=a[i]**2+b[i]**2;stereo+=(a[i]-b[i])**2
    pcm[i*2]=Math.round(a[i]*32767);pcm[2*i+1]=Math.round(b[i]*32767)
  }
  let raw='',u=new Uint8Array(pcm.buffer)
  for(let j=0;j<u.length;j+=32768)raw+=String.fromCharCode(...u.subarray(j,j+32768))
  return {startDB:[db(0,.05),db(.24,.40)],resumeDB:[db(26.6,26.65),db(26.84,26.99)],peak, rms: Math.sqrt(sum/(2*a.length)),stereo:Math.sqrt(stereo/a.length),bytes:btoa(raw)}
 })
 const {bytes,...stats}=result
 console.log(stats)
 for(const [initial,settled] of [stats.startDB,stats.resumeDB]){
   if(!(initial>-115&&settled-initial>6))throw Error('Missing or abrupt onset')
 }
 if(!(stats.peak>0&&stats.peak<1&&stats.stereo>0))throw Error('Stereo render failed')
 fs.writeFileSync('/tmp/meridian5.pcm',Buffer.from(bytes,'base64'))
 }finally{await b.close()}
})()
