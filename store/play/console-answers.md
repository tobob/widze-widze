# Widzę, widzę z Edytą: odpowiedzi do Google Play Console (krok po kroku)

Pakiet: `com.tobob.widzewidze` · wersja w app.json: 1.0.0 · zabawa w „widzę, widzę” dla dzieci 2-5 lat z rodzicem · wzór: `apps/pasujki/store/play/console-answers.md`.
Kolejność jak w Konsoli. Nazwy pól bywają sformułowane inaczej: odpowiadaj według sensu. `<...>` wpisujesz sam (żaden e-mail nie jest zapisany w repo).

## 0. Utwórz aplikację

| Pole | Odpowiedź |
|---|---|
| Nazwa aplikacji | `Widzę, widzę z Edytą – 2-5 lat` (= `listing/pl-PL.json` → title, 30/30 znaków) |
| Domyślny język | **polski, pl-PL** (tłumaczenia: en-US, en-GB) |
| Aplikacja czy gra | **Gra** (jak Pasujki; kategoria edukacyjna) |
| Bezpłatna czy płatna | **Bezpłatna** |
| Deklaracje | zasady programu i przepisy eksportowe USA: zaznacz |

## 1. Dostęp do aplikacji (App access)

**„Wszystkie funkcje są dostępne bez specjalnego dostępu”** (brak logowania i kont). Dla recenzenta, w notatkach (po angielsku):

```
No login or account exists. All features are available right away (scenes open one after another; in the
grown-ups' area the switch "Open all scenes" opens every scene at once).
The only restricted area is the grown-ups' area behind a parental gate: tap the people icon in the top corner of the
home screen, press and HOLD the button for 3 seconds, then answer a multiplication written in words
(e.g. "What is seven times four?") by tapping one of 4 numbers. A wrong answer quietly returns to the home screen;
the question is new each time. The gate follows the device language.
```

## 2. Reklamy

**Nie, aplikacja nie zawiera reklam** (brak SDK reklamowych i linków „inne aplikacje”).

## 3. Ocena treści (IARC)

E-mail do certyfikatu: `<twój e-mail kontaktowy>`. Kategoria: **Gra** (typ: edukacyjna/zabawa).

| Pytanie | Odpowiedź |
|---|---|
| Przemoc (także kreskówkowa/fantasy) | **Nie** |
| Krew, okaleczenia | **Nie** |
| Strach, horror, treści niepokojące | **Nie** |
| Seksualność, nagość | **Nie** |
| Wulgaryzmy, grubiański humor | **Nie** |
| Substancje (alkohol, tytoń, narkotyki, także odniesienia) | **Nie** |
| Hazard, loot boxy | **Nie** |
| Komunikacja / wymiana treści między użytkownikami | **Nie** |
| Udostępnianie lokalizacji lub danych osobowych | **Nie** |
| Zakupy cyfrowe | **Nie** |
| Nieograniczony dostęp do internetu / przeglądarka | **Nie** (linki tylko w strefie rodzica, po bramce, otwierają zewnętrzną przeglądarkę; brak WebView) |
| Treści generowane przez użytkowników | **Nie** |

Spodziewany wynik: PEGI 3, ESRB Everyone, USK 0, IARC 3+ (przyznaje IARC).

## 4. Grupa docelowa i treść

| Krok | Odpowiedź |
|---|---|
| Grupy wiekowe | **TYLKO „5 lat i mniej”** (opis w sklepach: „od 2 do 5 lat”) |
| Czy aplikacja przyciąga dzieci | **Tak** |
| Reklamy | brak, pytanie o certyfikowane SDK Families nie dotyczy |
| Polityka Families | zaakceptuj; zgodność wg 4a |

### 4a. Zgodność z Families
- Brak reklam, SDK reklamowych, analitycznych i crash. Brak konta, lokalizacji, AD_ID.
- `android.blockedPermissions`: RECORD_AUDIO, CAMERA, ACCESS_FINE/COARSE_LOCATION, READ/WRITE_EXTERNAL_STORAGE, SYSTEM_ALERT_WINDOW, FOREGROUND_SERVICE*, AD_ID; w `permissions` tylko MODIFY_AUDIO_SETTINGS.
- Linki wychodzące (pomoc, polityka, warunki, formularz opinii, strona Pastelek) są wyłącznie w strefie rodzica za bramką; przed otwarciem pokazuje się komunikat „otwiera się w przeglądarce”.
- Polityka prywatności w Konsoli i w aplikacji (strefa rodzica).
- Brak zakupów, funkcji społecznościowych i kamery/mikrofonu.

