# Test the audio gate with isolated non-speech pulses in a temporary directory.
from pathlib import Path
import subprocess,tempfile,wave,sys,json
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)/'data'
    d.mkdir()
    for name in ['john1','siva','john2']:
        with wave.open(str(d/(name+'.wav')),'wb') as w:
            w.setparams((1,2,48000,0,'NONE','NONE'))
            w.writeframes((bytes(16000)+b'\x00\x10\x00\xf0'*8000+bytes(16000))*2)
    subprocess.run([sys.executable,str(Path('sound.py').resolve()),'recordings'],cwd=tmp,check=True)
    c=json.loads((d/'timing.json').read_text())['cue']
    assert len(c)==300
    for i,x in enumerate(c):
        assert bool(x)==any(s<=i<s+10 for start in [66,144,216] for s in [start+5,start+25])
    print('Three sample offsets and silence windows passed')
