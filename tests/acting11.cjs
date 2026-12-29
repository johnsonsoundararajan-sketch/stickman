const fs=require('fs'), assert=require('assert')
require('./browser.cjs')(async page=>{
const data=await page.evaluate(vm=>{
 const examples={notice:'New notification',receipt:'read receipt',order:'order food',pay:'pay bill',sip:'sip tea',chuckle:'laugh',recoil:'what!',balance:'balance',inspect:'read carefully',claim:'mine',deny:'not paid',check:'bank account'}
 let count=0
 for(const [intent,text] of Object.entries(examples))for(const actorId of ['john','siva','priyanka','ram','aari']){
 const r={...vm.entries[0],startFrame:0,actor:actorId,acting:{listener:{id:actorId==='ram'?'john':'ram'}},location:'canteen',text,words:[{text,start:1}],last:110}
 const test={entries:[r],settings:{ratio:'9:16'},totalFrames:120},plan=Cinema.plan(test),s=plan.rows[0]
 if(s.intent!==intent)throw Error(intent+' classified as '+s.intent)
 for(let t=0;t<120;t+=3){
 const p=Cinema.pose(s,r,t,true),q=Cinema.pose(s,r,t,false)
 if(q.m)throw Error('listener speech')
 actor(roster.findIndex(v=>v.id===actorId),p)
 count++
 }
 if(actorId==='john')Cinema.draw(test,plan,36,'2.5D')
 }
 const rows=Array.from({length:3},(_,i)=>({...Cinema.plan(vm).rows[0],action:'listen',intent:'listen',prop:null,insert:null,shot:'close',zoom:2.5,beat:500,hit:500,start:0,end:140}))
 const flags=Cinema.review({entries:rows.map(()=>({...vm.entries[0],text:'read receipt',words:[],startFrame:0,last:140}))},rows)
 return [count,[...new Set(flags.map(f=>f.reason))]]
},JSON.parse(fs.readFileSync('data/episodes/4748742187764ecab3dd24fcd8522b50/timeline.json')))
console.log(data);assert.equal(data[1].length,4)
})
