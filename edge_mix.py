"""Offline assembly of the three approved takes, using their actual word events."""
from pathlib import Path
import subprocess,json,hashlib,array,sys
import wave
D=Path('data')
def main():
    D.mkdir(exist_ok=True)
    takes=Path('assets/proof')
    cue=[0]*300
    jaw=[0.0]*300
    beats=[]
    voices=[]
    for name,start,shapes in [('john1',66,['12727','142737','1473733']),('siva',144,['274','47','6217212']),('john2',216,['2744','374','477272'])]:
        info=json.loads((takes/(name+'.json')).read_text(encoding='utf8'))
        assert info['voice']==('ta-SG-AnbuNeural' if name=='siva' else 'ta-IN-ValluvarNeural')
        src=takes/(name+'.mp3')
        a=array.array('h',subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-ar','48000','-ac','1','-f','s16le','-']))
        cut=name=='john2'
        if cut:
            assert max(map(abs,a[36000:69600]))<400
            del a[36000:69600]
            a=a[:96000]
        dst=D/(name+'-edge.wav')
        with wave.open(str(dst),'wb') as w:
            w.setparams((1,2,48000,0,'NONE','NONE'))
            w.writeframes(a.tobytes())
        assert len(info['words'])==len(shapes)
        peak=max(map(abs,a))
        energies=[(sum(x*x for x in a[j:j+1600])/1600)**.5/peak for j in range(0,len(a),1600)]
        for word,seq in zip(info['words'],shapes):
            # Compensate observed MP3 leading delay and remove only the verified silent interval.
            lo=word['offset']/1e7+.076
            if cut and lo>1:lo-=.7
            hi=lo+word['duration']/1e7
            beats.append(lo+start/30)
            word.update(startSeconds=lo+start/30,endSeconds=hi+start/30)
            for j in range(round(lo*30),min(round(hi*30),len(a)//1600)):
                rms=energies[j]
                if rms>.015:
                    u=max(0,min(.999,((j+.5)/30-lo)/(hi-lo)))
                    cue[start+j]=int(seq[int(u*len(seq))])
                    # A short symmetric envelope avoids mechanical full-open vowels.
                    smoothed=(energies[max(0,j-1)]+2*rms+energies[min(j+1,len(energies)-1)])/4
                    jaw[start+j]=round(min(1,(smoothed/.23)**.6),3)
        info.update(start=start,samples=len(a),mp3sha256=hashlib.sha256(src.read_bytes()).hexdigest())
        voices.append(info)
    subprocess.run([sys.executable,'sound.py','edge'],check=True)
    (D/'timing.json').write_text(json.dumps(dict(mode='edge',voices=voices,beats=beats,jaw=jaw,cue=cue,method='Edge word boundaries plus measured frame energy and approximate Tamil shapes')))
    print('Active mouth frames',sum(bool(x) for x in cue))
if __name__=='__main__':main()

