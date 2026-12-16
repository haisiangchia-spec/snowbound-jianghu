#!/usr/bin/env python3
"""Render an original wuxia score to stereo WAV masters and Ogg delivery files.
Expressive synthesized Chinese-instrument approximations; no licensed samples.
Requires numpy and ffmpeg. Deterministic offline rendering, no browser DSP cost.
"""
import numpy as np
import wave, subprocess, pathlib, tempfile
SR=32000
TRACKS={
'road':(126,62,32,[0,1,2,4,3,2,1,0,2,3,4,2,1,0,-1,0],True),
'bamboo':(138,64,32,[2,4,3,2,1,3,2,0,1,2,4,3,2,1,0,-1],True),
'peril':(120,57,32,[0,0,3,2,1,-1,0,2,3,4,2,3,1,0,-1,0],True),
'battle':(146,60,40,[0,2,4,5,4,2,3,1,0,2,3,4,5,3,2,0],True),
'immortal':(152,62,40,[0,2,3,5,7,5,4,2,3,5,6,7,5,3,2,0],True),
'pavilion':(70,55,24,[0,2,1,0,-1,0,2,3,4,2,1,2,0,-1,-2,0],False),
'currents':(66,50,24,[0,-1,2,1,-2,0,1,-1,2,3,1,0,-1,-2,0,-1],False),
'companions':(68,57,24,[2,3,4,3,2,1,0,1,2,4,5,4,3,2,1,0],False),
'return':(76,55,24,[0,1,2,3,4,3,2,0,2,4,5,4,2,1,-1,0],False)}
SCALE=[0,2,4,7,9]
def hz(root,d):return 440*2**((root+SCALE[d%5]+12*(d//5)-69)/12)
def render(name, spec, dest):
 bpm,root,bars,motif,combat=spec;beat=60/bpm;N=round(bars*4*beat*SR)
 mix=np.zeros((N,2),np.float32);rng=np.random.default_rng(2026+sum(map(ord,name)))
 def note(voice,d,at,length,vol,pan=0):
  start=round(at*beat*SR);n=min(round(length*beat*SR),N-start)
  if n<10:return
  t=np.arange(n)/SR;dur=n/SR;f=hz(root,d);p=2*np.pi*f*t;noise=rng.normal(0,1,n)
  if voice in ('war','rim','gong'):
   if voice=='war':
    ph=2*np.pi*(48*t+65*.055*(1-np.exp(-t/.055)))
    x=(np.sin(ph)+.42*np.sin(ph*1.48)+.21*noise*np.exp(-t*45))*np.exp(-t*9)
   elif voice=='rim':x=(noise*.5+np.sin(2*np.pi*480*t)*.4+np.sin(2*np.pi*815*t)*.25)*np.exp(-t*35)
   else:x=sum(np.sin(2*np.pi*q*t)*a for q,a in [(155,1),(251,.5),(392,.34),(621,.16),(1051,.12)])*np.exp(-t*3)
   env=np.minimum(t/.008,1)*np.minimum((dur-t)/.025,1)
  elif voice=='pipa' or voice=='guqin':
   x=sum(np.sin(p*k+.04*np.sin(p))*a*np.exp(-t*(1.8+k*.8)) for k,a in enumerate([1,.48,.27,.19,.11,.07],1))
   if voice=='pipa':x+=noise*.08*np.exp(-t*100)
   env=np.minimum(t/.009,1)*np.minimum((dur-t)/.09,1)
  elif voice=='dizi' or voice=='xiao':
   p+=.25*np.sin(2*np.pi*5.1*t)+.10*np.sin(2*np.pi*3*t)
   weights=[1,.19,.40,.12,.09,.05] if voice=='dizi' else [1,.23,.10,.04]
   # Keep the narrative xiao clean; avoid broadband note-gated hiss.
   x=sum(a*np.sin(p*k) for k,a in enumerate(weights,1))
   if voice=='dizi':x+=.045*noise
   env=np.minimum(t/.085,1)*np.minimum((dur-t)/.13,1)*(.94+.06*np.sin(2*np.pi*3*t))
  else:
   p+=.40*np.sin(2*np.pi*5.4*t)
   weights=[1,.55,.42,.25,.16,.09] if voice=='erhu' else [1,.32,.16,.07]
   x=sum(a*np.sin(k*p) for k,a in enumerate(weights,1))
   if voice=='strings':x=.55*x+.45*np.sin(2*np.pi*f*1.004*t)+.3*np.sin(2*np.pi*f*.996*t)
   env=np.minimum(t/(.13 if voice=='erhu' else .32),1)*np.minimum((dur-t)/.22,1)
  x=x*env*vol;mix[start:start+n,0]+=x*np.sqrt((1-pan)/2);mix[start:start+n,1]+=x*np.sqrt((1+pan)/2)
 for bar in range(bars):
  at=bar*4; i=(bar%4)*4;base=[0,-2,-1,-3][(bar//2)%4];lift=2 if (bar//8)%2 else 0
  note('strings',base-5,at,3.95,.12 if combat else .10,-.2)
  note('strings',base-2,at,3.95,.07,.2)
  if combat:
   for k in range(4):
    d=motif[i+k]+lift
    note('dizi' if bar%8<4 else 'erhu',d+5,at+k,.85,.15,.24)
    note('pipa',base+(k%2)*2,at+k,.45,.11,-.3)
    note('pipa',base+4,at+k+.5,.35,.08,-.3)
    note('war',0,at+k,.72,.25 if k in (0,2) else .14,-.08)
    note('rim',0,at+k+.5,.22,.08,.36)
   if bar%4==3:
    for k in (2.25,2.75,3.25,3.5,3.75):note('war',0,at+k,.35,.18,.05)
   if bar%8==0:note('gong',0,at,2.8,.10,.15)
   if bar%4==2:note('erhu',motif[i]+2,at+.5,2.8,.09,-.15)
  else:
   for k in (0,1,2,3):
    if k==3 and bar%2==0:continue
    note('guqin',base+[0,2,4,2][k],at+k+.06,1.6,.14,-.32)
   voice='erhu' if name in ('companions','return') else 'xiao'
   note(voice,motif[i]+lift,at+.12,1.65,.17,.25)
   if bar%2==0:note(voice,motif[i+2]+lift,at+2.04,1.8,.15,.25)
   if name=='currents' and bar%4==0:note('gong',0,at,3.7,.035,.12)
 # Short stereo room reflections, wrapped to avoid discontinuities.
 dry=mix.copy()
 for delay,gain in [(0.043,.09),(.081,.07),(.137,.055),(.203,.035)]:
  mix+=np.roll(dry[:,::-1],int(delay*SR),axis=0)*gain
 mix=np.tanh(mix*1.6);peak=np.max(np.abs(mix));mix*=.78/max(peak,1e-6)
 edge=160;mix[:edge]*=np.linspace(0,1,edge)[:,None];mix[-edge:]*=np.linspace(1,0,edge)[:,None]
 with tempfile.TemporaryDirectory() as temp:
  wav=pathlib.Path(temp)/'master.wav'
  with wave.open(str(wav),'wb') as f:
   f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),'-c:a','libvorbis','-q:a','4',str(dest/(name+'.ogg'))],check=True)
  print(name,round(N/SR,2),'seconds',flush=True)
if __name__=='__main__':
 dest=pathlib.Path('ui/music');dest.mkdir(parents=True,exist_ok=True)
 for name,spec in TRACKS.items():render(name,spec,dest)
