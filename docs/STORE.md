# I Spy with Edyta / Widzę, widzę: ściąga do App Store Connect (v1.0.0)

Przygotowane 2026-12-20. Źródło tekstów: `store.config.json` (21 lokalizacji sklepu = 17 języków), generowany przez
`python3 tools/store/listings.py` z `tools/store/source.py` (pl/en pisane ręcznie), `tools/store/translations.json`
(15 języków z Jacka, do przeglądu) i `tools/store/review_notes.txt`. Limity sprawdza skrypt (nazwa/podtytuł ≤ 30,
słowa kluczowe ≤ 100 bajtów, promo ≤ 170, opis ≤ 4000, review notes ≤ 4000). Teksty do ASC wysyła `studio metadata widze-widze`
po przetworzeniu pierwszego buildu (nie zakłada nowych języków w ASC: lokalizacje dodaj ręcznie albo ograniczone do pl + en-US + reszta po kolei).
Niczego jeszcze nie wysłano do ASC ani EAS.

Stan tłumaczeń: pl i en (US/GB) napisane ręcznie. de, fr, it, es, pt, pt-PT, nl, sv, tr, ja, zh, uk, cs, sk, ro przetłumaczone na Jacku
(gemma4:12b) i poprawione przeze mnie tylko w oczywistych miejscach (`tools/store/fixes.py`: literalne `{{x}}`, słowa kluczowe, kilka błędów
gramatycznych cs/sk/ro); **wszystkie wymagają przeglądu native speakera lub drugiego przeglądu**, zwłaszcza ro, cs, sk, tr, uk, ja, zh. Węgierski (hu)
napisałem sam (`tools/store/hu_manual.py`), bo Jacek pięć razy przekroczył limity. fr-CA, es-MX = teksty fr / es; pt-PT osobno. Nazwy trybów w tekstach
są jak w aplikacji (np. „Ukryte”, nie „Chowany”). Uwaga: w `tools/i18n/data/ro.json` są błędy w samej aplikacji („Încăapat”, „O plimbă”).

## 1. Dane aplikacji

