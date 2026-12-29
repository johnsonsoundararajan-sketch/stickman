// One CPU worker. JPEG blobs travel only to an ephemeral loopback server with backpressure.
const fs=require('fs'),cp=require('child_process'),http=require('http'),crypto=require('crypto'),assert=require('assert')
const {once}=require('events'),{chromium}=require('playwright-core')
const id=process.argv[2]
assert(/^[a-f0-9]{32}$/.test(id))
const dir='data/episodes/'+id+'/',q=JSON.parse(fs.readFileSync(dir+'request.json'))
const started=Date.now(),temp=dir+'partial.mp4',out='outputs/Episode-'+id+'.mp4'
const sha=v=>crypto.createHash('sha256').update(v).digest('hex')
const fileHash=p=>{const h=crypto.createHash('sha256'),fd=fs.openSync(p,'r'),b=Buffer.alloc(1048576);try{let n;while(n=fs.readSync(fd,b,0,b.length,null))h.update(b.subarray(0,n));return h.digest('hex')}finally{fs.closeSync(fd)}}
// Windows may deny a replace while the UI, sync client or scanner holds the old file.
const sleeper=new Int32Array(new SharedArrayBuffer(4))
function save(key,obj){
 for(let retry=0;;retry++){
 try{
 fs.writeFileSync(dir+key+'.tmp',JSON.stringify(obj))
 fs.renameSync(dir+key+'.tmp',dir+key+'.json')
 return
 }catch(e){
 if(!['EPERM','EBUSY','EACCES'].includes(e.code)||retry>=18)throw e
 Atomics.wait(sleeper,0,0,Math.min(200,12*(retry+1)))
 }
 }
}
let status={id,started,frames:0,completed:0,scene:0,scenes:6},active
function progress(stage,done,total,fields={}){Object.assign(status,{stage,done,total,elapsed:Date.now()-started},fields);save('status',status)}
const cancelled=()=>fs.existsSync(dir+'cancel')
function guard(){if(cancelled())throw Error('Cancelled')}
const watch=setInterval(()=>{if(cancelled()&&active&&active.spawnfile!=='python')active.kill()},400)
async function exec(bin,args,report=false){
 guard()
 const child=active=cp.spawn(bin,args,{windowsHide:true,stdio:['ignore','pipe','pipe']})
 let result='',err='',failure
 child.stderr.on('data',d=>err=(err+d).slice(-600))
 child.stdout.setEncoding('utf8')
 child.stdout.on('data',d=>{
 result+=d
 if(report)while(result.includes('\n')){
 const line=result.slice(0,result.indexOf('\n'));result=result.slice(line.length+1)
 const v=JSON.parse(line)
 if(v.error)failure=v.error
 else progress(v.stage,v.done,v.total)
 }
 })
 const [code]=await once(child,'close');active=null;guard()
 if(code!==0)throw Error(failure||status.stage+' failed. Check storage, FFmpeg and file access. Retry to reuse verified scenes. '+err.slice(-160))
 return result
}
async function run(){
 progress('Story validation',0,1)
 for(const asset of ['rig','designs','actions','sets','cinema']){
 if(!fs.existsSync('renderer/'+asset+'.js'))throw Error('Missing animation asset '+asset+'.js. Restore the renderer folder and retry.')
 }
 fs.mkdirSync('outputs',{recursive:true})
 await exec('python',['-X','utf8','voice/episode.py',dir],true)
 const vm=JSON.parse(fs.readFileSync(dir+'timeline.json')),o=vm.settings,N=vm.totalFrames
 vm.draft=!!q.draft
 const wide=o.ratio==='16:9',w=(wide?16:9)*(q.draft?80:120),h=(wide?9:16)*(q.draft?80:120)
 const signature=sha(JSON.stringify([vm,...['rig','designs','actions','sets','cinema'].map(x=>fileHash('renderer/'+x+'.js')),fileHash(__filename),fileHash('voice/effects.py')]))
 const server=require('../server.cjs')(0)
 let browser,encoder,served=0,base=0,limit=0,token=crypto.randomUUID()
 // Only serve a single sequential frame, on the renderer's origin.
 const pageHTML='<meta charset="utf-8"><link rel="icon" href="data:,"><canvas hidden id="art"></canvas>'+['designs','actions','rig','sets','cinema'].map(k=>'<script src="/renderer/'+k+'.js"></script>').join('')
 const handler=server.listeners('request')[0]
 server.removeListener('request',handler)
 server.on('request',(req,res)=>{
 if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});return res.end(pageHTML)}
 if(req.url!=='/'+token)return handler(req,res)
 if(req.method!=='POST'||!encoder||served>=limit||req.headers.origin!=='http://127.0.0.1:'+server.address().port||+req.headers['content-length']>6000000)return res.writeHead(403).end()
 const parts=[]
 req.on('data',d=>parts.push(d))
 req.on('end',()=>{
 if(!encoder||cancelled())return res.writeHead(409).end()
 encoder.stdin.write(Buffer.concat(parts),err=>{
 if(err)return res.writeHead(500).end()
 served++
 if(served%15===0){
 try{progress('Scene rendering',served,N,{frames:served})}catch(e){res.writeHead(507).end();return}
 }
 res.writeHead(204).end()
 })
 })
 })
 try{
 browser=await chromium.launch({channel:'chrome',args:['--disable-gpu','--disable-background-networking']})
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'})
 const board=await page.evaluate(v=>{
 window.clipVM=v;window.shots=Cinema.plan(v)
 window.drawFrame=f=>Cinema.draw(clipVM,shots,f,clipVM.settings.style)
 for(let i=0;i<shots.rows.length;i++){
 const s=shots.rows[i],r=v.entries[i]
 if(s.id!==r.actor||s.id===s.other||s.end<=s.start||s.end<r.startFrame+r.last)throw Error('Invalid shot or dialogue boundary')
 for(let f=s.start;f<s.end;f++){
 const p=Cinema.pose(s,r,f,true),q=Cinema.pose(s,r,f,false)
 if(q.m||p.m!==(r.frames[f-r.startFrame]?.[0]||0))throw Error('Mouth mismatch')
 }
 drawFrame(s.start)
 }
 return shots
 },vm)
 save('plan',board)
 progress('Animation planning',board.rows.length,board.rows.length)
 await exec('python',['voice/effects.py',dir,dir])
 const ends=board.rows.filter((s,i)=>vm.entries[i].lastInScene).map(s=>s.end)
 assert(ends.length===6&&ends.at(-1)===N)
 const files=[]
 for(let i=0;i<ends.length;i++){
 guard()
 base=served=i?ends[i-1]:0;limit=ends[i]
 progress('Scene rendering',base,N,{scene:i+1,completed:i,frames:base})
 const key='scene'+i,part=dir+key+'.mp4',meta=dir+key+'.json'
 // Avoid accumulating MP4 container millisecond rounding across cuts.
 const spanUs=Math.round(limit*1e6/30)-Math.round(base*1e6/30)
 files.push("file '"+key+".mp4'\nduration "+(spanUs/1e6).toFixed(6))
 const cache=fs.existsSync(meta)&&JSON.parse(fs.readFileSync(meta))
 if(!(cache&&cache.signature===signature&&fs.existsSync(part)&&cache.sha===fileHash(part))){
 // Detach invalid checkpoints before encoding so an earlier hard link can never be truncated.
 if(fs.existsSync(part))fs.unlinkSync(part)
 const enc=encoder=active=cp.spawn('ffmpeg',['-loglevel','error','-y','-threads','1','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-filter_threads','1','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-threads','2','-c:v','libx264','-preset','superfast','-crf','18','-video_track_timescale','90000',part],{windowsHide:true,stdio:['pipe','ignore','pipe']})
 const done=once(enc,'close')
 let err=''
 enc.stderr.on('data',d=>err=(err+d).slice(-500))
 enc.stdin.on('error',()=>{})
 try{
 await page.evaluate(async({base,limit,token})=>{
 // Keep at most the current JPEG and the previous in-flight request.
 let sent=Promise.resolve(true)
 for(let f=base;f<limit;f++){
 drawFrame(f)
 const blob=await new Promise(resolve=>art.toBlob(resolve,'image/jpeg',.94))
 if(!blob||!(await sent))throw Error('Encoder interrupted')
 sent=fetch('/'+token,{method:'POST',body:blob}).then(r=>r.ok,()=>false)
 }
 if(!(await sent))throw Error('Encoder interrupted')
 },{base,limit,token})
 }finally{enc.stdin.end();encoder=null}
 const [code]=await done;active=null
 if(code||served!==limit)throw Error('Scene encoding failed. Check free space and retry. '+err.slice(-180))
 if(errors.length)throw Error(errors.join())
 save(key,{signature,sha:fileHash(part)})
 }
 progress('Scene rendering',limit,N,{completed:i+1,frames:limit})
 }
 fs.writeFileSync(dir+'parts.txt',files.join('\n'))
 progress('Video merging',0,1)
 await exec('ffmpeg',['-v','error','-y','-f','concat','-safe','1','-i',dir+'parts.txt','-i',dir+'mix.wav','-c:v','copy','-c:a','aac','-aac_coder','fast','-b:a','160k','-movflags','+faststart',temp])
 progress('Final video verification',0,4)
 const probe=JSON.parse(await exec('ffprobe',['-v','error','-show_streams','-of','json',temp]))
 const [v,a]=probe.streams
 assert(+v.nb_frames===N&&v.width===w&&v.height===h&&v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&v.avg_frame_rate==='30/1'&&a.codec_name==='aac'&&[v,a].every(x=>Math.abs(x.duration-o.seconds)<1/30), "Unexpected stream format or timing. Retry after checking FFmpeg. "+JSON.stringify([v.width,v.height,v.nb_frames,v.avg_frame_rate,v.duration,a.duration]))
 progress('Final video verification',1,4)
 await exec('ffmpeg',['-v','error','-xerror','-threads','2','-i',temp,'-filter_threads','1','-vf','scale=96:96,signalstats,metadata=print:file='+dir+'stats.txt','-f','null','-'])
 const stats=fs.readFileSync(dir+'stats.txt','utf8')
 const values=k=>[...stats.matchAll(new RegExp('signalstats.'+k+'=([0-9.]+)','g'))].map(r=>+r[1])
 const lo=values('YLOW'),hi=values('YHIGH')
 assert(lo.length===N&&hi.length===N&&hi.every((x,i)=>x-lo[i]>14),'Blank or missing frame')
 progress('Final video verification',2,4)
 await exec('python',['-X','utf8','voice/episode.py',dir,'--verify'])
 guard()
 fs.renameSync(temp,out)
 await page.evaluate(async path=>{
 const v=document.createElement('video');v.src='/'+path;v.muted=true
 await v.play()
 for(const k of [.93,.26,.61])await new Promise((ok,bad)=>{
 const timeout=setTimeout(()=>bad(Error('Seek timeout')),12000)
 v.onseeked=()=>{clearTimeout(timeout);ok()};v.onerror=bad;v.currentTime=k*v.duration
 })
 v.pause();v.removeAttribute('src');v.load()
 },out)
 progress('Final video verification',3,4)
 guard()
 const report={id,out,sha:fileHash(out),revision:q.revision,hash:q.hash,draft:vm.draft,locations:[...new Set(board.rows.map(s=>s.place))],profiles:vm.profiles,settings:o,signature,frames:N,tempo:vm.tempo,bytes:fs.statSync(out).size,elapsed:Date.now()-started,probe}
 save('verified',report)
 for(const file of ['stats.txt','speech.wav','foley.wav','mix.wav',...ends.map((_,i)=>'scene'+i+'.mp4')])fs.rmSync(dir+file,{force:true})
 progress('Complete',4,4,{video:out,draft:vm.draft})
 }finally{if(active)active.kill();await browser?.close();server.close()}
}
run().catch(e=>{
 for(const f of ['partial.mp4','stats.txt','mix.wav','foley.wav','speech.wav',...Array.from({length:6},(_,i)=>'scene'+i+'.mp4').filter(f=>!fs.existsSync(dir+f.replace('.mp4','.json')))]){
 try{fs.rmSync(dir+f,{force:true})}catch{}
 }
 progress(cancelled()?'Cancelled':'Failed',0,1,{error:cancelled()?'Cancelled. Completed scenes retained.':(e.code==='ENOSPC'?'Insufficient disk space. Free space and retry.':status.stage+' — '+e.message.slice(0,340))});console.error(e.message);process.exitCode=1}).finally(()=>clearInterval(watch))


