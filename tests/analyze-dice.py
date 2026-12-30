"""Analyze the float32 stream from render-dice.mjs. Use --reference for old builds."""
import sys
import numpy as np

def rms(x):
    return np.sqrt(np.mean(x*x,axis=1))

def spectrum(x):
    return abs(np.fft.rfft(x*np.hanning(x.shape[1])))**2

def share(x):
    return np.round(100*np.mean(x),1)

def spread(x):
    return np.round(np.percentile(x,[10,50,90]),2)

def db(x):
    return 20*np.log10(x+1e-12)

for name in ['everything','chaos']:
    audio=np.fromfile(sys.stdin,dtype='<f4',count=1000*24576).reshape(1000,24576)
    assert np.isfinite(audio).all() and np.max(abs(audio))<1
    low,held,tail=np.split(audio,[6144,18432],axis=1)
    peak=np.max(abs(held),axis=1)
    early=rms(held[:,:2048])
    late=rms(held[:,-2048:])
    power=spectrum(held)
    freq=np.fft.rfftfreq(held.shape[1],1/48000)
    total=power.sum(axis=1)+1e-25
    centroid=(power@freq)/total
    # Allow octave-down bass and close detuning. This is a proxy for
    # inharmonicity, not a classifier of instruments or musical quality.
    outside=abs(freq-np.rint(freq/130.813)*130.813)>18
    irregular=power[:,outside].sum(axis=1)/total
    # Persistent high narrow peaks can resemble a whistling feedback tone.
    a,b=[spectrum(x) for x in np.split(held,2,axis=1)]
    def dominant(p):
        k=np.argmax(p,axis=1)
        return k, np.max(p,axis=1)/(p.sum(axis=1)+1e-25)
    ka,pa=dominant(a)
    kb,pb=dominant(b)
    whistle=(ka*48000/6144>2000)&(abs(ka-kb)<=1)&(pa>.25)&(pb>.25)
    # Compare dominant bins on two fresh notes at the same time after onset.
    pitch_change=dominant(spectrum(low))[0]!=ka
    print(name,'peak dB',spread(db(peak)),'centroid Hz',spread(centroid),
          'late/early dB',spread(db(late)-db(early)),
          'tail/late dB',spread(db(rms(tail[:,-2048:]))-db(late)))
    print('percent above -60 dB',share(peak>.001),'dominant bin changed',share(pitch_change),
          'mostly off-grid',share(irregular>.5),'above 4 kHz centroid',share(centroid>4000),
          'persistent high peak',share(whistle))
    if name=='everything' and '--reference' not in sys.argv:
        families=np.array([((1664525*((i*2654435761)&0xffffffff)+1013904223)&0xffffffff)>>29
                           for i in range(1000)])
        for k,label in enumerate('warm analog bass pad lead percussion bell texture'.split()):
            group=families==k
            print(label,group.sum(),'median Hz',round(np.median(centroid[group])),
                  'late/early dB',round(np.median((db(late)-db(early))[group]),1))
    if '--reference' not in sys.argv:
        assert share(peak>.001)>=(99 if name=='everything' else 90)
        assert share(whistle)<10 and share(centroid>4000)<35
        assert share(irregular>.5)<50 and share(pitch_change)>70
        assert np.percentile(db(late)-db(early),90)-np.percentile(db(late)-db(early),10)>6
