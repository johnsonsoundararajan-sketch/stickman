"""Bilingual incident grammar. The only physical set currently available is the lab."""
from pathlib import Path
import random,re,json,unicodedata

ROOT=Path(__file__).resolve().parent
CAST={c['name'][0]:c['id'] for c in json.loads((ROOT.parent/'assets/cast.json').read_text()) if c['role']=='lead'}
NAMES=list(CAST.values())
BEATS=['Hook','Setup','Conflict','Escalation','Climax','Resolution']
rng=random.SystemRandom()
def blocks(name):
    return [b.splitlines() for b in (ROOT/name).read_text(encoding='utf-8-sig').strip().split('\n\n')]
BANK={}; ROUNDS=[]
for header,*lines in blocks('premises.txt'):
    key,tags,ta,en,a,b=header.split('|')
    assert len(lines)==13
    BANK[key]=(tags.split(),[ta,en],[a,b],lines)
for header,*lines in blocks('rounds.txt'):
    assert len(lines)==4
    ROUNDS.append((int(header),lines))
DETAILS={h.split('|')[0]:(h.split('|')[1:],rows) for h,*rows in blocks('complications.txt')}
INTERVIEW={int(h):rows for h,*rows in blocks('interview.txt')}
SPECIAL={key:{int(h):rows for h,*rows in blocks(key+'.txt')} for key in ('assignment','panelrounds')}
def norm(s):
    return ''.join(ch for ch in unicodedata.normalize('NFC',s.casefold()) if unicodedata.category(ch)[0] in 'LMN')
def require(ok,msg):
    if not ok:raise ValueError(msg)
def localized(line,lang,topic):
    return [CAST[line[0]],line[2:].split('|')[lang].replace('{topic}',topic)]
def theme(idea):
    scores={k:sum(len(tag) for tag in v[0] if (re.search(r'(?<![a-z])'+re.escape(tag)+r'(?![a-z])',idea.casefold()) if tag.isascii() else tag in idea)) for k,v in BANK.items()}
    return max(scores,key=scores.get) if max(scores.values()) else None
def continuity(history):
    return [dict(number=h['number'],title=h['title'],ending=h['ending'],thread=h['thread'],summary=h['summary']) for h in history]
def build(o,history,previous):
    lang=int(o['language']=='en')
    idea=o['idea'].strip()
    match=theme(idea)
    if idea:
        require(match,'The offline composer could not identify the theme. Add a theme keyword, use manual entry or choose a configured online model.')
    used={h['premise'] for h in history}
    last=previous.get('premise') if previous else None
    choices=[k for k in BANK if k not in used and k!=last]
    key=match or (rng.choice(choices) if choices else None)
    if not key or key in used or (key==last and match and o['seconds']==60 and key!='project'):
        return alternative(o,history,previous,match)
    tags,titles,topics,lines=BANK[key]
    topic=topics[lang]
    groups=[[localized(line,lang,topic) for line in lines[i:i+2]] for i in range(0,12,2)]
    ending=1 if rng.randrange(2) else 0
    if previous and last==key:ending=int(previous.get('variant',0))^1
    if ending:groups[5][-1]=localized(lines[-1],lang,topic)
    if not ending or not idea:
        intros=[('நம்ம அஞ்சு பேரும் இங்க இருக்கோம். இப்பவே முடிவு பண்ணிடலாம்.','All five of us are here. Let’s settle it now.'),('முதல்ல நடந்ததைச் சொல்லு. நடுவுல யாரும் தீர்ப்பு சொல்லாதீங்க.','Start at the beginning. No verdicts until we hear the facts.'),('ஒரு நிமிஷம் பொறுங்க. யாரு இதுக்கு ஏற்கனவே சரின்னு சொன்னது?','Hold on. Who already signed off on this?')]
        if not history and o['seconds']==60:groups[0].append(['aari' if groups[0][-1][0]!='aari' else 'ram',rng.choice(intros)[lang]])
    return expand(o,history,previous,groups,key,titles[lang],topic,ending)
