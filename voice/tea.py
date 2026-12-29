from timing import *
import sqlite3
lines=[
('lab','john','டைப் வேண்டாம். டீன்னு சொன்னாலே ஆர்டர் போயிடும்!'),
('lab','ram','டீன்னு சும்மா சொன்னா கூடவா?'),
('lab','siva','மூணு டீ சொன்னா?'),
('lab','priyanka','போனைப் பாரு! அஞ்சு டீ ஆர்டர் ஆயிருக்கு!'),
('campus','aari','ஓடுங்கடா! ஆர்டரை நிறுத்தணும்!'),
('campus','john','மெதுவா நடடா. அஞ்சு பேருக்கு அஞ்சு டீ தானே?'),
('campus','ram','அப்புறம் ஏன் போன் அடிச்சுக்கிட்டே இருக்கு?'),
('canteen','siva','இந்தா ராம், உன் டீ.'),
('canteen','ram','குடிச்சுப் பார்த்தேன். சூப்பரா இருக்கு!'),
('canteen','priyanka','ஒரு நிமிஷம்! பில்லுல ஐம்பது டீயா?'),
('canteen','aari','ஜான், மைக்கை எங்க வச்சே?'),
('canteen','john','அது வந்து... டீ மாஸ்டர் பக்கத்துல!'),
('canteen','siva','நல்ல வேளை, பிரியாணி கடையில வைக்கல!')]
if __name__=='__main__':
 with sqlite3.connect('file:data/stories.sqlite3?mode=ro',uri=True) as db:
    profiles={a:json.loads(p) for a,p in db.execute("select actor,profile from voice_defaults where lang='ta'")}
 data=prepare(profiles,[dict(speaker=a,text=t,location=l,lastInScene=i+1==len(lines) or lines[i+1][0]!=l) for i,(l,a,t) in enumerate(lines)],'ta','phonetic',source='tea',progress=lambda i,n:print(i,n,flush=True))
 save(ROOT/'tea.json',data)
 print(data['totalFrames'],data['job'])

