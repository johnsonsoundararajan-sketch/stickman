const fs=require('fs'),cp=require('child_process'),assert=require('assert')
const run=(bin,args)=>cp.execFileSync(bin,args,{encoding:'utf8'})
const digest=b=>require('crypto').createHash('sha256').update(b).digest('hex')
const [arg,style='2D',check]=process.argv.slice(2)
const job=arg==='tea'?JSON.parse(fs.readFileSync('data/voices/tea.json')).job:arg
assert(/^[a-f0-9]{64}$/.test(job)&&['2D','2.5D'].includes(style))
const base='data/voices/'+job+'/',vm=JSON.parse(fs.readFileSync(base+'timeline.json'))
assert(vm.job===job&&vm.masterSHA===digest(fs.readFileSync(base+'master.wav')))
const name='Cinema-'+style+'-'+digest([job,digest(JSON.stringify(vm)),...['sets','cinema','designs','actions','rig'].map(k=>digest(fs.readFileSync('renderer/'+k+'.js'))),digest(fs.readFileSync('voice/effects.py')),digest(fs.readFileSync(__filename))].join()).slice(0,12)
const dir='data/cinema/'+name+'/',file='outputs/'+name+'.part.mp4',dest=file.replace('.part.','.'),N=vm.totalFrames
fs.mkdirSync(dir,{recursive:true})
require('../tests/browser.cjs')(async page=>{
 const board=await page.evaluate(([v,sty])=>{window.movie=v;window.sty=sty;window.board=Cinema.plan(v);return board},[vm,style])
 fs.writeFileSync(dir+'plan.json',JSON.stringify(board,null,2))
 const frame=f=>page.evaluate(n=>{Cinema.draw(movie,board,n,sty);return art.toDataURL('image/jpeg',.955).split(',')[1]},f)
 const key=await frame(3)
 for(let [i,s] of board.rows.entries()){
 const n=Math.round(vm.entries[i].startFrame+s.beat+3)
 if(check)fs.writeFileSync('data/test'+i+'.jpg',Buffer.from(await frame(n),'base64'))
 }
 assert(key===await frame(3))
 if(check){run('ffmpeg',['-v','error','-y','-i','data/test%d.jpg','-vf','scale=216:384,tile=5x3','-frames:v','1','data/check.jpg']);return}
 run('python',['voice/effects.py',base,dir])
 for(let f=0;f<N;f++){
 const path=dir+f+'.jpg'
 if(!fs.existsSync(path)){fs.writeFileSync(path+'.tmp',Buffer.from(await frame(f),'base64'));fs.renameSync(path+'.tmp',path)}
 if(f%200===0)console.error(f)
 }
 run('ffmpeg',['-y','-v','error','-threads','1','-framerate','30','-i',dir+'%d.jpg','-i',dir+'mix.wav','-c:v','libx264','-crf','18','-preset','veryfast','-threads','2','-filter_threads','1','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:a','aac','-aac_coder','fast','-b:a','160k','-movflags','+faststart',file])
 const probe=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',file]))
 const [v,a]=probe.streams
 assert(v.width===1080&&v.height===1920&&v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&+v.nb_read_frames===N&&v.avg_frame_rate==='30/1'&&a.codec_name==='aac'&&Math.abs(a.duration-N/30)<1/30)
 run('ffmpeg',['-v','error','-xerror','-threads','2','-i',file,'-f','null','-'])
 run('ffmpeg',['-v','error','-y','-i',file,'-vf','fps=1,scale=144:256,tile=8x6','-frames:v','1','docs/'+name+'.jpg'])
 fs.writeFileSync('docs/'+name+'.json',JSON.stringify({job,sha256:digest(fs.readFileSync(file)),probe,board},null,2))
 fs.renameSync(file,dest);console.log(dest)
})
