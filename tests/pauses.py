import sys,tempfile,wave,hashlib,unittest
from pathlib import Path
sys.path.insert(0,'voice')
sys.argv.append('data')
import episode
sys.argv.pop()
class Test(unittest.TestCase):
 def test_pause(self):
  with tempfile.TemporaryDirectory() as d:
   import timing
   episode.ROOT=timing.ROOT=Path(d)
   tone=bytes([44,1])*48000
   for gap in (9600,48000):
    p=Path(d)/'test.wav'
    audio=tone+bytes(2*gap)+tone
    with wave.open(str(p),'wb') as w:
     w.setparams((1,2,48000,0,'NONE','NONE'))
     w.writeframes(audio)
    c=dict(id='test',samples=len(audio)//2,profile=dict(provider='edge'),sha=hashlib.sha256(p.read_bytes()).hexdigest(),words=[dict(start=1+gap/48000,end=2+gap/48000)])
    self.assertEqual(episode.tighten(dict(c,recording=True))['id'],'test')
    result=episode.tighten(c)
    expected=min(gap,11520)
    self.assertEqual(episode.samples(result),tone+bytes(2*expected)+tone)
    self.assertEqual(result['words'][0]['start'],1+expected/48000)
if __name__=='__main__':unittest.main()
