#!/usr/bin/env python3
"""Loudness of every voice clip in 100 ms steps (digits 0-9) -> assets/voice/envelopes.json, so Edyta's mouth follows her voice.
Needs ffmpeg. Run after tools/voice/build.sh (it calls this itself)."""
import array, json, math, pathlib, subprocess

root = pathlib.Path(__file__).resolve().parents[2] / 'assets' / 'voice'
out = {}
for lang in ('pl', 'en'):
    out[lang] = {}
    for f in sorted((root / lang).glob('*.m4a')):
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
        a = array.array('h', pcm)
        rms = [math.sqrt(sum(x * x for x in a[i:i + 800]) / max(1, len(a[i:i + 800]))) for i in range(0, len(a), 800)]
        top = max(rms, default=0) or 1
        out[lang][f.stem] = ''.join(str(min(9, int(10 * (v / top) ** 0.7))) for v in rms)
(root / 'envelopes.json').write_text(json.dumps(out, separators=(',', ':')) + '\n')
print('envelopes:', {k: len(v) for k, v in out.items()})
