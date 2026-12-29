const assert=require('node:assert/strict'),cp=require('node:child_process'),fs=require('node:fs')
const run=(bin,args)=>cp.execFileSync(bin,args,{encoding:'utf8'})
require('./browser.cjs')(async page=>{
 let digest
 for(const name of ['Original30','Upgrade30']){
 const src='outputs/'+name+'.mp4'
 const [v,a]=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',src])).streams
 assert(v.width===1080&&v.height===1920&&v.avg_frame_rate==='30/1'&&v.codec_name==='h264'&&+v.nb_frames===900&&+v.duration===30&&a.codec_name==='aac'&&+a.duration===30)
 const hash=run('ffmpeg',['-v','error','-i',src,'-map','0:a','-f','hash','-hash','sha256','-']).trim()
 if(digest)assert.equal(hash,digest)
 digest=hash
 run('ffmpeg',['-v','error','-xerror','-threads','2','-i',src,'-f','null','-'])
 const times=await page.evaluate(async src=>{
 const video=document.createElement('video');video.muted=true;video.src=src;document.body.appendChild(video)
 await video.play()
 const seeked=[]
 for(const time of [1,27,12,22.5]){
 await new Promise((resolve,reject)=>{video.onseeked=resolve;video.onerror=reject;video.currentTime=time})
 seeked.push(video.currentTime)}
 video.pause();video.remove();return seeked
 },src)
 console.log(src,times,hash)
 }
 assert.equal(JSON.parse(fs.readFileSync('docs/v11-review.json')).flags.length,0)
})
