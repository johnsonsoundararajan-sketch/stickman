const assert=require('assert'),fs=require('fs'),crypto=require('crypto')
const roles=require('../assets/cast.json')
for(const r of roles)assert.equal(crypto.createHash('sha256').update(fs.readFileSync('references/cast/'+r.sheet+'.png')).digest('hex'),r.sha256)
require('./browser.cjs')(async page=>{
 await page.evaluate(expected=>{
 if(JSON.stringify(roster)!==JSON.stringify(expected))throw Error('cast identity drift')
 for(let i=0;i<7;i++){
 for(const [name,fn] of Object.entries(motions))for(let k=0;k<=60;k++){
 let p=fn(k/60)
 let r=actor(i,{...p,m:k%9,face:Object.values(expressions)[k%11]})
 if(r.knees.length!==2||r.elbows.length!==2)throw Error(name)
 }
 for(let d of [0,1])demo(i,'wave',.4,'smile',0,d)
 }
 },roles)
 await page.locator('details:has(#controls) > summary').click()
 for(const r of roles){
 await page.getByLabel(/^Cast/).selectOption(r.name)
 assert.equal(await page.locator('#turns').getAttribute('src'),'assets/'+r.id+'.png')
 }
 console.log('7 reference hashes, 4697 pose samples, both sets, 7 selectors passed')
})

