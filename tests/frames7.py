"""Decode all movies once at low spatial resolution and detect repeated sequences, freezes and blanks."""
import subprocess as sp,numpy as np,hashlib,sys,json
from pathlib import Path
def analyze(n):
 folder=Path('data')/('release-'+Path('data/current7').read_text().strip())
 job=Path((folder/f'movie{n}').read_text()).stem.split('-')[-1]
 src=Path('outputs')/('Episode-'+job+'.mp4')
 proc=sp.Popen(['ffmpeg','-v','error','-xerror','-threads','2','-i',str(src),'-an','-filter_threads','1','-vf','scale=96:96,format=gray','-f','rawvideo','-'],stdout=sp.PIPE)
 hashes=[];last=None;longest=0;still=0;diffs=[]
 while True:
    raw=proc.stdout.read(96*96)
    if not raw:break
    assert len(raw)==96*96
    pixels=np.frombuffer(raw,dtype='uint8').reshape(96,96).astype('int16')
    assert pixels.std()>9
    center=pixels[20:73,10:86]
    hashes.append(hashlib.sha256(center.tobytes()).digest())
    if last is not None:
        change=abs(center-last)
        still=still+1 if change.max()<=1 else 0
        longest=max(longest,still)
        diffs.append(int(change.max()))
    last=center
 assert proc.wait()==0 and len(hashes)==1800*n
 windows=[tuple(hashes[j:j+30]) for j in range(len(hashes)-29)]
 assert len(windows)==len(set(windows)) and longest<30
 print(n,len(hashes),'longest still run',longest,'duplicate one-second windows',len(windows)-len(set(windows)))
for n in sys.argv[1:]:analyze(int(n))
