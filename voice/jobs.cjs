const fs=require('fs'),cp=require('child_process'),crypto=require('crypto')
const root='data/episodes/'
let active=null
// A server restart can leave its render worker alive. Consult the per-workspace lease before starting another.
function owner(){
 if(active)return active
 try{
 const lease=load(root+'worker.json')
 if(!valid(lease.id)||!Number.isSafeInteger(lease.pid)||lease.pid<=0)return null
 process.kill(lease.pid,0)
 const file=root+lease.id+'/status.json'
 if(!fs.existsSync(file)||!terminal(load(file)))return lease.id
 }catch{}
 return null
}
const load=f=>JSON.parse(fs.readFileSync(f))
const valid=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)
const terminal=s=>['Failed','Cancelled','Complete','Interrupted'].includes(s.stage)
function start(q){
 if(owner()||require('./http.cjs').rendering)throw Error('A render is already running. Wait or cancel it first.')
 if(!Number.isSafeInteger(q.revision)||!(/^[a-f0-9]{64}$/).test(q.hash))throw Error('Confirm a story first.')
 const id=crypto.randomUUID().replaceAll('-',''),dir=root+id+'/'
 fs.mkdirSync(dir,{recursive:true})
 if(q.mode&&!['audio','phonetic'].includes(q.mode))throw Error('Select a lip-sync method.')
 for(const [k,v] of Object.entries(q.corrections||{}))if(!/^\d+$/.test(k)||typeof v!=='string'||v.length>360)throw Error('Check the pronunciation edit.')
 const request={profiles:q.profiles,mode:q.mode,corrections:q.corrections||{},revision:q.revision,hash:q.hash,edge:q.edge===true,draft:q.draft===true,recordings:q.recordings||{}}
 fs.writeFileSync(dir+'request.json',JSON.stringify(request))
 if(valid(q.previous)){
 const old=root+q.previous+'/'
 if(fs.existsSync(old+'request.json')&&JSON.stringify(request)===JSON.stringify(load(old+'request.json'))){
 for(let i=0;i<6;i++){
 const part='scene'+i
 if(fs.existsSync(old+part+'.json')&&fs.existsSync(old+part+'.mp4')){
 for(const ext of ['.mp4','.json']){
 try{fs.linkSync(old+part+ext,dir+part+ext)}
 catch{fs.copyFileSync(old+part+ext,dir+part+ext)}
 }
 }
 }
 }
 }
 const log=fs.openSync(dir+'worker.log','a')
 const child=cp.spawn(process.execPath,['voice/full.cjs',id],{windowsHide:true,stdio:['ignore','ignore',log]})
 fs.closeSync(log)
 active=id
 fs.writeFileSync(root+'worker.json',JSON.stringify({id,pid:child.pid}))
 child.once('error',()=>{active=null})
 child.once('close',()=>{
  if(active===id)active=null
  if(!valid(q.previous))return
  const old=root+q.previous+'/'
  try{
   const last=load(old+'status.json')
   if(last.stage!=='Failed'||load(dir+'status.json').stage!=='Complete'||JSON.stringify(request)!==JSON.stringify(load(old+'request.json')))return
   fs.writeFileSync(old+'retry.tmp',JSON.stringify({...last,verifiedRetry:id}))
   fs.renameSync(old+'retry.tmp',old+'status.json')
  }catch(err){console.warn('Previous job link unavailable:',err.message)}
 })
 return {id}
}
async function jobs(req,res){
 const send=v=>{res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(v))}
 const host='127.0.0.1:'+req.socket.localPort
 if(req.method!=='POST'||req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return res.writeHead(403).end()
 try{
 let content=''
 req.setEncoding('utf8')
 for await(const block of req){content+=block;if(content.length>160000)throw Error('Request too large')}
 const q=JSON.parse(content)
 if(q.action==='start')return send(start(q))
 if(!valid(q.id))throw Error('Unknown job.')
 const dir=root+q.id+'/'
 const request=load(dir+'request.json')
 if(request.revision!==q.revision||request.hash!==q.hash)throw Error('This job belongs to a different revision.')
 let status=fs.existsSync(dir+'status.json')?load(dir+'status.json'):{id:q.id,stage:'Starting'}
 if(q.action==='cancel'&&!terminal(status))fs.writeFileSync(dir+'cancel','')
 if(!terminal(status)&&owner()!==q.id)status={...status,stage:'Interrupted',error:'Worker stopped. Retry this revision.'}
 if(status.video){
 if(status.video!=='outputs/Episode-'+q.id+'.mp4'||!fs.existsSync(status.video))throw Error('Missing output. Render again.')
 const ok=await new Promise(resolve=>cp.execFile('python',['-X','utf8','voice/episode.py',dir,'--verify'],{windowsHide:true},err=>resolve(!err)))
 const info=load(dir+'verified.json')
 if(fs.statSync(status.video).size!==info.bytes)throw Error('Incomplete output. Generate a new video.')
 status.settings=info.settings
 if(!ok)throw Error('Story or voices changed. Generate a fresh video.')
 }
 send(status)
 }catch(e){
 const message=e.code==='ENOENT'?'Job files unavailable. Generate a fresh video.':e.code==='ENOSPC'?'Insufficient disk space. Free space and retry.':e.message
 send({error:message})
 }
}
jobs.busy=()=>!!owner()
module.exports=jobs
