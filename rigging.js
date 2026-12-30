"use strict";
// West lifting road and folding observatory. All distances in metres.
{
  const rivet=new T.SphereGeometry(1,10,7)
  const ball=(p,m,x,y,z,r)=>mesh(p,r<.091?rivet:sphere,m,x,y,z,r,r,r)
  function pool(p){
    // Merge small identical pins after all hinge points are fixed.
    const inv=new T.Matrix4(), sets=new Map()
    p.updateWorldMatrix(true,true);inv.copy(p.matrixWorld).invert()
    p.traverse(o=>{if(o.geometry!==rivet||o.isInstancedMesh)return
      if(!sets.has(o.material))sets.set(o.material,[])
      sets.get(o.material).push(o)
    })
    for(let [m,list] of sets)if(list.length>2){
      let inst=new T.InstancedMesh(rivet,m,list.length)
      list.forEach((o,j)=>{inst.setMatrixAt(j,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()})
      p.add(inst)
    }
  }
  const bed=.33,maxLift=2.27
  const carbon=mat(0x10232c,46), nickel=mat(0xe3edf1,92), titanium=mat(0x637785,75), enamel=mat(0x9dbdba,75)
  const coral=mat(0xea5432,42),sky=flat(0x5ef3eb),opal=flat(0xffecc0),danger=flat(0xff6629)
  const polish=tex((c,n)=>{
    c.fillStyle='#f6f9ff';c.fillRect(0,0,n,n)
    for(let k=0;k<2800;k++){c.fillStyle=k%2?'#4d848e05':'#ffffff14';c.fillRect(rnd()*n,rnd()*n,25+rnd()*118,.94)}
  },256)
  for(let m of [nickel,enamel,titanium,carbon]){
    m.map=polish
    m.specular.setHex(0xddeafa)
  }
  init({keelFit:false,ks:0,seatFit:false,chair:0,cs:0,weightHung:false,mass:0,ringFit:false,rail:0,
    rimLoaded:!!(S.ringFit||S.rail),rimTaken:false,raceReady:false,spin:0,padL:0,padR:0,ringTrue:false,travel:10,cable:1.84,clevis:0,dock:false,
    height:[0,0,0,0],stuck:[false,false,false,false],shellFit:false,canopyFit:false,visor:1.72,roofDrop:0})
  // Before the grip was carried, extraction fitted it immediately. Preserve
  // an existing installation, including a partly pushed runner.
  init({gripFitted:!!S.seatEarned})
  if(S.cs>0||S.seatFit)S.gripFitted=true
  // Early builds could mark a drive fitted before its housing existed.
  // Keep the earned part, never leave it suspended in an empty berth.
  if(S.ringTrue&&!S.shellFit&&!S.coreFit){
    Object.assign(S,{cast:true,castCollected:true,rimLoaded:true,ringFit:true,rail:1.87,
      raceReady:true,rimTaken:true,ringTrue:false})
  }
  // Upgrade the original parked height only before the hoist becomes usable.
  if(!S.dock&&!S.keelFit&&!S.weightHung&&S.travel===10&&S.cable===.62)S.cable=1.84
  if(!S.canopyFit)S.visor=1.72
  const greenLight=flat(0xc8ffbc), darkGlass=glass.clone()
  darkGlass.opacity=.26
  let retreat=S.dock?1:0, movement=0, rotation=0, shake=0
  const car=group(hoist), deck=group(hoist), hook=group(hoist), ropes=[]
  const x=()=>S.travel/2, rail=()=>S.dock?5*ease(cl((retreat-.65)/.35,0,1)):x()
  const y=()=>bed+S.cable, free=()=>(S.keelFit||S.weightHung)&&!S.dock
  // Stow each independent fixture only after the last part leaves it.
  // Reconstruct a parked shop immediately when loading a completed save.
  const ease=t=>t*t*(3-2*t)
  const moveTo=(v,target,step)=>v+cl(Number(target)-v,-step,step)
  let mastPark=Number(S.canopyFit),keelPark=Number(S.keelFit)
  let ballastRise=S.keelEarned?1:0,counterRise=S.weight?1:0
  const aprons=[]
  function reject(){sfx("grind",3,.41)}
  function stepSound(a,b,pitch,kind,index){
    if(Math.floor(a/pitch)!==Math.floor(b/pitch))sfx(kind,index,Math.min(.95,.38+Math.abs(a-b)/pitch*.25))
  }
  function motion(ds){if(Math.abs(ds)>.0001)movement=1}
  function jam(){if(shake<.08)sfx('heavy',3,.85);shake=.22}
  function bolt(p,a,b,c){cyl(p,brass,a,b,c,.053,.067,'z');cyl(p,black,a,b,c+.04,.025,.017,'z')}
  // Trolley, four flanged rollers and a grooved winding drum.
  box(car,green,0,0,0,1.86,.29,1.97)
  // The winding carriage extends on paired runners. It takes the empty
  // falls outside the dome before winding them past the crown line.
  const slide=group(car), drum=group(slide,0,-.3,0)
  for(const s of [-1,1]){
    box(car,carbon,s*.795,-.103,.471,.21,.182,1.18)
    box(slide,nickel,s*.795,-.135,-.468,.133,.119,1.266)
    cyl(slide,carbon,s*.795,-.293,0,.081,.15,'x')
  }
  cyl(drum,red,0,0,0,.29,1.65,'x')
  for(let s of [-1,1]){
    for(let t of [-1,1])cyl(car,iron,s*.67,.18,t*.89,.27,.19,'z')
    cyl(drum,brass,s*.77,0,0,.395,.12,'x')
    for(let i=0;i<5;i++)cyl(drum,black,s*(.52+i*.047),0,0,.314,.028,'x')
    // Each lower block carries two falls. The standing end is fixed to
    // the trolley, and the running end winds onto the inboard drum.
    const block=group(hook,s*.72,.73,0)
    cyl(block,titanium,0,0,0,.145,.099,'x')
    for(let t of [-1,1]){
      box(block,iron,t*.063,-.086,0,.031,.34,.29)
      cyl(block,nickel,t*.087,0,0,.046,.031,'x')
      ropes.push({s,t,fall:cyl(hoist,carbon,0,0,0,.026,1)})
    }
    box(slide,titanium,s*.72,-.201,-.147,.114,.28,.095)
    rod(hook,iron,[s*.72,.51,0],[s*.72,.51,.76],.058)
    cyl(hook,steel,s*.72,.51,.78,.113,.12,'z')
    box(hook,red,s*.64,.51,.84,.18,.18,.13)
  }
  const bar=group(hook,0,.51,.86)
  cyl(bar,gold,.04,0,0,.061,1.68,'x');ring(bar,red,.96,0,0,.15,.048)
  const handle=group(car,0,-.18,1.14)
  for(let s of [-1,1])rod(handle,brass,[s*.48,.17,0],[s*.48,-.25,0],.062)
  cyl(handle,red,0,-.25,0,.102,1.08,'x')
  plaque(car,'WEST     ◇     EAST',0,.025,1,1.54)
  // The crossing pipes clear both trolley ropes but obstruct a panel cassette.
  // Both aprons approach the load at z ±0.7, leaving a narrow transfer pocket.
  for(let s of [-1,1]){
    const a=group(hoist,-1.26,0,.76*s), b=group(hoist,-3.62,0,.76*s)
    aprons.push({a,b})
    for(let [p,mid,len] of [[a,1.11,2.22],[b,4.25,1.74]]){
      cyl(p,green,0,mid,0,.205,len)
      for(let end of [-1,1])cyl(p,brass,0,mid+end*(len/2-.12),0,.243,.156)
      cyl(p,iron,0,mid,0,.218,.146)
      for(let j=-1;j<=1;j++)box(p,gold,0,mid+j*.21,.214,.34,.055,.05).rotation.z=.56
      cyl(p,red,0,mid,0,.13,.13,'z')
    }
    cyl(b,iron,0,5.43,0,.084,.65)
  }
  // A pair of retractable hand lines drive opposed pawls. Pay out one
  // stroke on either side, then the unloaded line returns under spring force.
  const low=3.74, high=1.38, radius=1.015, min=1.99, max=.75
  // The pendant arm slews from alongside the rail only under load.
  const elbow=group(hoist,1.057,0,.083)
  let swung=Number(free())
  const tackle=group(elbow,-1.057,0,-.083), lines=[], stroke=1.16, rest=2.32, pitch=.058
  box(tackle,titanium,1.248,5.55,1.48,1.278,.169,.184)
  for(let t of [-1,1]){
    rod(tackle,titanium,[.797,5.52,.74+t*.12],[1.248+t*.48,5.55,1.48],.071)
    rod(tackle,carbon,[1.248+t*.427,5.55,1.48],[1.248+t*.427,3.74,1.48],.03)
    // Enclosed control cables connect the opposed dogs to the clutch at
    // the right end of the drum, clear of the lower block at full lift.
    tube(tackle,carbon,[[1.248+t*.291,3.77,1.48],[1.248+t*.291,5.12,1.48],
      [1.181+t*.132,5.24,1.24],[1.051+t*.067,5.24,.331]],.027)
    cyl(tackle,nickel,1.248+t*.291,3.842,1.48,.046,.147)
  }
  cyl(tackle,titanium,.969,5.24,0,.173,.43,'x')
  box(tackle,carbon,1.057,5.24,.083,.277,.436,.582)
  for(let h of [5.111,5.369])box(tackle,titanium,1.057,h,.372,.252,.048,.037)
  box(tackle,carbon,1.248,3.63,1.48,1.097,.36,.255)
  for(let off of [-.16,.16])box(tackle,titanium,1.248,3.63+off,1.48,1.123,.046,.284)
  const lamp=cyl(tackle,fire,1.248,3.63,1.63,.062,.041,'z')
  // 0 in the wall recess, 1 carried, 2 pinned into the pendant.
  // A pre-existing rig that has already moved retains its working dogs.
  const oldRig=S.dock||S.travel!==10||S.used.hoistLine||S.used.brakeLine||S.cable!==1.84
  init({haulDog:oldRig?2:0,brakeCam:oldRig?2:0,haulCover:0,brakeCover:0})
  let eccentric
  function pendantPart(sign,dx,material,pawl){
    const haul=sign===1,key=haul?'haulDog':'brakeCam',cover=haul?'haulCover':'brakeCover'
    const name=haul?'Ratchet pawl':'Eccentric'
    const X=haul?-3.09:3.12,Z=haul?7.09:-5.66,Y=haul?1.33:1.98
    const casework=group(hoist,X-5,Y,Z-1)
    casework.rotation.y=sign*pi/2
    casework.userData.recess=true
    const lens=[X+sign*1.87,Y,Z,sign*pi/2,1.94,2.12,X+sign*.29,0,1.58]
    const point=o=>()=>o.getWorldPosition(V()).toArray()
    const bindCase=(o,id,grip,props)=>bind(o,{station:3,id,lens,hit:point(grip),...props})
    box(casework,carbon,0,0,.094,.79,.78,.055)
    for(const t of [-1,1]){
      box(casework,nickel,t*.384,0,.189,.037,.82,.176)
      box(casework,titanium,0,t*.373,.19,.76,.043,.174)
      if(haul)box(casework,brass,t*.346,-.36,.294,.024,1.48,.026)
      else box(casework,brass,-.36,t*.346,.294,1.48,.024,.026)
    }
    const lid=group(casework,0,0,.311)
    box(lid,green,0,0,0,.706,.73,.045)
    for(let j=-2;j<=2;j++)box(lid,iron,0,j*.073-.048,.032,.54,.036,.044)
    const lip=group(lid,0,.234,.067)
    if(!haul){lip.position.set(.252,0,.067);lip.rotation.z=pi/2}
    cyl(lip,material,0,0,0,.039,.365,'x')
    for(let t of [-1,1])cyl(lip,brass,t*.159,0,-.029,.041,.093,'z')
    plaque(lid,haul?'LIFT  /  I':'CAM  /  II',0,-.281,.025,.48)
    bindCase(lid,cover,lip,{name:'Inspection shutter',kind:'pull',axis:haul?[0,-1,0]:[0,0,-1],
      enabled:()=>S[key]===0,get:()=>S[cover],set:v=>{S[cover]=cl(v,0,.726)},
      end:()=>{if(S[cover]>.59){S[cover]=.726;sfx('latch',3)}else S[cover]=0}})
    function component(parent,finish){
      const g=group(parent)
      if(haul){
        box(g,finish,.036,0,0,.218,.074,.045)
        box(g,finish,.117,-.04,0,.056,.1,.045).rotation.z=-.34
      }else{
        cyl(g,finish,.031,0,0,.113,.046,'z')
        box(g,brass,-.074,0,0,.135,.043,.038)
      }
      ring(g,brass,0,0,.029,.051,.014)
      cyl(g,black,0,0,.028,.036,.018,'z')
      return g
    }
    cyl(casework,nickel,0,0,.155,.032,.089,'z')
    const spare=component(casework,material)
    spare.position.z=.172;spare.scale.setScalar(1.65)
    // Differential rack. Opposite tooth hands on the eccentric case.
    // Each lever moves its rack twice as far as the coupled follower.
    const rack=key+'Rack',hand=haul?1:-1
    init({[rack]:[0,0]})
    const stops=haul?[1,-1]:[1,1]
    const keepers=[],gap=.06
    const released=()=>S[rack].every((n,i)=>n===stops[i])
    for(const i of [0,1]){
      const side=i?1:-1,g=group(casework,0,side*.239,.242)
      keepers.push(g)
      const tab=cyl(g,material,0,0,.019,.055,.04,'z')
      for(const d of [-1,1]){
        box(g,brass,.071*d,0,.012,.016,.103,.026)
        box(casework,nickel,gap*stops[i]+d*.071,side*.323,.213,.021,.049,.026)
      }
      for(let j=-6;j<=6;j++)box(casework,j===stops[i]?mint:iron,j*gap,side*.304,.209,.024,.019,.021)
      box(g,steel,0,0,-.017,.296,.065,.037)
      const jaw=box(casework,nickel,0,side*.144,.252,.074,.164,.035)
      g.userData.jaw=jaw
      let initial
      bindCase(g,rack+i,tab,{kind:'pull',axis:[0,0,-sign],name:'Differential keeper',
        enabled:()=>S[key]===0&&S[cover]>.64,
        get:()=>S[rack][i]*gap,
        start(){initial=S[rack].slice()},
        set(v){
          const a=initial[i],b=initial[1-i]
          const n=cl(Math.round((v/gap-a)/2),Math.ceil((-4-a)/2),Math.floor((4-a)/2))
          if(Math.abs(b+hand*n)>4||S[rack][i]===a+2*n)return
          S[rack][i]=a+2*n;S[rack][1-i]=b+hand*n
          sfx(released()?'latch':'click',3,.58)
        }})
    }
    bindCase(spare,key,spare,{name,kind:'tap',enabled:()=>S[key]===0&&S[cover]>.64&&released(),
      tap:()=>{S[key]=1;sfx('click',3);announce(name+' · carried')}})
    const socket=group(tackle,dx,3.63,1.626)
    box(socket,black,0,0,0,.302,.257,.026)
    ring(socket,material,0,0,.017,.068,.012)
    cyl(socket,nickel,0,0,.041,.029,.081,'z')
    if(haul)component(pawl,material)
    else{
      // The lowering brake is integral. The removable eccentric belongs
      // to the journal's right shoe.
      cyl(pawl,nickel,0,0,.049,.061,.08,'z')
      box(pawl,brass,0,0,.098,.092,.019,.015)
      eccentric=component(group(pod),material)
    }
    plaque(tackle,haul?'I':'−',dx,3.837,1.655,.19)
    if(haul)bind(socket,{station:3,id:'fit'+key,name,hit:point(socket),kind:'tap',
      enabled:()=>free()&&swung===1&&S[key]!==2,
      tap:()=>{
        if(S[key]===0){announce(name+' · empty spindle');sfx('grind',3,.32);return}
        S[key]=2;sfx('latch',3);announce(name+' · fitted')
      }})
    return {key,sync(){
      if(haul)lid.position.y=-S[cover]
      else lid.position.x=-S[cover]
      keepers.forEach((g,i)=>{
        g.position.x=S[rack][i]*gap
        g.userData.jaw.position.y=(i?1:-1)*(S[key]||S[rack][i]===stops[i]?.236:.144)
      })
      spare.visible=S[key]===0
      pawl.visible=!haul||S[key]===2
    }}
  }
  for(const sign of [1,-1]){
    const dx=1.248-sign*.336, material=sign===1?coral:enamel
    const hand=group(tackle,dx,rest,1.48)
    const strand=cyl(tackle,oak,dx,0,1.48,.029,1)
    const pawl=group(tackle,dx,3.63,1.64)
    const part=pendantPart(sign,dx,material,pawl)
    cyl(tackle,titanium,dx,3.445,1.48,.081,.128)
    cyl(tackle,carbon,dx,3.379,1.48,.058,.041)
    for(let side of [-1,1]){
      rod(hand,titanium,[side*.192,0,0],[side*.029,.232,0],.036)
      cyl(hand,carbon,side*.182,0,0,.077,.051,'x')
      // Arrow stamped into the line ferrule indicates the load direction.
      box(hand,opal,side*.037,.292,.066,.104,.026,.012).rotation.z=-sign*side*.689
    }
    box(hand,carbon,0,.283,0,.189,.145,.115)
    cyl(hand,material,0,0,0,.066,.342,'x')
    cyl(hand,titanium,0,.362,0,.061,.081)
    for(let i=-3;i<=3;i++)cyl(hand,carbon,i*.039,0,0,.068,.01,'x')
    const whipping=group(tackle,dx,rest,1.48)
    for(let i=0;i<4;i++)cyl(whipping,material,0,.424+.123*i,0,.037,.041)
    batch(hand,true)
    const line={part,hand,strand,whipping,pawl,sign,pull:0,held:false}
    lines.push(line)
    bind([hand,strand],{station:3,id:sign===1?'hoistLine':'brakeLine',
      name:sign===1?'Haul line':'Lowering brake',kind:'pull',axis:[0,-1,0],
      hit:()=>[x()+dx,rest-line.pull,2.48,.134],
      enabled:()=>free()&&swung===1,get:()=>line.pull,start:()=>{line.held=true},
      set:v=>{
        if(!free())return reject()
        const next=cl(v,0,stroke)
        // Only the downward stroke carries the load. Feeding the line upward
        // leaves the dog engaged, even when reversing during a single drag.
        const teeth=Math.floor((next+.00001)/pitch)-Math.floor((line.pull+.00001)/pitch)
        line.pull=next
        if(teeth<=0)return
        if(sign===1&&S[part.key]!==2){
          if(next-teeth*pitch<pitch){sfx('grind',3,.35);announce(sign===1?'Ratchet spindle empty':'Brake spindle empty')}
          return
        }
        let n=cl(S.cable+sign*teeth*pitch/2,0,maxLift)
        if(Math.abs(x()-low)<radius-.001&&n<min){n=min;jam()}
        if(Math.abs(x()-high)<radius-.001&&n>max){n=max;jam()}
        if(n===S.cable){jam();return}
        stepSound(n,S.cable,.087,'ratchet',3)
        motion(S.cable-n);S.cable=n
      },end:()=>{line.held=false;if(line.pull>.03)sfx('latch',3,.45)}})
  }
  bind([handle,car],{station:3,id:'traverse',name:'Travelling beam',kind:'pull',axis:[1,0,0],
    enabled:()=>free(),get:x,set:v=>{
      if(!free())return reject()
      let n=cl(v,0,5)
      for(let [at,blocked] of [[low,S.cable<min],[high,S.cable>max]])if(blocked){
        if(x()>at&&n<at+radius){jam();n=at+radius}
        if(x()<at&&n>at-radius){jam();n=at-radius}
      }
      stepSound(n,x(),.32,'gear',3)
      motion(x()-n);S.travel=n*2
    },end:()=>sfx('latch',3)})
  bind(bar,{station:3,id:'clevis',name:'Sling pin',kind:'pull',axis:[1,0,0],enabled:()=>free(),get:()=>S.clevis,
    set:v=>{
      if(S.dock)return
      if(x()>.055||S.cable>.032){jam();say('The pin binds under load.');return}
      S.clevis=cl(v,0,.74)
    },end:()=>{
      if(S.clevis<.71){S.clevis=0;return}
      S.travel=S.cable=0;S.dock=true
      podCycle.start('unship');sfx('cradle',3);reveal(3,'unship')
    }})
  const keel=group(pod), couch=group(pod,0,.33,0), gantry=group(pod,0,.33,0)
  // No vehicle geometry is exposed in the empty bed until a station releases it.
  for(let [h,r,d,m] of [[.08,2.16,.16,black],[.17,2,.06,titanium],[.23,1.97,.08,carbon],[.29,1.48,.08,carbon]])
    cyl(pod,m,0,h,0,r,d)
  for(let r of [1.18,1.5,1.86,2.12])ring(pod,r===1.86?sky:nickel,0,.32,0,r,.022,'y')
  for(let i=0;i<48;i++){let a=i*pi/24;box(pod,i%6?titanium:lit,1.69*cos(a),.302,1.69*sin(a),i%6?.11:.28,.061,.034).rotation.y=-a}
  batch(pod)
  for(let [h,r,d,m] of [[.12,.91,.23,black],[.23,.96,.064,nickel],[.38,.91,.23,carbon],[.53,.91,.076,titanium]])
    cyl(keel,m,0,h,0,r,d)
  const roof=group(gantry),chair=group(couch,0,.682,-.411)
  function tube(p,m,points,r,n=16){
    const path=new T.CatmullRomCurve3(points.map(a=>V(...a)))
    return mesh(p,new T.TubeGeometry(path,n,r,8,false),m,0,0,0)
  }
  window.buildPilotSeat(couch,chair)
  const traces=solar=>tex((ctx,n)=>{
    const haze=ctx.createRadialGradient(254,255,35,252,255,254)
    haze.addColorStop(0,'#c2eef54f');haze.addColorStop(1,'#ecf9fc00')
    ctx.fillStyle=haze;ctx.fillRect(0,0,n,n)
    let state=982;const noise=()=>((state=state*48271%2147483647)/2147483647)
    function palm(x,y,w,s,a){
      ctx.save();ctx.translate(x,y);ctx.scale(w*s,w*1.56);ctx.rotate(a)
      function dab(x,y,rx,ry,angle){
        ctx.save();ctx.translate(x,y);ctx.rotate(angle)
        for(let j=0;j<rx*ry*1.28;j++){
          const angle=noise()*tau,r=Math.sqrt(noise())
          ctx.fillStyle=noise()>.58?'#aff7ffb1':'#fff8cbd4'
          ctx.fillRect(rx*r*cos(angle),ry*r*sin(angle),.45+noise()*1.36,.47+noise()*.53)
        }
        ctx.restore()
      }
      dab(0,5,42,32,0);dab(-21,25,25,41,-.28);dab(19,35,18,31,.38)
      for(let [x,y,a,w] of [[-32,-75,-.17,9],[ -9,-88,-.045,9.1],[14,-79,.062,8.6],[35,-59,.204,7.1],[-69,-4,-.99,12]]){
        for(let j=0;j<3;j++)dab(x-j*w*2.2*sin(a),y+j*w*2.2*cos(a),w,w*1.14,a)
      }
      ctx.restore()
    }
    palm(168,264,1.38,1,-.08)
    if(!solar)palm(334,354,.91,-1,-.19)
    else{
      // The mast's discharge etched the opposite side of the glass.
      ctx.shadowBlur=8;ctx.shadowColor='#ff9b30'
      function branch(x,y,a,length,level){
        for(let i=0;i<length;i++){
          a+=.41*(noise()-.5)
          const u=x+5*cos(a),v=y+6*sin(a)
          ctx.strokeStyle=level>1?'#ffedb3ec':'#ffa94294'
          ctx.lineWidth=(1+level)*.76*(1-i/length*.85)
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
          if(level&&noise()<.16)branch(u,v,a+(noise()<.5?-1:1)*.76,Math.ceil(length*.48),level-1)
          x=u;y=v
        }
      }
      branch(359,517,-1.64,96,3);branch(359,516,-1.1,45,2)
      ctx.shadowBlur=0
    }
    for(let j=0;j<4000;j++){ctx.fillStyle=noise()<.5?'#fff9e83a':'#cdfafb33';ctx.fillRect(noise()*n,noise()*n,noise()*2,noise()*3)}
  })
  const salt=traces(false),scorch=traces(true)
  const prints=new T.MeshBasicMaterial({map:salt,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.91})
  const mould=window.pressureCarriage({pod,deck,keel,roof,gantry,prints})
  const yoke=mould.yoke
  const keelRails=group(pod)
  for(let s of [-1,1]){
    box(keelRails,carbon,-1.98,.266,s*.437,4.6,.119,.121)
    box(keelRails,nickel,-1.98,.332,s*.437,4.6,.02,.085)
    for(let j=0;j<6;j++)cyl(keelRails,nickel,-2.14-j*.36,.314,s*.437,.054,.186,'z')
    box(keelRails,titanium,-3.92,.131,s*.437,.19,.263,.321)
  }
  batch(keelRails,true)
  const keelGrip=group(keel)
  cyl(keelGrip,coral,0,.392,1,.056,.709,'x')
  for(let s of [-1,1])box(keelGrip,titanium,.302*s,.392,.908,.094,.118,.199)
  bind(keel,{id:'keel',station:4,name:'Ballast',kind:'pull',axis:[1,0,0],enabled:()=>S.keelEarned&&!S.keelFit,
    get:()=>S.ks,hit:()=>[S.ks-3.35,.724,2,.13],set:v=>{
      v=cl(v,0,3.35);stepSound(v,S.ks,.33,'ratchet',4);S.ks=v
    },end:()=>{if(S.ks>3.24){S.ks=3.35;S.keelFit=true;sfx('heavy',4)}}})
  // Three captive runners per side. Full travel leaves 165 mm of overlap.
  const seatTrack=group(pod),middle=group(seatTrack),tips=group(seatTrack)
  seatTrack.name='Pilot guide housings';tips.name='Pilot guide ends'
  for(const side of [-1,1]){
    const x=.398*side
    box(seatTrack,carbon,x,.812,.015,.116,.076,.79)
    for(const z of [-.305,.335]){
      box(seatTrack,titanium,x,.754,z,.149,.056,.105)
      cyl(seatTrack,nickel,x+side*.063,.811,z,.025,.024,'x')
    }
    box(middle,titanium,x,.861,.015,.084,.035,.79)
    box(tips,nickel,x,.891,.015,.054,.03,.79)
    box(tips,carbon,x,.886,.393,.093,.055,.036)
    box(tips,mint,x,.886,.413,.056,.014,.006)
  }
  // Fixed-length knee braces unfold from the sled. Their moving ends
  // share the same journals as the backrest, even on a partial stroke.
  const braces=[],linkLength=.508
  for(const s of [-1,1]){
    const x=s*.573
    const knee=group(couch,x,0,0),ankle=group(couch,x,.527,.257)
    const shoulder=group(chair,x,.405,-.169)
    for(const pin of [ankle,shoulder]){
      cyl(pin,carbon,-.101*s,0,0,.043,.217,'x')
      cyl(pin,nickel,.012*s,0,0,.041,.051,'x')
    }
    cyl(knee,carbon,0,0,0,.064,.098,'x')
    cyl(knee,nickel,s*.055,0,0,.051,.019,'x')
    cyl(knee,coral,s*.069,0,0,.024,.013,'x')
    const links=[1,-1].map(t=>{
      const arm=group(knee,s*t*.023,0,0)
      box(arm,t>0?carbon:titanium,0,linkLength/2,0,.035,linkLength,.063)
      box(arm,nickel,0,linkLength/2,.032,.019,linkLength-.079,.008)
      return arm
    })
    braces.push({knee,ankle,links})
  }
  // A seated back is captured by the over-centre links, including on reload.
  if(S.seatFit){S.cs=1.25;S.chair=1.06}

  function unfoldSeat(dt){
    const t=chair.rotation.x
    const dy=.682+.405*cos(t)+.169*sin(t)-.527
    const dz=-.411+.405*sin(t)-.169*cos(t)-.257
    const ratio=Math.sqrt(Math.max(0,linkLength**2/(dy*dy+dz*dz)-.25))
    const y=dy*.5+dz*ratio,z=dz*.5-dy*ratio
    for(const {knee,ankle,links} of braces){
      knee.position.y=ankle.position.y+y
      knee.position.z=ankle.position.z+z
      links[0].rotation.x=Math.atan2(-z,-y)
      links[1].rotation.x=Math.atan2(dz-z,dy-y)
    }

  }
  const seatGrip=window.carriageHandle
  const gripSocket=group(couch,0,.661,.485)
  box(gripSocket,carbon,0,0,-.018,.402,.1,.051)
  for(const sign of [-1,1]){
    cyl(gripSocket,nickel,sign*.094,0,.02,.054,.055,'z')
    cyl(gripSocket,black,sign*.094,0,.051,.039,.012,'z')
  }
  const runnerOpen=()=>!S.canopyFit||S.visor>=1.33
  const harnessFree=()=>S.seatEarned&&S.cs===1.25&&!S.seatFit&&!S.coreFit&&(!S.canopyFit||S.visor>=1.33)
  // Recess the working bars into their housings when the catches engage.
  const bail=group(chair,0,1.084,0),sockets=[]
  bail.name='Harness bail'
  cyl(bail,coral,0,0,0,.059,.42,'x')
  for(const side of [-1,1]){
    cyl(bail,nickel,side*.19,0,0,.064,.036,'x')
    cyl(bail,mint,side*.155,0,0,.061,.018,'x')
    box(bail,titanium,side*.19,-.075,0,.036,.15,.044)
    const socket=box(couch,carbon,side*.156,.661,.483,.082,.091,.063)
    sockets.push(box(couch,coral,socket.position.x,.661,.519,.05,.025,.012))
  }
  let runnerLock=S.cs===1.25?1:0,bailOut=harnessFree()?1:0
  bind(couch,{id:'couch',station:4,name:'Seat runner',kind:'pull',axis:[0,0,-1],enabled:()=>S.gripFitted&&S.cs<1.25&&runnerOpen(),
    get:()=>S.cs,hit:()=>[0,1,2.735-S.cs,.13],set:v=>{S.cs=cl(v,0,1.25)},
    end:()=>{if(S.cs>1.13){S.cs=1.25;sfx('latch',4)}}})
  bind(chair,{station:4,id:'seatback',kind:'pull',name:'Harness',axis:[0,1,0],
    enabled:harnessFree,
    hit:()=>[0,1.065+S.chair,.59+1.067*cos(Math.asin(S.chair/1.06)),.139],
    get:()=>S.chair,set:v=>{
      if(S.seatFit||S.canopyFit&&S.visor<1.33)return
      S.chair=cl(v,0,1.06)
    },end:()=>{if(!S.seatFit&&S.chair>.974){S.chair=1.06;S.seatFit=true;sfx('latch',4)}}})
  // Counterweight rides a sprung rail. Hanging the mass also takes up hoist slack.
  const weightRail=group(pod,-3.94,0,-.48),mass=group(weightRail)
  for(let i of [-1,1]){
    cyl(weightRail,titanium,i*.225,1.82,0,.032,3.08)
    box(weightRail,carbon,0,1.8+i*1.49,0,.584,.137,.195)
  }
  cyl(weightRail,coral,0,2.74,.061,.056,.57,'x')
  for(let [r,h,d,m] of [[.177,0,.439,nickel],[.194,.2,.041,carbon],[.178,.247,.02,mint],[.194,-.207,.046,carbon]]){
    cyl(mass,m,0,h,0,r,d)
  }
  cyl(mass,coral,0,0,.243,.055,.468,'x')
  for(let s of [-1,1])rod(mass,carbon,[s*.157,0,0],[s*.157,0,.234],.034)
  const pulleyLine=cyl(weightRail,carbon,0,2.44,0,.019,1)
  // The bell-crank at the top of the guide carries the return over the shoulder.
  const sheave=wheel(weightRail,.158,3.29,.004,.139,5,nickel)
  cyl(weightRail,carbon,.296,3.832,0,.016,1.094)
  const idler=wheel(weightRail,.434,4.381,.004,.139,5,nickel)
  cyl(weightRail,carbon,2.013,4.52,0,.016,3.176,'x')
  cyl(weightRail,titanium,.437,4.984,-.056,.035,1.33)
  const sling=cyl(weightRail,carbon,3.592,4.39,0,.016,.32)
  bind(mass,{station:4,id:'counter',kind:'pull',axis:[0,1,0],name:'Counterweight',get:()=>S.mass,
    hit:()=>[-3.94,1+S.mass,.765,.134],enabled:()=>S.weight&&!S.weightHung,
    set:v=>{S.mass=cl(v,0,1.6)},end:()=>{if(S.mass>1.46){S.mass=1.6;S.weightHung=true;sfx('latch',4)}}})
  // A release rail sits above the bed; the perimeter gasket compresses against the last skin.
  bind(roof,{station:4,id:'canopy',kind:'pull',name:'Canopy yoke',axis:[0,-1,0],
    enabled:()=>S.weight&&!S.canopyFit,get:()=>S.roofDrop,
    origin:()=>yoke.getWorldPosition(V()).toArray(),hit:()=>yoke.getWorldPosition(V()).toArray(),
    set:v=>{
      const limit=S.shellFit&&S.weightHung&&S.ringTrue?1.08:S.shellFit?.8:.48
      v=cl(v,0,limit);stepSound(v,S.roofDrop,.155,'ratchet',4);S.roofDrop=v
    },end:()=>{if(S.roofDrop>.991&&S.ringTrue&&S.shellFit&&S.weightHung){S.roofDrop=1.08;S.canopyFit=true;podCycle.start('gasket');sfx('pressureSeal',4);reveal(4,'gasket')}else S.roofDrop=0}})
  // Two journal pads set concentricity. Loose bearings precess; over-tight ones seize.
  const pads=[]
  // West wall, immediately north of the winding cupboard. Machine coordinates
  // run along the wall (-Z). Keep the rail travel in legacy save units.
  const benchX=-8.24,benchY=1.62,benchZ=-1.71
  const axle=group(pod,benchX,benchY,benchZ-pod.position.z)
  axle.name='Wall lathe';axle.rotation.y=pi/2
  const skid=group(axle),rotor=group(skid),bearingCage=group(axle)
  rotor.name='Drive ring'
  const bedLens=[-4.98,benchY,-1.39,pi/2,2.56,4.35,benchX,0,3.02]
  axle.userData.workLens=bedLens
  const lathe=(part,control)=>bind(part,{...control,lens:bedLens})
  const backing=group(axle,-.32,0,-.42)
  box(backing,carbon,0,0,-.22,3.39,2.03,.55)
  box(backing,green,0,0,.074,3.31,1.96,.099)
  for(const sign of [-1,1]){
    box(backing,nickel,0,sign*.95,.148,3.33,.047,.08)
    box(backing,titanium,sign*1.61,0,.15,.07,1.91,.09)
    for(let i=-3;i<=3;i++)bolt(backing,i*.48,sign*.85,.15)
  }
  // Cast uprights carry the load to the sill, clear of the glazing.
  for(const x of [-1.29,1.29]){
    box(backing,carbon,x,-1.22,-.153,.16,.77,.32)
    box(backing,titanium,x,-1.257,.021,.051,.58,.042)
    box(backing,steel,x,-1.556,-.15,.34,.118,.45)
    bolt(backing,x,-1.48,.056)
  }
  box(backing,brass,0,.968,.233,2.61,.09,.28)
  box(backing,mint,0,.919,.312,2.38,.022,.051)
  batch(backing,true)
  const ringGold=mat(0xb99563,55)
  const halo=ring(rotor,ringGold,0,0,0,.563,.081)
  for(let h of [-.061,.061])ring(rotor,nickel,0,0,h,.565,.023)
  for(let i=0;i<13;i++){let a=i*tau/13;box(rotor,i?carbon:coral,.567*cos(a),.567*sin(a),.081,.108,.031,.015).rotation.z=a}
  box(axle,carbon,0,-.361,-.221,.537,.774,.217)
  cyl(axle,titanium,0,0,-.178,.447,.139,'z')
  cyl(axle,carbon,0,0,-.071,.347,.114,'z')
  // Three independent chuck jaws read as empty tooling without the casting.
  const fly=group(axle,0,0,-.021)
  for(let j=0;j<3;j++){
    const jaw=group(fly);jaw.rotation.z=j*tau/3
    box(jaw,steel,0,.278,0,.126,.419,.093)
    box(jaw,nickel,0,.431,.087,.103,.095,.136)
    bolt(jaw,0,.267,.052)
  }
  const rotorLamp=cyl(axle,carbon,0,0,.112,.073,.082,'z')
  for(let i of [0,1]){
    const s=i?1:-1, target=i?.31:.22, key=i?'padR':'padL',arm=group(bearingCage)
    pads.push(arm)
    box(bearingCage,titanium,s*.911,0,-.115,.621,.13,.168)
    box(bearingCage,mint,s*(1.056-target),0,.011,.035,.382,.059)
    box(arm,carbon,0,0,.039,.269,.199,.141)
    if(i){
      const socket=group(arm,0,0,.156)
      cyl(socket,black,0,0,-.028,.096,.052,'z')
      ring(socket,enamel,0,0,.002,.069,.012)
      cyl(socket,nickel,0,0,.025,.029,.061,'z')
      socket.add(eccentric)
      plaque(arm,'II',0,.158,.135,.17)
      lathe(socket,{station:4,id:'fitbrakeCam',name:'Eccentric',kind:'tap',
        enabled:()=>S.ringFit&&!S.raceReady&&S.brakeCam!==2,
        tap(){
          if(!S.brakeCam){announce('Empty brake spindle');sfx('grind',4,.3);return}
          S.brakeCam=2;sfx('latch',4)
        }})
    }else cyl(arm,coral,0,0,.111,.088,.076,'z')
    box(arm,nickel,0,0,.161,.019,.154,.011)
    lathe(arm,{id:key,station:4,name:'Bearing shoe',kind:'pull',axis:[0,0,s],
      enabled:()=>S.ringFit&&(!i||S.brakeCam===2)&&!S.coreFit&&!S.raceReady&&!S.ringTrue,get:()=>S[key],
      hit:()=>[benchX+.16,benchY,benchZ-s*(1.056-S[key]),.104],
      set:v=>{if(Math.abs(S[key]-v)>.001){S.ringTrue=false;runLength=0} S[key]=cl(v,0,.411)},
      end:()=>{if(Math.abs(S[key]-target)<.028){S[key]=target;sfx('click',4)}}})
  }
  let speed=0,runLength=0,inHand=false,clink=0
  const error=()=>Math.abs(.22-S.padL)+Math.abs(.31-S.padR)
  const seized=()=>S.padL>.274||S.padR>.364
  const railStock=group(axle,-.68,-.693,0)
  for(const x of [-1.36,0]){
    box(axle,green,x,-.76,-.14,.18,.23,.41)
    bolt(axle,x,-.765,.075)
  }
  plaque(axle,'JOURNAL   /   TRUING',-.68,-.815,.116,1.12)
  const saddle=group(axle,-1.21,0,.09)
  // The cradle bears the casting all the way to the chuck.
  box(skid,steel,0,-.659,.074,.691,.078,.205)
  for(const s of [-1,1]){
    box(skid,nickel,s*.23,-.636,.013,.108,.105,.112)
    cyl(skid,brass,s*.23,-.602,.075,.061,.31,'z')
  }
  ring(saddle,steel,0,0,-.331,.56,.015)
  for(let j=0;j<4;j++)box(saddle,brass,.56*cos(j*pi/2),.56*sin(j*pi/2),-.302,.062,.062,.032)
  box(railStock,carbon,0,0,0,1.81,.082,.203)
  cyl(railStock,nickel,0,.042,0,.027,1.83,'x')
  lathe(skid,{id:'ringRail',station:4,kind:'pull',axis:[0,0,-1],name:'Cast rim',
    enabled:()=>S.cast&&S.rimLoaded&&!S.ringFit,get:()=>S.rail*1.21/1.87,
    hit:()=>[benchX+.1,benchY+.562,benchZ+1.21-S.rail*1.21/1.87,.13],
    set:v=>{S.rail=cl(v*1.87/1.21,0,1.87)},end:()=>{if(S.rail>1.72){S.rail=1.87;S.ringFit=true;sfx('heavy',4)}}})
  function turn(diff){
    let next=S.spin+diff
    if(Math.abs(Math.floor(next/tau)-Math.floor(S.spin/tau))&&error()>.035)sfx('grind',4)
    runLength+=diff
    S.spin=next
    if(S.brakeCam===2&&Math.abs(runLength)>=tau&&error()<.035&&!S.ringTrue&&!S.raceReady){S.raceReady=true;speed=0;sfx('chime',4)}
  }
  lathe([rotor,fly],{id:'spin',station:4,kind:'turn',axis:[1,0,0],origin:[benchX+.052,benchY,benchZ],name:'Drive rim',
    enabled:()=>S.ringFit&&!S.coreFit&&!S.raceReady&&!S.ringTrue,get:()=>S.spin,
    start:()=>{inHand=true;speed=0},
    set:v=>{
      if(S.raceReady||S.ringTrue)return
      if(seized()){if(clink<=0){sfx('grind',4);clink=.2}return}
      const diff=v-S.spin
      speed=cl(diff*20,-9,9); turn(diff)
    },end:()=>{inHand=false}})
  // Withdraw the rim off the mandrel before offering it up to the port flange.
  // Old saves already marked ringTrue have passed this operation.
  // The port socket follows the actual hull cheek. Its sleeve penetrates
  // the curved skin. A broad shoulder captures the outside edge of the ring.
  const flange=group(mould.shells[1],-2.36,1.63,0)
  flange.name='Drive flange'
  flange.rotation.y=-pi/2
  cyl(flange,green,0,0,-.224,.691,.433,'z')
  ring(flange,titanium,0,0,-.002,.665,.034)
  for(let i=0;i<8;i++){
    const clip=group(flange);clip.rotation.z=(i+.5)*pi/4
    box(clip,steel,0,.66,.039,.066,.097,.108)
    bolt(clip,0,.67,.092)
  }
  cyl(flange,carbon,0,0,-.132,.518,.265,'z')
  ring(flange,nickel,0,0,.018,.487,.022)
  const witnesses=[]
  for(let i=0;i<6;i++){
    const a=i*tau/6
    cyl(flange,titanium,.44*cos(a),.44*sin(a),.039,.055,.067,'z')
    witnesses.push(cyl(flange,opal,.44*cos(a),.44*sin(a),.079,.027,.017,'z'))
  }
  const liftGrip=group(rotor,0,.564,.093)
  cyl(liftGrip,coral,0,0,0,.049,.32,'x')

  lathe(liftGrip,{id:'takeRim',station:4,name:'Trued ring',kind:'pull',axis:[0,1,0],
    enabled:()=>S.raceReady&&!S.rimTaken&&!inHand,get:()=>liftBy,
    set(v){liftBy=cl(v,0,.39)},end(cancelled){
      if(!cancelled&&liftBy>.32){S.rimTaken=true;sfx('keeper',4);announce('Trued ring · carried')}
      liftBy=0
    }})
  let liftBy=0,seatTime=1
  const portLens=[-5.19,1.63,1,-pi/2,2.53,4.1,-2.36,0,2.7]
  flange.userData.workLens=portLens
  // Pocket and socket lie in one touch plane. A missed or cancelled
  // drop never creates a world object or removes the inventory item.
  function transfer(target,id,lens,enabled,fit){
    const seat=id==='fitGrip',axis=seat?'z':'x',icon=$(seat?'gripPocket':'rimPocket')
    const name=seat?'Carriage socket':id==='loadRim'?'Casting saddle':'Drive flange'
    const contact=()=>{
      const at=target.getWorldPosition(V())
      if(seat?!inspection?.dockFace:inspection?.recess!==lens)return at
      const ray=V(-.82,seat&&!$('rimPocket').hidden?.4:-.06,.5).unproject(cam).sub(cam.position)
      return cam.position.clone().addScaledVector(ray,(at[axis]-cam.position[axis])/ray[axis])
    }
    let offered=false
    bind(target,{id,station:4,name,
      lens,inventory:true,kind:'plane',axis:seat?[0,0,1]:[1,0,0],enabled,origin:contact,hit:contact,
      get:()=>Number(!enabled()),
      start(){offered=false},
      move(delta){
        const at=contact().add(delta),screen=project(at)
        const socket=target.getWorldPosition(V())
        // Accept the centre of the held part or the finger above it.
        offered=at.distanceTo(socket)<.29||drag.startPoint.clone().add(delta).distanceTo(socket)<.29
        icon.style.left=screen.x+'px';icon.style.top=screen.y+'px'
      },
      end(cancel){
        icon.style.left='';icon.style.top=''
        if(!cancel&&offered&&enabled()){fit();sfx('keeper',4,.8)}
        offered=false
      }})
  }
  transfer(gripSocket,'fitGrip',undefined,()=>S.seatEarned&&!S.gripFitted&&runnerOpen(),
    ()=>{S.gripFitted=true})
  transfer(saddle,'loadRim',bedLens,()=>S.cast&&S.castCollected&&!S.rimLoaded&&!S.rimTaken&&!S.ringTrue,
    ()=>{S.rimLoaded=true;seatTime=0})
  transfer(flange,'raceSeat',portLens,()=>S.shellFit&&S.raceReady&&S.rimTaken&&!S.ringTrue,
    ()=>{S.ringTrue=true;S.raceReady=false;S.spin=0;seatTime=0})
  const lightIn=light(.27,2.45,1.38,0xffd591,0,3.1)
  // Engraved ground dial, paired carbon runners and inspection lamps.
  const dial=tex((c,n)=>{
    c.translate(n/2,n/2);c.lineCap='round'
    c.fillStyle='#10232f';c.beginPath();c.arc(0,0,490,0,tau);c.fill()
    for(let j=0;j<50000;j++){c.fillStyle=j%2?'#ffb3540c':'#07151723';c.fillRect(rnd()*n-n/2,rnd()*n-n/2,.7+rnd()*15,1)}
    c.strokeStyle=c.fillStyle='#cddbe0'
    for(let r of [318,325,374,377,464,471,481]){
      c.lineWidth=r===374?4:1.5;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    c.font='bold 19px Georgia';c.textAlign='center'
    for(let i=0;i<240;i++){
      c.fillRect(-.66,-462,1.32,i%5?7:i%10?15:23)
      if(i%10===0)c.fillText(String(i/10||24),0,-411)
      if(i%30===0){c.beginPath();c.moveTo(-22,-354);c.lineTo(0,-341);c.lineTo(22,-354);c.stroke()}
      c.rotate(tau/240)
    }
  },1024)
  mesh(pod,new T.CircleGeometry(1.98,96),new T.MeshPhongMaterial({map:dial}),0,.307,0).rotation.x=-pi/2
  const trim=group(pod), cornice=group(roof), cart=group(car), hull=group(keel)
  for(let i=0;i<48;i++){
    const a=i*pi/24, u=sin(a), v=cos(a)
    cyl(trim,titanium,2.067*u,.16,2.067*v,.029,.035)
    if(i%2===1){
      box(hull,titanium,.909*u,.394,.909*v,.052,.17,.026).rotation.y=a
    }
    if(i%6===0){
      const clamp=group(hull,.919*u,.398,.919*v)
      clamp.rotation.y=a
      box(clamp,titanium,0,0,0,.109,.197,.053)
      for(let sign of [-1,1])cyl(clamp,carbon,0,.062*sign,.029,.017,.012,'z')
    }
  }
  for(let s of [-1,1]){
    for(let t of [-1,1]){
      const p=group(trim,1.12*s,0,1.31*t)
      cyl(p,carbon,0,.365,0,.127,.11)
      cyl(p,carbon,0,.457,0,.094,.17)
      cyl(p,lit,0,.559,0,.065,.117)
      cyl(p,titanium,0,.636,0,.116,.048)
      glow(p,0,.556,0,.49)
    }
    box(trim,nickel,1.536*s,.469,0,.919,.043,.112)
    for(let j=0;j<7;j++)box(trim,nickel,(1.265+j*.086)*s,.489,.187,.023,.017,.092)
    for(let k=0;k<4;k++)bolt(cart,s*(.482+.115*k),-.011,1.005)
    box(cart,titanium,0,s*.115,1.003,1.78,.017,.03)
    box(cart,carbon,s*.936,0,0,.062,.34,2.03)
  }

  for(let a of [.31,.46])ring(hull,nickel,0,a,0,.926,.015,'y')
  for(let p of [trim,cornice,cart,hull,chair,drum])batch(p,true)
  for(let p of [fly,rotor])batch(p)
  for(let p of [roof,chair,trim,hull])pool(p)
  // The lifting frame and all test gear stay with the works. The four skins
  // move from the crane datum into the vehicle's local coordinates on transit.
  const fixedRig=group(pod)
  for(const o of [...pod.children])if(![fixedRig,keel,couch,gantry,...mould.shells].includes(o))fixedRig.add(o)
  const vehicle=group(pod), carrier=group(vehicle,5,0,0), feet=group(vehicle)
  vehicle.add(keel,couch,gantry,seatTrack,...mould.shells)
  mesh(feet,new T.CylinderGeometry(.858,.586,.217,12),carbon,0,.23,0)
  for(let i=0;i<4;i++){
    const leg=group(feet)
    leg.rotation.y=pi/4+i*pi/2
    box(leg,carbon,0,.035,.91,.36,.07,.41)
    box(leg,titanium,0,.095,.91,.328,.062,.354)
    for(let s of [-1,1]){
      box(leg,titanium,s*.106,.225,.785,.064,.112,.44).rotation.x=.59
      box(leg,carbon,s*.106,.165,.932,.078,.097,.087)
    }
  }
  batch(feet,true)
  // The governor stands proud of the trunnion when it's tipped flat.
  // Four telescoping rams lift the keel and its bearing as one body,
  // leaving an open centre lane for the two running shoes.
  const jacks=[]
  for(const s of [-1,1])for(const t of [-1,1]){
    const foot=group(fixedRig,s*1.442,0,t*.51),inner=group(foot),cap=group(foot)
    cyl(foot,carbon,0,.234,0,.131,.426)
    cyl(foot,titanium,0,.412,0,.145,.073)
    cyl(inner,nickel,0,.237,0,.101,.45)
    cyl(inner,carbon,0,.437,0,.114,.052)
    cyl(cap,titanium,0,.246,0,.083,.472)
    cyl(cap,carbon,0,.482,0,.126,.096)
    cyl(cap,nickel,0,.539,0,.145,.033)
    cyl(cap,coral,0,.57,0,.148,.031)
    jacks.push({foot,inner,cap})
  }
  podCycle.lift=(rise,stroke)=>{
    vehicle.position.y=rise
    if(S.dock&&!away)deck.position.y=bed+rise
    for(const {foot,inner,cap} of jacks){
      foot.visible=stroke>0
      foot.position.y=-.61*(1-stroke)+rise*.282
      inner.position.y=rise*.36
      cap.position.y=rise*.718
    }
  }
  let away=false
  window.legacyOff=flag=>{
    away=!!flag
    fixedRig.visible=hoist.visible=!away
    const frame=away?carrier:hoist
    if(deck.parent!==frame)frame.add(deck)
    deck.userData.id=away?4:3
    // No floating parts if looking through the observatory before assembly.
    vehicle.visible=!away||!!(S.keelFit&&S.seatFit&&S.shellFit&&S.canopyFit)
    feet.visible=away
  }
  window.legacyOff(false)
  station(3,{
    views:[{name:'Runway',at:[2.8,2.82,1.75],az:0,el:.1,d:5.95,span:6.8,width:8.9},
           {name:'Sling',at:()=>[x(),y()+.75,1.48],az:.1,el:.21,d:3.55,span:3.85},
           {name:'Tackle',at:()=>[x()+.79,2.29,2.13],az:.05,el:.057,d:4.03,span:4.03,width:3.88},
           {name:'Laps',at:[.58,1.82,1],az:0,el:.09,d:4.75,span:4.3,width:4.3}],
    note:'The carriage clears the two stops at different heights. Both shoulders ride the same bridge. If one runs too far ahead, the bridge cants.',
    status:()=>S.shellFit?'Four seams close.':S.dock?'The shoes share one floating bridge.':'The hoist bears against two separate anchors.',
    tick(dt){
      retreat=S.dock?cl(podCycle.age('unship')/3.65,0,1):0
      movement=Math.max(0,movement-dt*3)
      soundState.wind=S.dock&&retreat<1?.7:movement
      shake=Math.max(0,shake-dt)
      const park=ease(cl((retreat-.11)/.5,0,1))
      // The lower crossing beams return into the deck and the high ones
      // retract into the roof before the empty trolley heads back east.
      for(const {a,b} of aprons){
        a.position.y=-2.26*park;b.position.y=2.29*park
        a.visible=b.visible=park<1
      }
      swung=moveTo(swung,free(),dt*1.6)
      elbow.position.x=rail()-5+1.057
      elbow.rotation.y=(1-ease(swung))*pi*.5
      for(let line of lines){
        if(!line.held)line.pull=Math.max(0,line.pull-3.72*dt)
        const h=rest-line.pull+.684*park
        line.hand.position.y=h
        line.whipping.position.y=h
        for(const o of line.whipping.children)o.visible=o.position.y+h<3.37
        line.strand.position.y=(3.39+h+.352)/2
        line.strand.scale.y=3.39-h-.352
        line.part.sync()
        line.pawl.rotation.z=line.sign*.31*sin(line.pull*pi/pitch)
      }
      lamp.material=free()&&S.haulDog===2?greenLight:danger
      car.position.set(rail()-5,5.54,0)
      deck.position.set(x()-5,y(),0)
      deck.rotation.z=.06*shake*sin(shake*42)
      const reach=1.74*(ease(cl((retreat-.18)/.209,0,1))-ease(cl((retreat-.71)/.23,0,1)))
      const lift=.85*ease(cl((retreat-.101)/.213,0,1))+2.97*ease(cl((retreat-.32)/.372,0,1))
      slide.position.z=reach
      hook.position.set(rail()-5,y()+lift,reach)
      hook.visible=true
      bar.position.x=S.clevis
      drum.rotation.x=(S.cable+lift)*2/.3
      for(let {s,t,fall} of ropes){
        const bottom=hook.position.y+.73
        fall.position.set(rail()-5+s*.72,(5.22+bottom)/2,reach+t*.147)
        fall.scale.y=5.22-bottom
      }
    }
  })
  station(4,{
    views:[{name:'Cradle',at:[0,2.162,1.04],az:-.177,el:.222,d:5.36,span:6.21,width:5.36},
           {name:'Keel',at:[-1.66,.67,1],az:.12,el:.72,d:5.25,span:4.21,width:6.1},
           {name:'Seat',at:[0,1.41,1.52],az:.36,el:.61,d:3.65,span:3.29},
           {name:'Rotor',at:[-2.29,1.14,2.14],az:.03,el:.173,d:3.38,span:3.01,width:4.25},
           {name:'Hinge',at:()=>S.canopyFit?[.191,1.98,1.48]:[0,3.33,1.042],az:-.18,el:.301,d:4.03,span:4.47}],
    note:'A loose journal chatters once per revolution. A tight one won’t turn at all. On the test stand my father used the thin line of light between the bearing shoes.',
    status:()=>S.canopyFit?'The pressure glass follows the shoulder.':'A bed with six different couplings.',
    tick(dt){
      // The hydraulic ram starts the lift before the keeper clears. A
      // drop in pressure lowers the ballast until the latch takes its load.
      ballastRise=S.keelEarned?1:cl((S.stroke-.28)/.72,0,1)
      counterRise=S.weight?1:cl(((S.delivery||0)-.42)/.58,0,1)
      keelPark=moveTo(keelPark,S.keelFit,dt*2.2)
      keel.visible=ballastRise>0;keelRails.visible=ballastRise>0&&keelPark<1
      keelRails.position.y=-.41*ease(keelPark)-.38*(1-ease(ballastRise))
      keelGrip.position.z=-.27*ease(keelPark)
      keelGrip.visible=keelPark<1
      keel.position.set(S.ks-3.35,.33-1.05*(1-ease(ballastRise)),0)
      keel.rotation.z=(S.keelFit?0:-.05)*(1-S.ks/3.35)
      if(S.seatEarned&&!S.gripFitted)seatGrip.visible=false
      if(S.gripFitted&&seatGrip.parent!==couch){
        couch.add(seatGrip);seatGrip.position.set(0,.661,.485)
      }
      runnerLock=moveTo(runnerLock,S.cs===1.25,dt*5)
      bailOut=moveTo(bailOut,harnessFree(),dt*5)
      if(seatGrip.parent===couch){
        seatGrip.position.z=.485-.17*ease(runnerLock)
        seatGrip.visible=runnerLock<1
      }
      for(const socket of sockets)socket.material=runnerLock===1?mint:coral
      bail.visible=bailOut>0
      bail.position.y=.952+.132*ease(bailOut)
      // The folded runner is already captive on its rails. Removing a part
      // at Transit cannot move or fit anything on this side of the room.
      const extension=1.25-S.cs
      middle.position.z=extension*.5
      tips.position.z=extension
      couch.position.z=extension
      chair.rotation.x=1.51-Math.asin(S.chair/1.06)*.96
      if(couch.visible)unfoldSeat(dt)
      mastPark=S.canopyFit?cl((podCycle.age('gasket')-2.74)/1.12,0,1):0
      const mast=ease(mastPark)
      weightRail.visible=counterRise>0&&mastPark<1
      weightRail.position.y=5.55*(mast+(1-counterRise)**2)
      roof.visible=true
      trim.position.y=-.39*mast
      trim.visible=mastPark<1
      mass.position.y=S.mass+1+1.48*(1-counterRise)**2
      sheave.rotation.z=-(mass.position.y-1)/.139;idler.rotation.z=-S.roofDrop/.139
      sling.position.y=4.38-.5*S.roofDrop;sling.scale.y=.291+S.roofDrop
      pulleyLine.position.y=(3.29+mass.position.y)/2
      pulleyLine.scale.y=3.29-mass.position.y
      prints.map=S.records.at(-1)?.hot?scorch:salt
      mould.update(dt,retreat,mast)
      // The socket extends from the cheek while the shell interlock runs.
      const flangeTravel=S.shellFit?ease(cl(podCycle.age('interlock')/1.05,0,1)):0
      flange.position.x=-1.81-.55*flangeTravel
      flange.visible=flangeTravel>0
      liftGrip.visible=!!S.raceReady
      for(const stud of witnesses)stud.material=S.ringTrue?sky:opal
      seatTime=moveTo(seatTime,1,dt*2.8)
      if(S.ringTrue&&rotor.parent!==flange)flange.add(rotor)
      const pocket=$('rimPocket'),label=$('rimLabel')
      const carried=S.rimTaken||S.castCollected&&!S.rimLoaded
      pocket.hidden=!(carried&&!S.ringTrue&&S.era==='now'&&!filmActive())
      const handle=$('gripPocket')
      handle.hidden=!(S.seatEarned&&!S.gripFitted&&S.era==='now'&&!filmActive())
      handle.classList.toggle('stacked',!pocket.hidden)
      const caption=S.rimTaken?'Trued rim':'Cast rim'
      if(!pocket.hidden&&label.textContent!==caption)label.textContent=caption
      rotor.visible=S.ringTrue||S.rimLoaded&&!S.rimTaken
      eccentric.visible=S.brakeCam===2
      eccentric.rotation.z=-S.padR*5
      // The pad slides stay bolted to the machine after the part is lifted.
      bearingCage.position.z=-.37*(1-ease(cl((S.rail-1.52)/.35,0,1)))
      pads[0].position.x=-1.056+S.padL; pads[1].position.x=1.056-S.padR
      skid.position.x=(S.rail-1.87)*1.21/1.87
      if(!inHand&&Math.abs(speed)>.019&&!seized()){
        turn(dt*speed)
        speed*=Math.exp(-dt*(.91+error()*4))
      }
      clink=Math.max(0,clink-dt)
      rotor.rotation.z=S.spin
      if(!S.ringTrue)fly.rotation.z=S.spin
      rotor.rotation.y=S.ringFit?cl(error()*.78,0,.386)*sin(S.spin):0
      rotor.position.z=.064+(S.ringFit?cl(error(),0,.16)*cos(S.spin):.032)
      if(S.raceReady||S.ringTrue){
        rotor.rotation.set(0,0,S.ringTrue?S.spin:0)
        rotor.position.set(0,liftBy,S.ringTrue?.078:.11)
      }
      rotor.position.z+=.23*(1-ease(seatTime))
      rotorLamp.material=S.rimTaken||S.ringTrue?carbon:S.raceReady?sky:S.ringFit?danger:carbon
      lightIn.intensity=!vehicle.visible?0:S.run?4.1+sin(clock*2.6):S.shellFit?2.04:1.18
    }
  })
}
