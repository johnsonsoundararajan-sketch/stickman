const fs=require('fs'),cp=require('child_process'),assert=require('assert'),{once}=require('events')
const id='4748742187764ecab3dd24fcd8522b50'
const vm=JSON.parse(fs.readFileSync('data/episodes/'+id+'/timeline.json'))
const src='outputs/Episode-'+id+'.mp4'
const start=1320,end=2220
const render=process.argv.includes('--render')
require('./browser.cjs')(async p=>{
 const plan=await p.evaluate(({vm,start,end})=>{
 const board=Cinema.plan(vm)
 window.paint11=f=>{Cinema.draw(vm,board,f,vm.settings.style);return document.getElementById('art').toDataURL('image/jpeg',.95).split(',')[1]}
 const selected=board.rows.filter(s=>s.end>start&&s.start<end)
 return {selected,flags:board.quality.filter(x=>selected.includes(board.rows[x.shot-1]))}
 },{vm,start,end})
 fs.writeFileSync('docs/v11-review.json',JSON.stringify(plan,null,2))
 console.log(plan.selected.map(s=>s.intent),plan.flags)
 if(!render){
 for(const f of [1405,1575,1660,1840,2035,2130]){
 const b=await p.evaluate(f=>paint11(f),f)
 fs.writeFileSync('data/frame'+f+'.jpg',Buffer.from(b,'base64'))
 }
 return
 }
 const enc=cp.spawn('ffmpeg',['-loglevel','error','-y','-threads','1','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-ss','44','-t','30','-i',src,'-map','0:v','-map','1:a','-filter_threads','1','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-threads','2','-c:v','libx264','-preset','veryfast','-crf','17','-c:a','aac','-b:a','192k','-movflags','+faststart','outputs/Upgrade30.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(enc,'close')
 try{for(let f=start;f<end;f++){
 const frame=await p.evaluate(f=>paint11(f),f)
 if(!enc.stdin.write(Buffer.from(frame,'base64')))await once(enc.stdin,'drain')
 if((f+1-start)%150===0)console.log(f+1-start)
 }}finally{enc.stdin.end()}
 assert.equal((await done)[0],0)
})
