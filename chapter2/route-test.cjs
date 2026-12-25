'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const env = {pi:Math.PI, init(){}, S:{}, window:{}}
vm.runInNewContext(fs.readFileSync(__dirname+'/../chronology.js','utf8'), env)
const plan = require('./route.cjs').createPlanner(env.predictBuild)
const routes = new Set()
let accepted = 0, rejected = 0, invalid = 0
function reject(state) {
  const before = JSON.stringify(state)
  assert.equal(plan(state),null)
  assert.equal(JSON.stringify(state),before)
  invalid++
}
for (const bad of [null, undefined, {}, []]) reject(bad)
for (let i=0; i<27; i++) {
  const massRadius = Math.floor(i/9), springSeat = Math.floor(i/3)%3, coolingPath = i%3
  const incident = structuredClone(env.predictBuild(massRadius,springSeat,coolingPath))
  const record = {...structuredClone(incident), witnessed:true, cycle:0}
  const state = {era:'home', evidence:true, witnessed:true, cycle:0, outcome:incident.outcome,
    massRadius, springSeat, coolingPath, incident, records:[record]}
  const before = JSON.stringify(state)
  const snapshot = plan(state)
  assert.equal(JSON.stringify(state),before)
  if (incident.outcome !== 'saved') {
    assert.equal(snapshot,null)
    state.outcome = record.outcome = incident.outcome = 'saved'
    reject(state)
    rejected++
    continue
  }
  accepted++
  assert.equal(snapshot.routeVersion,1)
  routes.add(snapshot.routeId)
  assert.deepEqual(plan(JSON.parse(before)),snapshot)
  assert.deepEqual(JSON.parse(JSON.stringify(snapshot)),snapshot)
  const restored = structuredClone(state)
  restored.incident.cycle = 0
  assert.deepEqual(plan(restored),snapshot)
  snapshot.sourceBuild.parts[0]++
  assert.equal(JSON.stringify(state),before)
  const edits = [
    s=>s.era='now', s=>s.evidence=false, s=>s.witnessed=false, s=>s.outcome='fire',
    s=>s.cycle++, s=>s.incident.cycle=1, s=>s.records=[], s=>s.records[0].witnessed=false,
    s=>s.records.push({...s.records[0],cycle:2}), s=>s.records[0].parts.pop(),
    s=>s.incident.parts[1]++, s=>s.massRadius=-1, s=>s.coolingPath=3, s=>s.springSeat=.5,
    s=>s.incident=null, s=>s.incident.outcome='fire', s=>s.records[0].outcome='fire'
  ]
  for (const edit of edits) {
    const copy = structuredClone(state)
    edit(copy)
    reject(copy)
  }
  for (const key of ['shock','heat','drift']) {
    for (const value of [NaN,Infinity,0,-1,'1',null,record[key]+1e-6]) {
      for (const where of ['incident','record']) {
        const copy = structuredClone(state)
        ;(where==='incident' ? copy.incident : copy.records[0])[key] = value
        reject(copy)
      }
    }
  }
}
assert.deepEqual(routes,new Set(['WH','SH','FL']))
assert.equal(accepted,3)
assert.equal(rejected,24)
console.log({accepted,rejected,destinations:routes.size,invalid})
