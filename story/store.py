import sqlite3,os,json,hashlib,sys,re
from pathlib import Path
import composer as C,provider
from composer import require
def dump(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def digest(o):return hashlib.sha256(dump(o).encode()).hexdigest()
traits=['Overconfident fixer; recovers sheepishly','Practical skeptic with a dry delivery','Distracted opportunist with delayed reactions','Observant wit who notices contradictions','Experimenter who tests unusual solutions']
class Store:
    def __init__(self,path):
        Path(path).parent.mkdir(parents=True,exist_ok=True)
        db=self.db=sqlite3.connect(str(path),timeout=5)
        db.row_factory=sqlite3.Row
        db.execute('PRAGMA foreign_keys=ON')
        if not db.execute('pragma user_version').fetchone()[0]:
            db.executescript("""
            BEGIN IMMEDIATE;
            CREATE TABLE IF NOT EXISTS characters(id TEXT PRIMARY KEY,personality TEXT NOT NULL,design_version INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS relationships(a TEXT REFERENCES characters,b TEXT REFERENCES characters,relation TEXT, PRIMARY KEY(a,b));
            CREATE TABLE IF NOT EXISTS episodes(number INTEGER PRIMARY KEY CHECK(number>0),accepted INTEGER UNIQUE REFERENCES revisions(id));
            CREATE TABLE IF NOT EXISTS revisions(id INTEGER PRIMARY KEY,episode INTEGER REFERENCES episodes(number),rev INTEGER NOT NULL,parent INTEGER REFERENCES revisions(id),status TEXT CHECK(status IN ('draft','confirmed','accepted')),payload TEXT NOT NULL,hash TEXT NOT NULL,created TEXT DEFAULT CURRENT_TIMESTAMP,UNIQUE(episode,rev));
            CREATE TABLE IF NOT EXISTS canon(number INTEGER PRIMARY KEY REFERENCES episodes(number),revision INTEGER UNIQUE REFERENCES revisions(id),events TEXT,ending TEXT,locations TEXT,accepted_at TEXT DEFAULT CURRENT_TIMESTAMP);
            CREATE TABLE IF NOT EXISTS threads(number INTEGER PRIMARY KEY REFERENCES canon(number),owner TEXT REFERENCES characters(id),detail TEXT,resolved_by INTEGER REFERENCES canon(number));
            CREATE TABLE IF NOT EXISTS settings(number INTEGER PRIMARY KEY,options TEXT);
            CREATE TRIGGER IF NOT EXISTS immutable BEFORE UPDATE ON revisions WHEN OLD.status='accepted' OR NEW.payload!=OLD.payload OR NEW.hash!=OLD.hash BEGIN SELECT RAISE(ABORT,'Frozen revision'); END;
            CREATE TRIGGER IF NOT EXISTS lock_episode BEFORE UPDATE ON episodes WHEN OLD.accepted IS NOT NULL BEGIN SELECT RAISE(ABORT,'Already accepted'); END;
            PRAGMA user_version=1;
            COMMIT;""")
        with db:
            for x,p in zip(C.NAMES,traits):db.execute('insert or ignore into characters values(?,?,1)',(x,p))
            for i,a in enumerate(C.NAMES):
                for b in C.NAMES[i+1:]:
                    relation={('john','ram'):'Ram checks John’s claims',('siva','priyanka'):'Priyanka spots Siva’s shortcuts',('john','aari'):'Aari tests John’s inventions'}.get((a,b),'engineering friends and lab partners')
                    db.execute('insert or ignore into relationships values(?,?,?)',(a,b,relation))
        db.execute('CREATE TABLE IF NOT EXISTS movies(revision INTEGER PRIMARY KEY REFERENCES revisions(id),job TEXT UNIQUE,video TEXT,sha TEXT)')
    def verified_movie(self,q,r):
        job=q.get('videoJob')
        require(q.get('approveVideo') is True and isinstance(job,str) and re.fullmatch('[a-f0-9]{32}',job),'Review and approve the finished episode first.')
        folder=Path('data/episodes')/job
        try:
            data=json.loads((folder/'verified.json').read_text(encoding='utf8'))
            status=json.loads((folder/'status.json').read_text(encoding='utf8'))
            require(status['stage']=='Complete' and data['id']==job and data['revision']==r['id'] and data['hash']==r['hash'] and not data['draft'],'Choose a completed full-resolution render of this revision.')
            require(data['settings']==json.loads(r['payload'])['settings'],'Settings changed.')
            profiles={a:json.loads(p) for a,p in self.db.execute('select actor,profile from voice_defaults where lang=?',(data['settings']['language'],))}
            require(profiles==data['profiles'],'Voice settings changed. Re-render before accepting.')
            movie=Path('outputs')/('Episode-'+job+'.mp4')
            h=hashlib.sha256()
            with movie.open('rb') as fp:
                for block in iter(lambda:fp.read(1048576),b''):h.update(block)
            require(data['out']==movie.as_posix() and h.hexdigest()==data['sha'],'Output changed. Render again.')
            return data
        except OSError:raise ValueError('Verified movie missing. Render again.')
    def one(self,q,args=()):return self.db.execute(q,args).fetchone()
    def cast(self):
        return {'characters':[dict(r) for r in self.db.execute('select * from characters')],'relationships':[dict(r) for r in self.db.execute('select * from relationships')]}
    def history(self,n):
        return [json.loads(r[0]) for r in self.db.execute('select payload from revisions where status="accepted" and episode<? order by episode',(n,))]
    def latest(self,n):
        return self.one('select * from revisions where episode=? order by rev desc limit 1',(n,))
    def state(self,n=None):
        entries=[dict(r) for r in self.db.execute('select number,accepted from episodes order by number')]
        nxt=1+sum(r['accepted'] is not None for r in entries)
        if n is None:n=nxt
        require(type(n)==int and 1<=n<=nxt,'missing_predecessor — accept the previous story first.')
        r=self.latest(n)
        settings=self.one('select options from settings where number<=? order by number desc limit 1',(n,))
        options=json.loads(settings[0]) if settings else {}
        if options.get('number')!=n:options.update(number=n,idea='')
        video=self.one('select video from movies where revision=?',(r['id'],)) if r else None
        return dict(number=n,video=video[0] if video else None,next=nxt,online=provider.config(),options=options,history=C.continuity(self.history(n)),current=None if not r else dict(id=r['id'],revision=r['rev'],status=r['status'],hash=r['hash'],story=json.loads(r['payload'])),revisions=[dict(v) for v in self.db.execute('select id,rev,status,created from revisions where episode=? order by rev desc',(n,))])
    def apply(self,q):
        action=q.get('action')
        n=q.get('number')
        if action=='load':return self.state(n)
        if action=='revision':
            r=self.one('select payload from revisions where id=? and episode=?',(q.get('id'),n))
            require(r,'Unknown revision.')
            return json.loads(r[0])
        require(action in ('generate','save','confirm','accept'),'Unknown action.')
        require(type(n)==int and n>0,'Invalid episode number.')
        h=self.history(n)
        require(len(h)==n-1,'missing_predecessor — accept the previous story first.')
        r=self.latest(n)
        require(not r or r['status']!='accepted','Accepted episodes are read-only.')
        require((r['id'] if r else None)==q.get('id'),'A newer revision exists. Reload before editing.')
        prev=json.loads(r['payload']) if r else None
        if action=='accept':
            require(r and r['status']=='confirmed' and q.get('hash')==r['hash'],'Confirm this exact story before accepting it.')
            movie=self.verified_movie(q,r)
        else:
            o=q['options']
            require(isinstance(o,dict) and set(o)=={'number','seconds','language','style','ratio','idea','provider'} and o['number']==n and o['seconds'] in (60,120,180) and o['language'] in ('ta','en') and o['style'] in ('2D','2.5D') and o['ratio'] in ('9:16','16:9') and o['provider'] in ('offline','online','manual') and isinstance(o['idea'],str) and len(o['idea'])<=240,'Check the episode settings.')
            if action=='generate':
                require(o['provider']!='manual','Use the manual editor to write your story.')
                require(not h or not re.search('erase previous|forget episode|முந்தைய கதையை மற|முதல் முறையாக சந்தி|never met|first time meeting',o['idea'],re.I),'canon_conflict — the five are already friends. Keep the accepted events.')
                d=provider.generate(o,h,prev,self.cast()) if o['provider']=='online' else C.build(o,h,prev)
                if o['provider']=='online':d['model']=provider.config()
            else:
                groups=C.parse(q['script'])
                d=dict(title=q['title'].strip(),groups=groups,owner=q['owner'],premise='manual-'+C.norm(q['title']))
                if prev and o['provider']!='manual':
                    require(prev['settings']['provider']==o['provider'],'Changing the source requires a fresh generation. Use Manual to retain edited text.')
                    for key in ['premise','variant','rounds','model']:
                        if key in prev:d[key]=prev[key]
                if not prev or prev.get('edited') or groups!=prev['groups']:d['edited']=True
                require(prev or o['provider']=='manual','Choose Manual to start a new story by hand.')
            story=C.compile_story(o,d,h)
            story['cast']=self.cast()
            if action=='confirm':
                require(.65*o['seconds']<=story['estimatedSeconds']<=1.35*o['seconds'],'Duration mismatch. Adjust the dialogue or select another duration before confirming.')
            if action=='generate' and prev:require(story['script']!=prev['script'],'Duplicate draft. Try another idea.')
        db=self.db
        with db:
            db.execute('BEGIN IMMEDIATE')
            now=self.latest(n)
            require((now['id'],now['status'])==(r['id'],r['status']) if r else not now,'A concurrent change was saved. Please reload.')
            if action=='accept':
                db.execute('update revisions set status="accepted" where id=?',(r['id'],))
                db.execute('update episodes set accepted=? where number=?',(r['id'],n))
                db.execute('insert into canon(number,revision,events,ending,locations) values(?,?,?,?,?)',(n,r['id'],dump([g[0][1] for g in prev['groups']]),prev['ending'],dump(movie['locations'])))
                db.execute('insert into movies values(?,?,?,?)',(r['id'],movie['id'],movie['out'],movie['sha']))
                db.execute('update threads set resolved_by=? where number=?',(n,n-1))
                db.execute('insert into threads(number,owner,detail) values(?,?,?)',(n,prev['owner'],dump(prev['thread'])))
            else:
                db.execute('insert or ignore into episodes(number) values(?)',(n,))
                parent=self.one('select accepted from episodes where number=?',(n-1,))
                db.execute('insert into revisions(episode,rev,parent,status,payload,hash) values(?,?,?,?,?,?)',(n,r['rev']+1 if r else 1,parent[0] if parent else None,'confirmed' if action=='confirm' else 'draft',dump(story),digest(story)))
                db.execute('insert or replace into settings values(?,?)',(n,dump(o)))
        return self.state(n)
if __name__=='__main__':
    try:
        data=json.loads(sys.stdin.buffer.read())
        db=Store(os.getenv('TC_STORY_DB','data/stories.sqlite3'))
        result=db.apply(data)
        print(json.dumps({'ok':True,'data':result}))
    except ValueError as e:print(json.dumps({'ok':False,'error':str(e)[:420]}))
    except (TypeError,KeyError,IndexError,AttributeError,OverflowError):print(json.dumps({'ok':False,'error':'Invalid story request or provider response. Check all fields.'}))
    except sqlite3.Error:print(json.dumps({'ok':False,'error':'SQLite is unavailable. Check local storage and retry.'}))
