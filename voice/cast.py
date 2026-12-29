from providers import *
def audition():
    picks={'john':('IN','Male',3,3),'ram':('LK','Male',-3,-4),'siva':('SG','Male',6,5),'priyanka':('IN','Female',0,0),'aari':('MY','Male',2,1)}
    result={}
    for actor,(region,gender,rate,pitch) in picks.items():
        match=[v for v in inventory('ta') if v['provider']=='edge' and v['locale']=='ta-'+region and v['gender']==gender]
        check(len(match)==1,'Check the discovered Tamil cast.')
        result[actor]=dict(provider='edge',id=match[0]['id'],rate=rate,pitch=pitch)
    return result
if __name__=='__main__':
    cast=audition()
    lines=[]
    for actor,text,*_ in read('voice/proof.json'):
        clip=process(actor,'ta',cast[actor],text)
        print(actor,clip['profile']['id'],clip['samples']/48000,clip['words'][0],clip['words'][-1],flush=True)
        lines.append(clip['id'])
    save(ROOT/'audition.json',dict(cast=cast,lines=lines))
