#!/usr/bin/env python3
"""Translates source.en.json (+ source.pl.json as a hint) into the 15 other languages on Jacek (Ollama, JACEK FIRST)
into data/<code>.json. Claude reviews afterwards.   python3 tools/i18n/translate.py de fr ...   (no args = all 15)"""
import json, os, re, sys, urllib.request
H = os.path.dirname(os.path.abspath(__file__))
OLLAMA = os.environ.get('OLLAMA', 'http://192.168.0.47:11434'); MODEL = os.environ.get('MODEL', 'gemma4:12b')
EN = json.load(open(H + '/source.en.json')); PL = json.load(open(H + '/source.pl.json'))
NAMES = {'de':'German','fr':'French','it':'Italian','es':'Spanish','pt':'Portuguese','nl':'Dutch','sv':'Swedish','tr':'Turkish','ja':'Japanese','zh':'Simplified Chinese','uk':'Ukrainian','cs':'Czech','sk':'Slovak','ro':'Romanian','hu':'Hungarian'}
slots = lambda s: sorted(set(re.findall(r'\{[a-z]+\}', s)))
FORCE = False
def run(code):
    path = f'{H}/data/{code}.json'
    out = json.load(open(path)) if os.path.exists(path) else {}
    keys = [k for k in EN if k not in out or FORCE]
    for i in range(0, len(keys), 30):
        chunk = {k: EN[k] for k in keys[i:i+30]}
        prompt = (f"Translate these UI strings of a calm \"I spy\" game for toddlers (2-5) and their parents into {NAMES[code]}. Warm, simple, natural. "
          f"Keys starting with frame. are sentence frames: the game is \"I spy with my little eye something {{x}}\" (Polish: \"Widzę, widzę coś {{x}}\"); use the natural local equivalent of the game's opening, "
          f"and the values of colour./shape./size. keys must be the adjective form that fits the frame directly (neuter/'something ...' form), sound.* keys are the local animal onomatopoeia. "
          f"Keep placeholders like {{x}} exactly. Keep the name Edyta. Never use the em dash character. Return ONLY a JSON object with the same keys.\n\nEnglish: {json.dumps(chunk, ensure_ascii=False)}\n\nPolish (reference): {json.dumps({k: PL[k] for k in chunk}, ensure_ascii=False)}")
        for t in range(4):
            try:
                body = json.dumps({'model': MODEL, 'prompt': prompt, 'stream': False, 'think': False, 'format': 'json', 'options': {'temperature': 0.2 + 0.1*t, 'num_ctx': 16384}}).encode()
                r = json.load(urllib.request.urlopen(urllib.request.Request(OLLAMA + '/api/generate', body, {'Content-Type': 'application/json'}), timeout=900))
                d = json.loads(r['response'])
                bad = [k for k in chunk if k not in d or not isinstance(d[k], str) or not d[k].strip() or slots(d[k]) != slots(chunk[k]) or '—' in d[k]]
                if not bad: out.update({k: d[k] for k in chunk}); break
                print(code, 'retry', bad[:4], flush=True)
            except Exception as e: print(code, 'err', e, flush=True)
        else: raise SystemExit(f'{code}: stage failed')
    json.dump(out, open(f'{H}/data/{code}.json', 'w'), ensure_ascii=False, indent=1); print(code, 'done', flush=True)
FORCE = '--all' in sys.argv
for c in ([a for a in sys.argv[1:] if a != '--all'] or list(NAMES)): run(c)
