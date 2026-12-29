"""Compare exact frames of the two approved-input lab takes with their replacements."""
import subprocess as sp,json,hashlib
from pathlib import Path
def call(*args):
    return sp.check_output(['ffmpeg','-v','error','-y',*args])
dest=Path('docs/comparison.mp4')
args=[]
audio=[]
for mode,old in [('2D','a8f13745'),('2.5D','ecc4f694')]:
    report=next(p for p in Path('docs').glob(mode+'-1080-edge-*.json') if json.loads(p.read_text(encoding='utf8')).get('actingVersion')==3)
    for name in [mode+'-1080-edge-'+old,report.stem]:
        path='outputs/'+name+'.mp4'
        args.extend(['-i',path])
        audio.append(hashlib.sha256(call('-i',path,'-map','0:a','-f','s16le','-')).hexdigest())
assert len(set(audio))==1
labels=['2D   /   BEFORE','2D   /   UPDATED','2.5D   /   BEFORE','2.5D   /   UPDATED']
filters=[]
for i,label in enumerate(labels):
    filters.append(f"[{i}:v]scale=360:640,pad=360:684:0:44:color=0x18283a,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='{label}':fontsize=19:fontcolor=white:x=(w-tw)/2:y=11[v{i}]")
filters.append('[v0][v1][v2][v3]hstack=inputs=4[v]')
call(*args,'-filter_complex',';'.join(filters),'-map','[v]','-map','1:a','-c:a','copy','-c:v','libx264','-crf','17','-preset','veryfast','-threads','2','-movflags','+faststart',str(dest))
call('-xerror','-i',str(dest),'-f','null','-')
call('-i',str(dest),'-vf',r"select=eq(n\,23)+eq(n\,171)+eq(n\,223),scale=880:418,tile=1x3",'-frames:v','1','docs/comparison.jpg')
print('Decoded PCM identical across all four videos',audio[0])
