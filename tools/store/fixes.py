"""Manual review fixes applied once to translations.json (Claude review of the Jacek output). Idempotent."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent
p = H / 'translations.json'; d = json.loads(p.read_text())
KW = {
 'fr': "enfants,préscolaire,mouton,couleurs,formes,animaux,compter,parents,ensemble,apprendre,hors ligne",
 'nl': "kinderen,peuter,schaap,kleuren,vormen,dieren,tellen,ouders,samen,leren,offline",
 'ro': "copii,preșcolar,oaie,culori,forme,sunete,numărare,animale,părinți,împreună,învățare,offline",
 'tr': "çocuk,okul öncesi,koyun,renkler,şekiller,hayvan sesleri,sayma,hayvanlar,ebeveyn,öğrenme",
 'uk': "діти,вівця,кольори,форми,рахунок,тварини,батьки",
}
for k, v in KW.items(): d[k]['keywords'] = v
REP = {
 'tr': [("Küçük gözümle {x} bir şey görüyorum", "Küçük gözümle kırmızı bir şey görüyorum")],
 'uk': [("Я бачу щось {x}", "Я бачу щось червоне")],
 'cs': [("kuchyňe", "kuchyň"), ("záleskne", "zazáří"), ("Kolená se skládá ze pěti", "Kolo se skládá z pěti"), ("Nic ne začíná", "Nic nezačíná"),
        ("Špatný klik", "Špatné ťuknutí"), ("klikne na", "ťukne na")],
 'sk': [("pre dieťaťa", "pre dieťa"), ("pýta sa hádanku v bubline", "položí hádanku v bubline"), ("Nesprávny klik", "Nesprávne ťuknutie"),
        ("klikne na", "ťukne na"), ("Kolo sú päť hádanok", "Kolo tvorí päť hádanok"), ("Nič ne začína", "Nič nezačína")],
 'ro': [("bulburu de vorbire", "balonul de vorbire"), ("Încăapat", "Ascunselea"), ("O plimbă", "O plimbare"), ("Un tur este", "O rundă este"),
        ("Văd ceva cu ochiul meu mic ceva roșu", "Văd, văd ceva roșu")],
 'fr': [("horsligne", "hors ligne")],
}
for k, reps in REP.items():
    for a, b in reps: d[k]['description'] = d[k]['description'].replace(a, b); d[k]['promo'] = d[k]['promo'].replace(a, b)
p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
