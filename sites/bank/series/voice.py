# PYTHONPATH points to a piper-tts installation. Supply the Alba and LJSpeech medium models.
import sys,os,time,hashlib,subprocess,json,wave,re,random
from pathlib import Path
import onnxruntime as ort
orig=ort.InferenceSession
def cpu(model,*args,**kw):
 opt=ort.SessionOptions()
 opt.intra_op_num_threads=1
 opt.inter_op_num_threads=1
 kw['sess_options']=opt
 return orig(model,*args,**kw)
ort.InferenceSession=cpu
from piper_tts import PiperVoice
root=Path(os.getenv('PILOT_VOICES','../tmp'))
cache=root/'slices'
cache.mkdir(exist_ok=True)
voices=[PiperVoice.load(str(root/(x+'.onnx'))) for x in ['alba','lj']]
def sample(v,t):
 f=cache/(hashlib.sha256((str(v)+t).encode()).hexdigest()+'.pcm')
 if not f.exists():
  raw=b''.join(c.audio_int16_bytes+bytes(8820) for c in voices[v].synthesize(t))
  assert len(raw)>6000,t
  f.write_bytes(raw)
 return f
while True:
 found=False
 for part in sorted(Path('bank/series').glob('part'+sys.argv[1]+'.json')):
  for n,entry in enumerate(json.loads(part.read_text())):
   dst=Path('public'+entry['src'])
   if dst.exists() and dst.stat().st_size>100000:continue
   found=True
   units=entry['units']
   files=[sample(*u) if type(u)==list else u for u in units]
   speech=sum(f.stat().st_size for f in files if type(f)!=int)/44100
   delay=sum(f for f in files if type(f)==int)
   factor=speech/(417-delay)
   print(dst,speech,'factor',factor,flush=True)
   tmp=root/('current'+sys.argv[1]+'.wav')
   with wave.open(str(tmp),'wb') as w:
    w.setparams((1,2,22050,0,'NONE',''))
    for f in files:w.writeframes(f.read_bytes() if type(f)!=int else bytes(round(22050*f*factor)*2))
   path=dst.with_suffix('.tmp.mp3')
   subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(tmp),'-af',f'atempo={factor},apad,atrim=duration=417','-b:a','40k',str(path)],check=True)
   path.replace(dst)
 if len(list(Path('public/audio').glob('set??-'+sys.argv[1]+'.mp3')))>=20:break
 if not found:time.sleep(3)
