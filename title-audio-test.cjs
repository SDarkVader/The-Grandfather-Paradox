const {chromium}=require('playwright'),assert=require('node:assert/strict')
const html=require('fs').readFileSync('index.html','utf8')
;(async()=>{
 for(const mode of ['no-user-gesture-required','document-user-activation-required']){
  const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--autoplay-policy='+mode]})
  try{
   const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
   p.on('pageerror',e=>console.error(e))
   await p.addInitScript(()=>{
     const Native=Audio
     window.Audio=function(src){
       const el=new Native(src)
       if(src?.startsWith('data:audio/mpeg'))window.theme=el
       return el
     }
   })
   await p.route('**/*',r=>r.request().url()==='https://appassets.androidplatform.net/'?r.fulfill({contentType:'text/html',body:html}):r.abort())
   await p.goto('https://appassets.androidplatform.net/')
   if(mode.startsWith('document'))await p.touchscreen.tap(430,122)
   await p.waitForFunction(()=>window.theme?.currentTime>1)
   const stats=await p.evaluate(async()=>{
     const data=await (await fetch(theme.src)).arrayBuffer()
     const ctx=new OfflineAudioContext(2,44100,44100)
     const clip=await ctx.decodeAudioData(data)
     const levels=[]
     for(let i=0;i<26;i++){
       const a=clip.getChannelData(0).subarray(i*44100,(i+1)*44100)
       levels.push(Math.sqrt(a.reduce((s,x)=>s+x*x,0)/44100)*theme.volume)
     }
     theme.currentTime=25.85
     return [clip.duration,Math.max(...levels),Math.min(...levels)]
   })
   assert(stats[0]>70&&stats[1]>.01&&stats[1]<.22)
   await p.waitForFunction(()=>theme.currentTime<1)
   await p.locator('#volume').tap();await p.waitForFunction(()=>theme.paused)
   await p.locator('#volume').tap();await p.waitForFunction(()=>!theme.paused)
   console.log('PASS music, reprise and mute',mode,stats)
  }finally{await b.close()}
 }
})()
