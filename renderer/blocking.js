// Optional per-beat direction for approved storybook tracks.
window.Blocking=(()=>{
const verbs={read:/read|படிக்க|புத்தக/,door:/open.*door|கதவைத் திற/,sit:/sit|அமர்ந்/,stand:/stand|எழுந்/,wave:/wave|கையசை/,jump:/jump|குதித்/,clap:/clap|கை தட்/,think:/think|யோசி/,laugh:/laugh|சிரித்/,point:/point|சுட்டிக்/,give:/give|கொடு/,carry:/carry|சுமந்/,pick:/pick up|எடுத்/,run:/run|ஓடி/,walk:/walk|நடந்/}
function cue(row){
 const text=row.line.toLowerCase()
 const action=row.action||Object.keys(verbs).find(k=>verbs[k].test(text))||'talk'
 const shot=row.shot||({walk:'full',run:'full',jump:'full',sit:'full',read:'medium',door:'full',give:'pair',carry:'medium',pick:'detail',think:'close',laugh:'reaction'})[action]||'pair'
 return {action,shot,emotion:Children.feeling(text),prop:row.prop||(/food|பழம்|apple/.test(text)?'fruit':/pot|குட/.test(text)?'pot':null)}
}
function apply(state,row,f){
 const {action,emotion}=cue(row),u=clamp((f-row.start)/row.energy.length)
 const k=hold(u,0,.18,.82,1),pose=Children.poses[action]?.(u)||{}
 state.emotion=emotion
 if(action==='read'){pose.right=[49,-162];pose.left=[-49,-162];state.down=1}
 if(action==='door')pose.right=[127-56*ease(u),-167]
 for(const [key,v] of Object.entries(pose)){
 if(key==='left'||key==='right')state[key]=blend(state[key]||[key==='left'?-64:64,-85],v,k)
 else if(typeof v==='number')state[key]=mix(state[key]||0,v,k)
 else if(key==='feet')state.feet=v
 }
 return state
}
function props(row,hands,x,y,u){
 const {action,prop}=cue(row),[hx,hy]=hands[1]
 if(action==='read')at((hx+hands[0][0])/2,(hy+hands[0][1])/2,()=>{
 path('M0 -15L-50 -30V22L0 40L50 22V-30Z','#267985',ink,3)
 path('M-48 -28L0 -14L48 -28 M0 -14V39',null,cream,4)
 Garden.flower(25,0,.42,'#ffcf50')
 })
 else if(action==='door'){
 const hinge=x+176
 box(hinge-145,y-310,160,310,'#51323d',7)
 box(hx-13, y-302,hinge-hx+13,302,'#9f4e31',5,ink,4)
 oval(hx,hy,10,10,'#ffd765',ink,3)
 }else if(prop==='fruit'){oval(hx,hy-18,20,20,'#d44538',ink,3);path('M0 0',null,ink,1);line(hx,hy-35,hx+4,hy-45,ink,4)}
 else if(prop==='pot')Garden.pot(hx+39,hy,0)
}
function seat(x,y){at(x,y,()=>{box(-65,-181,18,181,'#804129',7);box(40,-59,16,59,'#804129',5);box(-66,-70,132,18,'#b86539',6,ink,3)})}
return {apply,cue,props,seat}
})()
