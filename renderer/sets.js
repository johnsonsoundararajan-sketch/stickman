// Stage coordinates are floor-relative. Each plane has an independent camera baseline.
const Sets=(()=>{
const places={
 classroom:['ENGINEERING  /  03','board','#9dd1c5',/classroom|lecture hall|வகுப்ப/],
 lab:['COMPUTER LAB','computer','#7cbcc9',/computer lab|laboratory|\blab\b|லேப்|லேப்ல|ஆய்வக/],
 campus:['COLLEGE OF ENGINEERING','quad','#f49a63',/campus|வளாக/],
 canteen:['CANTEEN','cafe','#ffbd64',/canteen|கேன்டீ|கேண்டீ/],
 hostel:['HOSTEL  •  B','bunk','#a4badf',/hostel|ஹாஸ்டல்|விடுதி/],
 bedroom:['','bed','#c9a6c7',/bedroom|படுக்கையறை/],
 restaurant:['DINING','cafe','#ae7769',/restaurant|உணவக/],
 tea:['TEA STALL','cafe','#8ac9a7',/tea (shop|stall)|டீ கடை|டீக்கடை/],
 stop:['12B   •   BUS STOP','shelter','#5aa6ad',/bus stop|பஸ் ஸ்டா|பேருந்து நிறுத்த/],
 bus:['12B','coach','#72b7ab',/on the bus|inside.*bus|பஸ்ல|பஸ்ஸில்|பேருந்தில்/],
 station:['PLATFORM  2','rail','#d48655',/railway|train station|ரயில் நிலைய/],
 street:['','shops','#f9c777',/street|தெருவில்|ரோட்டில்/],
 park:['','garden','#8fc482',/park\b|பூங்கா/],
 home:['','house','#eca774',/at home|வீட்டில்|வீட்ல/],
 living:['','sofa','#eba795',/living room|ஹாலில்/],
 office:['STUDIO','computer','#9bb1c7',/office|ஆபீஸ்|அலுவலக/],
 interview:['INTERVIEWS','board','#abb8ca',/interview|நேர்காணல்|இன்டர்வியூ/]
}
function detect(text){
 const s=text.toLowerCase()
 return Object.keys(places).find(k=>places[k][3].test(s))
}
const dark='#294052',wood='#b66144',sun='#ffdb84'
function leaf(x,y,t,s){
 at(x,y,()=>{
 for(let i=-3;i<=3;i++)at(0,0,()=>path('M0 0Q-41 -54 0 -114Q35 -80 0 0',i%2?'#247f70':'#52ac78'),i*.43+.05*sin(t+i))
 },0,s)
}
function far(id,t){
 const [title,type,hue]=places[id], sky=c.createLinearGradient(0,-1070,0,-300)
 sky.addColorStop(0,'#69cbea');sky.addColorStop(1,'#fff6d0')
 box(-1500,-1400,3000,1600,sky)
 oval(239,-817,72,72,'#fffbd8')
 for(let i=-3;i<4;i++){
 let x=370*i+40*sin(.12*t+i)
 for(let k=-1;k<=1;k++)oval(x+51*k,-865+71*sin(i)+15*Math.abs(k),57,k?24:43,'#ffffff99')
 }
 if(['quad','shops','house'].includes(type)){
 for(let i=-3;i<=3;i++)at(i*322,type==='shops'?57*sin(i):0,()=>{
 box(-161,-620,322,550,i%2?hue:'#ffdfae')
 for(let y of [-588,-437,-286]){
 for(let x=-135;x<142;x+=78){
 box(x,y,59,104,'#fff0cb',3);box(x+6,y+6,47,98,'#487387')
 line(x+29,y+6,x+29,y+104,'#9ac8ce',4)
 }
 box(-164,y+105,328,20,'#fcf2c7');box(-164,y+125,328,9,'#90464455')
 }
 box(-165,-646,330,29,wood)
 })
 if(type==='quad'){box(-260,-704,520,82,dark,7,cream,7);label(title,0,-653,26,cream)}
 }
 for(let i=-7;i<=7;i++){
 const x=i*172+(type==='coach'?-(t*105%172):0)
 if(type==='quad'&&Math.abs(i)<2)continue
 box(x-15,-410,30,266,'#795449')
 for(let j=-2;j<3;j++)oval(x+44*j+4*sin(t+i),-438+24*Math.abs(j)+54*sin(i),65,89,j%2?'#409778':'#77b66b')
 }
 for(let j=-13;j<=13;j++)oval(91*j,-146,80,65+13*sin(j),'#499477')
}
function room(id,t){
 const [title,type,hue]=places[id], cafe=type==='cafe'
 const outdoor=['quad','garden','shops','house','shelter','rail'].includes(type)
 box(-1400,-128,2800,1100,outdoor?'#f3cb94':'#dbb193')
 for(let x=-12;x<=12;x++)line(x*95,-128,x*275,600,'#764f4430',3)
 for(let y of [-90,34,224,510])line(-1400,y,1400,y,'#8a544632',3)
 if(outdoor){
 if(type==='rail'||type==='shelter'){
 for(let i=-3;i<=3;i++)box(i*465-15,-715,30,615,dark)
 box(-1200,-799,2400,94,hue);box(-215,-755,430,83,dark,8);label(title,0,-699,38,cream)
 if(type==='rail')for(let i=-4;i<=4;i++){box(i*320,-430,320,277,'#486ba1');box(i*320+25,-405,251,103,'#203d55',14);box(i*320,-260,320,11,cream)}
 }
 if(type==='garden'||type==='shelter')for(let i=-2;i<=2;i++){box(436*i-174,-252,348,101,wood,7);for(let j of [-125,125])box(436*i+j,-158,18,70,dark)}
 return
 }
 box(-1400,-1400,2800,790,hue);box(-1400,-303,2800,175,hue)
 for(let i=-5;i<=5;i++){
 let x=i*260
 box(x-13,-625,26,339,cream);line(x-121,-318,x+116,-601,'#ffffff47',19)
 }
 box(-1400,-621,2800,17,cream);box(-1400,-316,2800,20,dark)
 if(type==='board'||type==='computer'||cafe){
 box(-305,-785,610,339,cafe?'#733d37':'#214458',13,cream,12)
 label(title,0,-691,44,cream)
 line(-212,-663,212,-663,hue,3)
 if(cafe){
 label('TEA   10      •      COFFEE   15',0,-614,23,sun)
 for(let j of [-1,1])at(j*180,-531,()=>{path('M-34 -24H34Q34 18 0 18T-34 -24Z',null,cream,4);oval(41,-11,10,11,null,cream,4);line(-39,24,39,24,cream,4);for(let x of [-14,0,14])at(x,-30+3*sin(t*3+x),()=>path('M0 0Q7 -7 0 -14T0 -28',null,sun,3))},0,.75)
 label('•   FRESH   •',0,-524,18,cream)
 for(let j=-10;j<=10;j++){box(86*j,-911,86,103,j%2?cream:hue,21);box(86*j,-930,86,71,j%2?cream:hue)}
 for(let j=-7;j<=7;j++){box(j*105-40,-372,80,108,'#feeac8',15,dark,4);box(j*105-43,-380,86,18,wood,4);box(j*105-33,-329,66,56,hue,9)}
 box(-1400,-268,2800,143,wood);box(-1400,-279,2800,27,cream)
 for(let j=-15;j<=15;j++)line(j*72,-252,j*72,-134,'#883c3055',5)
 }else{
 label(id==='interview'?'CAREER CENTRE':type==='board'?'V = IR          P = VI':'<  /  >',0,-590,43,hue)
 if(type==='computer')for(let side of [-1,1])for(let j=0;j<3;j++){const x=side*103,y=-604+j*34;line(x,y,x+side*(57+j*19),y,hue,4);oval(x+side*(57+j*19),y,7,7,sun)}
 if(type==='computer')for(let i=-4;i<=4;i++){
 let x=i*262
 box(x-10,-290,20,80,dark);box(x-111,-367,222,139,dark,11);box(x-101,-357,202,118,'#122f45',6)
 for(let j=0;j<6;j++)box(x-83+19*(j%2),-338+j*16,67+33*sin(j),5,j%2?sun:'#85dece',3)
 box(x-132,-221,264,96,'#456579');box(x-132,-225,264,18,cream)
 }
 }
 }else if(type==='coach'){
 for(let i=-3;i<=3;i++){box(i*200,-320,152,211,'#265575',29);line(i*200,-720,i*200,-625,dark,6);oval(i*200,-602,24,24,null,sun,9)}
 label(title,0,-675,42,dark)
 }else{
 for(let y of type==='bunk'?[-440,-221]:[-221]){
 box(-345,y,690,102,wood,10);box(-341,y-50,682,70,cream,17);box(-329,y-86,149,52,'white',22)
 box(-145,y-53,460,119,type==='sofa'?'#357d78':'#6975a1',16)
 }
 if(type==='sofa')for(let x of [-319,249])box(x,-295,70,164,'#29685f',29)
 label(title,0,-690,41,dark)
 }
 for(let x of [-362,362]){line(x,-1110,x,-683,dark,5);oval(x,-677,27,32,'#fff2a6');at(x,-684,()=>path('M-68 0 Q0 -130 68 0Z',dark))}
}
function front(id,t){
 const cafe=places[id][1]==='cafe'
 for(let x of [-457,457]){
 if(cafe){box(x-149,133,298,250,wood);box(x-160,119,320,31,sun,8)}
 else leaf(x,254,t,2)
 }
}
return {places,detect,far,room,front}
})()
