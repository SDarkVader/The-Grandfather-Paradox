'use strict'
// Development only. No move list is shipped to the game or printed by tests.
const A=require('./archive.js')
const key=s=>s.seats.join('|')
function moves(s){
 const list=[]
 s.seats.forEach((id,i)=>{
  if(id)for(const j of A.neighbours(i))list.push([i,j])
 })
 return list
}
function explore(start,inspect=()=>{},short=false){
 const graph=new Map([[key(start),{s:start,prev:[]}]]),won=[]
 let count=0
 for(const [k,node] of graph){
  if(node.s.event){
   won.push(k)
   if(short)break
   continue
  }
  for(const [i,j] of moves(node.s)){
   const t={...node.s,seats:node.s.seats.slice()}
   A.drive(t,i,j,2)
   inspect(node.s,t,i,j)
   if(t.dog)continue
   count++
   const dest=key(t)
   if(!graph.has(dest))graph.set(dest,{s:t,prev:[],via:[k,i,j]})
   graph.get(dest).prev.push(k)
  }
 }
 return {graph,won,count}
}
function plan(s){
 const {graph,won}=explore(s,undefined,true)
 if(!won.length)throw Error('No recovery')
 const strokes=[]
 let k=won[0]
 while(graph.get(k).via){
  const [p,i,j]=graph.get(k).via
  strokes.unshift({id:graph.get(p).s.seats[i],axis:A.axis(i,j)})
  k=p
 }
 return strokes
}
module.exports={explore,plan}
