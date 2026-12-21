# Widzę, widzę: koncepcja aplikacji

Wersja 1 (Bob + centrala, 2026-12-20). Źródło prawdy dla zakresu aplikacji; zmiany zakresu ustala Bob.

## W jednym zdaniu

Spokojna zabawa „Widzę, widzę coś…” dla dzieci 2–5 lat i ich rodzica: kolorowa scena z obrazków Pastelek, owieczka
Edyta zadaje zagadkę, dziecko pokazuje palcem, coś zabawnego się dzieje. Razem, krótko, bez uzależniania.

## Model: w pełni darmowa (Bob, 2026-12-20)

Jak wszystko w Pastelkach: aplikacja jest w całości darmowa. Bez zakupów w aplikacji, płatnych pakietów, subskrypcji,
reklam, „odblokuj więcej”. Wszystkie sceny i tryby dostępne od razu. Ewentualne wsparcie Pastelek tylko jako link
za bramką rodzica, tak jak w innych aplikacjach Pastelek, bez presji.

## Ile zabawy (cel Boba: minimum 8 godzin wspólnej zabawy)

Rodzic z dzieckiem siadają na 5–15 minut. Treści ma wystarczyć na co najmniej 8 godzin różnej, nie powtarzalnej
zabawy, czyli ok. 50–100 posiedzeń, zanim coś zacznie się nudzić. Rachunek dla wersji 1.0:
- 24 sceny × ok. 10 minut eksploracji i zagadek w kilku trybach = ok. 4 h;
- 6 trybów zabawy na każdej scenie (niżej), zagadki losowane z tagów, więc ta sama scena daje inne rundy = mnożnik;
- zabawy niezależne od scen (Moja scena, Szukanie w pokoju, Kolorowy spacer) = ok. 2 h;
- pory dnia i pory roku tej samej sceny (dzień / wieczór / zima) zmieniają co widać i o co pytamy.
Licznik nie istnieje w aplikacji: 8 h to cel projektowy treści, nie metryka zaangażowania.

## Zasady (czego pilnujemy)

- **Wspólna zabawa:** projektujemy dla dwojga przy jednym ekranie. Rodzic czyta, podpowiada, sam wymyśla zagadki.
  Dziecko pokazuje, rodzic się śmieje. Teksty i tempo tak, żeby rodzic miał miejsce na rozmowę.
- **Nie uzależnia:** bez punktów, gwiazdek, liczników, serii, odliczania, nagród za powrót, powiadomień, autoplay
  kolejnej sceny. Runda ma naturalny koniec. Nic nie zachęca do „jeszcze jednej”.
- **Spokojnie i zabawnie:** humor z ruchu i dźwięku (krowa kicha, kotek ziewa, piłka się turla), nic głośnego,
  strasznego ani migającego; ruch ≤ 2 Hz; muzyka cicha, opcjonalna. Zła odpowiedź nie jest błędem: dotknięta rzecz
  robi swoją małą reakcję i tyle.
- Reszta jak w `studio/docs/KIDS_APPS.md`: bramka rodzica, offline, zero danych, 17 języków, tylko obrazki Pastelek,
  cisza na symulatorze (`SILENT`).
- **Nagrody są spokojne (Bob, 2026-12-20).** Po trafieniu: jedna łagodna, zabawna reakcja samej rzeczy (jej własny ruch z `reaction`) i Edyty (podskok, słowo), krótkie iskierki. Bez losowych animacji, bez konfetti i spadających rzeczy, także na końcu rundy (spokojne zakończenie). Dziecko ma się cieszyć, nie dostawać palpitacji. Spokojnie żyje za to samo tło (chmury, rzadko spadająca gwiazda lub motyle, oddychanie rysunków).

## Ekrany

1. **Start (dla dziecka):** duże karty scen (obrazek sceny), bez tekstu do czytania. Mały przycisk „?” (przewodnik)
   i ikona rodzica (bramka) w rogu.
2. **Przewodnik z Edytą** (jak w Kolorowankach: `apps/kolorowanki/src/components/tutorial/`, `src/app/tutorial.tsx`):
   - przy pierwszym uruchomieniu, potem z „?” i z panelu rodzica; zawsze można pominąć;
   - interaktywny, 3 kroki na mini-scenie z 3 rzeczami:
     1. Edyta się wita: „Cześć! Jestem Edyta. Pobawimy się w «Widzę, widzę»?”
     2. „Widzę, widzę coś… czerwonego! Pokaż paluszkiem!”; rączka/paluszek pokazuje gest dotknięcia (zasada Boba
        2026-12-09); po trafieniu reakcja i pochwała bez nagrody („Jest! Jabłuszko!”).
     3. Słowo do rodzica w dymku: „Rodzicu, możesz też sam zadawać zagadki. Edytę wyciszysz w ustawieniach.”
   - zakończenie lub pominięcie zapisuje `tutorialSeen`.