def alternative(o,history,previous,match):
    # A second incident family combines a fresh responsibility with a different social error.
    lang=int(o['language']=='en')
    names={'john':['ஜான்','John'],'ram':['ராம்','Ram'],'siva':['சிவா','Siva'],'priyanka':['பிரியங்கா','Priyanka'],'aari':['ஆரி','Aari']}
    prior={h['premise'] for h in history}
    pairs=[(k,n) for k in ([match] if match else BANK) for n in ['john','ram','siva','aari'] if k+'-shift-'+n not in prior and (not previous or k+'-shift-'+n!=previous['premise'])]
    require(pairs,'No unused offline incident remains for this theme. Enter a new story manually or choose another theme.')
    k,n=rng.choice(pairs);name=names[n][lang];topic=BANK[k][2][lang]
    speaker=next(x for x in CAST if CAST[x]==n)
    rows=[
    f'P {name}, உன் பேரு எப்படி நாலு இடத்துல இருக்கு?|{name}, how did your name get into four different slots?',
    f'{speaker} நாலு இடமா? நான் ஒரு தடவை தான் சரின்னு சொன்னேன்!|Four slots? I only said yes once!',
    f'R {topic} விஷயமா நாலு வேலை பிரிச்சு வெச்சிருக்கோம்.|We split the work on {topic} into four jobs.',
    'A ஒவ்வொருத்தரும் அவங்க வேலையை மாத்திக்கலாம்னு ஒரு வசதி கொடுத்தேன்.|I added an option to trade jobs.',
    f'J எல்லாரும் {name} கிட்ட கேட்டோமே. முடியும்னு சொன்னது நிஜம் தானே?|We all asked {name}. We did get a yes, right?',
    f'{speaker} நேரம் இருக்கான்னு கேட்டீங்க. வேலை வாங்கறதுக்குன்னு சொல்லலையே!|You asked if I had time. Nobody mentioned work!',
    'S ஒவ்வொருத்தரும் அடுத்தவங்க கேட்டிருக்க மாட்டாங்கன்னு நினைச்சோம்.|Each of us thought nobody else had asked.',
    f'P அப்போ மீதி நாலு பேருக்கும் என்ன வேலை?|So what are the other four people doing?',
    f'{speaker} நான் சொல்றதைக் கேட்டு எழுதுங்க. நானே இப்ப பிரிச்சுத் தர்றேன்.|Take notes. I’m delegating all four jobs right now.',
    'A ஒவ்வொருத்தருக்கும் ஒண்ணு வந்தாச்சு. யாரும் மாத்த முடியாதபடி பூட்டிட்டேன்.|One each. I locked the list so nobody can swap.',
    f'R அப்போ {name} என்ன செய்யப் போறே?|So what will you do, {name}?',
    f'{speaker} நாலு பேருக்கும் நேரம் இருக்கான்னு கேட்டுட்டு இருக்கேன்!|I’m asking all four of you if you have time!']
    groups=[[localized(x,lang,topic) for x in rows[i:i+2]] for i in range(0,12,2)]
    return expand(o,history,previous,groups,k+'-shift-'+n,(topic+' · '+name),topic,0)
