const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
 try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:7741/',{waitUntil:'networkidle'})
 await p.click('#castPanel summary')
 await p.waitForSelector('#voices select')
 for(const width of [375,768,1260]){
 await p.setViewportSize({width,height:800})
 await p.waitForTimeout(350)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
 }
 const links=await p.locator('a[href*="Episode-"]').evaluateAll(els=>els.map(a=>a.href))
 assert.equal(links.length,3)
 for(const href of links){
 await p.goto(href)
 await p.waitForSelector('video')
 console.log(await p.evaluate(async()=>{
 const v=document.querySelector('video')
 v.muted=true
 await v.play()
 await v.requestFullscreen()
 const full=document.fullscreenElement===v
 await document.exitFullscreen()
 v.pause()
 if(!full)throw Error('Fullscreen failed')
 return [v.duration,v.videoWidth,v.videoHeight,full]
 }))
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
