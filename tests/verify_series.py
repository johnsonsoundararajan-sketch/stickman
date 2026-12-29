from pathlib import Path
import json,sys,sqlite3
sys.path.insert(0,'story')
from store import Store
db=Store('data/rehearsal6.sqlite3')
seen=set()
prev=[]
for n in range(1,4):
 r=db.latest(n)
 s=json.loads(r['payload'])
 assert r['status']=='confirmed' and len(s['groups'])==6
 for title in prev:assert title in s['script']
 prev.append(s['title'])
 lines=[line for group in s['groups'] for _,line in group]
 assert len(lines)==len(set(lines)) and not set(lines)&seen
 seen.update(lines)
 if '--scripts' not in sys.argv:
    job=Path(f'data/demo{n}.id').read_text(encoding='utf-8-sig').strip()
    m=db.verified_movie(dict(approveVideo=True,videoJob=job),r)
    assert m['frames']==1800*n and len(m['profiles'])==5
 print(n,len(lines),s['title'])
assert db.one('select count(*) from canon')[0]==0
