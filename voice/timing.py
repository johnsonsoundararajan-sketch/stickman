"""Per-clip voice timing. Absolute sample indices are authoritative at 48 kHz."""
from providers import *
import array,math,random,tempfile,audioop
SR=48000
FRAME=1600
def samples(clip):
    file=ROOT/(clip['id']+'.wav')
    check(hashlib.sha256(file.read_bytes()).hexdigest()==clip['sha'],'Clip changed. Regenerate it.')
    with wave.open(str(file),'rb') as fp:return fp.readframes(fp.getnframes())
def rhubarb():
    return os.getenv('TC_RHUBARB') or shutil.which('rhubarb') or next(Path('data/Rhubarb').rglob('rhubarb.exe'),None)
def recognize(clip):
    exe=rhubarb()
    check(exe and Path(exe).is_file(),'Rhubarb not installed. Choose approximate audio sync explicitly.')
    cache=ROOT/(key([clip['sha'],Path(exe).stat().st_mtime_ns,'phonetic-v1'])+'.rh.json')
    if cache.exists():return read(cache)
    out=run([exe,'-r','phonetic','-f','json','--threads','2',str(ROOT/(clip['id']+'.wav'))],timeout=100)
    cues=json.loads(out)['mouthCues']
    check(cues and all(0<=x['start']<x['end'] for x in cues),'Invalid Rhubarb cues.')
    save(cache,cues)
    return cues
def shapes(word):
    out=[]
    for ch in word.lower():
        if ch in 'பமbmp':out.append(1)
        elif ch in 'வஃfv':out.append(5)
        elif ch in 'லளழணநலl':out.append(6)
        elif ch in 'ஆஅாa':out.append(2)
        elif ch in 'உஊஒஓஔுூொோௌou':out.append(4)
        elif ch in 'ஈஇஎஏஐிீெேைiey':out.append(3)
        elif ch.isalpha():out.append(7)
    return out or [7]
def align(clip,mode):
    data=samples(clip)
    energy=[audioop.rms(data[j:j+FRAME*2],2) for j in range(0,len(data),FRAME*2)]
    peak=max(energy);threshold=max(50,peak*.048)
    voiced=[i for i,e in enumerate(energy) if e>=threshold]
    check(voiced,'No speech in clip.')
    words=[dict(w) for w in clip['words']]
    if words:
        delay=min(.125,max(-.08,voiced[0]/30-words[0]['start']))
        for w in words:
            w['start']=max(0,w['start']+delay);w['end']=min(clip['samples']/SR,w['end']+delay)
    else:
        parts=clip['spoken'].split()
        span=(voiced[-1]+1-voiced[0])/30
        width=sum(len(x) for x in parts)
        at=voiced[0]/30
        for part in parts:
            end=at+span*len(part)/width
            words.append(dict(text=part,start=at,end=end,estimated=True));at=end
    check(all(w['start']<w['end'] and (i==0 or words[i-1]['start']<=w['start']) for i,w in enumerate(words)),'Non-monotonic word events.')
    cues=recognize(clip) if mode=='phonetic' else []
    frames=[]
    for i,e in enumerate(energy):
        t=(i+.5)/30
        if e<threshold:
            frames.append([0,0]);continue
        amp=(energy[max(i-1,0)]+2*e+energy[min(i+1,len(energy)-1)])/(4*peak)
        jaw=round(min(1,(amp/.70)**.56),3)
        if cues:
            rh=next((c['value'] for c in cues if c['start']<=t<c['end']),'X')
            shape=dict(X=0,A=1,B=7,C=3,D=2,E=4,F=4,G=5,H=6)[rh]
        else:
            w=min(words,key=lambda x:max(x['start']-t,t-x['end'],0))
            seq=shapes(w['text'])
            progress=min(.999,max(0,(t-w['start'])/(w['end']-w['start'])))
            shape=seq[int(progress*len(seq))]
            if shape==7 and amp>.36:shape=2
        frames.append([shape,jaw if shape else 0])
    return dict(words=words,frames=frames,threshold=threshold,method='Rhubarb phonetic + energy gate' if cues else 'Approximate word/grapheme + measured RMS',first=voiced[0],last=voiced[-1])
