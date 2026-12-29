const c=art.getContext('2d'), ink='#202034',cream='#fff5dd',hair='#292338',sin=Math.sin,pi=Math.PI
const cast=Object.freeze(roster.map(v=>v.name))
function paint(fill,edge,w=5){
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function path(d,f,e,w){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(e){c.strokeStyle=e;c.lineWidth=w;c.stroke(p)}}
function oval(x,y,a,b,f,e,w){c.beginPath();c.ellipse(x,y,a,b,0,0,7);paint(f,e,w)}
function box(x,y,w,h,f,r=0,e,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,e,l)}
function line(x,y,u,v,f=ink,w=5){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,f,w)}
function label(s,x,y,size,f=ink){c.font='bold '+size+'px "Nirmala UI", Arial';c.fillStyle=f;c.textAlign='center';c.fillText(s,x,y)}
function at(x,y,fn,a=0,s=1,h=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,h);fn();c.restore()}
function reset(w,h){if(art.width!==w||art.height!==h){art.width=w;art.height=h}c.resetTransform();c.lineCap=c.lineJoin='round';box(0,0,w,h,'#fff4da')}
const mix=(a,b,k)=>a+(b-a)*k,blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
const expressions={neutral:[0,0,1,0],smile:[-3,0,1,11],grin:[-6,-3,.68,16],smirk:[-7,5,.8,8],confused:[-5,18,1.04,-8],surprise:[-16,-1,1.34,-4],skeptical:[-8,12,.72,0],disappointed:[6,5,.8,-7],angry:[5,-10,.77,-8],embarrassed:[-2,11,.8,6],laughter:[-6,-3,.08,16],sarcastic:[-4,14,.64,10],thinking:[-8,3,.9,-2]}
const mouths=['rest','MBP','A','EI','OU','FV','L','small','smile']
function mouth(m,arc=0,next=0){
 if(!m||m===1||m===8){c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,m===8?16:arc,17,-2);paint(null,ink,m===1?7:5);return}
 const dims=[[0],[0],[16,15],[19,7],[9,13],[16,5],[14,10],[10,6]];let [w,h]=dims[m]; if(next>1&&next<8)[w,h]=blend(dims[m],dims[next],.28)
 oval(0,0,w,h,'#562339',ink,3);c.save();c.clip()
 if(m!==4)box(-w,-h,2*w,m===5?7:5,cream)
 if(m!==5)oval(2,h,12,m===6?13:h*.54,'#ff8182')
 c.restore()
}
function head(i,p){
 let n=roster[i].sheet,skin=designs[n][1],q=p.turn??.56,[b,d,o,a]=p.face||expressions.smile
 oval(0,-5,89,94,q===2?designs[n][2]:skin,ink,6)
 if(q!==2){
 oval(-85+17*q,3,14,17,skin,ink,4)
 beard(n,q)
 at(36*q,0,()=>{
 for(let j of [-1,1]){
 if(q===1&&j===1)continue
 let x=q===1?15:32*j
 at(x,3,()=>{
 let h=Math.min(1.17,(p.lids??o))*(1-(p.blink||0))
 if(h<.13)path('M-14 2 Q0 -7 14 2',null,ink,5)
 else {oval(0,0,18,22*h,'#fffbec',ink,3);oval(7*(p.gaze??q),6*(p.down||0)*h,8,14*h,ink);oval(7*(p.gaze??q)+2,-5*h,2.7,3*h,'white')}
 if(n===7)box(-24,-26,48,50,null,16,ink,4)
 at(0,-32+b+(p.browLift||0)+j*d*.61,()=>path('M-14 1 Q0 -4 14 0',null,ink,6),j*d*.032)
 if(p.blush)for(let k=0;k<3;k++)line(-9+7*k,29,-6+7*k,24,'#c65244',3)
 })
 }
 if((n===7)&&q!==1)line(-8,-5,8,-5)
 const m=p.m??(p.face===expressions.laughter?2:0)
 const aperture=m>1&&m!==8?.55+.48*(p.jaw??1):1
 at(q===1?6:0,51,()=>mouth(m,a,p.next),a===10?-.16:0,1,aperture)
 })
 }
 fringe(n,q)
}
function limb(A,B,l,side,width=17){
 let x=B[0]-A[0],y=B[1]-A[1],r=Math.hypot(x,y)
 if(!(r>0&&r<=2*l+.001))throw Error('unreachable '+JSON.stringify({A,B,r,l}))
 let h=side*Math.sqrt(Math.max(0,l*l-r*r/4))/r
 let J=[A[0]+x/2-y*h,A[1]+y/2+x*h]
 boneStroke(A,J,B,ink,width)
 return J
}
function actor(i,p={}){
 let sit=p.sit||0,y=-190+84*sit+(p.bob||0),x=p.lean||0,n=roster[i].sheet,skin=designs[n][1],joints={knees:[],elbows:[]}
 let feet=p.feet||[[-24+74*sit,-18],[32+76*sit,-18]]
 for(let j of [1,0]){
 // Far sole projects slightly higher; the ground anchor remains in world space.
 let [u,v]=feet[j],far=j===1&&p.effort!==undefined
 if(far)v-=4
 let hip=[(j?1:-1)*(p.hips??15)+(p.hipShift||0),y],knee=limb(hip,[u,v],88,(!j&&p.turn===0&&!sit)?1:-1,20)
 joints.knees[j]=knee
 legWear(n,hip,knee,[u,v])
 if(far)boneStroke(hip,knee,[u,v],'#28243f35',16)
 at(u,v,()=>{
 let sandal=n===1||n===4
 path('M-14 13 L-13 -5 Q-4 -13 9 -6 L27 1 Q38 4 35 14Z',sandal?skin:n===5?'#89253b':'#faf8ee',ink,3)
 box(-16,10,54,8,sandal?'#65503d':n===5?'#5f2433':cream,4,ink,3)
 if(sandal)path('M-9 9 L-6 -8 Q6 -11 18 0 L15 9Z',n===1?'#867653':'#77422b',ink,2)
 else line(8,-3,4,3,n===5?gold:'#9199a1',3)
 },p.roll?.[j]||0,far?.94:1)
 }
 at(x,y-226,()=>hairBack(n),p.tilt||0)
  let arms=p.hands?.slice()||[[-69,y+38-40*sit],[76,y+36-36*sit]]
 function arm(j){
 let A=[x+(j?38:-38),y-111],B=arms[j]
 let sign=(p.turn===0||p.turn===2)?(j?-1:1):(j?1:-1)
 if(!j&&p.nearOutside)sign=1
 // Blend through an extended elbow before changing the bend plane.
 if(!j&&p.bend!==undefined){
  let v=p.bend,r=Math.hypot(B[0]-A[0],B[1]-A[1])
  sign=v>0?1:-1
  B=blend(A,B,mix(157.999,r,v*v)/r)
  arms[j]=B
 }
 let E=limb(A,B,79,sign)
 joints.elbows[j]=E;sleeve(n,A,E,B,j)
 at(...B,()=>handShape(skin,j,p),p.wrist?.[j]||0, j?1:-1,1)
 }
 if(p.turn!==0&&p.turn!==2)arm(1)
 at(0,y,()=>{
 c.transform(p.turn===1?.7:1,0,-x/135,1,0,0)
 wardrobe(n,p)
 line(0,-152,0,-135,ink,31);line(0,-152,0,-135,skin,21)
 })
 let z=p.stretch||1
 at(x,y-226,()=>head(i,p),p.tilt||0,1/z,z)
 if(p.turn===0||p.turn===2)arm(1)
 arm(0)
 return {...joints,feet,hands:arms,head:[x,y-226]}
}
function sheet(i=-1){
 reset(i<0?2100:1500,740)
 for(let j=0;j<(i<0?7:5);j++)at(145+j*300,620,()=>{
 let n=i<0?j:i
 oval(0,0,97,12,'#e5ccae')
 actor(n,i<0?{turn:0}:{turn:[0,.56,1,2,.56][j],sit:j===4?1:0,face:expressions.neutral})
 label(i<0?cast[j]:['Front','Three quarter','Profile','Back','Sit'][j],0,60,26)
 })
 label('TRIPLE CIRCUIT    /    REFERENCE V1    •    '+(i<0?'CAST 01':cast[i]),i<0?1050:750,37,20)
}
function charts(id=0){
 reset(1500,1320)
 Object.entries(expressions).forEach(([s,f],i)=>at(125+250*(i%6),154+254*Math.floor(i/6),()=>{head(id,{face:f,turn:0});label(s,0,118,20)}))
 mouths.forEach((s,i)=>at(88+165*i,824,()=>{mouth(i);label(s,0,50,18)}))
 ;[[[-68,-180],[163,-280]],[[-70,-185],[164,-361]],[[-59,-213],[62,-210]],[[-166,-332],[167,-344]],[[-10,-394],[62,-199]]].forEach((hands,i)=>at(145+300*i,1272,()=>{actor(id,{hands,point:i===0});label(['Point','Explain','Hips','Shrug','Facepalm'][i],0,48,28)},0,.68))
}



