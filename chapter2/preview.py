"""Build an isolated resonator study and a private Chapter I opt-in edition."""
import json,re,base64,wave
from pathlib import Path
here=Path(__file__).resolve().parent
root=here.parent
station=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(here/m[1]).read_text()+'</script>',(here/'station.html').read_text())
# Standalone studies only. Never inject a test journey or a study link into story.
archive=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(here/m[1]).read_text()+'</script>',(here/'archive.html').read_text())
if 'launcher' not in globals(): (root/'dist/Recording-Archive.html').write_text(archive.replace("location.href='station.html'", "location.href='Sounding-House.html'"))
if 'launcher' not in globals(): (root/'dist/Sounding-House.html').write_text(station.replace('href="archive.html"', 'href="Recording-Archive.html"'))
# Obtain the unexpanded template even after a two-chapter build.
if 'launcher' in globals():
    template=launcher
else:
    import runpy
    build=runpy.run_path(str(root/'pack.py'))
    template=build['chapter_one_template'].replace('@RELEASE@',build['digest'])
page=template
source=(root/'chronology.js').read_text()
planner=source[source.index('function stress'):source.index('function currentBuild')]+(here/'route.cjs').read_text().split('module.exports')[0]
code=planner+"""
const planChapter=createPlanner(predictBuild)
function visitChapter(slot,journey){
 const win=document.createElement('iframe')
 win.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;z-index:9999'
 const payload={...journey,sourceSlot:current().id+'.'+slot.id}
 win.srcdoc=STATION.replace('<script>',()=>'<script>window.journey='+JSON.stringify(payload).replaceAll('<','\\\\u003c')+';')
 function closeChapter(e){
  if(e.source!==win.contentWindow||e.data!=='meridian:close')return
  removeEventListener('message',closeChapter)
  win.remove()
  details(slot)
 }
 addEventListener('message',closeChapter)
 panel.close()
 document.body.append(win)
}
"""
code=code.replace('STATION',json.dumps(station).replace('<',r'\u003c'))
marker='function details(s){'
assert page.count(marker)==1
page=page.replace(marker,code+'\n'+marker).replace("button('Continue story',()=>start(s),'primary')","""button('Continue story',()=>start(s),'primary')
 const journey=planChapter(s.state)
 if(journey?.routeId==='SH')button('Chapter II · The Sounding House',()=>visitChapter(s,journey))""")
if 'launcher' not in globals(): (root/'dist/Meridian-II-study.html').write_text(page)

# Run 02: a separate staging edition. Retain all three previous study builds.
def replace_one(text, old, new):
    if text.count(old)!=1:
        raise ValueError('Review preview hook: '+old)
    return text.replace(old,new,1)

def embed(html, key):
    return replace_one(
        html,'<canvas','<script>window.childSession=parent.claimMeridianStudy(window,'+json.dumps(key)+')</script><canvas')

one=embed(station,'SH-01')
one=replace_one(one,'const journey=window.journey||', 'const journey=childSession.journey||')
one=replace_one(one,"checkpoint(localStorage,'meridian.II.SH.'+journey.sourceSlot,journey)",
                "checkpoint(childSession.storage,childSession.key,journey)")
one=replace_one(one,'const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})',"""
let renderer
try {renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})}
catch {msg.textContent='This instrument requires WebGL. Back returns to your journey.';return}
""")
one=replace_one(one,"sound.onclick=()=>", "if(!childSession.sound){quiet=true;sound.textContent='◖×'}\nsound.onclick=()=>")
two=embed(archive,'SH-02')
two=replace_one(two,'A.checkpoint(localStorage,key)','A.checkpoint(childSession.storage,childSession.key)')
two=replace_one(two,"else location.href='station.html'",'else childSession.leave()')
two=replace_one(two,"face?'←':'‹ Resonator'","face?'←':'‹ Journey'")
two=replace_one(two,'ui();resize();new ResizeObserver',"""if(!childSession.sound){quiet=true;$('sound').textContent='◖×'}
 ui();resize();new ResizeObserver""")
# Always allow escape after a failed reveal acknowledgement.
two=replace_one(two,"const playing=s.pendingReveal,free=","const playing=s.pendingReveal&&!warning,free=")
two=replace_one(two,"if(s.pendingReveal){if(id==='skip'", """if(warning&&id==='back'){childSession.leave();return}
  if(s.pendingReveal){if(id==='skip'""")
two=replace_one(two,"if(A.acknowledge(s)&&save()){reed?.stop();reveal=4;ui()}",
                 "if(A.acknowledge(s)&&save()){reed?.stop();reveal=4}ui()")
pages=json.dumps({'SH-01':one,'SH-02':two}).replace('<',r'\u003c')
def js(name):
    return (here/name).read_text().split("if(typeof module!=='undefined')")[0]
stage='const chapterII=(()=>{\n'+js('gallery.js')+'\n'+planner+'\n'+js('resonator.js')+'\n'+js('archive.js')+'\n'+js('child-ledger.js')+'\n'
stage+='const childPages='+pages+'\n'+js('child-menu.js').replace('archive:Archive,validateParent','archive:Archive,gallery:Gallery,validateParent')+'\nreturn chapterDesk\n})()\n'
base=template
base=replace_one(base,marker,stage+marker)
base=replace_one(base,'if(document.hidden||frame)return','if(document.hidden||frame||el("landing").hidden)return')
base=replace_one(base,"button('Continue story',()=>start(s),'primary')","button('Continue story',()=>start(s),'primary')\n chapterII.offer(s)")
if 'launcher' not in globals(): base=replace_one(base,'\nsetupOffline()\n',"\nstatusText('Private study')\n")
if 'launcher' not in globals(): (root/'dist/Meridian-II-Ledger.html').write_text(base)

