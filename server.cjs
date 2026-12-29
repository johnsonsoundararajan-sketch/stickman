const http=require('http'),fs=require('fs')
function server(port=7741){
 return http.createServer((req,res)=>{
 if(req.url==='/api/ready'&&req.method==='GET')return require('./voice/readiness.cjs')(req,res)
 if(req.url==='/api/episodes')return require('./voice/jobs.cjs')(req,res)
 if(req.url==='/api/story')return require('./story/http.cjs')(req,res)
 if(req.url.startsWith('/api/voice'))return require('./voice/http.cjs')(req,res)
 res.setHeader('X-Triple-Circuit','7')
 let file=req.url.slice(1)||'index.html'
 if(file.includes(".part.")||!/^(index\.html|renderer\/\w+\.(?:js|css)|assets\/[\w-]+\.png|outputs\/[\w.-]+\.mp4)$/.test(file)||!fs.existsSync(file)) return res.writeHead(404).end()
 let size=fs.statSync(file).size,r=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||''),start=Number(r?.[1]||0),end=Math.min(size-1,Number(r?.[2]||size-1))
 if(start>end)return res.writeHead(416).end()
 res.writeHead(r?206:200,{'Cache-Control':'no-store','Accept-Ranges':'bytes','Content-Type':({css:'text/css',js:'text/javascript',html:'text/html; charset=utf-8',png:'image/png',mp4:'video/mp4'})[file.split('.').pop()],'Content-Length':end-start+1,...r?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{}})
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(file,{start,end})
 stream.once('error',()=>res.destroy());res.once('close',()=>stream.destroy());stream.pipe(res)
 }).listen(port,'127.0.0.1')
}
module.exports=server
if(require.main===module)server()


