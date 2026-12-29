import wave,array,math,json,sys,random
base,folder=sys.argv[1:]
with wave.open(base+'master.wav') as fp:
    params=fp.getparams()
    audio=array.array('h',fp.readframes(params.nframes))
rng=random.Random(105)
for frame,kind in json.load(open(folder+'plan.json'))['effects']:
    hz,decay={'ring':(1050,10),'click':(450,66),'key':(710,88),'foot':(92,28),'clink':(1640,18)}[kind]
    for i in range(int(5*48000/decay)):
        j=round(frame*1600)+i
        if not 0<=j<len(audio):continue
        t=i/48000
        sound=math.sin(math.tau*hz*t)+rng.uniform(-1,1)*(.5 if kind in ['foot','key'] else .03)
        audio[j]=round(.96*audio[j]+1190*min(1,i/90)*sound*math.exp(-t*decay))
with wave.open(folder+'mix.wav','wb') as fp:
    fp.setparams(params)
    fp.writeframes(audio.tobytes())