# Run 03: physically connected edition and direct-entry gallery. Use the
# very same station scripts as the individual studies, with local selection,
# scoped storage and Back routed to the suspended hall client.
def literal(source):
    return json.dumps(source).replace('<',r'\u003c')

def walk_pages():
    a=replace_one(one, 'focus=false,zoom=0','focus=true,zoom=1')
    a=replace_one(a, "document.querySelector('#back').onclick=()=>{if(focus){focus=false;release()}else leave()}",
        """document.querySelector('#back').onclick=()=>{
 if(drag||fingers.size||!openFinished())return
 audio?.close();renderer.dispose?.();childSession.leave()
}""")
    a=replace_one(a, "catch {msg.textContent='This instrument requires WebGL. Back returns to your journey.';return}",
        "catch {renderer=softwareDrum(canvas)}\n"+js('drum-face.js')+js('drum-software.js'))
    a=replace_one(a, "catch{msg.textContent='Journey unavailable. Your original crossing is safe.';return}",
        "catch{msg.textContent='Journey unavailable. Your original crossing is safe.';document.querySelector('#back').onclick=childSession.leave;return}")
    a=replace_one(a, 'quiet=!quiet;sound.textContent', 'quiet=!quiet;childSession.setSound(!quiet);sound.textContent')
    a=replace_one(a, "skip.hidden=!complete||openFinished()", """skip.hidden=!complete||openFinished()
 document.querySelector('#back').hidden=!openFinished()
 sound.hidden=!openFinished()""")
    a=replace_one(a,'if(!complete||openFinished())return','if(!complete||openFinished()||fingers.size)return')
    # Keep the archive face switches within the cabinet. The two service
    # fittings now belong to their respective wall bays, not a remote menu.
    b=replace_one(two, 'window.archiveProbe)', 'window.archiveProbe||parent.galleryProbe)')
    b=replace_one(b,"face='',quiet=false" ,"face=childSession.face,quiet=false")
    b=replace_one(b,"if(face)aim('')\n   else childSession.leave()", "audio?.close();childSession.leave()")
    b=replace_one(b,'quiet=!quiet', 'quiet=!quiet;childSession.setSound(!quiet)')
    b=replace_one(b,'  draw(s,clock+acc,',"""  const [bx]=origin[face]
  ctx.beginPath()
  if(face==='keeper'||face==='liner')ctx.rect(bx*100-226,-300,452,600)
  else ctx.rect(-350,-240,700,850)
  ctx.clip()
  draw(s,clock+acc,""")
    a=replace_one(a,'const hit=([x,y]', '''if(parent.galleryProbe)window.projectRig=()=>({shoe:grip(),ram:screen(-2.96,0,.63),
   hub:screen(X,0,.53),mode:renderer.isWebGLRenderer?'WebGL':'software'})
const hit=([x,y]''')
    a=a.replace('connect(audio.destination)','connect(childSession.output(audio))')
    b=b.replace('connect(audio.destination)','connect(childSession.output(audio))')
    return {'SH-01':a,'SH-02':b}

def inline_page(name):
    return re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+js(m[1])+'</script>',(here/name).read_text())

with wave.open(str(here/'call.wav'),'rb') as call:
    assert call.getnchannels()==1 and call.getframerate()==12000 and call.getsampwidth()==2
    return_page=inline_page('departure.html').replace('CALL_PCM',base64.b64encode(call.readframes(call.getnframes())).decode())
hall_code='\n'.join(js(n+'.js') for n in ['pod-art','coffin','lower','gallery','drum-face','gallery-art','gallery-view'])
hall_code+='\nconst hallUI='+literal((here/'gallery-ui.html').read_text())+'\n'
hall_code+='const hallStations='+literal({**walk_pages(),'SH-03':inline_page('coffin.html'),'SH-04':inline_page('listening.html'),'MW-10':return_page})+'\n'
standalone="""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>The Sounding House · Connected Galleries</title><style>body{margin:0;overflow:hidden;background:#031019;color:#f6e7ca}</style>
<body><script>"""+js('resonator.js')+'\n'+js('archive.js')+'\n'+js('archive-art.js')+'\n'+hall_code+js('gallery-study.js')+'</script></body></html>'
if 'launcher' not in globals(): (root/'dist/Upper-Gallery.html').write_text(standalone)
desk=js('child-menu.js')
begin=desk.index('   for(const k of Object.keys(p.mechanisms)')
end=desk.index("   label('Rewind",begin)
desk=desk[:begin]+js('gallery-menu.js')+desk[end:]
desk=desk[:desk.index('  function launchStudy(')]+desk[desk.index('  guard(()=>{\n   fresh()\n   ledger='):]
desk=desk[:desk.index(' window.claimMeridianStudy=')]+desk[desk.index(' function ready(slot)'):]
desk=replace_one(desk,'archive:Archive,validateParent','archive:Archive,gallery:Gallery,validateParent')
walk_stage=stage[:stage.index('const childPages=')].replace(js('gallery.js'),'')+js('archive-art.js')+'\n'+hall_code+desk+'\nreturn chapterDesk\n})()\n'
connected=replace_one(base,stage,walk_stage)
if 'launcher' not in globals(): (root/'dist/Meridian-II-Gallery.html').write_text(connected)

# Run 04 is deliberately isolated from the upper gallery and parent slots.
pressure=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+js(m[1])+'</script>',(here/'coffin.html').read_text())
if 'launcher' not in globals(): (root/'dist/Pressure-Coffin.html').write_text(pressure)
