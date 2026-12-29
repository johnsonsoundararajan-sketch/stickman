import sys,os,tempfile,glob
sys.path.insert(0,'voice')
from api import *
from stories import Store,generate,opt,edit
from unittest.mock import patch
import numpy as np
d=read(ROOT/'proof.json')
assert d['mode']=='phonetic' and d['totalFrames']==900
assert len(set(v['id'] for v in d['profiles'].values()))==5
for e in d['entries']:
    assert e['profile']==d['profiles'][e['actor']]
    raw=samples(e)
    assert all(not m or audioop.rms(raw[i*3200:(i+1)*3200],2)>=e['threshold'] for i,(m,j) in enumerate(e['frames']))
    assert any(m>=2 for m,j in e['frames'])
    assert align(e,'audio')['first']==e['first']
movie=sys.argv[1]
decoded=np.frombuffer(run(['ffmpeg','-loglevel','error','-i',movie,'-ac','1','-ar','48000','-f','s16le','-']),dtype='<i2').astype(float)
with wave.open(str(ROOT/d['job']/'master.wav'),'rb') as w:
    ref=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)
for start in range(0,len(ref),240000):
    r=ref[start:start+240000];x=decoded[start:start+len(r)]
    lag=np.argmax(np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(r).conjugate()))
    print('AAC',start/48000,'lag',lag,'correlation',round(np.corrcoef(x,r)[0,1],5))
    assert lag==0
with tempfile.TemporaryDirectory() as td:
    os.environ['TC_STORY_DB']=td+'/episodes.sqlite3'
    s=Store(os.environ['TC_STORY_DB'])
    rev=edit(s,generate(s,opt(1,lang='en')))
    cfg=dict(id=read(ROOT/'windows.json')[0]['id'],provider='windows',rate=0,pitch=0)
    for a in CAST:
        u=dict(actor=a,lang='en',profile=cfg,text='This is a voice check.')
        handle(dict(u,action='save',**handle(dict(u,action='preview'))))
    q=dict(action='prepare',revision=rev['id'],lang='en',mode='audio',profiles=handle(dict(action='list',lang='en'))['profiles'])
    result=handle(q)
    with patch('providers.sapi',side_effect=AssertionError('cache miss')):
        assert handle(q)==result
    entries=read(ROOT/result['job']/'timeline.json')['entries']
    assert sum(x['lastInScene'] for x in entries)==6
    print('Local six-scene episode',len(entries),result['seconds'])
    for provider in ['edge','gemini','windows','piper']:
        try:validate(dict(cfg,id='nonexistent',provider=provider),'ta')
        except ValueError:continue
        raise AssertionError('Voice fallback')
    assert s.state(1)['current']==rev
    s.db.close()
