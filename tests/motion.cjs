const fs=require('fs')
require('./browser.cjs')(async page=>{
 const result=await page.evaluate(timing=>{
  window.track=timing.cue;window.beats=timing.beats;window.jaws=timing.jaw
  for(let steps=2;steps<=8;steps++){
   const stop=walk(steps+1,{steps})
   if(stop.feet[0][0]>=0||stop.feet[1][0]<=0||stop.feet.some(x=>x[1]!==-18))throw Error('Crossed or raised feet at rest')
  }
  let drift=0,contact=0,prev=null,peaks={},touches=0,active=0
  for(let f=0;f<300;f++){
   let s=evaluateFrame(f),a=s.john,b=s.siva
   let j=actor(0,a),k=actor(2,b)
   if(!timing.cue[f]&&(a.m||b.m))throw Error('speech leak')
   if(timing.cue[f])active++
   if(s.tap===1){
    if(b.point!==1||b.wrist[1]!==0)throw Error('finger rotation')
    touches++;contact=Math.max(contact,Math.hypot(550-b.hands[1][0]-25-402,b.hands[1][1]-5+269))
   }
   let nodes={knees:j.knees,elbows:j.elbows,hands:j.hands,seatedElbows:k.elbows}
   if(prev){
    j.feet.forEach(([x,y],i)=>{
     let [px,py]=prev.j.feet[i]
     if(y===-18&&py===-18)drift=Math.max(drift,Math.abs(s.x+x-prev.x-px))
    })
    for(let [name,points] of Object.entries(nodes))points.forEach(([x,y],i)=>{
     let [px,py]=prev.nodes[name][i],d=Math.hypot(x-px,y-py)
     if(!peaks[name]||peaks[name].d<d)peaks[name]={d,f,i}
    })
   }
   prev={x:s.x,j,nodes}
  }
  if(drift>.01||contact>.01||!touches||!active)throw Error(JSON.stringify({drift,contact,touches,active}))
  return {drift,contact,touches,active,peaks}
 },require('../data/timing.json'))
 console.log(result)
 fs.writeFileSync('docs/motion.json',JSON.stringify(result,null,2))
})
