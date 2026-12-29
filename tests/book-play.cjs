const assert=require('assert'),fs=require('fs')
const rows=require('../data/book/beats.json')
const video=process.argv[2]
assert(/^outputs\/StoryCanvas-[0-9a-f]{14}\.mp4$/.test(video)&&fs.existsSync(video))
require('./browser.cjs')(async page=>{
 const proof=await page.evaluate(async({rows,video})=>{
 const v=document.createElement('video')
 v.muted=true;v.src=video;document.body.appendChild(v)
 await v.play()
 for(const time of [1,10,15.75,20.5,24,28]){
 await new Promise((ok,err)=>{v.onseeked=ok;v.onerror=err;v.currentTime=time})
 if(v.videoWidth!==1920||v.readyState<2)throw Error('Seek failed')
 }
 v.pause()
 const states=[],draw=Children.draw
 Children.draw=(id,x,y,t,p)=>{states.push([id,p.m]);return draw(id,x,y,t,p)}
 for(let f=0;f<900;f+=5){
 const row=rows.findLast(x=>x.start<=f)
 states.length=0;Book.draw(rows,f)
 if(states.some(([id,m])=>m&&(row?.actor!==id||!(row.energy[f-row.start]>.065))))throw Error('Listener or silence')
 }
 for(const action of ['read','door','sit','stand','give','clap','wave','think','run','laugh']){
 const track=structuredClone(rows)
 Object.assign(track[1],{direct:true,action,prop:action==='give'?'fruit':undefined})
 Book.draw(track,190,'2D')
 }
 return [v.duration,v.videoWidth,v.videoHeight]
 },{rows,video})
 assert.deepStrictEqual(proof,[30,1920,1080]);console.log('Playback, six seeks, 180 speech checks and ten action samples passed')
})
