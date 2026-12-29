const fs=require('fs'),cp=require('child_process'),hash=require('crypto'),{once}=require('events'),assert=require('assert')
const run=(bin,args)=>cp.execFileSync(bin,args,{encoding:'utf8'})
const digest=b=>hash.createHash('sha256').update(b).digest('hex')
const book=process.argv[2]==='--book', style=process.argv[3]||'2.5D'
if(book)run('ffmpeg',['-v','error','-y','-i','data/book/story.wav','-af','loudnorm=I=-16:TP=-2:LRA=9','-ar','48000','data/book/clean.wav'])
const job=book?digest(Buffer.concat([fs.readFileSync('data/book/story.wav'),fs.readFileSync('data/book/beats.json'),Buffer.from(style)])):process.argv[2]||JSON.parse(fs.readFileSync('data/voices/proof.json')).job
assert(/^[a-f0-9]{64}$/.test(job))
const path=book?'data/book/':'data/voices/'+job+'/', timing=book?{entries:JSON.parse(fs.readFileSync(path+'beats.json')),style}:JSON.parse(fs.readFileSync(path+'timeline.json'))
if(!book)assert(timing.totalFrames===900&&timing.source==='lab-detector'&&digest(fs.readFileSync(path+'master.wav'))===timing.masterSHA)
const name=(book?'StoryCanvas-':'Phase4-')+digest([job,...['actions','designs','rig','lab','director','studio','voicefilm',...(book?['garden','children','blocking','storybook']:[])].map(s=>digest(fs.readFileSync('renderer/'+s+'.js'))),digest(fs.readFileSync(__filename))].join()).slice(0,14)
const file='outputs/'+name+'.part.mp4',dest='outputs/'+name+'.mp4',reportFile='docs/'+name+'.json'
if(fs.existsSync(dest)&&fs.existsSync(reportFile)&&digest(fs.readFileSync(dest))===JSON.parse(fs.readFileSync(reportFile)).sha256){console.log(dest);process.exit(0)}
require('../tests/browser.cjs')(async page=>{
 await page.evaluate(v=>window.vm=v,timing)
 const frame=f=>page.evaluate(n=>{if(vm.style)Book.draw(vm.entries,n,vm.style);else voiceFrame(vm,n);return art.toDataURL('image/jpeg',.968).split(',')[1]},f)
 const first=await frame(213)
 for(let f of [40,131,235,290,412,464,560,713,842])fs.writeFileSync('data/v'+f+'.jpg',Buffer.from(await frame(f),'base64'))
 assert(first===await frame(213))
 if(process.argv.includes('--check'))return
 const start=performance.now()
 if(book){
 const folder='data/book/'+name
 fs.mkdirSync(folder,{recursive:true})
 for(let f=0;f<900;f++){
 const out=folder+'/'+f+'.jpg'
 if(!fs.existsSync(out))fs.writeFileSync(out,Buffer.from(await frame(f),'base64'))
 if(f%100===0)console.error(f)
 }
 run('ffmpeg',['-y','-v','error','-threads','1','-framerate','30','-i',folder+'/%d.jpg','-i',path+'clean.wav','-c:v','libx264','-crf','18','-preset','veryfast','-threads','2','-filter_threads','1','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:a','aac','-aac_coder','fast','-b:a','160k','-movflags','+faststart',file])
 }else{
 const enc=cp.spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-i',path+(book?'clean.wav':'master.wav'),'-c:v','libx264','-crf','18','-preset','veryfast','-threads','2','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-color_range','tv','-c:a','aac','-b:a','192k','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{for(let f=0;f<900;f++){
 if(f%100===0)console.error(f)
 if(!enc.stdin.write(Buffer.from(await frame(f),'base64')))await once(enc.stdin,'drain')
 }}finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 }
 const probe=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file]))
 const [v,a]=probe.streams
 assert(v.width===1920&&v.height===1080&&v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&v.nb_read_frames==='900'&&v.avg_frame_rate==='30/1'&&a.codec_name==='aac'&&[probe.format,v,a].every(s=>Math.abs(s.duration-30)<1/30))
 run('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'])
 const measure=cp.spawnSync('ffmpeg',['-i',file,'-af','ebur128=peak=true','-vn','-f','null','-'],{encoding:'utf8'}).stderr.split('Summary:').pop()
 run('ffmpeg',['-v','error','-y','-i',file,'-vf','fps=1,scale=320:180,tile=5x6','-frames:v','1','docs/'+name+'.jpg'])
 fs.writeFileSync(reportFile,JSON.stringify({job,sha256:digest(fs.readFileSync(file)),seconds:(performance.now()-start)/1000,measure,probe,profiles:timing.profiles,lines:book?timing.entries.map(({actor,start,line})=>({actor,start,line})):timing.entries.map(({actor,text,startFrame,endSample,first,last,method,buzzFrame})=>({actor,text,startFrame,endSample,first,last,method,buzzFrame}))},null,2))
 fs.renameSync(file,dest);console.log(dest)
})





