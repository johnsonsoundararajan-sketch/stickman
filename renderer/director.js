const lines=[['மச்சான்,','புராஜெக்ட் முடிச்சிட்டேன்!'],['அது உன் லேப்டாப்பா?'],['அய்யோ!','இது உன்னோடதா?']]
function evaluateFrame(frame){
 const t=frame/30,w=walk(t),stride=stridePose(w)
 const [greet,project,finish,question,owner,laptop,alarm,thisOne,yours]=window.beats??[2.38,3.2,3.78,4.97,5.31,5.47,7.38,8.04,8.36]
 const {weight:brag,anticipate,target,lean}=acting.present(t,project,[119,-264])
 const touch=acting.indicate(t,laptop,[53,-131],[123,-264]),tap=touch.weight
 const {coil,jump:shock,raise,eyes}=acting.recoil(t,alarm)
 const {shy,scratch,avert}=acting.recover(t,yours)
 const look=hold(t,laptop+.08,laptop+.43,alarm-.37,alarm-.13)
 const glance=hold(t,laptop-.08,laptop+.06,alarm-.49,alarm-.3)
 const nod=hold(t,finish-.03,finish+.14,finish+.14,finish+.38)
 const breath=sin(t*2.35)*(1-w.effort)
 let bob=w.bob+breath+5*coil-3*shock+4*shy+2*nod
 let shift=w.lean+lean+12*look-28*shock-9*raise+8*shy
 let hands=stride.hands
 hands[1]=blend(hands[1],[58,-196],anticipate)
 hands[1]=blend(hands[1],target,brag)
 hands[1]=blend(hands[1],[122+shift,-325+14*shock],raise)
 hands[0]=blend(hands[0],[-110+shift,-301],raise)
 hands[0]=blend(hands[0],[-87+5*scratch,-380-12*scratch],shy)
 let face=acting.reaction('smile','smirk',brag)
 face=blend(face,expressions.confused,look)
 face=blend(face,expressions.surprise,eyes)
 face=blend(face,expressions.embarrassed,shy)
 let john={...stride,bend:1-2*step(t,alarm-.47,alarm-.19),bob,lean:shift,hands,face,
  wrist:[stride.wrist[0]+2.7*raise+3.25*shy, stride.wrist[1]-1.72*brag-2.77*raise],
  open:[raise*.9+shy*.4,brag*.96+raise],browLift:5*nod-5*coil,
  tilt:w.tilt-.096*brag+.095*nod+.18*look-.18*shock+.14*shy+.025*scratch,
  turn:stride.turn-.32*avert+.1*look,gaze:.87-1.66*avert,down:.3+.67*glance+.48*avert,
  blink:blink(t,[1.42,greet-.15,4.72,alarm-.29,yours+.25,9.78]),stretch:1+.04*shock-.032*coil-.018*shy,blush:shy>.35}
 let turn=step(t,question-.25,question+.11),listen=step(t,greet-.18,greet+.04)
 let doubt=step(t,finish-.22,finish+.54),dry=step(t,alarm+.1,alarm+.58)
 let siva={sit:1,lean:8*tap-3*dry,tilt:.115-.19*turn-.08*tap+.06*dry,
 bend:1,hands:[[-20,-119],touch.hand],point:touch.point,wrist:[.22,-.56*(1-tap)],browLift:-4*hold(t,owner-.14,owner+.01,owner+.11,owner+.34),
 face:blend(acting.reaction('neutral','skeptical',doubt),expressions.sarcastic,dry),
 turn:.31+.37*turn,blink:blink(t,[.8,greet-.18,question-.17,6.34,9.33]),down:1-1.65*listen+1.27*hold(t,laptop-.27,laptop-.06,laptop+.24,laptop+.41),gaze:.93}
 let speaker=t<2.2||t>=9.2?-1:t<4.8?0:t<7.2?1:2
 const cue=window.track?.[frame]||0
 if(speaker>=0){
 const actor=speaker===1?siva:john
 actor.m=cue;actor.jaw=window.jaws?.[frame]??1
 }
 return {scene:'lab-01',t,x:w.x,john,siva,speaker,tap,shock}
}
function foreground(){
 box(-2000,243,4000,510,'#293951')
 box(-2000,226,4000,24,'#526579',6)
 for(let x of [-90,719]){
 at(x,222,()=>{
 box(-94,-112,210,113,'#2b384b',10,ink)
 box(-78,-94,117,78,'#457278',7,ink)
 path('M-70 -56 q13 -54 25 0 t25 0 t25 0 t25 0',null,'#89e1c8',4)
 for(let y of [-80,-38])oval(77,y,15,15,'#deb478',ink,3)
 })
 }
}
function draw(frame,depth=false,wide=false,hd=false){
 const state=evaluateFrame(frame),{t,x,john,siva,speaker,shock}=state
 const W=wide?1280:720,H=wide?720:1280,r=hd?1.5:1
 reset(W*r,H*r);c.scale(r,r)
 let {cx,cy,zoom,shot}=camera(t,wide)
 function layer(d,fn){let m=depth?d:1,z=1+(zoom-1)*m;at(W/2-(365+(cx-365)*m)*z,H/2-cy*z,fn,0,z)}
 layer(.52,()=>lab(t))
 layer(1,()=>{
 floor()
 groundLight(x,john.feet)
 chair();desk();at(550,0,()=>actor(2,siva),0,-1,1)
 at(x,0,()=>actor(0,john))
 if(shock>.22)at(x+john.lean,-420,()=>{for(let j of [-1,0,1])line(104,-77+j*30,104+42*shock,-94+j*49,'#ffbd46',9)})
 if(john.blush)at(x-94,-474+8*shameDrop(t),()=>path('M0 -15 Q-22 14 0 16 Q21 14 0 -15','#77dcef',ink,4))
 })
 if(!depth&&!wide)layer(1,()=>{box(-1600,267,3300,610,'#3d5465');box(-1600,261,3300,16,'#8f6855')})
 if(depth){
 let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ffdb8050');g.addColorStop(.55,'#fff0ab00');g.addColorStop(1,'#50396838');box(0,0,W,H,g)
 layer(1.48,foreground)
 }
 if(speaker>=0){
 let rows=wide?[lines[speaker].join(' ')]:lines[speaker],y=wide?622:1030
 c.font='bold 34px "Nirmala UI"'
 let w=Math.min(W-36,Math.max(...rows.map(s=>c.measureText(s).width))+68)
 box((W-w)/2,y,w,rows.length*49+29,ink,20)
 box((W-w)/2+12,y+14,6,rows.length*49,speaker===1?'#83ddda':'#ff9c4f',3)
 rows.forEach((s,i)=>label(s,W/2+5,y+48+i*49,34,cream))
 }
 return {...state,shot,zoom,cx,cy,W,H}
}
const shameDrop=t=>step(t,8.9,9.5)
window.DirectorTimeline={evaluateFrame,setTime:t=>draw(Math.max(0,Math.min(299,Math.round(t*30))),!!window.depthMode)}






