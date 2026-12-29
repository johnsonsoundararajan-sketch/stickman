(()=>{
'use strict'
const by=id=>document.getElementById(id)
const settings=['seconds','language','style','ratio','provider','idea']
const content=['script','owner','episodeTitle']
const ids=[...settings,...content]
const buttons=['generate','manual','save','confirmStory','accept','nextEpisode','retry','offline']
const cast=['John','Ram','Siva','Priyanka','Aari']
for(let x of cast)by('owner').add(new Option(x,x.toLowerCase()))
const skeleton=['Hook','Setup','Conflict','Escalation','Climax','Resolution'].map((b,i)=>'['+b+']\n'+cast[i%5]+': ').join('\n\n')
let state,busy=false,dirty=false,attempt,download,viewing=false
const current=()=>state?.current
const accepted=()=>current()?.status==='accepted'
const key=()=> 'tc.wip.'+state.number
function options(){
 return {...Object.fromEntries(settings.map(id=>[id,by(id).value])),seconds:Number(by('seconds').value),number:state.number}
}
function note(text=''){
 by('feedback').textContent=text
 by('edNotice').textContent=text
}
function update(){
 const locked=accepted()||viewing
 const manual=by('provider').value==='manual'
 const confirmed=current()?.status==='confirmed'&&!dirty&&!viewing
 for(let id of ids)by(id).disabled=busy||locked
 for(let id of buttons)by(id).disabled=busy
 by('resolution').disabled=locked||EpisodePanel.running();by('episode').disabled=busy;by('revision').disabled=busy
 by('generate').textContent=manual?'Open manual editor':current()?'Regenerate Story':'Generate Story'
 by('generate').hidden=locked
 by('manual').hidden=locked||manual
 by('save').hidden=by('confirmStory').hidden=locked||confirmed
 EpisodePanel.update(state,confirmed)
 by('nextEpisode').hidden=!accepted()||viewing
 by('acceptNote').textContent=viewing?'Read-only earlier revision. Select the latest revision to return.':accepted()?'Accepted for story continuity. This episode is read-only.':confirmed?'Render with your saved voices. Review the full-resolution movie before approving it. Drafts cannot become canon.':'Confirm freezes a revision for review. Video approval unlocks the next episode.'
 by('sourceNote').textContent=manual?'Enter or paste the script yourself. No provider is contacted.':by('provider').value==='online'?'Sending the idea and prior context to '+state.online+' on generation. Free endpoints only. Avoid private information.':'Local bilingual story grammar, with no network calls. The idea guides theme selection. Locations and actions follow the dialogue.'
 if(dirty){by('plan').hidden=true;by('status').textContent='Unsaved changes';by('runtime').textContent='Save to estimate';by('synopsis').textContent=''}
}
function mark(){
 if(!state||busy||accepted()||viewing)return
 dirty=true
 localStorage.setItem(key(),JSON.stringify({id:current()?.id,fields:Object.fromEntries(ids.map(i=>[i,by(i).value]))}))
 update()
}
for(let id of ids)by(id).addEventListener('input',mark)
function node(tag,parent,text,cls){
 const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;parent.append(el);return el
}
function display(d,revision){
 by('editor').hidden=!d
 by('plan').hidden=!d
 if(!d){for(let id of content)by(id).value=id==='owner'?'john':'';return}
 by('episodeTitle').value=d.title;by('script').value=d.script;by('owner').value=d.owner
 by('status').textContent='Episode '+d.number+' · '+revision
 by('runtime').textContent='≈ '+d.estimatedSeconds+' s reading time'
 by('synopsis').textContent=d.summary
 const root=by('shots');root.replaceChildren()
 node('p',root,d.settings.style+' · '+d.settings.ratio+' · 30 fps target. Provisional timing before audio.','quiet')
 for(let scene of d.scenes){
 const fold=node('details',root,'')
 node('summary',fold,scene.beat+' · '+scene.shots.length+' lines')
 for(let s of scene.shots){
 let row=node('div',fold,'','shot')
 node('b',row,s.speaker.toUpperCase()+' · '+s.estimatedSeconds+' s')
 node('div',row,s.dialogue)
 node('div',row,[s.expression,s.body,s.gesture,s.camera,s.angle].join(' · '),'sub')
 node('div',row,s.listener.id+' · '+s.listener.action+' · '+s.listener.expression+'　'+Object.entries(s.positions).map(([id,p])=>id+' x '+p.x).join(' / '),'sub')
 }
 }
 if(download)URL.revokeObjectURL(download)
 download=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}))
 by('exportPlan').href=download;by('exportPlan').download='triple-circuit-'+d.number+'.json'
}
function refresh(data){
 state=data;dirty=false;viewing=false
 by('ready').textContent='Local memory · '+data.history.length+' accepted'
 const sel=by('episode');sel.replaceChildren()
 for(let i=1;i<=state.next;i++)sel.add(new Option('Episode '+i+(i<state.next?' · accepted':''),i))
 sel.value=data.number
 const online=by('provider').options[2];online.disabled=!data.online
 if(data.online)online.textContent='Free AI · '+data.online
 for(let i of settings)by(i).value=data.options[i]??(i==='idea'?'':by(i).options[0].value)
 const history=by('history');history.replaceChildren()
 if(!data.history.length)node('p',history,'This is the series opener. No earlier episode is required.','quiet')
 else{
 const fold=node('details',history,'');node('summary',fold,'Previously · '+data.history.at(-1).title)
 for(const h of data.history){
 node('b',fold,'E'+h.number+'　'+h.title)
 node('p',fold,h.summary+'　'+h.ending)
 }
 node('p',fold,'Next check belongs to '+data.history.at(-1).thread.owner+'.','quiet')
 }
 by('revision').replaceChildren(...data.revisions.map(r=>new Option('v'+r.rev+' · '+r.status,r.id)))
 const r=current()
 window.castContext={lang:by('language').value,revision:r?.status==='confirmed'?r.id:null}
 window.dispatchEvent(new Event('tc-story'))
 display(r?.story,r?'v'+r.revision+' · '+r.status:'')
 const saved=JSON.parse(localStorage.getItem(key())||'null')
 if(saved&&!accepted()&&saved.id===r?.id){
 for(let i of ids)by(i).value=saved.fields[i]
 dirty=true;by('editor').hidden=!by('script').value
 note('Restored local edits. Save to create a revision.')
 }
 localStorage.setItem('tc.last',String(state.number))
}
async function request(action,extra={}){
 if(busy)return
 busy=true;attempt=()=>request(action,extra)
 by('retry').hidden=by('offline').hidden=true
 note(action==='generate'?'Composing the story…':'')
 if(state)update()
 try{
 let data={action,number:state?.number,id:current()?.id,hash:current()?.hash,...extra}
 if(state&&['generate','save','confirm'].includes(action))Object.assign(data,{options:options(),title:by('episodeTitle').value,script:by('script').value,owner:by('owner').value})
 const response=await fetch('/api/story',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const out=await response.json()
 if(!out.ok)throw Error(out.error)
 note()
 if(action==='revision'){
 viewing=extra.id!==current().id;dirty=false
 display(out.data,by('revision').selectedOptions[0].textContent)
 for(let id of settings)by(id).value=out.data.settings[id]
 }else{
 if(action!=='load')localStorage.removeItem(key())
 refresh(out.data)
 if(action==='generate')note('Draft saved locally. Review the six beats before confirming.')
 if(action==='accept')note('Accepted. Episode '+state.next+' is available.')
 }
 }catch(e){
 note(e.message+' Your saved revisions are unchanged.')
 by('retry').hidden=false;by('retry').disabled=false
 if(state){
 by('episode').value=state.number
 by('offline').hidden=by('provider').value!=='online'
 }else if(extra.number){busy=false;return request('load')}
 else by('ready').textContent='Local server unavailable'
 }finally{busy=false;if(state)update()}
}
function manual(){
 by('provider').value='manual'
 if(!by('script').value)by('script').value=skeleton
 by('editor').hidden=false;mark();by('episodeTitle').focus()
}
by('episode').onchange=()=>request('load',{number:Number(by('episode').value)})
by('revision').onchange=()=>{
 if(dirty){by('revision').value=current()?.id;note('Save your changes before viewing another revision.');return}
 request('revision',{id:Number(by('revision').value)})
}
by('generate').onclick=()=>{
 if(by('provider').value==='manual')return manual()
 if(dirty&&by('script').value&&by('script').value!==current()?.story.script&&!confirm('Replace your unsaved dialogue with a new draft?'))return
 request('generate')
}
by('manual').onclick=manual
by('offline').onclick=()=>{by('provider').value='offline';mark();note('Offline selected. Generate when ready.')}
by('retry').onclick=()=>attempt()
by('save').onclick=()=>request('save')
by('confirmStory').onclick=()=>request('confirm')
by('accept').onclick=()=>{const approval=EpisodePanel.approval();if(approval&&confirm('Approve this video as permanent series history? This locks the episode.'))request('accept',approval)}
by('nextEpisode').onclick=()=>request('load',{number:state.number+1})
by('stories').querySelectorAll('button,select,input').forEach(el=>{if(!el.closest('#voices')&&el.id!=='resolution')el.disabled=true})
request('load',{number:Number(localStorage.getItem('tc.last'))||undefined})
})()

