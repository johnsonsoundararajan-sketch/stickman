"""Offline check of AAC presentation against each generated dialogue window."""
import json,numpy as np,subprocess,sys,wave
from pathlib import Path
vm=json.loads(Path('data/voices/tea.json').read_text(encoding='utf-8'))
with wave.open('data/voices/'+vm['job']+'/master.wav') as w:
    speech=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)
for file in sys.argv[1:]:
    data=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-vn','-f','s16le','-ac','1','-ar','48000','-'])
    audio=np.frombuffer(data,dtype='<i2').astype(float)
    lags=[]
    for r in vm['entries']:
        start=(r['startFrame']+r['first'])*1600
        end=(r['startFrame']+r['last']+1)*1600
        p=speech[start:end]
        j=start+max(0,np.argmax(np.abs(p))-2400)
        ref=speech[j:j+4800]
        window=audio[j-3200:j+8000]
        # FFT cross-correlation across a four-frame search window.
        corr=np.fft.irfft(np.fft.rfft(window,16384)*np.conj(np.fft.rfft(ref,16384)))
        lag=int(corr[:6401].argmax()-3200)
        lags.append(lag)
        assert abs(lag)<160 and corr[lag+3200]/ref.dot(ref)>.70
    print(file,'lag in samples',lags)

