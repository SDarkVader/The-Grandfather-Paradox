// Exercise the actual APK asset without Chrome's cache or any network.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const html=require('child_process').execFileSync('unzip',['-p','Meridian.apk','assets/index.html'],{maxBuffer:64000000})
assert(html.equals(require('fs').readFileSync('index.html')))
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
  const origin='https://appassets.androidplatform.net/'
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>r.request().url()===origin?r.fulfill({contentType:'text/html',body:html}):r.abort())
  await p.goto(origin)
  await p.locator('#install').tap()
  await p.getByText('Check for updates',{exact:true}).waitFor()
  await p.locator('#dismiss').tap()
  await p.locator('#play').tap()
  await p.getByText('Begin the story',{exact:true}).tap()
  await p.locator('#loading').waitFor({state:'hidden'})
  const game=p.frames()[1]
  assert(await game.evaluate('!!renderer.getContext()'))
  await p.evaluate(()=>gameUpdateReady())
  await p.waitForTimeout(500)
  assert(!game.isDetached())
  await game.evaluate('window.ext=renderer.getContext().getExtension("WEBGL_lose_context");ext.loseContext()')
  await p.waitForTimeout(500)
  await game.evaluate('ext.restoreContext()')
  await game.waitForFunction('!renderer.getContext().isContextLost()')
  assert.deepEqual(errors,[])
  console.log('Bundled game boot, update during play and restored WebGL passed in Chromium')
 }finally{await browser.close()}
})()
