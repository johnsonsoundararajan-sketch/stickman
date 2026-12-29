const roster=Object.freeze([{"id": "john", "name": "John", "sheet": 1, "source": "John_stickman (1).png", "sha256": "87e6ddfd32f59ef1321fcaad988fc23d93a071c78946071a3758afaa937cfba7", "version": 1, "role": "lead"}, {"id": "ram", "name": "Ram", "sheet": 7, "source": "Ram_stickman (2).png", "sha256": "c58b9f13a92ddee65804eeb41a4acadb94820471a9d695b5f40512219e201599", "version": 1, "role": "lead"}, {"id": "siva", "name": "Siva", "sheet": 3, "source": "Siva_stickman (4).png", "sha256": "97b6ea2c4fb103846950b7af7b884049023ac3ade521641f9a61bc57b1a1acdc", "version": 1, "role": "lead"}, {"id": "priyanka", "name": "Priyanka", "sheet": 6, "source": "Priyanka_stickman (7).png", "sha256": "1152532fb3427f53bec69cd8b03781f01878694c667a1c5ec8eab5f4d8e0fb67", "version": 1, "role": "lead"}, {"id": "aari", "name": "Aari", "sheet": 2, "source": "Aari_stickman (3).png", "sha256": "80141eadf47da5484e69b7e25c3083c096826aa8da1644cea448e8bab4fa766f", "version": 1, "role": "lead"}, {"id": "senior", "name": "Senior", "sheet": 5, "source": "Senior_stickman (6).png", "sha256": "8a2cad5099490859a5048c5a11a3fc2a90fb1e385db13059017707836d09446e", "version": 1, "role": "support"}, {"id": "meera", "name": "Meera", "sheet": 4, "source": "Meera_stickman (5).png", "sha256": "dc1b66de3840be826a250d57e835d1129c727bb619045752bb8d556acf1834a6", "version": 1, "role": "support"}].map(v=>Object.freeze(v)))
// Stable sheet numbers. Local vectors only. No source bitmap is loaded.
const designs=Object.freeze([
 null,
 ['#fafafa','#ce865f','#242327','#9ea4aa'],
 ['#29292e','#d69161','#212029','#afcce6'],
 ['#c84342','#cc8c64','#302925','#393b43'],
 ['#302f33','#e9ad87','#432f29','#27272c'],
 ['#942338','#e9a47b','#382521','#841f32'],
 ['#fcf8ed','#e3a37a','#47302a','#fcf8ed'],
 ['#ff963c','#f2ad7f','#46322c','#303c53']
].map(v=>v&&Object.freeze(v)))
const female=n=>n>=4&&n<=6
const gold='#efb34f',silver='#e6e3d9'
function hairBack(n){
 if(!female(n))return
 const h=designs[n][2]
 for(let j of [-1,1])at(0,0,()=>{
 path('M-8 -88 Q-101 -96 -87 -1 C-83 48 -132 56 -96 98 Q-120 155 -53 150 L0 114 L0 -66Z',h,ink,5)
 path('M-76 -3 C-66 44 -113 70 -80 93 Q-99 124 -70 138',null,'#735144',5)
 },0,j,1)
}
function fringe(n,q){
 let h=designs[n][2]
 if(n===6){oval(0,-99,43,35,h,ink,5);path('M-24 -109 Q0 -138 25 -105',null,'#795446',6)}
 let styles=[
 '',
 'M-79 4 Q-99 -30 -83 -63 Q-100 -77 -89 -97 Q-68 -80 -50 -108 Q-27 -127 -11 -115 Q18 -114 29 -134 Q38 -114 36 -108 Q79 -124 79 -84 Q99 -78 82 -5 L70 -42 Q47 -76 9 -62 Q-30 -77 -65 -43Z',
 'M-80 2 Q-91 -36 -77 -64 C-102 -100 -53 -118 -32 -107 Q-12 -137 12 -113 Q38 -134 58 -108 Q101 -105 78 -53 L81 -6 L66 -49 Q28 -68 -6 -61 Q-66 -72 -69 -28Z',
 'M-80 3 Q-107 -17 -84 -44 Q-111 -74 -73 -88 Q-63 -123 -21 -111 Q2 -132 27 -108 Q71 -123 77 -86 Q108 -68 83 -43 L78 -2 L61 -34 Q53 -81 10 -69 C-15 -68 2 -29 -46 -38 Q-19 -55 -39 -64 Q-68 -61 -67 -18Z',
 'M-86 28 Q-110 -75 -42 -94 Q-21 -126 26 -105 C83 -104 104 -39 77 49 Q75 -17 23 -62 Q-12 -26 -60 -31Z',
 'M-86 9 Q-93 -87 -34 -98 Q41 -124 75 -64 Q94 -43 82 9 Q66 -25 12 -64 Q-4 -44 -48 -40Z',
 'M-87 16 Q-104 -93 -13 -100 Q93 -111 83 13 Q64 -29 39 -51 Q0 -35 -52 -46Z',
 'M-81 6 L-88 -61 Q-110 -94 -78 -107 Q-75 -89 -47 -111 L-54 -129 Q-18 -109 6 -123 Q28 -130 44 -141 Q45 -122 38 -114 Q75 -128 88 -94 Q103 -77 79 -57 L76 0 L61 -48 Q10 -64 -44 -57 Q-72 -56 -69 -12Z']
 path(styles[n],h,ink,5)
 let glow=n===2||n===1?'#47444a':'#715043'
 if(female(n)){
 path('M-73 -33 Q-72 -83 -22 -88 M-56 -43 Q-7 -52 1 -78 M18 -86 Q57 -73 68 -41',null,glow,5)
 }else{
 for(let k of [-43,-10,24])at(k,-83,()=>path(n===3?'M-21 6 Q7 -29 22 -2':'M-11 -16 Q-13 6 15 7',null,glow,5))
 }
 if(q===2)return
 if(female(n)){
 for(let j of [-1,1]){
 if(q===1&&j===1)continue
 let x=j*78+q*12
 line(x,14,x,34,n===4?silver:gold,4)
 oval(x,34,7,n===4?12:7,n===4?silver:gold,ink,2)
 }
 if(n!==6)oval(36*q,-25,4,5,n===4?ink:'#9f2329')
 }
}
function beard(n,q){
 if(female(n))return
 let h=designs[n][2]
 if(n!==3)path('M-84 16 Q-72 50 -41 60 Q-34 73 0 71 Q40 71 56 51 L83 17 Q76 78 18 89 Q-60 93 -84 16Z',h)
 at(q===1?40:27*q,0,()=>{
 path('M-30 36 Q-21 23 0 28 Q22 22 30 36 Q7 31 0 35 Q-11 31 -30 36',h)
 if(n===3||n===1)path('M-18 72 Q0 79 17 72 L8 85 L-9 85Z',h)
 })
}
function flora(x,y,r){
 at(x,y,()=>{
 for(let k=0;k<5;k++)oval(6*sin(1.257*k),6*Math.cos(1.257*k),4,5,'#f099a5')
 oval(0,0,3,3,'#af615f');oval(10,9,5,3,'#648c7e');oval(-9,-8,4,3,'#799aaa')
 },0,r)
}
function sleeve(n,A,E,B,j){
 let [top,skin]=designs[n]
 let long=[1,2,5].includes(n),bare=n===4
 let D=blend(A,E,long?1:n===3?.96:.5)
 function stroke(P,Q,col,w){line(...P,...Q,ink,w+6);line(...P,...Q,col,w)}
 boneStroke(A,E,B,ink,23);boneStroke(A,E,B,skin,16)
 if(!bare&&!long)stroke(A,D,top,31)
 if(n===2){line(...A,...blend(A,E,.26),'#72b3e6',31);line(...blend(A,E,.3),...blend(A,E,.5),'white',29)}
 if(n===3){at(...A,()=>{for(let y of [6,30,54])box(-15,y,30,10,'#61202daa');box(-8,-4,9,78,'#46132970')},Math.atan2(E[1]-A[1],E[0]-A[0])-pi/2)}
 if(n===6){flora(...D,.8);line(...blend(E,B,.75),...blend(E,B,.8),gold,21)}
 if(long){let wrist=blend(E,B,.76);boneStroke(A,E,wrist,ink,32);boneStroke(A,E,wrist,top,25);if(n===2){line(...A,...blend(A,E,.26),'#72b3e6',31);line(...blend(A,E,.3),...blend(A,E,.5),'white',29)};if(n===5)line(...blend(E,B,.57),...wrist,gold,21)}
 if(n===7||n===3||female(n))line(...blend(E,B,.69),...blend(E,B,.78),female(n)?(n===4?silver:gold):ink,22)
}
function legWear(n,A,K,B){
 let [,skin,,pants]=designs[n],short=n===7||n===1,jeans=n===2||n===3
 boneStroke(A,K,B,skin,16)
 if(short||jeans){
 let end=blend(A,K,short?.8:1)
 line(...A,...end,ink,38);line(...A,...end,pants,31)
 if(jeans){line(...K,...B,ink,29);line(...K,...B,pants,22)}
 if(n===1)at(...A,()=>{
 for(let j=0;j<8;j++)at(0,10+j*9,()=>path('M-15 -4 L-4 -2 L1 -5 L15 -1 L14 3 L4 2 L0 5 L-10 1 L-15 3Z',['#686c73','#d8dada','#777c84','#e9e7db'][j%4]),0,j%2?-1:1,1)
 },Math.atan2(K[1]-A[1],K[0]-A[0])-pi/2)
 if(n!==2)at(...blend(A,K,.58),()=>box(-12,-12,24,23,pants,4,ink,2),Math.atan2(K[1]-A[1],K[0]-A[0])-pi/2)
 }
}
function wardrobe(n,p){
 let [top,skin,h,pants]=designs[n],back=p.turn===2
 let body='M-48 1 L-53 -103 Q-53 -139 0 -141 Q54 -137 52 -101 L49 1 Q7 13 -48 1Z'
 path(body,top,ink,5)
 c.save();c.clip(new Path2D(body))
 if(n===2){box(-60,-153,120,61,'#73b3e5');box(-60,-92,120,24,'#fafafa')}
 if(n===3){
 for(let i=-60;i<60;i+=24)box(i,-155,11,165,'#43142075')
 for(let i=-139;i<0;i+=24)box(-60,i,120,10,'#43142075')
 if(!back){path('M-31 -131 L0 -80 L30 -133 L0 -150Z',cream,ink,3);for(let y=-74;y<0;y+=19)oval(2,y,2,2,cream)}
 }
 if(n===4){path('M-64 -150 H60 L-55 -62Z','#fefbf6');line(-53,-62,53,-133,silver,7)}
 if(n===6){for(let x=-44;x<=46;x+=29)for(let y=-114;y<0;y+=31)flora(x,y,.9)}
 path('M-52 -100 Q-26 -13 53 -20 L52 9 H-52Z','#26203825')
 c.restore()
 if(female(n)){
 let seated=p.sit===1
 if(seated){
 let L=n===6?21:n===5?62:78
 let cloth='M-44 -30 L44 -30 Q109 -28 123 -8 L133 '+L+' Q86 '+(L+14)+' 32 '+L+' L-40 12Z'
 path(cloth,top,ink,5)
 c.save();c.clip(new Path2D(cloth))
 if(n===6){for(let x=-32;x<=132;x+=25)for(let y=-15;y<=L;y+=23)flora(x,y,.83)}
 else{
 for(let k=0;k<4;k++)path('M-32 -20 Q'+(25+25*k)+' -19 '+(43+k*26)+' '+L,null,'#18152047',5)
 for(let dy of [1,8,13])path('M31 '+(L-dy)+' q52 12 102 0',null,n===5?gold:silver,3)
 if(n===4){line(-32,3,48,-108,silver,6);for(let x of [36,69,101])at(x,20,()=>box(-4,-4,8,8,null,1,silver,2),.78)}
 }
 c.restore()
 }else{
 let length=(n===6?83:n===5?134:152)-(p.sit||0)*75
 let hem='M-45 -31 Q-66 0 -81 '+length+' Q0 '+(length+25)+' 81 '+length+' Q65 0 45 -31Z'
 path(hem,top,ink,5);c.save();c.clip(new Path2D(hem))
 for(let j=-2;j<=2;j++)line(j*17,-29,j*28,length+8,'#27132229',5)
 if(n===6)for(let x=-64;x<=64;x+=29)for(let y=-15;y<length;y+=28)flora(x,y,.88)
 else for(let dy of [0,9,17])path('M-84 '+(length-dy)+' q84 22 168 0',null,n===5?gold:silver,dy===9?5:2)
 c.restore()
 if(n===4){line(-66,80,49,-110,silver,7);for(let y of [-18,37,91])for(let x of [-27,30])at(x,y,()=>box(-4,-4,8,8,null,1,silver,2),.78)}
 }
 line(-44,-30,45,-30,n===6?silver:ink,6)
 if(n===6&&!back){path('M0 -30 Q-42 -56 -25 -17 L0 -30 Q43 -55 25 -17Z M0 -30 L-12 7 M0 -30 L12 7',cream,ink,3)}
 }
 if((n===7||n===3)){
 let side=back?-1:1
 line(41*side,-120,-51*side,16,ink,11)
 box(-70*side-2+(side<0?-35:0),-11,n===7?32:44,56,'#34343c',7,ink,4)
 if(!back)line(-61,-1,-48,-1,'#888997',3)
 }
 if(n===6){
 if(back)box(-50,-139,100,146,'#42404a',20,ink,5)
 else for(let j of [-1,1]){line(j*35,-118,j*44,-35,'#3d3c48',12);oval(j*28,-100,14,23,cream,ink,3);oval(j*29,-99,7,15,null,'#c2ac92',2)}
 }
 if(!back&&(n===1||n===3||n===5)){
 path(n===5?'M-32 -123 Q0 -74 32 -123':'M-41 -150 Q0 34 41 -150',null,n===5?gold:n===3?cream:'#62636a',4)
 if(n===5)oval(0,-99,7,7,gold);if(n===1)oval(0,-58,5,5,'#9b9ea4',ink,2)
 }
}