## 5. Bezpieczeństwo danych (Data safety)

| Pytanie | Odpowiedź |
|---|---|
| Czy aplikacja zbiera lub udostępnia wymagane typy danych użytkownika? | **Nie** |
| Szyfrowanie w tranzycie | nie dotyczy (aplikacja sama nie wysyła nic do sieci, działa offline) |
| Usuwanie danych / URL usuwania konta | nie dotyczy (brak kont; postępy i album tylko na urządzeniu; „Wyczyść album” w strefie rodzica) |
| Zobowiązanie do polityki Play Families | zaznacz, jeśli Konsola oferuje |
| URL polityki prywatności | `https://pastelki.club/en/apps/widze-widze/privacy` |

Wynik w sklepie: „Brak zbieranych danych”, „Brak udostępnianych danych”. Głos Edyty jest nagrany w aplikacji (pl i en), bez mikrofonu.

## 6. Identyfikator reklamy (Advertising ID)

**Nie.** `com.google.android.gms.permission.AD_ID` jest w `blockedPermissions`. Po pierwszym buildzie sprawdź w Konsoli (App bundle explorer → Manifest) lub `aapt dump permissions`, że AD_ID nie ma w scalonym manifeście.

## 7. Pozostałe deklaracje

| Deklaracja | Odpowiedź |
|---|---|
| Aplikacje rządowe | **Nie** |
| Funkcje finansowe | **Brak** |
| Aplikacje zdrowotne | **Brak** |
| Aplikacje informacyjne | **Nie** |
| COVID-19 | **Nie** |
| Foreground service | **brak** |
| Zdjęcia i filmy | nie dotyczy |
| Polityka prywatności | `https://pastelki.club/en/apps/widze-widze/privacy` |
| DSA (handlarz UE) | jak w koncie i w Apple |

## 8. Kategoria i dane kontaktowe

| Pole | Odpowiedź |
|---|---|
| Aplikacja/gra | Gra |
| Kategoria | **Gry → Edukacyjne** (zgodnie z Pasujkami; alternatywa: aplikacja → Edukacja, jak w Apple) |
| Tagi | z listy Konsoli (max 5): dla dzieci/maluchów, edukacja przedszkolna, zagadki/rodzinne, offline |
| E-mail kontaktowy | `<publiczny e-mail kontaktowy>` (wymagany, widoczny publicznie; nie zapisywać w repo) |
| Strona / pomoc | `https://pastelki.club/en/apps/widze-widze/support` |
| Telefon | pomiń |

## 9. Główna wersja sklepowa

Teksty: `listing/pl-PL.json` (domyślny), potem „Dodaj tłumaczenie”: `en-US.json`, `en-GB.json` (title ≤30, short ≤80, full ≤4000, `release_notes` ≤500 do wersji testu).
Grafika:
- ikona 512: `graphics/icon-512.png`
- grafika funkcyjna 1024×500: `graphics/feature-graphic-<język>.png` (`feature-graphic.png` = pl-PL), zawiera tytuł i hasło
- zrzuty telefonu 1080×1920: `screenshots/<język>/phone/` (6)
- tablet 7": `screenshots/<język>/tablet7/` (1200×1920, 6)
- tablet 10": `screenshots/<język>/tablet10/` (1600×2560, 6)
en-GB używa tych samych obrazków co en-US (osobny folder, identyczna treść).

## 10. Test zamknięty (alpha)

Testerzy: Grupa Google `testers-community@googlegroups.com`. „Feedback URL or email address”: adres Boba wpisany w Konsoli (Chrome), nigdy w repo. Kraje: wszystkie (178). Szczegóły: `studio/docs/GOOGLE_PLAY_TESTERS.md`.
