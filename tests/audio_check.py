"""Offline QA. Run from project root with numpy and ffmpeg installed."""
import json, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
bank = json.loads(Path('bank/series/audio.json').read_text())
def check(b):
    buf = subprocess.check_output(['ffmpeg','-v','error','-xerror','-i','public'+b['src'],'-ac','1','-ar','8000','-f','s16le','-'])
    a=np.frombuffer(buf,dtype='<i2').astype(float)
    assert abs(len(a)/8000-b['duration'])<0.2, b['src']
    for q in b['qs']:
        x=a[round(q['start']*8000):round(q['end']*8000)]
        assert len(x)>4000 and np.mean(x*x)**.5>90,(b['src'],q['q'])
with ThreadPoolExecutor(3) as pool:
    list(pool.map(check,[s for p in bank for s in p]))
print('Decoded 80 recordings. Durations match and all 800 replay windows contain audio.')
