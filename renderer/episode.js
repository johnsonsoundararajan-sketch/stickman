// Job identity is scoped to an immutable story revision. Never pair a previous movie with a new timeline.
window.EpisodePanel=(()=>{
const el=id=>document.getElementById(id),root=el('episodeFilm')
let revision,key,id,last,attempt=0,timer,busy=false
async function api(q){
 const resp=await fetch('/api/episodes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)})
 return resp.json()
}
const help=document.createElement('p')
help.setAttribute('role','status')
const openStudio=document.createElement('button')
openStudio.type='button'
openStudio.textContent='Open Character voices'
openStudio.onclick=()=>{
 const panel=el('castPanel')
 panel.open=true
 panel.scrollIntoView({block:'start'})
}
el('episodeProgress').before(help,openStudio)
function ready(){
 const data=window.voiceSnapshot
 const shots=revision?.story?.scenes?.flatMap(scene=>scene.shots)||[]
 const profiles=data?.profiles||{}
 const missing=[...new Set(shots.map(h=>h.speaker))].filter(id=>!(profiles[id]?.provider==='gemini'&&profiles[id].consent&&data.automatic?.includes(id))&&!(profiles[id]?.provider==='recording'&&profiles[id].rights))
 const takes=window.episodeRecordings?.(revision?.id)||{}
 const pending=shots.findIndex((h,i)=>profiles[h.speaker]?.provider==='recording'&&!takes[i])
 const message=!revision?'Confirm a story first.':
 !data||data.lang!==revision.story.settings.language?'Load voices in the story language.':
 !shots.length?'No dialogue found. Check the confirmed story.':
 missing.length&&!data.autoConsent?(data.providerStatus||'')+' Open Voice Studio and enable automatic voices once or select a recording for '+missing.join(', ')+'.':
 pending>=0?'Attach a recording for line '+(pending+1)+' of '+shots.length+' ('+shots[pending].speaker+') in the matching episode revision.':''
 el('makeEpisode').disabled=busy||!!message||window.rendererReady===false
 el('makeEpisode').title=window.rendererReady===false?'Check renderer diagnostics above.':message
 help.textContent=message
 help.hidden=openStudio.hidden=busy||!message||revision?.status!=='confirmed'
}
window.addEventListener('tc-voices-ready',ready)
function clear(){
 el('movieInfo').textContent=''

 const player=el('episodeMovie')
 player.pause();player.removeAttribute('src');player.load();player.hidden=true
 el('episodeFile').hidden=el('accept').hidden=true
 el('episodeFile').removeAttribute('href')
}
function show(file,canApprove){
 const needsSource=el('episodeMovie').getAttribute('src')!==file
 el('episodeMovie').hidden=false
 el('episodeFile').hidden=false;el('episodeFile').href=file
 el('accept').hidden=true
 el('episodeMovie').onloadedmetadata=()=>{
 const v=el('episodeMovie')
 if(v.getAttribute('src')!==file)return
 el('accept').hidden=!canApprove
 el('movieInfo').textContent=v.videoWidth+' × '+v.videoHeight+' · '+v.duration.toFixed(1)+'s · '+revision.story.settings.style+' · '+(v.videoWidth===720||v.videoHeight===720?'Draft':'Final')
 }
 if(needsSource)el('episodeMovie').src=file
 el('episodeMovie').onerror=()=>{
 if(!el('episodeMovie').hasAttribute('src'))return
 el('accept').hidden=true;el('episodeFile').hidden=true
 el('movieInfo').textContent='Preview unavailable. Check the output file and local server, then reload.'
 }
}
function lock(v){
 busy=v;el('resolution').disabled=v||revision?.status==='accepted';ready()
 el('stopEpisode').hidden=!v;el('stopEpisode').disabled=!v
 for(const name of ['episodeDraft','allowEdge'])el(name).disabled=v
}
function describe(s){
 const running=!['Failed','Cancelled','Complete','Interrupted'].includes(s.stage)
 lock(running)
 const time=Math.round((running&&s.started?Date.now()-s.started:s.elapsed||0)/1000)
 el('episodeProgress').textContent=[s.stage,s.total?s.done+' / '+s.total:'',s.scene?'Scene '+s.scene+' of 6':'',(s.completed??0)+' scenes complete',(s.frames??0)+' frames',time+' s',s.error||''].filter(Boolean).join(' · ')
 el('episodeProgressBar').hidden=!s.total
 if(s.total){el('episodeProgressBar').max=s.total;el('episodeProgressBar').value=s.done}
 if(s.stage==='Complete'){el('resolution').value=s.draft?'720':'1080';el('episodeDraft').checked=s.draft;localStorage.setItem('tc.resolution',el('resolution').value);show(s.video,!s.draft)}
 el('makeEpisode').textContent=running?'Generating…':s.stage==='Complete'?'Generate Video':'Retry render'
 return running
}
async function poll(token){
 if(token!==attempt||!id)return
 try{
 const s=await api({action:'status',revision:revision.id,hash:revision.hash,id})
 if(token!==attempt)return
 if(!s.stage){last=null;clear();lock(false);el('episodeProgress').textContent=s.error;return}
 // Another local window may have completed this exact failed request.
 if(s.stage==='Failed'&&/^[a-f0-9]{32}$/.test(s.verifiedRetry)&&s.verifiedRetry!==id){
  const retry=await api({action:'status',revision:revision.id,hash:revision.hash,id:s.verifiedRetry})
  if(token!==attempt)return
  if(retry.stage==='Complete'&&retry.id===s.verifiedRetry){
   id=retry.id;localStorage.setItem(key,id);last=retry;describe(retry);return
  }
 }
 last=s
 if(!describe(s))return
 }catch(e){
 if(token!==attempt)return
 el('episodeProgress').textContent='Cannot reach the local server. Restart it to reconnect. '+e.message
 }
 timer=setTimeout(()=>poll(token),1000)
}
function update(state,confirmed){
 const r=state?.current
 root.hidden=!confirmed&&!state?.video
 const k=root.hidden?'':'tc.movie.'+r.id+'.'+r.hash
 if(k===key&&revision?.status===r?.status){
 el('accept').hidden=!(confirmed&&last?.stage==='Complete'&&!last.draft&&!el('episodeMovie').error&&el('episodeMovie').readyState>0)
 return
 }
 key=k;revision=r;last=null;attempt++;clearTimeout(timer);lock(false);clear()
 el('episodeProgress').textContent='';el('episodeProgressBar').hidden=true
 el('makeEpisode').textContent='Generate Video'
 el('filmControls').hidden=!!state?.video
 if(!k)return
 el('allowEdge').checked=false
 ready()
 if(state.video){el('resolution').value='1080';show(state.video,false);return}
 id=localStorage.getItem(key)
 if(id)poll(attempt)
}
el('makeEpisode').onclick=async()=>{
 if(!revision||busy)return
 const token=++attempt;last=null
 clear();lock(true)
 el('episodeProgress').textContent='Starting…'
 const k=key
 el('stopEpisode').disabled=true
 if(k)localStorage.removeItem(k)
 try{
 el('episodeProgress').textContent='Checking voice availability and free project access…'
 await window.voicePreflight?.([...new Set(revision.story.scenes.flatMap(scene=>scene.shots.map(h=>h.speaker)))])
 if(token!==attempt||key!==k)return
 const s=await api({action:'start',revision:revision.id,hash:revision.hash,edge:false,draft:el('episodeDraft').checked,previous:id,profiles:window.voiceSnapshot?.profiles,mode:el('vmode').value,corrections:window.episodeCorrections?.(revision.id),recordings:window.episodeRecordings?.(revision.id)})
 if(!s.id)throw Error(s.error)
 localStorage.setItem(k,s.id)
 if(token!==attempt)return
 id=s.id;last=null;poll(token)
 }catch(e){if(token===attempt){lock(false);el('episodeProgress').textContent=e.message}}
}
el('stopEpisode').onclick=async()=>{
 if(!id)return
 try{const reply=await api({action:'cancel',revision:revision.id,hash:revision.hash,id})
 if(!reply.stage)throw Error(reply.error)
 el('episodeProgress').textContent='Stopping at a safe boundary…'
 }catch(e){el('episodeProgress').textContent='Cancellation not confirmed. Reconnect and retry.'}
}
window.addEventListener('storage',event=>{
 if(event.key==='tc.castModified'&&revision?.status==='confirmed'){
 window.dispatchEvent(new Event('tc-story'))
 if(!busy){clear();last=null;attempt++;clearTimeout(timer);localStorage.removeItem(key);el('episodeProgress').textContent='Voice defaults changed in another tab. Generate again.'}
 }
})
window.addEventListener('tc-voice-change',()=>{
 if(!key||revision?.status!=='confirmed')return
 if(!busy){attempt++;clearTimeout(timer);localStorage.removeItem(key);id=null;last=null;clear();el('episodeProgress').textContent='Voice changed. Generate a fresh video.'}
})
el('resolution').value=localStorage.getItem('tc.resolution')==='720'?'720':'1080'
el('episodeDraft').checked=el('resolution').value==='720'
el('resolution').onchange=()=>{
 localStorage.setItem('tc.resolution',el('resolution').value)
 el('episodeDraft').checked=el('resolution').value==='720'
 if(key&&!busy){attempt++;clearTimeout(timer);last=null;clear();localStorage.removeItem(key);el('episodeProgress').textContent='Resolution changed. Generate a new video.'}
}
return {update,running:()=>busy,approval:()=>last?.stage==='Complete'&&!last.draft&&last.id===id?{approveVideo:true,videoJob:id}:null}
})()
