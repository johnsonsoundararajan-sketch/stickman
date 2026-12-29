const fs=require('fs'),crypto=require('crypto')
require('./browser.cjs')(async page=>{
 const manifest={}
 for(const [name,fn] of Object.entries({lineup:'sheet()',john:'sheet(0)',ram:'sheet(1)',siva:'sheet(2)',priyanka:'sheet(3)',aari:'sheet(4)',senior:'sheet(5)',meera:'sheet(6)',...Object.fromEntries(require('../assets/cast.json').map((v,i)=>[v.id+'-poses','charts('+i+')'])),charts:'charts()',lab:'stage()'})){
 const [w,h,png]=await page.evaluate(fn+';[art.width,art.height,art.toDataURL()]')
 let b=Buffer.from(png.split(',')[1],'base64')
 fs.writeFileSync('assets/'+name+'.png',b)
 manifest[name]={w,h,version:'reference-v1',origin:'Original Canvas vectors, project use',modes:['2D','2.5D'],sha256:crypto.createHash('sha256').update(b).digest('hex')}
 }
 await page.evaluate(()=>{for(let i=0;i<=100;i++){
 let {feet}=actor(2,{sit:i/100})
 if(feet.some(p=>p[1]!==-18))throw Error('floor')
 }})
 fs.writeFileSync('assets/manifest.json',JSON.stringify(manifest,null,2))
 console.log('17 sheets and 101 seat heights passed')
})
