import sys,os,sqlite3
sys.path.insert(0,'voice')
from api import *
db=sqlite3.connect(':memory:')
def deny(f):
 try:f()
 except ValueError:return
 raise Exception('unexpected permission')
for p in ['edge','windows','piper','gemini','elevenlabs','unknown']:
 deny(lambda:process('john','ta',dict(provider=p,id='unapproved',pitch=0,rate=0),'test'))
 deny(lambda:refresh(p))
for audio in [bytes(96000),b'\xff\x7f'*48000]:deny(lambda:inspect_pcm(audio))
for lang in ['ta','en']:
 actor='meera'
 cfg=dict(provider='recording',id='own',rights=True,rate=0,pitch=0,emotion='auto',intensity=65)
 deny(lambda:validate(dict(cfg,rights=False),lang))
 data=Path('docs/voice-audition/'+('English' if lang=='en' else 'john')+'.wav').read_bytes()
 token=execute_request(dict(action='upload',data=base64.b64encode(data).decode()),db)['token']
 text='Test' if lang=='en' else 'ஒரு நிமிஷம்'
 clip=process(actor,lang,cfg,text,token)
 assert process(actor,lang,cfg,text,token)['id']==clip['id']
 assert process(actor,lang,dict(cfg,intensity=70),text,token)['id']!=clip['id']
 assert process(actor,lang,cfg,text+'!',token)['id']!=clip['id']
 assert process('senior',lang,cfg,text,token)['id']!=clip['id']
 print(lang,clip['quality'])
print('Policy blocks, silence, clipping, consent, cache identity and recordings passed')