| Pole | Wartość |
|---|---|
| Nazwa (pl, język główny) | Widzę, widzę z Edytą |
| Nazwa (en-US / en-GB) | I Spy with Edyta |
| Podtytuł pl / en | Spokojne zagadki dla maluchów / Calm riddles for ages 2-5 |
| Bundle ID | `com.tobob.widzewidze` |
| SKU | `widze-widze` |
| Język główny | Polski (pl) |
| Wersja | 1.0.0 (pierwsza wersja: bez „What's New”) |
| Ceny | Darmowa (Free), bez zakupów w aplikacji |
| Dostępność | wszystkie kraje i regiony (jak pozostałe aplikacje Pastelek) |
| Copyright | `2026 tobob` |
| Urządzenia | iPhone + iPad (`supportsTablet: true`) |
| Release | Automatycznie po akceptacji („Automatically release this version”) |
| Kategoria główna | Education |
| Kategoria dodatkowa | Games, podkategoria Family |
| Kategoria dzieci (Made for Kids) | Kids: 5 and under |
| Support URL | `https://pastelki.club/{pl|en}/apps/widze-widze/support` (pl dla pl, en dla en; w pozostałych językach `/{lang}/…`, strona przekierowuje na en) |
| Privacy Policy URL | `https://pastelki.club/{lang}/apps/widze-widze/privacy` |
| Marketing URL | `https://pastelki.club/{lang}/apps/widze-widze?utm_source=widze-widze&utm_medium=appstore` (strona marketingowa jeszcze nie istnieje, patrz lista niżej; pole opcjonalne) |
| Terms | `https://pastelki.club/{lang}/apps/widze-widze/terms` (link w aplikacji za bramką) |

## 2. App Store Connect: odpowiedzi do wpisania

### Age Rating (kwestionariusz)
Wszystkie odpowiedzi „None” / „No”; wynik 4+, a Kids band „5 and under”. W pliku: `apple.advisory`.
- Cartoon or Fantasy Violence, Realistic Violence, Prolonged Graphic or Sadistic Violence: None
- Sexual Content or Nudity, Graphic Sexual Content: None; Mature/Suggestive Themes: None
- Profanity or Crude Humor: None; Horror/Fear Themes: None; Alcohol, Tobacco or Drug Use or References: None
- Medical or Treatment Information: None; Health or Wellness Topics: No
- Simulated Gambling: None; Contests: None; Gambling: No; Loot Boxes: No
- Nowe pytania (od 2025/2026, dla nowej aplikacji wymagane): Unrestricted Web Access: No; User-Generated Content: No;
  Messaging and Chat: No; Advertising: No; Parental Controls: No; Age Assurance: No;
  Shared Location: No; Dating and Relationships: None; Social Media Under 13 (jeśli pojawi się pole „socialMedia”, którego EAS Metadata nie zna): No
- Age Rating Override: None; Korea override: None; developer age rating URL: puste.
- Linki wychodzące istnieją tylko w obszarze rodzica za bramką (nie liczą się jako „Unrestricted Web Access”: brak WebView ani przeglądarki w aplikacji).

### App Privacy
**Data Not Collected** (nic nie zbieramy, brak analityki, reklam, SDK firm trzecich, kont, IDFA). Zgodne z `ios.privacyManifests`
w `app.json` (`NSPrivacyTracking: false`, brak zbieranych typów danych). Tracking: No.

### Pozostałe deklaracje
- **DSA (UE):** App Information → App Store Regulations & Permits → Digital Services Act → **non-trader** (konto już ma „not a trader” z 2026-11-16; sprawdź też per aplikacja, inaczej „Cannot Sell” w UE).
- **Content Rights:** „Does your app contain, show, or access third-party content?” → **No** (obrazki z własnych Pastelek na licencji MIT, głos Edyty i dźwięki własne).
- **Export compliance:** `ITSAppUsesNonExemptEncryption: false` jest w `app.json` (pytanie w ASC znika); jeśli zapyta: nie używa szyfrowania poza standardowym systemowym.
- **Reklamy / IDFA:** Advertising Identifier: No.
- **Made for Kids:** zaznacz, Kids 5 and under; zgoda na to, że aplikacja nie ma zewnętrznych linków ani zakupów w obszarze dziecka (są tylko za bramką).
- **App Review Information:** Sign-in required: **No**. Kontakt (imię, e-mail, telefon) wpisuje Bob wyłącznie w ASC (nie w repo).
- **Attachment:** nagranie ekranu z fizycznego iPhone'a (patrz lista niżej), mp4 ≤ 10 MB przy wgrywaniu przez Chrome.

### Review Notes (kopia z `store.config.json` → `apple.review.notes`)
```
I Spy with Edyta (Polish name "Widzę, widzę") is a calm, fully offline "I spy" game for children aged 2-5 and a grown-up (Made for Kids, 5 and under). No ads, no accounts, no purchases, no network requests, no data collection, no permission prompts.

NO LOGIN NEEDED
Launch the app. On first launch a short interactive guide with Edyta the sheep runs (3 steps; "Skip" is always available). Afterwards the home screen has a large play button (starts the next scene), cards for the scenes, and cards for "In your room", "A walk" and "My album".

HOW TO PLAY
- A scene is a picture full of friendly objects. Edyta's speech bubble asks a riddle ("I spy with my little eye something red"). The child taps the right object and it makes its own small, funny move. A wrong tap is not a failure: the tapped object makes its reaction and Edyta says what it is. After 3 misses the right object glows softly. No timers, scores, stars or streaks.
- A round is 5 riddles; then the scene calmly falls asleep with two buttons (play again / back to scenes). Nothing starts by itself.
- 5 modes in every scene (mode buttons on the scene screen): I spy, Where is...?, Counting, Hide and seek, Edyta guesses. Plus "No riddles" (free tapping) in the grown-ups' area.
- Outside the scenes: "In your room" (Edyta asks to find something of a colour in your real room; the parent taps "We found it!"; no camera), "A walk" (a list of things to spot outside) and "My album" (a quiet book of found objects).
- 36 scenes. Scenes open one after another after each round. TIP: in the grown-ups' area the switch "Open all scenes" opens every scene at once.

PARENTAL GATE / GROWN-UPS' AREA
- On the home screen tap the people icon in the top corner.
- Press and hold the button for 3 seconds, then answer a multiplication written in words (e.g. "What is seven times four?") by tapping one of 4 numbers. The question is random each time. A wrong answer quietly returns to the home screen.
- UI follows the device language (17 languages, else English), including the gate's question.
- Inside: Edyta reads aloud (on/off), No riddles mode, Music, Open all scenes, Clear the album, Show the guide again, Language, About, Privacy and safety text, version, and a Pastelki website section with links to Support, Privacy policy, Terms, Feedback form and the Pastelki site.

VOICE AND AUDIO
Edyta's voice is recorded inside the app (Polish and English only; offline). In the other 15 languages there is only the speech bubble. Sound follows the silent switch and stops in the background. No microphone, no background audio. On simulators the app is silent by design.

LINKS (grown-ups' area only, behind the gate)
The only links are in the grown-ups' area: our support, privacy policy and terms pages and a feedback web form, all on pastelki.club, and the Pastelki site. Each link first shows a notice that it opens in the browser (Cancel / Open) and then opens Safari. No in-app web views. The child area has no links, prompts, purchases or social features.

OFFLINE / PRIVACY
The app works in airplane mode and makes no network requests itself. Settings, the album and progress stay on the device (local key-value storage). App Privacy: Data Not Collected.

KIDS CATEGORY (GUIDELINE 1.3)
- Third-party analytics: none (no analytics of any kind).
- Third-party advertising: none.
- Data shared with third parties: none; the app itself sends nothing (links open Safari only after the parental gate).
- Other user/device data: none. Progress and settings stay on the device; no accounts, IDs or IDFA.
```

## 3. Zrzuty ekranu (do zrobienia: osobna ścieżka)

Rozmiary: **iPhone 6.9"** (1320×2868, `APP_IPHONE_67`) i **iPad 13"** (2064×2752, `APP_IPAD_PRO_3GEN_129`); 6 sztuk na rozmiar,
po jednym zestawie na język (pl, en, a reszta wg możliwości). W `store.config.json` nie ma jeszcze wpisów `screenshots`
(plików nie ma; dodaj ścieżki `store/screenshots/<loc>/iphone69_*.png` i `ipad13_*.png` po wygenerowaniu, jak w Pasujkach).
Proponowana kolejność (marka Pastelek, `pastelki/docs/BRAND.md`, Nunito, pastelowe tło):
1. Scena „Podwórko” z dymkiem Edyty „Widzę, widzę coś czerwonego” (tryb Widzę, widzę)
2. Scena „Kuchnia” w trybie Liczymy
3. Scena „Staw” w trybie Gdzie jest…?
4. Scena „Plaża” w trybie Ukryte (odkrywanie)
5. Edyta zgaduje (zabawa dla rodzica i dziecka razem)
6. Ekran startowy z kartami scen oraz „W pokoju / Spacer / Album”
Podpisy na zrzutach bez długiego myślnika, ton spokojny; bez gwiazdek i nagród na obrazkach (aplikacja ich nie ma).

## 4. Lista przed „Add for Review” (`docs/RELEASE_CHECKLIST.md` + `STORE_REVIEW_LESSONS.md`)

Legenda: [x] zrobione, [ ] czeka (kto).

Konfiguracja
- [x] `name`, `slug`, `scheme`, `owner: tobobu`; EAS projectId w `app.json`
- [x] `ios.bundleIdentifier` / `android.package` = `com.tobob.widzewidze`
- [x] `ITSAppUsesNonExemptEncryption: false`; brak uprawnień i opisów uprawnień (aplikacja nie prosi o żadne)
- [x] Privacy manifest bez zbieranych danych, `NSPrivacyTracking: false`
- [x] Ikona 1024 (Edyta z lupą) i własny splash; [ ] Bob ocenia ikonę (docelowo obrazek z Pastelek, `docs/ART-TODO.md`)
- [ ] `version`: 1.0.0 w `app.json`; `studio build` podbije wersję przy buildzie produkcyjnym, więc przy pierwszym uploadzie zdecyduj (Bob), czy ma wyjść 1.0.0 czy 1.0.1 (patrz uwaga niżej)

Jakość
- [x] Testy integracyjne (195, `node:test`) i `npm run check`
- [ ] `studio check widze-widze` zielone tuż przed buildem (w repo są niezacommitowane zmiany tłumaczeń od innej ścieżki)
- [ ] Test na fizycznym iPhonie i iPadzie, w tym świeża instalacja i brak sieci (Bob / osobna ścieżka)
- [ ] Nagrania Edyty pl/en: są w `assets/voice` (pl 119, en 118 klipów); przesłuchać przed review

Sklep
- [ ] **Strony na pastelki.club** `/{lang}/apps/widze-widze/support|privacy|terms`: kod jest, ale na produkcji dziś **404** (deploy zablokowany, szkic czeka na zatwierdzenie Boba). Privacy URL jest wymagany przez ASC: to blokuje „Add for Review” (osobna ścieżka)
- [ ] Strona marketingowa `/{lang}/apps/widze-widze` (Marketing URL; opcjonalne, po wydaniu)
- [x] Teksty sklepowe w 21 lokalizacjach (`store.config.json`), limity sprawdzone skryptem; [ ] 15 języków z Jacka wymaga przeglądu
- [ ] Zrzuty iPhone 6.9" i iPad 13" (osobna ścieżka)
- [x] App Privacy = Data Not Collected (odpowiedź wyżej); [ ] kliknąć w ASC (Bob)
- [x] Review Notes z sekcją „KIDS CATEGORY (GUIDELINE 1.3)” od pierwszego zgłoszenia
- [ ] Nagranie ekranu z fizycznego iPhone'a (uruchomienie, przewodnik Edyty, scena, bramka rodzica, obszar rodzica) jako Attachment (Bob)
- [x] Odpowiedzi na nowe pytania age rating przygotowane (wyżej); [ ] wpisać w ASC (nowa aplikacja musi je wypełnić)

Wydanie
- [x] `CHANGELOG.md` ma pusty `Unreleased`; `store/whats-new.json`: `unreleased` = tekst domyślny „Small improvements and fixes.” we wszystkich 21 językach (pod 1.0.1); pierwsza wersja nie ma What's New
- [ ] Build produkcyjny iOS: EAS cloud zablokowany limitem kredytów, więc **build lokalny** (`npx eas-cli build --local --profile production -p ios`, interaktywne logowanie Apple) i wysyłka Transporterem (Bob; nie kupujemy planu EAS)
- [ ] Po przetworzeniu buildu: `studio metadata widze-widze` (teksty do ASC), potem w ASC zaznaczyć build, „Add for Review”
- [x] Wydanie automatyczne po akceptacji: `apple.release.automaticRelease: true`
- [ ] DSA non-trader ustawione dla tej aplikacji w ASC (Bob)
- [ ] `apps.json` i `STUDIO.md` zaktualizowane po wysłaniu (wersja, build, stan review)

Uwaga o wersji: `studio build` w trybie produkcyjnym podbija wersję x.y.z+1 i przenosi `whats-new.unreleased` do `versions`. Przy
pierwszym buildzie lokalnym omiń to (build ręczny z `version` 1.0.0), a `unreleased` zostaje na 1.0.1.
