#!/usr/bin/env python3
"""Translates the English store copy (source.py) into the other store languages on Jacek (Ollama, JACEK FIRST)
-> translations.json. Terms (mode names, the game's opening phrase) come from the app's own strings so the store text
matches the UI. Claude reviews afterwards.   python3 tools/store/translate.py [lang ...]  (no args = all)"""
import json, os, sys, urllib.request
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from source import EN, PL
OLLAMA = os.environ.get('OLLAMA', 'http://192.168.0.47:11434'); MODEL = os.environ.get('MODEL', 'gemma4:12b')
NAMES = {'de':'German','fr':'French','it':'Italian','es':'Spanish','pt':'Brazilian Portuguese','pt-PT':'European Portuguese','nl':'Dutch','sv':'Swedish','tr':'Turkish','ja':'Japanese','zh':'Simplified Chinese','uk':'Ukrainian','cs':'Czech','sk':'Slovak','ro':'Romanian','hu':'Hungarian'}
OUT = H + '/translations.json'
out = json.load(open(OUT)) if os.path.exists(OUT) else {}

def terms(code):
    d = json.load(open(f"{H}/../i18n/data/{code.split('-')[0]}.json"))
    keys = ['mode.spy', 'mode.where', 'mode.count', 'mode.hidden', 'mode.swap', 'mode.room', 'mode.walk', 'mode.album', 'frame.colour']
    return {k: d[k] for k in keys if k in d}

def trim_keywords(kw):
    parts = [k.strip() for k in kw.replace('，', ',').replace('、', ',').split(',') if k.strip()]
    while parts and len(','.join(parts).encode()) > 100: parts.pop()
    return ','.join(parts)

def problems(c, d):
    p = []
    if isinstance(d.get('keywords'), str): d['keywords'] = trim_keywords(d['keywords'])
    for k in ('name', 'subtitle', 'keywords', 'promo', 'description'):
        if not isinstance(d.get(k), str) or not d[k].strip(): p.append(k + ' missing')
    if p: return p
    if len(d['name']) > 30: p.append('name>30')
    if len(d['subtitle']) > 30: p.append('subtitle>30')
    if len(d['keywords'].encode()) > 100: p.append('keywords>100B')
    if len(d['promo']) > 170: p.append('promo>170')
    if '—' in json.dumps(d, ensure_ascii=False): p.append('em dash')
    if 'github.com/tobob/widze-widze' not in d['description']: p.append('repo line')
    if d['description'].count('{NAME}') < 2: p.append('{NAME} placeholder')
    if len(d['description'].replace('{NAME}', d['name'])) > 3900: p.append('description long')
    if d['description'].count('\n') < EN['description'].count('\n') - 2: p.append('lines lost')
    if not any(x in d['name'] for x in ('Edyta', 'Едіт', 'Едит')): p.append('Edyta in name')
    return p

def run(code):
    prompt = f"""Translate the App Store listing of a calm game for toddlers (2-5) and their parents into {NAMES[code]}.
Warm, simple, natural, parent-facing; no pressure, no hype, no promises like "always free". Never use the em dash character (use a colon, comma or a plain hyphen).
The sheep is called Edyta (keep the name, written in Latin letters unless the language needs a script; in Ukrainian write Едіта).
Use EXACTLY these in-app terms for the matching mode names and the game's opening phrase: {json.dumps(terms(code), ensure_ascii=False)}
Fields:
- name: the game's localized name, MUST contain Edyta, at most 30 characters. English original: "I Spy with Edyta"; Polish: "Widzę, widzę z Edytą". Base it on the local opening phrase of the game, e.g. "<local 'I spy'> with Edyta".
- subtitle: at most 30 characters, original "Calm riddles for ages 2-5".
- keywords: comma-separated search words in {NAMES[code]} WITHOUT spaces after commas, at most 90 characters in total, no words from name/subtitle, no brand names.
- promo: at most 165 characters.
- description: keep the exact line structure, bullets (•), blank lines and the UPPERCASE section headings (translate them, keep them uppercase). Keep the placeholder {{NAME}} exactly (it is replaced by the app name). The language list line keeps the 17 language names in their own languages as is. Keep the last line "{{NAME}} is open source: github.com/tobob/widze-widze" translated but with the URL unchanged.
Return ONLY a JSON object with keys name, subtitle, keywords, promo, description.

English source: {json.dumps({k: EN[k] for k in ('name','subtitle','keywords','promo','description')}, ensure_ascii=False)}
Polish reference: {json.dumps({k: PL[k] for k in ('name','subtitle','promo')}, ensure_ascii=False)}"""
    for t in range(5):
        try:
            body = json.dumps({'model': MODEL, 'prompt': prompt, 'stream': False, 'think': False, 'format': 'json', 'options': {'temperature': 0.2 + 0.1 * t, 'num_ctx': 16384}}).encode()
            r = json.load(urllib.request.urlopen(urllib.request.Request(OLLAMA + '/api/generate', body, {'Content-Type': 'application/json'}), timeout=900))
            d = json.loads(r['response'])
            bad = problems(code, d)
            if not bad:
                out[code] = {k: d[k].strip() for k in ('name','subtitle','keywords','promo','description')}
                json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1); print(code, 'ok', flush=True); return
            print(code, 'retry', bad, flush=True)
        except Exception as e: print(code, 'err', e, flush=True)
    print(code, 'FAILED', flush=True)

for c in (sys.argv[1:] or list(NAMES)): run(c)
