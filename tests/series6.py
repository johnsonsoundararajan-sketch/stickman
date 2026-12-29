"""Private rehearsal continuity. Reads earlier test scripts, never sets accepted or writes production."""
from stories import *
import sqlite3
class Rehearsal(Store):
    def history(self,n):
        return [json.loads(r[0]) for r in self.db.execute("select payload from revisions where status='confirmed' and episode<? order by episode",(n,))]
    def state(self,n=None):
        if n is not None and n>1:
            r=self.latest(n)
            return dict(current=None if not r else dict(id=r['id'],hash=r['hash'],story=json.loads(r['payload'])))
        return super().state(n)
db=Rehearsal('data/rehearsal6.sqlite3')
origin=sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True)
with db.db:
    db.db.execute('create table if not exists voice_defaults(lang text,actor text,profile text,sample text,primary key(lang,actor))')
    db.db.executemany('insert or replace into voice_defaults values(?,?,?,?)',origin.execute("select lang,actor,profile,sample from voice_defaults where lang='ta'"))
for n,topic in enumerate(['புராஜெக்ட் டெமோ','அசைன்மென்ட்','இன்டர்வியூ'],1):
 r=db.state(n)['current']
 if not r:r=edit(db,generate(db,opt(n,topic,60*n)))
 d=r['story']
 print(n,r['id'],d['readingSeconds'],sum(map(len,d['groups'])),d['title'],d['groups'][0],d['groups'][-1])
 p=Path('data/episodes')/('demo'+str(n))
 p.mkdir(parents=True,exist_ok=True)
 (p/'request.json').write_text(json.dumps(dict(revision=r['id'],hash=r['hash'],edge=True,draft=False)))
 (p/'script.txt').write_text(d['script'],encoding='utf8')
assert not db.one('select count(*) from canon')[0]