3. **Scena (zabawa):** pełny ekran z ilustracją sceny i 8–12 rzeczami do dotknięcia.
   - Edyta w rogu z dymkiem zagadki (zawsze widoczny, w każdym języku). W pl/en Edyta czyta na głos, jeśli rodzic tego
     nie wyłączył. Dotknięcie Edyty = powtórz zagadkę.
   - Trafienie: rzecz robi swoją zabawną animację + dźwięk + delikatny błysk (Skia), Edyta się cieszy, po chwili
     następna zagadka.
   - Pudło: dotknięta rzecz robi swoją reakcję i mówi, czym jest („To kotek!”: w pl/en głosem, inaczej dymek). Po
     trzecim pudle ta właściwa rzecz delikatnie się porusza (podpowiedź).
   - Swobodne dotykanie zawsze działa: każda rzecz ma reakcję, nawet bez zagadki (zabawa „pokaż mi, co tu jest”).
   - Runda = 5 zagadek, potem spokojny koniec: Edyta macha, scena zasypia/ściemnia się, dwa przyciski: „Jeszcze raz
     tę scenę” i „Do scen”. Nic nie startuje samo.
   - Tryb rodzica w scenie (gdy głos wyłączony lub język bez głosu): dymek jest, ale rodzic może też dotknąć
     „bez zagadek”: wtedy scena jest tylko do swobodnego dotykania, a pytania zadaje rodzic.
4. **Panel rodzica** (za bramką z Kolorowanek): Edyta czyta pytania na głos (tylko pl/en; w innych językach ukryte),
   tryb „bez zagadek”, muzyka, język, przewodnik od nowa, o aplikacji, opinie
   (`pastelki.club/{lang}/feedback?app=widze-widze`), polityka prywatności, inne aplikacje Pastelek.

## Tryby zabawy (wszystkie darmowe, wybór na ekranie sceny dużymi obrazkami, bez tekstu)

1. **Widzę, widzę** (podstawowy): Edyta zadaje zagadkę o cechę, dziecko pokazuje.
2. **Gdzie jest…?** (dla najmłodszych, 2 lata): „Gdzie jest kotek?”, nazwa zamiast cechy; uczy słówek.
3. **Swobodne dotykanie:** bez zagadek, każda rzecz reaguje i mówi, czym jest; rodzic pyta po swojemu.
4. **Liczymy:** „Ile widzisz kaczuszek?”; dziecko dotyka po kolei, każda rzecz mówi kolejną liczbę (1–5), na
   koniec spokojne „Trzy kaczuszki!”.
5. **Ukryte w scenie:** kilka rzeczy schowanych za krzakiem, w pudełku, pod kocykiem; Edyta: „Widzę, widzę… uszko!”
   (widać kawałek); dotknięcie odkrywa całość (akuku).
6. **Zamiana ról:** dziecko lub rodzic wybiera rzecz palcem, Edyta zgaduje na głos zabawnie źle, potem dobrze
   („Czy to… krowa? Nie? To… jabłko!”); w językach bez głosu dymki. Najlepsza zabawa dla rodzica i dziecka razem.

Każdy tryb kończy się spokojnie po 5 zagadkach; między trybami nic nie przeskakuje samo.

## Zabawy poza scenami

- **Moja scena:** dziecko z rodzicem układa własną scenę z naklejek Pastelek (przeciągnij na tło), potem Edyta gra
  na niej w „Widzę, widzę”. Zapis tylko na urządzeniu, do 12 scen.
- **Szukanie w pokoju:** Edyta prosi „Znajdź w swoim pokoju coś czerwonego!”, aplikacja czeka (bez aparatu, bez
  zdjęć), rodzic dotyka „Znaleźliśmy!”. Zabawa z odłożonym telefonem: zgodne z ideą „nie uzależnia”.
- **Kolorowy spacer:** lista 5 rzeczy do wypatrzenia na spacerze lub w oknie (pies, czerwone auto, ptak, chmura),
  rodzic odhacza; rotuje według pory roku.
- **Album odkryć:** spokojna książeczka z rzeczami, które dziecko już znalazło (nazwa, odgłos, animacja); bez
  procentów, bez „zbierz wszystkie”, bez blokad.

## Zagadki

Kategorie w wersji 1 (każda rzecz ma tagi, generator wybiera tylko zagadki jednoznaczne w danej scenie):
- **kolor:** czerwone, żółte, niebieskie, zielone, pomarańczowe, fioletowe, różowe, brązowe, białe, czarne;
- **odgłos:** coś, co mówi muu / miau / hau / kwa / bzz / be;
- **kształt:** okrągłe, kwadratowe, trójkątne, w kształcie serca lub gwiazdki;
- **rozmiar:** duże / małe (para tej samej rzeczy w scenie);
- później (wersja 1.x): ile? (1–3), co je/pije, co lata / pływa, przeciwieństwa, uczucia (śpiący, wesoły).

