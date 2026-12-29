const Cinema=(()=>{
// Intent rules apply to any speaker. Word boundaries from the actual voice drive accents.
const intentRules=[
 ['call',/போன்ல கேக்க|அண்ணே.*மாணவரா|on the phone|calling now/,/அண்ணே|phone|calling/],
 ['sip',/டீ வாங்கி|டீ.*குடி|தேநீர்.*குடி|tea break|sip|drink tea/,/குடி|sip|drink/],
 ['order',/ஆர்டர்|சாப்பாடு சொல்லி|order.*(?:food|meal|lunch)/,/ஆர்டர்|சொல்லி|order/],
 ['deny',/பணம்.*இல்ல|not.*(?:payment|paid)|மாதிரியா/,/இல்ல|not|மாதிரியா/],
 ['claim',/என்னோடது|mine\b|my share/,/என்னோடது|mine|share/],
 ['check',/வங்கி.*கணக்|bank account|check.*balance/,/திறந்|check|open/],
 ['balance',/இருப்பு|balance/,/இருப்பு|balance/],
 ['receipt',/ரசீ|receipt|invoice|பில் வந்த|பில்லுல|பில்லும்/,/மாதிரி|sample|receipt|ரசீ|பில்/],
 ['pay',/ரூபாய் அனுப்|பணம் அனுப்|பில்.*கட்டு|பணம் கட்ட|pay(?:ing)? (?:the )?bill|sent.*money/,/அனுப்|கட்டு|pay|sent/],
 ['inspect',/செய்தியைக் காட்டு|முழுசா.*படி|read.*(?:message|carefully)/,/படி|read/],
 ['notice',/செய்தி வந்த|notification|message arrived|கீழே தொகை/,/செய்தி|notification|message|தொகை/],
 ['chuckle',/ஹா ஹா|சிரிச்சு|laugh|haha/,/ஹா|சிரிச்|laugh|haha/],
 ['recoil',/ஐயய்யோ|அடடா|what!|அய்யோ/,/ஐயய்யோ|அடடா|what|அய்யோ/]]
const phoneActs=new Set(['order','balance','receipt','pay','notice'])
const styleById={john:[1.12,3],ram:[.71,8],siva:[1.27,2],aari:[1,6],priyanka:[.92,4]}
function amount(text){
 const digits=text.match(/(?:₹|rs\.?)\s*([\d,]+)|([\d,]+)\s*(?:ரூ|rupees)/i)
 if(digits)return digits[1]||digits[2]
 for(const [name,value] of Object.entries({'பதினஞ்சாயிரம்':'15,000','பதினைந்தாயிரம்':'15,000','முப்பத்தேழு':'37','இருபது':'20','ஐம்பது':'50','நூறு':'100'}))if(text.includes(name))return value
}
function direct(row,r,prev){
 const text=r.text.toLowerCase(),words=r.words||[]
 const rule=intentRules.find(([,rx])=>rx.test(text))
 const key=rule?.[0]||row.action
 row.intent=key
 const word=rule&&words.find(w=>rule[2].test(w.text.toLowerCase()))
 row.hit=word?Math.round(word.start*30):row.beat
 row.amount=amount(text)
 row.ta=/[஀-௿]/.test(text)
 row.sample=/மாதிரி|sample|demo/i.test(text)
 row.salary=/சம்பள|salary/.test(text)
 row.variant=(prev?.variant+1||0)%3
 if(row.action==='sit'&&phoneActs.has(key)){row.prop='phone';return}
 if(row.action==='sit'&&key==='inspect'){row.receiverPhone=true;row.shot='medium';return}
 if(['walk','run','give','door','sit','stand','type'].includes(row.action))return
 if(key==='call'){row.action='phone';row.prop='phone';row.face='confused';row.shot='medium'}
 else if(phoneActs.has(key)){
  row.prop='phone';row.action='phone';row.shot=key==='balance'?'reaction':'medium'
  row.face=key==='balance'?'confused':'thinking'
  row.insert=key
 }else if(key==='sip'){row.action='drink';row.prop='cup';row.shot='medium'}
 else if(key==='chuckle'){row.action='laugh';row.face='grin';row.shot='close'}
 else if(key==='recoil'){row.action='shock';row.face='surprise';row.shot='reaction'}
 else if(['inspect','check','claim','deny'].includes(key)){
  row.action='explain';delete row.prop
  row.shot=({check:'wide',claim:'close',inspect:'medium',deny:'reaction'})[key]
  row.face=({check:'confused',claim:'smirk',inspect:'skeptical',deny:'sarcastic'})[key]
  if(key==='check'||key==='inspect')row.receiverPhone=true
 }
 row.reaction=({balance:'surprise',receipt:'confused',claim:'skeptical',deny:'embarrassed',check:'thinking',inspect:'thinking'})[key]||row.reaction
}
function perform(p,s,r,n,speaker){
 const [energy,delay]=styleById[speaker?s.id:s.other]||[1,4]
 const k=s.intent,d=n-s.hit-(speaker?0:delay),y=-301+84*p.sit+p.bob
 const hit=hold(d,-10,2,10,27),after=hold(d,3,15,27,44)
 const settle=hold(n,-5,10,r.last-8,r.last+6)
 const lean=energy*(9*hit-3*after-4*hold(d,-18,-10,-8,0))
 if(s.action==='give'||s.shot==='tracking'||!k)return
 if(!speaker){
  p.lean+=lean*.7;p.tilt+=.065*after-.06*hit
  if(s.receiverPhone){
   const lift=step(n,7,32)
   p.hands[1]=[135, y+48-79*lift];p.down=lift;p.gaze=.45
   p.tilt+=.11*lift
  }else if(s.reaction==='thinking'||s.reaction==='skeptical'){
   const ponder=hold(d,-2,16,29,52)
   p.hands[1]=blend(p.hands[1],[73,y-26],ponder);p.wrist[1]=-2.3*ponder
  }
  return
 }
 p.lean+=lean;p.tilt+=energy*(.055*hit-.033*after)
 p.browLift-=5*hit
 if(k==='sip'&&s.prop==='cup'){
  const h=hold(d,-17,0,11,27)
  p.hands[1]=blend([99,y+68],[p.lean+38,y-36],h)
  p.tilt-=.095*h;p.down=.7*h
 }else if(phoneActs.has(k)&&s.prop==='phone'){
  const lift=hold(n,-9,15,r.last-4,r.last+13),tap=hold(d,-18,-6,-2,9)
  p.hands[1]=[123+6*after,y+34-76*lift+9*hit]
  p.nearOutside=true;p.hands[0]=blend([18,y+82],[111,y-39],tap)
  p.wrist[0]=1.55*tap;p.wrist[1]=-.38*lift
  p.gaze=.45+.48*after;p.down=lift*(1-after);p.tilt+=.13*lift-.18*after
  if(k==='balance'||s.sample){
   p.face=blend(p.face,expressions.surprise,hit)
   p.lean-=24*hit;p.browLift-=9*hit
   p.face=blend(p.face,expressions.embarrassed,after)
   p.blush=after>.45
  }
 }else if(['check','inspect','claim','deny'].includes(k)){
  const chest=k==='claim',stop=k==='deny',ask=k==='check'
  const a=hold(d,-13,1,14,35)
  const target=chest?[22,y+27]:stop?[123,y-24]:[171,y+(ask?23:-6)]
  p.hands[1]=blend([82,y+88],target,a)
  p.wrist[1]=(chest?2.4:stop?-2.9:-.18)*a
  p.point=(!stop&&!chest)?a:0;p.open[1]=stop?a:0
  p.hands[0]=blend([-77,y+88],stop?[-126,y+32]:[-82,y+19],after)
  p.gaze=chest?.91:.76;p.down=ask?.6*a:0
  if(chest){
   // Move from pointing to self to an open palm on the second clause.
   const respond=hold(n,r.last*.53,r.last*.69,r.last*.8,r.last*.96)
   p.hands[1]=blend([86,y+84-17*after],[150,y-2],respond)
   p.wrist[1]=-.2-1.52*respond;p.open[1]=respond
   p.turn+=.14*respond;p.tilt+=.07*respond;p.lean+=12*respond
   p.nearOutside=true;p.hands[0]=blend([18,y+84],[8,y+22],a);p.wrist[0]=-.9-1.6*a
   p.lean+=8*a;p.tilt-=.08*a
  }
  if(stop)p.turn+=.29*sin(d*.26)*a
 }else if(!s.prop&&['query','explain','listen'].includes(s.action)){
  const shape=(s.variant+Object.keys(styleById).indexOf(s.id))%3
  p.hands[0]=blend(p.hands[0],[[-110,y-6],[-72,y+41],[-33,y+13]][shape],hit)
  p.wrist[0]=[1.8,.4,2.4][shape]*hit
  p.hands[1][1]-=after*20*energy
 }else if(s.action==='laugh'){
  const pulse=settle*Math.sin(n*.43)
  p.lean+=9*pulse;p.tilt-=.1*settle;p.hands[0]=[-23,y+48+6*pulse]
 }
}
// Screen close-ups occupy the negative space above the actors.
function panel(s,r,n,W,H){
 if(!s.insert)return
 const receipt=s.insert==='receipt',wait=receipt?6:s.hit-9
 const fade=hold(n,wait-5,wait+6,r.last-7,r.last+3)
 if(!fade)return
 const ta=s.ta,en=(a,b)=>ta?a:b
 const title=({balance:en('கணக்கு இருப்பு','Balance'),order:en('உணவு ஆர்டர்','Food order'),pay:en('பணம் அனுப்புதல்','Payment'),receipt:s.salary?en('மாதச் சம்பளம்','Monthly salary'):en('ரசீது','Receipt'),notice:en('புதிய செய்தி','New message')})[s.insert]
 const reveal=step(n,s.hit-2,s.hit+5)
 const sample=receipt&&s.sample
 const value=s.amount?'₹ '+s.amount:({pay:en('பரிவர்த்தனை','Transfer'),notice:en('திறந்து பார்','Open'),order:en('சாப்பாடு','Meal')})[s.insert]||en('விவரம்','Details')
 c.save();c.globalAlpha=fade
 at(W>H?206:W/2,W>H?117:136-24*(1-fade),()=>{
 box(-202,-89,404,190,'#15213744',30)
 box(-202,-98,404,188,'#172740',28,ink,4)
 box(-193,-89,386,170,'#fdf8ee',21)
 box(-193,-89,386,54,'#166058',20)
 box(-193,-61,386,26,'#166058')
 oval(-161,-62,12,12,'#94f0c8')
 label(title,0,-52,22,'white')
 label(receipt||reveal>.8?value:'•••',sample?-76*reveal:0,32,s.amount?(sample?38:47):30,'#192e46')
 if(sample&&reveal){
  at(102,22,()=>{box(-79,-31,158,62,'#fff3d9',8,'#c13932',5);label(en('மாதிரி','SAMPLE'),0,12,30,'#c13932')},-.13,reveal+.13*sin(pi*reveal))
 }
 },0,W>H?.78:1)
 c.restore()
}
function captions(s,r,n,W,H){
 if(n<0||n>r.last+3)return
 const words=r.text.trim().split(/\s+/),chunks=[]
 c.font='600 23px "Nirmala UI", Arial'
 for(let j=0;j<words.length;j++){
  const w=words[j],prev=chunks.at(-1)
  const start=30*(r.words?.length===words.length?r.words[j].start:r.last*j/words.length)
  if(!prev||prev.count>=4||/^(மாதிரி|sample|அடடா|இருப்பு)/i.test(w)||c.measureText(prev.text+' '+w).width>W-98||(/[!?.,]$/.test(prev.text)&&prev.count>=2))chunks.push({text:w,start,count:1})
  else{prev.text+=' '+w;prev.count++}
 }
 const line=chunks.filter(x=>x.start<=n+1).at(-1)||chunks[0]
 const width=Math.min(W-46,c.measureText(line.text).width+56)
 box((W-width)/2,H-93,width,62,'#101e34ec',20)
 c.fillStyle='white';c.textAlign='center';c.fillText(line.text,W/2,H-52,width-32)
}
const maxZoom={establish:1.125,medium:1.22,wide:1.12,tracking:1.19,ots:1.81,single:1.53,reaction:1.85,close:1.94}
function review(vm,rows){
 const flags=[]
 rows.forEach((s,i)=>{
  const r=vm.entries[i],warn=reason=>flags.push({scene:r.scene,shot:i+1,reason})
  
  if(i>=2&&rows.slice(i-2,i+1).every(x=>x.action===s.action&&x.intent===s.intent&&x.sit===s.sit))warn('repetitive pose')
  if((s.zoom??maxZoom[s.shot])>2.15||i>=2&&rows.slice(i-2,i+1).every(x=>['close','reaction'].includes(x.shot)))warn('excessive zoom')
  if((/receipt|phone|bill|tea\b|போன்ல|டீ |ரசீ|பில்|ஆர்டர்|செய்தி/i.test(r.text)||phoneActs.has(s.intent))&&!s.prop&&!s.receiverPhone&&!s.insert)warn('unsupported visual cue')
  let last,still=0
  for(let f=s.start;f<s.end;f+=5){
   const p=pose(s,r,f,true),sample=[...p.hands.flat(),p.lean,p.x||0,60*p.turn,90*p.tilt]
   still=last&&sample.every((x,j)=>Math.abs(x-last[j])<3)?still+5:0
   if(still>=75){warn('static performance');break}
   last=sample
  }
 })
 return flags
}


const rules=[
 ['read',/résumé|resume\b|ரெஸ்யூமே|விண்ணப்ப/],['clap',/கை தட்டிப்|clap now/],
 ['wait',/காத்திருக்கேன்|wait for you/],['think',/யோசி|தெரியாது|not sure/],
 ['door',/open.*door|கதவ.*திற/],['give',/hand over|here you|இந்தா|கொடு(?=$|[ .!?])/],
 ['phone',/phone|போன[்லைு]|மொபைல்|கூப்பிடு/],['type',/typ(e|ing)|டைப்|லேப்டாப்/],
 ['drink',/drink|sip|குடி/],['eat',/\b(?:eat|eating|eats|dining)\b|சாப்பி/],
 ['run',/\brun(?:s|ning)?\b|(?:^|\s)ஓட(?:ு|ி|ற|லாம்|ணும்|$)/],['walk',/\bwalk(?:s|ing|ed)?\b|நடடா|நடந்து|நடக்கிற/],
 ['stand',/\b(?:stand up|standing|stands up|get up)\b|எழுந்த|நிற்கிற/],['sit',/\b(?:sit down|sits down|sitting|seated|take a seat)\b|உட்கா|அமர்ந்த/],['laugh',/laugh|ஹா ஹா|நல்ல வேளை/],
 ['shy',/sorry|அது வந்து|வெட்க/],['shock',/what!|ஐம்பது|அடடா|அய்யோ/],
 ['turn',/look(?:s|ing)? around|சுற்றிப் பார்/],['point',/look at|(?:^| )அங்க|(?:^| )எங்க|பாரு|there/],['turn',/turn\b|திரும்பிப் பாரு/],
 ['query',/\?|என்ன|எப்படி/]]
function plan(vm){
 let location,prev,seat={},side={},rows=[],effects=[],turns={}
 vm.entries.forEach((r,i,a)=>{
 const text=r.text.toLowerCase(),id=r.actor,next=a[i+1],meta=r.acting||{}
 const recalled=location&&/போன வாரம்|நேத்து|அன்னிக்கு|முன்னாடி|நிஜ நேர்காண|last week|yesterday|remember when/.test(text)
 const place=r.location||meta.location||(!recalled&&Sets.detect(text))||location||Sets.detect((vm.source?.setting||'')+' '+(vm.source?.title||''))||'lab'
 if(!Object.hasOwn(Sets.places,place))throw Error('Unknown set '+place)
 const cut=location!==place
 if(cut){seat={};side={};location=place}
 let [action,re]=rules.find(([,pattern])=>pattern.test(text))||[({point:'point',walk:'walk',seated:'sit',recoil:'shock',embarrass:'shy',listen:'listen'})[meta.body]||'explain',/$^/]
 if(vm.settings&&place==='interview'&&/உள்ளே வரலாமா|may i come in/.test(text))action='walk'
 const travel=rules.find(([name,pattern])=>['walk','run'].includes(name)&&pattern.test(text))
 if(travel){
  if(/(?:don't|do not|not) (?:walk|run)/.test(text)){
   if(action===travel[0])action='explain'
  }else [action,re]=travel
 }
 const invitation=/\b(?:please sit|please take a seat|you sit|have a seat)|உட்காரு(?:ங்க)?(?:[ .!?]|$)/.test(text)
 const refuse=/\b(?:don't|do not|won't|can't|not|never) (?:sit|be seated)|உட்காராத|உட்காரல/.test(text)
 if(action==='sit'&&(invitation||refuse))action='explain'
 if(!cut&&prev?.invited===id&&!refuse&&action==='explain')action='sit'
 const follow=next?.actor!==id&&(!next?.location||next.location===place)?next?.actor:null
 const other=(vm.settings&&/வங்கி.*கணக்|முழுசா.*படி|bank account|read carefully/.test(text)&&follow)||(action==='give'&&follow)||meta.listener?.id||(!cut&&prev?.id!==id&&prev.id)||follow||(id==='john'?'ram':'john')
 // Preserve the dialogue axis for the entire stay at this location.
 const available=d=>Object.values(side).filter(v=>v===d).length>=3?-d:d
 const dir=side[id]??available(side[other]?-side[other]:1)
 side[id]=dir
 side[other]??=available(-dir)
 const move=['walk','run'].includes(action),paired=action==='give'
 // Posture belongs to a person within a continuous location.
 const sit=seat[id]??false
 const dining=action==='eat'&&['restaurant','canteen'].includes(place)&&
   !/standing|while walking|நின்று|நின்னு/.test(text)
 const upright=move||action==='door'||action==='stand'||['standing','stand'].includes(meta.body)
 seat[id]=!upright&&(sit||action==='sit'||meta.body==='seated'||dining)
 if(meta.listener?.body==='seated')seat[other]=true
 else if(meta.listener?.body==='standing')seat[other]=false
 else seat[other]??=false
 const start=i?r.startFrame-4:0,end=next?next.startFrame-4:vm.totalFrames
 const word=r.words.find(w=>re.test(w.text))||r.words[Math.floor(r.words.length*.55)]
 const beat=Math.max(10,Math.min(r.last-6,30*(word?.start||0)+6))
 const face=({wait:'smirk',think:'thinking',read:'skeptical',clap:'grin',query:'confused',shy:'embarrassed',laugh:'grin',shock:'surprise',phone:'surprise',point:'skeptical',run:'angry',drink:'smile'})[action]||meta.expression||'smile'
 const intimate=vm.settings&&(action==='think'||action==='wait'||meta.expression==='smirk'&&prev?.shot!=='close')
 const shot=move?'tracking':intimate?'close':cut?'establish':paired?'wide':action==='shock'?'reaction':action==='shy'||action==='laugh'?'close':action==='query'&&prev.shot!=='ots'?'ots':prev.shot==='medium'?'wide':'medium'
 const prop=({read:'paper',give:/book|புத்தக/.test(text)?'book':'cup',drink:'cup',eat:'food',phone:'phone',type:'laptop',door:'door'})[action]
 const frames=Math.max(2,end-r.startFrame-1)
 const rise=Math.max(1,Math.min(22,Math.floor(frames*(move?.42:.85))))
 const delay=move&&sit?rise:0
 const steps=action==='run'?6:4,period=Math.min(action==='run'?.26:.43,Math.max(1,frames-delay-4)/30/steps)
 const row={id,other,dir,place,start,end,cut,action,prop,face,shot,beat,steps,period,sit:+seat[id],from:+sit,rise,delay,invited:invitation&&!refuse?other:null,listenerSit:+seat[other],reaction:action==='laugh'?'laughter':action==='phone'||action==='shock'?'surprise':action==='shy'?'sarcastic':meta.listener?.expression||'thinking'}
 if(vm.settings){
  direct(row,r,prev)
  row.variant=(turns[id]??0)%4
  turns[id]=(turns[id]??0)+1
  row.listenerVariant=(turns[other]??0)%4
  row.partnerSide=side[other]
  if(row.receiverPhone&&side[other]===dir)row.receiverPhone=false
  // Use a single for same-side dialogue instead of reversing the listener.
  if(side[other]===dir&&!paired&&!move&&!cut)
   row.shot='single'
  // A request to check a device is addressed to the owner who replies.
  if(row.receiverPhone&&follow&&seat[follow]!==undefined&&side[follow]!==dir){
   row.other=follow;row.listenerSit=+seat[follow]
   side[follow]??=-dir;row.partnerSide=side[follow]
  }
 }
 const cue=(offset,kind)=>effects.push([r.startFrame+offset,kind])
 // Scene furniture stays at the original support point during a rise or departure.
 row.chairs=[]
 if(row.from||row.sit)row.chairs.push({owner:id,offset:-72-(move?steps*(action==='run'?65:60):0)})
 if(row.listenerSit)row.chairs.push({owner:row.other,offset:-72})
 if(move)for(let j=1;j<=steps;j++)cue(delay+30*j*period,'foot')
 if(action==='clap')cue(beat,'click')
 if(action==='type')for(let j=0;j<6;j++)cue(beat+4*j,'key')
 if(action==='phone'&&/ரிங்|மணி அடிக்|ringing|incoming call/.test(text))cue(beat,'ring')
 if(paired||action==='door')cue(beat,paired?'clink':'click')
 rows.push(row);prev={...row,text}
 })
 return {rows,effects,quality:vm.settings?review(vm,rows):[]}
}
// Poses use actor-local coordinates. Positive x always faces the conversation.
function settlePose(p,s,r,n,speaker){
 const id=speaker?s.id:s.other, [strength,lag]=styleById[id]||[1,5]
 const u=clamp(n/Math.max(1,r.last)), d=n-s.hit-(speaker?0:lag)
 const own=speaker?s.variant:s.listenerVariant
 const y=-301+84*p.sit+p.bob
 const seated=p.sit
 const act=speaker?s.action:'listen'
 const free=['query','explain','listen','point'].includes(act)&&
   !(speaker?s.prop||['claim','inspect','deny','check'].includes(s.intent):s.receiverPhone)
 const easeOut=hold(u,.04,.24,.66,.98)
 const eyeHeight=speaker?s.listenerSit-p.sit:mix(s.from,s.sit,step(n,0,s.rise))-p.sit
 const shift=hold(d,-21,-6,1,13)
 if(!speaker||!['turn','shy','think','read','type','eat','drink'].includes(act)){
  const device=speaker?s.prop==='phone':s.receiverPhone
  const focus=device?hold(n,-3,17,r.last-20,r.last+1)*(1-.83*hold(d,6,20,27,42)):
    (!speaker&&s.prop==='phone'?hold(d,-8,8,22,43)*.62:0)
  p.down=mix(.47*eyeHeight,device?.92:.55,focus)
  p.gaze=mix(.76+.09*shift,.5,focus)
  p.turn=mix(p.turn,.4,focus)
 }
 if(speaker&&s.intent==='call'){
  const up=hold(n,-6,16,r.last-9,r.last+7)
  const answer=hold(u,.25,.44,.54,.74)
  p.hands[1]=blend([109,y+43],[96+9*answer,y-80],up)
  p.nearOutside=true;p.hands[0]=blend([12,y+85],[75,y+20],answer)
  p.wrist[0]=-1.13*answer;p.tilt+=.1*up;p.down=.18*answer;p.gaze=.5+.26*answer
 }else if(speaker&&s.prop==='phone'){
  const consult=hold(u,.32,.52,.66,.91)
  p.hands[1][1]+=24*consult
  p.hands[1][0]-=12*consult
  p.down=mix(p.down,.08,consult);p.gaze+=.19*consult
  p.lean-=6*consult
 }
 if(!free)return
 const variation=(own+Object.keys(styleById).indexOf(id))%4
 const bend=[-5,8,3,-2][variation]
 const response=hold(d,-11,4,15,36)
 const settle=hold(u,.38,.57,.71,.91)
 p.lean+=seated*(bend*easeOut+(speaker?3:5)*response)
 p.tilt+=(speaker?-.028:.052)*response+.003*bend*easeOut
 p.turn+=.07*shift-.045*settle
 // On long standing lines, shift weight and lift the free hand on the secondary phrase.
 if(speaker&&r.last>95){
  const second=(1-seated)*(s.beat>r.last*.5?hold(u,.03,.18,.24,.41):hold(u,.52,.69,.74,.92))
  p.lean+=second*(variation%2?7:-6)
  p.hands[0]=blend(p.hands[0],[-91,y+87],second*.76)
  p.wrist[0]-=.48*second
 }
 if(!seated)return
 // Near elbow stays on the outside. The wrist rests on the thigh, not the chair edge.
 p.nearOutside=true
 const lap=[17+p.lean*.65,y+85]
 const rest=[83,y+82]
 const wrist=variation===2?1.22:1.03
 p.hands[0]=lap;p.wrist[0]=-.88
 p.hands[1]=rest;p.wrist[1]=-.32
 p.open=[0,0];p.point=0
 if(!speaker){
  const think=['skeptical','thinking','confused'].includes(s.reaction)
  if(think&&variation%2){
   const t=hold(d,-4,15,36,60)
   p.hands[1]=blend(rest,[67,y-29],t);p.wrist[1]-=1.84*t
  }else p.hands[0][0]+=12*response
  return
 }
 const ask=act==='query',point=act==='point'
 const shape=point?0:variation
 const accent=hold(d,-16,2,11,34)
 const anticipation=hold(d,-24,-14,-11,1)
 const secondary=r.last>88?hold(u,.38,.58,.71,.96)*(1-accent):0
 const amp=Math.min(1,(ask?1:.86)*strength)
 const end=[[158,y-7],[121,y+9],[101,y+26],[145,y+32]][shape]
 p.hands[1]=blend(rest,end,accent*amp)
 p.hands[1][0]-=8*anticipation
 p.hands[1][1]-=13*sin(pi*accent)+27*secondary
 p.wrist[1]-=(point?-.27:wrist)*hold(d,-12,6,15,38)*amp
 p.open[1]=point?0:accent*.78;p.point=point?accent:0
 const support=shape===2?accent:secondary*.48
 p.hands[0]=blend(lap,[57,y+27],support)
 p.wrist[0]-=.68*support
}
function pose(s,r,f,speaker){
 const a=s.action,n=f-r.startFrame,d=n-s.beat-(speaker||a==='give'?0:7),t=f/30
 const marked=r.words?.length>5&&s.beat>32?hold(n,2,11,14,27):0
 const accent=roster.findIndex(o=>o.id===s.id)
 const w=Math.min(1,hold(d,-11-accent,1,8+accent,22+accent)+.22*marked),g=hold(n,-4,12,r.last-6,r.last+8)
 const v=speaker?g:step(d,-5,6),sit=speaker?mix(s.from,s.sit,step(n,0,s.rise)):s.listenerSit
 const shy=speaker&&a==='shy'?v:0,shock=(speaker?s.face:s.reaction)==='surprise'?w:0
 const laugh=a==='laugh'?v:0
 const bob=3+3*w+2*shy+4*laugh*sin(n*.55)+1.1*sin(t*3+(speaker?0:1))
 const lean=6*w-12*shock+9*shy+7*sin(pi*sit)
 const y=-301+84*sit+bob
 const [m,raw]=speaker?r.frames[n]||[0,0]:[0,0]
 const jaw=m&&m!==1?.68*raw+.16*(r.frames[n-1]?.[1]||0)+.16*(r.frames[n+1]?.[1]||0):0
 const listenBeat=hold(d,-4,2,4,14)
 const p={sit,lean,bob,face:blend(expressions.neutral,expressions[speaker?s.face:s.reaction]||expressions.smile,v),m,jaw,next:speaker?r.frames[n+1]?.[0]:0,
 gaze:.81-shy*1.6,turn:.49+.15*w-.64*shy,down:shy,blush:shy>.3,
 tilt:.018*sin(2.6*t+accent)+(speaker?.057*w:.062*listenBeat)-.13*shock+.09*shy,browLift:-6*w,blink:blink(t,Array.from({length:13},(_,k)=>(Math.floor(r.startFrame/96)-1+k)*3.2+.48*roster.findIndex(o=>o.id===(speaker?s.id:s.other))+.16*sin(k+accent))),
 hands:[[-68,y+145-sit*44],[75,y+145-sit*44]],wrist:[0,0],open:[0,0]}
 const tracking=speaker&&s.shot==='tracking'
 const stride=tracking&&a==='run'?65:60
 // Translate the pelvis, counter-translate both ankle targets in local space.
 p.x=-72*sit-(tracking?s.steps*stride:0)
 p.feet=[[-stride/2+72*sit,-18],[stride/2+72*sit,-18]]
 if(speaker&&s.from!==s.sit)p.lean+=16*sin(pi*sit)
 if(tracking&&n>=s.delay){
 const run=a==='run',q=stridePose(walk((n-s.delay)/30,{period:s.period,steps:s.steps,start:0,stride:run?65:60,end:0}))
 if(run){q.lean+=12*q.effort;q.feet.forEach(h=>h[1]+=Math.min(0,h[1]+18)*.6);q.hands[1][1]-=48*q.effort}
 const invite=hold(n,s.delay+s.period*s.steps*30+3,r.last*.63,r.last*.78,r.last+1)
 if(!run&&r.last>s.delay+s.period*s.steps*30+36){
  q.hands[1]=blend(q.hands[1],[148,-302],invite);q.wrist[1]-=1.23*invite
  p.open[1]=invite;q.lean+=7*invite
 }
 q.tilt+=.025*q.swing
 q.hands.forEach((hand,j)=>{hand[1]-=q.effort*(5+3*j);q.wrist[j]+=.12*q.effort*sin(n*.24+j*pi)})
 Object.assign(p,q)
 }else if(a==='give'){
 const h=step(d,-12,1)
 p.hands[1]=[mix(speaker?105:89,162,speaker?h:step(d,-10,1)),-192+4*sin(pi*h)]
 if(!speaker)p.hands[1]=blend(p.hands[1],[97,y+19],step(d,3,18))
 else p.hands[1]=blend(p.hands[1],[73,y+95],step(d,4,21))
 p.wrist[1]=-1.22
 }else if(speaker&&!tracking){
 let target=[140+accent*4,y-16-6*accent],weight=w
 if(a==='explain'||a==='query'){
 const rise=hold(d,-10,1,3,16)
 target[1]-=13*rise
 p.wrist[1]=-(1.15+.16*accent)*hold(d,-9,3,11,26)
 p.hands[0]=blend(p.hands[0],[-91,y+73],.55*rise)
 }
 if(a==='read'){
 target=[104,y+40-44*g];weight=1;p.down=g;p.gaze=.26;p.tilt=.11*g
 }else if(a==='clap'){
 const clap=hold(d,-8,0,1,7)
 target=[88-28*clap,y+39]
 p.hands[0]=blend(p.hands[0],[1+32*clap,y+39],w)
 p.wrist=[-2.4*w,2.4*w]
 }else if(a==='wait'){target=[103,y-25];p.wrist[1]=3*g;weight=g}
 else if(a==='think'){target=[40,y-38];weight=g;p.gaze=-g;p.tilt=-.12*g}
 else if(a==='type'){
 p.hands[0]=[85,-146+5*sin(n*.79)]
 target=[141,-149-6*sin(n*.79)];weight=1;p.down=.9*(1-step(d,14,28));p.tilt=.13*p.down
 }else if(['drink','eat','phone'].includes(a)){
 target=blend([112,y+20],a==='phone'?[115,y-79]:[45+lean,y-71],hold(d,-14,3,17,32));weight=1
 p.down=.63;p.gaze=.48
 }else if(a==='door'){target=[165-94*step(d,0,18),-267];weight=hold(d,-11,0,18,30)}
 else if(a==='shy'){target=[-103,y-54];p.hands[0]=blend(p.hands[0],target,hold(d,-32,-8,6,30));weight=0}
 else if(a==='turn'){p.turn=.52-1.31*g;p.gaze=.8-1.6*g;weight=0}
 else if(a==='listen')weight=0
 else if(a==='shock'||a==='laugh'){target=[125,y-74];p.hands[0]=blend(p.hands[0],[-136,y-55],w)}
 else if(a==='query'){target=[143,y-6];p.wrist[1]=-1.68*hold(d,-10,2,10,25)}
 p.hands[1]=blend(p.hands[1],target,weight)
 if(!s.prop&&a!=='clap'){p.hands[1][0]+=10*sin(pi*weight);p.hands[1][1]-=9*sin(pi*weight)}
 if(a==='shock'||a==='laugh')p.wrist=[1.96*w,-1.96*w];p.open[1]=s.prop?0:w;p.point=a==='point'?w:0
 }
 perform(p,s,r,n,speaker)
 if(s.variant!==undefined&&a!=='give'&&(!tracking||n<s.delay)){
  const hands=p.hands.map(h=>h.slice()),wrist=p.wrist.slice()
  settlePose(p,s,r,n,speaker)
  if(sit>0&&sit<1){
   p.hands=p.hands.map((h,j)=>blend(hands[j],h,sit))
   p.wrist=blend(wrist,p.wrist,sit)
  }
 }
 // Project hand targets into each moving shoulder's reachable disc.
 p.hands=p.hands.map((b,j)=>{
 const A=[p.lean+(j?38:-38),-301+84*p.sit+p.bob]
 return blend(A,b,Math.min(1,157.8/Math.hypot(b[0]-A[0],b[1]-A[1])))
 })
 return p
}
function item(kind,t){
 if(kind==='paper'){
 at(0,0,()=>{box(-37,-64,74,96,cream,3,ink,3);box(-25,-51,27,23,'#619796',2)
 for(let j=0;j<5;j++)line(-24,-18+j*9,j===4?6:24,-18+j*9,'#64738b',3)},-.12+.025*sin(t*3))
 }
 if(kind==='phone'){
 box(-18,-57,36,63,'#254465',7,ink,4);box(-14,-53,13,19,ink,4)
 oval(-8,-48,3,3,'#7cc7c8');oval(-8,-40,3,3,'#7094be')
 path('M-7 -23L0 -29L7 -23L0 -17Z','#87efd5')
 }
 if(kind==='book'){box(-36,-45,72,60,'#af5350',5,ink,4);box(-29,-34,58,8,cream)}
 if(kind==='food'){oval(0,-12,27,19,'#ffbe51',ink,3);oval(0,-12,8,5,'#985041')}
 if(kind==='cup'){
 oval(17,-4,14,13,null,ink,5)
 path('M-22 -23H22L17 14Q0 20 -17 14Z',cream,ink,4)
 oval(0,-23,22,6,'#b56735',ink,3);line(-17,-4,17,-4,'#dd6b41',6)
 at(3*sin(t*5),-31,()=>path('M0 0Q10 -9 0 -16T0 -32',null,'#ffffffae',4))
 }
}
function draw(vm,board,f,style){
 const i=board.rows.findIndex(s=>s.end>f),s=board.rows[i],r=vm.entries[i],n=f-r.startFrame,t=f/30
 const depth=style==='2.5D',u=step(f,s.start,s.end),a=s.action
 const p=pose(s,r,f,true),q=pose(s,r,f,false),dir=s.dir
 const gap=a==='give'?162:168
 const anchor=gap-(a==='give'?72*p.sit:0),partner=gap-(a==='give'?72*q.sit:0)
 const x=dir*(-anchor+p.x),b=-dir*(-partner+q.x)
 const payoff=a==='laugh'&&n>s.beat+16
 const close=!payoff&&['close','reaction','ots','single'].includes(s.shot),track=s.shot==='tracking'
 const landscape=vm.settings?.ratio==='16:9',scale=vm.draft?1:1.5,W=landscape?1280:720,H=landscape?720:1280
 const z=landscape?(close?1.49:track?.88:mix(.88,s.shot==='medium'?1.02:.95,p.sit*q.sit)):payoff?1.29:({establish:1.04+.085*u,wide:1.12,medium:1.22,tracking:1.19,ots:1.81,single:1.53,reaction:1.75+.1*step(n,(s.hit??s.beat)-8,(s.hit??s.beat)+9),close:maxZoom.close-.055*u})[s.shot]
 const cx=track?x+dir*(74-47*u):close?x+dir*(s.shot==='ots'?67:20):s.shot==='medium'?dir*(-15+12*u):0
 const base=landscape?(close?352+z*(350-84*p.sit):535):close?598+z*(355-84*p.sit):s.shot==='medium'?1030:977
 reset(W*scale,H*scale);c.scale(scale,scale)
 function plane(k,fn){const scale=depth?1+(z-1)*k:z;at(W/2-cx*scale*(depth?k:1),base,fn,0,scale)}
 plane(.53,()=>Sets.far(s.place,t))
 plane(.81,()=>Sets.room(s.place,t))
 plane(1,()=>{
 if(vm.settings&&s.place==='interview'&&!close&&!track&&!s.prop){
 for(let j of [-42,42])box(j-6,-131,12,131,'#675066',3,ink,2)
 box(-64,-144,128,17,'#ab693c',6,ink,3)
 box(-46,-156,80,12,cream,2,ink,2)
 at(7,-164,()=>box(-35,0,69,6,'#386590',3,ink,2),.05)
 }
 if(a==='door')at(x,0,()=>{
 box(43,-626,162,626,'#354354',5,ink)
 const h=165-94*step(n-s.beat,0,18)
 box(43,-626,h-23,626,'#ac5a39',6,ink);oval(h,-267,11,11,'#ffd483',ink,3)
 },0,dir,1)
 const pairedView=!close&&!track&&a!=='door'
 for(const chair of s.chairs){
 const main=chair.owner===s.id
 if(!main&&!pairedView)continue
 const D=main?dir:-dir,X=D*(chair.offset-(main?anchor:partner))
 box(X-D*78-12,-254,24,169,'#375469',8,ink,4)
 for(let j of [-69,69])box(X+j,-94,12,100,'#385766',4,ink,3)
 box(X-96,-99,192,24,'#45807f',9,ink,4)
 }
 function person(id,X,D,P){
 oval(X,2,112,15,'#55262935')
 at(X,0,()=>actor(roster.findIndex(v=>v.id===id),P),0,D,1)
 }
 if(!close&&!track&&a!=='door')person(s.other,b,-dir,q)
 person(s.id,x,dir,p)
 if(vm.settings&&s.place==='lab'&&!close&&!track&&!s.prop&&/file|ஃபைல்|அசைன்மென்ட்|demo|டெமோ|மெஷின்|புராஜெக்ட்/i.test(vm.source.setting+' '+vm.source.title)){
 const file=/file|ஃபைல்|அசைன்மென்ட்/i.test(vm.source.setting+' '+vm.source.title)
 box(-55,-154,110,14,'#bd714c',4,ink,3)
 for(let dx of [-45,36])box(dx,-140,9,140,'#384153')
 if(file){
 for(let j=0;j<4;j++)at(0,-161-j*8,()=>box(-45,-8,90,13,j%2?cream:'#fac365',3,ink,2),.04*sin(j))
 }else if(/demo|டெமோ|மெஷின்|புராஜெக்ட்/i.test(vm.source.setting+' '+vm.source.title)){
 box(-48,-244,96,88,'#465677',10,ink,4);box(-39,-235,78,45,'#112639',4)
 for(let j=-4;j<=4;j++){const level=3+(p.jaw||0)*14*(1+sin(j+t*14))*.5;line(8*j,-212-level,j*8,-212+level,'#7ee4d1',4)}
 oval(24,-172,7,7,p.m?'#ffe673':'#9cbdbd');line(-26,-244,-26,-277,ink,6);oval(-26,-278,10,14,'#364763',ink,3)
 }
 }
 if(s.prop==='laptop'||s.place==='lab'&&s.shot==='ots'&&board.rows[i-1]?.prop==='laptop')at(s.prop==='laptop'?x:b,0,()=>{
 box(21,-137,244,24,'#ab5835',5,ink)
 for(let j of [37,233])box(j,-113,15,119,ink)
 box(61,-153,164,16,'#b4c8da',5,ink,3)
 path('M158 -151L182 -252H255L228 -151Z','#507093',ink,5);oval(205,-204,10,10,cream)
 },0,s.prop==='laptop'?dir:-dir,1)
 if(s.prop!=='laptop'&&s.prop&&s.prop!=='door'){
 const take=a==='give'&&n>s.beat+1,[hx,hy]=(take?q:p).hands[1]
 at((take?b:x)+hx*dir*(take?-1:1),hy,()=>item(s.prop,t),a==='drink'?-.48*dir*hold(n,s.hit-6,s.hit+2,s.hit+10,s.hit+23):0,dir,1)
 }
 if(s.receiverPhone&&!close&&!track)at(b-dir*q.hands[1][0],q.hands[1][1],()=>item('phone',t),.1*dir,-dir,1)
 if(['canteen','tea','restaurant'].includes(s.place)&&s.sit&&!close&&!track&&!['give','type'].includes(a)){
 // A narrow table between actors leaves both hands and the subtitle lane clear.
 box(-12,-103,24,101,'#663e39',5,ink,3)
 box(-50,-10,100,10,'#663e39',4,ink,3)
 box(-74,-126,148,24,'#bf623f',7,ink,3);box(-72,-125,144,10,'#ffbf74',5)
 for(const j of [-1,1])if(!(j===-dir&&s.prop==='cup'))at(j*38,-127,()=>item('cup',t+j),0,.76)
 }
 if(s.shot==='ots')at(cx+dir*(landscape?354:235),155,()=>actor(roster.findIndex(v=>v.id===s.other),{turn:2,sit:q.sit}),0,1.46)
 })
 plane(1.28,()=>Sets.front(s.place,t))
 if(depth){
 const shade=c.createRadialGradient(W/2,H*.44,296,W/2,H*.44,856)
 shade.addColorStop(0,'#42225200');shade.addColorStop(1,'#42225257');box(0,0,W,H,shade)
 }
 if(s.cut&&i&&f<s.start+5) {c.save();c.globalAlpha=.4*(1-step(f,s.start,s.start+5));box(0,0,W,H,ink);c.restore()}
 panel(s,r,n,W,H)
 captions(s,r,n,W,H)
}
return {plan,draw,pose,review}
})()
