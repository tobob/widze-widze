# QA widze-widze 1.0.3 (2026-12-22)

Urządzenia: Galaxy Tab S6 Lite (Android 13, 4 GB), emulator Android z 2 GB RAM, iPhone 17 Pro, symulator iPada (prawdziwego iPada brak).
Build: Release. Na tablecie i emulatorze 3c9ca69 (1.0.3 + poprawka trybu oszczędnego, **jeszcze nie w sklepach**).

## Tryb oszczędny, Tab S6 Lite, scena "Podwórko" (`dumpsys gfxinfo`, 20 s)

| Stan | Klatki/s | Mediana czasu klatki |
|---|---|---|
| 1.0.3 ze sklepu, pełny wygląd (z przesyłaniem ekranu) | ok. 11 | 150 ms |
| 1.0.3 ze sklepu, tryb oszczędny (z przesyłaniem ekranu) | ok. 13 | 150 ms |
| 1.0.3 ze sklepu, tryb oszczędny (bez przesyłania) | ok. 22 | 97 ms |
| po poprawce, pełny wygląd (bez przesyłania) | ok. 12 | 150 ms |
| po poprawce, tryb oszczędny włączony przez strażnika | ok. 60 | 30 ms |

Błąd (P1, naprawiony w 3c9ca69): strażnik klatek mierzył tylko tuż po starcie, na lekkim ekranie, więc na tym tablecie
nie włączał trybu oszczędnego; w trybie oszczędnym działała też "żywa" postać zwierzaka (SVG przerysowywany co klatkę).
Wybór zostaje po restarcie.

## Pozostałe

| Obszar | Wynik | Gdzie |
|---|---|---|
| Trafienie: zielony tik i pochwała | OK | tablet |
| Spacer: zaznaczenie po restarcie | OK | tablet, iPhone |
| W pokoju: pytanie i przycisk | OK (dźwięk nieodsłuchany) | tablet, emulator |
| Niemiecki: start, scena, panel rodzica | OK, bez ucięć | tablet |
| Świeża instalacja, 2 GB, tryb samolotowy | OK, tryb oszczędny od pierwszego startu, bez crashy | emulator |
| iPad: start i scena | OK | symulator |
| Sieć w kodzie | tylko `Linking.openURL` w `src/feedback.ts` (za bramką) | kod |
| Start aplikacji (`am start -W`) | P2: 4,5-4,9 s, cel poniżej 2 s | tablet, emulator |
| Pamięć (PSS) | 555-730 MB na tablecie, ok. 310 MB na emulatorze | tablet, emulator |
| Poprawka 3c9ca69 na iPhonie | zbudowana i zainstalowana; **nie sprawdzone**, czy strażnik nie włącza tam trybu oszczędnego (telefon bez połączenia USB) | iPhone |

Uwagi P3: "W pokoju" na tablecie mówi "Odłóżcie telefon". Pełny wygląd na Tab S6 Lite nadal ma ok. 12 klatek/s
do czasu przełączenia przez strażnika (kilka sekund pierwszej sceny).

Nie sprawdzone: odsłuch głosu, duże czcionki systemowe, TalkBack/VoiceOver, pamięć po 10 min zabawy.

Gotowe do etapu 6: **po wydaniu poprawki** (3c9ca69), sprawdzeniu jej na iPhonie i odsłuchu głosu.
