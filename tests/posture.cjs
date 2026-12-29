const fs=require('fs')
require('./browser.cjs')(async page=>{
 const out=await page.evaluate(base=>{
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 const lines=[['john','I am eating','restaurant'],['ram','Look around','restaurant'],['john','walk away','restaurant'],['john','Hello','restaurant'],['ram','sit down','home'],['ram','stand up','home'],['john','take a seat','station'],['john','typing','lab'],['ram','Hello','interview'],['ram','Hello','classroom']]
 const entries=lines.map(([actor,text,location],i)=>({...base,actor,text,location,startFrame:i*120,last:110,acting:{listener:{id:actor==='john'?'ram':'john'}},words:[{text,start:1}],frames:[]}))
 const vm={entries,totalFrames:120*entries.length,source:{setting:'',title:''},settings:{ratio:'9:16'}}
 const board=Cinema.plan(vm),rows=board.rows
 check(rows[0].sit===1&&!rows[0].listenerSit&&rows[1].listenerSit&&!rows[1].sit,'independent seating')
 check(rows[2].from===1&&!rows[2].sit&&rows[2].delay>0,'rise before walking')
 check(rows[5].from===1&&!rows[5].sit,'stand')
 for(const i of [3,7,8,9])check(!rows[i].chairs.length,'unexpected chair '+i)
 for(const [i,s] of rows.entries()){
 check(s.chairs.length===Math.max(s.from,s.sit)+s.listenerSit,'chair ownership')
 for(let n=0;n<120;n++){
 const f=entries[i].startFrame+n,p=Cinema.pose(s,entries[i],f,true)
 if(s.shot!=='tracking'||n<=s.delay){
 const origin=s.shot==='tracking'?-240:0
 p.feet.forEach(([x,y],j)=>check(Math.abs(x+p.x-origin-(j?30:-30))<.001&&y===-18,'foot slip '+i))
 }
 if(n===0||n===12||n===48)for(const style of ['2D','2.5D'])Cinema.draw(vm,board,f,style)
 }
 }
 return '1200 pose samples, 60 canvas draws passed'
 },JSON.parse(fs.readFileSync('data/voices/tea.json')).entries[0])
 console.log(out)
})
