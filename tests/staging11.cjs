const fs=require('fs')
require('./browser.cjs')(async page=>{
const result=await page.evaluate(vm=>{
const board=Cinema.plan(vm),seats={},directions={}
const problems=[]
for(const [i,s] of board.rows.entries()){
 const r=vm.entries[i]
 const pair=!['tracking','single','reaction','close'].includes(s.shot)
 if(pair&&s.dir===s.partnerSide)problems.push([i,'sides',s.id,s.other,s.action])
 if(seats[s.id]!==undefined&&seats[s.id]!==s.from&&s.shot!=='tracking')problems.push([i,'jump'])
 seats[s.id]=s.sit
 if(seats[s.other]!==undefined&&seats[s.other]!==s.listenerSit)problems.push([i,'listener jump'])
 seats[s.other]=s.listenerSit
 if(directions[s.id]&&directions[s.id]!==s.dir)problems.push([i,'crossed axis'])
 directions[s.id]=s.dir
 for(let f=s.start;f<s.end;f++){
 const a=Cinema.pose(s,r,f,true),b=Cinema.pose(s,r,f,false)
 if(b.m||a.m!==(r.frames[f-r.startFrame]?.[0]||0))throw Error('mouth')
 for(const p of [a,b])for(let j=0;j<2;j++){
 const [x,y]=p.hands[j],h=Math.hypot(x-p.lean-(j?38:-38),y+301-84*p.sit-p.bob)
 if(!(h>0&&h<=158))throw Error('IK at '+f)
 }
 }
}
return {problems,quality:board.quality,dirs:directions,shots:board.rows.map(s=>s.shot[0]).join('')}
},JSON.parse(fs.readFileSync('data/episodes/4748742187764ecab3dd24fcd8522b50/timeline.json')))
console.log(JSON.stringify(result))
if(result.problems.length)process.exitCode=1
})
