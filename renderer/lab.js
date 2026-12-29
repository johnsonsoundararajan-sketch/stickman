function lab(t=0){
 box(-1800,-1900,3600,2200,'#f6dcb5')
 box(-1800,-760,3600,590,'#efcfaa')
 box(-1800,-330,3600,185,'#85b6ad')
 box(-1800,-169,3600,26,'#436274')
 for(let i=-1500;i<1900;i+=645){
 if(i===-210){
 // Tall daylight window with a recessed sill and campus rooftops.
 box(i,-755,554,390,'#bc9675',8)
 box(i+6,-761,540,381,'#e8faf6',6,'#866953',5)
 let sky=c.createLinearGradient(0,-740,0,-378);sky.addColorStop(0,'#86bfcb');sky.addColorStop(1,'#f8eacc')
 box(i+20,-745,512,350,sky)
 for(let j=0;j<5;j++){
 let x=i+20+102*j,y=-471-35*sin(j*2)
 box(x,y,102,-395-y,j%2?'#b2beb6':'#b6cebf')
 for(let k=0;k<3;k++)box(x+8+k*30,y+10,21,22,'#8caaa9')
 }
 for(let x of [i+60,i+112,i+458,i+500])oval(x,-424,32,28,'#8bad8a')
 for(let x of [i+185,i+355])box(x,-747,12,355,'#faf1d8')
 box(i+18,-634,517,11,'#faf1d8')
 for(let y=-746;y<-656;y+=18)box(i+14,y,522,13,'#eedbb2',3,'#cbb594',1)
 box(i-4,-392,566,19,'#fff2d0',4,'#a0806f',3)
 continue
 }
 box(i,-735,570,355,'#c09875',9)
 box(i+5,-749,560,350,'#ffefcd',8,'#826553',5)
 box(i+22,-732,526,316,'#2b6063',3)
 for(let x=50;x<530;x+=25)for(let y=-705;y<-430;y+=25)oval(x+i,y,1.25,1.25,'#90b6a7')
 label('ELECTRONICS     /     03',i+189,-675,24,'#f8e6b5')
 for(let k=0;k<4;k++){
 let x=i+66+111*k
 path('M'+x+' -568 h20 v-46 h54 v46 h37',null,'#96d4bc',5)
 oval(x+22,-568,6,6,'#f9be63')
 }
 path('M'+(i+84)+' -491 h80 l12 -15 l15 30 l15 -30 l15 30 l15 -15 h106 v-34 l49 34 l-49 34 v-34 h118',null,'#e8d6a8',4)
 box(i+419,-411,65,10,'#f7ae67',3)
 }
 for(let i=-1240;i<1900;i+=785){
 line(i,-1500,i,-842,'#51616b',7);box(i-152,-864,304,37,'#526677',12);box(i-135,-836,270,14,'#fffce2',6)
 }
}
function floor(){
 box(-2000,-143,4000,1600,'#e7bd90')
 for(let x=-2000;x<2000;x+=150)line(x,-143,360+(x-360)*3,900,'#d6a478',3)
 for(let y=-110;y<1000;y+=55+(y+110)*.44)line(-2000,y,2000,y,'#d6a478',3)
}
function chair(){
 box(572,-256,42,157,'#34757c',19,ink)
 for(let x of [487,585])line(x,-92,x+9,-6,ink,13)
 box(452,-98,168,25,'#4e9896',10,ink)
}
function desk(){
 for(let x of [322,384]){box(x,-185,20,184,'#466377',4,ink);box(x-4,-14,28,13,ink,4)}
 box(298,-204,191,29,'#bb693b',6,ink)
 box(299,-209,189,15,'#ffbd67',4,ink,4)
 oval(394,-211,70,5,'#783f2e55')
 box(359,-220,107,10,'#ced2d3',4,ink,4)
 path('M359 -220 L329 -302 Q327 -310 336 -310 L393 -310 Q401 -310 403 -303 L430 -220Z','#364a68',ink,6)
 path('M365 -280 l15 10 l-8 14 l-15 -10Z','#75e6ce')
}
function stage(){
 reset(720,1280);at(0,922,()=>{lab();floor();chair();at(550,0,()=>actor(2,{sit:1}),0,-1,1);desk();at(194,0,()=>actor(0))})
}
