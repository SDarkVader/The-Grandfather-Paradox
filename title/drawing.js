// A section drawing of the actual cassette on the save. The proof plates
// stored by the ledger can be inspected without committing to a branch.
function sectionDrawing(s,marks=[]){
 const rig=add(node('figure','section'))
 const face=node('div','elevation'),legend=node('figcaption')
 const loop=node('div','compare')
 const views=[s,...marks.slice().reverse()]
 let pos=0
 rig.append(face,legend)
 const ticks=Array.from({length:60},(_,i)=>'<path transform="rotate('+i*6+')" d="M0 -66v'+(i%5?4:9)+'"/>').join('')
 const spokes=Array.from({length:6},(_,i)=>'<g transform="rotate('+i*60+')"><path d="M-4 -55H4V-12H-4Z"/><circle cy="-54" r="3"/></g>').join('')
 const radius=[21,39,57],span=[82,59,36]
 const value=(n,opts)=>opts[n]||'–'
 function draw(){
  const q=views[pos]
  const {slugL:l=-1,slugR:r=-1,springSeat:spring=-1,coolingPath:c=-1}=q
  const weight=(j,sign)=>'<g class="bob" transform="translate('+(sign*(radius[j]||90))+' '+(j<0?-31:0)+')"><circle r="10"/><circle r="6"/><path d="M-3 0H3"/></g>'
  const seats=[-1,1].map(sign=>{
   const x=sign*(span[spring]||101)
   return '<path class="saddle" d="M'+x+' 78l-7 14h14Z"/>'
  }).join('')
  const holes=radius.flatMap(u=>[-u,u]).map(x=>'<circle cx="'+x+'" r="7"/>').join('')
  const socket=Array.from({length:3},(_,i)=>'<circle cx="'+((i-1)*52)+'" cy="111" r="6"/>').join('')
  const tube='M-103 111V129q0 9 9 9h33q9 0 9 -9V111'+
   Array.from({length:Math.max(c,0)},()=> 'v-3q0 -5 6 -5h7q5 0 5 5v21q0 9 9 9h16q9 0 9 -9v-18').join('')
  face.innerHTML='<svg viewBox="-211 -80 422 230" role="img" aria-label="Bearing bed assembly drawing">'+
   '<g class="pencil"><path stroke-dasharray="13 4 2 4" d="M-151 0H151M0 -77V143"/>'+
   '<path d="M-173 -36h36l31 28M173 -36h-36l-31 28M-175 69h46l17 12M180 124h-52l-15 -13"/>'+
   '<path d="M-105 94H105M-111 92V69M111 92V69M-108 67H108"/></g>'+
   '<g class="pen"><circle r="69"/><circle r="56"/>'+ticks+spokes+
   '<path fill="#061d26" d="M-68 -10H68V10H-68Z"/>'+holes+
   '<circle r="13" fill="#061d26"/><circle r="9"/><path d="M-5 0H5"/>'+
   '<path d="M-106 68Q0 85 106 68M-101 72Q0 88 101 72M-96 75Q0 91 96 75"/>'+
   '<path d="M-109 110H109" stroke-dasharray="2 5"/>'+socket+'</g>'+
   '<g class="installed">'+weight(l,-1)+weight(r,1)+seats+
   (c>=0?'<path d="'+tube+'" stroke-width="4"/><path class="coolant" d="'+tube+'"/>':'')+'</g>'+
   '<g class="figures"><text x="-205" y="-47">L · '+value(l,['180','290','400'])+'</text>'+
   '<text x="205" y="-47" text-anchor="end">R · '+value(r,['180','290','400'])+'</text>'+
   '<text x="-205" y="60">'+value(spring,['470','400','330'])+' mm</text>'+
   '<text x="205" y="115" text-anchor="end">'+value(c,['BYPASS','SINGLE','DOUBLE'])+'</text></g></svg>'
  legend.textContent=pos?'Before press '+(q.cycle+1):'Current assembly'
  legend.textContent+='  /  '+(l!==r?'Unequal radii':q.coreFit?'Core fitted':q.fabricated?'Seated':l<0&&r<0?'Empty beam':'Open')
  if(views.length>1)loop.setAttribute('aria-label',legend.textContent)
 }
 if(views.length>1){
  rig.append(loop)
  const flip=direction=>{pos=(pos+direction+views.length)%views.length;draw()}
  button('‹',()=>flip(-1),'',loop).setAttribute('aria-label','Previous assembly')
  loop.append(legend)
  button('›',()=>flip(1),'',loop).setAttribute('aria-label','Next assembly')
 }
 draw()
}
