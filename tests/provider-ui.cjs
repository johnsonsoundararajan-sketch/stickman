const assert=require('node:assert/strict')
require('./browser.cjs')(async page=>{
 await page.waitForFunction(()=>window.voiceSnapshot&&!document.querySelector('#voices fieldset').disabled)
 const result=await page.evaluate(()=>{
 const get=id=>document.getElementById(id)
 const choose=v=>{get('vprovider').value=v;get('vprovider').dispatchEvent(new Event('change'))}
 choose('edge')
 if(!get('vpreview').disabled)throw Error('Edge active')
 choose('gemini')
 if(get('discover').hidden||get('gconsent').hidden)throw Error('Gemini controls missing')
 const msg=get('providerState').textContent
 choose('recording')
 if(get('recordPanel').hidden||get('vpreview').disabled)throw Error('Manual unavailable')
 const r={id:9999998,status:'confirmed',hash:'fixture',story:{settings:{language:'ta'},scenes:[{shots:[{speaker:'john'}]}]}}
 window.voiceSnapshot={lang:'ta',automatic:['john'],profiles:{john:{provider:'gemini',consent:true}}}
 window.EpisodePanel.update({current:r},true)
 return [msg,get('makeEpisode').disabled]
 })
 assert.equal(result[1],false)
 console.log('Automatic gate and provider controls passed.',result[0])
})

