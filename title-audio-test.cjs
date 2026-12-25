const {chromium}=require('playwright'),assert=require('node:assert/strict')
const html=require('fs').readFileSync('index.html','utf8')
;(async()=>{
 for(const mode of ['no-user-gesture-required','document-user-activation-required']){
  const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--autoplay-policy='+mode]})
  try{
   const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
   await p.addInitScript(()=>{
    window.measurements=[]
    const automate=AudioParam.prototype.setTargetAtTime
    window.sparkTargets=[]
    AudioParam.prototype.setTargetAtTime=function(value,time,tau){
     if(tau===.023)sparkTargets.push({phase:performance.now()*.001%7.7,value})
     return automate.call(this,value,time,tau)
    }
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(dest,...args){
     if(dest===this.context.destination){
      const meter=this.context.createAnalyser(),data=new Float32Array(2048)
      connect.call(this,meter)
      const id=setInterval(()=>{
       if(this.context.state==='closed'){clearInterval(id);return}
       meter.getFloatTimeDomainData(data)
       measurements.push({phase:performance.now()*.001%7.7,peak:Math.max(...data.map(Math.abs))})
      },40)
     }
     return connect.call(this,dest,...args)
    }
   })
   await p.route('**/*',r=>r.request().url()==='https://appassets.androidplatform.net/'?r.fulfill({contentType:'text/html',body:html}):r.abort())
   await p.goto('https://appassets.androidplatform.net/')
   if(mode.startsWith('document'))await p.touchscreen.tap(430,122)
   await p.waitForFunction(()=>measurements.some(m=>m.peak>.004))
   await p.waitForTimeout(9200)
   const samples=await p.evaluate(()=>measurements.slice(15))
   const high=arr=>Math.max(...arr.map(m=>m.peak))
   const sparks=high(samples.filter(m=>m.phase<.9)),air=high(samples.filter(m=>m.phase>2))
   console.log(mode,{sparks,air})
   assert(air>.004&&sparks>.004&&Math.max(air,sparks)<.25)
   const targets=await p.evaluate(()=>sparkTargets)
   assert(targets.some(x=>x.value>.04&&x.phase<.85))
   assert(targets.filter(x=>x.phase>1&&x.phase<7.6).every(x=>x.value===0))
  }finally{await b.close()}
 }
})()
