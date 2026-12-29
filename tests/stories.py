import sys,tempfile,json,os,unittest
from pathlib import Path
sys.path.insert(0,str(Path('story').resolve()))
from store import Store
import composer as C,provider
from unittest.mock import patch
def opt(n,idea='',seconds=60,lang='ta',source='offline'):
    return dict(number=n,idea=idea,seconds=seconds,language=lang,provider=source,style='2D' if n%2 else '2.5D',ratio='9:16' if n%2 else '16:9')
def generate(db,o):
    n=o['number'];r=db.state(n)['current']
    return db.apply(dict(action='generate',options=o,number=n,id=r and r['id']))['current']
def edit(db,r,action='confirm',**kwargs):
    d=r['story']
    q=dict(action=action,number=d['number'],options=d['settings'],title=d['title'],script=d['script'],owner=d['owner'],id=r['id'],hash=r['hash'])
    q.update(kwargs)
    if action=='accept':
        with patch.object(db,'verified_movie',return_value=dict(locations=['lab'],id=str(r['id']),out='fixture',sha='fixture')):
            return db.apply(q)['current']
    return db.apply(q)['current']
class Test(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.path=Path(self.tmp.name)/'episodes.sqlite'
        self.db=Store(self.path)
    def tearDown(self):
        self.db.db.close();self.tmp.cleanup()
    def test_block_premature_acceptance(self):
        r=edit(self.db,generate(self.db,opt(1)))
        with self.assertRaisesRegex(ValueError,'approve'):
            self.db.apply(dict(action='accept',number=1,id=r['id'],hash=r['hash']))
        self.assertEqual(self.db.state()['next'],1)
    def test_series(self):
        with self.assertRaisesRegex(ValueError,'missing_predecessor'):self.db.state(2)
        seen=[]
        for n,topic in enumerate(['புராஜெக்ட் டெமோ','அசைன்மென்ட்','இன்டர்வியூ'],1):
            r=generate(self.db,opt(n,topic,n*60))
            d=r['story']
            self.assertEqual([x['ending'] for x in d['history']],seen)
            if n>1:self.assertIn(d['history'][-1]['title'],d['script'])
            if n==3:self.assertIn(d['history'][0]['title'],d['script'])
            self.assertEqual(len(d['scenes']),6)
            self.assertEqual(d['scenes'][-1]['endFrame'],n*1800)
            self.assertEqual(C.parse(d['script']),d['groups'])
            confirmed=edit(self.db,r)
            self.assertEqual(self.db.state()['next'],n)
            locked=edit(self.db,confirmed,'accept')
            self.assertEqual(locked['status'],'accepted')
            seen.append(d['ending'])
            with self.assertRaisesRegex(ValueError,'read-only'):edit(self.db,locked,'save')
            self.db.db.close();self.db=Store(self.path)
            self.assertEqual(self.db.state(n)['current']['hash'],locked['hash'])
        self.assertEqual(len(set(seen)),3)
        self.assertEqual(self.db.one('select count(*) from threads where resolved_by is null')[0],1)
        self.assertFalse(self.db.db.execute('pragma foreign_key_check').fetchall())
    def test_edits(self):
        first=generate(self.db,opt(1,'',60,'en'))
        second=generate(self.db,opt(1,'',60,'en'))
        self.assertNotEqual(first['story']['premise'],second['story']['premise'])
        with self.assertRaises(ValueError):edit(self.db,first)
        d=second['story']
        with self.assertRaises(ValueError):edit(self.db,second,script=d['script']+'\nJohn: '+d['ending'])
        with self.assertRaises(ValueError):edit(self.db,second,script=d['script']+'\nGhost: hello')
        saved=edit(self.db,second,'save',title='A new title')
        frozen=edit(self.db,saved)
        self.assertEqual(frozen['story']['title'],'A new title')
        self.assertEqual(self.db.apply(dict(action='revision',number=1,id=first['id'])),first['story'])
        with self.assertRaises(ValueError):edit(self.db,frozen,'accept',hash='wrong')
        self.assertEqual(frozen['status'],'confirmed')
    def test_provider(self):
        r=generate(self.db,opt(1))
        with patch.dict(os.environ,{'TC_FREE_OPT_IN':'yes','TC_FREE_MODEL':'fixture/test:free','OPENROUTER_API_KEY':'local-test'}):
            for error in ['quota_exceeded','network_error']:
                with patch.object(provider,'call',side_effect=ValueError(error)):
                    with self.assertRaisesRegex(ValueError,error):generate(self.db,opt(1,source='online'))
                self.assertEqual(self.db.state(1)['current'],r)
            with patch.object(provider,'call',return_value={'data':[dict(id='fixture/test:free',pricing=dict(prompt=1,completion=0))]}):
                with self.assertRaisesRegex(ValueError,'price changed'):generate(self.db,opt(1,source='online'))
    def test_manual_and_callback(self):
        o=opt(1,'project')
        r=generate(self.db,o)
        script=r['story']['script'].rsplit(': ',1)[0]+': கை தட்டினா வேலை வரும், ஆளே வர மாட்டாங்க!'
        o['provider']='manual'
        draft=edit(self.db,r,'save',script=script,options=o)
        confirmed=edit(self.db,draft)
        locked=edit(self.db,confirmed,'accept')
        self.assertEqual(confirmed['hash'],locked['hash'])
        with self.assertRaisesRegex(ValueError,'canon_conflict'):generate(self.db,opt(2,'erase previous project'))
        sequel=generate(self.db,opt(2,'assignment',120))
        self.assertIn('கை தட்டினா வேலை',sequel['story']['script'])
        self.assertEqual(sequel['story']['history'][0]['ending'],locked['story']['ending'])
    def test_optional_provider_contract(self):
        response=C.build(opt(1,'travel',60,'en'),[],None)
        with patch.dict(os.environ,{'TC_FREE_OPT_IN':'yes','TC_FREE_MODEL':'fixture/test:free','OPENROUTER_API_KEY':'test-only'}):
            with patch.object(provider,'call',side_effect=[
                {'data':[dict(id='fixture/test:free',pricing=dict(prompt='0',completion='0'))]},
                {'data':dict(is_free_tier=True)},
                {'choices':[{'message':{'content':json.dumps(response)}}]}
            ]) as client:
                r=generate(self.db,opt(1,'travel',60,'en','online'))
                self.assertEqual(r['story']['model'],'fixture/test:free')
                config=client.call_args[0][1]
                self.assertFalse(config['provider']['allow_fallbacks'])
                self.assertFalse(any(config['provider']['max_price'].values()))
    def test_random_and_invalid(self):
        for n in range(1,4):
            d=generate(self.db,opt(n,'',60*n))
            self.assertNotIn(d['story']['premise'],[r['premise'] for r in self.db.history(n)])
            edit(self.db,edit(self.db,d),'accept')
        with self.assertRaises(ValueError):generate(self.db,opt(4,'in a spaceship'))
        with self.assertRaises(ValueError):generate(self.db,opt(4,'exam',999))
        self.assertIsNone(self.db.state(4)['current'])
    def test_formats(self):
        for theme in C.BANK:
            for lang in ['ta','en']:
                for seconds in [60,120,180]:
                    o=opt(1,theme,seconds,lang)
                    d=C.compile_story(o,C.build(o,[],None),[])
                    self.assertLess(abs(d['estimatedSeconds']-seconds),seconds*.35,(theme,lang,seconds,d['estimatedSeconds']))
if __name__=='__main__':unittest.main(verbosity=2)
