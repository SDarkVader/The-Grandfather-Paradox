"use strict";
const startingAssembly=window.workbench||null
const storageKey='meridian.v.01'+(startingAssembly?'.bench':'')
let S=startingAssembly?JSON.parse(JSON.stringify(startingAssembly)):{}
if(!window.storyHost)try{S=JSON.parse(localStorage.getItem(storageKey))||S}catch{}
function init(opts){for(let [k,v] of Object.entries(opts))if(!(k in S))S[k]=v}
init({cast:false,run:false,travel:10,era:"now",trace:[],coreFit:false,scout:false,used:{}})
function save(){if(typeof replacing!=='undefined'&&replacing)return;
 if(window.storyHost){
  const pose={wallBay:true,x:eye.x,z:eye.z,yaw,pitch,zoom,era:S.era}
  window.storyHost.save({...S,pose})
  return
 }
 try{localStorage.setItem(storageKey,JSON.stringify(S))}catch{}}
let focus=-1,sub=0,clock=0,angle=0,eye=V(0,2.54,7.5),yaw=0,pitch=.015,az=0,el=0,zoom=1,pan=V(),drag=null,grips=false,active='',muted=false,started=false
let specs=[],controls=[],soundState={pour:0,wind:0},timer
function station(i,props){specs[i]=props}
function bind(o,c){c.objs=Array.isArray(o)?o:[o];controls.push(c);for(let m of c.objs)m.userData.grab=c}
const sfx=(name,i,v=1)=>WorksSound.play(name,i,v)
function say(){}
const rust=mat(0x944527),pale=mat(0xf6dfb0),ruby=mat(0xaa301a),mint=flat(0x90e6b3)
function screw(p,x,y,z,r=.04){let g=group(p,x,y,z);cyl(g,brass,0,0,0,r,r*.46,'z');box(g,black,0,0,r*.24,r*1.39,r*.23,r*.04).rotation.z=2*rnd();return g}
const nutCache=new Map();function nut(p,x,y,z,r,m=brass){let g=nutCache.get(r);if(!g){g=new T.CylinderGeometry(r,r,r*.84,6);nutCache.set(r,g)}let o=mesh(p,g,m,x,y,z);o.rotation.x=pi/2;return o}