def expand(o,history,previous,groups,key,title,topic,variant):
    lang=int(o['language']=='en')
    recent={r for h in history[-2:] for r in h.get('rounds',[])}
    if previous:recent.update(previous.get('rounds',[]))
    def pick(stage):
        ids=[i for i,(s,_) in enumerate(ROUNDS) if s==stage]
        rng.shuffle(ids)
        return sorted(ids,key=lambda i:i in recent)
    chosen=[]
    if key in DETAILS:
        # One causal side problem for shorter scripts. Longer scenes replace generic turns.
        detail=[localized(row,lang,topic) for row in DETAILS[key][1]]
        if o['seconds']==60 and not history:
            if key=='project':
                groups[0]=groups[0][:2]
                groups[1].extend([detail[0],detail[2]])
                groups[1][-2][0]='ram'
            else:groups[2].extend(detail)
    for stage in [0,1,2,3,4]:
        count={60:0,120:1 if stage!=4 else 0,180:2 if stage in (1,2,3) else 1}[o['seconds']]
        if count and stage==2 and key in DETAILS:
            groups[stage].extend(detail);count-=1
        if count and key=='interview' and stage in INTERVIEW and o['seconds']==180:
            groups[stage].extend(localized(row,lang,topic) for row in INTERVIEW[stage]);count-=1
        pool=SPECIAL.get('panelrounds' if key=='interview' and o['seconds']==180 else key,{})
        if count and stage in pool:
            extension=[localized(row,lang,topic) for row in pool[stage]]
            if key=='assignment' and stage in (1,3):groups[stage][0:0]=extension
            else:groups[stage].extend(extension)
            count-=1
        for r in pick(stage)[:count]:
            chosen.append(r)
            groups[stage].extend(localized(row,lang,topic) for row in ROUNDS[r][1])
    if history:
        old=history[-1]
        previousTitle=old['title']
        checker=old['thread']['owner']
        # Resolve the previous hand-off explicitly before creating a new one.
        cb=('“'+previousTitle+'” முடிஞ்சப்ப அடுத்த முறை நான் சரி பார்க்கறதா சொன்னேன். இப்போ காட்டு.' if not lang else 'After “'+previousTitle+'” I promised to check next time. Let me see.')
        if old['premise'] in DETAILS:
            incident=DETAILS[old['premise']][0][lang]
            cb=('“'+previousTitle+'” ஞாபகம் இருக்கா? '+incident+' போதும். இந்த முறை நான் சரி பார்க்கிறேன்.' if not lang else 'Remember “'+previousTitle+'”? After '+incident+', I’m checking this one myself.')
        if old['premise']=='project' and key=='assignment':
            cb=('“'+previousTitle+'” டெமோல மைக் அதோட சத்தத்தையே கேட்டுச்சு. இப்ப ஃபைல் பேரை நம்பாம உள்ளே பார்ப்போம்.' if not lang else 'In “'+previousTitle+'” the mic heard itself. This time let’s check inside instead of trusting file names.')
        groups[1].insert(0,[checker,cb])
        if o['seconds']==60 and key in DETAILS and sum(len(q[1].split()) for g in groups for q in g)<90:
            groups[2].extend(detail)
        if len(history)>1 and key=='interview' and history[-2]['premise']=='project':
            groups[3].insert(0,['aari',('“'+history[-2]['title']+'” டெமோல தானே பேசிக்கிட்டிருந்த மெஷினை நிறுத்தினியே. பதில் சொல்லிட்டு நீயும் கொஞ்சம் நிறுத்தேன்!' if not lang else 'You stopped the self-talking machine in “'+history[-2]['title']+'”. Try pausing after your answers too.')])
        elif len(history)>1:
            groups[2].append(['ram',('“'+history[-2]['title']+'” ஞாபகம் இருக்கா? ஊகிக்காம ஒரு தடவை பார்த்துடுவோம்.' if not lang else 'Remember “'+history[-2]['title']+'”? Let’s check before we guess.')])
    who=rng.choice([x for x in NAMES if x!=groups[5][-1][0] and (not history or x!=history[-1]['thread']['owner'])])
    pledge=[('அடுத்த தடவை '+topic+' மாதிரி குழப்பம் வராம நானே சரி பார்க்கிறேன்.', 'Next time I’ll check first. We don’t need another mix-up like '+topic+'.'),('அடுத்த முறை முதல்ல என்கிட்ட காட்டு. '+topic+' மாதிரி கடைசி நேரம் வரை காத்திருக்காதே.', 'Show me first next time. Don’t leave it as late as '+topic+'.')]
    groups[4].append([who,rng.choice(pledge)[lang]])
    if key=='project' and previous and previous['premise']=='project' and not history and o['seconds']==60:
        groups[1]=groups[1][:2]
        groups[3].extend([['siva',('நான் வெளிய போயிட்டு வர்றேன். என்னை முதல்ல அடையாளம் கண்டுபிடிக்கட்டும்.' if not lang else 'Let me walk out and come back. See if it recognises me.')],['ram',('கதவு சத்தத்துக்கே வணக்கம் சொல்லிடுச்சே!' if not lang else 'It just welcomed the sound of the door!')]])
    if key=='assignment' and o['seconds']>=120:
        groups[2]=groups[2][:1]+groups[2][2:]+groups[2][1:2]
        groups[4][-2],groups[4][-1]=groups[4][-1],groups[4][-2]
        groups[3].insert(0,groups[3].pop(-2))
    if key=='project' and not history:
        # Introduce the friends through a test instead of a cast roll call.
        groups[1][0][1]=('ஆரி டிசைன் பண்ணது இது. சத்தம் கேட்டா வரவேற்கும்.' if not lang else 'Aari designed it to greet people whenever it hears a sound.')
        groups[1][0][0]='john'
        groups[2][0][1]=('சிவா, இங்கே பாரு. அதோட வணக்கத்தையே மைக் திரும்பக் கேக்குது!' if not lang else 'Siva, look. The mic keeps picking up its own welcome!')
        groups[3][0][1]=('பிரியங்கா சொன்னது சரி. இப்போ பீப்புக்குப் பதில் பீப்பு!' if not lang else 'Priyanka was right. Each beep just triggers another one!')
        groups[4][1][1]=('ராம், இப்ப கை தட்டிப் பாரு. ஒரே வணக்கம். அடுத்து அமைதி!' if not lang else 'Ram, try clapping now. One welcome, then silence!')
    if key=='interview' and len(history)>0 and history[-1]['premise']=='assignment':
        groups[1][0][1]=('“'+history[-1]['title']+'” போன முறை பதினொரு ஃபைல். ஜான், இதுலயும் பதினொரு ரெஸ்யூமே இருக்காதே?' if not lang else '“'+history[-1]['title']+'” had eleven final files. John, please tell me there’s just one résumé.')
        groups[1][1][1]=('இது வேலைக்கான மாதிரி இன்டர்வியூ. ஒரு குறையைச் சொல்லு, ஜான்.' if not lang else 'It’s a mock job interview. Name one weakness, John.')
    if key=='interview' and o['seconds']==180:
        groups[4].insert(2,groups[4].pop())
        groups[3]=[r for r in groups[3] if not (r[1].startswith('அவன் பதிலையும்') or r[1].startswith('How does it count'))]
        groups[3].append(['ram',('இப்ப புரியுதா? பதில் சொல்ல அவசரப்படுறதை எப்படி மாத்தப் போறே?' if not lang else 'See? How will you stop rushing to answer?')])
        groups[3].append(['john',('நீ கேட்டு முடிச்ச பிறகு சொல்றேன். இப்போ பாரு, காத்திருக்கேன்!' if not lang else 'I’ll wait till you finish. Look, I’m waiting!')])
        groups[4][0]=['priyanka',('உதவி கேக்காம தனியா செய்யற பழக்கத்துக்கு என்ன வழி?' if not lang else 'And how will you stop trying to do everything alone?')]
    if history:
        # Derive a short cue from the actual saved last line, including owner edits.
        old=history[-1]
        if old.get('edited') and old['ending'] not in groups[1][0][1]:
            words=' '.join(old['ending'].split()[:7])
            groups[1].insert(1,['priyanka' if groups[1][0][0]!='priyanka' else 'ram',('போன தடவை “'+words+'”ன்னு சொன்னது மறக்கலையே?' if not lang else 'Remember how we left it? “'+words+'”')])


    return {'title':title,'premise':key,'variant':variant,'rounds':chosen,'groups':groups,'owner':who}
