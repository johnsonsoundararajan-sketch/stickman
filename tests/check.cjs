const fs=require('fs')
require('./browser.cjs')(async page=>{
 await page.evaluate(timing=>{window.track=timing.cue;window.jaws=timing.jaw;window.beats=timing.beats
 for(const wide of [false,true])for(const depth of [false,true]){
 let prev
 for(let f=0;f<300;f++){
 try{
 let s=draw(f,depth,wide),{x,john,siva,speaker,tap,W,H,zoom,cx,cy}=s
 if(s.scene!=='lab-01'||(speaker!==1&&siva.m)||(speaker!==0&&speaker!==2&&john.m))throw Error('speaker or scene')
 john.feet.forEach(([u,v],i)=>{
 if(prev&&v===-18&&prev.john.feet[i][1]===-18&&Math.abs(prev.x+prev.john.feet[i][0]-x-u)>3)throw Error('slide')
 })
 if(tap===1&&Math.hypot(550-siva.hands[1][0]-25-402,siva.hands[1][1]-5+269)>3)throw Error('touch')
 if((s.shot!=='question'&&(x+john.lean-102-cx)*zoom+W/2<0)||(s.shot!=='reaction'&&(651+siva.lean-cx)*zoom>W/2))throw Error('head crop')
 prev=s
 }catch(e){throw Error('frame '+f+' '+e)}
 }
 }
 for(let d of [false,true]){
 window.depthMode=d
 function seek(f){DirectorTimeline.setTime(f/30);return art.toDataURL()}
 let a=seek(171);seek(292);seek(5);if(a!==seek(171))throw Error('seek')
 }
 },require('../data/timing.json'))
 for(let [name,fn] of [['wide','draw(96,true,true)'],['impact','draw(221,true)'],['touch','draw(175,true)']]){
 fs.writeFileSync('docs/'+name+'.png',Buffer.from((await page.evaluate(fn+';art.toDataURL()')).split(',')[1],'base64'))
 }
 console.log('1200 samples, contacts, seek OK')
})

