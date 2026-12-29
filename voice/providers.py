"""Speech adapters. Only a caller-selected backend may synthesize a line."""
import base64,hashlib,json,os,re,shutil,subprocess as sp,wave
from pathlib import Path
import unicodedata
ROOT=Path('data/voices')
ROOT.mkdir(parents=True,exist_ok=True)
CAST={'john':'young, confident and humorous','ram':'calm and mature','siva':'energetic and playful','priyanka':'natural and expressive','aari':'friendly and curious'}
def check(condition,message):
    if not condition:raise ValueError(message)
def read(p):return json.loads(Path(p).read_text(encoding='utf-8-sig'))
def key(data):return hashlib.sha256(json.dumps(data,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def save(p,obj):
    tmp=p.with_suffix('.'+str(os.getpid())+'.tmp')
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=1),encoding='utf8')
    tmp.replace(p)
def run(args,stdin=None,timeout=45):
    out=sp.run(args,input=stdin,stdout=sp.PIPE,stderr=sp.PIPE,timeout=timeout)
    check(out.returncode==0,'Audio process failed: '+Path(args[0]).name+'. Check the file, selected voice or executable.')
    return out.stdout
from direction import direct,STYLES
CORE=tuple(CAST)
for entry in read('assets/cast.json'):
    CAST.setdefault(entry['id'],entry['name'])
POLICY='Microsoft automated commercial rights unverified. Select an eligible voice and approve a preview.'
def gemini(q):
    try:
        result=json.loads(run(['node','voice/gemini.cjs'],json.dumps(q).encode(),timeout=90))
    except Exception:
        raise ValueError('Gemini connection or SDK error. Check configuration and retry.')
    check(not result.get('error'),result.get('error'))
    return result
def gem_status():
    if not os.getenv('GEMINI_API_KEY'):return 'API key required · Set GEMINI_API_KEY on the server.'
    if not os.getenv('TC_GOOGLE_ACCESS_TOKEN'):return 'Internet required · Billing checks use Google Application Default Credentials.'
    return 'Internet required · Discover voices to verify project access. Quota unknown until request.'
def catalog():
    path=ROOT/'gemini-catalog.json'
    if not path.exists() or not os.getenv('GEMINI_API_KEY'):return {}
    data=read(path)
    return data if data.get('account')==key(os.getenv('GEMINI_API_KEY')) else {}
def refresh(provider):
    check(provider=='gemini',POLICY)
    data=gemini(dict(discover=True))
    save(ROOT/'gemini-catalog.json',dict(data,account=key(os.getenv('GEMINI_API_KEY'))))
def inventory(lang):
    check(lang in ('ta','en'),'Choose Tamil or English.')
    return catalog().get('voices',[])
def validate(cfg,lang):
    if cfg.get('provider')=='gemini':
        check(lang in ('ta','en') and cfg.get('consent') is True,'Confirm Google free-tier processing.')
        check(any(v['id']==cfg.get('id') for v in inventory(lang)),'Voice unavailable. Discover Gemini voices again.')
        check(dict(model=cfg.get('model'),version=cfg.get('version')) in catalog()['models'],'Model changed. Refresh and approve the new voice.')
        check(cfg.get('rate') in (-1,0,1) and cfg.get('pitch')==0,'Unsupported delivery controls.')
        check(cfg.get('emotion') in ['auto',*STYLES] and type(cfg.get('intensity')) is int and 0<=cfg['intensity']<=100,'Check emotion settings.')
        return cfg
    check(cfg.get('provider')=='recording' and cfg.get('id')=='own',POLICY)
    check(cfg.get('rights') is True,'Confirm commercial permission for this performance first.')
    check(cfg.get('rate')==0 and cfg.get('pitch')==0,'Record at the intended pace and pitch.')
    check(cfg.get('emotion') in ['auto',*STYLES] and type(cfg.get('intensity')) is int and 0<=cfg['intensity']<=100,'Check delivery settings.')
    check(isinstance(cfg.get('tags',[]),list) and all(tag in ['Male','Female','Young adult','Adult','Calm','Energetic','Conversational','Expressive','Narration'] for tag in cfg.get('tags',[])),'Unknown recording tags.')
    return cfg
