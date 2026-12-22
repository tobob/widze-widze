# PIPELINE: Widzę, widzę z Edytą (widze-widze)

**Etap teraz:** 7 Wydanie (iOS i Android w review)  |  **Wersja:** 1.0.0  |  **Ostatnia zmiana:** 2026-12-21
**Metro:** port 8082 (`studio dev widze-widze`)  |  **Urządzenia testowe:** iPhone Boba, Galaxy Tab S6 Lite

## Bramki
| Etap | Status | Data | Dowód (plik/commit) |
|---|---|---|---|
| 0 Pomysł + formularz | ok | 2026-12 | docs/DESIGN.md, docs/SCENARIOS.md |
| 1 UI-PLAN | ok (przed pipeline, bez docs/UI-PLAN.md) | 2026-12 | docs/DESIGN.md, docs/SCENES-PLAN.md |
| 2 Vertical slice | ok | 2026-12 | 5 trybów gry działa na urządzeniach |
| 3 Treść i głębia | ok | 2026-12 | 36 scen, 325 przedmiotów, głosy pl+en, 17 języków |
| 4 Wow pass | nie zrobiony | | brak docs/POLISH.md (audyt rubryką w 1.0.1) |
| 5 Bramki jakości | częściowo | 2026-12-21 | `npm run check` 199 testów; brak docs/QA-1.0.0.md, brak critique/guardian |
| 6 Zestaw sklepowy | ok | 2026-12 | docs/STORE.md, store/play/*, strony na pastelki.club |
| 7 Wydanie | w toku | 2026-12-21 | iOS: Waiting for Review (po odpowiedzi Kids 1.3, zgłoszenie e53f7405); Android: alpha versionCode 4, Changes in review |
| 8 Launch | - | | |
| 9 Po starcie | - | | |

## Otwarte decyzje Boba
- [ ] Czy robić iOS 1.0.1 od razu z poprawkami (dymek na małych telefonach, tryby poza karuzelą, reakcje Edyty)?

## Stan 2026-12-22
- Wydane 1.0.3 (Android alpha; iOS build 4 czeka na Deliver): tryb lite, głos do 15 zadań W pokoju, usta w rytm głosu, pierścienie, rozgrzanie shaderów.
- iPhone (Release): strażnik klatek wywracał aplikację po ok. 6 s (brak 'worklet'), naprawione; po poprawce start, W pokoju, Spacer działają. QA niedokończone.
- Review: Apple 1.0.0 (build 1) Waiting for Review; Google alpha 1.0.3. Testy na Galaxy Tab wstrzymane do zielonego światła od Boba.

- Po 1.0.3: poprawka trybu lite na Tab S6 Lite (3c9ca69, 12 -> 60 fps) w master, niewydana; raport docs/QA-1.0.3.md.

## Następny krok
Po decyzji Boba: 1.0.1 z `app-polish` (docs/POLISH.md), `device-qa` (lock iPhone'a, QA-1.0.1.md), podbicie `ios.buildNumber`.
Gdy Google zatwierdzi alpha: link „Join on the web” dla Bobowego Community Testing.

## Blokery / pułapki
- Wersja w review nie zawiera poprawek z commitów 11314ca, 801ff93, 7009e0d (nie sprawdzone wizualnie na urządzeniu).
- Agent od Kolorowanek bierze sceny tej aplikacji na nową kategorię i może blokować iPhone'a: używać `studio device lock`.
- Uwagi z review do 1.0.1: pusty ekran dla deep linku do zablokowanej sceny, plakietka licznika na iPadzie, małe ikony trybów na iPadzie, bramka rodzica, tło podwodne, 5 klipów głosowych do poprawy, pozostałe 18 lokalizacji sklepu.
