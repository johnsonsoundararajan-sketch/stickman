"""Initialize approved cast defaults without synthesizing or changing custom voices."""
import json
import providers as p

PREFERRED={'john':'Fenrir','ram':'Charon','siva':'Puck','priyanka':'Aoede',
           'aari':'Orus','meera':'Autonoe','senior':'Kore'}
# Featured studio voices are multilingual. Extended entries require explicit language metadata.
STUDIO=set('Zephyr Puck Charon Kore Fenrir Leda Orus Aoede Callirrhoe Autonoe Enceladus Iapetus Umbriel Algieba Despina Erinome Algenib Rasalgethi Laomedeia Achernar Alnilam Schedar Gacrux Pulcherrima Achird Zubenelgenubi Vindemiatrix Sadachbia Sadaltager Sulafat'.lower().split())
def consent(db):
    db.execute('CREATE TABLE IF NOT EXISTS gemini_permission(account TEXT PRIMARY KEY)')
    account=p.catalog().get('account')
    return bool(account and db.execute('SELECT 1 FROM gemini_permission WHERE account=?',(account,)).fetchone())

def compatible(v,lang,gender):
    names={str(v.get(k,'')).lower() for k in ('id','name')}
    g=str(v.get('gender','')).lower().replace('gender_','')
    if gender and g and g!=gender:return False
    locales=v.get('languages') or []
    if isinstance(locales,str):locales=[locales]
    if not locales and names & STUDIO:return True
    return any(str(c).lower().split('-')[0]==lang for c in locales or [v.get('locale')])

def initialize(db,approve=False,reset=None):
    allowed=consent(db)
    if not (allowed or approve):return {}
    cat=p.catalog()
    models=[m for m in cat['models'] if m['model'] in ('gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts')]
    p.check(models,'No verified free model. Refresh Gemini discovery.')
    model=min(models,key=lambda m:m['model']!='gemini-3.8-flash-tts')
    registry={r['id']:r for r in p.read('assets/cast.json')}
    issues={}
    with db:
        if approve:db.execute('INSERT OR IGNORE INTO gemini_permission VALUES(?)',(cat['account'],))
        db.execute('CREATE TABLE IF NOT EXISTS voice_history(lang TEXT,actor TEXT,profile TEXT,sample TEXT)')
        saved={(l,a):json.loads(c) for l,a,c in db.execute('SELECT lang,actor,profile FROM voice_defaults')}
        used={cfg.get('id') for cfg in saved.values() if cfg.get('provider')=='gemini'}
        for actor in p.CAST:
            entry=registry.get(actor,{})
            preferred=PREFERRED.get(actor)
            gender=entry.get('gender') or ('female' if actor in ('meera','senior','priyanka') else 'male' if preferred else '')
            for lang in ('ta','en'):
                k=(lang,actor)
                old=saved.get(k)
                if reset and reset!=k:continue
                if not reset and old and old.get('provider')!='edge':continue
                candidates=[v for v in cat['voices'] if compatible(v,lang,gender)]
                if preferred:
                    candidates=[v for v in candidates if preferred.lower() in (v['id'].lower(),v.get('name','').lower())]
                else:
                    sibling=saved.get(('en' if lang=='ta' else 'ta',actor),{})
                    if sibling.get('default'):candidates=[v for v in candidates if v['id']==sibling['id']]
                    else:
                        candidates=[v for v in candidates if compatible(v,'en' if lang=='ta' else 'ta',gender) and v.get('name',v['id']) not in PREFERRED.values()]
                        candidates.sort(key=lambda v:(v['id'] in used,v['id']))
                if not candidates:
                    issues.setdefault(lang,{})[actor]=(preferred or 'Compatible multilingual voice')+' unavailable for '+actor+' ('+lang+'). Choose a custom voice.'
                    continue
                voice=candidates[0]['id']
                cfg=dict(model,provider='gemini',id=voice,rate=0,pitch=0,emotion='auto',intensity=50,consent=True,default=True)
                p.validate(cfg,lang)
                if old:
                    db.execute('INSERT INTO voice_history SELECT * FROM voice_defaults WHERE lang=? AND actor=?',k)
                db.execute('INSERT OR REPLACE INTO voice_defaults VALUES(?,?,?,?)',(*k,json.dumps(cfg),''))
                saved[k]=cfg
                used.add(voice)
    return issues

