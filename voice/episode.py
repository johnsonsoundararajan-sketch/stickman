"""Plan and mix a confirmed revision. No edits to the user's story or voice defaults."""
from timing import *
import sys,sqlite3
def event(stage,done,total,**kw):
    print(json.dumps(dict(stage=stage,done=done,total=total,**kw)),flush=True)
work=Path(sys.argv[1])
def guard():
    check(not (work/'cancel').exists(),'Cancelled')
def context(q,verify=False):
    db=sqlite3.connect(os.getenv('TC_STORY_DB','data/stories.sqlite3'))
    try:return fetch_context(db,q,verify)
    finally:db.close()
def fetch_context(db,q,verify):
    row=db.execute('select payload,hash,status from revisions where id=? and id=(select max(id) from revisions where episode=(select episode from revisions where id=?))',(q['revision'],q['revision'])).fetchone()
    check(row and row[1]==q['hash'] and row[2]=='confirmed','Reload and confirm the latest story.')
    story=json.loads(row[0])
    o=story['settings']
    need=150_000_000+o['seconds']*(2_800_000 if q.get('draft') else 5_000_000)
    check(verify or shutil.disk_usage(work).free>=need,f'Insufficient disk space. Free at least {math.ceil(need/1e6)} MB on the project drive and retry.')
    cast={a:json.loads(p) for a,p in db.execute('select actor,profile from voice_defaults where lang=?',(o['language'],))}
    required={h['speaker'] for sc in story['scenes'] for h in sc['shots']}
    missing=sorted(required-set(cast))
    check(not missing,'Save voices for '+', '.join(missing)+' in Character voices, then retry.')
    check(not q.get('profiles') or q['profiles']==cast,'Saved voices changed. Reload the page before rendering.')
    if not verify:
        for a in required:validate(cast[a],o['language'])
    return story,cast
def crop(c):
    pcm=samples(c)
    levels=[audioop.rms(pcm[j:j+FRAME*2],2) for j in range(0,len(pcm),FRAME*2)]
    voiced=[i for i,x in enumerate(levels) if x>max(24,max(levels)*.015)]
    check(voiced,'Silent voice clip')
    start=max(0,voiced[0]-1)*FRAME
    end=min(c['samples'],(voiced[-1]+3)*FRAME)
    ident=key([c['id'],c['sha'],start,end,'crop'])
    path=ROOT/(ident+'.wav')
    if not path.exists():
        with wave.open(str(path.with_suffix('.partial.wav')),'wb') as w:
            w.setparams((1,2,SR,0,'NONE','NONE'))
            w.writeframes(pcm[start*2:end*2])
        path.with_suffix('.partial.wav').replace(path)
    return dict(c,id=ident,samples=end-start,sha=hashlib.sha256(path.read_bytes()).hexdigest(),words=[dict(w,start=max(0,w['start']-start/SR),end=min(end/SR,w['end'])-start/SR) for w in c['words'] if w['end']>start/SR and w['start']<end/SR])
