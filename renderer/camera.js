// Shots retain one world axis. Each shot has a single move or a static hold.
function camera(t,wide){
 const track=step(t,0,2.15)
 if(t<2.2)return {shot:'entrance',cx:wide?300:211+142*track,cy:wide?-255:-324,zoom:wide?.95:.744+.154*track}
 if(t<4.8||t>=6.45&&t<7.2)return {shot:'pair',cx:367,cy:wide?-248:-295,zoom:wide?.95:1.17}
 if(t<6.45)return {shot:'question',cx:wide?409:501,cy:-307,zoom:wide?1.54:1.94}
 return {shot:'reaction',cx:wide?297:183,cy:-362,zoom:wide?1.93:2.02}
}
function groundLight(x,feet){
 for(let [p,r] of [[x,80],[531,120],[400,108]]){
  for(let k=1;k<=4;k++)oval(p+5,2,r*k/4,3+k*3,'#592f3310')
 }
 for(let [i,[u,v]] of feet.entries()){
  c.save();c.globalAlpha=.23*clamp((v+46)/28)
  oval(x+u+8,i?-4:1,29,5,'#362739');c.restore()
 }
 for(let u of [329,392,444,479,589])oval(u,1,21,4,'#43203536')
}

