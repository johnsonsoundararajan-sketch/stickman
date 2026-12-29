const fs=require('fs'),cp=require('child_process')
let latest
function probe(){
 const missing=[]
 for(const name of ['rig','designs','actions','sets','cinema']){
 if(!fs.existsSync('renderer/'+name+'.js'))missing.push('renderer/'+name+'.js')
 }
 for(const exe of ['python','ffmpeg','ffprobe']){
 if(cp.spawnSync(exe,[exe==='python'?'--version':'-version'],{windowsHide:true,timeout:6500}).status!==0)missing.push(exe)
 }
 try{require.resolve('playwright-core')}catch{missing.push('Playwright Core')}
 if(process.platform==='win32'&&![process.env.ProgramFiles,process.env.LOCALAPPDATA,process.env['ProgramFiles(x86)']].some(base=>base&&fs.existsSync(base+'/Google/Chrome/Application/chrome.exe')))missing.push('Chrome')
 return {missing,checked:Date.now()}
}
module.exports=(req,res)=>{
 if(!latest||Date.now()-latest.checked>30000)latest=probe()
 const disk=fs.statfsSync('.')
 res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
 res.end(JSON.stringify({...latest,free:disk.bavail*disk.bsize}))
}
