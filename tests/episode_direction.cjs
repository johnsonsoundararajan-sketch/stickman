// Use approved text locally, with synthetic durations only for dry-run planning. No synthesis.
const assert=require('assert')
require('./browser.cjs')(async page=>{
 const results=await page.evaluate(async()=>{
 const call=async q=>(await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)})).json()
 const stats=[]
 for(const lang of ['ta','en']){
 const inventory=await call({action:'list',lang})
 for(const [revision] of inventory.episodes.slice(0,1)){
 const {lines}=await call({action:'lines',revision,lang})
 const vm={entries:lines.map((r,i)=>({...r,actor:r.speaker,words:[],frames:[],last:45,startFrame:5+i*60})),totalFrames:60*lines.length}
 const board=Cinema.plan(vm)
 for(const s of board.rows){
 if(s.id===s.other)throw Error('duplicate speaker')
 Cinema.draw(vm,board,s.start+20,'2D')
 }
 stats.push([lang,lines.length,new Set(board.rows.map(s=>s.id)).size])
 }
 }
 return stats
 })
 console.log(results)
 for(const [,count,roles] of results)assert(count>0&&roles===5)
})
