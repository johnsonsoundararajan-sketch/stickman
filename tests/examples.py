from stories import *
# Separate database so demonstration approvals cannot affect the owner's canon.
def save(d,prefix):
    root=Path('docs/episodes')
    root.mkdir(parents=True,exist_ok=True)
    (root/(prefix+'.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8')
    text=f"# {d['number']} · {d['title']}\n\n{d['settings']['seconds']} s target · {d['estimatedSeconds']} s estimated · {d['settings']['style']} · {d['settings']['ratio']}\n\n"
    for s in d['scenes']:
        text+='## '+s['beat']+'\n\n'
        for shot in s['shots']:text+='**'+shot['speaker'].title()+'**　'+shot['dialogue']+'\n\n'
    (root/(prefix+'.md')).write_text(text,encoding='utf8')
    print(prefix,d['estimatedSeconds'],d['ending'])
with tempfile.TemporaryDirectory() as folder:
    db=Store(Path(folder)/'demo.db')
    for n,idea in enumerate(['புராஜெக்ட் டெமோ','அசைன்மென்ட்','இன்டர்வியூ'],1):
        r=generate(db,opt(n,idea,n*60))
        accepted=edit(db,edit(db,r),'accept')
        save(accepted['story'],'ta-'+str(n))
    db.db.close()
    db=Store(Path(folder)/'english.db')
    save(generate(db,opt(1,'travel',60,'en'))['story'],'en-1')
    db.db.close()
