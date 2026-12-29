// All actions sample world time. Feet are stationary in world space during support.
const clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function step(t,a,b){return ease((t-a)/(b-a))}
function hold(t,a,b,d,e){return step(t,a,b)-step(t,d,e)}
function blink(t,keys){return Math.max(...keys.map(k=>hold(t,k-.07,k,k+.018,k+.125)))}
function keys(t,points){
 for(let i=1;i<points.length;i++){
  const [a,u]=points[i-1],[b,v]=points[i]
  if(t<=b)return mix(u,v,step(t,a,b))
 }
 return points.at(-1)[1]
}
function walk(t,{start=.08,period=.4,steps=5,stride=65,end=191}={}){
 const u=Math.min(steps,Math.max(0,(t-start)/period)),k=Math.min(steps-1,Math.floor(u)),s=u-k
 // Cubic speed ramps meet the constant velocity mid-stride with matching tangents.
 const ramp=x=>x*x*(2-x)
 let progress=u<1?ramp(u):u>steps-1?steps-ramp(steps-u):u
 const origin=end-steps*stride,root=origin+stride*progress
 const effort=step(u,0,.8)*(1-step(u,steps-1,steps)),roll=[0,0]
 const feet=[0,1].map(j=>{
  // Choose the lead leg by step parity so the last support foot stays behind.
  const swing=j===(steps-k)%2
  const phase=step(s,.07,.95)
  const anchor=origin+stride*(k+(swing?-.5+2*phase:.5))
  const lift=swing?keys(s,[[0,0],[.07,0],[.28,15],[.46,24],[.72,13],[.95,0],[1,0]]):0
  if(swing)roll[j]=keys(s,[[0,0],[.09,0],[.31,.32],[.58,.08],[.81,-.16],[.95,0],[1,0]])
  return [anchor-root,-18-lift]
 })
 const transfer=sin(pi*u)*effort
 const bob=4.95+3.7*sin(2*pi*s)+.48*sin(4*pi*s)
 const weight=mix(3,bob,effort)+3*hold(u,0,.21,.21,.62)+4*hold(u,steps-.44,steps-.13,steps-.13,steps)
 return {x:root,feet,roll,bob:weight,swing:(steps%2?1:-1)*Math.cos(pi*(u-.08))*effort,
   hips:mix(3,15,step(u,steps-1,steps)),hipShift:5.4*transfer,lean:effort*8-3*transfer-4*hold(u,0,.14,.14,.45)+3*hold(u,steps-.55,steps-.2,steps-.2,steps),tilt:.044*effort-.024*transfer,effort}
}
function stridePose(w){
 // Each arm leads its opposite ankle. The wrists trail the shoulder rotation.
 const {swing:v,bob,lean}=w
 return {...w,hands:[[mix(-70,-52,w.effort)-38*v+lean,-151+bob-17*v*v],[mix(73,59,w.effort)+36*v+lean,-153+bob-16*v*v]],
   wrist:[.22*v,-.25*v],turn:.54+.23*w.effort}
}
const acting=Object.freeze({
 present(t,beat,target){
  const d=t-beat,anticipate=hold(d,-.48,-.25,-.25,-.04)
  const weight=hold(d,-.26,.21,.94,1.45)
  const lift=hold(d,-.22,.14,.14,.42)
  return {weight,anticipate,target:[target[0]+5*lift,target[1]-14*lift],lean:11*weight-5*anticipate}
 },
 indicate(t,beat,home,target){
  let d=t-beat,w=hold(d,-.39,.12,.58,1.05)
  let hand=blend(home,target,w)
  hand[0]+=19*sin(pi*w);hand[1]-=8*sin(pi*w)
  return {hand,weight:w,point:step(w,.34,.93)}
 },
 recoil(t,beat){
  let d=t-beat
  return {coil:hold(d,-.36,-.2,-.2,-.07),jump:hold(d,-.21,-.03,-.03,.33),
    raise:hold(d,-.17,.03,.53,1.14),eyes:hold(d,-.24,-.09,.56,1.27)}
 },
 recover(t,beat){
  const d=t-beat
  return {shy:step(d,.03,.74),avert:step(d,.21,.35),scratch:hold(d,.6,.78,.78,.96)+.72*hold(d,1,1.12,1.12,1.28)}
 },
 reaction(from,to,w){return blend(expressions[from],expressions[to],w)}
})
// Cubics use a common tangent at the joint, including for the clothing outlines.
function boneStroke(A,J,B,color,width){
 const dx=(B[0]-A[0])*.072,dy=(B[1]-A[1])*.072
 c.beginPath();c.moveTo(...A)
 c.bezierCurveTo(...blend(A,J,.5),J[0]-dx,J[1]-dy,...J)
 c.bezierCurveTo(J[0]+dx,J[1]+dy,...blend(J,B,.5),...B)
 paint(null,color,width)
}
function handShape(skin,j,p){
 let spread=p.open?.[j]??0,point=j?Number(p.point||0):0
 // Fingertip lies at local (25,-5) at full extension.
 if(point>.01){
  line(3,-5,9+16*point,-5,ink,13);line(3,-5,9+16*point,-5,skin,6)
 }
 path('M-10 -5 Q-13 -13 -4 -14 L6 -12 Q15 -9 12 1 L11 10 Q5 18 -6 13 Q-13 11 -10 -5Z',skin,ink,3.5)
 for(let k=0;k<3;k++){
  let x=-7+k*7,y=11+spread*(k===1?13:9),u=x*(1+.36*spread)
  line(x,5,u,y,ink,9.3);line(x,4,u,y,skin,5.7)
 }
 path('M-9 -6 Q-18 -4 -17 5 Q-16 10 -11 7 L-6 1',skin,ink,3)
}


