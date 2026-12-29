const fs=require('fs')
require('./browser.cjs')(async page=>{
 let data=await page.evaluate(timing=>{
 window.track=timing.cue;window.jaws=timing.jaw;window.beats=timing.beats
 let cv=document.createElement('canvas'),g=cv.getContext('2d')
 cv.width=1200;cv.height=1060
 for(let i=0;i<12;i++){
 let f=14+i*2,s=draw(f)
 let [X,Y]=[360+(s.x-s.cx)*s.zoom,640-s.cy*s.zoom]
 g.drawImage(art,X-128,Y-303,256,328,i%6*200,Math.floor(i/6)*258,200,256)
 }
 ;[0,99,169,202,222,281].forEach((f,i)=>{draw(f,true);g.drawImage(art,i*200,518,200,356)})
 ;[0,99,169,202,222,281].forEach((f,i)=>{draw(f,false,true);g.drawImage(art,i*200,878,200,112)})
 return cv.toDataURL()
 },require('../data/timing.json'))
 fs.writeFileSync('data/look.png',Buffer.from(data.split(',')[1],'base64'))
})
