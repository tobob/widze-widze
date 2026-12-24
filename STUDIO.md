# Widzę, widzę — karta aplikacji

Plik studia: czytaj go zanim zaczniesz pracę nad aplikacją, a po każdej istotnej zmianie dopisz linijkę do **Historii**.

| | |
|---|---|
| Slug / folder | `widze-widze` · `studio/apps/widze-widze` |
| iOS bundle ID | `com.tobob.widzewidze` |
| Android package | `com.tobob.widzewidze` |
| EAS | konto `tobobu`, projectId w `app.json` → `extra.eas.projectId` (`studio link widze-widze`) |
| Repo | `github.com/tobob/widze-widze` (publiczne, MIT) |
| Utworzona | 2026-12-20 |

## Co robi

Spokojna zabawa „Widzę, widzę coś…” dla maluchów (2–5) i rodzica: scena z obrazków Pastelek, owieczka Edyta zadaje zagadkę
w dymku (kolor, odgłos, kształt, rozmiar), dziecko pokazuje palcem. Bez punktów, liczników i nagród; runda = 5 zagadek,
potem koniec. W pełni darmowa, offline, zero danych. **Plan całej aplikacji i etapy: `docs/DESIGN.md` (źródło prawdy,
zmiany zakresu ustala Bob).** Ten stan = etap 1 z 5 (scaffold); kolejne etapy robi osobna grupa agentów.

## Architektura i pułapki

Brak uprawnień. Natywne moduły: Skia, Reanimated, Gesture Handler (v3: `useTapGesture`), expo-audio, expo-sqlite (kv), expo-device.

- `src/game/items.ts` (obrazki Pastelek + tagi: kolor, kształt, odgłos, reakcja), `scenes.ts` (dane scen: paleta tła, rzeczy,
  pozycje jako ułamki planszy, `tag: big|small`, `ready`), `prompts.ts` (generator zagadek z tagów, runda = 5). Nowa scena
  = dopisać dane, `npm run sync-art`, `npm run check-game`, `ready: true`.
- `src/app`: `index` (Start), `scene/[id]` (zabawa, koniec rundy bez autoplay, tryb „bez zagadek” = oko w rogu),
  `tutorial` (przewodnik Edyty, 3 kroki, `tutorialSeen`), `parents` (bramka + ustawienia + linki). Linki wychodzące
  tylko za bramką i z komunikatem „otwiera się w przeglądarce”.
- Skia tylko: tło sceny (`backdrop.tsx`), iskierki (`sparkle.tsx`), poświata podpowiedzi (`glow.tsx`). Reakcje rzeczy:
  Reanimated (`item-view.tsx`), ≤ 2 Hz.
- Głos: `src/voice` (tylko pl/en, ciche, dopóki `VOICE_FILES` puste); lista klipów: `docs/VOICE-LINES.md`. Dla zagadek
  odgłosu klip cechy musi zawierać „co mówi …” (dziś tylko sam odgłos): ustalić przy nagraniach.
- i18n: `tools/i18n` (źródło pl/en ręcznie, 15 języków przez Jacka `translate.py`, wspólne teksty bramki i linków z
  Pasujek `shared.json`), `npm run build-i18n` buduje `src/i18n/strings.json`. Tłumaczenia z Jacka do przeglądu.
- Dźwięki to zestaw z Pasujek (zsyntezowany w studiu); własne reakcje rzeczy (odgłosy zwierząt) do zrobienia.
- Ikona/splash: `tools/art/icons.mjs` (Edyta z lupą, kompozycja; docelowo obrazek z Pastelek, `docs/ART-TODO.md`).

## Sklepy

