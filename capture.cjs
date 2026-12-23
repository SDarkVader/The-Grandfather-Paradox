const fs=require('fs')
global.capture=(key,obj)=>fs.writeFileSync('/tmp/mwv-'+(obj.incident?.parts.join('')||'work')+'-'+key+'.json',JSON.stringify(obj))
require('./simulate.cjs')
