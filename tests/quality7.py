"""Cross-check decoded audio, timestamps, scene coverage, speaker identity and contact sheets."""
import numpy as np
from pathlib import Path
import sys,subprocess,json,hashlib
for arg in sys.argv[1:]:
 n=int(arg)
 folder=Path('data')/('release-'+Path('data/current7').read_text().strip())
 job=Path((folder/f'movie{n}').read_text()).stem.split('-')[-1]
 base=Path('data/episodes')/job
 load=lambda name:json.loads((base/(name+'.json')).read_text(encoding='utf-8-sig'))
 report=load('verified');vm=load('timeline');plan=load('plan')
 src=report['out']
 def decode(p):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-vn','-ar','48000','-ac','1','-f','s16le','-']),dtype='<i2')
 reference=decode(base/'master.wav')
 audio=decode(src)
 assert abs(len(audio)-len(reference))<1600 and len(reference)==48000*60*n
 lines=vm['entries'];lag=[]
 assert len(set(r['text'] for r in lines))==len(lines)
 assert len({r['scene'] for r in lines})==6 and len({r['actor'] for r in lines})==5
 assert [r['start'] for r in plan['rows']]==[0]+[s['end'] for s in plan['rows'][:-1]]
 assert plan['rows'][-1]['end']==1800*n
 for line,row in zip(lines,plan['rows']):
    assert row['id']==line['actor']==line['acting']['speaker'] and row['other']!=row['id']
    assert line['profile']==vm['profiles'][line['actor']]
    assert line['spoken']==line['text'] or line['spoken'].strip()==line['text'].strip()
    a=(line['startFrame']+line['first'])*1600;b=(line['startFrame']+line['last']+1)*1600
    assert a>=row['start']*1600 and b<=row['end']*1600
    k=max(3200,a+int(np.argmax(np.abs(reference[a:b])))-2400)
    ref=reference[k:k+4800].astype(float)
    test=audio[k-3200:k+8000]
    v=np.fft.irfft(np.fft.rfft(test,16384)*np.conj(np.fft.rfft(ref,16384)))[:6401]
    assert v.max()>.7*ref.dot(ref)
    lag.append(int(np.argmax(v))-3200)
 assert max(map(abs,lag))<160
 wide=vm['settings']['ratio']=='16:9'
 filt='scale=256:144,tile=5x6' if wide else 'scale=135:240,tile=6x5'
 subprocess.run(['ffmpeg','-v','error','-threads','2','-y','-i',src,'-filter_threads','1','-vf',f'fps=1/{2*n},'+filt,'-frames:v','1',f'docs/release-episode{n}.jpg'],check=True)
 usage=[row.split(',') for row in (folder/'usage.csv').read_text(encoding='utf-8-sig').splitlines() if row.startswith(job)]
 stats=dict(samples=len(usage),peakMiB=round(max(int(x[1]) for x in usage)/1048576,1),diskMiB=round(max(int(x[2]) for x in usage)/1048576,1),seconds=report['elapsed']/1000)
 assert report['sha']==hashlib.sha256(Path(src).read_bytes()).hexdigest()
 results=dict(report=report,benchmark=stats,lines=len(lines),audioLagSamples=lag,board=plan)
 Path(f'docs/release-episode{n}.json').write_text(json.dumps(results,indent=2),encoding='utf8')
 print(n,src,len(lines),max(map(abs,lag)),stats,report['tempo'])
