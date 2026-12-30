"use strict";
// Meridian Works • split bronze die. All binding origins and lengths are in metres.
{
  const F=2, X=.31, Z=1.93, Y=1.41, P=-1.37, H=2.48, gap=.59, stop=1.48
  forge.position.y=-.563
  const world=(x,y,z)=>[forge.position.x+x,y+forge.position.y,forge.position.z+z]
  const lockAngle=1.18, cap=1.44
  init({dieRear:0,dieFront:0,dieSlide:gap,pitcher:0,bronze:0,cured:0,extract:0})
  const clay=mat(0x97533a), carbon=mat(0x334646), ruby=mat(0xcb4222), edge=mat(0xe0e6d2)
  const flux=flat(0xffed93), fireglass=flat(0xff9b19), quiet=mat(0x9a3821)
  const open=()=>S.dieRear>=lockAngle && S.dieFront<=-lockAngle
  const sealed=()=>S.dieSlide<.012 && S.dieRear<.05 && S.dieFront>-.05
  const cool=()=>S.cured>=1
  const riding=()=>S.bronze>0 && !cool()
  let warnings=new Set(), bleed=0, splatter=0, pourNow=0, fade=0
  function resist(reason){
    if(warnings.has(reason)) return
    warnings.add(reason)
    say(reason);sfx('grind',F,.42)
  }
  function grab(){warnings.clear();sfx('click',F,.45)}
  const ready=()=>!S.cast
  function attach(o,id,name,properties){
    bind(o,{id,name,station:F,enabled:ready,start:grab,...properties})
  }
  function band(p,m,x,y,z,a,b,h,start=0,sweep=tau){
    const path = new T.Shape()
    path.absarc(0,0,b,start,start+sweep,false)
    if(a>0) path.absarc(0,0,a,start+sweep,start,true)
    else path.lineTo(0,0)
    path.closePath()
    const g=new T.ExtrudeGeometry(path,{depth:h,steps:1,curveSegments:22,bevelEnabled:false})
    g.rotateX(-pi/2)
    return mesh(p,g,m,x,y,z)
  }
  // Casting bed and the two opposing flask halves. A fixed central core supports
  // both eccentric dogs. The moving shoe clears them only if both arms fold back.
  const bed=group(forge,0,0,0)
  box(bed,iron,0,1.07,1.89,4.28,.22,2.15)
  box(bed,green,0,.87,1.89,4.12,.23,2.01)
  box(bed,brass,0,.97,1.89,4.31,.055,2.18)
  for(let s of [-1,1]){
    box(bed,iron,s*1.87,.41,2.72,.17,.82,.21)
    box(bed,brass,s*1.87,.12,2.72,.26,.16,.26)
    rod(bed,green,[s*1.87,.29,2.7],[s*1.13,.95,2.7],.084)
    box(bed,steel,X+.34,1.2,Z+s*.395,2.36,.086,.114)
    box(bed,gold,X+.34,1.244,Z+s*.395,2.36,.011,.032)
  }
  plaque(bed,'BELL METAL',.28,.84,2.91,1.17)
  for(let j=-8;j<=8;j++)cyl(bed,brass,j*.242,1.077,2.978,.026,.028,'z')
  const left=group(forge,X,Y,Z), right=group(forge,X+S.dieSlide,Y,Z)
  for(let s of [-1,1]){
    const half=s===1?right:left,start=-s*pi/2
    band(half,black,0,-.16,0,0,.819,.14,start,pi)
    band(half,iron,0,-.023,0,0,.47,.088,start,pi)
    band(half,carbon,0,-.029,0,.655,.815,.106,start,pi)
    band(half,brass,0,.074,0,.783,.812,.009,start,pi)
    band(half,steel,0,.058,0,.445,.473,.019,start,pi)
    band(half,iron,0,-.022,0,.48,.645,.011,start,pi)
    for(let i=1;i<12;i++) {
      let a=start+pi*i/12
      cyl(half,i%3===0?gold:steel,.737*cos(a),.084,-.737*sin(a),.025,.022)
    }
    for(let t of [-1,1]){
      box(half,brass,s*.071,.087,t*.739,.127,.012,.025)
      box(half,brass,s*.071,.08,t*.415,.127,.012,.025)
    }
  }
  // The pull bow and its rails travel with the right half.
  for(let s of [-1,1]){
    box(right,steel,.789,-.052,.265*s,.27,.102,.12)
    cyl(right,brass,.905,.058,.265*s,.063,.274)
  }
  cyl(right,ruby,.905,.199,0,.071,.584,'z')
  for(let s of [-1,1])cyl(right,gold,.905,.199,.244*s,.081,.065,'z')
  attach(right,'dieSlide','Travelling flask',{
    kind:'pull',axis:[1,0,0],detail:1,
    hit:()=>[...world(X+S.dieSlide+.905,Y+.199,Z),.119],
    get:()=>S.dieSlide,set:v=>{
      if(!open())return resist('The brass dogs foul the moving jaw.')
      if(S.bronze>0)return resist('The casting spans both halves.')
      const g=cl(v,0,gap)
      if(S.dieSlide>0&&g===0)sfx('heavy',F,.82)
      S.dieSlide=g
    },
    end:()=>{if(S.dieSlide<.041){S.dieSlide=0;sfx('latch',F,.64)}}
  })
  const dogs=[]
  for(let side of [-1,1]){
    const id=side<0?'dieRear':'dieFront'
    const spindle=group(left,-.146,.13,side*.112)
    dogs.push([spindle,id])
    cyl(left,steel,-.146,.099,.112*side,.095,.061)
    cyl(spindle,brass,0,.031,0,.085,.071)
    cyl(spindle,black,0,.079,0,.046,.037)
    box(spindle,gold,0,.1,0,.062,.009,.016)
    box(spindle,brass,.156,.026,0,.293,.069,.077)
    cyl(spindle,ruby,.292,.06,0,.057,.137)
    cyl(spindle,edge,.292,.133,0,.061,.018)
    // Engraved arcs and landing shoes show where each lock swings.
    band(left,edge,-.146,.078,side*.112,.218,.23,.007,side<0?.8:-stop,stop-.8)
    cyl(left,black,-.146+.231*cos(stop),.074,side*(.112+.231*sin(stop)),.046,.019)
    cyl(right,brass,.15,.093,side*.112,.08,.044)
    cyl(right,black,.15,.118,side*.112,.046,.009)
    attach(spindle,id,side<0?'Rear cam dog':'Front cam dog',{
      kind:'turn',axis:[0,1,0],detail:1,
      origin:world(X-.146,Y+.168,Z+.112*side),
      hit:()=>[...world(X-.146+.292*cos(S[id]),Y+.223,Z+.112*side-.292*sin(S[id])),.079],
      get:()=>S[id],set:v=>{
        if(riding())return resist('The dogs are bearing against hot metal.')
        if(S.dieSlide>0&&S.dieSlide<.26)return resist('The moving shoe occupies the cam path.')
        S[id]=-side*cl(-side*v,0,stop)
      },
      end:()=>{if(Math.abs(S[id])<.09)S[id]=0
        if(Math.abs(S[id])>1.36)S[id]=-side*stop
        sfx('latch',F,.55)}
    })
  }
  // A refractory crucible sits in a pair of trunnions. The wheel and the lip
  // are fixed to the same axle, so the actual spout determines the pour.
  const crucible=group(forge,P,H,Z)
  const outer=new T.LatheGeometry([[.02,-.45],[.315,-.45],[.423,-.33],[.46,.283],[.463,.35],[.382,.35],[.34,-.32],[.02,-.32]].map(([x,y])=>new T.Vector2(x,y)),40)
  mesh(crucible,outer,carbon,0,0,0)
  for(let [y,r] of [[.267,.463],[-.302,.427]])cyl(crucible,brass,0,y,0,r,.059)
  ring(crucible,clay,0,.355,0,.426,.049,'y')
  const bath=cyl(crucible,fireglass,0,.307,0,.38,.017)
  const lip=[.57,.348]
  for(let t of [-1,1]){
    box(crucible,clay,.472,.37,t*.1,.213,.09,.049)
    cyl(bed,green,P,1.84,Z+t*.59,.108,1.35)
    for(let y of [1.26,2.18])cyl(bed,brass,P,y,Z+t*.59,.146,.089)
    cyl(bed,iron,P,H,Z+t*.59,.15,.22,'z')
    cyl(bed,gold,P,H,Z+t*.59,.077,.295,'z')
  }
  box(crucible,clay,.475,.328,0,.216,.05,.211)
  const spoutHeat=box(crucible,fireglass,.476,.357,0,.204,.016,.143)
  const axleZ=Z+.765
  const hand=group(forge,P,H,axleZ)
  cyl(hand,iron,0,0,0,.101,.109,'z')
  box(hand,ruby,0,.207,0,.073,.447,.065)
  cyl(hand,brass,0,.405,0,.084,.08,'z')
  cyl(hand,brass,0,.424,.088,.054,.2,'z')
  cyl(hand,oak,0,.424,.218,.064,.123,'z')
  cyl(hand,gold,0,.424,.286,.066,.025,'z')
  // Graduations are cut into the stationary quadrant behind the handle.
  const scale=group(bed,P,H,axleZ-.055)
  band(scale,black,0,0,0,.445,.557,.036,pi/2-cap,cap).rotation.x=pi/2
  for(let j=0;j<=12;j++){
    const a=j*cap/12
    box(scale,j>=6&&j<=8?edge:steel,.502*sin(a),.502*cos(a),.033,.02,j%3?.038:.073,.023).rotation.z=-a
  }
  attach([hand,crucible],'ladle','Tilting crucible',{
    kind:'turn',axis:[0,0,1],origin:world(P,H,axleZ),get:()=>S.pitcher,
    set:v=>{
      if(!hot()&&v<-.38)resist('Cold bronze sits still in the tilting bowl.')
      if(cool()&&v<S.pitcher)return resist('The ladle is empty. The casting has cooled.')
      S.pitcher=cl(v,-cap,0)
    },
    end:()=>{if(S.pitcher>-.13)S.pitcher=0;sfx('ratchet',F,.5)}
  })
  // A sand runner cuts through the left lip of the flask.
  const inletX=X-.818
  cyl(bed,iron,inletX,Y+.088,Z,.183,.072)
  ring(bed,clay,inletX,Y+.13,Z,.148,.028,'y')
  cyl(bed,black,inletX,Y+.125,Z,.142,.014)
  box(bed,black,X-.674,Y+.091,Z,.245,.018,.106)
  for(let sign of [-1,1])box(bed,clay,X-.687,Y+.112,Z+.076*sign,.26,.072,.043)
  const splash=cyl(forge,flux,inletX,Y+.141,Z,.125,.013)
  const runner=box(forge,fireglass,X-.685,Y+.112,Z,.25,.025,.104)
  // Both liquid fronts follow the channel from the sprue on the left to the vent
  // on the right. Changing the draw range extends the arc without scaling metal.
  const lift=group(forge,X,Y+.057,Z)
  const bronze=mat(0xe5a53a,67)
  // The hook keeps the casting until the player takes it.
  init({castCollected:!!S.cast})
  let castingTime=S.cast?1:0,winch=cool()&&!S.castCollected?1:0
  window.finishCasting=()=>{if(S.cast)castingTime=1}
  window.castOnRail=!!S.castCollected
  // The trunnion at the end of the bail stays under the falls throughout
  // the tip. The bridge runs to the open well beside the edge of the bed.
  const railY=4.52,well=2.816,lineZ=Z+.565
  const rail=group(forge,0,0,lineZ),truck=group(forge,X,railY,lineZ)
  for(const side of [-1,1]){
    box(rail,iron,1.503,railY,side*.112,3.173,.124,.046)
    box(rail,steel,1.503,railY+.069,side*.112,3.173,.016,.072)
    box(rail,brass,well,.624,side*.192,1.34,.096,.059)
    box(rail,black,well,.565,side*.137,1.34,.043,.114)
    for(let j=-4;j<=4;j++)box(rail,steel,well+j*.14,.677,side*.195,.011,.011,.046)
    cyl(rail,steel,side>0?3.031:.046,railY+.695,0,.037,1.295)
    box(rail,iron,side>0?3.031:.046,railY,0,.077,.217,.325)
    box(truck,carbon,0,.011,side*.191,.412,.349,.044)
    for(const end of [-1,1]){
      cyl(truck,brass,end*.133,.148,side*.113,.077,.089,'z')
      cyl(truck,steel,end*.133,.148,side*.179,.043,.114,'z')
    }
  }
  const barrel=group(truck,0,-.058,0)
  cyl(barrel,iron,0,0,0,.107,.384,'z')
  cyl(barrel,brass,0,0,.217,.113,.052,'z')
  box(barrel,black,0,0,.249,.179,.025,.007)
  const falls=[-1,1].map(side=>cyl(truck,steel,.104*side,0,0,.012,1))
  const clasp=group(truck)
  cyl(clasp,steel,0,.053,0,.043,.279,'x')
  for(const side of [-1,1]){
    box(clasp,carbon,.104*side,.024,0,.034,.166,.051)
    cyl(clasp,brass,.104*side,0,0,.054,.041,'x')
  }
  if(typeof batch==='function'){batch(rail);batch(clasp)}
  const fronts=[]
  for(let side of [-1,1]){
    let a=group(lift);a.rotation.x=side*pi/2;a.rotation.z=pi
    let arc=mesh(a,new T.TorusGeometry(.565,.079,10,80,pi),bronze,0,0,0)
    const geo=arc.geometry
    const old=geo.getIndex().array,indices=[]
    for(let i=0;i<80;i++)for(let j=0;j<10;j++){
      let base=(j*80+i)*6
      for(let l=0;l<6;l++)indices.push(old[base+l])
    }
    geo.setIndex(indices);fronts.push(arc)
  }
  const eye=group(lift,0,0,.565)
  box(eye,bronze,0,.066,0,.246,.074,.086)
  ring(eye,bronze,0,.157,0,.104,.036)
  // The casting has its own integral bail. A cool ring can be lifted by hand.
  for(const side of [-1,1]){
    cyl(eye,bronze,.122*side,.076,0,.042,.084)
    box(eye,bronze,.099*side,.149,0,.051,.17,.056)
  }
  cyl(eye,bronze,0,.227,0,.052,.277,'x')
  attach(lift,'casting','Casting lift',{
    kind:'pull',axis:[0,1,0],origin:world(X,Y,Z),
    get:()=>S.extract,set:v=>{
      if(!cool())return resist('The runner is still hot.')
      if(!open())return resist('The dogs still hold the flask shut.')
      S.extract=cl(v,0,.6)
      if(S.extract>.47&&!S.cast){
        S.cast=true;S.feed=false;sfx('grind',0,.86);sfx('chime',F,1)
        say('The casting clears the flask. The pressure belt slips onto its second track.')
      }
    },end:()=>{if(!S.cast)S.extract=0;else if(!castingTime)reveal(F,'pour')}
  })
  bind(eye,{station:F,id:'takeCast',name:'Casting bail',kind:'tap',
    enabled:()=>S.cast&&!S.castCollected&&castingTime===1,
    tap(){S.castCollected=window.castOnRail=true;sfx('keeper',F,.76);announce('Cast rim · carried')}})
  // A ballistic stream. Both ends are rebuilt in metre space as the wrist turns.
  const strandGeometry=new T.BufferGeometry(), strands=18, facets=6
  const point=new T.BufferAttribute(new Float32Array((strands+1)*facets*3),3)
  strandGeometry.setAttribute('position',point)
  const faces=[]
  for(let i=0;i<strands;i++)for(let j=0;j<facets;j++){
    const a=i*facets+j,b=i*facets+(j+1)%facets
    faces.push(a,a+facets,b,b,a+facets,b+facets)
  }
  strandGeometry.setIndex(faces)
  const lava=flat(0xffd54b);lava.side=T.DoubleSide
  const stream=mesh(forge,strandGeometry,lava,0,0,0)
  stream.frustumCulled=false
  const spray=Array.from({length:13},(_,i)=>ball(forge,i%3?flux:fireglass,0,0,0,.014+i%4*.004))
  // A dark catch basin and two narrow channels take a rejected charge back under
  // the bench. The crucible recharges when brought back to its upright stop.
  for(let s of [-1,1]){
    box(bed,black,X,1.192,Z+s*.807,.12,.02,.38)
    box(bed,brass,X-.083,1.199,Z+s*.807,.022,.032,.39)
    box(bed,brass,X+.083,1.199,Z+s*.807,.022,.032,.39)
  }
  const leaks=[-1,1].map(s=>cyl(forge,fireglass,X,1.338,Z+s*.59,.034,.263))
  const trough=box(forge,fireglass,X,1.216,Z+.782,.067,.015,.39)
  const success=()=>S.bronze>=1
  let time=0, crossing=false, waning=false
  function spoil(reason){
    if(bleed>0)return
    bleed=1;splatter=1
    sfx('hiss',F,.91);say(reason)
  }

  // Stamped jacket, blast chest and crank. The frame and the crank are batched
  // separately, so the entire linkage remains live even at room scale.
  const ironwork=group(forge)
  const aged=mat(0xabbfbf), oxide=mat(0x145563), brassDark=mat(0xa17441)
  const hexagon=new T.CylinderGeometry(1,1,1,6)
  function rivet(p,x,y,z,r,metal=brass){
    mesh(p,hexagon,metal,x,y,z,r,r*.69,r).rotation.x=pi/2
    box(p,black,x,y,z+r*.35,r*1.22,.19*r,.05*r).rotation.z=x*51+y*21
  }
  function stamp(p,x,y,z,w,h,text,foot){
    if(typeof document==='undefined')return
    const map=tex((ctx,n)=>{
      ctx.fillStyle='#391d11';ctx.fillRect(0,0,n,n)
      for(let i=0;i<3300;i++){
        ctx.fillStyle=i%2?'#ffbb641c':'#e1561712'
        ctx.fillRect(i*47%n,i*i%511,5,4)
      }
      ctx.strokeStyle='#e2ab5c';ctx.lineWidth=7;ctx.strokeRect(12,20,488,472)
      ctx.lineWidth=3;ctx.strokeRect(20,34,472,445)
      ctx.fillStyle='#efc689';ctx.textAlign='center'
      ctx.scale(1,2.6);ctx.font='bold 62px Georgia';ctx.fillText(text,256,96,418)
      ctx.font='bold 38px Georgia';ctx.fillText(foot,256,152,413)
    })
    const material=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.018,shininess:29})
    box(p,brass,x,y,z-.026,w+.055,h+.042,.045)
    mesh(p,new T.PlaneGeometry(w,h),material,x,y,z)
    for(const s of [-1,1])rivet(p,x+s*w*.45,y,z+.008,.023)
  }
  const fbox=group(ironwork,.37,2.48,1.034)
  // Recess the fire behind the grate. The darker perimeter reveals the bars.
  const grate=forge.children.find(o=>o.isMesh&&o.material===fire&&Math.abs(o.position.y-2.48)<.005)
  const flameFace=new T.ShaderMaterial({
    uniforms:{seconds:{value:0},air:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec2 v;uniform float air,seconds;
      float hash(vec2 p){return fract(sin(dot(p,vec2(31.13,47.28)))*4321.87);}
      float noise(vec2 p){
        vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),b.x),b.y);
      }
      void main(){
        vec2 p=v-.5;float r=length(p)*2.;
        float h=noise(vec2(p.x*11.+.4*sin(13.*p.y+seconds),p.y*5.-seconds*1.72));
        float flame=smoothstep(.04,.73,.39-p.y+.43*air+h*.75-r*.68);
        vec3 col=mix(vec3(.082,.009,.002),vec3(.93,.108,.003),flame);
        col+=vec3(.22,.6,.081)*pow(flame,3.)*(.4+air);
        col*=1.-.8*smoothstep(.66,.96,r);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  if(grate)grate.material=flameFace
  for(let [r,t,z,m] of [[.903,.059,.011,aged],[.85,.046,.064,black],[.817,.016,.102,brass],[.703,.026,.115,brassDark],[.571,.018,.072,brass]])
    ring(fbox,m,0,0,z,r,t)
  for(let i=0;i<24;i++){
    let a=tau*i/24
    rivet(fbox,.764*cos(a),.764*sin(a),.118,.039,i%3?brassDark:gold)
    const plate=box(fbox,iron,.876*cos(a),.876*sin(a),.037,.094,.189,.086)
    plate.rotation.z=a
  }
  for(let s of [-1,1]){
    for(let i=-1;i<=1;i++){
      const y=i*.314, x=s*(.967-.057*Math.abs(i))
      box(fbox,iron,x,y,-.074,.36,.134,.292)
      box(fbox,brassDark,x,y,.079,.35,.051,.038)
      rivet(fbox,x,y,.112,.045)
    }
    cyl(fbox,brassDark,1.093*s,0,.059,.051,1.09)
    for(let i of [-.45,-.185,.185,.45])cyl(fbox,brass,1.093*s,i,.059,.077,.117)
    box(fbox,brassDark,0,.392*s,.092,.879,.034,.028)
    for(let i=0;i<5;i++)box(fbox,aged,(i-2)*.21,.39*s,.099,.069,.069,.042).rotation.z=pi/4
  }
  // Fluted stays and annular straps are registered to the firebox casting.
  for(let i=-7;i<=7;i++){
    const a=.268*i
    const rail=group(ironwork,.37+1.35*sin(a),0,-.38+1.35*cos(a));rail.rotation.y=a
    if(Math.abs(i)>2){
      box(rail,oxide,0,2.653,0,.134,2.58,.105)
      box(rail,brassDark,0,2.653,.058,.045,2.48,.035)
    }else{
      for(const [y,h] of [[3.697,.559],[1.40,.3]]){
        box(rail,oxide,0,y,0,.134,h,.105)
        box(rail,brassDark,0,y,.058,.045,h,.035)
      }
    }
    for(let y of [1.52,2.69,3.6,3.94]){
      if(y===2.69&&Math.abs(i)<=2)continue
      box(rail,iron,0,y,.06,.184,.147,.082)
      rivet(rail,0,y,.113,.048)
    }
    const cap=box(rail,aged,0,4.069,-.055,.293,.207,.215)
    cap.rotation.z=.025
  }
  for(let [y,r,h,m] of [[1.28,1.42,.084,brassDark],[1.52,1.387,.026,brass],[3.48,1.39,.03,brass],[3.76,1.396,.056,brassDark],[4.19,1.35,.066,brass],[4.5,.751,.106,brass],[4.65,.666,.184,black],[5.81,.662,.071,brass],[6.02,.719,.115,brassDark]])cyl(ironwork,m,.37,y,-.38,r,h)
  mesh(ironwork,new T.CylinderGeometry(.729,1.35,.28,36),oxide,.37,4.354,-.38)
  for(let i=-6;i<=6;i++){let a=i*.291;cyl(ironwork,brassDark,.37+.592*sin(a),5.258,-.38+.592*cos(a),.029,1.12)}
  stamp(ironwork,.37,3.75,1.169,1.083,.319,'MERIDIAN','Nº  03   •   1890')
  for(let s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(.62+.126*i),y=1.211-i*.072
      box(fbox,brassDark,x,y,-.057,.174,.047,.148).rotation.z=-s*.488
      rivet(fbox,x,y,.025,.026)
    }
  }
  // Cast blast engine, powered by the engaged shaft. The centre of the piston
  // is constrained to the slide and the connecting rod has constant length.
  const BX=2.08, BZ=.12, BY=3.626, R=.225, link=.949, baseY=1.438
  const engine=group(ironwork,BX,0,BZ)
  box(engine,iron,0,.671,-.268,1.07,1.34,1.042)
  box(engine,oxide,0,2.36,-.52,.905,3.4,.189)
  for(let s of [-1,1]){
    cyl(engine,brassDark,.404*s,2.541,.011,.059,2.54)
    for(let y of [1.43,1.62,2.39,3.17,3.72])cyl(engine,brass,.404*s,y,.011,.084,.079)
    box(engine,black,s*.247,2.57,.28,.056,.937,.079)
    rod(engine,brass,[s*.412,2.33,.022],[s*.247,2.33,.271],.052)
  }
  for(let y of [.125,1.19,1.317])box(engine,brassDark,0,y,-.229,1.21,.104,1.162)
  cyl(engine,iron,0,1.385,0,.423,.133)
  cyl(engine,brass,0,baseY,0,.399,.046)
  const crank=wheel(forge,BX,BY,.37,.535,8,aged,32)
  ring(crank,brass,0,0,.082,.458,.021)
  cyl(crank,brass,R,0,.132,.071,.265,'z')
  cyl(crank,black,R,0,.263,.056,.077,'z')
  const bellows=group(forge,BX,baseY,BZ)
  const profile=[]
  for(let j=0;j<=16;j++)profile.push(new T.Vector2(j%2?.367:.277,j/16))
  mesh(bellows,new T.LatheGeometry(profile,20),oak,0,0,0)
  for(let j=0;j<8;j++)cyl(bellows,j%2?aged:oxide,0,(j+.5)/8,0,.369,.035)
  const shoe=group(forge,BX,0,BZ)
  cyl(shoe,iron,0,0,0,.388,.099)
  cyl(shoe,brass,0,.06,0,.353,.041)
  cyl(shoe,steel,0,.221,.077,.096,.314)
  box(shoe,iron,0,.33,.202,.549,.153,.343)
  cyl(shoe,brass,0,.33,.39,.123,.23,'z')
  rivet(shoe,0,.33,.509,.069)
  const conrod=group(forge,BX,0,.565)
  box(conrod,brassDark,0,link/2,0,.118,link,.072)
  box(conrod,black,0,link/2,.043,.042,.68,.024)
  for(let y of [0,link]){
    cyl(conrod,brass,0,y,0,.096,.081,'z')
    rivet(conrod,0,y,.059,.061,steel)
  }
  line(ironwork,aged,[[BX,1.17,.32],[BX,1.17,.717],[1.595,1.17,.717],[1.595,1.72,.717],[1.39,1.72,.717]],.101)
  const second=wheel(forge,BX-.823,BY+.379,.37,.312,6,iron,19)
  cyl(engine,steel,0,BY,-.21,.16,1.015,'z')
  cyl(engine,steel,-.823,BY+.379,-.219,.115,1.065,'z')
  // Triple draft pipes, capped steam drum and inspection hatch at the rear.
  for(let i=0;i<3;i++){
    const x=-1.98+i*.259
    line(ironwork,i===1?brassDark:aged,[[x,2.3,-.436],[x,4.68+i*.255,-.436],[-.39,4.68+i*.255,-.436],[-.39,4.71+i*.259,-.39]],.089)
    for(let y of [2.715,3.57,4.47])cyl(ironwork,brass,x,y,-.436,.137,.075)
  }
  cyl(ironwork,green,-1.734,1.609,-.435,.519,3.162)
  for(let y of [.19,1.14,2.63,2.9,3.214])cyl(ironwork,brassDark,-1.734,y,-.435,.574,.093)
  for(let i=0;i<15;i++){let a=i*tau/15;cyl(ironwork,brassDark,-1.734+.517*cos(a),1.542,-.435+.517*sin(a),.024,2.94)}
  cyl(ironwork,iron,-1.734,2.284,.097,.342,.177,'z')
  ring(ironwork,brass,-1.734,2.284,.206,.284,.034)
  for(let j=0;j<5;j++)box(ironwork,aged,-1.734+.085*(j-2),2.284,.207,.023,.423,.032)
  // Fillets, the chase around the bench and witness marks on the split die.
  for(let side of [-1,1]){
    box(ironwork,aged,0,1.193,1.895+side*.98,4.27,.024,.06)
    box(ironwork,brassDark,side*2.089,1.193,1.895,.044,.026,1.964)
    for(let i=0;i<14;i++){
      box(ironwork,black,side*(1.10+i*.064),1.201,1.895+.864,.032,.022,.127)
      box(ironwork,brassDark,side*(1.11+i*.064),1.211,1.895+.864,.008,.019,.122)
    }
    for(let i=-2;i<=2;i++){
      let x=side*1.873
      box(ironwork,brassDark,x,.439+i*.097,2.837,.138,.025,.033)
    }
    const half=side<0?left:right
    for(let j=1;j<24;j+=2){
      let a=-side*pi/2+j*pi/24
      box(half,brassDark,.721*cos(a),.085,-.721*sin(a),.056,.008,.034).rotation.y=a
    }
    for(let j=0;j<6;j++){
      let a=side*(.76+j*.105)
      box(left,gold,-.146+.208*cos(a),.083,side*-.112-.208*sin(a),.029,.009,.009).rotation.y=a
    }
  }
  for(let j=0;j<18;j++){
    const a=tau*j/18
    rivet(hand,.391*cos(a),.391*sin(a),.048,.016)
  }
  for(let y of [-.211,-.14,-.069,.002,.073,.144,.215])
    cyl(right,aged,.905,.199,y,.072,.015,'z')
  let driveAngle=.47, driveSpeed=0
  function runChest(dt){
    const fed=hot()&&!S.cast
    driveSpeed+=((fed?2.47:0)-driveSpeed)*(1-Math.exp(-3.6*dt))
    driveAngle+=driveSpeed*dt
    const pinX=R*cos(driveAngle), pinY=BY+R*sin(driveAngle)
    const wrist=pinY-Math.sqrt(link*link-pinX*pinX)
    shoe.position.y=wrist-.33
    bellows.scale.y=shoe.position.y-baseY
    conrod.position.y=wrist
    conrod.rotation.z=-Math.asin(pinX/link)
    crank.rotation.z=driveAngle
    second.rotation.z=-driveAngle*32/19+.157
    flameFace.uniforms.seconds.value=time
    flameFace.uniforms.air.value=.36*driveSpeed*(.65-.22*cos(driveAngle))
  }
  if(typeof batch==='function'){
    batch(ironwork,true)
    for(const p of [crank,second,shoe,bellows])batch(p)
  }

  function tick(dt){
    runChest(dt)
    time+=dt
    right.position.x=X+S.dieSlide
    for(const [o,id] of dogs)o.rotation.y=S[id]
    hand.rotation.z=crucible.rotation.z=S.pitcher
    const tilt=-S.pitcher, c=cos(tilt),s=sin(tilt)
    // The head drops as metal leaves the bowl. The lip bears a permanent
    // index, but the width of the stream and its actual landing point matter.
    const head=tilt-.41-.70*S.bronze
    const rate=hot()&&!cool()&&!S.cast&&head>0?head/.45:0
    const startX=P+lip[0]*c+lip[1]*s,startY=H+lip[1]*c-lip[0]*s
    const fall=Math.sqrt(2*Math.max(.02,startY-(Y+.14))/9.81)
    const dx=(.148+.548*rate+1.08*Math.max(0,tilt-.93))*fall
    const endX=startX+dx
    const caught=Math.abs(endX-inletX)<.13
    const overflowing=rate>1.22
    waning=tilt>.33&&S.bronze>0&&S.bronze<1&&(rate<.32||!caught)
    const receiving=rate>0&&caught&&!overflowing&&bleed<=0
    if(rate>0&&pourNow<=0)sfx('pour',F,.72)
    pourNow=rate
    soundState.pour=cl(rate,0,1)
    fade=cl(fade+dt*(rate>0?1:-2),0,1)
    splatter=Math.max(0,splatter-dt*1.75)
    if(bleed>0){
      S.bronze=Math.max(0,S.bronze-dt*.95)
      S.cured=0
      if(tilt<.16)bleed=Math.max(0,bleed-dt*1.2)
    }else if(rate>0){
      if(overflowing){
        splatter=Math.max(splatter,.55)
        if(fade>.36)spoil('The sprue floods. The charge spills back.')
      }else if(!caught){
        splatter=Math.max(splatter,.28)
      }else if(S.dieSlide>.012||!sealed()){
        S.bronze=Math.min(.48,S.bronze+dt*.42*rate)
        if(S.bronze>.45)spoil(S.dieSlide>.012?'Bronze escapes through the open seam.':'The pressure lifts an unsecured jaw.')
      }else if(!success()){
        S.bronze=Math.min(1,S.bronze+dt*rate*.19)
        if(success()){sfx('strike',F,.55);say('The riser is full. The stream is keeping the bronze hot.')}
      }
    }else if(success()&&tilt<.17&&!cool()){
      S.cured=Math.min(1,S.cured+dt*.26)
      if(cool())sfx('latch',F,.86)
    }else if(!success()&&S.bronze>0&&tilt<.19){
      S.bronze=Math.max(0,S.bronze-.055*dt)
    }
    if(waning&&!crossing)sfx('hiss',F,.39)
    crossing=waning
    bath.material=hot()&&!success()?fireglass:quiet
    bath.position.y=.31-.34*S.bronze
    spoutHeat.visible=stream.visible=rate>0
    splash.visible=runner.visible=receiving
    if(S.cast&&castingTime<1&&drag?.c?.id!=='casting'){
      const prev=castingTime
      castingTime=Math.min(1,castingTime+dt*.39)
      if(prev<.64&&castingTime>=.64)sfx('keeper',F,.69)
      if(prev<1&&castingTime===1)sfx('latch',F,.59)
    }
    lift.visible=S.bronze>0&&!S.castCollected
    eye.visible=cool()
    const travel=(start,duration)=>{
      const t=cl((castingTime-start)/duration,0,1)
      return t*t*(3-2*t)
    }
    const rise=travel(0,.27),tiltRing=travel(.09,.31),feedOut=travel(.35,.31)
    const lower=travel(.66,.34)
    lift.rotation.x=-tiltRing*pi/2
    const ct=cos(lift.rotation.x),st=-sin(lift.rotation.x)
    lift.position.x=X+.24*feedOut
    lift.position.z=lineZ-.565*ct+.227*st
    lift.position.y=Y+.057+S.extract+.44*rise+.47*st-.34*lower
    winch=cl(winch+dt*(cool()&&!S.castCollected?1.48:-.88),0,1)
    const endY=lift.position.y+.565*st+.227*ct
    const slack=.232+(railY-endY-.232)*winch*winch*(3-2*winch)
    truck.position.x=lift.position.x
    clasp.position.y=-slack
    barrel.rotation.z=-slack/.107
    for(const line of falls){
      line.position.y=-(slack+.056)*.5
      line.scale.y=slack-.18
    }
    window.castOnRail=!!S.castCollected
    // Cold metal retains a warm brass finish. Its colour changes continuously.
    bronze.emissive.setRGB((1-S.cured)*1.25,(1-S.cured)*.29,(1-S.cured)*.012)
    for(const arc of fronts)arc.geometry.setDrawRange(0,Math.floor(S.bronze*80)*60)
    if(stream.visible){
      for(let i=0;i<=strands;i++){
        const u=i/strands,x=startX+dx*u,y=startY-4.905*(fall*u)**2
        const bend=Math.atan2(dx,9.81*fall*fall*u)
        const w=.046*Math.sqrt(rate)*(1-.30*u)*(1+.04*sin(16*u-time*27))
        for(let j=0;j<facets;j++){
          let q=tau*j/facets,r=w*cos(q)
          point.setXYZ(i*facets+j,x+cos(bend)*r,y+sin(bend)*r,Z+w*sin(q))
        }
      }
      point.needsUpdate=true
    }
    const split=bleed>0&&!sealed()
    leaks.forEach(o=>o.visible=split);trough.visible=split
    spray.forEach((o,i)=>{
      o.visible=splatter>0||rate>0&&i<4
      const p=(time*(1.74+.072*i)+i*.35)%1,a=i*2.4,r=(.065+splatter*.27)*p
      o.position.set(split?X+r*cos(a):endX+r*cos(a),Y+.14+(.08+splatter*.19)*4*p*(1-p),Z+r*sin(a)+(split?.59:0))
    })
  }
  function status(){
    if(S.cast&&!S.castCollected)return "The casting hangs from the bail."
    if(S.cast)return 'The empty mould bears the imprint of the new drive ring.'
    if(bleed>0)return 'The reject trough is open. The ladle refills at its upright stop.'
    if(cool())return open()?'The ring rests loose on the ejector bed.':'The bronze has contracted. The dogs are free again.'
    if(success())return S.pitcher<-.17?'The ring is full. The trunnion is still tipped.':'The glow is fading from the casting.'
    if(waning)return 'The bronze level falls in the bowl. The shortening stream needs more tilt.'
    if(pourNow>0)return 'Two fronts of metal run from the sprue toward the far vent.'
    if(!hot())return 'The mould can be fitted cold. The ladle has no drive.'
    if(S.dieSlide>0)return 'A line of daylight cuts through the split mould.'
    if(!sealed())return 'The seam meets. The core can still shift under pressure.'
    return 'The dogs bite into the far jaw. The crucible glows.'
  }
  if(typeof batch==='function')for(const p of [bed,hand,left,right,scale])batch(p)
  station(F,{
    views:[
      {name:'Foundry',at:world(0,1.97,1.85),az:-.05,el:.445,d:4.6,span:3.62,width:5.17},
      {name:'Split mould',at:world(.50,1.45,Z),az:0,el:1.115,d:2.6,span:2.48,width:3.12}
    ],
    note:'Bright arcs on the core trace where the dogs fold away. Marks on the other half match their feet. The trunnion bears two patches of wear. The shallower the bowl, the shorter the stream.',
    status,tick
  })
}
