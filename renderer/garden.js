// Original layered riverbank. All motion is a pure function of frame.
window.Garden=(()=>{
const brown='#553238',sun='#ffde70'
function wash(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function leaf(x,y,size,angle,color){
 at(x,y,()=>{path('M0 0Q-25 -32 4 -66Q26 -27 0 0',color)
 path('M0 0Q-2 -28 4 -56',null,'#fff4a749',2)},angle,size)
}
function flower(x,y,r,hue){
 at(x,y,()=>{for(let j=0;j<10;j++)at(0,0,()=>oval(0,-17,7,15,j%2?hue:'#ffbb3c'),j*.6283)
 oval(0,0,12,12,'#924229');for(let j=0;j<8;j++)oval(7*sin(j*.785),7*Math.cos(j*.785),1.5,1.5,sun)},0,r)
}
function cloud(x,y,s){
 at(x,y,()=>path('M-130 0 Q-115 -30 -76 -25 C-62 -90 -5 -76 13 -43 Q55 -69 79 -22 Q115 -25 133 0 Q40 10 -130 0','#fffae4cc'),0,s)
}
function tree(x,y,s,t){
 at(x,y,()=>{
 path('M-122 40 Q-32 -13 -45 -170 L-95 -355 Q-35 -310 -28 -273 Q-25 -425 48 -537 Q7 -311 32 -234 L174 -395 Q164 -292 33 -182 Q13 -38 134 32 Q49 15 35 27 L52 48 Q-5 19 -122 40',wash(-420,430,'#a85e41','#623834','#432d36'))
 path('M-75 15 Q-4 -11 -26 -169 M-12 -181 Q42 -233 113 -314 M-6 -68Q26 -44 30 9',null,'#bd75524d',9)
 for(let i=0;i<56;i++){
 const u=i*2.4,x=180*sin(u),y=-506+104*Math.cos(u)+42*sin(i*7)
 oval(x,y,92+i%21,81,['#126462','#1b7660','#489952','#88b649'][i%4])
 }
 for(let i=0;i<48;i++)leaf(246*sin(i*31),-383+52*sin(i*73),.64+.2*sin(i),2.4+sin(i*9)+.12*sin(t+i),['#509850','#9dc651','#21775b'][i%3])
 },0,s<0?s:s,Math.abs(s))
}
function landscape(t,pan,env){
 box(-1600,-900,4600,1800,wash(-100,550,'#52baca','#ffeab5'))
 at(pan,0,()=>{
 for(let j=0;j<6;j++)cloud(-230+j*320+t*4,90+74*sin(j*8),.65+.35*sin(j*19))
 oval(940,134,65,65,'#fff5b7')
 for(let k=0;k<3;k++){
 let d='M-900 500'
 for(let x=-900;x<2400;x+=260)d+=' q130 '+(-130+50*sin(x+k))+' 260 0'
 at(0,-193+50*k,()=>path(d+'v300h-3500Z',['#a2cec0','#77b4a4','#5a9583'][k]))
 }
 for(let j=0;j<66;j++)oval(j*34-480,359,39,25+47*Math.abs(sin(j*78)),['#437d65','#73a054','#95b752'][j%3])
 if(env.birds)for(let j=0;j<4;j++)at(190+t*29+j*50,128-32*sin(j*7+t*.5),()=>{let h=-11*sin(t*5+j);path('M-16 '+h+'Q-6 -6 0 3 Q6 -6 16 '+h,null,'#39606a',3)})
 })
 box(-900,365,3000,300,wash(365,180,'#5ab7b0','#ade5c9'))
 if(env.water)for(let i=0;i<95;i++){let x=i*23-420+12*sin(i*8+t),y=374+(i*73)%130;line(x,y,x+18+20*sin(i),y,'#fff7d38f',2+i%3)}
 path('M-900 426 Q200 484 645 468 T2100 434 V1300 H-900Z',wash(460,320,'#aecb59','#819e39','#396644'))
 path('M-700 550 Q300 485 750 507 T2100 499 L2100 698 Q702 593 -700 687Z',wash(510,150,'#f8dc96','#deb06a'))
 for(let i=0;i<180;i++)oval(-250+i*10,545+64*sin(i*79),3+i%9,1+i%2,i%2?'#ffefb169':'#bd814342')
 if(env.trees){tree(80,525,1.12,t);tree(1195,500,-1.08,t)}
 for(let i=0;i<50;i++)leaf(10+i*26,495+9*sin(i*15),.33+.3*Math.abs(sin(i)),sin(i*5)+.12*sin(t+i),'#5e963f')
 for(let i=0;i<14;i++)flower(97+i*79,485+5*sin(i*9),.22,'#fff8cc')
}
function foreground(t,env){
 for(let j=0;j<78;j++)leaf(j*22-190,765+24*sin(j),1.4+.62*sin(j*73),sin(j*7)+.065*sin(t+j),['#174f47','#237056','#599744'][j%3])
 for(let i=0;i<18;i++)flower(i*88-50,705+38*sin(i*8),.5,'#fff6cb')
 if(env.dust)for(let i=0;i<40;i++)oval((i*47+t*6)%1380-50,360+260*sin(i*46+t*.27),1+i%3,1+i%3,'#fffbad9c')
 if(env.rain)for(let i=0;i<135;i++)line(i*11,(i*57+t*460)%740,i*11-6,(i*57+t*460)%740+20,'#efffff90',2)
 if(env.fire)for(let i=0;i<6;i++)oval(960+10*i,564,14,25+15*sin(t*9+i),i%2?sun:'#fc8227')
 if(env.curtains)for(let i=0;i<7;i++)path('M'+i*15+' 0q'+(25*sin(t+i*.1))+' 200 0 480',null,i%2?'#af5356':'#d66d5b',19)
}
function pot(x,y,a){
 at(x,y,()=>{
 for(const j of [-1,1])oval(j*36,-3,14,15,null,'#7d3831',8)
 path('M-26 -39Q-21 -28 -39 -14Q-54 11 -25 36Q0 43 25 36Q54 11 39 -14Q21 -28 26 -39Z',wash(-39,81,'#f09351','#d45a32','#903d30'),brown,4)
 path('M-41 -5 Q0 6 41 -5 M-40 10 Q0 21 40 10',null,sun,4)
 for(let i=-3;i<=3;i++)oval(i*10,7-i*i*.53,2.4,2.4,cream)
 oval(0,-39,32,9,'#673534','#e88747',6);oval(-26,-16,5,8,'#ffbb76')
 },a)
}
function plant(grow,t){
 const x=280,y=565,dx=-48*(1-grow)+4*sin(t*2),h=62+85*grow
 oval(x,y,69,11,'#68332233')
 at(x,y,()=>{path('M0 0 Q15 -95 '+dx+' '+(-h),null,'#386036',9)
 for(let j of [-1,1])leaf(4,-38,.83+grow*.3,j*(2.2-grow*1.35),grow>.5?'#438846':'#978536')
 flower(dx,-h,.22+grow*1.16,sun)})
}
return {landscape,foreground,pot,plant,flower,wash}
})()

