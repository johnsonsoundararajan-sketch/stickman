from prepare import *
import sqlite3,sys
import defaults as auto_cast
def handle(q):
    db=sqlite3.connect(os.getenv('TC_STORY_DB','data/stories.sqlite3'))
    try:return execute_request(q,db)
    finally:db.close()
def execute_request(q,db):
    lang=q.get('lang','ta')
    check(lang in ('ta','en'),'Unknown language')
    action=q['action']
    db.execute('CREATE TABLE IF NOT EXISTS voice_defaults(lang TEXT,actor TEXT,profile TEXT,sample TEXT,PRIMARY KEY(lang,actor))')
    def defaults():
        return {a:json.loads(p) for a,p in db.execute('select actor,profile from voice_defaults where lang=?',(lang,))}
    if action=='seed':
        check(__name__=='__main__' and sys.argv[1:]==['--seed'],'Local setup only')
        data=read(ROOT/'proof.json')
        for c in data['entries']:
            db.execute('insert or ignore into voice_defaults values(?,?,?,?)',('ta',c['actor'],json.dumps(c['profile']),c['id']))
        db.commit()
        return defaults()
    issues={}
    if action in ('initialize','resetDefault','refresh','preflight'):
        if action=='initialize':check(q.get('consent') is True,'Authorize Gemini processing first.')
        if action=='resetDefault':
            check(q.get('actor') in CAST and auto_cast.consent(db),'Enable automatic defaults first.')
        refresh('gemini')
        reset=(lang,q['actor']) if action=='resetDefault' else None
        issues=auto_cast.initialize(db,action=='initialize',reset)
        if reset:check(reset[1] not in issues.get(lang,{}),issues.get(lang,{}).get(reset[1]))
        action='list'
    elif action=='list' and auto_cast.consent(db):
        issues=auto_cast.initialize(db)

    if action in ('list','refresh'):
        episodes=[]
        if db.execute("select name from sqlite_master where name='revisions'").fetchone():
            for rid,n,v,p in db.execute("select id,episode,rev,payload from revisions where status in ('confirmed','accepted') order by id desc"):
                if json.loads(p)['settings']['language']==lang:episodes.append([rid,n,v])
        readings={}
        for name,ident in db.execute('select actor,sample from voice_defaults where lang=?',(lang,)):
            if ident and re.fullmatch('[a-f0-9]{64}',ident) and (ROOT/(ident+'.json')).is_file():
                readings[name]=read(ROOT/(ident+'.json')).get('spoken','')
        return dict(autoConsent=auto_cast.consent(db),issues=issues.get(lang,{}),readings=readings,voices=inventory(lang),models=catalog().get("models",[]),geminiStatus=gem_status(),profiles=defaults(),actors=CAST,required=CORE,styles=list(STYLES),episodes=episodes,rhubarb=bool(rhubarb()),samples=dict(db.execute('select actor,sample from voice_defaults where lang=?',(lang,))))
    if action=='direction':
        from direction import spoken
        check(q['actor'] in CAST and 0<len(q['text'].strip())<=360,'Select a character and enter text.')
        return direct(q['actor'],lang,spoken(q['text'],lang),style=q['style'],intensity=q['intensity'])
    if action=='upload':
        raw=base64.b64decode(q['data'],validate=True)
        check(0<len(raw)<=10485760,'Maximum upload is 10 MB')
        token=hashlib.sha256(raw).hexdigest()
        (ROOT/(token+'.upload')).write_bytes(raw)
        return dict(token=token)
    if action=='preview':
        clip=process(q['actor'],lang,q['profile'],q['text'],q.get('recording'))
        return dict(sample=clip['id'],quality=clip['quality'])
    if action=='save':
        code=q['sample']
        check(re.fullmatch('[a-f0-9]{64}',code),'Preview first')
        c=read(ROOT/(code+'.json'))
        check(c['actor']==q['actor'] and c['profile']==validate(q['profile'],lang) and c['lang']==lang,'Preview these settings first')
        check(c['spoken']==unicodedata.normalize('NFC',q.get('text','').strip()),'Preview this exact line again.')
        samples(c)
        db.execute('insert or replace into voice_defaults values(?,?,?,?)',(lang,c['actor'],json.dumps(c['profile']),code))
        db.commit()
        return dict(saved=True)
    if action=='verifyJob':
        check(re.fullmatch('[a-f0-9]{64}',q['job']),'Invalid job')
        timeline=read(ROOT/q['job']/'timeline.json')
        source=timeline['source']
        if isinstance(source,dict):
            row=db.execute("select hash from revisions where id=? and status in ('confirmed','accepted')",(source['revision'],)).fetchone()
            check(row and row[0]==source['hash'],'Revision changed')
        return dict(ok=timeline['profiles']==defaults() and all(validate(x['profile'],lang) for x in timeline['entries']))
    profiles=defaults()
    lines=[]
    if q.get('revision'):
        row=db.execute("select payload,hash from revisions where id=? and status in ('confirmed','accepted')",(q['revision'],)).fetchone()
        check(row,'Choose a confirmed revision.')
        story=json.loads(row[0])
        check(story['settings']['language']==lang,'Check language')
        for scene in story['scenes']:
            for shot in scene['shots']:
                lines.append(dict(**({'location':scene['location']} if scene.get('location') and scene['location']!='lab-01' else {}),speaker=shot['speaker'],text=shot['dialogue'],shot=shot['id'],scene=scene['id'],acting=shot,lastInScene=shot==scene['shots'][-1]))
        source=dict(revision=q['revision'],hash=row[1],timingVersion=3,setting=story["settings"].get("idea",""),title=story.get("title",""))
    else:
        check(lang=='ta','Choose a confirmed English episode.')
        lines=[dict(speaker=a,text=b,pose=c,face=d,emphasis=e,buzz=f) for a,b,c,d,e,f in read('voice/proof.json')]
        source='lab-detector'
    if action=='lines':
        for i,line in enumerate(lines):
            cfg=profiles.get(line['speaker'],{})
            line['direction']=direct(line['speaker'],lang,line['text'],lines[i-1] if i else None,lines[i+1]['speaker'] if i+1<len(lines) else None,i==len(lines)-1,cfg.get('emotion','auto'),cfg.get('intensity',55)/100)
        return dict(lines=lines)
    check(action in ('prepare','render') and (action!='render' or source=='lab-detector'),'Only the lab proof supports video here.')
    check(q['profiles']==profiles,'Saved voices changed. Reload.')
    for i,line in enumerate(lines):
        edit=q.get('edits',{}).get(str(i),{})
        if edit.get('correction'):line['correction']=edit['correction'].strip()
        if edit.get('recording'):line['recording']=edit['recording']
        a=line['speaker']
        check(a in profiles,'Save a default for '+a)
        validate(profiles[a],lang)
        if profiles[a]['provider']=='recording':check(line.get('recording'),f'Attach recording for line {i+1}')
    result=prepare(profiles,lines,lang,q['mode'],900 if source=='lab-detector' else None,source)
    if source!='lab-detector':
        for j,entry in enumerate(result['entries']):
            shot=entry['acting']
            shot.pop('estimatedSeconds',None)
            shot.update(startFrame=entry['startFrame'],endFrame=math.ceil(entry['endSample']/FRAME),
                        speechStart=entry['startFrame']+entry['first'],speechEnd=entry['startFrame']+entry['last']+1)
            emphasis=max(entry['words'],key=lambda w:w['end']-w['start'])
            shot.update(gestureFrame=entry['startFrame']+round(emphasis['start']*30),
                        listenerFrame=min(shot['speechEnd']+4,shot['endFrame']+3))
        save(ROOT/result['job']/'timeline.json',result)
    check(profiles==defaults(),'Voices changed. Refresh and retry.')
    return dict(job=result['job'],seconds=result['totalFrames']/30)
if __name__=='__main__':
    try:print(json.dumps(handle({'action':'seed'} if '--seed' in sys.argv else json.load(sys.stdin))))
    except ValueError as e:print(json.dumps(dict(error=str(e))))
    except Exception as e:print(json.dumps(dict(error=type(e).__name__+' — Check connection, quota and selected voice. Retry or explicitly choose another provider.')))


