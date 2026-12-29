"""Local coaching only. Never concatenate performance notes with a spoken line."""
import re
STYLES={
'neutral conversation':'Speak to the listener at a relaxed pace.',
'happy':'Smile through the final phrase.','excited':'Pick up the pace, then land the key word.',
'sad':'Leave room after the first thought.','angry':'Use a firm attack without shouting.',
'surprised':'Stop, take a short breath and lift the question.',
'confused':'Hesitate before the contradiction.','fear':'Lower the volume and shorten the breath.',
'sarcastic':'Keep the setup dry and lean on the contrast.','embarrassed':'Start small, then regain composure.',
'disappointed':'Let the ending fall.','curious':'Invite an answer with a light upward finish.',
'playful':'Keep the first half straight. Let the joke emerge.','whispering':'Use a close, quiet voice.',
'laughing':'Smile and allow a breath between words.','nervous':'Break once before the important word.',
'frustrated':'Press the stressed word, then release.','caring':'Keep the tone soft and unhurried.',
'serious':'Make one direct statement.','comedy punchline':'Hold before the reveal. End cleanly and let the listener react.'}
RULES=[
 ('surprised',r'அடப்பாவி|நிஜமா|what!|really!|அடடா'),
 ('confused',r'ஒரு நிமிஷம்|புரியல|wait a|confused'),
 ('excited',r'ஆமாண்டா|ரெடி!|செம|ready!|amazing'),
 ('fear',r'பயமா|scared|afraid'),('angry',r'கோப|angry|shut up'),('sarcastic',r'ரொம்ப நல்ல|yeah right'),
 ('disappointed',r'ஏமாற்ற|ஏமாந்த|let down'),('nervous',r'பதட்ட|nervous'),
 ('laughing',r'ஹா ஹா|haha'),('embarrassed',r'வெட்க|embarrass'),
 ('frustrated',r'மறுபடியுமா|again!'),('whispering',r'மெதுவா பேச|whisper'),
 ('caring',r'கவலைப்படாத|don.t worry'),('sad',r'வருத்த|sad'),
 ('happy',r'சந்தோஷ|happy'),('serious',r'முக்கியம்|important')]
def spoken(text,lang):
    if lang!='ta':return text
    return {'நீ எங்கே சென்று கொண்டிருக்கிறாய்?':'எங்க போற?', 'எனக்கு மிகவும் ஆச்சரியமாக இருக்கிறது.':'அட, நிஜமாவா?', 'எனக்கு இது புரியவில்லை.':'ஒரு நிமிஷம்... எனக்கு இது புரியலையே!'}.get(text.strip(),text)
def direct(actor,lang,text,prev=None,listener=None,final=False,style='auto',intensity=None):
    prev=prev or {}
    last=prev.get('text','')
    answer=last.endswith('?')
    contrast=any(w in last for w in ('இல்ல','not ','wrong'))
    mood=next((m for m,pat in RULES if re.search(pat,text,re.I)),None)
    if style!='auto':mood=style
    if not mood:
        if text.endswith('?'):mood='confused' if contrast else 'curious'
        elif final or (answer and text.endswith('!')):mood='comedy punchline'
        elif text.endswith('!'):mood='playful'
        else:mood='neutral conversation'
    if mood not in STYLES:raise ValueError('Unknown performance style.')
    intensity=float(intensity if intensity is not None else .76 if text.endswith('!') else .55 if answer else .42)
    if not 0<=intensity<=1:raise ValueError('Intensity must be between zero and one.')
    punch=mood=='comedy punchline'
    words=re.findall(r'[^\s,.!?…]+',text)
    focus=next((w for w in words if re.search(r'எந்த|ஊட்டி|சென்னை|எவ்வளவு|எங்கே|which|where|why|\d',w,re.I)),words[-1] if words else '')
    return dict(character=actor,language='ta-IN' if lang=='ta' else 'en',dialogue=text,listener=listener or prev.get('speaker'),previous_speaker=prev.get('speaker'),emotion=mood,intensity=intensity,speaking_style='conversation',delivery_instruction=STYLES[mood],emphasis_words=[focus],pause_before_ms=430 if punch else 260 if contrast else 120 if answer else 175,pause_after_ms=380 if punch or final else 250 if text.endswith('?') else 135)

