from pathlib import Path
import json,hashlib
rows=[]
md=['# Performance on Windows 11, CPU capture','', '|File|Encode seconds|Frames/s|Bytes|','|---|---:|---:|---:|']
for p in sorted(Path('outputs').glob('*.mp4'),key=lambda p:('1080' in p.name,len(p.name),p.name)):
    report=Path('docs',p.stem+'.json')
    if not report.exists():continue
    d=json.loads(report.read_text(encoding='utf8'))
    assert hashlib.sha256(p.read_bytes()).hexdigest()==d['sha256']
    mode,size,sound,key=p.stem.split('-')
    if sound=='edge' and 'rosterVersion' in d:
        revision=d.get('actingVersion',1)
        if revision==2:continue
        if size=='1080' and revision==1:continue
        rows.append(dict(url=p.as_posix(),label=mode+' / '+size+'p',sound=sound,revision=revision))
    md.append(f"|{p.name}|{d['seconds']:.2f}|{d['fps']:.2f}|{d['bytes']}|")
Path('renderer/gallery.js').write_text('const clips='+json.dumps(sorted(rows,key=lambda v:-v['revision'])))
Path('docs/PERFORMANCE.md').write_text('\n'.join(md)+'\n\n'+Path('docs/memory.txt').read_text(encoding='utf-8-sig')+'\n\nWall time covers drawing, streaming and encoding. Verification is separate. Memory sampled every 350 ms for newly started Node, Chrome and FFmpeg processes across both modes. Concurrent new processes could affect estimates. See JSON for measured loudness and probe data.')


