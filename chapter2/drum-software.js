'use strict'
// Optional inspection projection. No replacement physics: after station.js
// updates Three buffers we project its actual vertex displacements, tracked
// grains, chart, rig stroke and drawer through the station camera.
function softwareDrum(canvas){
 const c=canvas.getContext('2d',{alpha:false})
 return {
  setPixelRatio(){},
  setSize(w,h){
   const d=Math.min(1.65,devicePixelRatio)
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  },
  render(scene,cam){
   const d=canvas.width/W
   c.setTransform(d,0,0,d,0,0)
   const g=c.createLinearGradient(0,0,0,H)
   ;['#071821','#33717c','#0e3b48','#040c12'].forEach((col,i)=>g.addColorStop(i/3,col))
   c.fillStyle=g;c.fillRect(0,0,W,H)
   const [x,y]=screen(0,0,.53),k=screen(1,0,.53)[0]-x
   c.save();c.translate(x,y);c.scale(k/100,k/100)
   for(let n=-9;n<=9;n++){
    c.fillStyle='#06151b';c.fillRect(n*116,-320,12,650)
    c.fillStyle='#ad854b';c.fillRect(n*116,-320,2,650)
    for(let j=-1;j<=1;j+=2){
     c.fillStyle='#a6e3dc35';c.fillRect(-1200,j*189+3*Math.sin(clock),2400,2)
    }
   }
   drumFace(c,{shoe:angle},age,(drawer.position.z-.28)/.51,clock,chart.ctx.canvas,()=>{
    c.save();c.beginPath();c.arc(-65,0,122,0,Math.PI*2);c.clip()
    for(let i=0;i<pos.count;i++){
     const z=pos.getZ(i)
     if(Math.abs(z)<.002)continue
     c.fillStyle=z<0?'#031421':'#bffff1'
     c.globalAlpha=Math.min(.8,Math.abs(z)*8)
     c.fillRect(-68+100*pos.getX(i),-3-100*pos.getY(i)-z*22,7,7)
    }
    c.globalAlpha=1;c.fillStyle='#ffdfa3'
    for(const i of dust.index.array){
     c.fillRect(-66+100*pos.getX(i),-1-100*pos.getY(i)-pos.getZ(i)*22,1.9,1.9)
    }
    c.restore()
   })
   c.restore()
  }
 }
}
