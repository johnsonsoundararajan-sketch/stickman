const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tc-story-'))
process.env.TC_STORY_DB=path.join(tmp,'e2e.sqlite')
require('./browser.cjs')(async page=>{
 const get=id=>page.locator('#'+id)
 const wait=async pattern=>page.waitForFunction(expr=>new RegExp(expr).test(document.querySelector('#status').textContent)&&!document.querySelector('#episode').disabled,pattern,{timeout:8000})
 const action=async(id,pattern)=>{await get(id).click();try{await wait(pattern)}catch(e){console.error(await get('feedback').innerText());throw e}}
 await page.setViewportSize({width:1360,height:940})
 await page.screenshot({path:'docs/story-start.png'})
 assert.equal(await get('language').inputValue(),'ta')
 for(let n=1;n<=3;n++){
 if(n>1){await get('nextEpisode').click();await page.waitForFunction(n=>document.querySelector('#episode').value==n&&!document.querySelector('#episode').disabled,n)}
 await get('seconds').selectOption(String(60*n))
 if(n===2){await get('style').selectOption('2.5D');await get('ratio').selectOption('16:9')}
 await get('idea').fill(['புராஜெக்ட் டெமோ','அசைன்மென்ட்','இன்டர்வியூ'][n-1])
 await action('generate','v1 .*draft')
 if(n===1){
 const first=await get('script').inputValue()
 await action('generate','v2 .*draft')
 assert.notEqual(first,await get('script').inputValue())
 await get('episodeTitle').fill('கை தட்டினா ஆபத்து!')
 await page.reload({waitUntil:'networkidle'})
 assert.equal(await get('episodeTitle').inputValue(),'கை தட்டினா ஆபத்து!')
 await action('save','v3 .*draft')
 }
 await action('confirmStory','confirmed')
 if(n===3){
 await get('editor').scrollIntoViewIfNeeded()
 await page.screenshot({path:'docs/story-review.png'})
 await get('plan').locator('summary').first().click()
 await page.locator('#shots summary').first().click()
 await get('shots').scrollIntoViewIfNeeded()
 await page.screenshot({path:'docs/story-shots.png'})
 }
 const d=await page.evaluate(async()=>await(await fetch(document.querySelector('#exportPlan').href)).json())
 assert.equal(d.number,n);assert.equal(d.history.length,n-1)
 for(let s of d.scenes)for(let b of s.shots){
 assert(await page.evaluate(b=>!!motions[b.body]&&!!motions[b.listener.action]&&!!expressions[b.expression]&&!!expressions[b.listener.expression],b))
 }
 await action('accept','accepted')
 assert(await get('script').isDisabled())
 console.log(n,d.title,d.estimatedSeconds,d.scenes.map(s=>s.shots.length),d.ending)
 }
 await page.reload({waitUntil:'networkidle'})
 await get('episode').selectOption('1')
 await page.waitForFunction(()=>document.querySelector('#episodeTitle').value==='கை தட்டினா ஆபத்து!')
 assert(await get('script').isDisabled())
 await get('episode').selectOption('4')
 await page.waitForFunction(()=>!document.querySelector('#episode').disabled&&document.querySelector('#editor').hidden)
 await get('manual').click()
 assert((await get('script').inputValue()).includes('[Climax]'))
 await page.setViewportSize({width:390,height:844})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.screenshot({path:'docs/story-mobile.png'})
 console.log('Three episodes, revision, persistence, controls, registry and mobile OK')
})
