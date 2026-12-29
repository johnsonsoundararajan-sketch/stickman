from timing import *
def proof(profiles,mode):
    lines=[]
    for name,text,pose,face,emphasis,buzz in read('voice/proof.json'):
        lines.append(dict(speaker=name,text=text,pose=pose,face=face,emphasis=emphasis,buzz=buzz))
    return prepare(profiles,lines,'ta',mode,900,'lab-detector')
if __name__=='__main__':
    import sys
    data=proof(read(ROOT/'audition.json')['cast'],sys.argv[1])
    save(ROOT/'proof.json',data)
    for c in data['entries']:print(c['actor'],c['startFrame'],c['endSample']/FRAME,c.get('buzzFrame',''),c['first'],c['last'])
    print(data['job'])
