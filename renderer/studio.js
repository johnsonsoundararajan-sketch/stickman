// Seekable pose sampler shared by the live cast viewer and regression tests.
const motions=Object.freeze({
 idle:t=>({bob:1.6*sin(t*pi*2),tilt:.025*sin(t*pi*2)}),
 walk:t=>({...stridePose(walk(.08+t*2)),bend:1}),
 present:t=>{let a=acting.present(2*t,.5,[124,-264]);return {hands:[[-72,-155],blend([71,-154],a.target,a.weight)],lean:a.lean,wrist:[0,-1.7*a.weight],open:[0,a.weight]}},
 listen:t=>({turn:.39+.19*step(t,.12,.51),blink:blink(t,[.6]),tilt:-.11*step(t,.24,.64),browLift:-7*step(t,.35,.62)}),
 embarrass:t=>{let a=acting.recover(1.6*t,0);return {hands:[blend([-71,-160],[-90,-386],a.shy),[76,-155]],wrist:[3.2*a.shy,0],tilt:.12*a.shy,blush:a.shy>.3,gaze:.7-a.avert}},
 wave:t=>({open:[0,1],wrist:[0,-3+.2*sin(t*4*pi)],hands:[[-70,-159],[140+18*sin(4*pi*t),-383+12*sin(t*2*pi)]],tilt:-.08}),
 explain:t=>({hands:[[-68,-164],[159,-330+22*sin(t*2*pi)]],lean:6}),
 point:t=>({hands:[[-70,-160],[177,-298+9*sin(t*2*pi)]],point:true}),
 shrug:t=>({hands:[[-157,-341+14*sin(t*pi)],[159,-341+14*sin(t*pi)]],tilt:.09}),
 seated:t=>({sit:1,hands:[[-30,-105],[106,-134]],tilt:.05*sin(2*pi*t)}),
 recoil:t=>{let k=sin(pi*t);return {lean:-28*k,tilt:-.17*k,hands:[[-132,-303],[110,-330]],stretch:1+.04*k}}
})
function demo(id,action,t,face,m,depth){
 reset(820,720)
 at(410,615,()=>{
 if(depth){at(-365-38*t,0,lab);floor();oval(0,0,126,14,'#6e493a45')}
 else oval(0,0,126,14,'#e8d0b0')
 let x=action==='walk'?walk(.08+2*t).x-54:0
 if(action==='seated')at(550,0,chair,0,-1,1)
 at(x,0,()=>actor(id,{...motions[action](t),face:expressions[face],m:m||undefined}))
 },0,1,1)
}
function mountStudio(){
 const controls=document.querySelector('#controls')
 function choice(name,options){
 let label=document.createElement('label'),sel=document.createElement('select')
 label.append(name+' ',sel);controls.append(label)
 for(let opt of options)sel.add(new Option(opt,opt))
 return sel
 }
 const who=choice('Cast',cast),action=choice('Action',Object.keys(motions)),face=choice('Face',Object.keys(expressions)),mouth=choice('Mouth',mouths),mode=choice('Set',['2D','2.5D'])
 let time=document.querySelector('#position')
 function update(){
 demo(who.selectedIndex,action.value,time.value/100,face.value,mouth.selectedIndex,mode.selectedIndex)
 let id=roster[who.selectedIndex].id
 document.querySelector('#turns').src='assets/'+id+'.png'
 document.querySelector('#poses').src='assets/'+id+'-poses.png'
 }
 controls.oninput=update;time.oninput=update;update()
}
mountStudio()

