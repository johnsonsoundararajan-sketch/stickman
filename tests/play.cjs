const fs=require('fs'),assert=require('assert')
require('./browser.cjs')(async page=>{
 const clips=page.locator('video')
 assert((await clips.count())>=2)
 for(let i=0;i<await clips.count();i++){
 let v=clips.nth(i)
 let result=await v.evaluate(async v=>{
 v.muted=true
 await v.play()
 for(let t of [8.1,1.1,5.8,0]){
 await new Promise((resolve,reject)=>{v.onseeked=resolve;v.onerror=reject;v.currentTime=t})
 if(Math.abs(v.currentTime-t)>.25)throw Error('seek')
 }
 await new Promise((resolve,reject)=>{v.onended=resolve;v.onerror=reject})
 return [v.getAttribute('src'),v.videoWidth,v.videoHeight,v.duration,v.getVideoPlaybackQuality().totalVideoFrames]
 })
 assert.equal(result[3],10);console.log(result)
 }
 await page.screenshot({path:'docs/review.png',fullPage:true})
})
