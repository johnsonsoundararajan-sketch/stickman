const {chromium}=require('playwright-core')
module.exports=async run=>{
 const server=require('../server.cjs')(0)
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu','--disable-background-networking']})
 try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'})
 await run(page)
 if(errors.length)throw Error(errors.join('; '))
 }finally{await browser.close();server.close()}
}
