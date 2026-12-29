"""Trim a self-contained side exchange from the rehearsal when recorded timing exceeds three minutes."""
from series6 import *
r=db.state(3)['current']
d=r['story']
if len(d['groups'][1])==11:
    groups=d['groups']
    del groups[1][-4:]
    groups[5][-1][1]='ஜான், வேலை கிடைச்சா முதல் சம்பளம் எனக்கு. பூஜ்ஜியம்தானே!'
    r=edit(db,r,script=C.format_script(groups))
    p=Path('data/episodes/demo3')
    (p/'request.json').write_text(json.dumps(dict(revision=r['id'],hash=r['hash'],edge=True,draft=False)))
    (p/'script.txt').write_text(r['story']['script'],encoding='utf8')
    print('Revised',r['id'],r['story']['readingSeconds'])
