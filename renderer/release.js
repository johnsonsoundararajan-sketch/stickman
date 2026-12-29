// Reuse the five permanent head rigs and wardrobe, independently of the interactive viewer.
(()=>{
 const poster=document.getElementById('castArt'),ctx=poster.getContext('2d')
 const snapshot=document.createElement('canvas')
 snapshot.width=art.width;snapshot.height=art.height
 snapshot.getContext('2d').drawImage(art,0,0)
 art.width=1080;art.height=375
 c.lineCap=c.lineJoin='round'
 for(const [j,i] of [2,1,0,3,4].entries()){
 at(118+j*211,j%2?602:570,()=>actor(i,{face:expressions[['smirk','smile','grin','smile','smirk'][j]],turn:(2-j)*.21,gaze:(2-j)*.38,tilt:(j-2)*.035,hands:[[-80,-168],[83,-168]]}),0,1.04)
 }
 ctx.drawImage(art,0,0)
 art.width=snapshot.width;art.height=snapshot.height;c.drawImage(snapshot,0,0)
 document.querySelector('#voices fieldset').addEventListener('change',e=>{
 if(e.target.id==='vl')document.getElementById('castPanel').open=true
 })
})()
;(()=>{
 const check=document.getElementById('checkAgain'),summary=document.getElementById('healthText'),info=document.getElementById('healthInfo')
 async function refresh(){
 check.disabled=true
 try{
 const build=await fetch('/index.html',{method:'HEAD',cache:'no-store'})
 if(!build.headers.has('X-Triple-Circuit'))throw Error('Restart the local server to enable diagnostics.')
 const response=await fetch('/api/ready',{cache:'no-store'})
 if(!response.ok)throw Error('Restart the local server to enable diagnostics.')
 const {free,missing}=await response.json()
 const enough=free>150000000+Number(document.getElementById('seconds').value)*(document.getElementById('resolution').value==='720'?2800000:5000000)
 window.rendererReady=!missing.length&&enough
 summary.textContent=window.rendererReady?'Renderer ready · 30 fps':'Renderer needs attention'
 info.textContent=(missing.length?'Missing '+missing.join(', ')+'. Restore the project files or run setup.ps1. ':'Local Chrome, FFmpeg and animation assets available. ')+(free/1e9).toFixed(1)+' GB free.'+(enough?'':' Free more space and retry.')
 }catch(e){summary.textContent='Diagnostics unavailable';info.textContent=e.message}
 finally{check.disabled=false;window.dispatchEvent(new Event('tc-voices-ready'))}
 }
 check.onclick=refresh
 for(const k of ['seconds','resolution'])document.getElementById(k).addEventListener('change',refresh)
 refresh()
})()

