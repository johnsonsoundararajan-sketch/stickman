(()=>{
const root=document.getElementById('voices')
root.innerHTML=`<style>
#voices{margin:26px 0;background:#162e43;padding:22px;border:1px solid #365268;border-radius:20px}
#voices fieldset{border:none;padding:0;margin:0;min-width:0}#voices .vr{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:14px 0}
#voices button,#voices input,#voices select{font:inherit;padding:10px;border-radius:8px;max-width:100%;box-sizing:border-box}
#voices button{background:#8be0ce;color:#102335;border:0;cursor:pointer;font-weight:600}
#voices button:disabled{opacity:.45}#voices input[type=number]{width:86px}#voices input[type=text]{width:100%;background:#102335;color:white;border:1px solid #63849c}#voices hr{border:1px solid #365268;margin:22px 0}
#voices small{letter-spacing:1px}#voices audio{max-width:100%}#voices video{display:block;margin-top:18px}
#voices [hidden]{display:none!important}#voices .vr>*{min-width:0;max-width:100%}#voices p{overflow-wrap:anywhere}</style>
<h2>Voice Studio</h2><p>₹0 · Automatic speech or manual takes. No paid fallback.</p>
<div class="vr"><label><input type="checkbox" id="castConsent"> Authorize Gemini free-tier processing for Tamil and English previews and dialogue for current and future characters. Google may use content to improve products. Keep sensitive material out. Replace archived Edge defaults only.</label>
<button id="autoCast">Enable automatic voices</button><span role="status" id="castNotice"></span></div>
<label>Filter saved performances <select id="vfilter"><option value="">All profiles</option></select></label>
<div id='voiceMap'></div>
<fieldset><div class="vr"><select aria-label="Voice language" id="vl"><option value="ta">Tamil</option><option value="en">English</option></select><button id="reloadV">Load voices & episodes</button></div>
<div class="vr"><select id="va" aria-label="Character"></select><span id="vp"></span></div>
<div class="vr"><label>Provider <select id="vprovider"><option value="edge">Microsoft Free TTS</option><option value="gemini">Google Gemini Free TTS</option><option value="recording">Manual Recording</option></select></label><button id="discover">Discover Gemini voices</button><select aria-label="Speech model" id="gmodel"></select></div>
<p role="status" id="providerState"></p>
<label id="gconsent"><input type="checkbox" id="gok"> I authorize Google free-tier processing of previews and this character’s dialogue. Google may use submitted content to improve products. Use only non-sensitive dialogue.</label>
<div class="vr"><select id="vid"  aria-label="Voice"></select><label id="pace">Speaking speed <select id="grate"><option value="-1">Relaxed</option><option value="0">Natural</option><option value="1">Brisk</option></select></label><label>Emotion <select id="vstyle"></select></label><label>Intensity <input id="venergy" type="range" min="0" max="100" value="55"></label></div>
<p id="manualInfo">Direction is for the performer. The recording supplies the actual emotion, speed and pitch.</p>
<div class="vr"><label><input type="checkbox" id="vrights"> I have permission to use these takes and the performer’s voice in monetized videos.</label></div>
<details><summary>Describe this recording for the library</summary><div id="vtags" class="vr"></div></details><p id="vdefault"></p>
<input id="vtext" type="text" maxlength="360" aria-label="Sample text">
<div class="vr"><button id="vguide">Suggest delivery</button><button id="vreset">Undo edits</button><button id="castReset">Reset to default</button><button id="vpreview">Generate Preview</button><audio controls id="vsample"></audio><a id="vdownload" hidden download="take.wav">Download sample</a><button id="vpin">Keep A</button><button id="vsave">Save custom voice</button></div>
<p id="vnotes" role="status"></p><div class="vr" hidden id="vcompare">Take A <audio id="vfirst" controls></audio>Compare with the new preview above using the same words.</div>
<details open id="recordPanel"><summary>Record or upload a take</summary><p>Choose Manual recording and preview a take before saving. Attach a separate take to each line for that actor.</p>
<div class="vr"><button id="vmic">Start recording</button><input id="vfile" aria-label="Audio upload" type="file" accept="audio/*"></div><audio controls id="vtake"></audio></details>
<hr><h2>Dialogue timeline</h2><p>Automatic voices read the dialogue at render time. Attach takes only for manual speakers. Confirm pronunciation, wording and emotion by listening. Attachments stay in this tab until reload.</p>
<div class="vr"><select aria-label="Episode revision" id="vep"></select><select aria-label="Lip sync" id="vmode"><option value="phonetic">Rhubarb · approximate phonetic</option><option value="audio">Approximate · word + energy</option></select></div>
<details open><summary>Pronunciation & line recordings</summary><div class="vr"><select id="vline" aria-label="Dialogue line"></select><button id="vattach">Attach current take</button><button id="vclear">Clear take</button></div>
<input id="vcorr" type="text" maxlength="360" placeholder="Optional spoken reading, including mixed Tamil and English" aria-label="Pronunciation override"><p id="vattached"></p></details>
<div class="vr"><button id="vprep">Prepare audio</button><button id="vrender">Render 30 s proof</button></div>
</fieldset><p id="vstatus" role="status"></p><div id="vresult"></div></section>`
const el=s=>root.querySelector('#'+s), val=s=>el(s).value, status=s=>el('vstatus').textContent=s
let data,preview,take,rec,firstText,edits={},lines=[],versions=[]
const tagList=['Male','Female','Young adult','Adult','Calm','Energetic','Conversational','Expressive','Narration']
for(const tag of tagList){
 el('vfilter').add(new Option(tag,tag))
 const l=document.createElement('label'),input=document.createElement('input')
 input.type='checkbox';input.value=tag;input.onchange=invalidate
 l.append(input,' '+tag);el('vtags').append(l)
}
el('vfilter').onchange=mappings
function choices(id,values){el(id).replaceChildren(...values.map(([v,s])=>new Option(s,v)))}
function clear(){el('vresult').querySelectorAll('audio,video').forEach(v=>v.pause());el('vresult').replaceChildren()}
function invalidate(){preview=null;el('vdownload').hidden=true;el('vnotes').textContent='';el('vsave').disabled=true;el('vsample').removeAttribute('src');clear()}
async function api(action,q={}){
 const res=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,lang:val('vl'),...q})})
 const v=await res.json()
 if(v.error)throw Error(v.error)
 return v
}
async function run(fn){
 root.querySelector('fieldset').disabled=true;status('Processing…')
 try{await fn()}catch(e){status(e.message+' · Retry when ready.')}finally{root.querySelector('fieldset').disabled=false}
}
function providerView(saved){
 invalidate()
 const mode=val('vprovider'),auto=mode==='gemini',manual=mode==='recording'
 versions=manual?[{provider:'recording',id:'own'}]:auto?data.voices:[]
 choices('vid',versions.map((v,i)=>[i,manual?'Manual recording · Record or upload':[v.name,v.locale,v.gender,v.accent].filter(Boolean).join(' · ')]))
 choices('gmodel',data.models.map(m=>[m.model,m.model]))
 if(!manual){
  const i=versions.findIndex(v=>v.id===saved?.id)
  if(i>=0)el('vid').value=i
  else el('vid').add(new Option(auto?'Select a discovered voice':'Unavailable','',true,true),0)
 }
 if(auto&&saved?.model)el('gmodel').value=saved.model
 el('grate').value=auto?saved?.rate||0:0
 el('gok').checked=!!data.autoConsent
 for(const id of ['discover','gmodel','pace','gconsent'])el(id).hidden=!auto
 for(const id of ['manualInfo','recordPanel'])el(id).hidden=!manual
 el('vrights').closest('div').hidden=!manual
 el('vpreview').disabled=mode==='edge'||!versions.length
 el('providerState').textContent=manual?'Available · Offline · Record or upload WAV or MP3.':auto?data.geminiStatus+' Speed is a performance instruction. Pitch is unavailable.':'Unavailable · Internet required. Automated commercial rights unverified. Saved Microsoft settings are preserved.'
}
el('vprovider').onchange=()=>providerView(data.profiles[val('va')]?.provider===val('vprovider')?data.profiles[val('va')]:null)
el('discover').onclick=()=>run(async()=>{
 const response=await api('refresh',{provider:'gemini'})
 data=response
 providerView(data.profiles[val('va')]);mappings()
 status('Free project verified for discovery. Preview to test quota and pronunciation.')
})
function actor(){
 invalidate();take=null;firstText=null;el('vfirst').removeAttribute('src');el('vcompare').hidden=true;el('vrights').checked=false;el('vtake').removeAttribute('src')
 const a=val('va'),d=data.profiles[a]
 el('vp').textContent=data.actors[a];for(const input of el('vtags').querySelectorAll('input'))input.checked=!!d?.tags?.includes(input.value)
 el('vdefault').textContent=d?'Saved · '+d.provider+' / '+d.id+' · speed '+d.rate+'% · pitch '+d.pitch:'No saved default'
 el('vprovider').value=d?.provider==='gemini'?'gemini':d?.provider==='recording'?'recording':data.models.length?'gemini':'recording'
 providerView(d?.provider===val('vprovider')?d:null)
 el('vstyle').value=d?.emotion||'auto';el('venergy').value=d?.intensity??55
 el('vtext').value=val('vl')==='ta'?'அட, நம்ம ப்ராஜெக்ட் வேலை செய்யுதே!':'Wait, our project actually works!'
 if(d?.provider==='gemini')el('vdefault').textContent='Saved · Gemini · '+d.id+' · '+d.model
 if(d&&!['gemini','recording'].includes(d.provider))el('vdefault').textContent+=' · Archived, commercial permission unverified'
 if(['gemini','recording'].includes(d?.provider)&&data.readings[a])el('vtext').value=data.readings[a]
 if(data.samples[a]&&['gemini','recording'].includes(d?.provider))el('vsample').src='/api/voice/'+data.samples[a]+'.wav'
}
function profile(){
 const v=versions[val('vid')]
 if(!v)throw Error('Choose a discovered voice')
 if(v.provider==='gemini'){
  const model=data.models.find(m=>m.model===val('gmodel'))
  if(!model||!el('gok').checked)throw Error('Select a model and authorize free-tier processing first.')
  return {...model,provider:'gemini',id:v.id,rate:+val('grate'),pitch:0,emotion:val('vstyle'),intensity:+val('venergy'),consent:true}
 }
 if(!el('vrights').checked)throw Error('Confirm commercial rights before using a take.')
 return {provider:v.provider,id:v.id,rate:0,pitch:0,tags:Array.from(el('vtags').querySelectorAll('input:checked'),x=>x.value),rights:true,emotion:val('vstyle'),intensity:el('venergy').valueAsNumber}
}
function line(){
 const edit=edits[val('vline')]||{}
 el('vcorr').value=edit.correction||''
 const direction=lines[+val('vline')]?.direction
 el('vattached').textContent=(edit.recording?'Take attached. ':'')+(direction?guidance(direction):'')
}
window.episodeCorrections=rid=>+val('vep')===rid?Object.fromEntries(Object.entries(edits).filter(([,v])=>v.correction).map(([k,v])=>[k,v.correction])):{}
window.episodeRecordings=rid=>+val('vep')===rid?Object.fromEntries(Object.entries(edits).filter(([,v])=>v.recording).map(([k,v])=>[k,v.recording])):{}
const revisionEdits={}
let selectedRevision
async function episode(){
 clear();selectedRevision=val('vl')+'-'+val('vep');edits=revisionEdits[selectedRevision]??={};lines=[]
 const ok=val('vep')!==''
 el('vrender').hidden=val('vep')!=='0';el('vprep').disabled=!ok
 const target=selectedRevision
 if(ok){
 const result=await api('lines',{revision:+val('vep')})
 if(target!==selectedRevision)return
 lines=result.lines
 }
 choices('vline',lines.map((x,i)=>[i,(i+1)+' · '+x.speaker+' — '+x.text]))
 line();window.dispatchEvent(new Event('tc-voices-ready'));status(ok?lines.length+' lines · '+(data.rhubarb?'Rhubarb installed':'Rhubarb unavailable. Select word + energy explicitly.'):'Confirm an episode in this language and reload.')
}
function mappings(){
 const lang=val('vl')
 const map=el('voiceMap')
 map.replaceChildren()
 const missing=[],automatic=[]
 for(const name of Object.keys(data.actors)){
 const cfg=data.profiles[name]
 const auto=cfg?.provider==='gemini'&&cfg.consent&&data.voices.some(v=>v.id===cfg.id)&&data.models.some(m=>m.model===cfg.model&&m.version===cfg.version)
 if(auto)automatic.push(name)
 const available=auto||cfg?.provider==='recording'&&cfg.rights&&cfg.id==='own'
 if(!available&&data.required.includes(name))missing.push(name)
 if(val('vfilter')&&!cfg?.tags?.includes(val('vfilter')))continue
 const b=document.createElement('button');b.type='button'
 const title=document.createElement('b');title.textContent=name[0].toUpperCase()+name.slice(1)
 const sub=document.createElement('span');sub.textContent=auto?(cfg.default?'Default · ':'Gemini · ')+(data.voices.find(v=>v.id===cfg.id)?.name||cfg.id):available?'Approved take':cfg?'Archived':'Select voice'
 b.append(title,sub);b.onclick=()=>{el('va').value=name;actor()};map.append(b)
 }
 document.getElementById('castState').textContent=(lang==='ta'?'Tamil':'English')+' · '+(data.required.length-missing.length)+'/'+data.required.length+' required profiles ready'
 el('castNotice').textContent=Object.values(data.issues||{}).join(' ')|| (data.autoConsent?'Automatic defaults enabled for both languages.':data.geminiStatus)
 el('castReset').disabled=!data.autoConsent
 el('autoCast').textContent=data.autoConsent?'Refresh automatic voices':'Enable automatic voices'
 el('castConsent').closest('label').hidden=!!data.autoConsent
 window.voiceSnapshot={lang,missing,automatic,profiles:data.profiles,autoConsent:data.autoConsent,issues:data.issues,providerStatus:data.geminiStatus}
 window.dispatchEvent(new Event('tc-voices-ready'))
}
async function load(provider,action=provider?'refresh':'list'){
 const who=val('va'),old=val('vep')
 const requestedLanguage=val('vl')
 const response=await api(action,{provider,actor:who,consent:el('castConsent').checked})
 if(val('vl')!==requestedLanguage)return
 data=response
 choices('vstyle',[['auto','Follow the scene'],...data.styles.map(x=>[x,x])])
 versions=[...data.voices,{id:'own',provider:'recording',locale:'Manual',gender:'recording'}]
 choices('va',Object.keys(data.actors).map(a=>[a,a[0].toUpperCase()+a.slice(1)]))
 if(who)el('va').value=who
 choices('vid',versions.map((v,i)=>[i,'Manual recording · Record or upload']))
 choices('vep',[...(val('vl')==='ta'?[[0,'Lab detector · Tamil test']]:[]),...data.episodes.map(([id,n,r])=>[id,'Episode '+n+' · revision '+r])])
 if(old&&[...el('vep').options].some(o=>o.value===old))el('vep').value=old
 if(window.castContext?.lang===val('vl')&&window.castContext.revision&&data.episodes.some(e=>e[0]===window.castContext.revision))el('vep').value=String(window.castContext.revision)
 if(!data.rhubarb){el('vmode').value='audio';el('vmode').options[0].disabled=true}
 mappings();actor();await episode()
}
for(let [id,p] of [['reloadV']])el(id).onclick=()=>run(()=>load(p))
el('vl').onchange=()=>run(()=>load())
el('va').onchange=actor
el('vep').onchange=()=>run(episode)
el('vmode').onchange=()=>{clear();window.dispatchEvent(new Event('tc-voice-change'))}
el('vline').onchange=()=>{
 line()
 const part=lines[+val('vline')]
 if(!part)return
 if(part.speaker!==val('va')){el('va').value=part.speaker;actor()}
 el('vtext').value=val('vcorr')||part.text
 invalidate()
}
for(let s of ['gok','grate','gmodel','vid','vstyle','venergy','vrights','vtext'])el(s).oninput=invalidate
function guidance(d){return d.emotion+' · '+Math.round(100*d.intensity)+'% · '+d.delivery_instruction+' Emphasize “'+d.emphasis_words.join(' ')+'”. Pause '+d.pause_before_ms+' ms before and '+d.pause_after_ms+' ms after.'}
el('vguide').onclick=()=>run(async()=>{
 const d=await api('direction',{actor:val('va'),text:val('vtext'),style:val('vstyle'),intensity:el('venergy').valueAsNumber/100})
 el('vnotes').textContent=d.dialogue+' — '+guidance(d)
})
el('vreset').onclick=actor
for(const id of ['autoCast','castReset'])el(id).onclick=()=>run(async()=>{
 const action=id==='castReset'?'resetDefault':data?.autoConsent?'refresh':'initialize'
 if(action==='initialize'&&!el('castConsent').checked)throw Error('Check the processing consent box first.')
 try{await load('gemini',action)}
 catch(e){el('castNotice').textContent=e.message;throw e}
 localStorage.setItem('tc.castModified',String(Date.now()))
 window.dispatchEvent(new Event('tc-voice-change'))
})
window.voicePreflight=async speakers=>{
 const snapshot=window.voiceSnapshot
 if(!snapshot||snapshot.lang!==val('vl'))throw Error('Reload Voice Studio in the story language.')
 if(speakers.every(a=>snapshot.profiles[a]?.provider==='recording'&&snapshot.profiles[a].rights))return
 const fresh=await api('preflight')
 if(snapshot!==window.voiceSnapshot)throw Error('Voice selection changed. Retry.')
 data=fresh
 mappings()
 for(const a of speakers){
  const cfg=data.profiles[a]
  if(cfg?.provider==='recording'&&cfg.rights)continue
  if(!window.voiceSnapshot.automatic.includes(a))throw Error(data.issues?.[a]||'Saved voice or model unavailable for '+a+'. Check Voice Studio.')
 }
}
el('vpin').onclick=()=>{if(!preview)return status('Preview a take first.');firstText=val('vtext');el('vfirst').src=el('vsample').src;el('vcompare').hidden=false}
el('vpreview').onclick=()=>run(async()=>{
 if(val('vprovider')==='recording'&&!take)throw Error('Record or upload a voice take before previewing.')
 const cfg=profile()
 if(firstText&&firstText!==val('vtext'))throw Error('Use identical dialogue to compare, or reset settings.')
 const result=await api('preview',{actor:val('va'),profile:cfg,text:val('vtext'),recording:cfg.provider==='recording'?take:null});preview=result.sample;el('vnotes').textContent=result.quality.seconds.toFixed(2)+' seconds · '+result.quality.review
 el('vsample').src='/api/voice/'+preview+'.wav';el('vdownload').href=el('vsample').src;el('vdownload').hidden=false;el('vsave').disabled=false;status('Preview ready')
 await el('vsample').play()
})
el('vsave').onclick=()=>run(async()=>{
 await api('save',{actor:val('va'),profile:profile(),sample:preview,text:val('vtext')})
 data.profiles[val('va')]=profile();data.samples[val('va')]=preview;data.readings[val('va')]=val('vtext')
 mappings();el('vdefault').textContent='Saved · '+profile().provider+' · '+profile().id;localStorage.setItem('tc.castModified',String(Date.now()));window.dispatchEvent(new Event('tc-voice-change'));status(val('vprovider')==='gemini'?'Default saved. Dialogue will be voiced automatically.':'Default saved. Attach this take only to the line you recorded.')
})
async function upload(blob){
 invalidate();take=null
 if(blob.size>10485760)throw Error('Maximum size is 10 MB')
 const data=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(blob)})
 take=(await api('upload',{data})).token
 el('vtake').src=URL.createObjectURL(blob);el('vid').value=versions.length-1;status('Take ready. Preview or attach to a line.')
}
el('vfile').onchange=e=>run(()=>upload(e.target.files[0]))
el('vmic').onclick=async()=>{
 if(rec?.state==='recording'){rec.stop();return}
 let stream
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true});rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>run(()=>upload(e.data))
 rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());el('vmic').textContent='Start recording'}
 rec.start();el('vmic').textContent='Stop recording'
 const current=rec;setTimeout(()=>{if(current.state==='recording')current.stop()},29000)
 }catch(e){stream?.getTracks().forEach(t=>t.stop());status(e.message)}
}
function edit(v){clear();Object.assign(edits[val('vline')]??={},v);line();window.dispatchEvent(new Event('tc-voice-change'));window.dispatchEvent(new Event('tc-voices-ready'))}
el('vcorr').oninput=()=>edit({correction:val('vcorr')})
el('vattach').onclick=()=>{
 if(!take||!el('vrights').checked)return status('Confirm rights and record or upload first.')
 if(lines[+val('vline')]?.speaker!==val('va'))return status('Select the speaker for this line first.')
 edit({recording:take});status('Attached to line '+(1+Number(val('vline'))))
}
el('vclear').onclick=()=>edit({recording:null})
for(const [id,action] of [['vprep','prepare'],['vrender','render']])el(id).onclick=()=>run(async()=>{
 clear();status('Processing lines sequentially with saved voices…')
 const result=await api(action,{revision:+val('vep'),profiles:data.profiles,mode:val('vmode'),edits})
 const path='/api/voice/'+result.job+'/'
 const player=document.createElement(result.video?'video':'audio');player.controls=true;player.src=result.video||path+'master.wav'
 const link=document.createElement('a');link.href=path+'timeline.json';link.textContent='Download timing JSON';link.download='timeline.json'
 el('vresult').append(player,link)
 if(action==='prepare')for(const style of ['2D','2.5D']){
 const button=document.createElement('button')
 button.textContent='Render '+style+' · 9∶16'
 button.onclick=()=>run(async()=>{
 status('Rendering '+style+' locally. Keep this page open…')
 const {video}=await api('cinema',{job:result.job,style})
 const clip=document.createElement('video');clip.src=video;clip.controls=true;clip.style.maxHeight='70vh'
 el('vresult').querySelectorAll('video').forEach(v=>{v.pause();v.remove()});el('vresult').append(clip);status(style+' ready')
 })
 el('vresult').append(button)
 }
 status(result.seconds.toFixed(2)+' seconds · '+val('vmode'))
})
root.querySelector('fieldset').disabled=true
let version=0
function sync(){
 const seq=++version
 const desired=window.castContext
 if(desired)el('vl').value=desired.lang
 run(async()=>{await load();if(seq!==version&&window.castContext?.lang!==val('vl'))sync()})
}
window.addEventListener('tc-story',sync)
document.getElementById('language').addEventListener('change',()=>{
 window.castContext={lang:document.getElementById('language').value};sync()
})
sync()
})()