def mix(entries,folder,target=None):
    folder.mkdir(parents=True,exist_ok=True)
    count=sum(math.ceil(c['samples']/FRAME) for c in entries)
    if target:
        gap=target-count
        check(gap>=len(entries)*4,'Dialogue exceeds the target. Shorten the script.')
        weights=[1.0]+[2.6 if c.get('buzz') else (3.2 if i==len(entries)-2 else 2 if i==len(entries)-1 else 1.1) for i,c in enumerate(entries)]
        if all('direction' in c for c in entries):
            weights=[entries[0]['direction']['pause_before_ms']]+[max(c['direction']['pause_after_ms'],entries[i+1]['direction']['pause_before_ms'] if i+1<len(entries) else 0) for i,c in enumerate(entries)]
        pauses=[int(gap*w/sum(weights)) for w in weights]
        for i in range(gap-sum(pauses)):pauses[-1-i]+=1
    else:pauses=[5]+[12 if c.get('lastInScene') else 5 for c in entries]
    if not target and all('direction' in c for c in entries):
        pauses=[round(entries[0]['direction']['pause_before_ms']*.03)]+[round(.03*max(c['direction']['pause_after_ms'],entries[i+1]['direction']['pause_before_ms'] if i+1<len(entries) else 0)) for i,c in enumerate(entries)]
    frames=count+sum(pauses)
    check(frames<=30*360,'Audio exceeds six minutes. Check the clips.')
    start=pauses[0]
    with wave.open(str(folder/'speech.wav'),'wb') as fp:
        fp.setparams((1,2,SR,0,'NONE','NONE'))
        fp.writeframesraw(bytes(start*FRAME*2))
        for idx,c in enumerate(entries):
            pcm=samples(c)
            c.update(startFrame=start,startSample=start*FRAME,endSample=start*FRAME+c['samples'])
            start+=math.ceil(c['samples']/FRAME)+pauses[idx+1]
            fp.writeframesraw(pcm)
            fp.writeframesraw(bytes((start*FRAME-c['endSample'])*2))
    # Short lab buzzer decays in the gap after a false statement.
    with wave.open(str(folder/'foley.wav'),'wb') as fp:
        fp.setparams((1,2,SR,0,'NONE','NONE'))
        cursor=0
        for c in entries:
            if not c.get('buzz'):continue
            at=c['endSample']+960
            c['buzzFrame']=at/FRAME
            fp.writeframesraw(bytes((at-cursor)*2))
            n=int(.202*SR)
            tone=array.array('h')
            for j in range(n):
                t=j/SR
                env=min(1,j/260,(n-j)/1100)
                tone.append(round(env*2680*(math.sin(2*math.pi*195*t)+.43*math.sin(2*math.pi*585*t)+.24*math.sin(2*math.pi*975*t))))
            fp.writeframesraw(tone.tobytes());cursor=at+n
        fp.writeframesraw(bytes((frames*FRAME-cursor)*2))
    duration=frames/30
    run(['ffmpeg','-y','-v','error','-i',str(folder/'speech.wav'),'-i',str(folder/'foley.wav'),'-f','lavfi','-i',f'anoisesrc=color=pink:amplitude=0.008:sample_rate=48000:seed=412:d={duration}','-filter_complex',f'[2]lowpass=f=1400,afade=in:d=0.2,afade=out:st={duration-.3}:d=0.3[room];[0][1][room]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000,apad,atrim=end_sample={frames*FRAME}','-ar','48000','-ac','1',str(folder/'master.wav')],timeout=140)
    with wave.open(str(folder/'master.wav'),'rb') as fp:check(fp.getnframes()==frames*FRAME,'Master length mismatch.')
    return frames
def prepare(profiles,lines,lang,mode,target=None,source=None,progress=None):
    check(mode in ('audio','phonetic'),'Choose a sync method.')
    entries=[]
    for i,line in enumerate(lines):
        actor=line['speaker']
        check(actor in profiles,'No approved voice for '+actor)
        cfg=profiles[actor]
        text=line.get('correction') or line['text']
        direction=direct(actor,lang,text,lines[i-1] if i else None,lines[i+1]['speaker'] if i+1<len(lines) else None,i==len(lines)-1,cfg.get('emotion','auto'),cfg.get('intensity',55)/100)
        clip=process(actor,lang,cfg,text,line.get('recording'),direction)
        timing=align(clip,mode)
        entries.append({**clip,**timing,**line})
        if progress:progress(i+1,len(lines))
    job=key([profiles,entries,mode,target,source,Path(__file__).read_text(encoding='utf8')])
    folder=ROOT/job
    if (folder/'timeline.json').exists() and (folder/'master.wav').exists():
        cached=read(folder/'timeline.json')
        if cached['masterSHA']==hashlib.sha256((folder/'master.wav').read_bytes()).hexdigest():return cached
    frames=mix(entries,folder,target)
    result=dict(job=job,source=source,mode=mode,profiles=profiles,entries=entries,totalFrames=frames,masterSHA=hashlib.sha256((folder/'master.wav').read_bytes()).hexdigest())
    save(folder/'timeline.json',result)
    return result

