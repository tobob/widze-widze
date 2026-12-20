#!/usr/bin/env python3
"""Synthesises assets/audio/rainbow.m4a (stdlib + ffmpeg): a soft rising pentatonic chime run on a breath of air,
2.8 s, swelling to the middle (where the rainbow mist covers the screen) and melting away. Calm: peak -12 dBFS."""
import math, random, struct, subprocess, wave, os
SR = 44100
D = 2.8
N = int(SR * D)
buf = [0.0] * N
random.seed(7)
# bell notes: C5 D5 E5 G5 A5 C6 E6 G6 (+ a final soft low C5 chord note)
freqs = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5, 1568.0]
for i, f in enumerate(freqs):
    t0 = 0.10 + i * 0.19
    amp = 0.22 * (0.7 + 0.3 * math.sin(math.pi * (t0 / D)))
    for n in range(int(SR * 1.3)):
        idx = int((t0 * SR)) + n
        if idx >= N: break
        t = n / SR
        env = math.exp(-t * 3.2) * min(1.0, t / 0.008)
        s = math.sin(2 * math.pi * f * t) + 0.35 * math.sin(2 * math.pi * f * 2.01 * t) * math.exp(-t * 5) + 0.12 * math.sin(2 * math.pi * f * 3.0 * t) * math.exp(-t * 8)
        buf[idx] += amp * env * s
# air: low-passed noise swell peaking at 1.15 s
lp = 0.0
for n in range(N):
    t = n / SR
    env = math.sin(math.pi * min(1.0, t / D)) ** 2 * (0.6 + 0.4 * math.sin(math.pi * t / 1.15) ** 2 if t < 2.3 else 1)
    lp += (random.uniform(-1, 1) - lp) * (0.05 + 0.10 * math.sin(math.pi * min(1, t / D)))
    buf[n] += 0.10 * env * lp * 3
# final shimmer: three high bells falling
for j, f in enumerate([2093.0, 1760.0, 1568.0]):
    t0 = 1.55 + j * 0.2
    for n in range(int(SR * 0.9)):
        idx = int(t0 * SR) + n
        if idx >= N: break
        t = n / SR
        buf[idx] += 0.07 * math.exp(-t * 4.5) * math.sin(2 * math.pi * f * t)
# fade the very end, normalise to -12 dBFS
for n in range(int(SR * 0.4)):
    buf[N - 1 - n] *= n / (SR * 0.4)
peak = max(abs(x) for x in buf) or 1
g = 0.25 / peak
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '../../assets/audio')
wav = os.path.join(out, 'rainbow.wav')
with wave.open(wav, 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x * g)) * 32767)) for x in buf))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '96k', os.path.join(out, 'rainbow.m4a')], check=True)
os.remove(wav)
print('rainbow.m4a written')
