#!/usr/bin/env python3
"""Synthesises assets/audio/r_<reaction>.m4a (stdlib + ffmpeg): five tiny soft sounds, one per item reaction
(hop = boing, sway = airy whoosh, squish = low blip, wiggle = marimba wobble, spin = rising glide). 0.3-0.6 s, peak ~ -14 dBFS."""
import math, random, struct, subprocess, wave, os
SR = 44100
random.seed(3)

def render(name, dur, fn):
    n = int(SR * dur)
    buf = [fn(i / SR) for i in range(n)]
    peak = max(abs(x) for x in buf) or 1
    g = 0.2 / peak  # about -14 dBFS
    fade = int(SR * 0.02)
    for i in range(fade):
        buf[n - 1 - i] *= i / fade
    here = os.path.dirname(os.path.abspath(__file__))
    root = os.path.join(here, '..', '..', 'assets', 'audio')
    wav = f'/tmp/r_{name}.wav'
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x * g)) * 32767)) for x in buf))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '64k', os.path.join(root, f'r_{name}.m4a')], check=True)
    os.remove(wav)

def glide(f0, f1, dur, vol=1.0, attack=0.01, decay=6.0):
    st = {'ph': 0.0}
    def f(t):
        fr = f0 + (f1 - f0) * min(1, t / dur)
        st['ph'] += 2 * math.pi * fr / SR
        return vol * math.sin(st['ph']) * min(1, t / attack) * math.exp(-t * decay)
    return f

render('hop', 0.45, lambda t, g=glide(260, 520, 0.12, decay=5): g(t))  # boing up
def whoosh():
    lp = {'a': 0.0, 'b': 0.0}
    def f(t):
        x = random.uniform(-1, 1)
        k = 0.03 + 0.05 * math.sin(math.pi * min(1, t / 0.5))
        lp['a'] += k * (x - lp['a']); lp['b'] += k * (lp['a'] - lp['b'])
        return lp['b'] * math.sin(math.pi * min(1, t / 0.5)) ** 2
    return f
render('sway', 0.55, whoosh())
render('squish', 0.3, lambda t, g=glide(330, 150, 0.2, decay=9): g(t))
def wobble(t):
    s = 0.0
    for k, f in enumerate((659.25, 783.99)):
        t0 = 0.0 + 0.11 * k
        if t >= t0:
            u = t - t0
            s += math.sin(2 * math.pi * f * u) * math.exp(-u * 11) * min(1, u / 0.004) + 0.3 * math.sin(2 * math.pi * f * 3.9 * u) * math.exp(-u * 30)
    return s
render('wiggle', 0.5, wobble)
render('spin', 0.5, lambda t, g=glide(330, 740, 0.4, decay=4): g(t))
print('ok')
