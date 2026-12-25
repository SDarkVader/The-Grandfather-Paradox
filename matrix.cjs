// Exercise each of the 27 configurations once, over three independent saves.
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const results=new Map()
const scenarios=[
 ['111','120','001','201','210','022','221','222','021'],
 ['--compact','--alt','200','121','000','101','112','102','122','211','010'],
 ['--landscape','--quick','020','011','012','002','100','110','212','220','202']
]
for(const group of scenarios){
 const log=execFileSync(process.execPath,[__dirname+'/simulate.cjs',...group],{encoding:'utf8'})
 for(const line of log.split('\n'))if(line.startsWith('PASS ')){
   const [,width,height,code,outcome]=line.split(' ')
   assert.match(code,/^[012]{3}$/)
   assert(!results.has(code))
   results.set(code,outcome)
   console.log(width+'x'+height,code,outcome)
 }
 assert.match(log,/DIRECT /)
 assert.match(log,/CLEARED 9/)
}
assert.equal(results.size,27)
assert.equal([...results.values()].filter(v=>v==='saved').length,3)
assert.equal(new Set(results.values()).size,5)
console.log('24 refits and three chapter endings verified.')
// A repeated engine must reach its crossing and still allow another refit.
const replay=execFileSync(process.execPath,[__dirname+'/simulate.cjs','--quick','111','111','021'],{encoding:'utf8'})
assert.equal((replay.match(/^PASS \d+ \d+ 111 collision/gm)||[]).length,2)
assert.match(replay,/CLEARED 3/)
console.log('Repeated configuration and subsequent refit passed')
