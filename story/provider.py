"""Optional text-only provider. No fallback models, tools or paid add-ons."""
import os,json,re,urllib.request as http,urllib.error as errors
from composer import NAMES,BEATS,continuity,require
class NoRedirect(http.HTTPRedirectHandler):
    def redirect_request(self,*args):return None
def config():
    model=os.getenv('TC_FREE_MODEL','')
    if os.getenv('TC_FREE_OPT_IN')=='yes' and re.fullmatch(r'[\w.-]+/[\w.-]+:free',model) and os.getenv('OPENROUTER_API_KEY'):
        return model
    return ''
def call(path,body=None):
    endpoint='https://openrouter.ai/api/v1/'+path
    req=http.Request(endpoint,headers={'Authorization':'Bearer '+os.environ['OPENROUTER_API_KEY'],'Content-Type':'application/json'},data=None if body is None else json.dumps(body).encode())
    try:
        with http.build_opener(NoRedirect).open(req,timeout=25) as resp:return json.loads(resp.read(5000000))
    except errors.HTTPError as e:
        if e.code==429:raise ValueError('quota_exceeded — retry later. '+('Retry-After '+e.headers.get('Retry-After') if e.headers.get('Retry-After') else ''))
        raise ValueError('Online provider refused the request (HTTP %d). No paid fallback.'%e.code)
    except (OSError,ValueError):raise ValueError('network_error — the provider did not return usable data.')
def generate(o,history,previous,cast):
    model=config()
    require(model,'Online generation is disabled. Configure a :free model and opt in first.')
    try:
        entry=next((x for x in call('models')['data'] if x['id']==model),None)
        require(entry and all(float(entry['pricing'][x])==0 for x in ('prompt','completion')) and float(entry['pricing'].get('request',0))==0,'Selected free endpoint is unavailable or its price changed.')
        key=call('key')['data']
        require(key.get('is_free_tier') is True,'Only a verified free-tier key is permitted.')
        prompt=dict(task='Write an original self-contained conversational comedy for the five friends. Resolve the main incident, pay off the previous handoff, leave a minor new check for one friend. All staging occurs in electronics lab. Do not duplicate earlier lines or endings. Output JSON only.',language='colloquial Tamil in Tamil script' if o['language']=='ta' else 'English',cast=NAMES,canon=cast,beats=BEATS,linesPerBeat=o['seconds']//24+1,history=continuity(history)[-5:],avoid=previous and previous['title'],idea=o['idea'],output={'title':'string','owner':'cast id','groups':'six lists of [lowercase cast id, dialogue] in beat order'})
        data=call('chat/completions',dict(model=model,messages=[{'role':'user','content':json.dumps(prompt,ensure_ascii=False)}],max_tokens=6000,provider=dict(allow_fallbacks=False,max_price={'prompt':0,'completion':0,'request':0})))
        story=json.loads(data['choices'][0]['message']['content'])
        require(isinstance(story,dict) and isinstance(story['title'],str) and isinstance(story['groups'],list),'Invalid online story.')
        return dict(title=story['title'],owner=story['owner'],groups=story['groups'],premise='online-'+story['title'])
    except (KeyError,IndexError,TypeError,json.JSONDecodeError):raise ValueError('Invalid online response. The last saved draft is unchanged.')

