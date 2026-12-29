from pathlib import Path
import sqlite3,json
f=Path('data/auditV1')
live=sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True)
test=sqlite3.connect(f/'episodes.sqlite3')
assert test.execute('select max(number) from canon').fetchone()==(3,)
rows=live.execute("select profile,sample,actor from voice_defaults where lang='ta'").fetchall()
assert len(rows)==5
with test:test.executemany("update voice_defaults set profile=?,sample=? where lang='ta' and actor=?",rows)
p=Path('tests/production.cjs')
s=p.read_text(encoding='utf8').replace("assert((await p.textContent('#vdefault')).includes('Valluvar'))","""const expected=JSON.parse(run('python',['-X','utf8','-c',\x60import sqlite3,json;print(json.dumps({a:json.loads(b) for a,b in sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True).execute("select actor,profile from voice_defaults where lang='ta'")}))\x60]))
 for(const [actor,profile] of Object.entries(expected)){
 await p.selectOption('#va',actor)
 await p.waitForFunction(id=>document.querySelector('#vdefault').textContent.includes(id),profile.id)
 }
 assert.equal((await p.inputValue('#script')).trim(),fs.readFileSync(root+'review.txt','utf8').trim())""")
p.write_text(s,encoding='utf8')