def tighten(c):
    """Remove only the middle of long digital pauses in synthesized speech."""
    if c.get('recording') or c['profile']['provider']=='recording':
        return c
    pcm=samples(c)
    block=SR//100
    cuts=[]
    quiet=None
    for pos in range(0,c['samples'],block):
        if audioop.rms(pcm[2*pos:2*(pos+block)],2)<22:
            if quiet is None:quiet=pos
        else:
            if quiet is not None and quiet>0 and pos-quiet>=45*block:
                cuts.append((quiet+12*block,pos-12*block))
            quiet=None
    if not cuts:return c
    def shifted(t):
        sample=round(t*SR)
        return (sample-sum(max(0,min(b,sample)-a) for a,b in cuts))/SR
    for a,b in reversed(cuts):
        pcm=pcm[:2*a]+pcm[2*b:]
    ident=key([c['id'],c['sha'],cuts,'phrase-pause-v1'])
    path=ROOT/(ident+'.wav')
    if not path.exists():
        tmp=path.with_suffix('.partial.wav')
        with wave.open(str(tmp),'wb') as fp:
            fp.setparams((1,2,SR,0,'NONE','NONE'))
            fp.writeframes(pcm)
        tmp.replace(path)
    words=[dict(w,start=shifted(w['start']),end=shifted(w['end'])) for w in c['words']]
    return dict(c,id=ident,sha=hashlib.sha256(path.read_bytes()).hexdigest(),samples=len(pcm)//2,words=words,
                pauseSamplesRemoved=c['samples']-len(pcm)//2)

def retime(c,factor):
    if factor==1:return c
    ident=key([c['sha'],c['id'],factor,'tempo1'])
    path=ROOT/(ident+'.wav')
    if not path.exists():
        tmp=path.with_suffix('.partial.wav')
        run(['ffmpeg','-v','error','-y','-i',str(ROOT/(c['id']+'.wav')),'-af','atempo='+str(factor),str(tmp)])
        tmp.replace(path)
    with wave.open(str(path)) as stream:length=stream.getnframes()
    return dict(c,id=ident,sha=hashlib.sha256(path.read_bytes()).hexdigest(),samples=length,words=[dict(w,start=w['start']/factor,end=min(length/SR,w['end']/factor)) for w in c['words'] if w['start']/factor<length/SR])
def main(q):
    event('Story validation',0,1)
    story,cast=context(q)
    o=story['settings']
    lines=[dict(actor=h['speaker'],text=h['dialogue'],acting=h,scene=s['id'],lastInScene=h==s['shots'][-1],location=s['location'] if s['location']!='lab-01' else None) for s in story['scenes'] for h in s['shots']]
    N=len(lines)
    check(len(set(x['text'].strip().casefold() for x in lines))==N,'Repeated line. Revise the dialogue.')
    check(len(story['scenes'])==6 and {x['actor'] for x in lines} >=set(CORE),'Review the six story beats and five speakers.')
    event('Story validation',1,1)
    clips=[]
    for i,line in enumerate(lines):
        guard()
        event('Voice generation',i,N)
        a=line['actor']
        cfg=cast[a]

        reading=q.get('corrections',{}).get(str(i),'').strip() or line['text']
        previous=dict(lines[i-1],speaker=lines[i-1]['actor']) if i else None
        direction=direct(a,o['language'],reading,previous,lines[i+1]['actor'] if i+1<N else None,i==N-1,cfg['emotion'],cfg['intensity']/100)
        try:clip=process(a,o['language'],cfg,reading,q.get('recordings',{}).get(str(i)),direction)
        except ValueError as exc:raise ValueError(f'Line {i+1} ({a}): {exc}') from exc
        clips.append(dict(clip,**line))
    event('Voice generation',N,N)
    target=30*o['seconds']
    count=lambda cs:sum(math.ceil(x['samples']/FRAME) for x in cs)
    clips=[crop(c) for c in clips]
    duration=count(clips)
    event('Timing dialogue',0,N,spoken=duration/30)
    if duration>1.16*(target-5*N):
        clips=[tighten(c) for c in clips]
        duration=count(clips)
    gap=target-duration
    factor=1 if 4*N<=gap<=10*N else round(duration/(target-5*N),5)
    if factor>1.16:
        excess=math.ceil((duration-1.16*(target-5*N))/30)
        raise ValueError(f'After trimming pauses, shorten speech by about {excess}s or select a longer duration. Edit the story and confirm again.')
    check(factor>=.85,'Add meaningful dialogue or select a shorter duration, then confirm again.')
    entries=[]
    for i,c in enumerate(clips):
        guard()
        event('Lip-sync generation',i,N)
        clip=retime(c,factor)
        entries.append(dict(clip,**align(clip,q.get('mode') or ('phonetic' if rhubarb() else 'audio'))))
    event('Lip-sync generation',N,N)
    check(4*N<=target-count(entries)<=11*N,'Revise dialogue length to keep natural pauses.')
    guard()
    frames=mix(entries,work,target)
    assert frames==target
    result=dict(entries=entries,profiles=cast,settings=o,totalFrames=frames,tempo=factor,source=dict(revision=q['revision'],hash=q['hash'],setting=o['idea'],title=story['title']),masterSHA=hashlib.sha256((work/'master.wav').read_bytes()).hexdigest())
    save(work/'timeline.json',result)
    event('Animation planning',0,N)
if __name__=='__main__':
    try:
        work.mkdir(parents=True,exist_ok=True)
        q=read(work/'request.json')
        if '--verify' in sys.argv:check(context(q,True)[1]==read(work/'timeline.json')['profiles'],'Saved voices changed. Retry.')
        else:main(q)
    except Exception as e:
        event('Error',0,1,error=str(e) if isinstance(e,ValueError) else type(e).__name__+' during voice processing. Check connectivity, provider quota and audio tools. Retry without changing providers.')
        sys.exit(1)
