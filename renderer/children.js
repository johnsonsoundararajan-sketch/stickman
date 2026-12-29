window.Children=(()=>{
const people={a:{name:'Meena',skin:'#c67447',shirt:'#db4351',trim:'#ffc854',hair:'#342036'},b:{name:'Kavin',skin:'#a85c39',shirt:'#118e94',trim:'#f9c34f',hair:'#282137'}}
const emotions={happy:[0,0,1,14],sad:[1,9,.84,-10],angry:[4,-14,.8,-9],surprised:[-9,0,1.25,0],curious:[-4,8,1.1,6],confused:[1,12,.87,-4],worried:[-2,10,1,-7],excited:[-5,0,.86,18],thinking:[2,8,.72,1]}
function feeling(s){
 for(const [key,re] of Object.entries({surprised:/அடடா|wow|surpris/i,worried:/வாடி|தாகம|worr|thirst/i,sad:/அழு|sad/i,angry:/கோப|angry/i,curious:/\?|என்ன/,confused:/குழப்ப|confus/i,thinking:/யோசி|think/i,excited:/!|மலர்ந்/}))if(re.test(s))return key
 return 'happy'
}
const poses={
 idle:u=>({bob:1.4*sin(u*3)}),breathing:u=>({bob:2*sin(u*3)}),
 walk:u=>walk(u,{stride:49,period:.39,steps:8,end:0}),run:u=>walk(u,{stride:58,period:.245,steps:8,end:0}),
 sit:u=>({seat:ease(u)}),stand:u=>({seat:1-ease(u)}),turn:u=>({look:1-2*ease(u)}),
 talk:u=>({right:[95,-163-22*sin(u*pi)],open:1}),point:u=>({right:[137,-194],point:1}),
 wave:u=>({right:[94+22*sin(u*9),-268],open:1}),pick:u=>({right:[81,-85],bob:25*ease(u)}),
 carry:u=>({right:[57,-149],left:[-45,-146]}),give:u=>({right:[79+55*ease(u),-180]}),
 clap:u=>({left:[-35+22*sin(u*pi),-167],right:[35-22*sin(u*pi),-167]}),
 jump:u=>({lift:85*sin(pi*clamp(u)),right:[104,-248],left:[-104,-248]}),
 think:u=>({right:[16,-218],tilt:.13}),laugh:u=>({tilt:-.11,bob:5*sin(u*16)**2}),
 surprise:u=>({right:[94,-236],left:[-94,-236],open:1})}
function face(id,p,t){
 const d=people[id],a=id==='a',q=p.look,[b,r,h,arc]=emotions[p.emotion]
 if(a)for(let j of [-1,1])at(j*53,7,()=>{
 for(let i=0;i<5;i++)oval(0,i*15,16-i,20,d.hair,ink,2)
 Garden.flower(0,64,.47,d.trim)
 },j*.21+.1*sin(t*3))
 oval(0,-13,72,74,d.hair,ink,4)
 for(let j of [-1,1]){oval(j*62,12,14,17,d.skin,ink,3);oval(62*j,15,6,7,'#934331');if(a)oval(64*j,28,5,6,d.trim)}
 path('M-62 -19 Q-47 -75 0 -61 Q65 -60 63 4 Q65 60 0 67 Q-70 59 -62 -19',d.skin,ink,3)
 at(14*q,5,()=>{
 for(let j of [-1,1]){
 at(j*26,0,()=>{
 const e=h*(1-p.blink)
 if(e<.18)path('M-12 1 Q0 9 12 1',null,ink,4)
 else{
 oval(0,0,13,16*e,'#fff8e1',ink,2)
 oval(q*4,p.down*4*e,9,12*e,'#362136');oval(q*4+3,p.down*4*e-4*e,3,3*e,'white')
 }
 at(0,-22+b+j*r*.3,()=>path('M-11 0Q0 -6 11 0',null,ink,4),-j*r*.035)
 oval(5*j,22,10,5,'#f4866977')
 })
 }
 path('M0 11q-5 9 5 7',null,'#823e30',2.5)
 if(a)oval(0,-22,3,4,'#aa2735')
 at(0,34,()=>mouth(p.m,arc),0,.78,.48+.44*p.jaw)
 })
 if(a){
 path('M-66 13 Q-88 -62 -25 -76 Q38 -103 66 -28 L62 3 Q25 -8 10 -45 Q-4 -14 -66 0',d.hair)
 path('M-55 -21 Q-22 -39 -15 -60 M20 -62Q31 -35 54 -27',null,'#663b45',5)
 Garden.flower(-58,-37,.57,'#fff8d0')
 }else{
 for(let i=0;i<7;i++)oval(-53+i*17,-49-12*sin(i*.49),21,23+i%3*3,d.hair)
 path('M-43 -63Q-17 -70 -5 -91 Q6 -64 30 -77 Q12 -34 -43 -42',d.hair)
 path('M-35 -53Q-18 -54 -8 -69',null,'#513047',5)
 }
}
function chain(A,B,l,side,color,width,coat){
 const dx=B[0]-A[0],dy=B[1]-A[1],r=Math.hypot(dx,dy)
 const len=Math.max(l*.25,Math.min(1.996*l,r)),tip=[A[0]+dx*len/(r||1),A[1]+dy*len/(r||1)]
 const k=side*Math.sqrt(l*l-len*len/4)/len
 const joint=[(A[0]+tip[0])/2-(tip[1]-A[1])*k,(A[1]+tip[1])/2+(tip[0]-A[0])*k]
 for(let i=0;i<2;i++){
 line(...A,...joint,i?color:ink,width+(i?0:6));line(...joint,...tip,i?color:ink,width+(i?0:6))
 }
 if(coat){line(...A,...blend(A,joint,.66),ink,width+14);line(...A,...blend(A,joint,.66),coat,width+8)}
 return tip
}
function draw(id,x,y,t,p){
 const d=people[id],a=id==='a',bob=(p.bob||0)+46*(p.seat||0),look=p.look,contacts=[]
 oval(x,y,85,12,'#68312639')
 at(x,y-(p.lift||0),()=>{
 for(let j of [-1,1]){
 const foot=p.feet?.[(j+1)/2]||[j*24,-16]
 const end=chain([j*18,-118+bob],foot,52.5,a?-1:1,a?d.skin:'#354567',22)
 at(...end,()=>{path('M-14 -7 Q-5 -2 9 -8 Q34 -4 32 10 Q19 18 -14 12Z',a?'#b43343':'#713741',ink,3)
 line(-12,11,29,10,'#ffdf91',4)},0,look<0?-1:1,1)
 }
 line(0,-190+bob,0,-226+bob,d.skin,26)
 at(0,bob,()=>{
 path(a?'M-23 -209Q-49 -200 -36 -137L-63 -75Q0 -49 63 -75L36 -137Q49 -200 23 -209Z':'M-23 -209Q-47 -206 -39 -158L-45 -110 Q0 -97 45 -110L39 -158Q47 -206 23 -209Z',d.shirt,ink,4)
 path('M-22 -207Q0 -175 22 -207 M-36 -145 Q0 -138 36 -145',null,d.trim,6)
 if(a){path('M-55 -82Q0 -62 55 -82',null,d.trim,6);for(let j=-2;j<=2;j++)Garden.flower(j*19,-95,.22,'#fff')}
 else{path('M7 -176h24v19l-12 5 -12 -5Z','#0c686e');for(let j=0;j<3;j++)oval(0,-177+12*j,2,2,cream)}
 })
 for(let j of [-1,1]){
 const base=[j*63+(p.swing||0)*j*37,-85+bob-13*Math.abs(p.swing||0)]
 const target=j<0?p.left:p.right
 const hand=chain([j*36,-190+bob],target||base,64,-j,d.skin,18,d.shirt)
 contacts.push([x+hand[0],y+hand[1]-(p.lift||0)])
 at(...hand,()=>handShape(d.skin,(j+1)/2,{open:[p.open||0,p.open||0],point:p.point}),0,.76*j,.76)
 }
 at(0,-278+bob,()=>face(id,p,t),p.tilt||0)
 })
 return contacts
}
return {people,poses,emotions,feeling,draw}
})()

