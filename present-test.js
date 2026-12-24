// Use the arrival viewpoint for both gestures, with no station teleports.
function pierStroke(name,height){
 const c=controls.find(q=>q.id===name);selectForTest(c);const p=project(grip(c))
 verify(p.x>1&&p.y>1&&p.x<innerWidth-1&&p.y<innerHeight-1&&pick(p.x,p.y)===c,'Pier grip visible '+name)
 const event=pt=>({pointerId:1,clientX:pt.x,clientY:pt.y,button:0})
 canvas.onpointerdown(event(p))
 const dir=drag.direction.clone()
 let goal
 for(let j=1;j<=8;j++){
   goal=p.clone().addScaledVector(dir,height*j/8)
   verify(goal.x>=0&&goal.y>=0&&goal.x<=innerWidth&&goal.y<=innerHeight,'Brake outside view')
   canvas.onpointermove(event(goal));advance(.033)
 }
 canvas.onpointerup(event(goal))
}
function testPresent(){
 verify(S.era==='home'&&!S.witnessed,'Arrival at Now')
 advance(.32)
 pierStroke('timeBrake',.19)
 advance(1.3)
 verify(!S.witnessed,'Short stroke rewinds the crossing')
 pierStroke('timeBrake',.466)
 advance(9.54)
 verify(S.witnessed,'Time brake did not release')
}
function testRebuild(){
 verify(S.witnessed,'Record not printed')
 advance(.43)
 pierStroke('returnStrip',.393)
 advance(2.34)
 verify(S.era==='now','Return to 1890')
}
