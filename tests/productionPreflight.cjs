const assert=require('node:assert/strict'),fs=require('fs')
process.env.TC_STORY_DB='data/auditV1/episodes.sqlite3'
require('./browser.cjs')(async p=>{
 await p.waitForSelector('#makeEpisode:enabled',{timeout:60000})
 const settings={}
 for(const [id,val] of Object.entries({episode:'4',language:'ta',seconds:'180',style:'2.5D',ratio:'9:16',resolution:'1080'})){
 settings[id]=await p.inputValue('#'+id)
 assert.equal(settings[id],val)
 }
 assert.equal((await p.inputValue('#script')).trim(),fs.readFileSync('data/auditV1/review.txt','utf8').trim())
 assert(await p.isHidden('#episodeMovie'))
 await p.click('#castPanel > summary')
 const run=(cmd,args)=>require('child_process').execFileSync(cmd,args,{encoding:'utf8'})
 const expected=JSON.parse(run('python',['-X','utf8','-c',`import sqlite3,json;print(json.dumps({a:json.loads(b) for a,b in sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True).execute("select actor,profile from voice_defaults where lang='ta'")}))`]))
 for(const [actor,profile] of Object.entries(expected)){
 await p.selectOption('#va',actor)
 await p.waitForFunction(id=>document.querySelector('#vdefault').textContent.includes(id),profile.id)
 }
 console.log(settings,'Saved profiles and edited episode restored')
})
