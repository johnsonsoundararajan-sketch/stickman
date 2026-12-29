require('./browser.cjs')(async page=>{
 await page.waitForFunction(()=>window.voiceSnapshot&&!document.querySelector('#voices fieldset').disabled)
 console.log(await page.evaluate(()=>{
 const get=id=>document.getElementById(id)
 if(get('vid').value!=='0'||!get('vid').selectedOptions[0].text.includes('Manual'))throw Error('selector')
 const r={id:9999999,status:'confirmed',hash:'test',story:{settings:{language:'ta'},scenes:[{shots:[{speaker:'john'}]}]}}
 window.voiceSnapshot={lang:'ta',profiles:{}}
 window.EpisodePanel.update({current:r},true)
 const btn=get('makeEpisode')
 if(!btn.disabled||!btn.title.includes('john'))throw Error('missing voice '+btn.title)
 window.voiceSnapshot.profiles.john={provider:'recording',rights:true}
 window.dispatchEvent(new Event('tc-voices-ready'))
 if(!btn.disabled||!btn.title.includes('line 1'))throw Error('missing line '+btn.title)
 window.episodeRecordings=()=>({0:'fixture'})
 window.dispatchEvent(new Event('tc-voices-ready'))
 if(btn.disabled)throw Error('unexpected block '+btn.title)
 return 'Selector and three render readiness states passed'
 }))
})
