// Destructive workflow tests must only target the unique, isolated QA database.
const cp=require('child_process'),fs=require('fs'),assert=require('assert'),crypto=require('crypto')
const run=(cmd,args)=>cp.execFileSync(cmd,args,{encoding:'utf8'})
const name=process.argv[2]||crypto.randomUUID()
assert(/^[a-f0-9-]{36}$/.test(name))
const root='data/release-'+name+'/'
fs.mkdirSync(root,{recursive:true})
process.env.TC_STORY_DB=root+'episodes.sqlite3'
process.env.TC_CACHE_ONLY='1'
fs.writeFileSync('data/current7',name)
const record=(...data)=>{console.log(...data);fs.appendFileSync(root+'test.log',data.join(' ')+'\n')}
if(!fs.existsSync(process.env.TC_STORY_DB))run('python',['-X','utf8','-c',`import os,sqlite3,sys
sys.path.insert(0,'story')
from store import Store
db=Store(os.environ['TC_STORY_DB']).db
with db:
 db.execute('create table voice_defaults(lang text,actor text,profile text,sample text,primary key(lang,actor))')
 db.executemany('insert into voice_defaults values(?,?,?,?)',sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True).execute("select lang,actor,profile,sample from voice_defaults where lang='ta'"))`])
const query=sql=>run('python',['-c',"import os,sqlite3,sys;print(sqlite3.connect(os.environ['TC_STORY_DB']).execute(sys.argv[1]).fetchone()[0])",sql]).trim()
;(async()=>{
 for(let n=1;n<=3;n++){
 if(+query('select count(*) from canon')>=n)continue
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
 await p.selectOption('#seconds',String(60*n));await p.selectOption('#ratio',n===2?'16:9':'9:16')
 await p.selectOption('#style',n===2?'2.5D':'2D')
 await p.selectOption('#resolution','1080')
 await p.fill('#idea',['புராஜெக்ட் டெமோ','அசைன்மென்ட்','இன்டர்வியூ'][n-1])
 await click('generate')
 await wait(()=>!document.getElementById('generate').disabled&&document.getElementById('script').value)
 const generated=await p.inputValue('#script')
 fs.writeFileSync(root+'generated'+n+'.txt',generated)
 if(n>1)assert(generated.includes(['கை தட்டாதீங்க!','கடைசி ஃபைல் எது?'][n-2]))
 // Exercise the real editor with the reviewed original scripts to reuse only authorized clips.
 await p.fill('#episodeTitle',['கை தட்டாதீங்க!','கடைசி ஃபைல் எது?','ஒரு பலவீனம்'][n-1])
 await p.fill('#script',fs.readFileSync('docs/episode'+n+'.txt','utf8'))
 await click('confirmStory')
 await wait(()=>!document.getElementById('confirmStory').disabled)
 if(await p.isHidden('#makeEpisode'))throw Error(await p.textContent('#feedback'))
 }
 await p.waitForSelector('#makeEpisode:enabled')
 await p.locator('#castPanel > summary').click()
 await p.selectOption('#va','john')
 assert((await p.textContent('#vdefault')).includes('Valluvar'))
 await p.locator('#castPanel > summary').click()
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
 assert(Math.abs(info[0]-60*n)<.034&&info[1]===(n===2?1920:1080)&&info[3]===.4&&info[4]&&info[5]&&info[6]==='function')
 const [dl]=await Promise.all([p.waitForEvent('download'),click('episodeFile')])
 const path=await dl.path()
 const sha=f=>run('python',['-c',"import hashlib,sys;h=hashlib.sha256();f=open(sys.argv[1],'rb');[h.update(chunk) for chunk in iter(lambda:f.read(1048576),b'')];print(h.hexdigest())",f])
 assert.equal(sha(src),sha(path))
 const count=+run('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',path])
 assert.equal(count,n*1800)
 await dl.delete()
 record('Download verified',src,info)
 fs.writeFileSync(root+'movie'+n,src)
 await click('accept')
 await p.waitForSelector('#nextEpisode')
 assert.equal(+query('select count(*) from canon'),n)
 record('Locked in sandbox',n)
 })
 }
 await require('./browser.cjs')(async p=>{
 await p.waitForFunction(()=>document.querySelector('#episode').value==='4')
 await p.selectOption('#episode','1');await p.waitForSelector('#episodeMovie')
 assert.equal(await p.getAttribute('#episodeMovie','src'),fs.readFileSync(root+'movie1','utf8'))
 assert(await p.isDisabled('#script'))
 record('Restart verified',name)
 })
})().catch(e=>{record(e.stack);process.exitCode=1})
