const assert=require('node:assert/strict')
const {guard,execute}=require('../voice/gemini.cjs')
process.env.GEMINI_API_KEY='fixture'
process.env.TC_GOOGLE_ACCESS_TOKEN='test'
let billing=true,called=0
const model='gemini-3.8-flash-tts'
global.fetch=async(input,init)=>{
 const u=new URL(input.url||input)
 if(u.hostname==='apikeys.googleapis.com')return Response.json({parent:'projects/1/locations/global',name:'projects/1/locations/global/keys/abc'})
 if(u.hostname==='cloudbilling.googleapis.com')return Response.json({billingEnabled:billing})
 assert.equal(u.hostname,'generativelanguage.googleapis.com')
 called++
 if(u.pathname.endsWith('/models'))return Response.json({models:[{name:'models/'+model,version:'001',supportedGenerationMethods:['generateContent']},{name:'models/paid'}]})
 if(u.pathname.endsWith('/voices'))return Response.json({voices:[{id:'Kore',display_name:'Kore',gender:'female'}]})
 assert(u.pathname.endsWith(model+':generateContent'))
 const body=JSON.parse(init?.body||await input.text())
 assert.equal(body.generationConfig.speechConfig.voiceConfig.voice,'Kore')
 assert(body.contents[0].parts[0].speechMetadata.style)
 return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{inlineData:{data:'UklGRg==',mimeType:'audio/wav'}}]}}]})
}
;(async()=>{
 await assert.rejects(execute({discover:true}),/Billing/)
 assert.equal(called,0)
 billing=false
 const data=await execute({discover:true})
 assert.equal(data.models.length,1)
 assert.equal(data.voices[0].id,'Kore')
 const p={profile:{model,id:'Kore',rate:0,intensity:55},lang:'ta',text:'என்னடா?',direction:{delivery_instruction:'Curious'}}
 assert.equal((await execute(p)).audio,'UklGRg==')
 await assert.rejects(execute({...p,profile:{model:'paid',id:'Kore'}}),/Unverified/)
 await assert.rejects(guard('k','t',async()=>Response.json({},{status:429})),/Quota/)
 console.log('SDK fixtures passed')
})()
