"""Offline speech pipeline contract. The tone fixture is not a speech-quality test."""
import os,sys,tempfile,json,base64,io,wave,math,struct,sqlite3
from pathlib import Path
sys.path.insert(0,'voice')
import providers as p,api,timing
with tempfile.TemporaryDirectory() as tmp:
    p.ROOT=api.ROOT=timing.ROOT=Path(tmp)
    os.environ['GEMINI_API_KEY']='test'
    model=dict(model='gemini-3.8-flash-tts',version='1')
    p.save(p.ROOT/'gemini-catalog.json',dict(account=p.key('test'),models=[model],voices=[dict(id='Kore')]))
    cfg=dict(model,id='Kore',provider='gemini',emotion='auto',intensity=55,rate=0,pitch=0,consent=True)
    fp=io.BytesIO()
    with wave.open(fp,'wb') as w:
        w.setparams((1,2,24000,0,'NONE',''))
        w.writeframes(b''.join(struct.pack('<h',int(4200*math.sin(i*.1))) for i in range(18000)))
    calls=[]
    def fake(q):
        calls.append(q)
        return dict(audio=base64.b64encode(fp.getvalue()).decode())
    p.gemini=fake
    db=sqlite3.connect(':memory:')
    for lang,text in [('ta','மச்சான்... என்னடா பண்ற?'),('en','What are you doing?')]:
        req=dict(actor='john',lang=lang,text=text,profile=cfg)
        sample=api.execute_request(dict(req,action='preview'),db)['sample']
        api.execute_request(dict(req,action='save',sample=sample),db)
        saved=api.execute_request(dict(action='list',lang=lang),db)['profiles']['john']
        clip=p.process('john',lang,saved,text)
        assert clip['id']==sample and timing.align(clip,'audio')['frames']
        assert p.process('john',lang,dict(saved,rate=1),text)['id']!=sample
    assert len(calls)==4
    print('Offline preview, SQLite, caching, speed invalidation and audio timing passed')
