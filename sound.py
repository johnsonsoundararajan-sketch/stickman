"""Local proof mixer. Explicit foley or three permission-cleared recordings."""
import sys,wave,math,random,json,subprocess,array,pathlib
R=48000
out=[0.]*(10*R)
rng=random.Random(41)
def hit(t,f,level,decay,sweep=0):
    for n in range(int(R*decay*6)):
        a=n/R
        out[round(t*R)+n]+=level*math.exp(-a/decay)*min(1,a*520)*(math.sin(math.tau*(f*a+sweep*a*a))+.23*rng.uniform(-1,1)*math.exp(-a*95))
for k in range(5):
    t=.48+.4*k
    hit(t,95+k%2*14,.19,.037,-170)
    hit(t+.035,239,.055,.018)
hit(5.65,629,.14,.028)
hit(5.656,1121,.08,.021)
hit(7.18,188,.16,.094,1330)
hit(8.94,980,.10,.075,-1130)
cue=[0]*300
meta=[]
if sys.argv[1] in ('recordings','edge'):
    for i,(start,stop,shapes) in enumerate([(66,144,'1272724273374733723'),(144,216,'274473621272'),(216,276,'27443744774272')]):
        name=['john1','siva','john2'][i]
        p=pathlib.Path('data',name+('-edge.wav' if sys.argv[1]=='edge' else '.wav'))
        assert 44<p.stat().st_size<10000000
        a=array.array('h',subprocess.check_output(['ffmpeg','-v','error','-f','wav','-i',str(p),'-ar',str(R),'-ac','1','-f','s16le','-']))
        peak=max(map(abs,a))
        assert peak>50 and len(a)<=1600*(stop-start),name+' silent or too long'
        for n,v in enumerate(a):out[start*1600+n]+=v*.72/peak
        energy=[math.sqrt(sum(x*x for x in a[n:n+1600])/1600)/peak for n in range(0,len(a),1600)]
        voiced=[j for j,e in enumerate(energy) if e>.027]
        assert voiced
        for k,j in enumerate(voiced):cue[start+j]=int(shapes[k*len(shapes)//len(voiced)])
        meta.append(dict(voice=name,start=start,samples=len(a),method='approximate manually mapped Tamil sequence and measured RMS'))
elif sys.argv[1]!='foley':raise ValueError('Select recordings or foley')
with wave.open('data/mix.wav','wb') as w:
    w.setparams((1,2,R,0,'NONE','NONE'))
    w.writeframes(array.array('h',[round(max(-1,min(1,x))*32767) for x in out]).tobytes())
pathlib.Path('data/timing.json').write_text(json.dumps(dict(mode=sys.argv[1],cue=cue,voices=meta)))

