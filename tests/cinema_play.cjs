// Exercise range requests, real H.264 decode, seeking and end-of-stream in local Chrome.
const assert=require('assert'),fs=require('fs')
require('./browser.cjs')(async page=>{
 const vm=JSON.parse(fs.readFileSync('data/voices/tea.json'))
 const files=process.argv.slice(2)
 assert(files.length===2)
 for(const file of files){
 const result=await page.evaluate(async path=>{
 const v=document.createElement('video')
 v.muted=true;v.src=path;document.body.append(v)
 await v.play()
 for(const t of [24.3,2,39.3]){
 await new Promise((ok,bad)=>{v.onseeked=ok;v.onerror=bad;v.currentTime=t})
 if(Math.abs(v.currentTime-t)>.3)throw Error('bad seek')
 }
 await new Promise((ok,bad)=>{v.onended=ok;v.onerror=bad})
 const out=[v.videoWidth,v.videoHeight,v.duration,v.getVideoPlaybackQuality().totalVideoFrames]
 v.remove();return out
 },file)
 assert(result[0]===1080&&result[1]===1920&&Math.abs(result[2]-vm.totalFrames/30)<1/30&&result[3]>0)
 console.log(file,result)
 }
})
