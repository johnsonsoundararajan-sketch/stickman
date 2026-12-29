const fs=require('fs'),assert=require('assert'),cp=require('child_process')
process.env.TC_STORY_DB='data/test-voice-'+process.pid+'.sqlite3'
cp.execFileSync('python',['-X','utf8','voice/api.py','--seed'])
require('./browser.cjs')(async p=>{
 const wait=async s=>{await p.waitForFunction(()=>!document.querySelector('#voices fieldset').disabled,null,{timeout:160000})
 const t=await p.textContent('#vstatus');console.log(t);assert(t.includes(s),t)}
 await wait('10 lines')
 await p.click('#vrender');await wait('30.00')
 const v=p.locator('#vresult video')
 console.log(await v.getAttribute('src'))
 await v.evaluate(async v=>{v.muted=true;await v.play();v.currentTime=23})
 await p.waitForFunction(()=>document.querySelector('#vresult video').currentTime>23.1)
 await p.selectOption('#vl','en');await wait('Confirm')
 await p.selectOption('#vid',await p.locator('#vid option').filter({hasText:'Microsoft David'}).getAttribute('value'))
 await p.fill('#vrate','4');await p.click('#vpreview');await wait('Preview ready')
 await p.click('#vsave');await wait('Default saved')
 await p.reload();await wait('10 lines')
 await p.selectOption('#vl','en');await wait('Confirm')
 assert.equal(await p.inputValue('#vrate'),'4')
 await p.locator('#voices details').first().locator('summary').click()
 const sample=JSON.parse(fs.readFileSync('data/voices/proof.json')).entries[0].id
 await p.setInputFiles('#vfile','data/voices/'+sample+'.wav');await wait('Take ready')
 await p.click('#vpreview');await wait('Preview ready')
 await p.evaluate(()=>{
 const ctx=new AudioContext(),dest=ctx.createMediaStreamDestination(),o=ctx.createOscillator()
 o.connect(dest);o.start()
 navigator.mediaDevices.getUserMedia=async()=>dest.stream
 })
 await p.click('#vmic');await p.waitForTimeout(1200);await p.click('#vmic')
 await p.waitForFunction(()=>document.querySelector('#vstatus').textContent.includes('Take ready'))
 await p.click('#vpreview');await wait('Preview ready')
 console.log('Synthetic microphone capture passed')
 console.log('Upload, saved SAPI, proof playback passed')
})

