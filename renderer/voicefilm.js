// Absolute frames and clip-local word landmarks drive the existing rig.
function voiceFrame(timeline,f){
 const rows=timeline.entries
 const k=rows.findLastIndex(r=>r.startFrame-5<=f), i=Math.max(k,0), r=rows[i]
 const xs={ram:-330,john:-40,aari:440,siva:735,priyanka:1030}
 const pair={john:'ram',ram:i>5?'siva':'john',aari:'john',siva:'priyanka',priyanka:'siva'}
 const t=f-r.startFrame, buzz=t+r.startFrame-r.buzzFrame
 const reaction=Number.isFinite(buzz)?step(buzz,1,8):0
 const focus=r.words.find(w=>w.text.includes(r.emphasis))||r.words.at(-1)
 const beat=30*focus.start, end=r.last
 const accent=hold(t,beat-7,beat+2,beat+4,beat+15)
 const wide=i===0||i===7||i===9||i===6&&t>end-2
 const [cx,z]=wide?[350,.762]:i<=2?[-105,1.50]:i<=4?[200,1.63]:[883,1.92]
 reset(1920,1080);c.scale(1.5,1.5)
 at(640-z*cx,wide?580:60+z*550,()=>{
 lab();floor()
 at(200,0,()=>{
 const live=buzz>=0&&buzz<8, light=live?'#ff4241':'#76e2ba'
 for(let x of [-77,77])box(x-8,-190,16,190,'#36435a',4,ink,3)
 box(-114,-212,228,26,'#d48755',6,ink)
 box(-93,-338,186,125,'#37445d',14,ink)
 box(-79,-323,158,57,'#162738',9)
 path('M-67 -295h34l13 -15 18 32 17 -25 12 8h40',null,light,4)
 label('TRUTH',-23,-232,21,cream);oval(50,-240,13,13,light,ink,3)
 if(live){oval(0,-354,27,22,light,ink);for(let j=-1;j<=1;j++)line(j*31,-390,j*50,-419,ink,7)}
 else oval(0,-352,24,17,'#ab454b',ink)
 })

 for(const [id,x] of Object.entries(xs)){
 const speaking=id===r.actor, dir=Math.sign(xs[speaking?pair[id]:r.actor]-x)
 const facing=speaking&&[0,3,9].includes(i)?Math.sign(200-x):dir
 const w=hold(t,-5,Math.min(beat+3,14),end-6,end+7)
 const g=speaking?w:0, nod=speaking?accent:hold(t,beat+4,beat+10,beat+12,beat+21)
 const expr=speaking?r.face:(i===9||i===8&&t>beat+20?'grin':pair[r.actor]===id?'confused':'neutral')
 const face=blend(expressions.neutral,expressions[expr],speaking?step(t,-5,3):step(t,0,14))
 const p=speaking?motions[r.pose](clamp((t+4)/(end+8))):{}
 let hands=p.hands||[[-69,-152],[76,-154]]
 if(id==="siva")hands=hands.map(([x,y])=>[x*.84,y]);if(facing<0)hands=hands.slice().reverse().map(([a,b])=>[-a,b])
 const [m,jaw]=speaking?r.frames[t]||[0,0]:[0,0]
 const idx=roster.findIndex(v=>v.id===id)
 const look=mix(facing,Math.sign(200-x),reaction)
 const hit=reaction*hold(buzz,0,5,8,16)
 const state={face:blend(face,speaking?expressions.embarrassed:expressions.surprise,reaction),m,jaw,
 next:speaking?r.frames[t+1]?.[0]:0,turn:.54*look,gaze:.87*look,down:reaction,blush:speaking&&reaction>.4,
 tilt:dir*(.045+.066*nod-.14*hit+(p.tilt||0)*g),lean:dir*(g*7+nod*3-hit*13),
 bob:2*nod+4*hit,browLift:-6*accent*g-7*hit,blink:blink(f/30,[1.2+idx*.49,5.6+idx*.65,10.5+idx*.39,14.3+idx*.83,20+idx*.44,25+idx*.81]),
 hands:hands.map((h,j)=>blend([j?76:-69,-153],h,g)),open:[g*.8,g*.8],point:p.point&&g>.65,wrist:[1.38*g*(r.pose==="shrug"||facing<0),-1.38*g*(r.pose==="shrug"||facing>0)]}
 if(state.m&&(!speaking||t<r.first||t>end))throw Error('Speech gate')
 oval(x,0,97,14,'#50353130');at(x,0,()=>actor(idx,state))
 }
 },0,z)
 if(t>=0&&t<r.frames.length+3){
 const sub=r.text
 let sz=32
 do{c.font='bold '+sz+'px "Nirmala UI", Arial';sz--}while(c.measureText(sub).width>1140)
 box(600-c.measureText(sub).width/2,606,c.measureText(sub).width+80,89,'#152237f5',19)
 label(cast[roster.findIndex(v=>v.id===r.actor)].toUpperCase(),640,632,18,'#8febcf')
 label(sub,640,673,sz+1,'white')
 }
}