def inspect_pcm(pcm):
    import audioop
    peak=audioop.max(pcm,2)
    levels=[audioop.rms(pcm[i:i+1920],2) for i in range(0,len(pcm),1920)]
    audible=[v for v in levels if v>max(35,peak*.006)]
    check(peak>120 and len(audible)>=4,'Speech missing. Record this line again.')
    check(len(audible)>.15*len(levels),'Excessive silence. Trim or rerecord this line.')
    check(peak<32767,'Clipping detected. Lower the input level and record again.')
    return dict(seconds=len(pcm)/96000,peak=peak,rms=audioop.rms(pcm,2),activeFraction=len(audible)/len(levels),review='Verify speaker, wording, language, pronunciation and emotion by ear.')
def process(actor,lang,cfg,text,recording=None,direction=None):
    import tempfile
    check(actor in CAST,'Unknown cast member.')
    validate(cfg,lang)
    text=unicodedata.normalize('NFC',text.strip())
    check(0<len(text)<=360,'Enter 1–360 characters.')
    automatic=cfg['provider']=='gemini'
    if automatic:recording=None
    else:
        check(recording and re.fullmatch('[a-f0-9]{64}',recording) and (ROOT/(recording+'.upload')).is_file(),'Attach a recording for this line.')
        raw=ROOT/(recording+'.upload')
        check(hashlib.sha256(raw.read_bytes()).hexdigest()==recording,'Recording changed. Upload again.')
    direction=direction or direct(actor,lang,text,style=cfg['emotion'],intensity=cfg['intensity']/100)
    spec=dict(actor=actor,lang=lang,profile=cfg,spoken=text,recording=recording,version='local-directed-1',direction=direction)
    ident=key(spec);meta=ROOT/(ident+'.json');wav=ROOT/(ident+'.wav')
    if meta.exists() and wav.exists():
        old=read(meta)
        if old['sha']==hashlib.sha256(wav.read_bytes()).hexdigest():return old
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        out=Path(tmp)/'clean.wav'
        if automatic:
            response=gemini(dict(profile=cfg,lang=lang,text=text,personality=CAST[actor],direction=direction))
            audio=base64.b64decode(response['audio'],validate=True)
            check(audio[:4]==b'RIFF' and audio[8:12]==b'WAVE','Gemini did not return a complete WAV. Generation stopped.')
            raw=Path(tmp)/'voice.wav'
            raw.write_bytes(audio)
        original=run(['ffmpeg','-v','error','-nostdin','-protocol_whitelist','file','-format_whitelist','wav,mp3,matroska,webm,ogg,flac,mov,mp4,m4a,3gp,3g2,mj2','-i',str(raw),'-t','31','-ac','1','-ar','48000','-f','s16le','-'])
        check(len(original)<=30*96000,'Take exceeds 30 seconds. Split the line before recording.')
        inspect_pcm(original)
        filters='aresample=48000,'
        run(['ffmpeg','-v','error','-nostdin','-protocol_whitelist','file','-format_whitelist','wav,mp3,matroska,webm,ogg,flac,mov,mp4,m4a,3gp,3g2,mj2','-i',str(raw),'-t','31','-map','0:a:0','-ac','1','-af',filters+'highpass=f=70,loudnorm=I=-18:TP=-3:LRA=8','-ar','48000',str(out)])
        with wave.open(str(out),'rb') as w:
            length=w.getnframes()
            check(4800<=length<=30*48000,'Clip must be between 0.1 and 30 seconds.')
            spec['quality']=inspect_pcm(w.readframes(length))
        spec.update(id=ident,words=[],samples=length,sha=hashlib.sha256(out.read_bytes()).hexdigest())
        out.replace(wav);save(meta,spec)
    return spec

