// Meridian Works — local mechanical foley. No fetches, codecs or worker threads.
// Each positional bus has a direct path and a separate reflection send.
(() => {
  'use strict'
  const sources = [[-5.5,2,-4.4],[5.91,2.8,6.1],[6.1,2,-3.6],[3,4.6,1],[0,1.7,1],[-5.99,2.1,6.8]]
  const rate = 24000, tau = 2*Math.PI, clamp = x => Math.max(0,Math.min(1,x||0))
  const random = Math.random
  let period = "now"
  let seed = 2701890
  function noise() {
    seed = (1664525*seed + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  // Render modal strikes and friction once. Several inharmonic modes decay
  // independently. The low pair carries the mass, the last two expose the tool.
  function mode(a,t,f,decay,amp,bend=0) {
    const j = Math.floor(rate*t), end = Math.min(a.length-j,Math.ceil(rate*decay*6))
    const m = Math.exp(-1/(rate*decay)), pitch = tau*f/rate
    let ph=0
    for (let i=0;i<end;i++) {
      a[j+i] += Math.sin(ph)*amp
      ph += pitch*(1+bend)
      amp *= m
      bend *= .998
    }
  }
  function metal(a,t,note,decay,gain,ratios=[1,1.486,2.26,3.19,5.38,7.82]) {
    ratios.forEach((r,i) => {
      if (note*r<9200) mode(a,t,note*r,decay/(1+.44*i),gain/(1+.47*i),.013)
    })
  }
  // Second order, constant peak bandpass for air, water, leather and timber.
  function band(a,t,d,f,q,g,attack=0,fall=0) {
    const w=tau*f/rate, alpha=Math.sin(w)/(2*q), b=alpha/(1+alpha)
    const c=2*Math.cos(w)/(1+alpha), k=(1-alpha)/(1+alpha)
    const start=Math.round(t*rate), n=Math.min(Math.ceil(rate*d),a.length-start)
    const decay=fall?Math.exp(-1/(rate*fall)):1
    let p=0,p2=0,y=0,y2=0
    for(let i=0;i<n;i++) {
      const v=noise(), out=b*(v-p2)+c*y-k*y2
      a[start+i] += out*g*Math.min(1,(i+1)/Math.max(1,attack*rate),(n-i)/32)
      g*=decay
      p2=p;p=v;y2=y;y=out
    }
  }
  function tap(a,t,g=1,f=3350) { band(a,t,.071,f,1.1,g,.0006,.009) }
  function bake(ctx,seconds,paint,loop=false) {
    const n=Math.round(seconds*rate), l=loop?2400:0
    const pcm=new Float32Array(n+l)
    paint(pcm)
    // Overlap the tail of the noise bed with its head to avoid a metrical click.
    for(let i=0;i<l;i++){
      const u=i/l*Math.PI/2
      pcm[i]=pcm[i]*Math.sin(u)+pcm[n+i]*Math.cos(u)
    }
    let peak=0,power=0
    for(let i=0;i<n;i++) {
      if(!loop) pcm[i]*=Math.min(1,(n-i)/480,i/5)
      peak=Math.max(peak,Math.abs(pcm[i]))
      power+=pcm[i]*pcm[i]
    }
    const gain=loop?Math.min(.10/Math.sqrt(power/n),.82/peak):.78/peak
    const buf=ctx.createBuffer(1,n,rate), data=buf.getChannelData(0)
    for(let i=0;i<n;i++) data[i]=pcm[i]*gain
    return buf
  }
  // Cache only the sounds encountered in this playthrough. Each new take changes
  // the contact times and the resonances, not just the playback speed.
  function buildClips(ctx) {
    const clips={},takes={}
    const between=(a,b)=>a+(b-a)*random()
    // Body frequency, sustain, contact band, relative brightness, wall modes.
    const bodies={
      pin:   [349,.039,2010,.73,[1,1.88,2.14,3.69,5.12]],
      reed:  [191,.032,1140,.48,[1,1.61,3.76,4.81]],
      brass: [294,.115,3040,.71,[1,1.34,2.79,4.4,6.24]],
      iron:  [151,.083,1680,.59,[1,1.69,2.22,3.94,5.17]],
      plate: [109,.13,920,.45,[1,1.44,2.51,4.72,7.01]],
      timber:[166,.046,656,.24,[1,2.56,4.7]],
      glass: [633,.055,2990,.42,[1,1.286,2.89,4.54]],
      seal:  [133,.027,420,.20,[1,1.84,3.16]],
      rail:  [259,.108,2150,.68,[1,1.77,2.29,4.39,5.19]],
      mass:  [196,.076,1420,.68,[1,1.188,2.538,3.89,6.22]]
    }
    function contact(a,t,body,g=1){
      const [f,d,c,b,modes]=bodies[body]
      const pitch=between(.944,1.043)
      band(a,t,.069,c*between(.81,1.17),.91,g*b,.0006,.0063)
      band(a,t,.178,f*1.62,.75,g*1.51,.0027,d*.51)
      // Residual energy in the frame outlives the contact patch.
      mode(a,t+.002,body==='glass'?204:between(79,106),d*.88,.153*g,.065)
      modes.forEach((r,i)=>{
        const level=.145*between(.5,1.31)/(1+i*.62)
        mode(a,t+i*.00031,f*r*pitch,d*between(.64,1.21)/(1+.22*i),g*level,.002)
      })
      band(a,t+.012,.19,c*.46,2.47,.239*g,.013,.037)
    }
    // A turbulent front followed by a sparse, irregular train of air bubbles.
    function splash(a,t,g){
      band(a,t,.67,221,.82,g*1.24,.022,.134)
      band(a,t+.014,.574,1272,.69,g*.45,.018,.122)
      band(a,t+.052,.609,3449,.76,g*.214,.021,.171)
      for(let i=0;i<46;i++){
        const u=random()**2
        mode(a,t+.029+u*.55,between(247,1697),between(.003,.017),.064*g*(1-u),-.17)
        band(a,t+.07+u*.516,.045,between(1131,4432),1.24,g*between(.034,.116),.002,.009)
      }
    }
    const recipes={
      // The first touch unseats the cast-iron entry latch. Two delayed impacts
      // carry into the vault while the sea air rushes past the opening.
      entry:[1.52,a=>{
        band(a,0,1.18,420,.88,.59,.094,.31)
        band(a,.041,.85,1771,1.28,.21,.13,.31)
        contact(a,.022,'brass',.94)
        contact(a,.087,'plate',1.21)
        contact(a,.135,'iron',.54)
        metal(a,.092,224,.262,.084,[1,1.023,1.77,2.11,4.63])
        contact(a,.353,'reed',.22)
      }],
      // Sun-baked transparent films flex and delaminate. Light membrane
      // resonances follow the initial cough from a small pressurized pocket.
      skin:[.76,a=>{
        band(a,0,.19,628,1.7,.66,.034,.059)
        const at=between(.044,.084)
        band(a,at,.151,2765,.63,.36,.001,.013)
        mode(a,at,between(260,339),.045,.24,.88)
        mode(a,at+.002,between(667,746),.043,.082,.61)
        for(let j=0;j<7;j++){
          const t=at+.032+random()*.273
          band(a,t,.095,between(1900,4620),1.7,.108,.003,.014)
          mode(a,t,between(491,998),.017,.026,.29)
        }
      }],
      cooling:[1.58,a=>{
        band(a,0,1.44,521,.95,.61,.079,.37)
        band(a,0,1.23,1941,1.44,.184,.099,.481)
        for(let j=0;j<27;j++){
          const t=.013+random()**2
          band(a,t,.119,between(1256,4631),1.5,.103,.008,.026)
          mode(a,t,between(372,919),.031,.023,.17)
        }
        mode(a,.028,193,.239,.065,.34)
        mode(a,.056,381,.213,.042,.07)
      }],
      // A leaf of the solar collector plucks under stored tension.
      leaf:[.691,a=>{
        band(a,0,.32,876,1.46,.368,.023,.093)
        band(a,.027,.14,3618,.81,.17,.002,.027)
        const f=between(289,327)
        for(const r of [1,1.028,1.443,2.061,2.661,4.51])
          mode(a,.029+r*.004,f*r,.129/r,.093/r,-.062)
      }],
      gust:[1.89,a=>{
        band(a,0,1.83,287,.87,.84,.152,.578)
        band(a,.041,1.532,1877,1.26,.243,.121,.47)
        for(let j=0;j<16;j++){
          const t=.03+random()*.941
          mode(a,t,between(386,937),.041,.037,.38)
          band(a,t,.116,between(1597,3321),1.32,.21,.003,.012)
        }
      }],
      pin:[.29,a=>{
        band(a,0,.075,1288,.85,.45,.007,.014)
        contact(a,.011,'pin',.78);contact(a,between(.025,.055),'reed',.34)
      }],
      friction:[.24,a=>{
        band(a,0,.187,503,1.18,.91,.02,.051)
        band(a,.009,.139,1914,1.77,.33,.014,.043)
        for(let j=0;j<6;j++)band(a,between(.01,.116),.064,between(560,3100),2,.18,.002,.012)
        contact(a,between(.03,.078),'reed',.26)
      }],
      grind:[.5,a=>{
        band(a,0,.34,523,.94,.67,.033,.12);band(a,.035,.32,2131,.84,.19,.08,.18)
        for(let j=0;j<10;j++)band(a,.03+j*.024+noise()*.01,.061,792+noise()*286,5,.79,.004,.021)
        contact(a,between(.19,.26),'iron',.25)
      }],
      hiss:[1.23,a=>{
        contact(a,0,'reed',.36)
        band(a,.008,1.13,1880,.69,.34,.072,.32)
        band(a,.03,.66,565,.92,.51,.056,.15)
        band(a,.1,.98,5070,.63,.14,.2,.32)
      }],
      latch:[.55,a=>{
        band(a,0,.113,1123,.69,.57,.018,.061)
        contact(a,.043,'pin',.44);contact(a,.066,'iron')
        contact(a,between(.089,.141),'pin',.379)
      }],
      release:[.89,a=>{
        band(a,0,.28,579,.82,.46,.05,.119)
        contact(a,.062,'reed',.4);contact(a,between(.117,.17),'plate')
        contact(a,between(.22,.31),'iron',.28)
      }],
      mass:[.68,a=>{
        contact(a,.003,'mass');contact(a,.009,'timber',.38)
        contact(a,between(.044,.078),'mass',.34)
        band(a,.063,.392,436,9,.27,.04,.096)
      }],
      heavy:[.97,a=>{
        contact(a,0,'plate')
        mode(a,.004,76,.112,.33,.112)
        contact(a,between(.056,.099),'iron',.53)
        band(a,.016,.52,316,.82,.48,.018,.135)
      }],
      mirror:[.47,a=>{
        band(a,0,.122,1678,1.2,.24,.013,.045)
        contact(a,.032,'glass',.65);contact(a,.041,'seal')
      }],
      cushion:[.41,a=>{
        band(a,0,.22,499,.88,.75,.031,.057)
        band(a,.007,.201,2427,1.1,.24,.019,.066)
        contact(a,.069,'seal')
      }],
      intake:[.846,a=>{
        splash(a,.043,.7);contact(a,0,'seal',.52)
      }],
      surge:[1.32,a=>{
        splash(a,0,.9);splash(a,.339,.51)
        band(a,.071,1.18,106,.97,1,.15,.314)
      }],
      crack:[1.04,a=>{
        band(a,0,.512,161,1.31,1.66,.003,.113)
        for(let j=0;j<17;j++){
          const t=.036*j+noise()*.014+.017
          band(a,t,.102,between(1781,5622),1.22,1.11/(1+j*.53),.0004,.013)
          mode(a,t,between(518,920),.036,.076/(1+j*.3),-.26)
        }
        band(a,.21,.756,399,1.47,.46,.06,.288)
      }],
      bell:[1.61,a=>{
        // Bronze rail crossing gong, with the clapper returning off centre.
        for(const [f,time,vol] of [[467,.437,.18],[783,.285,.14],[972,.193,.16],[1550,.243,.081],[2430,.099,.14]]){
          mode(a,0,f,time,vol,.0016)
          mode(a,.007,f*1.005,time*.85,vol*.56)
        }
        contact(a,.003,'pin',.31)
      }],
      horn:[2.56,a=>{
        for(let i=0;i<a.length;i++){
          const t=i/rate,breath=Math.min(1,t/.35)*Math.exp(-Math.max(0,t-1.29)*3.8)
          const p=tau*(104*t-.14*Math.exp(-t*5)+.011*Math.sin(8*t))
          a[i]=.14*breath*(Math.sin(p)+.41*Math.sin(1.503*p)+.34*Math.sin(2*p)+.14*Math.sin(3*p))
        }
        band(a,0,2,263,.74,.22,.35,.55)
      }]
    }
    for(const body of ['brass','iron','timber','rail']){
      recipes[body]=[.736,a=>{
        contact(a,0,body)
        contact(a,between(.023,.061),body,.24)
        if(body==='rail')contact(a,between(.079,.145),'rail',.11)
      }]
    }
    for(const floor of ['step','wade','snow','dust','glassDeck']){
      recipes[floor]=[.79,a=>{
        // Soft heel compression, then leather rolling forward. Avoid the
        // hard tool contact and ringing modes used by workshop machinery.
        const toe=between(.066,.102)
        band(a,.002,.175,between(150,205),.86,1.65,.009,.038)
        band(a,.008,.143,between(350,490),.69,.48,.013,.033)
        band(a,toe,.163,between(242,316),.72,between(.42,.65),.024,.049)
        band(a,toe+.01,.135,between(930,1320),.66,between(.058,.104),.022,.041)
        if(floor==='wade')splash(a,.063,1.2)
        if(floor==='glassDeck')band(a,.013,.31,1060,5.8,.64,.018,.09)
        if(floor==='dust'){
          band(a,.074,.24,1606,.78,.459,.013,.073)
          for(let j=0;j<15;j++)band(a,.028+random()*.154,.049,between(961,3791),1.32,.34,.003,.008)
        }
        if(floor==='snow')for(let j=0;j<23;j++)
          band(a,.023+random()*.166,.063,between(791,4396),1,.38,.004,.019)
      }]
    }
    return name=>{
      // Short mono contact recordings travel with the offline game. Decode
      // once on contact, through the same spatial bus and room as the lift.
      if(name==='keeper'||name==='seal'){
        if(clips[name])return clips[name]
        const encoded=window.podContacts?.[name]
        if(encoded){
          const pcm=atob(encoded),buf=ctx.createBuffer(1,pcm.length/2,rate)
          const data=buf.getChannelData(0)
          for(let j=0;j<data.length;j++){
            const raw=pcm.charCodeAt(2*j)|(pcm.charCodeAt(2*j+1)<<8)
            data[j]=(raw<<16>>16)/32768
          }
          return clips[name]=buf
        }
        name=name==='seal'?'heavy':'latch'
      }
      const [seconds,paint]=recipes[name]
      // Rotate through takes without playing the same contact twice in a row.
      const next=name==='horn'?0:((takes[name]??0)+1+Math.floor(random()*2))%3
      takes[name]=next
      return clips[name+next]??=bake(ctx,seconds,paint)
    }
  }
  // Early reflections locate the nearest walls. Scattered late reflections
  // lose high frequencies more rapidly than the low masonry resonance.
  function chamber(ctx,bus,output) {
    const r=ctx.sampleRate,impulses={}
    let room
    return era=>{
      const zone=era
      if(room===zone)return
      // The outgoing convolver keeps its natural tail. Disconnecting only its
      // input also avoids replacing a live impulse on older WebKit versions.
      if(room)bus.disconnect()
      room=zone
      if(!impulses[room]){
        const [duration,absorption,walls]=room==='future'?
          [1.86,.37,[.016,.029,.052,.071,.102]]:
          room==='solar'?[1.12,.45,[.019,.044,.061,.103]]:
          room==='home'?[.71,.56,[.026,.059,.086,.151]]:room==='past'?[.89,.67,[.031,.046,.063,.079]]:[1.39,.56,[.021,.038,.059,.087]]
        const ir=ctx.createBuffer(2,Math.floor(r*duration),r)
        for(let s=0;s<2;s++){
          const a=ir.getChannelData(s)
          let low=0
          for(let i=Math.floor(r*.046);i<a.length;i++){
            const part=i/a.length,blend=absorption+.26*part
            low=blend*low+(1-blend)*noise()
            a[i]=low*.037*Math.exp(-part*7.9)*Math.sqrt(48000/r)
          }
          walls.forEach((t,j)=>{
            const k=Math.floor((t+noise()*.003)*r)
            a[k]=(j%2?-1:1)*(.19-j*.027)
          })
        }
        impulses[room]=ir
      }
      const conv=ctx.createConvolver()
      conv.normalize=false
      conv.buffer=impulses[room]
      bus.connect(conv).connect(output)
    }
  }
  function engine(context) {
    const ctx=context
    function bus(level=1){const g=ctx.createGain();g.gain.value=level;return g}
    const mix=bus(),roomSend=bus(),master=bus(0),limit=ctx.createDynamicsCompressor()
    limit.threshold.value=-11.5;limit.knee.value=10;limit.ratio.value=4.4
    limit.attack.value=.002;limit.release.value=.184
    // Preserve the body of each object, with extra presence in the range that
    // survives phone loudspeakers. Apply makeup before the dynamics stage.
    const dc=ctx.createBiquadFilter(),presence=ctx.createBiquadFilter()
    dc.type='highpass';dc.frequency.value=61;dc.Q.value=.66
    presence.type='peaking';presence.frequency.value=1240;presence.Q.value=.62
    if(presence.gain)presence.gain.value=0.45
    mix.connect(dc).connect(presence).connect(bus(2.05)).connect(limit)
    if(ctx.createWaveShaper){
      const guard=ctx.createWaveShaper(),curve=new Float32Array(2049)
      for(let i=0;i<curve.length;i++){
        const x=i/1024-1
        curve[i]=Math.abs(x)<.78?x:Math.sign(x)*(.78+.21*Math.tanh((Math.abs(x)-.78)/.21))
      }
      guard.curve=curve
      limit.connect(guard).connect(master)
    }else limit.connect(master)
    master.connect(ctx.destination)
    const changeRoom=chamber(ctx,roomSend,dc)
    changeRoom(period)
    const clips=buildClips(ctx)
    const stations=sources.map(()=>{
      const inlet=bus(),send=bus(.21),volume=bus(.32),lp=ctx.createBiquadFilter()
      const pan=ctx.createStereoPanner?ctx.createStereoPanner():bus()
      lp.type='lowpass';lp.frequency.value=6300;lp.Q.value=.53
      inlet.connect(lp).connect(volume).connect(pan).connect(mix)
      lp.connect(send).connect(roomSend)
      return {inlet,lp,volume,pan,send}
    })
    let slot=0
    function loop(index,seconds,paint,azimuth=0){
      const src=ctx.createBufferSource(),level=bus(0)
      src.loop=true
      const pan=azimuth&&ctx.createStereoPanner?ctx.createStereoPanner():null
      if(pan){
        pan.pan.value=azimuth
        level.connect(pan).connect(mix)
        level.connect(bus(.16)).connect(roomSend)
      }else level.connect(index<0?mix:stations[index].inlet)
      const start=()=>{
        if(ctx.state==='closed')return
        src.buffer=bake(ctx,seconds,paint,true)
        const fade=bus(0)
        src.connect(fade).connect(level)
        fade.gain.setTargetAtTime(1,ctx.currentTime,.033)
        src.start(0,seconds*random())
      }
      // Stagger the larger noise beds outside the first gesture handler.
      const delay=12+slot++*31
      if(slot===1)start()
      else if(window.requestIdleCallback)window.requestIdleCallback(start,{timeout:delay+165})
      else if(window.requestAnimationFrame)window.setTimeout(start,delay)
      else start()
      return {gain:level.gain,speed:src.playbackRate,pan:pan?.pan,buffer:()=>src.buffer}
    }
    const air=loop(-1,1.67,a=>{
      band(a,0,5,241,.98,.91);band(a,0,5,585,2,.34);band(a,0,5,2910,.4,.039)
    },-.41)
    const surf=loop(-1,6.91,a=>{
      band(a,0,7.04,346,.66,.37);band(a,0,7.04,1830,.43,.089)
      for(let n=0;n<2;n++){
        const start=.18+n*3.34
        band(a,start,3.24,117,.76,2.42,.97,1.28)
        band(a,start+.64,2.5,3740,.46,.51,.19,.84)
      }
    },.35)
    const water=loop(0,4.73,a=>{
      band(a,0,5,282,.65,.61);band(a,0,5,1170,.66,.19)
      band(a,0,5,5104,.71,.058)
      for(let i=0;i<127;i++){
        let t=random()*4.71
        mode(a,t,586+noise()*390,.016,.023,.31)
        band(a,t,.085,1635,.81,.17,.015,.034)
      }
    })
    const paddles=loop(0,3.6,a=>{
      for(let i=0;i<6;i++){
        const t=.14+i*.6
        band(a,t,.44,184,.81,.77,.061,.124)
        band(a,t+.04,.35,1035,.62,.25,.041,.11)
        mode(a,t+.012,83,.045,.094,.16)
        metal(a,t+.024,131+noise()*5,.04,.057)
      }
    })
    const works=loop(1,3.2,a=>{
      band(a,0,3.4,139,2.5,.34);band(a,0,3.4,732,2.3,.057)
      for(let i=0;i<11;i++){
        const t=random()*3.163
        band(a,t,.28,443+noise()*64,3,.27,.029,.089)
        band(a,t,.147,1854+noise()*561,1.3,.055,.014,.073)
      }
    })
    const fire=loop(2,4.3,a=>{
      band(a,0,4.5,103,.76,.71);band(a,0,4.5,394,1.31,.18)
      band(a,0,4.5,1600,.85,.041)
      for(let i=0;i<54;i++){
        const t=random()*4.25
        tap(a,t,random()*.168,2358+noise()*1390)
        mode(a,t,120+noise()*67,.018,.027,.69)
      }
    })
    const pour=loop(2,2.32,a=>{
      band(a,0,2.5,322,.86,.39);band(a,0,2.5,2650,.57,.103)
      for(let i=0;i<105;i++){
        const t=random()*2.31
        mode(a,t,491+noise()*251,.013,.033,.27)
        tap(a,t,.09,2314+noise()*940)
      }
    })
    const hoist=loop(3,2.2,a=>{
      band(a,0,2.3,508,1.4,.13)
      for(let j=0;j<16;j++){
        const t=.05+j*.1375+noise()*.023
        band(a,t,.19,224+noise()*38,1.7,.49,.019,.074)
        band(a,t+.019,.123,1120,1,.091,.006,.037)
        mode(a,t+.024,581+noise()*16,.038,.012)
      }
    })
    const rotor=loop(4,3.6,a=>{
      band(a,0,3.7,152,2.7,.21);band(a,0,3.7,916,3,.047)
      for(let i=0;i<a.length;i++){
        const t=i/rate
        a[i]+=(.019*Math.sin(tau*93.34*t)+.01*Math.sin(tau*188.06*t))*(.74+.23*Math.sin(tau*t*5))
      }
    })
    // Contact patches on rail, flexible wall and glass relay. They are driven
    // by physical velocity so a stationary part doesn't make a winding sound.
    const rail=loop(5,2.41,a=>{
      band(a,0,2.6,162,2.8,.76);band(a,0,2.6,517,5,.51);band(a,0,2.6,1458,3,.13)
      for(let i=0;i<71;i++){
        const t=random()*2.38
        band(a,t,.059,1758+noise()*850,2,.29,.003,.02)
        mode(a,t,201+noise()*15,.029,.023)
      }
    })
    const carriage=loop(5,3.44,a=>{
      // Rail joints are heard in pairs as each bogie passes.
      band(a,0,3.57,91,3.8,1);band(a,0,3.58,238,3,.38)
      band(a,0,3.57,1378,1.9,.115)
      for(let j=0;j<4;j++)for(let gap of [0,.131,.48,.611]){
        const t=j*.86+gap
        mode(a,t,127+noise()*5,.101,.228)
        band(a,t,.22,362,2.06,.91,.002,.045)
        band(a,t,.147,1910,1.7,.51,.001,.023)
      }
    })
    const induction=loop(2,3.78,a=>{
      band(a,0,4,106,9,.49);band(a,0,4,420,16,.18)
      band(a,0,4,791,7,.07);band(a,0,4,3186,2,.019)
      for(let i=0;i<a.length;i++){
        const t=i/rate
        a[i]+=.019*(Math.sin(tau*105.82*t)+.71*Math.sin(tau*106.17*t))
      }
    })
    const diaphragm=loop(0,2.13,a=>{
      band(a,0,2.3,187,1.13,.97);band(a,0,2.3,929,1.7,.27)
      for(let i=0;i<103;i++){
        const t=random()*2.11
        mode(a,t,236+random()*825,.017,.052,-.25)
        band(a,t,.057,1585+990*noise(),1,.17,.005,.024)
      }
    })
    const draft=loop(-1,4.63,a=>{
      band(a,0,4.81,197,5,.46);band(a,0,4.81,637,3,.18)
      band(a,.501,2.8,1257,9,.23,1.16,1.2);band(a,1.3,3.1,2885,2,.052,1.36,1.8)
    },.53)
    // A sun membrane humming in crosswind. Slightly detuned modes breathe at
    // unrelated rates, independent from the beating of the collector leaves.
    const corona=loop(0,5.26,a=>{
      band(a,0,5.4,482,14,.42);band(a,0,5.4,1350,7,.069)
      for(const [f,amp,sweep] of [[186,.048,1.21],[279.3,.027,1.5],[370.6,.025,2.81],[376.21,.016,.96],[652,.009,2.44]]){
        let phase=random()*tau
        for(let i=0;i<a.length;i++){
          const t=i/rate
          phase+=tau*(f+.66*Math.sin(t*sweep))/rate
          a[i]+=amp*(.52+.45*Math.sin(t*sweep*.7))*Math.sin(phase)
        }
      }
    })
    const shimmer=loop(2,4.51,a=>{
      band(a,0,4.7,341,2,.68);band(a,0,4.7,1673,9,.21)
      for(let i=0;i<41;i++){
        const start=.25+random()*3.89
        const f=[411,518,618,823][i%4]+noise()*4
        band(a,start,.41,f,17,.59,.091,.15)
        band(a,start+.077,.17,f*3.02,4,.087,.043,.076)
      }
    })
    const last={}, pending=new WeakMap()
    const levels={bell:.263,entry:.46,horn:.124,crack:.37,pin:.321,friction:.245,grind:.255,hiss:.218,brass:.421,
      iron:.419,rail:.43,timber:.409,mass:.535,keeper:.68,seal:.76,latch:.51,heavy:.56,release:.393,intake:.325,
      surge:.324,cushion:.412,mirror:.406,step:.103,wade:.155,snow:.129,glassDeck:.121,dust:.128,
      leaf:.339,skin:.375,gust:.316,cooling:.35}
    const materials=['mass','brass','iron','timber','iron','rail']
    // The player can leave a travelling shot before its last scheduled
    // sound. Release only this mechanism, including sources not yet started.
    const cues=new Map()
    function stopCue(id){cues.get(id)?.();cues.delete(id)}
    function stopCues(){for(const cut of cues.values())cut();cues.clear()}
    function score(id,strength){
      stopCue(id)
      const start=ctx.currentTime,channel=bus(strength),send=bus(.28),active=new Set()
      channel.connect(mix)
      channel.connect(send).connect(roomSend)
      const cut=()=>{
        channel.gain.setTargetAtTime(0,ctx.currentTime,.016)
        for(const src of active)src.stop(ctx.currentTime+.096)
      }
      cues.set(id,cut)
      // Each knot gives time, level, relative speed, stereo position and
      // time constant. Starting/stopping on the audio clock avoids frame jitter.
      return function layer(buffer,knots){
        const src=ctx.createBufferSource(),level=bus(0)
        const pan=ctx.createStereoPanner?.()||bus()
        src.buffer=buffer
        src.loop=knots.length>1
        src.connect(level).connect(pan).connect(channel)
        active.add(src)
        src.onended=()=>{
          active.delete(src)
          src.disconnect();level.disconnect();pan.disconnect()
          if(active.size)return
          channel.disconnect();send.disconnect()
          if(cues.get(id)===cut)cues.delete(id)
        }
        const [t,amp,speed,x]=knots[0]
        if(!src.loop)level.gain.value=amp
        src.playbackRate.value=speed
        if(pan.pan)pan.pan.value=x
        for(const [time,g,r,p,s] of knots){
          if(!src.loop)break
          level.gain.setTargetAtTime(g,start+time,s)
          src.playbackRate.setTargetAtTime(r,start+time,s)
          pan.pan?.setTargetAtTime(p,start+time,s)
        }
        src.start(start+t)
        if(src.loop)src.stop(start+knots.at(-1)[0]+.64)
      }
    }

    // The moving listener hears the structure from inside the assembly.
    // Existing machine beds supply the sustained motion. Short contacts
    // retain the changing material and pan of each side of the frame.
    let cable,hook,seat,vent
    function pod(name,strength){
      if(!strength||period!=='now'||document.hidden)return
      const layer=score('pod',strength)
      if(name==='cradle'){
        // As the clevis clears, the unstressed end of the wire rope
        // shivers and then runs back through its hanging tackle.
        cable??=bake(ctx,.73,a=>{
          band(a,0,.28,703,1.53,.79,.037,.094)
          tap(a,.061,.49,2170)
          for(const [f,v] of [[121,.16],[249,.109],[381,.06],[698,.04],[1195,.016]]){
            mode(a,.065,f,.147,v,.19)
            mode(a,.069,f*1.014,.125,.65*v,.13)
          }
          for(let j=0;j<7;j++)tap(a,.1+j*.034+j*j*.002,.17/(1+.32*j),1440+noise()*249)
        })
        layer(cable,[[.031,.262,1.06,-.07]])
        // Opposed stops take up the load in quick succession. The lighter
        // second strike carries less weight and rings higher.
        layer(clips('heavy'),[[.567,.378,.869,-.47]])
        layer(clips('mass'),[[.663,.247,1.073,.51]])
        layer(hoist.buffer()||air.buffer(),[
          [.788,.084,.57,.04,.173],[1.14,.304,1.39,.29,.28],
          [1.69,.197,1.81,.42,.26],[2.22,.143,.84,.61,.22],[2.65,0,.5,.65,.088]])
        layer(cable,[[2.58,.161,1.39,.53]])
        layer(clips('pin'),[[2.94,.168,1.21,.55]])
      }else if(name==='interlock'){
        // Each dog scuffs the channel, hits its shoulder and falls back
        // into the notch. The pair narrows as the bridge pulls in.
        hook??=bake(ctx,.398,a=>{
          band(a,0,.142,727,2.26,.54,.037,.094)
          band(a,.066,.086,2830,1.41,.149,.029,.047)
          tap(a,.101,.68,1661)
          metal(a,.103,223,.062,.173,[1,1.68,2.93,5.2,7.01])
          band(a,.105,.118,281,1.39,1.61,.002,.024)
          tap(a,.147,.28,2594)
          mode(a,.147,138,.059,.096,.067)
        })
        for(const [t,pitch,width] of [[.42,1.16,.75],[.88,1.04,.53],[1.37,.93,.32]]){
          for(const side of [-1,1]){
            const r=pitch+side*.043
            layer(hook,[[t-.101/r+side*.026,.269,r,side*width]])
          }
        }
        layer(rail.buffer()||air.buffer(),[
          [1.49,.097,.63,-.24,.102],[1.67,.268,1.19,.09,.122],[1.94,0,.48,.12,.044]])
        layer(clips('heavy'),[[1.996,.39,1.089,0]])
        layer(clips('pin'),[[2.159,.179,.89,.066]])
      }else{
        // Three muffled catches against the rubber gasket precede a
        // narrowing air gap. Finally the yoke peels off the glass.
        seat??=bake(ctx,.36,a=>{
          band(a,0,.205,361,.87,.94,.063,.119)
          band(a,.026,.147,1290,2.82,.46,.017,.039)
          mode(a,.063,113,.054,.234,.251)
          tap(a,.084,.291,1314)
          mode(a,.089,487,.047,.086,-.184)
          metal(a,.094,235,.033,.059,[1,1.77,3.16])
        })
        vent??=bake(ctx,1.16,a=>{
          band(a,0,1.1,584,.82,.57,.129,.421)
          band(a,.056,.983,1625,1.81,.39,.166,.401)
          band(a,.207,.83,3720,1.43,.137,.123,.395)
          band(a,.248,.76,262,4.46,1.39,.26,.293)
          band(a,.783,.176,1195,6.8,.196,.028,.057)
          tap(a,1.043,.09,900)
        })
        for(const [t,r,x] of [[.34,.93,-.65],[.83,1.07,.63],[1.383,.84,0]])
          layer(seat,[[t,.255,r,x]])
        layer(vent,[[1.659,.26,1,-.18]])
        layer(vent,[[1.815,.168,1.19,.43]])
        layer(clips('release'),[[2.932,.235,1.08,.13]])
        layer(clips('friction'),[[3.21,.102,.91,-.23]])
      }
    }
    let flint,collet
    function transit(strength){
      if(!strength||period!=='now'||document.hidden)return
      const layer=score('transit',strength)
      flint??=bake(ctx,.17,a=>{
        tap(a,0,.68,3790)
        band(a,.003,.139,1667,3.4,.43,.007,.023)
        metal(a,.004,852,.049,.058,[1,1.37,2.96,4.31])
        tap(a,.018,.2,4811)
      })
      collet??=bake(ctx,.44,a=>{
        band(a,0,.256,217,.84,1.46,.003,.049)
        tap(a,.004,.57,1472)
        metal(a,.011,165,.101,.139,[1,1.29,2.61,5.76,8.29])
        tap(a,.046,.22,2141)
      })
      // The two curved racks have different tooth counts and radii.
      for(let j=0;j<2;j++)for(let i=0;i<(j?10:14);i++){
        const u=i/(j?9:13),x=j?.09+.57*u:-.67+.61*u
        const t=.61+j*.92+.793*Math.pow(u,1.26)+noise()*.005
        layer(flint,[[t,(i%4?.087:.142)*(1-.22*u),.87+.28*u+.072*noise(),x]])
      }
      layer(works.buffer()||air.buffer(),[
        [.47,.135,1.38,-.58,.147],[1.14,.213,1.94,-.08,.32],[1.57,.109,1.39,.25,.14],
        [2.01,.187,2.08,.53,.171],[2.39,0,.86,.31,.082]])
      // Engagement of the sliding sleeve, two guides and upper bearing.
      for(const impact of [[2.37,.31,.85,.51],[2.455,.19,1.16,.43],[3.12,.22,1.17,.28],
        [3.78,.195,1.09,.18],[4.61,.336,.81,.13],[4.69,.155,1.27,.12],[8.28,.262,.77,0]])
        layer(collet,[impact])
      layer(hoist.buffer()||air.buffer(),[
        [2.25,.168,.59,.55,.14],[2.73,.259,1.39,.36,.48],
        [3.68,.182,1.73,.11,.41],[4.61,0,.63,.07,.077]])
      // The outer race carries the low rumble. The lighter inner journals
      // cross the listener from the other side before settling at the lamp.
      layer(rotor.buffer()||air.buffer(),[
        [4.29,.161,.637,.09,.273],[4.81,.295,1.49,-.22,.51],[5.94,.209,1.33,.33,.35],
        [6.41,.266,1.42,-.3,.32],[7.15,.182,1.24,.24,.4],[7.68,.322,.74,0,.29],[8.26,0,.48,0,.117]])
      layer(shimmer.buffer()||air.buffer(),[
        [4.85,.062,.62,.32,.38],[5.48,.125,1.01,-.27,.51],[6.21,.096,1.13,.27,.37],
        [6.91,.115,.98,-.21,.39],[7.87,.18,.92,.14,.278],[8.45,0,.91,0,.19]])
      layer(air.buffer(),[
        [7.87,.235,.81,-.08,.256],[8.27,.312,1.83,.04,.168],[8.65,0,.71,0,.129]])
    }
    let flooding=0
    function voice(name,index){
      const wet=period==='future',ice=period==='past',sun=period==='solar'
      if(name==='bell')return 'bell'
      if(name==='arrival')return ice?'crack':wet?'surge':sun?'gust':'entry'
      if(name==='step')return ice?'snow':sun?'dust':wet?(flooding>.08?'wade':'glassDeck'):'step'
      if(sun){
        if(name==='cooling'||name==='hiss'||name==='chime')return 'cooling'
        if(index===4)return 'cushion'
        if(index===2)return name==='grind'||name==='strike'?'skin':'leaf'
        return index===0?'skin':null
      }
      if(name==='horn'||name==='crack'||name==='surge')return name
      if(wet&&index===2)return name==='chime'?'leaf':'mirror'
      if(wet&&index===0)return name==='chime'||name==='pour'?'intake':'cushion'
      if(wet&&index===4)return 'mirror'
      if(ice&&index===0){
        if(name==='chime'||name==='hiss')return 'surge'
        if(name==='ratchet')return 'friction'
        return 'timber'
      }
      if((wet||ice)&&index!==4)return null
      if(name==='chime')return index===5?'rail':'release'
      if(name==='heavy'&&index===0)return 'mass'
      if(name==='strike'||name==='gear')return materials[index]||'iron'
      if(name==='ratchet')return 'friction'
      if(name==='click')return 'pin'
      if(name==='pour')return 'intake'
      return name
    }
    function play(name,index,strength=1){
      if(name==='transitStop')return stopCue('transit')
      if(name==='podStop')return stopCue('pod')
      if(name==='cradle'||name==='interlock'||name==='pressureSeal')return pod(name,clamp(strength))
      if(name==='transit')return transit(clamp(strength))
      const take=voice(name,index),volume=levels[take],amp=clamp(strength)
      if(!volume||!amp||document.hidden)return
      const now=ctx.currentTime,id=index+take
      const interval=take==='grind'||take==='hiss'?.32:take==='friction'?.128:name==='step'?.245:.065
      const gap=now-(last[id]??-2)
      if(gap<interval)return
      last[id]=now
      const src=ctx.createBufferSource(),gain=bus(volume*Math.pow(amp,.73)*(gap<.215?.67:1)*(.91+.09*random()))
      src.buffer=clips(take)
      src.playbackRate.value=(1+(random()-.5)*(name==='horn'?.006:.104))*(take==='mass'?1.13-.253*amp:1)
      const pan=index<0&&ctx.createStereoPanner?ctx.createStereoPanner():null
      src.connect(gain)
      if(pan){
        pan.pan.value=name==='step'?foot*-.088:-.29
        pan.pan.setTargetAtTime(name==='step'?foot*-.046:.29,now,.246)
        gain.connect(pan).connect(mix)
        if(name==='step')foot=-foot
      }else gain.connect(stations[index]?.inlet||mix)
      if(index<0)gain.connect(roomSend)
      src.onended=()=>{src.disconnect();gain.disconnect();pan?.disconnect()}
      src.start()
    }
    // Coalesce automation so idle objects never accumulate a queue of ramps.
    function ramp(param,value,t=.067){
      if(!param||(value===0?pending.get(param)===0:Math.abs((pending.get(param)??-999)-value)<.0008))return
      pending.set(param,value)
      param.setTargetAtTime(value,ctx.currentTime,t)
    }
    let lastMotion=ctx.currentTime
    let nextStep=-1,nextStroke=0,peakField=0,foot=1,nextPop=1.7,lastShade,lastCell
    function update(dt,state){
      const now=ctx.currentTime
      const ice=period==='past',wet=period==='future',sun=period==='solar',platform=period==='home',running=period==='now'
      flooding=clamp(state.tide)
      peakField=Math.max(peakField,clamp(state.field*.61))
      if(state.walking&&now>nextStep){
        play('step',-1,.69+.25*random())
        nextStep=now+.426+.061*random()+.074*flooding
      }
      if(now<nextStroke)return
      nextStroke=now+.032
      changeRoom(period)
      const eye=state.eye||[0,2.5,7.5],f=state.forward||[0,0,-1]
      const fx=f[0]??f.x,fy=f[1]??f.y,fz=f[2]??f.z
      stations.forEach(({pan,volume,lp,send},i)=>{
        const pt=platform&&i===5?[state.railX??-6,2,-4.1]:
          platform&&i===4?[0,1.7,2.74]:
          (sun||wet)&&i===2&&state.relay?[5.35,2.5,6.6]:
          (sun||wet)&&i===2&&state.archive?[-5.35,2.56,-4.1]:
          !running&&i===0?(ice?[-5.78,.7,-2.58]:[-5.62,1.91,6.45]):(wet||sun)&&i===2?[5.35,3.04,-3.58]:sources[i]
        const x=pt[0]-(eye[0]??eye.x),y=pt[1]-(eye[1]??eye.y),z=pt[2]-(eye[2]??eye.z)
        const d=Math.max(.001,Math.hypot(x,y,z))
        const facing=clamp(.5+.5*(fx*x+fy*y+fz*z)/d)
        const side=(fx*z-fz*x)/Math.max(.4,d*Math.hypot(fx,fz))
        const near=state.focus===i||d<4.75&&facing>.919,away=state.focus>=0&&!near
        const direct=Math.min(1,6.61/(d+1.49))
        ramp(volume.gain,near?1:direct*(away?.71:1)*(.69+.31*facing))
        ramp(send.gain,(.22+.251*direct)*(away?.74:1))
        ramp(pan.pan,side*(near?.41:.93))
        ramp(lp.frequency,near?11300:1570+11530*facing/(1+d*.089))
      })
      const flow=running?clamp(state.flow):0,power=running?clamp(state.power):0
      const heat=clamp(state.heat),wind=running?clamp(state.wind):0
      const spin=clamp(state.spin),roll=running?clamp(state.roll*.76):0,pressure=clamp(state.clutch*.72)
      const move=wet&&state.beam?Math.sqrt(peakField):0
      peakField=0
      const shade=clamp(state.shadeFit),cell=clamp(state.cellFit)
      if(sun){
        if(lastShade===0&&shade)play('cooling',0,.76)
        if(lastCell===0&&cell)play('cooling',2,.86)
        lastShade=shade;lastCell=cell
      }else lastShade=lastCell=undefined
      if(sun&&now>=nextPop){
        if(!shade||!cell)play('skin',shade?2:0,.29+random()*.229)
        nextPop=now+2.4+random()*5.11+shade*1.7
      }else if(!sun)nextPop=now+1.35
      if(state.walking||state.passage||state.train)lastMotion=now
      const bed=state.inspecting||state.archive?0:.52*clamp(1-(now-lastMotion-2)/5)
      ramp(corona.gain,sun&&!state.archive?.021-.012*shade:0,.23)
      ramp(corona.speed,.944+.07*Math.sin(now*.164)-.108*shade,.47)
      ramp(shimmer.gain,bed*(sun?.115+.076*cell:wet?.064+.035*clamp(state.beam):0),.38)
      ramp(shimmer.speed,sun?1.04-.168*cell:.68,.57)
      // The flash compresses the stereo field. The pier takes the
      // approaching load, then its timber resonance falls away with it.
      const transitPressure=clamp(state.passage)
      const flex=platform?clamp(state.bridgeLoad):0
      ramp(air.gain,.042*transitPressure+.08*bed*(ice?.107:wet?.083:sun?.117:.086),.18)
      ramp(air.pan,(-.49+.19*Math.sin(now*.294))*(1-transitPressure),.13)
      ramp(air.speed,(wet?.79:ice?1.22:sun?1.26:1)-.31*transitPressure,.2)
      ramp(surf.gain,.12*bed*(sun?0:ice?.026:wet?.076+.074*flooding:.098+.051*flex),.19)
      ramp(surf.speed,wet?.71:1-.26*flex,.17)
      ramp(draft.gain,.15*bed*(ice?.126+.022*Math.sin(now*.82):sun?.168-.081*shade:0),.24)
      ramp(draft.speed,(sun?1.33:.88)+.09*Math.sin(now*.53),.29)
      ramp(water.gain,state.archive?0:running?.002+Math.sqrt(flow)*.091:wet?.123*flooding:0)
      ramp(water.speed,wet?.57:.87+.19*flow)
      ramp(paddles.gain,.107*Math.sqrt(flow))
      ramp(paddles.speed,.34+1.04*flow,.15)
      ramp(works.gain,.132*power)
      ramp(works.speed,.41+power*.93,.14)
      ramp(fire.gain,running?.003+.087*heat*(.93+.06*Math.sin(now*2.12)):0)
      ramp(fire.speed,.86+.18*heat)
      ramp(pour.gain,running?.248*Math.sqrt(clamp(state.pour)):0,.036)
      ramp(hoist.gain,.197*Math.sqrt(wind),.039)
      ramp(hoist.speed,.53+.85*wind,.056)
      ramp(carriage.gain,state.memoryTrain??(platform?(.35+.094*flex)*clamp(state.train):0),.069)
      ramp(carriage.speed,platform?1-.12*Math.tanh((state.railX||0)/4):1,.07)
      ramp(rail.gain,.238*Math.sqrt(roll),roll?.026:.069)
      ramp(rail.speed,.49+.897*roll,.051)
      ramp(induction.gain,!state.archive&&wet&&state.beam?.064+.053*move:0,.12)
      ramp(induction.speed,1+.025*move,.17)
      ramp(diaphragm.gain,.284*move,move?.021:.147)
      ramp(diaphragm.speed,.61+.58*move,.105)
      ramp(rotor.gain,running?.166*spin+.056*pressure:0,.19)
      ramp(rotor.speed,.41+.613*spin*(state.proofRate||1)+.23*pressure,.41)
    }
    return {ctx,play,update,stopCues,setVolume(on){
      if(!on)stopCues()
      ramp(master.gain,on?.69:0,on?.156:.016)
    }}
  }

  let sound, enabled=false, timer
  let latest={},primed=false
  const visible=()=>!document.hidden
  const isActive=()=>Boolean(enabled&&visible()&&sound?.ctx.state==='running')
  function silence(){
    clearTimeout(timer)
    if(!sound)return
    const session=sound
    session.setVolume(false)
    timer=setTimeout(()=>{
      if((!enabled||!visible())&&session.ctx.state==='running')
        session.ctx.suspend().catch(()=>{})
    },145)
  }
  function mute(){
    enabled=false
    silence()
    return false
  }
  async function unlock(){
    if(isActive())return true
    clearTimeout(timer)
    enabled=true
    if(!visible())return false
    let ctx,wake,watchdog
    try{
      if(!sound||sound.ctx.state==='closed'){
        const Audio=window.AudioContext||window.webkitAudioContext
        if(!Audio)return false
        // Mobile Safari otherwise puts Web Audio in the ambient category.
        try{if(window.navigator?.audioSession)window.navigator.audioSession.type='playback'}catch{}
        const host=window.storyHost
        if(host?.audioContext&&host.audioContext.state!=='closed')ctx=host.audioContext
        else{
          try{ctx=new Audio({latencyHint:'interactive'})}catch{ctx=new Audio()}
          if(host)host.audioContext=ctx
        }
        wake=ctx.resume()
        sound=engine(ctx)
        primed=false
      }else{
        ctx=sound.ctx
        if(ctx.state!=='running')wake=ctx.resume()
      }
      // Start the first audible source on the same gesture stack as resume.
      // Some phones only grant activation on touchend. A pending gesture must
      // never stop the next trusted event from calling resume again.
      sound.setVolume(true)
      if(!primed){
        sound.update(0,latest)
        primed=true
      }
      if(wake){
        await Promise.race([wake,new Promise(resolve=>{watchdog=setTimeout(resolve,420)})])
      }
      return isActive()
    }catch(error){
      if(!sound&&ctx?.close)ctx.close().catch(()=>{})
      if(error?.name!=='NotAllowedError')console.warn('Workshop audio unavailable',error)
      return false
    }finally{
      clearTimeout(watchdog)
    }
  }
  function restore(){
    if(!visible()){silence();return}
    if(enabled&&sound){
      clearTimeout(timer)
      sound.setVolume(true)
      if(!isActive())unlock()
    }
  }
  document.addEventListener('visibilitychange',restore)
  window.addEventListener?.('pageshow',restore)
  window.addEventListener?.('focus',restore)
  window.addEventListener?.('blur',()=>sound?.stopCues())
  // Start only a quiet air loop on entry. Impact sounds require an action.
  window.WorksSound={
    isActive,unlock,mute,
    async toggle(){return isActive()?mute():unlock()},
    era(value){
      if(period===value)return
      sound?.stopCues()
      period=value
      if(isActive())sound.play(value==='home'?'horn':'arrival',-1,.49)
    },
    play(name,index,strength=1){if(isActive())sound.play(name,index,strength)},
    update(dt,state){latest=state;if(isActive())sound.update(dt,state)}
  }
  if(window.storyHost?.audioContext&&window.storyHost.sound)unlock()
})()