Teksty zagadek w 17 językach jako szablony z tłumaczeniami nazw cech (Jacek tłumaczy, Claude przegląda). Nazwa
zabawy w innych językach to lokalny odpowiednik („I spy with my little eye”, „Veo veo”, „Ich sehe was, was du nicht
siehst” itd.).

## Sceny (wersja 1.0: 24, w 6 światach po 4)

Każda scena: 10–14 rzeczy, 2–3 ukryte, warianty pory dnia lub roku tam, gdzie pasuje.
1. **Dom:** pokój zabaw, kuchnia, łazienka z kąpielą, sypialnia wieczorem.
2. **Wieś:** podwórko, obora, sad, staw z kaczkami.
3. **Natura:** łąka, las, góry, ogród warzywny.
4. **Woda:** plaża, pod wodą, port z łódkami, deszczowy dzień z kałużami.
5. **Miasto:** ulica z autami, plac zabaw, sklep z owocami, park.
6. **Pory roku i święta:** zima ze śniegiem, jesienne liście, wiosenne kwiaty, przyjęcie urodzinowe.
Wersja 0.x (scaffold): 3 pierwsze sceny (podwórko, pokój zabaw, łąka); reszta w kolejnych etapach.

## Etapy implementacji (dla grupy agentów)

1. Scaffold: nawigacja, przewodnik, panel rodzica, 1 grywalna scena, tryb Widzę, widzę.
2. Silnik trybów: Gdzie jest, Swobodne, Liczymy, Ukryte, Zamiana ról; generator zagadek z tagów; testy logiki.
3. Treść: 24 sceny (dane + zamówione obrazki w Pastelkach), tłumaczenia 17 języków (Jacek), nagrania pl/en (Jacek).
4. Zabawy poza scenami: Moja scena, Szukanie w pokoju, Kolorowy spacer, Album odkryć.
5. Szlif i sklep: ikona, splash, zrzuty, strony na pastelki.club, e2e Argent, wydanie iOS + Android.

Obrazki tylko z Pastelek. Brakujące zamawiamy w Pastelkach (lista w `docs/ART-TODO.md`), nie rysujemy w aplikacji.

## Głos Edyty

Tylko polski i angielski (nagrania z Jacka, głos Edyty z Pastelek). Lista zdań w `docs/VOICE-LINES.md`: przewodnik,
szablony zagadek („Widzę, widzę coś…” + cecha jako osobny klip), nazwy rzeczy, pochwały (kilka wariantów), koniec rundy.
Pozostałe 15 języków: tylko dymki.

## Technika

Expo Router; Reanimated + Gesture Handler (dotyk, animacje rzeczy); Skia tylko do błysku, podświetlenia
podpowiedzi i tła sceny; expo-audio z `SILENT`; dane scen jako moduły TS (rzeczy, pozycje, tagi, animacja reakcji).
Bez sieci. Publiczne repo MIT.

## Poza wersją 1.0

Nagrywanie głosu rodzica jako zagadki (dane tylko na urządzeniu), rysunki dziecka jako scena, nowe światy w
aktualizacjach. Zawsze darmowe, bez płatnych pakietów.

## Nazwa angielska (Bob, 2026-12-20)

„I Spy with Edyta” (strony, sklepy, README). Polska nazwa zostaje „Widzę, widzę”.

## Głos Edyty: tylko pl i en (Bob, 2026-12-21)

Nagrania są tylko po polsku i angielsku. W pozostałych 15 językach aplikacja działa normalnie, Edyta zadaje pytania w dymku
w danym języku, ale bez żadnego dźwięku głosu (angielski nigdy nie jest zapasem). Kod: `VOICE_LANGS` w `src/i18n/index.ts`,
`hasClip`/`say` w `src/voice/index.ts` szukają klipów tylko dla `pl` i `en`; test `tests/game-flow.test.ts` pilnuje tego.
Opisy sklepowe innych języków (1.0.1) nie obiecują głosu.

## Plan 1.0.1

- **Jakość nagrań Edyty** (zatwierdzone do 1.0.0 przez Boba, 2026-12-21: 734 klipy pl/en). Do poprawy: 5 klipów z flagą weryfikatora
  „extra words” (pl: `item.butterfly`, `item.bicycle`; en: `item.hay`, `item.jelen`, `item.kometa`), odsłuch całości, ewentualne
  ponowne nagrania (`KEYS=… FRESH=… tools/voice/build.sh`, patrz nagłówek skryptu). Angielskie „red” jest nagrane jako „Red one.”
  (analizator nie radzi sobie z jednowyrazowym klipem); warto je odsłuchać.
- Listing: dodać pozostałe 18 lokalizacji (ACTIVE w `tools/store/listings.py`), po przeglądzie 15 języków, bez obietnicy głosu.
- Otwarte uwagi z przeglądu: hit targety małych rzeczy, wskaźnik postępu bramki rodzica, podpisy ikon trybów, tło sceny underwater.
