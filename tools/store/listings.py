#!/usr/bin/env python3
"""Builds store.config.json (App Store, EAS Metadata) from source.py (pl/en) + translations.json (Jacek, reviewed)
and review_notes.txt. Checks Apple limits: name/subtitle <= 30, keywords <= 100 bytes, promo <= 170, description <= 4000,
review notes <= 4000. Keeps apple.info.<loc>.releaseNotes (written by `studio build`). Run: python3 tools/store/listings.py"""
import json, pathlib, sys
H = pathlib.Path(__file__).resolve().parent; ROOT = H.parents[1]; sys.path.insert(0, str(H))
from source import PL, EN, EN_GB

SLUG = 'widze-widze'
# store locale -> (copy key, pastelki.club language). Same 21 locales as Kolorowanki (17 languages).
# 1.0.0 shipped pl + en only (Bob 2026-12-21); all 21 since 1.0.6.
LOCALES = {
    'pl': ('pl', 'pl'), 'en-US': ('en', 'en'), 'en-GB': ('en-GB', 'en'), 'de-DE': ('de', 'de'), 'fr-FR': ('fr', 'fr'),
    'fr-CA': ('fr', 'fr'), 'es-ES': ('es', 'es'), 'es-MX': ('es', 'es'), 'it': ('it', 'it'), 'pt-BR': ('pt', 'pt'),
    'pt-PT': ('pt-PT', 'pt'), 'nl-NL': ('nl', 'nl'), 'uk': ('uk', 'uk'), 'cs': ('cs', 'cs'), 'sk': ('sk', 'sk'),
    'sv': ('sv', 'sv'), 'ro': ('ro', 'ro'), 'hu': ('hu', 'hu'), 'tr': ('tr', 'tr'), 'ja': ('ja', 'ja'), 'zh-Hans': ('zh', 'zh'),
}
SITE = 'https://pastelki.club/'
tr = json.loads((H / 'translations.json').read_text())
COPY = {'pl': PL, 'en': EN, 'en-GB': EN_GB, **tr}

ADVISORY = {k: 'NONE' for k in ['alcoholTobaccoOrDrugUseOrReferences', 'contests', 'gamblingSimulated', 'gunsOrOtherWeapons',
    'horrorOrFearThemes', 'matureOrSuggestiveThemes', 'medicalOrTreatmentInformation', 'profanityOrCrudeHumor',
    'sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'violenceCartoonOrFantasy', 'violenceRealistic',
    'violenceRealisticProlongedGraphicOrSadistic']}
ADVISORY.update(advertising=False, ageAssurance=False, gambling=False, healthOrWellnessTopics=False, lootBox=False,
    messagingAndChat=False, parentalControls=False, unrestrictedWebAccess=False, userGeneratedContent=False,
    kidsAgeBand='FIVE_AND_UNDER', ageRatingOverride='NONE', ageRatingOverrideV2='NONE', koreaAgeRatingOverride='NONE',
    developerAgeRatingInfoUrl=None)

def entry(loc, key, site):
    c = COPY[key]
    name = c['name']
    desc = c['description'].replace('{NAME}', name)
    kw = [k.strip() for k in c['keywords'].split(',') if k.strip()]
    probs = []
    if not 2 <= len(name) <= 30: probs.append(f'name {len(name)}')
    if len(c['subtitle']) > 30: probs.append(f"subtitle {len(c['subtitle'])}")
    if len(','.join(kw).encode()) > 100: probs.append(f"keywords {len(','.join(kw).encode())}B")
    if len(c['promo']) > 170: probs.append(f"promo {len(c['promo'])}")
    if len(desc) > 4000: probs.append(f'description {len(desc)}')
    if '\u2014' in json.dumps(c, ensure_ascii=False): probs.append('em dash')
    if 'github.com/tobob/widze-widze' not in desc: probs.append('repo line')
    if probs: raise SystemExit(f'{loc}: {", ".join(probs)}')
    return dict(title=name, subtitle=c['subtitle'], description=desc, keywords=kw, promoText=c['promo'],
        supportUrl=f'{SITE}{site}/apps/{SLUG}/support', privacyPolicyUrl=f'{SITE}{site}/apps/{SLUG}/privacy',
        marketingUrl=f'{SITE}{site}/apps/{SLUG}?utm_source={SLUG}&utm_medium=appstore')

def main():
    cfg_path = ROOT / 'store.config.json'
    old = json.loads(cfg_path.read_text()) if cfg_path.exists() else {}
    notes = (H / 'review_notes.txt').read_text().strip()
    if len(notes.encode()) > 4000: raise SystemExit(f'review notes {len(notes.encode())}B')
    info = {}
    version = json.loads((ROOT / 'app.json').read_text())['expo']['version']
    whats_new = json.loads((ROOT / 'store/whats-new.json').read_text())['versions'].get(version, {})
    for loc, (key, site) in LOCALES.items():
        e = entry(loc, key, site)
        rn = whats_new.get(loc)
        if rn: e['releaseNotes'] = rn
        shots = {'pl': 'pl', 'en-US': 'en', 'en-GB': 'en'}.get(loc)  # other locales fall back to the primary language's screenshots in ASC
        if shots:
            names = {'APP_IPHONE_67': 'iphone69', 'APP_IPAD_PRO_3GEN_129': 'ipad13'}
            e['screenshots'] = {dev: [f'store/screenshots/{shots}/{pre}_{n}.png' for n in ['1home', '2farm', '3counting', '4underwater', '5room', '6christmas']] for dev, pre in names.items()}
            assert all((ROOT / f).exists() for v in e['screenshots'].values() for f in v), loc
        info[loc] = e
    cfg = {'configVersion': 0, 'apple': {
        'copyright': '2026 tobob',
        'categories': ['EDUCATION', ['GAMES', 'GAMES_FAMILY']],
        'advisory': ADVISORY,
        'release': {'automaticRelease': True},
        'review': {'demoRequired': False, 'notes': notes},
        'info': info}}
    cfg_path.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + '\n')
    print('store.config.json:', len(info), 'locales')

if __name__ == '__main__': main()
