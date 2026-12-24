const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
p.setDefaultTimeout(25000)
const errors=[];p.on('pageerror',e=>errors.push(e.stack))
await p.addInitScript(()=>{
 Object.defineProperty(navigator,'standalone',{value:true})
 screen.orientation.lock=async mode=>{window.requested=mode;throw Error('Unavailable')}
 if(window!==top)window.requestAnimationFrame=()=>0
})
await p.route('http://127.0.0.1:43993/**',r=>r.fulfill({path:process.cwd()+'/index.html',contentType:'text/html'}));await p.goto('http://127.0.0.1:43993/')
assert.equal(await p.evaluate(()=>window.requested),'landscape')
await p.locator('#play').tap()
await p.waitForTimeout(350)
assert(await p.getByText('Start at the workbench',{exact:true}).isVisible())
await p.getByText('Start at the workbench',{exact:true}).tap()
await p.locator('#loading').waitFor({state:'hidden',timeout:90000})
const f=p.frames()[1]
console.log(await f.evaluate('[innerWidth,innerHeight,sightline().label]'))
assert(await f.evaluate('innerWidth>innerHeight'))
const tap=async sel=>{let [x,y]=await f.locator(sel).evaluate(n=>{let r=n.getBoundingClientRect();return [innerHeight-r.y-r.height/2,r.x+r.width/2]});await p.touchscreen.tap(x,y)}
await tap('#notes')
await f.locator('#info').waitFor()
assert(await f.evaluate('document.getElementById("info").offsetWidth===innerWidth'))
await tap('[data-leaf=reports]')
assert(await f.locator('#reports').isVisible())
await tap('[data-leaf=entries]');assert(await f.locator('#entries').isVisible());await tap('[data-leaf=entry]');assert(await f.locator('#entry').isVisible())
await tap('#close')
assert(await f.locator('#info').isHidden())
await p.setViewportSize({width:844,height:390})
await f.locator('#marks').tap()
assert(await f.evaluate('!bearingName.hidden&&cueMark.hidden'))
assert.deepEqual(errors,[])
console.log('Installed fallback, rotated touch, journal and station cue passed')
}finally{await b.close()}
})()
