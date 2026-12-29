process.env.TC_CACHE_ONLY='1'
// Destructive workflow tests must only target the unique, isolated QA database.
const cp=require('child_process'),fs=require('fs'),assert=require('assert'),crypto=require('crypto')
const run=(cmd,args)=>cp.execFileSync(cmd,args,{encoding:'utf8'})
const root='data/auditV11/',n=4
process.env.TC_STORY_DB=root+'episodes.sqlite3'
const record=(...x)=>{console.log(...x);fs.appendFileSync(root+'test.log',x.join(' ')+'\n')}
;(async()=>{
 await require('./browser.cjs')(async p=>{
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>record('page error',e.message))
 p.on('dialog',d=>d.type()==='confirm'?d.accept():d.dismiss())
 const click=id=>p.locator('#'+id).click()
 const wait=async expr=>p.waitForFunction(expr)
 await wait(()=>!document.querySelector('#episode').disabled)
 assert.equal(+await p.inputValue('#episode'),n)
 record('Restart',n)
 await p.setViewportSize({width:1260,height:900})
 if(n===1)await p.screenshot({path:'docs/release-home.png'})
 for(const width of [375,768,1260]){
 await p.setViewportSize({width,height:870})
 if(n===1&&width===375)await p.screenshot({path:'docs/release-mobile.png'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow')
 }
 if(await p.isHidden('#makeEpisode')){
 await p.selectOption('#language','ta')
 await p.selectOption('#seconds',String(180));await p.selectOption('#ratio',n===2?'16:9':'9:16')
 await p.selectOption('#style','2.5D')
 await p.selectOption('#resolution','1080')
 await p.fill('#idea','முதல் சம்பளம் வந்ததாக நினைத்து நண்பர்களுக்கு விருந்து வைக்கும் ஜான்')
 await click('generate')
 await wait(()=>!document.getElementById('generate').disabled&&document.getElementById('script').value)
 const generated=await p.inputValue('#script')
 fs.writeFileSync(root+'generated'+n+'.txt',generated)
 record(await p.inputValue('#episodeTitle'))
 }
 if(!process.argv.includes('--render')&&!process.argv.includes('--confirm'))return
 if(await p.isHidden('#makeEpisode')||process.argv.includes('--revise')){
 const script=fs.readFileSync(root+'review.txt','utf8').trim()
 await p.fill('#script',script)
 await p.fill('#episodeTitle','சம்பளம் வந்தாச்சா?')
 await click('confirmStory')
 await wait(()=>!document.getElementById('confirmStory').disabled)
 if(await p.isHidden('#makeEpisode'))throw Error(await p.textContent('#feedback'))
 }
 await p.waitForSelector('#makeEpisode:enabled')
 await p.locator('#castPanel > summary').click()
 await p.selectOption('#va','john')
 const expected=JSON.parse(run('python',['-X','utf8','-c',`import sqlite3,json;print(json.dumps({a:json.loads(b) for a,b in sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True).execute("select actor,profile from voice_defaults where lang='ta'")}))`]))
 for(const [actor,profile] of Object.entries(expected)){
 await p.selectOption('#va',actor)
 await p.waitForFunction(id=>document.querySelector('#vdefault').textContent.includes(id),profile.id)
 }
 assert.equal((await p.inputValue('#script')).trim(),fs.readFileSync(root+'review.txt','utf8').trim())
 await p.locator('#castPanel > summary').click()
 if(!process.argv.includes('--render'))return
 await p.check('#allowEdge')
 await click('makeEpisode')
 record('Starting render',n)
 await p.waitForFunction(()=>/Complete|Failed|Cancelled|Interrupted|retry/i.test(document.getElementById('episodeProgress').textContent.replaceAll('scenes complete','')),null,{timeout:2400000})
 const message=await p.textContent('#episodeProgress')
 record('Result',message)
 assert(message.startsWith('Complete'),message)
 const video=p.locator('#episodeMovie'),src=await video.getAttribute('src')
 assert(src===await p.getAttribute('#episodeFile','href'))
 const info=await video.evaluate(async v=>{
 v.muted=true;v.volume=.4;await v.play()
 for(const k of [.12,.9,.54])await new Promise((ok,no)=>{v.onseeked=ok;v.onerror=no;v.currentTime=v.duration*k})
 v.pause()
 return [v.duration,v.videoWidth,v.videoHeight,v.volume,v.paused,v.controls,typeof v.requestFullscreen]
 })
 assert(Math.abs(info[0]-180)<.034&&info[1]===(n===2?1920:1080)&&info[3]===.4&&info[4]&&info[5]&&info[6]==='function')
 const [dl]=await Promise.all([p.waitForEvent('download'),click('episodeFile')])
 const path=await dl.path()
 const sha=f=>run('python',['-c',"import hashlib,sys;h=hashlib.sha256();f=open(sys.argv[1],'rb');[h.update(chunk) for chunk in iter(lambda:f.read(1048576),b'')];print(h.hexdigest())",f])
 assert.equal(sha(src),sha(path))
 const count=+run('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',path])
 assert.equal(count,5400)
 await dl.delete()
 record('Download verified',src,info)
 fs.writeFileSync(root+'movie'+n,src)
 })
})().catch(e=>{record(e.stack);process.exitCode=1})
