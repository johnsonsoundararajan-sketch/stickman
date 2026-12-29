const fs=require('fs')
const id=fs.readFileSync('data/demo'+process.argv[2]+'.id','utf8').trim()
const vm=JSON.parse(fs.readFileSync('data/episodes/'+id+'/timeline.json'))
require('./browser.cjs')(async page=>{
 const data=await page.evaluate(v=>{
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=1080;sheet.height=810
 const board=Cinema.plan(v)
 for(const [k,i] of [0,1,2,3,4,7,10,21,28].entries()){
 const s=board.rows[i]
 Cinema.draw(v,board,Math.round(v.entries[i].startFrame+s.beat),v.settings.style)
 ctx.drawImage(art,k%3*360,Math.floor(k/3)*270,360,203)
 }
 return sheet.toDataURL('image/jpeg',.94).split(',')[1]
 },vm)
 fs.writeFileSync('data/view6.jpg',Buffer.from(data,'base64'))
})
