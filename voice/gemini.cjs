// Only models with free standard input AND audio output. Never use a paid project.
const eligible=new Set(['gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'])
function stop(message){throw Object.assign(new Error(message),{safe:true})}
async function guard(key,token,request=fetch){
 if(!key||!token)stop('Set GEMINI_API_KEY and TC_GOOGLE_ACCESS_TOKEN in the server environment. Billing verification required.')
 async function get(url){
  const r=await request(url,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(12000)})
  if(!r.ok)stop(r.status===429?'Quota or rate limit reached. Stop and retry after reset.':'Cannot verify free project. Check lookup and billing read permissions or refresh the access token.')
  return r.json()
 }
 const info=await get('https://apikeys.googleapis.com/v2/keys:lookupKey?keyString='+encodeURIComponent(key))
 const project=/^projects\/(\d+)(?:\/locations\/global)?$/.exec(info.parent)?.[1]
 if(!project||!info.name)stop('API key project not verified.')
 const billing=await get('https://cloudbilling.googleapis.com/v1/projects/'+project+'/billingInfo')
 if(billing.billingEnabled!==false||billing.billingAccountName)stop('Billing linked or unverified. Only an unlinked free project can be used.')
}
async function execute(q){
 const key=process.env.GEMINI_API_KEY
 if(!key)stop('Set GEMINI_API_KEY in the server environment.')
 let token=process.env.TC_GOOGLE_ACCESS_TOKEN
 if(!token){
  try{
   const {GoogleAuth}=require('google-auth-library')
   const auth=new GoogleAuth({scopes:['https://www.googleapis.com/auth/cloud-platform.read-only']})
   token=await auth.getAccessToken()
  }catch{stop('Google authorization unavailable. Configure authorized Application Default Credentials or TC_GOOGLE_ACCESS_TOKEN.')}
 }
 await guard(key,token)
 let GoogleGenAI
 try{({GoogleGenAI}=require('@google/genai'))}catch{stop('Install the optional Google GenAI SDK with npm install.')}
 const client=new GoogleGenAI({apiKey:key,vertexai:false,httpOptions:{apiVersion:'v1beta',baseUrl:'https://generativelanguage.googleapis.com',timeout:45000,retryOptions:{attempts:1}}})
 if(q.discover){
  const models=[],voices=[]
  for await(const m of await client.models.list()){
   const id=m.name?.replace(/^models\//,'')
   if(eligible.has(id)&&(!m.supportedActions||m.supportedActions.includes('generateContent')))models.push({model:id,version:m.version||id})
  }
  if(!models.length)stop('No verified free speech model available for this project.')
  let page_token
  do{
   const page=await client.voices.list({type:['prebuilt'],page_size:500,page_token},{maxRetries:0})
   for(const v of page.voices||[]){
    if(!v.id)continue
    voices.push({provider:'gemini',id:v.id,name:v.display_name||v.id,languages:v.supported_language_codes||[],locale:v.language_code||'',gender:v.gender||'',accent:v.accent||''})
   }
   page_token=page.next_page_token
  }while(page_token)
  if(!voices.length)stop('No prebuilt voices returned.')
  return {models,voices}
 }
 const {model,id,rate,intensity}=q.profile
 if(!eligible.has(model)||!id)stop('Unverified model or missing voice.')
 const style=[q.personality,q.direction.delivery_instruction,'Emotional intensity '+intensity+'%.',rate<0?'Speak a little slower.':rate>0?'Speak a little faster.':'Calm, clear natural conversation. Allow short pauses and avoid rushing.',q.lang==='ta'?'Colloquial Tamil, natural pauses.':'Conversational English, natural pauses.'].join(' ')
 const result=await client.models.generateContent({model,contents:[{role:'user',parts:[{text:q.text,speechMetadata:{style}}]}],config:{responseModalities:['AUDIO'],speechConfig:{languageCode:q.lang,voiceConfig:{voice:id}}}})
 const parts=result.candidates?.[0]?.content?.parts?.filter(p=>p.inlineData)||[]
 if(parts.length!==1||!parts[0].inlineData.data||result.candidates[0].finishReason!=='STOP')stop('Incomplete or blocked audio. Check the dialogue and selected voice.')
 return {audio:parts[0].inlineData.data}
}
module.exports={guard,execute}
if(require.main===module)execute(JSON.parse(require('fs').readFileSync(0,'utf8'))).catch(e=>({error:e.safe?e.message:e.status===429?'Free quota exhausted or rate limited. Generation stopped. Retry after reset.':e.status===400||e.status===404?'Unsupported voice, language or model. Refresh Gemini voices.':e.status===403||e.status===401?'Gemini access denied. Check the free key and region.':'Gemini unavailable. Check connection and SDK. No provider switch.'})).then(v=>process.stdout.write(JSON.stringify(v)))