def format_script(groups):
    return '\n\n'.join('['+name+']\n'+'\n'.join(actor.title()+': '+line for actor,line in group) for name,group in zip(BEATS,groups))
def parse(text):
    groups=[]
    for line in text.splitlines():
        line=line.strip()
        if not line:continue
        if line.startswith('['):
            require(len(groups)<6 and line=='['+BEATS[len(groups)]+']','Keep all six section headings in order.')
            groups.append([]);continue
        actor,sep,words=line.partition(':')
        require(groups and sep and actor.strip().lower() in NAMES,'Use Name: dialogue under each heading. Choose one of the five leads.')
        groups[-1].append([actor.strip().lower(),words.strip()])
    return groups
def compile_story(o,d,history):
    groups=d['groups']
    require(isinstance(groups,list) and len(groups)==6 and all(isinstance(g,list) and 1<=len(g)<=22 for g in groups),'Each of the six story sections needs dialogue.')
    require(1<=len(d['title'].strip())<=100,'Enter a title of 1–100 characters.')
    all_lines=[row for group in groups for row in group]
    require(all(isinstance(r,list) and len(r)==2 and r[0] in NAMES and isinstance(r[1],str) and 1<=len(r[1])<=360 and '\n' not in r[1] for r in all_lines),'Invalid speaker or line. Use up to 360 characters per line.')
    require(set(x[0] for x in all_lines)==set(NAMES),'Give all five friends at least one line.')
    texts=[norm(x[1]) for x in all_lines]
    require(all(texts) and len(texts)==len(set(texts)),'One or more dialogue lines repeat. Edit the duplicate.')
    require(d.get('owner') in NAMES,'Choose who checks next time.')
    for h in history:
        require(norm(h['ending'])!=texts[-1],'This punchline has already been used.')
        require(norm(h['title'])!=norm(d['title']),'Use a new title for each accepted incident.')
        old={norm(r[1]) for g in h['groups'] for r in g}
        require(len(old.intersection(texts))<=len(texts)*.23,'Too much dialogue repeats a previous episode. Change the incident.')

    tamil=sum(bool(re.search('[஀-௿]',x[1])) for x in all_lines)
    require((tamil>len(texts)/2)==(o['language']=='ta'),'The script and selected language differ. Regenerate or edit the dialogue first.')
    # Estimate only. Preserve the true reading estimate separately from the nominal frame plan.
    lengths=[.76+max(1,len(re.findall(r'\S+',line)))/ (2.28 if o['language']=='ta' else 3.1)+.15*line.count(',') for _,line in all_lines]
    total=sum(lengths)
    # Pace within a narrow range for estimates, never retime actual audio.
    target=o['seconds']
    pace=max(.9,min(1.10,total/target))
    lengths=[v/pace for v in lengths]
    reading=total
    total=sum(lengths)
    plan=[];pos=0;elapsed=0;frame=0
    for i,(beat,rows) in enumerate(zip(BEATS,groups)):
        scene={'id':'s%02d'%(i+1),'beat':beat,'location':'lab-01','background':'lab-01','props':['chair','desk','laptop'],'characters':NAMES,'startFrame':frame,'shots':[]}
        for j,(actor,line) in enumerate(rows):
            other=rows[(j+1)%len(rows)][0]
            if other==actor:other=NAMES[(NAMES.index(actor)+1)%5]
            if len(rows)>1 and j==len(rows)-1 and rows[j-1][0]!=actor:other=rows[j-1][0]
            question=line.endswith('?')
            face=['surprise','neutral','confused','skeptical','smirk','smile'][i]
            if question:face='confused' if i<4 else 'skeptical'
            if actor=='siva' and i==5:face='grin'
            action=['recoil','explain','shrug','point','present','embarrass'][i] if not j else {'john':'present','ram':'shrug','siva':'explain','aari':'point','priyanka':'listen'}[actor]
            if 'லேப்டாப்' in line or 'laptop' in line.lower():action='point'
            if question:action='shrug' if j%2==0 else 'explain'
            hand={'point':'index','shrug':'both palms','present':'open palm','listen':'rest','recoil':'raised hands','explain':'right hand','embarrass':'hand to head'}[action]
            elapsed+=lengths[pos];pos+=1
            end=round(elapsed/total*o['seconds']*30)
            angle='pair' if j==0 and i not in (0,5) else 'question' if question else 'reaction' if i in (0,5) else 'pair'
            # Stable stage marks across reaction cuts; no reversing the dialogue axis.
            left=NAMES.index(actor)<NAMES.index(other)
            angle=('reaction' if left else 'question') if angle!='pair' else angle
            scene['shots'].append(dict(id='b%03d'%pos,speaker=actor,dialogue=line,expression=face,body=action,gesture=hand,listener=dict(id=other,action='listen',expression='skeptical' if other in ('ram','priyanka') else 'thinking'),positions={actor:dict(x=191 if left else 550,y=0,facing='right' if left else 'left'),other:dict(x=550 if left else 191,y=0,facing='left' if left else 'right')},camera=angle,angle='eye level',startFrame=frame,endFrame=end,estimatedSeconds=round(lengths[pos-1],2)))
            frame=end
        scene['endFrame']=frame;plan.append(scene)
    # Use the requested duration only within a modest range of plausible delivery rates.
    d['readingSeconds']=round(reading,1);d['estimatedPaceFactor']=round(pace,3)
    d['timingNote']='Estimated from word counts and pauses. Frame targets are provisional until voice timing.'
    d.update(schemaVersion=1,number=o['number'],settings=o,script=format_script(groups),history=continuity(history),summary=' '.join([groups[i][0][1] for i in (0,2,4)]),ending=groups[-1][-1][1],thread=dict(owner=d['owner'],task='Check the next group decision',fromEpisode=o['number']),resolved=[h['number'] for h in history[-1:]],estimatedSeconds=round(total,1),scenes=plan)
    return d
