'use strict'
// No navigation, network or personal profile. Exercise actual generated title
// and both same-origin srcdoc station adapters against an in-memory store.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const {library,builds,plan,parentKey}=require('./ledger-fixture.cjs')
const html=fs.readFileSync('dist/Meridian-II-Ledger.html','utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
 try{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,offline:true,viewport:{width:844,height:390}})
  const original=JSON.stringify(library(builds.find(s=>plan(s)?.routeId==='SH')))
  const errors=[]
  let p
  async function start(entries){
   if(p)await p.close()
   p=await ctx.newPage();p.setDefaultTimeout(5500)
   p.on('pageerror',e=>errors.push(e.message))
   await p.evaluate(items=>{
    window.db=new Map(items)
    Object.defineProperty(window,'localStorage',{value:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}})
   },entries)
   await p.setContent(html)
   if(errors.length)throw Error(errors[0])
   await p.locator('#saves').tap()
   await tap('Crossing')
  }
  const tap=text=>p.getByText(text,{exact:true}).tap()
  const chapter=async()=>{await tap('Chapter II · The Sounding House');await tap('Open journeys')}
  const form=async name=>{
   await p.locator('#contents input').fill(name)
   await tap('Keep')
  }
  const book=()=>p.evaluate(()=>JSON.parse([...db.entries()].find(([k])=>k.startsWith('grandfather.meridian.II.1.'))[1]))
  const study=()=>p.frameLocator('iframe')
  const leave=async()=>{
   await study().locator('#back').tap()
   await p.waitForFunction(()=>!document.querySelector('iframe'))
  }
  const bytes=async()=>{
   const entries=await p.evaluate(()=>[...db.entries()])
   assert.equal(new Map(entries).get(parentKey)===original,true)
   return entries
  }
  await start([[parentKey,JSON.stringify(library(builds.find(s=>!plan(s))))]])
  assert.equal(await p.getByText('Chapter II · The Sounding House',{exact:true}).count(),0)
  for(const [route,name] of [['WH','White Horizon'],['FL','The Fold']]){
   const dormant=JSON.stringify(library(builds.find(s=>plan(s)?.routeId===route)))
   await start([[parentKey,dormant]])
   await tap('Chapter II · '+name+' · records only')
   await tap('Preserve crossing record');await form('Silent')
   const child=(await book()).slots[0]
   assert.equal(child.journey.routeId,route)
   assert.deepEqual(child.checkpoint.mechanisms,{})
   assert.equal(await p.locator('iframe').count(),0)
   assert.equal(await p.evaluate(k=>db.get(k),parentKey)===dormant,true)
  }
  console.log('Both dormant destinations offer preservation only')
  await start([[parentKey,original]])
  await chapter()
  assert.equal((await bytes()).length,1)
  await tap('Begin Chapter II');await form('Low tide')
  await tap('Recording archive')
  await study().locator('#journal').waitFor()
  await study().locator('#journal').tap()
  await study().locator('#close').tap()
  assert.equal((await book()).slots[0].checkpoint.location,'SH-02')
  const cdp=await ctx.newCDPSession(p)
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await p.touchscreen.tap(422,154)
  await p.waitForTimeout(860)
  assert(await study().locator('#switch').isVisible())
  const k=(390-16)/3.58
  const x=422-2.1*k,y=195-.62*k
  await send('touchStart',{x,y})
  await send('touchMove',{x:x+16,y})
  await send('touchEnd')
  const dog=(await book()).slots[0].checkpoint.mechanisms['SH-02'].dog
  assert(dog?.travel>0)
  await study().locator('#back').tap()
  await p.waitForTimeout(760)
  await leave()
  console.log('Eligibility, no-write offer, new child and projected archive touch passed')
  await tap('Keep a mark');await form('Lamp')
  await tap('Suspended resonator')
  await study().locator('#back').waitFor()
  const status=await study().locator('output').textContent()
  if(status.includes('WebGL'))console.log('SH–01 rendering blocked; graceful return tested')
  else assert(!status.includes('unavailable'))
  await leave()
  const m=(await book()).slots[0].checkpoint.mechanisms
  assert(m['SH-01'].revision>0&&m['SH-02'].dog.travel===dog.travel)
  await tap('Copy journey');await form('High tide')
  assert.equal((await book()).slots.length,2)
  await tap('Lamp');await tap('Rewind into a copy');await form('Rewind')
  assert.equal((await book()).slots.length,3)
  await tap('Delete journey');await tap('Delete only this journey')
  const saved=await bytes()
  assert.equal(saved.length,2)
  await start(saved)
  await chapter();await tap('Low tide')
  await tap('Recording archive')
  await study().locator('#journal').waitFor()
  assert.equal((await book()).slots[1].checkpoint.mechanisms['SH-02'].dog.travel,dog.travel)
  await leave()
  assert.equal((await bytes()).length,2)
  const before=(await book()).slots[1]
  await p.setViewportSize({width:667,height:320})
  const [dl]=await Promise.all([p.waitForEvent('download'),tap('Export journey')])
  const buffer=fs.readFileSync(await dl.path())
  assert.deepEqual(JSON.parse(buffer).child,before)
  await tap('All journeys')
  const [choose]=await Promise.all([p.waitForEvent('filechooser'),tap('Import journey')])
  await choose.setFiles({name:'backup.json',mimeType:'application/json',buffer})
  await p.getByText('Export journey',{exact:true}).waitFor()
  const restored=(await book()).slots[0]
  assert.deepEqual(restored.checkpoint,before.checkpoint)
  assert.notEqual(restored.id,before.id)
  assert.equal((await bytes()).length,2)
  console.log('Browser download and file import at 667 × 320 passed')
  assert.deepEqual(errors,[])
  console.log('Station handoff, mark, copy, rewind, delete, fresh offline document and unchanged parent passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,280),e.stack.split('\n').filter(x=>x.includes('ledger-browser')).join(' '));process.exitCode=1})
