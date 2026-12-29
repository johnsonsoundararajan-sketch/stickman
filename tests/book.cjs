const assert=require('assert'),rows=require('../data/book/beats.json')
require('./browser.cjs')(async page=>{
 const result=await page.evaluate(rows=>{
 const names=new Set(),errors=[]
 const draw=Children.draw
 Children.draw=(id,x,y,t,p)=>{
 if(id==='b'&&t>3.3&&p.feet&&p.feet[0][0]>=p.feet[1][0])throw Error('Crossed resting ankles')
 return draw(id,x,y,t,p)
 }
 for(let f=0;f<900;f++)names.add(Book.camera(f,rows)[3])
 for(let f of [0,40,88,240,415,418,425,440,460,470,478,482,534,541,576,608,640,751,833]){
 const s=Book.draw(rows,f)
 const check=(who,j,sign,ang=0)=>{
 const [x,y]=s.cast[who][j]
 const d=Math.hypot(x-s.pot[0]-39*sign*Math.cos(ang),y-s.pot[1]-39*sign*Math.sin(ang))
 errors.push([f,who,Math.round(d*10)/10])
 }
 if(f>=418&&f<=478)check('b',0,1)
 if(f>=470&&f<=482)check('a',1,-1)
 if(f>=534&&f<=640)check('a',0,1,-1.25*hold(f,576,602,654,687))
 }
 for(let [name,pose] of Object.entries(Children.poses))for(let u of [0,.25,.5,.75,1]){
 const p=pose(u)
 Children.draw('a',500,560,u,{look:1,blink:0,down:0,emotion:'happy',jaw:0,m:0,...p})
 }
 return {errors,shots:[...names],poses:Object.keys(Children.poses).length}
 },rows)
 console.log(result);assert(result.shots.length>=4&&result.poses>=17&&result.errors.every(x=>x[2]<4))
})

