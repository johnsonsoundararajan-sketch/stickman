const {spawn}=require('child_process')
module.exports=function story(req,res){
 const send=(value,status=200)=>{
  if(res.writableEnded)return
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
  res.end(JSON.stringify(value))
 }
 const host='127.0.0.1:'+req.socket.localPort
 if(req.method!=='POST'||req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host)||!req.headers['content-type']?.startsWith('application/json'))return send({ok:false,error:'Local JSON requests only.'},403)
 const parts=[];let size=0
 req.on('data',part=>{size+=part.length;if(size>100000)return send({ok:false,error:'Story request too large.'},413);parts.push(part)})
 req.on('end',()=>{
  if(res.writableEnded)return
  const p=spawn('python',['-X','utf8','story/store.py'],{windowsHide:true,stdio:['pipe','pipe','ignore'],timeout:90000})
  const fail=()=>send({ok:false,error:'Local story process unavailable. Check Python and SQLite, then retry.'})
  p.on('error',fail);p.stdin.on('error',fail)
  let output=''
  p.stdout.setEncoding('utf8');p.stdout.on('data',chunk=>output+=chunk)
  p.on('close',()=>{try{send(JSON.parse(output))}catch{fail()}})
  p.stdin.end(Buffer.concat(parts))
 })
}
