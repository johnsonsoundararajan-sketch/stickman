import os,sys,tempfile,sqlite3,json
from pathlib import Path
sys.path.insert(0,'voice')
import providers as p,api,defaults
with tempfile.TemporaryDirectory() as tmp:
    os.environ['GEMINI_API_KEY']='fixture'
    p.ROOT=api.ROOT=Path(tmp)
    model=dict(model='gemini-3.8-flash-tts',version='1')
    voices=[dict(id=name,name=name,gender='female' if name in ('Aoede','Autonoe','Kore') else 'male') for name in defaults.PREFERRED.values()]
    voices.append(dict(id='Zephyr',name='Zephyr'))
    p.gemini=lambda q:dict(models=[model],voices=voices)
    db=sqlite3.connect(str(p.ROOT/'fixture.db'))
    def call(action='list',lang='ta',**kw):
        return api.execute_request(dict(action=action,lang=lang,**kw),db)
    assert not call()['autoConsent']
    try:call('initialize')
    except ValueError:pass
    else:raise AssertionError('Consent bypass')
    db.execute("INSERT INTO voice_defaults VALUES('ta','john',?,null)",(json.dumps({'provider':'edge','id':'old'}),))
    call('initialize',consent=True)
    for lang in ('ta','en'):
        assert {a:c['id'] for a,c in call(lang=lang)['profiles'].items()}==defaults.PREFERRED
    db.execute("UPDATE voice_defaults SET profile=? WHERE actor='john' AND lang='ta'",(json.dumps(dict(call()['profiles']['john'],id='Zephyr',default=False)),))
    db.commit()
    db.close()
    db=sqlite3.connect(str(p.ROOT/'fixture.db'))
    p.CAST['newfriend']='new'
    assert call('preflight')['profiles']['john']['id']=='Zephyr'
    assert all(call(lang=l)['profiles']['newfriend']['id']=='Zephyr' for l in ('ta','en'))
    assert call('resetDefault',actor='john')['profiles']['john']['id']=='Fenrir'
    voices.pop(0)
    db.execute("DELETE FROM voice_defaults WHERE actor='john'")
    db.commit()
    assert 'Fenrir' in call('preflight')['issues']['john']
    assert 'john' not in call()['profiles']
    db.close()
    print('Consent, 14 profiles, persistence, customization, new actor, reset and missing voice passed')
