// Real play controls, moved with projected world points over multiple frames.
// Operate the spring rack only after lifting its pin above the cast teeth.
function assembleCore(radius,seat,path,probe=false){
  if(window.bedInMotion())advance(3.1)
  stand(-4.91,window.bedZ,window.bedX,1.91,window.bedZ,innerWidth<560?1:1.14)
  function dragTo(key,route){
    let c=controls.find(o=>o.id===key)
    selectForTest(c)
    const a=grip(c),p=project(a),ev=q=>({pointerId:1,clientX:q.x,clientY:q.y,button:0})
    verify(pick(p.x,p.y)===c,key+' not accessible, got '+pick(p.x,p.y)?.id)
    canvas.onpointerdown(ev(p))
    let last=a,q=p
    for(const [x,y,steps] of route){
      const end=V(a.x,y+.4,window.bedZ-x)
      for(let i=1;i<=steps;i++){
        q=project(last.clone().lerp(end,i/steps))
        verify(q.x>0&&q.x<innerWidth&&q.y>0&&q.y<innerHeight,key+' exceeds viewport')
        canvas.onpointermove(ev(q));advance()
      }
      last=end
    }
    canvas.onpointerup(ev(q));advance(.21)
  }
  const radiusAt=[.211,.391,.571],shoeAt=[.824,.594,.364],portAt=[-.477,0,.477]
  const press=()=>dragTo('bedPress',[[1.032,1.62,5],[.918,1.34,6]])
  if(probe){
    dragTo('slugL',[[-.211,2.047,8]])
    dragTo('slugR',[[.571,2.047,8]])
    press();advance(.83)
    verify(!S.fabricated&&S.massRadius===-1,'Unbalanced mass accepted')
  }
  if(S.slugL!==radius)dragTo('slugL',[[-radiusAt[radius],2.047,9]])
  if(S.slugR!==radius)dragTo('slugR',[[radiusAt[radius],2.047,9]])
  verify(S.massRadius===radius,'Wrong inertia')
  if(S.springSeat!==seat){
    dragTo('springPin',[[-(shoeAt[S.springSeat]??1.003),1.215,3],[-shoeAt[seat],1.215,8],[-shoeAt[seat],1.073,3]])
  }
  verify(S.springSeat===seat,'Wrong shoe')
  if(S.coolingPath!==path)dragTo('jacketHose',[[portAt[path],.69,13]])
  verify(S.coolingPath===path,'Wrong cooler')
  press();advance(.89)
  verify(S.fabricated,'Proof press did not transfer')
}
