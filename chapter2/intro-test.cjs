const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:667,height:320},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0})
 await p.setContent(fs.readFileSync('dist/Meridian-V.html','utf8'))
 await p.evaluate('S.premonition=true;frame(last+100)')
 await p.touchscreen.tap(300,160)
 assert(await p.evaluate('S.premonition && dreamTime<1'))
 await p.locator('#skipFilm').tap({timeout:5000})
 assert(await p.evaluate('!S.premonition&&S.sawCrash&&!windowGlass&&$("skipFilm").hidden'))
 assert.deepEqual(errors,[])
 console.log('Opening ignores screen taps and yields to Skip')
 }finally{await b.close()}
})()
