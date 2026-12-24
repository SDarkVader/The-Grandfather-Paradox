// Called once before the shade is placed and once after. Uses the same real
// pointer capture and magnet plane as a finger, with time for inertia.
function testCell(){
  const c=controls.find(q=>q.id==='magnet')
  const benchX=inFlood()?5.35:-5.52
  resetLook();eye.set(benchX,1.68,.84);yaw=pi;pitch=.101
  advance(.23)
  function trace(waypoints){
    selectForTest(c)
    const start=grip(c),p=project(start)
    const event=pt=>({pointerId:1,clientX:pt.x,clientY:pt.y,button:0})
    verify(pick(p.x,p.y)===c,'cell grip visible')
    canvas.onpointerdown(event(p))
    let cur=start,goal=p
    for(const [x,y,count] of waypoints){
      const end=V(benchX-x,2.2+y,start.z)
      for(let j=1;j<=count;j++){
        goal=project(cur.clone().lerp(end,j/count))
        canvas.onpointermove(event(goal));advance(.033)
      }
      cur=end
    }
    canvas.onpointerup(event(goal))
  }
  const before=S.cellSpills
  if(!S.shadeFit){
    trace([[-1.62,.54,23]])
    advance(1.99)
    verify(!S.cellFit&&S.cellSpills===before+1,'the exposed fluid should boil first')
    return
  }
  trace([[1.62,.56,1]])
  advance(.84)
  verify(!S.cellFit&&S.cellSpills===before,'a quick swipe must leave the liquid behind')
  trace([[-1.62,-.56,1]])
  trace([[-.48,-.56,25]])
  advance(1.6)
  verify(!S.cellFit&&S.cellSpills===before+1,'a straight pull must rupture on the fin')
  trace([[-1.32,.78,32],[-.12,.78,26],[0,.54,7],[0,-.76,29],[1.21,-.76,28],[1.62,.56,34]])
  advance(1.28)
  verify(S.cellFit&&S.cellSpills===before+1,'liquid bridge')
}
