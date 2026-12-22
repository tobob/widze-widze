# POLISH widze-widze (cel 1.0.1)

## Runda 1 (2026-12-21): wstępny audyt z KODU, bez urządzenia
Oceny 0-3 są wstępne; pełny audyt na iPhonie i Tab S6 Lite (device-qa, zrzuty ogląda agent-pomocnik) po przejściu review.

| ID | K | Wstępnie | Uwagi |
|---|---|---|---|
| A1 | K | 2-3 | `LivePuppet` (rig pk-*): oddech, mruganie |
| A2 |   | 2 | `world-life.tsx`, `backdrop.tsx` (SkSL) |
| A4 |   | 2 | `use-tilt.tsx` |
| B1 | K | 2 | Stack fade 400 ms, `rainbow-sweep` |
| C1 | K | 1 -> 2 | **brak haptyki** (naprawione w tej rundzie: `src/audio/haptics.ts`) |
| C2 |   | 2 | `mode-button` sprężyna |
| C4 |   | ? | sprawdzić na urządzeniu: pudło / pusty dotyk |
| D1 | K | ? | hero effect na tryb: do ustalenia z urządzeniem (spy/where/count/hidden/swap + spacer/pokój/album) |
| E1 |   | 1 | muzyka to dwie pętle m4a (menu, play), nie generatywna |
| E3 | K | 3 | cisza na symulatorze (`SILENT`) |
| E5 |   | 3 | głos Edyty pl+en |
| F1 | K | 2-3 | samouczek Edyty (`tutorial.tsx`) |
| H1 | K | ? | pomiar 60 fps na Tab S6 Lite |
| H2 | K | ? | warm-up shaderów za splashem: brak w kodzie (do sprawdzenia) |
| H3 |   | 2 | `useReducedMotion` w 12 plikach |

## Top luki (kolejność wdrażania)
1. C1 haptyka przy dotyku: **zrobione** (lekka, tylko towarzyszy dźwiękom; wymaga nowego buildu natywnego, expo-haptics).
2. H2 warm-up shaderów + H1 pomiar fps na Tab S6 Lite (device-qa).
3. D1 jeden efekt hero na tryb (po audycie na urządzeniu).
4. E1 muzyka: dłuższe/generatywne pętle zamiast dwóch krótkich.
5. C4 łagodna odpowiedź na pudło/pusty dotyk.
6. Spójność trybów (ModeScreen zrobione dla spaceru, pokoju i albumu); sprawdzić scenę, tutorial, rodzica, koniec sceny.
7. Z review 1.0.0: pusty ekran dla deep linku do zablokowanej sceny, plakietka licznika na iPadzie, małe ikony trybów na iPadzie.

## Pomiar na Galaxy Tab S6 Lite (2026-12-21, build Release, `dumpsys gfxinfo`, mediana czasu klatki)
- Start (przed zmianami): ekran główny 73-81 ms (~13 fps), scena 69 ms. Dla porównania Pasujki 42 ms na tym samym tablecie.
- Bisekcja: bez tła Skia 42 ms; bez chmur 61 ms; bez ruchu Edyty bez zmiany. Winowajca: shader chmur (fbm x2 na piksel, co klatkę).
- Zmiana: chmury raz do tekstury w połowie rozdzielczości (`useTexture`), dryf = przesuwanie obrazu. Wynik: ekran główny ~57-61 ms, scena ~57 ms. `opaque` na Canvas bez efektu (wycofane).
- Nadal daleko od 60 fps (H1 = 0-1). Podłoga ~42 ms bez tła: reszta UI (RN/Reanimated/SVG) też ciężka na tym tablecie. Dalsze kroki: profil JS/UI wątku (Perfetto ze stosami), tilt/SunRays bez ciągłego przerysowania, mniej węzłów SVG, ewentualnie niższa rozdzielczość całego Canvas.

- Próba (wycofana): upieczenie wzgórz i łąki do jednej tekstury. Tekstura się nie wyrenderowała (zniknęły wzgórza), więc nie wchodzi. Do ponowienia z `drawAsImage` albo osobnym statycznym Canvasem, z kontrolą zrzutem.
- Tilt zapisuje wartość tylko przy realnej zmianie (>0.004), żeby nieruchomy tablet nie przerysowywał Canvasa 60 razy na sekundę. Efekt w granicach szumu (53-61 ms).
- Wniosek: największy zysk dały chmury; reszta wymaga profilu z stosami (Perfetto bez stosów nie wystarczył) albo zmniejszenia liczby warstw/overdrawu. Cel dla słabych urządzeń: <= 33 ms (30 fps) jako minimum, 16 ms docelowo.

## Runda 2
(po audycie na urządzeniu i wdrożeniu)

### Wdrożone 2026-12-22 (do sprawdzenia na urządzeniu)
- H2: `ShaderWarmup` rysuje oba shadery za splashem.
- D1: pierścienie wokół znalezionej rzeczy (`found-ring.tsx`), wspólne dla trybów; osobne efekty na tryb po audycie, jeśli nadal potrzebne.
- Usta Edyty idą za głośnością klipu (`assets/voice/envelopes.json`, `tools/voice/envelopes.py`).
- Tryb `lite` (`src/perf/`): bez promieni, chmur, wody, parallaxu, przelotów i oddychania obrazków; 3 iskierki, 1 pierścień.

## Uwagi Boba
