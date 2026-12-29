const cp=require('child_process'),fs=require('fs')
let busy=false
module.exports=async(req,res)=>{
 const reply=v=>{res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(v))}
 if(!/^127\.0\.0\.1:\d+$/.test(req.headers.host)||req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return res.writeHead(403).end()
 let match=req.url.match(/^\/api\/voice\/([a-f0-9]{64})(\.wav|\/master.wav|\/timeline.json)$/)
 if(req.method==='GET'&&match){
 const p='data/voices/'+match[1]+match[2]
 if(!fs.existsSync(p))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':p.endsWith('json')?'application/json':'audio/wav','Content-Length':fs.statSync(p).size})
 return fs.createReadStream(p).pipe(res)
 }
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return res.writeHead(403).end()
 if(busy)return reply({error:'Voice processing in progress. Retry shortly.'})
 busy=true
 try{
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>14100000)throw Error('Upload too large')}
 const q=JSON.parse(body)
 if(['cinema','render'].includes(q.action)){
 if(require('./jobs.cjs').busy())throw Error('Wait for the episode render to finish.')
 module.exports.rendering=true
 }
 const execute=(bin,args,input)=>new Promise((ok,fail)=>{
 const child=cp.execFile(bin,args,{timeout:q.action==='cinema'?5400000:1200000,maxBuffer:4e6},(err,out)=>err?fail(Error('Processing failed. Check audio tools and retry.')):ok(out.trim()))
 child.stdin.on('error',()=>{});child.stdin.end(input)
 })
 if(q.action==='cinema'){
 if(!/^[a-f0-9]{64}$/.test(q.job)||!['2D','2.5D'].includes(q.style))throw Error('Choose prepared audio and a supported style.')
 const timeline=JSON.parse(fs.readFileSync('data/voices/'+q.job+'/timeline.json'))
 const valid=JSON.parse(await execute('python',['-X','utf8','voice/api.py'],JSON.stringify({action:'verifyJob',lang:q.lang,job:q.job})))
 if(!valid.ok||timeline.job!==q.job)throw Error('Episode or voice settings changed. Prepare audio again.')
 return reply({video:await execute(process.execPath,['voice/cinematic.cjs',q.job,q.style])})
 }
 const v=JSON.parse(await execute('python',['-X','utf8','voice/api.py'],body))
 if(!v.error&&q.action==='render')v.video=await execute(process.execPath,['voice/render.cjs',v.job])
 reply(v)
 }catch(e){reply({error:e.message})}finally{busy=false;module.exports.rendering=false}
}
