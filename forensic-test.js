// Synthetic pointer operations only. The event location is computed
// independently from receiver distances by subtracting circle equations.
function testArchive(){
 const x=-5.35,y=2.56,z=-4.1
 stand(x,innerWidth<innerHeight?1.47:.45,x,y,z)
 function move(index,dx,dy){
   const c=controls.find(o=>o.id===index);selectForTest(c);const q=grip(c),a=project(q)
   const b=project(q.clone().add(V(dx,dy,0)))
   const e=v=>({pointerId:1,clientX:v.x,clientY:v.y,button:0})
   verify(a.x>0&&a.x<innerWidth&&a.y>0&&a.y<innerHeight,'Archive grip off screen '+index)
   verify(b.x>0&&b.x<innerWidth&&b.y>0&&b.y<innerHeight,'Archive target off screen '+index)
   verify(pick(a.x,a.y)===c,'Archive grip intercepted '+index)
   canvas.onpointerdown(e(a))
   for(let i=1;i<=8;i++){
     canvas.onpointermove(e(a.clone().lerp(b,i/8)))
     advance()
   }
   canvas.onpointerup(e(b));advance(.13)
 }
 const n=S.negative
 verify(window.salvaged()&&n.stage===(S.cycle>0?1:0),'Archive unavailable')
 if(!S.cycle)for(let i=0;i<=1;i++){
   const [a,b]=n.arms[i]
   move(i?'glassEast':'glassWest',(i?1.59:-1.59)-a,-b)
   verify(n.stage===i,'Plate did not register')
 }
 advance(.47)
 if(n.work){
   snap(n.instrument)
   if(n.instrument==='shock'){
     for(let i=0;i<3&&!S.evidence;i++)if(n.load[i])move('shock'+i,0,n.load[i]*.16)
   }else if(n.instrument==='heat'){
     for(const i of [[0,1],[1,2],[0,1,2]][n.variant])move('heat'+i,0,.32)
   }else{
     const queue=[[n.work.slice(),[]]],seen=new Set()
     while(queue.length){
       const [row,seq]=queue.shift(),empty=21-row.reduce((a,b)=>a+b)
       if(row.every((v,i)=>i<3?v>3:v<3)){
         for(const [i,d] of seq){move('drift'+i,d*.478,0);advance(.4)}
         break
       }
       if(seen.has(row.join()))continue
       seen.add(row.join())
       row.forEach((v,i)=>{
         const d=empty-v
         if(d===(i<3?1:-1)||d===(i<3?2:-2)&&(row.indexOf(v+d/2)<3)!==(i<3)){
           const copy=row.slice();copy[i]=empty;queue.push([copy,[...seq,[i,d]]])
         }
       })
     }
   }
   verify(S.evidence,'New instrument failed '+n.instrument)
   return
 }
 if(n.plates){
   const a=n.plates
   verify(!validControl(controls.find(c=>c.id==='echoProbe')),'Old probe still active')
   snap('comparison')
   for(let j=0;j<4&&!S.evidence;j++){
     const k=a.findIndex(v=>Math.abs(v)===j+1)
     if(k!==j){move('witness'+j,(j-k)*.81,0);advance(.42)}
     if(a[j]<0){move('witness'+j,0,.57);advance(.42)}
   }
   verify(S.evidence,'Comparison did not record')
   return
 }
 move('echoProbe',.651,.715)
 verify(n.stage===1&&!S.evidence,'Misplaced echo yielded a sample')
 advance(.81)
 let circles
 stations[window.archiveIndex].traverse(o=>{
   if(o.material?.uniforms?.hits)circles=o.material.uniforms.hits.value
 })
 const [u,v,w]=circles,d=a=>a.x*a.x+a.y*a.y-a.z*a.z
 const dx=(d(v)-d(u))/(2*(v.x-u.x))
 const dy=(d(w)-d(u)-2*dx*(w.x-u.x))/(2*(w.y-u.y))
 move('echoProbe',dx+.032-n.sample[0],dy-n.sample[1])
 verify(Math.abs(n.sample[0]-dx-.032)<.001,'Placement was overwritten')
 verify(n.stage===2&&!S.evidence,'Echo not captured or accepted too early')
 verify(!validControl(controls.find(c=>c.id==='returnOrb')),'Orb available before archive')
 snap('loaded')
 move('echoProbe',-n.sample[0],-1.055-n.sample[1])
 verify(S.evidence,'Record not read')
}
