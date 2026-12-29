import edge_tts,asyncio,subprocess as sp,wave,audioop,json,pathlib
lines=[
('n','ஆற்றங்கரையில் ஒரு சின்னச் செடி, தண்ணீர் இல்லாமல் வாடியிருந்தது.'),
('a','கவின், இந்தச் செடிக்குத் தாகமா இருக்கு!'),
('b','மீனா, என் குடத்துல கொஞ்சம் தண்ணி இருக்கு. இந்தா!'),
('n','கவின் மண் குடத்தை எடுத்து, மீனாவின் கையில் கொடுத்தான்.'),
('a','குட்டிச் செடியே, மெதுவாகக் குடி!'),
('n','தண்ணீர் பட்டதும், ஒரு மஞ்சள் பூ மலர்ந்தது!'),
('b','அடடா! நமக்கு நன்றி சொல்லுது பார்!')]
async def make():
 voices=await edge_tts.list_voices()
 cast={k:next(v['ShortName'] for v in voices if v['Locale']==l and v['Gender']==g) for k,l,g in [('n','ta-IN','Female'),('a','ta-SG','Female'),('b','ta-IN','Male')]}
 rows=[]
 for i,(k,s) in enumerate(lines):
  file=pathlib.Path(f'line{i}.mp3')
  if not file.exists():await edge_tts.Communicate(s,cast[k],rate='+2%',pitch=('+12Hz' if k!='n' else '+0Hz')).save(str(file))
  pcm=sp.check_output(['ffmpeg','-v','error','-i',str(file),'-ac','1','-ar','48000','-f','s16le','-'])
  rows.append((k,s,pcm))
 print([len(x[2])/96000 for x in rows],flush=True)
 n=sum(len(p)//3200+1 for _,_,p in rows)
 assert n<870,n
 start=8;audio=bytes(3200*start);cuts=[]
 for i,(k,s,p) in enumerate(rows):
  rms=[audioop.rms(p[j:j+3200],2) for j in range(0,len(p),3200)]
  cuts.append(dict(actor=k,line=s,start=start,energy=[round(min(1,v/max(rms)*1.8),2) for v in rms]))
  start+=len(rms)+int((900-n-8)*[.09,.08,.13,.12,.22,.11,.25][i])
  audio+=p+bytes(start*3200-len(audio)-len(p))
 with wave.open('story.wav','wb') as f:
  f.setparams((1,2,48000,0,'NONE','NONE'));f.writeframes(audio+bytes(900*3200-len(audio)))
 pathlib.Path('beats.json').write_text(json.dumps(cuts),encoding='utf8')
 print([c['start'] for c in cuts])
asyncio.run(make())
