const fs=require('fs'),cp=require('child_process'),hash=require('crypto'),{once}=require('events'),assert=require('assert')
const run=(bin,args)=>cp.execFileSync(bin,args,{encoding:'utf8'})
const digest=b=>hash.createHash('sha256').update(b).digest('hex')
const timing=JSON.parse(fs.readFileSync('data/timing.json'))
const hd=process.argv.includes('--hd'),w=hd?1080:720,h=hd?1920:1280
const signature=['renderer/actions.js','renderer/camera.js','renderer/designs.js','assets/cast.json','renderer/rig.js','renderer/lab.js','renderer/director.js','data/mix.wav','data/timing.json','render.cjs'].map(p=>digest(fs.readFileSync(p)))
for(let [name,m] of Object.entries(require('./assets/manifest.json')))assert.equal(digest(fs.readFileSync('assets/'+name+'.png')),m.sha256)
assert(fs.statfsSync('.').bavail*fs.statfsSync('.').bsize>100e6)
require('./tests/browser.cjs')(async page=>{
 await page.evaluate(t=>{window.track=t.cue;window.jaws=t.jaw;window.beats=t.beats},timing)
 for(let depth of [false,true]){
 const id=digest(JSON.stringify({signature,w,depth})),name=[depth?'2.5D':'2D',w,timing.mode,id.slice(0,8)].join('-')
 const file='outputs/'+name+'.part.mp4',dest='outputs/'+name+'.mp4'
 if(fs.existsSync(dest))throw Error('Already exported '+dest)
 const start=performance.now()
 const enc=cp.spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-i','data/mix.wav','-c:v','libx264','-crf','18','-preset','veryfast','-threads','2','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-color_range','tv','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.5:LRA=7','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
 for(let f=0;f<300;f++){
 const jpeg=await page.evaluate(([f,d,hd])=>{
 let s=draw(f,d,false,hd)
 if((s.speaker!==1&&s.siva.m)||(s.speaker!==0&&s.speaker!==2&&s.john.m))throw Error('listener')
 return art.toDataURL('image/jpeg',.975).split(',')[1]
 },[f,depth,hd])
 if(!enc.stdin.write(Buffer.from(jpeg,'base64')))await once(enc.stdin,'drain')
 if(f%60===59)console.log(name,f+1)
 }
 }finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
 const seconds=(performance.now()-start)/1000
 const probe=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file]))
 const [v,a]=probe.streams
 assert(v.width===w&&v.height===h&&v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&v.nb_read_frames==='300'&&v.avg_frame_rate==='30/1'&&a.codec_name==='aac'&&[probe.format,v,a].every(s=>Math.abs(s.duration-10)<1/30))
 run('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'])
 const measure=cp.spawnSync('ffmpeg',['-i',file,'-af','ebur128=peak=true','-vn','-f','null','-'],{encoding:'utf8'}).stderr.split('Summary:').pop()
 assert(measure.includes('LUFS')&&!measure.includes('-inf'))
 run('ffmpeg',['-v','error','-y','-i',file,'-vf','select='+[0,13,29,56,76,100,137,150,175,203,214,221,244,270,299].map(f=>'eq(n\\,'+f+')').join('+')+',scale=192:342,tile=5x3','-frames:v','1','docs/'+name+'.jpg'])
 const report={actingVersion:3,rosterVersion:1,id,seconds,fps:300/seconds,sha256:digest(fs.readFileSync(file)),bytes:fs.statSync(file).size,timing,measure,probe}
 fs.writeFileSync('docs/'+name+'.json',JSON.stringify(report,null,2))
 fs.renameSync(file,dest);console.log(dest,seconds)
 }
})

