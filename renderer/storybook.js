window.Book=(()=>{
const shots={establish:[623,340,.99],full:[607,375,1.42],medium:[510,331,1.92],close:[803,288,2.94],pair:[634,355,1.83],shoulder:[704,336,2.24],detail:[631,425,3.45],reaction:[621,310,2.06],water:[293,382,1.79],bloom:[225,467,2.94]}
function camera(f,rows){
 const [n,a,b,g,p,r,s]=rows.map(x=>x.start)
 const active=rows.findLast(v=>v.start<=f)
 if(active?.direct){
 const key=Blocking.cue(active).shot
 const [x,y,z]=shots[key]
 return [key==='close'?(active.actor==='a'?503:761):x,y,z,key]
 }
 const plan=[[0,'establish'],[92,'full'],[a,'medium'],[b,'shoulder'],[b+76,'close'],[g,'detail'],[g+60,'pair'],[p,'medium'],[p+48,'water'],[r+34,'bloom'],[s,'reaction'],[s+84,'full']]
 const [start,key]=plan.findLast(([start])=>start<=f)
 const [x,y,z]=shots[key]
 return [x,y,z*(1+.025*step(f,start,start+88)),key]
}
function draw(rows,f,style='2.5D'){
 const t=f/30,[cx,cy,z,shot]=camera(f,rows),row=rows.findLast(r=>r.start<=f)||rows[0]
 const env={trees:true,birds:true,water:true,dust:true,...rows[0].environment}
 const depth=style==='2.5D',ground=560
 const [n,a,b,g,p,r,s]=rows.map(x=>x.start)
 const lift=step(f,g+18,g+55),take=step(f,g+77,p+31),pour=hold(f,p+42,p+68,r+15,r+48)
 const pot=[632-220*take,458-100*lift+28*take-16*sin(pi*take)],angle=-1.25*pour
 const grow=step(f,r+40,r+89),look=step(f,a+14,a+40)-step(f,g+95,p+21)
 const gait=Children.poses.walk(t)
 const cast={},contacts=[]
 reset(1920,1080);c.scale(1.5,1.5)
 at(640-cx*z,360-cy*z,()=>{
 Garden.landscape(t,depth?(cx-640)*.19:0,env)
 Garden.plant(grow,t)
 oval(632,560,86,11,'#794b3033')
 path('M570 547L584 499Q627 485 679 498L697 551Q626 568 570 547','#938075','#68504b',3)
 oval(632,499,50,10,'#cfb49a');path('M596 520l7 8 10 -14 M660 542l15 -32',null,'#70625b',4)
 for(const id of ['a','b']){
 const girl=id==='a',x=girl?503:761-gait.x
 const energy=row.actor===id?row.energy[f-row.start]||0:0
 const speaking=energy>.065
 const nod=sin(pi*clamp((f-row.start-7)/20))
 const state={look:girl?-1+2*look:-1,down:girl?1-look:step(f,g-22,g+16),blink:blink(t,girl?[1.3,5.4,10,14,18.6,22.4,27.1]:[2.7,7,12.4,16,20,23.2,28.6]),
 emotion:row.actor===id?Children.feeling(row.line):f<a?'worried':f<g?'curious':f<s?'happy':'excited',
 jaw:energy,m:speaking?(energy>.6?2:energy>.32?4:3):0,bob:1.5*sin(t*2+Number(girl))+3*nod,tilt:(girl?1:-1)*(.045+.07*nod)}
 if(girl){
 const gesture=hold(f,70,108,a+20,a+60)
 state.left=blend([-63,-85],[-140,-133],gesture)
 if(f>g+38){
 const reach=step(f,g+38,g+67)
 state.right=blend([63,-85],[122,-155],reach)
 state.left=blend(state.left,[-74,-168],take)
 }
 }else{
 state.feet=gait.feet.slice().reverse().map(([u,v])=>[-u,v]);state.swing=gait.swing;state.bob+=gait.bob*gait.effort;state.feet=state.feet.map(([u,v],j)=>blend([j?24:-24,-16],[u,v],1-step(t,3.1,3.26)))
 state.left=blend([-63-37*state.swing,-85],[-152,-149],hold(f,b+4,b+30,g-30,g))
 const cheer=hold(f,s+12,s+33,s+83,s+111)
 state.right=blend([63+37*state.swing,-85],[144,-248],cheer)
 state.open=cheer
 }
 const bind=girl?step(f,g+40,g+65):hold(f,g-16,g+17,g+80,g+97)
 if(bind&&!row.direct){
 const j=girl?-1:1
 const target=[pot[0]+j*39*Math.cos(angle),pot[1]+j*39*sin(angle)]
 const hand=girl&&pot[0]<x?'left':girl?'right':'left'
 const rel=[target[0]-x,target[1]-ground]
 if(girl&&take>0){
 const swap=step(take,.23,.58)
 state.left=blend(state.left,[pot[0]-x+39*Math.cos(angle),pot[1]-ground+39*sin(angle)],swap)
 state.right=blend(rel,[65,-103],step(take,.53,.81))
 }else state[hand]=blend(state[hand],rel,bind)
 }
 const custom=row.direct&&id===(row.subject||row.actor)
 if(custom){
 Blocking.apply(state,row,f)
 if(Blocking.cue(row).action==='sit')Blocking.seat(x,ground)
 }
 cast[id]=Children.draw(id,x,ground,t,state)
 if(custom)Blocking.props(row,cast[id],x,ground,clamp((f-row.start)/row.energy.length))
 }
 if(!row.direct)Garden.pot(...pot,angle)
 for(const [id,j,w] of [['b',0,hold(f,g+12,g+17,g+80,g+88)],['a',1,hold(f,g+54,g+65,p-9,p+8)],['a',0,step(f,p-18,p-4)]]){
 if(!row.direct&&w>.1){const [x,y]=cast[id][j];at(x,y,()=>handShape(Children.people[id].skin,j,{}),0,.76,.76)}
 }
 if(!row.direct&&pour>.69){
 const x=pot[0]+39*sin(angle)-25*Math.cos(angle),y=pot[1]-39*Math.cos(angle)-25*sin(angle)
 path('M'+x+' '+y+' Q290 398 282 550',null,'#298ca4',8)
 path('M'+x+' '+y+' Q290 398 282 550',null,'#abf6ea',4)
 for(let j=0;j<9;j++)oval(281+30*sin(j*49+t*4),548-9*sin(t*12+j),3,4,'#a6efee')
 }
 if(shot==='shoulder'){at(488,273,()=>{oval(0,0,94,96,'#342036');path('M-37 -67Q38 -37 57 19 M-22 -77Q40 -60 74 -8',null,'#593143',6);Garden.flower(69,47,.62,'#ffda6a')})}
 Garden.foreground(t,env)
 },0,z)
 return {shot,cast,pot}
}
return {draw,camera,shots}
})()






