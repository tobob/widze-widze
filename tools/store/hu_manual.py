"""Hungarian store copy written by Claude (the Jacek model failed the limits 5 times). Merged into translations.json."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent
HU = dict(
    name="Látok, látok Edytával",
    subtitle="Nyugodt találós 2-5 éveseknek",
    keywords="gyerek,óvoda,bárány,színek,formák,állathangok,számolás,szülők,együtt,tanulás,offline",
    promo="Nyugodt „látok, látok” játék szülőnek és 2-5 éves gyereknek. 36 jelenet, Edyta, a bárány felolvassa a találósokat. Reklám, internet és adatgyűjtés nélkül.",
    description="""{NAME} egy nyugodt „látok, látok” játék 2-5 éves gyereknek és szülőjének. Edyta, a bárány beszédbuborékban találóst mond, a gyerek ráböki az ujját a jó képre, és valami szelíden mulatságos történik.

HOGYAN MŰKÖDIK
A képernyőn barátságos képekkel teli jelenet látható: tanyaudvar, konyha, tó, tengerpart, világűr. Edyta azt mondja: „Látok, látok valami pirosat”, a gyerek pedig megérinti az almát. A rossz érintés nem hiba: a kép megteszi a maga kis mozdulatát, Edyta pedig elmondja, mi az. Néhány próba után a helyes kép finoman felragyog. Egy kör öt találósból áll, utána a jelenet elalszik. Semmi nem indul el magától.

MI VAN BENNE
• 36 jelenet: otthon, falu, természet, víz, város, évszakok és ünnepek.
• Találósok színekről, formákról, állathangokról és méretekről.
• 5 játékmód minden jelenetben: Látok, látok, Hol van…?, Számolunk, Rejtőzködés és Edyta találgat (Edyta kitalálja, mit választott a gyerek).
• A szobádban: Edyta megkér, hogy keress valami pirosat, ti pedig letesztek a telefont, és együtt nézelődtök.
• Séta: lista olyan dolgokról, amiket kint vagy az ablakból lehet kiszúrni.
• Az albumom: nyugodt könyv azokról a dolgokról, amiket a gyerek már megtalált.
• Edyta lengyelül és angolul felolvassa a találósokat. A másik 15 nyelven a találós a beszédbuborékban jelenik meg, és te olvasod fel.

NYUGODTAN, SIETSÉG NÉLKÜL
Nincs pont, csillag, időzítő, széria, sem jutalom a gyakoribb játékért. Semmi nem villog, semmi nem hangos, a mozgás lassú és lágy. Egy kör mindig véget ér.

SZÜLŐKNEK
• Nincs reklám, vásárlás és fiók.
• Internet nélkül is működik: a játék teljesen offline, Edyta hangja az alkalmazásban van felvéve.
• Nem gyűjtünk adatokat. Az előrehaladás és a beállítások csak az eszközön maradnak.
• A beállítások és minden hivatkozás szülői zár mögött van.
• Te is feltehetsz találósokat: a találós nélküli mód és Edyta némítása a beállításokban található.
• Szövegek 17 nyelven: Polski, English, Deutsch, Français, Italiano, Español, Português, Nederlands, Svenska, Türkçe, 日本語, 中文, Українська, Čeština, Slovenčina, Română, Magyar.

A képek a Pastelkiből származnak, a saját pasztell illusztrációs könyvtárunkból (pastelki.club).
A {NAME} nyílt forráskódú: github.com/tobob/widze-widze""",
)
if __name__ == '__main__':
    p = H / 'translations.json'; d = json.loads(p.read_text()); d['hu'] = HU
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