- **iOS:** 1.0.0 w App Store od 2026-12-24 (https://apps.apple.com/app/id6850113472, ASC app id 6850113472); 1.0.6 (7) wysłana do review 2026-12-24 (21 lokalizacji, auto-wydanie po akceptacji). Strona: https://pastelki.club/pl/apps/widze-widze.
- **Android:** test zamknięty alpha, 1.0.6 (versionCode 10) completed od 2026-12-24; tester link https://play.google.com/apps/testing/com.tobob.widzewidze

## Historia
- 2026-12-20: scaffold (etap 1 z `docs/DESIGN.md`): Start, przewodnik Edyty, panel rodzica z bramką, scena „Podwórko” grywalna (5 zagadek, swobodne dotykanie, podpowiedź po 3 pudłach, spokojny koniec), sceny „Pokój zabaw” i „Ogród” jako szkielety danych (`ready: false`), 17 języków dymków, warstwa głosu pl/en bez nagrań. **Dalej (etapy 2-5 w `docs/DESIGN.md`):** tryby, 24 sceny, nagrania, zabawy poza scenami, e2e Argent, wydanie. Nic nie wydane, `studio link` nie wykonane.
- 2026-12-20: strony aplikacji na pastelki.club (kod w `pastelki`, commit cf2a354): `/{pl,en}/apps/widze-widze/{support,privacy,terms}`, szkic dla admina do zatwierdzenia w „Do sprawdzenia” (`feature:widze-widze-legal-pages`), inne języki → 301 na en; opinie: `/feedback?app=widze-widze` przyjmowane. Jeszcze nie na prodzie (deploy zablokowany brudnym drzewem Pastelek) i brak strony marketingowej `/apps/widze-widze` (po wydaniu, wzór `BajkiApp.tsx`). Plan 24 scen: `docs/SCENES-PLAN.md`; stan obrazków i gotowe zamówienie 23 brakujących (nie wysłane): `docs/ART-TODO.md`, `docs/art-order.json`.
- 2026-12-20 18:10 — Etap 2: tryby Gdzie jest / Liczymy / Ukryte / Zgaduje Edyta (pasek trybów na scenie), 17 języków, blokada podwójnego dotyku. Głos: pipeline gotowy (tools/voice), nagrań brak: GPU Jacka zajęte przez cudzy model Ollama (gemma4:12b-64k). Strony prawne pl/en na pastelki.club czekają na zatwierdzenie Boba; 23 obrazki do zamówienia w docs/art-order.json. Pułapka: build bez expo-dev-client bierze Metro z portu 8081 (kolizja z inną aplikacją), obejście: xcrun simctl spawn <udid> defaults write <bundle> RCT_jsLocation localhost:<port>
- 2026-12-20 22:43 — 2026-12-20 noc: projekt EAS zlinkowany (tobobu/widze-widze, projectId w app.json). Build chmurowy zablokowany (limit kredytów EAS), lokalny non-interactive wymaga logowania Apple (klucz ASC w ~/.secrets to tylko Sales and Reports). Do TestFlight: Bob uruchamia interaktywnie eas build --local + eas submit (patrz raport).
- 2026-12-21: Edyta voice only pl/en (no English fallback); tested in tests/game-flow.test.ts; other-language store texts must not promise voice.
- Plan 1.0.1: jakość nagrań Edyty (5 klipów z flagą extra words), reszta języków w listingu, uwagi z przeglądu (docs/DESIGN.md "Plan 1.0.1").
- 2026-12-21: ASC record created (ascAppId 6850113472, SKU widze-widze, version 1.0). Archive 1.0.0 build 4 exported to .ipa (Transporter upload by Bob).
- 2026-12-21: iOS 1.0.0 submitted to App Review (ascAppId 6850113472), build 1 (CFBundleVersion comes from app.json ios.buildNumber, not from xcodebuild CURRENT_PROJECT_VERSION): bump ios.buildNumber before the next upload (1 = in review). China mainland removed from availability (no Security Assessment/AIGC).
- 2026-12-21: iOS 1.0.0 i Android alpha (versionCode 4) wysłane do review; Apple zapytało o Kids 1.3, odpowiedź wysłana i ponowne zgłoszenie; docs/PIPELINE.md założony. Następnie 1.0.1: ios.buildNumber 2, android.versionCode 5 ustawione jawnie w app.json.
- 2026-12-21 18:21 — 2026-12-21: 1.0.1 zbudowane lokalnie. Android AAB (versionCode 5) wgrany przez bin/play do alpha i wysłany do review (Changes in review). iOS 1.0.1 build 2 (.ipa na Pulpicie, Widzewidze-1.0.1-b2.ipa) otwarty w Transporterze, Deliver klika Bob; w ASC nie ma jeszcze rekordu wersji 1.0.1 (wystarczy do TestFlight). Pułapki: prebuild ios nie widzi pod (alias), trzeba /opt/homebrew/bin/pod install; xcodebuild czasem kończy błędem skanowania modułów Expo, ponowić archiwum; bin/play upload wymaga socket timeout 1200.
- 2026-12-21 21:04 — 2026-12-21: 1.0.2 (iOS build 3, Android code 6): badge lupa/tik, nazwa dotknietej rzeczy, 15 nowych zadan W pokoju, Spacer: losowanie + lista zapisana na urzadzeniu, poprawka podlogi, wegierski. Android: alpha, Changes in review. iOS: .ipa w Transporterze (Deliver = Bob). 1.0.1 na Play: dostepne dla testerow.

- 2026-12-22: tryb lite (Auto / Włączony, strażnik klatek < 40 fps, pamięć < 3,4 GB, Android < 9), głos do 15 zadań W pokoju (pl, en), usta w rytm głosu, pierścienie po znalezieniu, rozgrzanie shaderów. Wydane w 1.0.3.
- 2026-12-22 12:40 — 2026-12-22: 1.0.3 zbudowane lokalnie. Android (versionCode 7) na alpha (completed), dymny test release na emulatorze Pixel_9. iOS (build 4): ~/Desktop/Widzewidze-1.0.3-b4.ipa w Transporterze, Deliver klika Bob. Testy na Galaxy Tab wstrzymane do zielonego światła od Boba.
- 2026-12-22: 1.0.4: Android `alpha` (versionCode 8, completed), iOS build 5 otwarty w Transporterze. Poprawka trybu lite sprawdzona na iPhonie 17 Pro (tryb oszczędny się nie włącza).
- 2026-12-22 20:18 — wersja 1.0.4 → 1.0.5 (każdy upload do sklepu = nowa wersja): Edyta now strolls along her speech bubble. The game follows your phone's language, and screens stay tidy with large text.
- 2026-12-22: 1.0.5 (język za telefonem, duży tekst, Edyta na dymku). Android `alpha` versionCode 9 (completed), BEZ testu na urządzeniu z Androidem (tablet zajęty, emulator nie wstał). iOS build 6: ~/Desktop/Widzewidze-1.0.5-b6.ipa w Transporterze, Deliver klika Bob.
- 2026-12-22: Bob potwierdził wysłanie iOS 1.0.5 (6) przez Transporter; nic nie czeka na wysyłkę.
- 2026-12-24: 1.0.0 live w App Store. Launch: strona /apps/widze-widze na pastelki.club (17 języków), karta na głównej i /apps, menu, stopka, mapa, llms.txt, news, linki w README. Android nadal w teście zamkniętym (strona o nim nie mówi).
- 2026-12-24 (kontrola ASC): 1.0.6 (build 7, VALID) jest już **Waiting for Review**, wysłana 24.12 o 12:36 z konta użytkownika (nie przez tę sesję). Primary `pl`; zrzuty (6 iPhone + 6 iPad) tylko `pl`, `en-US`, `en-GB`; pozostałe 18 z 21 lokalizacji bez zrzutów (pokażą polskie). Nic w ASC nie zmieniono: zrzutów nie da się dodać bez wycofania z review (decyzja Boba). Do zrobienia: wycofać i wysłać ponownie z `store/marketing/en-US`, albo dodać w następnej wersji. Teksty sklepowe bez "Kurka"/"tippeci"; w repo `strings.json` ma już "Kurragömma" i "Edyta tippel" (commit b0beaf6, przed uploadem buildu 7).
- 2026-12-24 12:56 (decyzja Boba "wycofaj i popraw"): 1.0.6 (build 7) wycofana z review, wgrane zrzuty en-US (6 iPhone + 6 iPad) do 18 lokalizacji bez własnych (razem 21 lokalizacji, 252 zrzuty COMPLETE, kolejność i sumy zgodne), ta sama wersja i build wysłane ponownie: **Waiting for Review**. Nic więcej w ASC nie zmieniano. Sposób: iris w karcie ASC jak w skillu store-release; po zmianie primary/screenów wystarczy Add for Review > Submit.
- 2026-12-24: 1.0.6 (poprawione nazwy trybów sv/hu, listing w 21 lokalizacjach). iOS build 7: `xcodebuild archive` + `-exportArchive` (destination upload, konto w Xcode, bez Transportera), wersja i teksty przez iris API w Chrome, Waiting for Review. Android code 10: `eas build --local` (klucz EAS; goły `gradlew bundleRelease` podpisuje kluczem debug), `bin/play upload` z socket timeout 1200. Test na urządzeniu: tylko start i scena na iPhonie; Android bez testu. AlternativeTo zgłoszone.
- 2026-12-24: Apple odrzuciło 1.0.6 (4.1a, „Veo” w es-ES/es-MX). Tytuł es: „Busca y encuentra con Edyta”, „Veo” usunięte z opisu i promo (translations.json), odpowiedź w Messages, ten sam build 7 wysłany ponownie: **Waiting for Review**. W aplikacji (hiszpańskie teksty, tryb) „Veo, veo” zostaje; nazwa na ekranie urządzenia to „Widzę, widzę”.
