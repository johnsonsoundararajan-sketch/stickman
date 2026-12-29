const fs=require('fs'),assert=require('assert')
require('./browser.cjs')(async page=>{
 const result=await page.evaluate(vm=>{
 const board=Cinema.plan(vm),seen=new Set()
 let count=0
 for(let i=0;i<board.rows.length;i++){
 const s=board.rows[i],r=vm.entries[i]
 if(s.id===s.other)throw Error('duplicate actor')
 for(let f=s.start;f<s.end;f++){
 const q=Cinema.pose(s,r,f,false),p=Cinema.pose(s,r,f,true)
 if(q.m||p.m!==(r.frames[f-r.startFrame]?.[0]||0))throw Error('mouth gate')
 if(s.action==='give'&&f===r.startFrame+s.beat+1&&Math.abs(p.hands[1][0]+q.hands[1][0]-324)>1)throw Error('contact')
 count++
 }
 }
 const phrases=['walk','running','sit down','stand up','explain','turn','look','phone','typing','eat','drink','open door','here you go','laugh','what!','why?','sorry','listen']
 const ids=Object.keys(Sets.places)
 reset(640,480)
 for(let j=0;j<phrases.length;j++){
 const r={...vm.entries[0],location:ids[j%ids.length],text:phrases[j],acting:{body:j===17?'listen':'talk'}}
 const test={entries:[r],totalFrames:100}
 const list=Cinema.plan(test),s=list.rows[0]
 seen.add(s.action)
 for(let f=0;f<100;f++){
 const p=Cinema.pose(s,r,f,true)
 actor(f%5,p)
 }
 Cinema.draw(test,list,32,'2.5D')
 }
 return [count,ids.length,[...seen]]
 },JSON.parse(fs.readFileSync('data/voices/tea.json')))
 console.log(result);assert(result[0]>900&&result[1]===17&&result[2].length>=17)
})
