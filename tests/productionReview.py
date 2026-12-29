"""Inspect actual decoded frames, shot samples and speech against the approved editor text."""
import subprocess as sp, json, hashlib, sqlite3
from pathlib import Path
from collections import Counter
folder=Path('data/auditV1')
movie=Path((folder/'movie4').read_text())
job=movie.stem.split('-')[1]
base=Path('data/episodes')/job
def read(file):return json.loads((base/(file+'.json')).read_text(encoding='utf-8-sig'))
vm,plan,report=map(read,['timeline','plan','verified'])
shots=plan['rows']
lines=vm['entries']
db=sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True)
voices={a:json.loads(v) for a,v in db.execute("select actor,profile from voice_defaults where lang='ta'")}
assert voices==vm['profiles']
text=[l.strip() for l in (folder/'review.txt').read_text(encoding='utf-8-sig').splitlines() if ':' in l]
assert text==[r['actor'].capitalize()+': '+r['text'] for r in lines]
assert vm['settings']['style']=='2.5D' and vm['settings']['language']=='ta' and not report['draft']
assert len(lines)==len(shots)==40
print({key:Counter(s[key] for s in shots) for key in ['id','place','action','shot','face']})
points=[(s['start']+s['end'])//2 for s in shots]
sel='+'.join('eq(n\\,'+str(j)+')' for j in points)
sp.run(['ffmpeg','-v','error','-threads','2','-y','-i',str(movie),'-filter_threads','1','-vf','select='+sel+',scale=162:288,tile=8x6','-frames:v','1','docs/production-shots.jpg'],check=True)
sp.run(['ffmpeg','-v','error','-threads','2','-y','-i',str(movie),'-filter_threads','1','-vf','fps=4,scale=144:256,tile=5x3','-frames:v','1','docs/production-walk.jpg'],check=True)
sp.run(['ffmpeg','-v','error','-y','-i',str(movie),'-vn','-ar','16000','-ac','1','-b:a','40k',str(folder/'listen.mp3')],check=True)
print('Verified script, saved profiles, sampled every shot')
