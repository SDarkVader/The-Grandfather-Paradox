const fs=require('fs'),vm=require("vm"),dir=__dirname+'/'
global.THREE={...require(dir+'three.min.js')};global.window=global;global.cases=process.argv.filter(k=>/^[012]{3}$/.test(k));global.quick=process.argv.includes('--quick');if(quick)global.workbench=JSON.parse(fs.readFileSync(dir+'bench.json'));global.alt=process.argv.includes("--alt")
const {createCanvas}=require('@napi-rs/canvas')
function element(){return {hidden:true,style:{},classList:{toggle(){},add(){},remove(){}},getAttribute(){},setAttribute(){},setPointerCapture(){},append(){},replaceChildren(){}}}
let els={};global.document={createElement:n=>n==='canvas'?createCanvas(512,512):element(),getElementById:n=>els[n]??=element(),addEventListener(){},body:{prepend(){}}}
Object.assign(global,{innerWidth:1190,innerHeight:780,devicePixelRatio:1,requestAnimationFrame(){},WorksSound:{update(){},play(){}},clearTimeout(){},setTimeout(){},localStorage:{getItem(){},setItem(){}}})
THREE.WebGLRenderer=class{shadowMap={};domElement=element();setPixelRatio(){}setSize(){} render(s){s.updateMatrixWorld()}}
for(let name of ['hall','engine','chronology','water','orrery','foundry','pod-seat','pod-lift','pod-hall','pod','rigging','race','tide','core','passage','optics','membrane','cell','assembly','forensics','present','layout','architecture','finish','notes','game']){vm.runInThisContext(fs.readFileSync(dir+name+'.js','utf8'),{filename:name,timeout:5500})}

if(process.argv.includes('--landscape'))vm.runInThisContext('innerWidth=844;innerHeight=390;resize()')
if(process.argv.includes('--compact'))vm.runInThisContext('innerWidth=667;innerHeight=375;resize()')
for(const name of ['assembly-test','forensic-test','present-test','cell-test','pointer-tests'])vm.runInThisContext(fs.readFileSync(dir+name+'.js','utf8'),{filename:name+'.js'})
