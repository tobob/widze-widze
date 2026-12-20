# Widzę, widzę: scenariusze (36 scen + 22 zabawy edukacyjne)

Stan: 2026-12-20. Rozszerza `SCENES-PLAN.md` (24 sceny) o 12 nowych scen i dodaje 22 zabawy edukacyjne. Zakres nadal ustala Bob
(`DESIGN.md`). Zasady bez zmian: bez punktów, odliczania i nagród, w pełni darmowa, offline, zero danych, runda = 5 zagadek,
nic nie startuje samo. Ruch ≤ 2 Hz, bez migania, bez głośnych dźwięków. Lista obrazków do zamówienia: `art-order-v3.json`
(72 pozycje, 6 partii po 12), tabela priorytetów wdrożenia na końcu tego pliku.

Stan biblioteki Pastelek sprawdzony na żywo (`/api/library`, 813 pozycji). Slug bez oznaczenia = jest w bibliotece. **NOWY v2** = w
`art-order-v2.json`, **NOWY v3** = w `art-order-v3.json`.

## 0. Słownik: czego używamy z bibliotek (pokaz możliwości, ale spokojny)

Kody używane w scenariuszach. Skia = `@shopify/react-native-skia` 2.x, RN-R = Reanimated 4, GH3 = Gesture Handler 3 (hooki).

| kod | co to jest | ograniczenie spokoju |
|---|---|---|
| **S1** | tło warstwowe: `LinearGradient` nieba + wzgórza jako `Path` (fale), 4 warstwy | statyczne, ruch tylko z R3 |
| **S2** | `RadialGradient` poświata słońca/księżyca/lampy + promienie (miękkie pasy z `BlurMask`) | pulsowanie ≤ 0,3 Hz, amplituda 5 % |
| **S3** | `Blur` mgła, `BackdropBlur` (szkło, woda), `Shadow` | tylko statyczne rozmycie lub wolny dryf |
| **S4** | maska: kryjówka półprzezroczysta (opacity 0,85 + `Mask` odsłaniająca kształt zwierzątka) i „odkrywanie” (akuku) | brak zasłony „klockiem”, zawsze kontur kryjówki |
| **S5** | cząsteczki (`Atlas`, ≤ 40 sprite'ów): płatki, bańki, śnieg, świetliki, nutki | prędkość mała, gęstość mała, bez błysków |
| **S6** | SkSL: fale wody, kręgi na wodzie po dotyku (rozchodzą się 1 raz) | bez migotania, jedna fala na dotyk |
| **S7** | SkSL: pole gwiazd (rozmiar zmienia się ≤ 0,3 Hz), zorza polarna, mgła | jasność zmienia się o max 10 % |
| **S8** | SkSL: faktury materiałów (drewno, metal szczotkowany, wełna, papier, guma, kamień) odsłaniane pod palcem | tylko pod palcem, nic samo |
| **S9** | `ColorMatrix` + `Blur`: sylwetka/cień rzeczy (zabawy z cieniem), kontur do dopasowania | statyczne |
| **S10** | `Blend` + metaballe: mieszanie dwóch kropli koloru w jedną (`BlendMode.multiply` / `plus`) | jeden płynny ruch, bez impulsów |
| **S11** | przemiatająca tęcza (komponent `rainbow-sweep.tsx`), tęcza jako łuk z `SweepGradient` | jednorazowa, ~1,5 s, jedna na przejście |
| **R1** | sprężyna reakcji rzeczy: `withSpring` (squash/stretch, kołysanie, podskok) | amplituda mała, bez „strzelania” |
| **R2** | sekwencje `withSequence`/`withDelay` (kicha: odchyl, zatrzymaj, wróć; ziewnięcie) | ≤ 2 powtórzeń na sekundę |
| **R3** | parallax z czujnika: `useAnimatedSensor(SensorType.ROTATION)` przesuwa 4 warstwy (0,02 / 0,05 / 0,10 / 0,18 × wychylenie, max ±14 px); bez czujnika (symulator, Android bez żyroskopu) wolny automatyczny dryf 0,05 Hz | zawsze wygładzone sprężyną, `ReduceMotion` = brak |
| **R4** | layout animations: `entering`/`exiting` (FadeIn, ZoomIn), `LinearTransition` przy sortowaniu i porządkowaniu | czas 300 do 500 ms |
| **R5** | CSS animations/transitions Reanimated 4 dla prostych rzeczy (kolor, skala, obrót) | j.w. |
| **R6** | animacje sterowane przesunięciem (suwak dnia, pory roku, ścieżka dźwięku): `interpolate`, `interpolateColor` | ruch pod kontrolą palca |
| **R7** | `useFrameCallback` do cząsteczek i delikatnego dryfu (obłoki, ryby) | prędkość stała i mała |
| **G1** | `useTapGesture` (dotknięcie rzeczy, podwójne = inna reakcja) | cele ≥ 64 pt, tolerancja drżenia |
| **G2** | `usePanGesture` (przeciąganie rzeczy, rysowanie palcem, suwaki) | `activeOffset` duży, wybacza drżenie |
| **G3** | `usePinchGesture` (zmiana rozmiaru: duży/mały, największy) | min/max skali |
| **G4** | `useLongPressGesture` (przytrzymaj = łaskotki, wysłuchaj dźwięk, kołysanie) | ~400 ms |
| **G5** | `useFlingGesture` (machnięcie: zmiana pory dnia/roku, zrzucenie liści, rzut) | kierunki lewo/prawo |
| **G6** | wielodotyk: liczba palców na ekranie = liczba (uczy liczb), dwa palce = dwie krople koloru | do 5 punktów (palce dziecka); nie wymaga precyzji |
| **G7** | `useSimultaneousGestures` (pan + pinch + obrót na jednej rzeczy w „Mojej scenie”), `useExclusiveGestures` (tap vs long press) | |
| **A** | audio (`expo-audio`, `SILENT` na symulatorze), klipy krótkie i ciche; wspólne: tupnięcie, dzwonek, pyk, szum | tylko po dotknięciu, nic samo |
| **H** | haptyka miękka (`expo-haptics`, lekka): do tekstur i pukania; **wymaga dodania `expo-haptics` (nowy build natywny)**, opcjonalna | wyłączana w panelu rodzica |

**Warstwy sceny (standard):** niebo (S1/S2, 0,02) → daleko (wzgórza/góry/miasto, 0,05) → środek (rzeczy do dotykania, 0,10) →
blisko (trawa, liście, kryjówki, 0,18). Rzeczy dotykalne są na warstwie środkowej, kryjówki na bliskiej, więc przy przechyleniu
telefonu kryjówka „odsuwa się” i zdradza kawałek zwierzątka (głębia + podpowiedź w jednym).

**Kryjówki (S4):** `krzak-do-chowania`, `wysoka-trawa`, `zywoplot`, `pien-drzewa` (**NOWY v2**), `kolderka-w-kratke` (**NOWY v2**),
`puchaty-koc` (**NOWY v3**), `kamien`, `koszyk`, `koc-piknikowy`, `kupka-lisci`, `hay`, `skrzynka-z-klockami`, `wodorosty`,
`koralowiec`, `kepka-trawy`, `zaspa-z-norka`, `stos-cegiel` (**NOWY v3**). Do czasu dostarczenia obrazków kryjówką jest istniejący
`krzak-z-czerwonymi-owocami` i `kamien`.

**Reakcje rzeczy (zawsze):** każda dotykana rzecz ma `R1` + krótki dźwięk + (opcjonalnie) `S5` kilka cząsteczek. Zła odpowiedź
to tylko mała reakcja, nigdy „błąd”.

**Tagi:** kolor, kształt, odgłos, rozmiar (`duży`/`mały` = para tej samej rzeczy), **grupa** (zwierzęta domowe, owady, owoce,
pojazdy, instrumenty, ubrania, narzędzia, planety…), **materiał** (drewno, metal, szkło, wełna, papier, guma, kamień, plastik,
tkanina, woda). Grupa i materiał to nowe tagi wersji 1.x (generator zagadek: „Widzę coś, co jest zwierzątkiem z farmy”, „coś
z drewna”). Wszystkie slugi w scenach poniżej są prawdziwe, sprawdzone w `/api/library`.

---

## 1. Sceny tematyczne (36)

### 1a. Sceny z `SCENES-PLAN.md` (24): dopełnienie scenariuszowe

Rzeczy każdej sceny: tabele w `SCENES-PLAN.md` (10-14 pozycji, tagi tam). Tu: nastrój, paleta, ukryte (kryjówki), co dziecko
robi, czego uczy.

| id | nazwa pl / en | świat | nastrój, pora, paleta tła | ukryte (kryjówka) | co może zrobić dziecko (animacje, interakcje, dźwięk) | czego uczy |
|---|---|---|---|---|---|---|
| `playroom` | Pokój zabaw / Playroom | Dom | ciepłe popołudnie; kremowa ściana #FFF1D6, drewniana podłoga #E8C79A, światło z okna S2 | kitten (pod `kolderka-w-kratke`), kolyska (za `skrzynka-z-klockami`) | piłka turla się po przechyleniu (R3 + sensor), klocek po przeciągnięciu (G2) wskakuje na wieżę, miś ziewa (R2), zegar tyka cicho | kolory, kształty, nazwy zabawek |
| `kitchen` | Kuchnia / Kitchen | Dom | rano; miętowe kafelki #CFEFE0, żółte światło | cheese (w `koszyk`), cat (za `krzeslo`) | czajnik gwiżdże cicho (długie przytrzymanie G4), jajko pęka i wychodzi `kurczatko-w-skorupce`, mleko się chlupie przy przechyleniu | jedzenie, kolory, kształty |
| `bathroom` | Łazienka z kąpielą / Bathroom | Dom | błękit wody #BDE6F4; para i bańki S5 | kapibara (pod `zolty-recznik`), kubeczek z kaczuszką (za wanną) | bańki rosną i pękają pod palcem (S5, G1), kaczuszka pływa po fali (S6), woda faluje przy przechyleniu | higiena, odgłos kwa, kolory |
| `bedroom` | Sypialnia wieczorem / Bedroom at night | Dom | wieczór; granat #23305E, żółta lampka, gwiazdy S7 | `kolderka-w-kratke` (kot pod spodem), pluszowy miś | gaszenie lampki (przeciągnij ją w dół G2): scena ściemnia się, gwiazdy za oknem; ziewająca owieczka Edyta | pory dnia, spokój, usypianie |
| `farm` | Podwórko / Farmyard | Wieś | słoneczne przedpołudnie; trawa #8FD18A, niebo #BFE8FF | hen (za `krzak-do-chowania`), kogut (za stogiem `hay`) | krowa muu i kicha, kogut piana (przytrzymaj G4), parallax chmur (R3) | odgłosy, zwierzęta, kolory |
| `barn` | Obora / Barn | Wieś | ciepła stodoła, snop światła S2 przez szparę, słoma #F2D37C | cielatko (za `hay`), kitten (w `koszyk`) | siano sypie się pod palcem (S5), konik parska (R2), osiołek ia | zwierzęta wiejskie, rozmiary (para duży/mały) |
| `orchard` | Sad / Orchard | Wieś | złote popołudnie; liście #7CC57A | pear (za `jablon-latem`), hedgehog (w `wysoka-trawa`) | jabłko spada z drzewa po przytrzymaniu gałęzi (G4), duży i mały owoc (para), pszczoła bzz leci do kwiatu | owoce, duży/mały, pory roku |
| `pond` | Staw z kaczkami / Duck pond | Wieś | pogodny poranek; woda #7FC8E8 (S6) | duckling (w `trzcina`), frog (za liściem lilii) | kręgi na wodzie pod dotykiem (S6), kaczuszki płyną za palcem (G2), żaba kum kum | odgłosy, woda, rodzina (mama i dzieci) |
| `meadow` | Łąka / Meadow | Natura | lato, południe; zieleń #A8E08A, wiele kwiatów | ladybug (w `wysoka-trawa`), rabbit (za `krzak-do-chowania`) | motyle ciągną za palcem (G2), dmuchawiec rozsypuje nasionka (S5, tchnięcie = przytrzymaj G4), wiatr przy przechyleniu kładzie trawę | kwiaty, owady, kolory |
| `forest` | Las / Forest | Natura | poranna mgła S3, zieleń #5FA86A | squirrel (za `pien-drzewa`), owl (w drzewie), muchomor (czerwony) | wiewiórka przeskakuje po gałęziach (R1), mgła przesuwa się przy przechyleniu, żołędź spada | zwierzęta leśne, grzyby |
| `mountains` | Góry / Mountains | Natura | chłodny świt; fiolet #A9B4E8 i róż | pardwa (za `kamien`), sarna (za `krzak-do-chowania`) | echo: dotknij szczyt, dźwięk wraca ciszej; chmura wpływa i wypływa (R7) | wysoko/nisko, wielkość, echo |
| `veggarden` | Ogród warzywny / Vegetable garden | Natura | słonecznie; ziemia #A8734A | marchewka, kret (pod ziemią, `kupka-lisci`) | marchewka wyskakuje po przytrzymaniu (G4, wyciąganie), konewka podlewa (S5) | warzywa, skąd jest jedzenie |
| `beach` | Plaża / Beach | Woda | słoneczne lato; piasek #F7E2A8, morze #54BDEB | rak-pustelnik (w piasku), krab (za `kamien`) | fala podpływa i odpływa, zamek z piasku (pan G2 buduje), muszla szumi (długie G4), `parasol-plazowy` | morze, żywioły, lato |
| `underwater` | Pod wodą / Under the sea | Woda | błękit głęboki #2B8FB8, snopy światła S2, bąbelki S5 | rozdymka (w `wodorosty`), konik-morski (za `koralowiec`) | rybki uciekają i wracają (R7), meduza świeci (S2), wieloryb przepływa (R3 głębia) | zwierzęta morskie, kolory |
| `harbour` | Port z łódkami / Harbour | Woda | pogodny poranek; fale S6, mewy | wydra (za `boja`), rybka (w `kuter-rybacki`) | łódki kołyszą się na falach (R2), dzwon, mewa kra | pojazdy wodne, rozmiary |
| `rainy` | Deszcz z kałużami / Rainy day | Woda | szaro-błękitny #A9C2D6; krople S5 | zaba-z-parasolka (za `krzak-do-chowania`), kaczuszka | skakanie w kałuży: dotknij kałużę, kręgi (S6); parasol otwiera się (R1); tęcza na końcu (S11) | pogoda, ubrania na deszcz |
| `street` | Ulica z autami / Street | Miasto | dzień, miasto #E9E4D6 | pies w `garaz`, kot (za `lawka`) | autobus jedzie (pan G2), `sygnalizacja-swietlna` zmienia kolory w kółko wolno (każde ≥ 3 s), dzwonek | pojazdy, kolory świateł (czerwone stoi) |
| `playground` | Plac zabaw / Playground | Miasto | słoneczne popołudnie | piłka (w `piaskownica`), kotek (za `zjezdzalnia`) | huśtawka kołysze się z palcem (G2, sprężyna), zjeżdżanie (pan po torze) | ruch, wysoko/nisko |
| `fruitshop` | Sklep z owocami / Fruit shop | Miasto | kolorowe stragany, markiza w paski | cytryna w `koszyk`, sprzedawca-kot za ladą | owoce wskakują do koszyka (przeciągnij G2), ważenie (waga przechyla się), kolor + liczenie | owoce, kolory, liczenie |
| `park` | Park / Park | Miasto | pogodny dzień, kaczki, ławka | wiewiórka (za `pien-drzewa`) | wiatr w liściach (R3), karmienie kaczek (G2) | rośliny, zwierzęta miejskie |
| `winter` | Zima ze śniegiem / Winter | Pory roku | błękit-biel #DDEBFA, śnieg S5 | lis-polarny (w `zaspa-z-norka`), iglo | lepienie bałwana (pan G2), śnieg sypie się mocniej przy przechyleniu, sople | zima, zimno/ciepło |
| `autumn` | Jesienne liście / Autumn | Pory roku | złoty popołudnie #F2B25C | jeż (pod `kupka-lisci`), wiewiórka | machnięcie (G5) zrzuca liście z drzewa, grabienie (pan), dynia | jesień, kolory ciepłe |
| `spring` | Wiosenne kwiaty / Spring | Pory roku | świeża zieleń #B9EBA0, pastelowe niebo | pisklę w jajku, biedronka | kwiaty rosną pod palcem (R4 `ZoomIn`), deszczyk i tęcza | wiosna, wzrost |
| `birthday` | Przyjęcie urodzinowe / Birthday party | Pory roku | radosne, pastele, serpentyny | teddy (pod `puchaty-koc`), fajerwerk (za `gift`) | dmuchanie świeczki (przytrzymaj G4, gaśnie płomyk), baloniki odlatują w górę, trąbka | liczenie świeczek, kolory |

*(Kryjówki powyżej, o ile obrazek NOWY v2/v3 jeszcze nie jest dostępny, mają zastępnik: `krzak-z-czerwonymi-owocami`,
`kamien`, `koszyk`.)*

### 1b. Nowe sceny (12): pełne karty

#### 25. `zoo`: Zoo (sawanna) / Zoo
- **Świat/nastrój:** Zwierzęta; gorące, ale łagodne południe, złote światło S2, sawanna #F4D98B, niebo #C8E9F5, baobab w oddali.
- **Rzeczy (14):** `slon`, `lew`, `giraffe`, `zebra-2`, `hipopotam`, `malpka`, `flamingo`, `nosorozec`, `panda`, `papuga-ara`,
  `wielblad`, `krokodyl-przyjazny-bez-zebow`, plus kryjówki-dekoracje `palma` (NOWY v3) i `baobab` (NOWY v3).
- **Tagi:** kolory: szary (slon, hipopotam, nosorozec), żółty (lew, giraffe), czerwony (papuga-ara), brązowy (wielblad, malpka),
  biały (zebra, panda), zielony (krokodyl); odgłosy: lew rrr (łagodnie), słoń tru-tu, papuga, małpka uu-a; grupa: dzikie
  zwierzęta; rozmiar: slon duży, malpka mały.
- **Ukryte (3):** `leniwiec` (za `baobab`), `koala` (za `pien-drzewa`), `kangur` (w `wysoka-trawa`); kryjówki półprzezroczyste (S4).
- **Co robi dziecko:** żyrafa schyla szyję po liść (pan G2 w dół), słoń chlapie wodą (S5, długie dotknięcie), lew ziewa (R2),
  małpka wisi i huśta się, przechylenie telefonu przesuwa baobab i trawę (R3). Dźwięki łagodne, nie ryczące.
- **Uczy:** dzikie zwierzęta, duży/mały, kolory, odgłosy. Nowe odgłosy: słoń, lew (łagodny), małpka.

#### 26. `babies`: Mama i dzieciątko / Mum and baby
- **Świat/nastrój:** Zwierzęta; łagodna łąka, pastelowy poranek #FFE9D6 → #D6F0E0.
- **Rzeczy (12 = 6 par losowanych z 12):** `krowa`/`cielatko`, `horse`/`zrebaczek`, `duck`/`duckling`, `hen`/`chick`,
  `dog`/`puppy`, `cat`/`kitten`, `prosiaczek`/`pig` (po wymianie na całą świnkę **NOWY v2** `swinka-cala`), `slon`/`mlody-slon`,
  `lew`/`maly-lew`, `kangur`/`kangurek-w-woreczku`, `panda`/`maluch-pandy`, `lamb`/`owieczka-cala` (**NOWY v2**).
- **Tagi:** grupa „rodzina”: mama, dziecko; rozmiar duży/mały naturalnie; odgłosy jak u rodzica (kwa, muu…).
- **Ukryte (2):** dziecko schowane za mamą (`krowa` zasłania `cielatko`) i kangurek w woreczku (widać uszko).
- **Co robi dziecko:** przeciągnij maleństwo do mamy (G2), mama je liże/tuli (R1), rodzinka idzie razem (dwa ciała, jeden
  ruch). Zagadka: „Gdzie jest mama kaczuszki?”. Brak błędów: źle dopasowane malutko się cofa.
- **Uczy:** rodzina, mama i dziecko, duży/mały, nazwy młodych (kociak, szczeniak, źrebak).

#### 27. `space`: Kosmos / Space
- **Świat/nastrój:** Kosmos; spokojna noc, gradient #0E1240 → #3B2A6B, S7 gwiazdy (twinkle ≤ 0,3 Hz), 4 warstwy parallax z R3 (to tu
  głębia wypada najlepiej: planety daleko i blisko).
- **Rzeczy (14):** `ziemia`, `kosmiczny-ksiezyc-z-kraterami`, `saturn`, `mars`, `jowisz`, `statek-kosmiczny`, `astronauta`, `ufo`,
  `kometa`, `gwiazda-spadajaca`, `teleskop`, `satelita`, `stacja-kosmiczna`, `rakieta`.
- **Tagi:** kolory: niebieski (ziemia, stacja), pomarańczowy (mars, jowisz), żółty (saturn, kometa), biały (astronauta), szary
  (ksiezyc, ufo); kształty: okrągłe (planety), gwiazda (spadająca); grupa: planety / pojazdy kosmiczne; rozmiar: jowisz duży.
- **Ukryte (3):** `kosmiczny-kot` (za księżycem), `maly-kosmita` (za `meteoryt`), `kosmiczny-pies-w-helmie` (za planetą).
- **Co robi dziecko:** startuje rakieta (przeciągnij w górę G2 + S5 smuga), spadająca gwiazda po machnięciu (G5), astronauta
  unosi się i obraca (R2 bardzo wolno), teleskop powiększa (pinch G3, S3 ostrość). Cichy „wuuu” zamiast huku.
- **Uczy:** planety, kolory, kształty, duży/mały, noc.

#### 28. `dinopark`: Dolina dinozaurów / Dino valley
- **Świat/nastrój:** Prehistoria; ciepłe zielone popołudnie #BFE6A0, mgła S3, wulkan w tle (dymek, nie ogień).
- **Rzeczy (13):** `triceratops`, `stegozaur`, `diplodok`, `tyranozaur`, `maly-pterodaktyl`, `plezjozaur`, `parazaurolof`,
  `ankylozaur`, `jajko-dinozaura`, `dinozaurek-w-skorupce`, `maly-wulkan`, `slad-dinozaura`, `zielony-dinozaurek`.
- **Tagi:** kolory: zielony (większość), niebieski (diplodok, plezjozaur), pomarańczowy; rozmiar: diplodok bardzo duży,
  dinozaurek mały; grupa: dinozaury (roślinożerne/ptaki); odgłos: łagodne „rrru”.
- **Ukryte (3):** `dinozaurek-z-kwiatkiem` (w `wysoka-trawa`), `maly-dinozaur-spiacy` (za `pien-drzewa`), `welociraptor-z-piorkami`
  (za `krzak-do-chowania`).
- **Co robi dziecko:** jajko pęka (3 stuknięcia G1 → R2 → wykluwa się maluch), ślady dinozaura: dotykaj kolejno, idą za sobą
  (R4), diplodok schyla szyję po liść (G2), wulkan dymi (S5), głęboka mgła przy przechyleniu (R3).
- **Uczy:** duży/mały, dinozaury, ślady, kolory, nazwy.

#### 29. `musicroom`: Pokój muzyczny / Music room
- **Świat/nastrój:** Dom, muzyka; ciepły wieczór, drewno #E9C8A0, lampa S2, nutki S5.
- **Rzeczy (14):** `pianino`, `gitara`, `trabka`, `beben-z-wesolym-slonikiem`, `cymbalki`, `marakasy`, `flet`, `skrzypce`, `harfa`,
  `harmonijka-ustna`, `bebenek-tamburyn`, `pozytywka-z-misiem`, `gramofon`, `nutka`.
- **Tagi:** grupa: instrumenty (strunowe, dęte, perkusja); kolory: czerwony (bebenek), żółty (trabka, harfa), brązowy
  (pianino, skrzypce), pomarańczowy (gitara); odgłos: każdy ma własny dźwięk; materiał: drewno, metal.
- **Ukryte (3):** `ukulele-dla-misia` (pod `puchaty-koc`), `gwizdek` (w `koszyk`), `mikrofon` (za pianinem).
- **Co robi dziecko:** każdy instrument gra po dotknięciu (skala pentatoniczna, więc zawsze ładnie), cymbałki: przesuń palcem =
  glissando (pan G2), pozytywka: kręć palcem (pan po okręgu), długie przytrzymanie = dźwięk trwa, zagadka „Widzę coś, co gra tak…”.
  Skia: nuty płyną w górę (S5), poświata (S2). Zero rytmu na czas: żadnego „zagraj w tempo”.
- **Uczy:** instrumenty, dźwięki, wysoko/nisko, rytm bez presji. Wymaga klipów instrumentów (lista dźwięków w §3).

#### 30. `construction`: Plac budowy / Building site
- **Świat/nastrój:** Miasto; słoneczne przedpołudnie, piasek #E9C880, żółte maszyny.
- **Rzeczy (13):** `koparka-na-budowie`, `dzwig`, `betoniarka`, `walec-drogowy`, `zolta-ciezarowka`, `zolta-ciezarowka-z-klodami`,
  `zolta-koparko-ladowarka`, `taczka` (NOWY v2), `drabina` (NOWY v2), `shovel`, `bucket`, `helm-budowlany` (NOWY v3), `stos-cegiel` (NOWY v3).
- **Tagi:** kolory: żółty (wiele), pomarańczowy, czerwony; grupa: maszyny/narzędzia; rozmiar: dzwig duży; materiał: metal, drewno.
- **Ukryte (2):** `dog` (za `stos-cegiel`), `maly-robot` (w `taczka`).
- **Co robi dziecko:** koparka kopie (pan G2 w dół → piasek S5 → kupka rośnie), dźwig podnosi (przeciągnij hak), betoniarka
  się kręci (wolno), walec toczy. Wiadomo, jak działa maszyna: ruch jest tym, czego dziecko się uczy.
- **Uczy:** pojazdy i maszyny, wysoko/nisko, duży/mały, przyczyna i skutek.

#### 31. `christmas`: Zimowa wigilia / Cozy winter evening
- **Świat/nastrój:** Pory roku; sezonowa (grudzień), spokojny granat #1F2A55 + ciepłe złoto okien, śnieg S5.
- **Rzeczy (14):** `choinka`, `choinkowa-bombka`, `gwiazda-wigilijna`, `mikolaj`, `sanie-mikolaja`, `renifer`, `balwanek-z-miotla`,
  `pierniczek`, `skarpeta-swiateczna`, `kubek-kakao`, `wieniec-adwentowy`, `dzwonek`, `elf`, `gift`.
- **Tagi:** kolory: czerwony, zielony, biały; kształty: gwiazda, okrągły (bombka); odgłos: dzwonek; materiał: tkanina.
- **Ukryte (3):** `worek-z-prezentami` (za `zaspa-z-norka`), `kitten` (pod `puchaty-koc`), `aniolek` (w oknie, widać skrzydełko).
- **Co robi dziecko:** zawieszanie bombek (przeciągnij G2 na choinkę, wiszą i kołyszą się R1), światełka na choince zapalają się
  łagodnie (nie migają), kominek cicho trzaska (S2), dzwonki. Ton rodzinny, bez nacisku religijnego i bez konsumpcjonizmu.
- **Uczy:** kolory, liczenie bombek, zimowe tradycje.

#### 32. `arctic`: Lodowa kraina / Ice world
- **Świat/nastrój:** Natura; chłodny błękit #CDE7F7, zorza polarna S7 wolna, gwiazdy.
- **Rzeczy (14):** `pingwinek-na-lodzie`, `niedzwiedzica-polarna-z-maluszkiem`, `lis-polarny-zima`, `sowa-sniezna`, `mors`,
  `foka`, `iglo`, `lodowa-gora-z-pingwinem`, `narwal`, `pardwa-zima`, `snowflake`, `iceberg`, `osniezony-szczyt`, `sople`.
- **Tagi:** kolory: biały (większość), niebieski, czarny (pingwin); odgłosy: foka, mors; zimno; rozmiar: niedzwiedzica duża,
  maluch mały.
- **Ukryte (3):** `foka-maluch` (za `iceberg`), `gronostaj` (w `zaspa-z-norka`), `mors-maluch` (za lodową górą).
- **Co robi dziecko:** pingwin ślizga się (pan G2), śnieg sypie pod palcem (S5), zorza zmienia kolor wolno z przechyleniem (R3 +
  S7), płatek śniegu: duże powiększenie (pinch G3) pokazuje symetrię.
- **Uczy:** zimno, lód, zwierzęta północy, symetria.

#### 33. `picnic`: Piknik na łące / Picnic
- **Świat/nastrój:** Natura; lato, słoneczna łąka, kratka koca #F2A5A5/#FFFFFF.
- **Rzeczy (14):** `koc-piknikowy`, `koszyk`, `sandwich`, `apple`, `watermelon` (kawałek arbuza NOWY v2), `lemon`, `ciastko`, `honey`,
  `lody-w-rozku`, `kite`, `pilka-plazowa`, `kapelusz-slomkowy`, `mrowka`, `biedronka-na-lisciu`.
- **Tagi:** jedzenie, kolory (czerwone jabłko, żółta cytryna), kształty (kółko ciastko, trójkąt kanapka), owady: bzz.
- **Ukryte (3):** `kroliczek` (w `wysoka-trawa`), `zaba-z-wielkimi-oczami` (za `krzak-do-chowania`), `kitten` (w `koszyk`).
- **Co robi dziecko:** wykładanie jedzenia na koc (przeciągnij G2), mrówki idą ścieżką (R7), latawiec lata z palcem (G2),
  kanapkę można „przekroić” (long press na niej G4 → dwie połówki). 
- **Uczy:** jedzenie, nazwy, kolory, dzielenie na pół.

#### 34. `bugs`: Mały świat owadów / Bug world
- **Świat/nastrój:** Owady; makro, wielkie liście #6CBF6A, krople rosy (S3 + S2), ciepłe światło.
- **Rzeczy (14):** `biedronka-na-lisciu`, `motyl-na-kwiatku`, `pszczola-na-kwiatku`, `mrowka`, `gasienica`,
  `slimak-w-muszli-na-lisciu`, `wazka`, `konik-polny`, `pajak`, `zuk`, `trzmiel`, `swietlik`, `plaster-z-miodem`, `paz-krolowej`.
- **Tagi:** kolory: czerwony (biedronka), niebieski (wazka), zielony (gasienica, konik), żółty (trzmiel); odgłos: bzz; grupa:
  owady (latają/chodzą), kropki (biedronka ma kropki: liczenie!); rozmiar: wszystkie małe, liście duże.
- **Ukryte (3):** `gasienica-na-galazce` (za liściem), `poczwarka-motyla` (pod liściem), `swietlik` (w `wysoka-trawa`).
- **Co robi dziecko:** gąsienica przemienia się w motyla po 3 dotknięciach (poczwarka między, R2), biedronka idzie po palcu (G2),
  krople rosy toczą się (R3), pajak spuszcza się po nitce (R4). Zagadka: „Ile kropek ma biedronka?”.
- **Uczy:** owady, kolory, liczenie (kropki), przemiana motyla.

#### 35. `castle`: Zamek i smok / Castle
- **Świat/nastrój:** Bajka; zachód słońca różowo-złoty #F7C6A3 → #A68FD8, mgiełka S3, wieża na wzgórzu.
- **Rzeczy (13):** `zamek`, `smok`, `jednorozec`, `papierowa-korona`, `kapelusz-czarodzieja-z-gwiazdkami`, `krasnoludek`,
  `gwiazda-spadajaca`, `most`, `studnia`, `pozytywka-z-baletnica`, `book`, `kalamarz-z-piorkiem`, `mis-rycerz` (NOWY v3).
  Dodatkowo `dobra-wrozka` (NOWY v3).
- **Tagi:** kolory: fioletowy (kapelusz), złoty, zielony (smok), biały (jednorożec); kształty: gwiazda, koło, trójkąt (dach);
  fantazja (bajka).
- **Ukryte (3):** `jednorozec` (za `krzak-do-chowania`), `krasnoludek` (za `pien-drzewa`), `dinozaurek-z-kwiatkiem` jako smoczek (w `wysoka-trawa`).
- **Co robi dziecko:** smok zionie baloniki mydlane zamiast ognia (S5 bańki), kontur korony mieni się łagodnie, dobra wróżka
  sypie brokat (S5, pan G2), most się opuszcza (pan w dół R6).
- **Uczy:** bajkowe nazwy, kolory, wyobraźnię; opowiadanie (rodzic dopowiada).

#### 36. `nightforest`: Noc w lesie / Forest at night
- **Świat/nastrój:** Natura; łagodna noc, #0E1A3A → #1E3A5F, księżyc S2, świetliki S5 (1 błysk na 3 s).
- **Rzeczy (14):** `moon`, `star`, `owl`, `nietoperz`, `swietlik`, `hedgehog`, `lis-spi-zwiniety`, `mushroom`, `muchomor`, `szop`,
  `sarna`, `kret`, `sowka-w-gniezdzie`, `kot-drzemie`.
- **Tagi:** kolory: żółty (księżyc, świetlik), czerwony (muchomor), brązowy (jeż); odgłos: hu hu (sowa); pora: noc; rozmiar:
  sowa duża, sówka mała.
- **Ukryte (3):** `myszka-polna` (w `wysoka-trawa`), `jez-z-jablkiem` (za `krzak-do-chowania`), `sarna` (za `pien-drzewa`).
- **Co robi dziecko:** latarka palca: ciemność scena rozjaśnia się tylko wokół palca (S4 maska + S2, `Mask` dynamiczna), świetliki
  podążają za palcem, nietoperz przelatuje, sowa mruga (R2). Dziecko „szuka w ciemności”: bardzo dobre do zagadek.
- **Uczy:** noc, zwierzęta nocne, cisza, szukanie.

---

## 2. Zabawy edukacyjne (22)

Każda zabawa to osobny ekran „Zabawy” obok scen (duże obrazki, bez tekstu do czytania), z Edytą i dymkiem. Mechanika bez
błędów i bez punktów: niepasująca rzecz tylko wraca na miejsce albo „kręci głową”. Koniec po ok. 5 próbach, nic nie startuje samo.
Wszystkie bez zakupów i bez sieci.

### E01. Kolorowe kredki / Colour crayons
- **Mechanika:** dziesięć kredek (`crayon` w 10 kolorach, kolor z Skia `ColorFilter`) i 10 domków-pudełek; Edyta: „Daj czerwoną
  kredkę!”. Dziecko przeciąga (G2) kredkę do pasującego pudełka; rysowanie po kartce: kredka zostawia ślad (Skia path z
  `BlendMode.multiply`).
- **Skia:** ślad kredki z fakturą (SkSL szum papieru S8), poświata pudełka. **RN-R:** sprężyna wskakiwania (R1), `entering`
  pudełek (R4). **GH3:** `usePanGesture` + `useTapGesture` (podnieś kredkę). **Art:** `crayon` jest; `pudelko-kredek` (NOWY v3).
- **Uczy:** nazwy kolorów 1-10. **Nakład:** M.

### E02. Mieszalnia kolorów / Colour mixer
- **Mechanika:** dwie krople (czerwona, żółta, niebieska) wybiera dziecko palcami; zbliżone łączą się w trzecią (czerwona + żółta
  = pomarańczowa, żółta + niebieska = zielona, czerwona + niebieska = fioletowa); biała i czarna rozjaśniają/ciemnią. Edyta
  nazywa wynik. Dziecko mieszając maluje pędzlem obrazek (mały pastelkowy zarys z biblioteki).
- **Skia:** metaballe (S10: `Blur` + progowanie `ColorMatrix` = krople się zlewają), `BlendMode` do mieszania, kolor wyniku
  z `Paint`. **RN-R:** `interpolateColor` płynna zmiana (R6), sprężyna łączenia (R1). **GH3:** dwa palce jednocześnie
  (G6: każdy palec jedna kropla, `usePanGesture` na dwóch obiektach), `usePinchGesture` rozmiar kropli.
- **Art:** `paleta-malarska`, `pedzel` (NOWY v3). **Uczy:** mieszanie, kolory pierwszorzędne i pochodne. **Nakład:** L.

### E03. Tęcza / Rainbow
- **Mechanika:** siedem pasków tęczy leży rozsypane, dziecko układa je w łuk (G2), każdy pasek wskakuje na miejsce, gdy jest
  blisko (magnes). Po złożeniu: przemiatanie `rainbow-sweep` przez cały ekran, słońce wygląda zza chmury. Dowolna kolejność
  jest też ładna (nie ma „błędnej” tęczy; rodzic może pokazać prawdziwą kolejność).
- **Skia:** `SweepGradient` łuk tęczy, `BlurMask` łagodny świt, S11. **RN-R:** `withSpring` do slotu, `entering` chmur (R4).
  **GH3:** `usePanGesture`. **Art:** `rainbow`, `cloud`, `sun` są. **Uczy:** kolejność kolorów, nazwy. **Nakład:** M.

### E04. Liczymy od 1 do 10 / Counting 1 to 10
- **Mechanika:** na łące `n` rzeczy (kaczki, jabłka, balony: 1-10, nigdy powyżej). Każde dotknięcie rzeczy zapala ją i Edyta mówi
  kolejną liczbę (jak „Liczymy” w trybach), na końcu duża cyfra (font Nunito) i „Dziesięć kaczuszek!”. Tryb „dla maluchów”
  1-3, „starszaki” 1-10. Bez ocen: źle policzone nie istnieje, dziecko tylko dotyka.
- **Skia:** cyfra jako `Text` z gradientem, połysk po policzeniu (S2, jednorazowy), kropki jako `Circle` pod rzeczą. **RN-R:**
  `LinearTransition` ustawia policzone w rządku (R4), sprężyna cyfry (R1). **GH3:** `useTapGesture`, ruchy G1.
- **Art:** istniejące (`duckling`, `apple`, `balloon`…); zero nowych. **Uczy:** liczenie 1-10, jeden do jednego. **Nakład:** S.

### E05. Ile palców? / How many fingers?
- **Mechanika:** Edyta: „Pokaż trzy palce!”. Dziecko kładzie 1-5 palców na ekranie (G6, wielodotyk); pod każdym palcem kropka-baloniczek
  rośnie, Edyta liczy je. Albo odwrotnie: pokazujemy rękę z palcami (`dlon-z-*-palcami`), dziecko dotyka tyle samo. 6-10: dwie dłonie.
- **Skia:** kropki pod palcami (`Circle` + `Blur`, S2), liczba z łukiem. **RN-R:** sprężyny kropek (R1), `entering` (R4). **GH3:** wielodotyk
  (G6) przez `usePanGesture` z `minPointers`/ręczny licznik `numberOfPointers`, bez presji czasu.
- **Art:** `dlon` (NOWY v3), `dlon-z-jednym-palcem` ... `dlon-z-piecioma-palcami` (NOWY v3). **Uczy:** liczenie na palcach, ręka = liczba. **Nakład:** M.

### E06. Pociąg z cyframi / Number train
- **Mechanika:** lokomotywa i wagoniki z cyframi 1-10 rozsypane; dziecko przeciąga wagoniki do pociągu w kolejności; wagonik
  wskakuje tylko na swoje miejsce, inny się kołysze i wraca. Na końcu pociąg jedzie przez scenę (parallax R3).
- **Skia:** cyfry (`Text`), dymek lokomotywy (S5). **RN-R:** `LinearTransition` (R4), sprężyny (R1), jazda `withTiming` liniowo (R5). **GH3:** `usePanGesture`.
- **Art:** `parowoz`, `zabawkowy-pociag`, `wesoly-wagonik` są. **Uczy:** porządek liczb, następna liczba. **Nakład:** M.

### E07. Kształty / Shapes
- **Mechanika:** dwa tryby: (1) sorter: koło, kwadrat, trójkąt, prostokąt, owal, serce, gwiazda, romb, rysowane w Skia jako
  piękne kolorowe bryły; dziecko przeciąga do pasującej dziurki. (2) „Szukaj kształtu w scenie”: w pokoju zabaw dotknij coś okrągłego
  (piłka, zegar), trójkątnego (kawałek pizzy), kwadratowego (okno). 
- **Skia:** `Path`: gwiazda/serce, gradient bryły, cień (S3). **RN-R:** snap sprężyną (R1), `entering` (R4). **GH3:** `usePanGesture`,
  `useTapGesture`. **Art:** rzeczy z bibliotek; `kwadratowe-okno`, `kawalek-pizzy` (v2), `drzwi` (v3). **Uczy:** kształty,
  porównanie z rzeczami z otoczenia. **Nakład:** M.

### E08. Dotykaj i słuchaj: tekstury i materiały / Touch and listen
- **Mechanika:** 12 kafelków-próbek materiałów: drewno (`drewniana-deska`), metal (`key`, `spoon`), szkło (`szklanka`, `pusta-szklanka`),
  wełna (`klebek-welny`), papier (`papierowy-samolocik`), guma (`gumowa-kaczuszka`), kamień (`kamien`), wata (`klebek-waty`), gąbka
  (`gabka`), futro (`pluszowy-krolik`), lód (`kubek-z-kostka-lodu`), tkanina (`kolderka-w-kratke`). Dziecko przesuwa palec po próbce:
  pod palcem odsłania się faktura (**S8**: drewno słoje, metal połysk reagujący na pochylenie telefonu, szkło z `BackdropBlur`, wełna
  włókna, papier kratka, guma sprężyście ugina się, kamień ziarno), a krótkie pukanie (tuk-tuk, ding, klink, miękkie, szelest, boing)
  gra przy dotknięciu. Po wybraniu pary pytań: miękkie czy twarde? gładkie czy chropowate? ciepłe czy zimne? Edyta nazywa. Można też
  sortować: przeciągnij do „miękkie” / „twarde” (G2).
- **Skia:** SkSL faktury (S8), `ColorMatrix`, odblask zależny od `useAnimatedSensor` (R3: metal błyszczy, gdy przechylasz telefon),
  `Shadow`. **RN-R:** `withSpring` ugięcie gumy i gąbki (squash, R1), `interpolate` po prędkości palca (R6: im szybciej, tym
  głośniejszy szelest). **GH3:** `usePanGesture` (głaskanie), `useLongPressGesture` (ugniatanie gąbki, G4), `usePinchGesture` (ściskanie
  waty: wata się ugniata). **H:** haptyka miękka różna dla każdej faktury.
- **Dźwięki:** 12 krótkich klipów (patrz §3). **Art:** w tym `drewniana-deska`, `gabka`, `klebek-waty`, `papierowy-samolocik`,
  `pusta-szklanka` (NOWY v3). **Uczy:** słownik zmysłowy, rodzaje materiałów, porównania. **Nakład:** L (flagowa zabawa pokazowa dla Skia).

### E09. Duży i mały / Big and small
- **Mechanika:** trzy misie w trzech rozmiarach (mały, średni, duży): ułóż od najmniejszego do największego (G2). Albo: ten sam
  obrazek, dziecko rozciąga palcami (pinch G3), by pokazać „duże” i „małe”. Zagadka: „Pokaż największego!”.
- **Skia:** cień pod rzeczą proporcjonalny do rozmiaru (S3). **RN-R:** `LinearTransition` ustawia w rządku (R4), sprężyna (R1).
  **GH3:** `usePinchGesture`, `usePanGesture`. **Art:** `teddy`, `slon`/`mlody-slon` itd. Brak. **Uczy:** rozmiary,
  porównanie, porządek. **Nakład:** S.

### E10. Przeciwieństwa / Opposites
- **Mechanika:** pary kart: otwarte/zamknięte (`drzwi`: przeciągnij, by otworzyć G2), gorące/zimne (`kubek-kakao` z parą /
  `kubek-z-kostka-lodu`, S5), ciężkie/lekkie (`kamien` / `piorko-sowy`: kamień ciężko ląduje, pióro płynie R1), pełne/puste
  (`szklanka` / `pusta-szklanka`), smutny/wesoły (`smutna-buzia` / `usmiechnieta-buzia`), brudny/czysty (`brudny-prosiaczek` /
  `czysty-prosiaczek`), szybki/wolny (`kroliczek` / `zolw-ladowy`), głośno/cicho (suwak G2 reguluje głośność dźwięku). Edyta:
  „A jak jest przeciwnie?”.
- **Skia:** poświata gorącego (S2 ciepła) i zimnego (niebieska), efekt lodu (S8). **RN-R:** sekwencje, sprężyny (R1/R2),
  `interpolate` suwaka (R6). **GH3:** `usePanGesture` (suwak), `useTapGesture`.
- **Art:** `drzwi`, `pusta-szklanka`, `brudny-prosiaczek`, `czysty-prosiaczek` (NOWY v3). **Uczy:** przeciwieństwa. **Nakład:** M.

### E11. Pory dnia / Times of day
- **Mechanika:** poziomy suwak dnia: dziecko przesuwa palcem słońce (pan G2): świt → dzień → zachód → noc; niebo zmienia
  kolory, światła w domach zapalają się, kogut pieje o świcie, sowa o zmierzchu, dzieci kładą się. Edyta: „Co robimy rano?”,
  przeciągnij czynność (mycie zębów, śniadanie, spacer, kolacja, spanie) do odpowiedniej pory.
- **Skia:** gradient nieba interpolowany `interpolateColor` (R8), gwiazdy S7 przy nocy, słońce/księżyc S2. **RN-R:** `useDerivedValue`
  z pozycji palca, `interpolate`. **GH3:** `usePanGesture`, `useFlingGesture` (machnięcie = następna pora).
- **Art:** `sun`, `moon`, `star`, `toothbrush`, `bread`, `bed`; `wschod-slonca`, `zachod-slonca` (NOWY v3). **Uczy:** pory dnia,
  rytm dnia. **Nakład:** M.

### E12. Cztery pory roku / Four seasons
- **Mechanika:** jedno drzewo (`jablon-wiosna`/`latem`/`jesien`/`zima`): machnięcie w bok (G5) przechodzi do kolejnej pory; wiosną
  kwitnie (R4), latem owoce, jesienią liście lecą (S5), zimą śnieg. Wybierz ubranie na porę roku (przeciągnij na misia, patrz E15).
- **Skia:** zmiana palety nieba, cząsteczki sezonowe (S5), `Mask` przejścia (S4). **RN-R:** `interpolateColor`, sprężyny.
  **GH3:** `useFlingGesture`. **Art:** jabłonie są. **Uczy:** pory roku, zmiany w przyrodzie. **Nakład:** M.

### E13. Części ciała / Body parts
- **Mechanika:** Edyta stoi z lupą, pokazujemy „oko”, „nos”, „ucho”, „usta”, „dłoń”, „stopa”, „brzuszek”, „kolano”, „włosy”: 9 dużych
  obrazków-części ułożonych w dużą buźkę/postać z miękkim kształtem (Skia path), dziecko dotyka lub przeciąga części na
  sylwetkę dziecka; każda mówi swoje słowo. Piosenka „głowa, ramiona” (tylko dźwięk cichy, bez nacisku).
- **Skia:** sylwetka (S9), kontur do dopasowania. **RN-R:** sprężyny. **GH3:** `usePanGesture`.
- **Art:** `oko`, `nos`, `ucho`, `usta`, `dlon`, `stopa`, `brzuszek`, `kolano`, `kucyk` (NOWY v3). **Uczy:** nazwy części ciała. **Nakład:** M.

### E14. Co jemy? / What do we eat?
- **Mechanika:** trzy kosze: owoce, warzywa, na słodko (a także nabiał, pieczywo jako dodatkowy poziom). Dziecko sortuje jedzenie (G2).
  Dziecko może „obrać” i „pokroić” rzecz: przytrzymanie (G4) = łagodny przekrój (`pokrojone-jablko`, `przekrojona-cebula`).
  „Od ogrodu na talerz”: marchewka z `veggarden` do `obiad-na-talerzu`.
- **Skia:** soczysty kontur, `ColorMatrix` (S9). **RN-R:** `LinearTransition`, `exiting`, sprężyna. **GH3:** `usePanGesture`, `useLongPressGesture`.
- **Art:** większość jest (54 w jedzeniu); `ziemniak`, `papryka`, `malina`, `brzoskwinia`, `makaron`, `zupa-w-misce`, `jogurt`,
  `sok-w-kartoniku` (NOWY v3). **Uczy:** nazwy jedzenia, grupy, skąd się bierze jedzenie. **Nakład:** M.

### E15. Ubieramy misia / Dress the bear
- **Mechanika:** miś `teddy` stoi na środku; za oknem pogoda (słońce, deszcz, śnieg). Dziecko przeciąga ubrania na misia (G2),
  a Skia pokazuje pogodę: przy deszczu `plaszczyk-przeciwdeszczowy`, `boot`, `umbrella`; przy śniegu `scarf`, `mitten`,
  `ciepla-czapka-dla-misia`; przy słońcu `sunglasses`, `kapelusz-slomkowy`. Brak „złego” zestawu: miś tylko drży albo się grzeje i mówi,
  jak mu jest.
- **Skia:** pogoda (S5), poświata. **RN-R:** `withSpring` przyklejanie (R1), `interpolate`. **GH3:** `usePanGesture`, `useTapGesture`.
- **Art:** większość jest (`ubrania` 46); `spodnie`, `sukienka`, `kurtka` (NOWY v3). **Uczy:** ubrania, pogoda, ciepło/zimno. **Nakład:** M.

### E16. Zawody / Jobs
- **Mechanika:** „Kto pomaga w chorobie?” Postaci zwierząt w uniformach (12), dziecko dopasowuje do nich narzędzie (przeciąga
  stetoskop do doktora, wąż do strażaka). Jedna scena: miasteczko, w którym wszyscy pracują; dotknij postać, a ona pokazuje, co robi.
- **Skia:** miasteczko w tle (S1), ikona narzędzia, cień (S3). **RN-R:** sprężyna, `entering`. **GH3:** `usePanGesture`, `useTapGesture`.
- **Art:** `doktor-mis`, `pies-strazak`, `kot-policjant`, `krolik-piekarz`, `slon-listonosz`, `lis-nauczyciel`, `owieczka-rolnik`,
  `niedzwiedz-budowniczy`, `pingwin-pilot`, `zaba-malarz`, `wydra-kapitan`, `mysz-weterynarz` (NOWY v3), plus `woz-strazacki`,
  `karetka`, `woz-policyjny` (są). **Uczy:** zawody, kto czym się zajmuje. **Nakład:** M.

### E17. Pojazdy / Vehicles
- **Mechanika:** mapa z drogą, torami, rzeką i niebem; dziecko przeciąga pojazd w odpowiednie miejsce (auto na drogę, łódź na wodę,
  samolot w niebo, pociąg na tory); pojazd jedzie po trasie (R7) z dźwiękiem. Uczy też „co jedzie szybko, co wolno”.
- **Skia:** mapa (S1), fale (S6), smuga (S5). **RN-R:** ruch po ścieżce (R5/R7), sprężyny. **GH3:** `usePanGesture`.
- **Art:** 40 pojazdów jest (`pojazdy`). **Uczy:** środki transportu, droga/woda/powietrze. **Nakład:** M.

### E18. Kto tak mówi? / Who says that?
- **Mechanika:** Edyta puszcza dźwięk (`muu`, `miau`, `hau`, `kwa`, `bzz`, `be`, `chrum`, `iha`, `ia`, `kukuryku`, `gru gru`, `hu hu`, `ćwir`,
  `kra`, `pi pi`, `mee`), dziecko pokazuje zwierzę z 3-4 propozycji. Tło: farma z parallaxem (R3). Dla maluchów zwierzę „odpowiada”.
- **Skia:** fale dźwięku (S5, tylko po dotknięciu), poświata (S2). **RN-R:** sekwencja (R2). **GH3:** `useTapGesture`, `useLongPressGesture`
  (powtórz dźwięk). **Art:** wszystkie są. **Uczy:** odgłosy, nazwy zwierząt. **Nakład:** S (klipy odgłosów już w planie).

### E19. Jak się czuję? / How do I feel?
- **Mechanika:** Edyta robi minę (wesoła, smutna, śpiąca, zdziwiona…), dziecko dopasowuje buźkę z 16 `emocje`. Albo odwrotnie:
  wybiera swoją buźkę i Edyta ją „odgrywa”, czasem mocno przesadnie, śmiesznie. Rodzic pyta „A kiedy tak się czujesz?”. Tu nie ma złych
  uczuć: każda buźka jest w porządku, Edyta ją przytula.
- **Skia:** morfing ust i oczu na jednej buźce (`Path` interpolowany, R6), poświata koloru (S2). **RN-R:** `interpolate`, sprężyna.
  **GH3:** `useTapGesture`, `usePanGesture` (suwak „smutny-wesoły”). **Art:** `emocje` jest; `buzia-z-serduszkami`, `glodna-buzia`,
  `wstydliwa-buzia`, `dumna-buzia` (NOWY v3). **Uczy:** nazwy uczuć, empatia. **Nakład:** M.

### E20. Cienie / Shadows
- **Mechanika:** po lewej rzecz, po prawej trzy sylwetki; dziecko przeciąga rzecz do swojej sylwetki (G2); sylwetka wypełnia się
  kolorami. Wyższy poziom: lampka przechyla telefon (`useAnimatedSensor`, R3) i cień rzeczy rośnie/obraca się, jak prawdziwe słońce.
- **Skia:** `ColorMatrix` sylwetka (S9), `Blur` miękki cień (S3), kierunek cienia z czujnika. **RN-R:** `useAnimatedSensor` (R3),
  sprężyna. **GH3:** `usePanGesture`. **Art:** dowolne z biblioteki (zero nowych). **Uczy:** kształt jako cecha, światło i cień. **Nakład:** M.

### E21. Co do pary? / Find the pair
- **Mechanika:** dwie kolumny po 4-6 rzeczy; dziecko łączy palcem (nitka, G2) pary: skarpetka-skarpetka, but-but, rękawiczka-rękawiczka;
  dopasowanie: „który pasuje do tego?” Albo: kto do czego (pies-kość `bone`, kot-mleko, miś-miód `honey`, ptak-`karmnik`, `key`-zamek).
  Nie memory z odwracaniem na czas: karty tylko widać, nic nie znika po czasie.
- **Skia:** nitka jako `Path` z `StrokeCap.round`, poświata (S2). **RN-R:** sprężyny. **GH3:** `usePanGesture`. **Art:** `sock`, `mitten`,
  `shoe`, `boot`, `bone`, `milk`, `honey`, `karmnik` są. **Uczy:** para, dopasowanie, kto do czego. **Nakład:** S.

### E22. Sortowanie / Sorting
- **Mechanika:** 12 rzeczy, 2-3 kosze: sortowanie wg koloru (czerwone/niebieskie), rozmiaru, rodzaju (zwierzęta/jedzenie), „lata/pływa/jedzie”.
  Rodzic i dziecko wybierają zasadę; dziecko przeciąga (G2). Źle włożona rzecz wraca z uśmiechem.
- **Skia:** kosze (S3), poświata przy włożeniu (S2). **RN-R:** `LinearTransition` (R4). **GH3:** `usePanGesture`, `useExclusiveGestures` (przeciągnij
  vs dotknij). **Art:** zero nowych. **Uczy:** kategoryzacja, logiczne myślenie. **Nakład:** S.

---

## 3. Lista brakujących obrazków i dźwięków

**Obrazki:** pełna lista 72 pozycji, w 6 partiach po 12: `docs/art-order-v3.json` (format jak `art-order-v2.json`, plus
pole `_index` z przewidywanymi slugami i priorytetami). Sprawdzone na żywo w `/api/library` (813): żadna pozycja nie jest duplikatem
biblioteki ani `art-order-v2.json`. Skład: 12 pierwszych (priorytet 1) = części ciała + malowanie + palma/baobab/drzwi; reszta: tekstury i materiały, zawody (12 postaci
zwierząt), jedzenie i uczucia, palce i pory dnia, dodatki do scen.

**Wysyłka zamówienia (stan na 2026-12-20):** NIE wysłane. Kolejka v2 (30 pozycji) jest jeszcze nie wysłana (dzienny limit kuratora 10/10,
`/api/admin/generate` wymaga sesji admina Boba). Zamawiać po kolei: v2 batch1 (12), v2 batch2 (18), potem v3 batch1..6, każdą
partię dopiero gdy kolejka do oceny spadnie poniżej 15 (limit kolejki 40). Procedura: Bob w panelu „Generuj”, albo `/api/engine/generate`
z tokenem silnika w limicie dziennym; limitu nie obchodzimy.

**Dźwięki do nagrania/wygenerowania (nie obrazki):** teksty i nowe odgłosy (`mee`, `iha`, `ia`, `kukuryku`, `gru gru`, `ćwir`, `hu hu`, `kra`, `pi pi` już w
`SCENES-PLAN.md`), dodatkowe: słoń (tru-tu cicho), lew (łagodne rrr), małpka (uu-a), dinozaur (rrru), 12 próbek materiałów (tuk drewna,
ding metalu, klink szkła, szelest papieru, boing gumy, stuk kamienia, miękkie wełny/waty/gąbki), 10 nut instrumentów pentatonicznych
(pianino, gitara, trąbka, fletu, cymbałki, harfa, skrzypce, marakasy, bębenek, tamburyn), dzwonek, bąbelki. Jacek po zwolnieniu GPU
(lub generacja na CPU), krótkie (≤ 1,5 s), ciche, zgodne z `SILENT`.

## 4. Priorytety wdrożenia

Skróty: nakład w dniach pracy agenta (S ≈ 0,5, M ≈ 1, L ≈ 2). Zależności: **A** = obrazki NOWE (v2/v3), **Sh** = shadery SkSL (S6 woda, S7 gwiazdy/zorza, S8 faktury),
**Au** = nowe klipy dźwiękowe, **Rn** = nowa/zmieniona mechanika kodu.

| fala | scenariusze | zależności | nakład | uwaga |
|---|---|---|---|---|
| **1: od razu (zero nowych obrazków)** | `playroom`, `farm`, `orchard`, `pond`, `meadow`, `forest`, `mountains`, `bedroom` (bez kołderki: kot za `kamien`), `spring`, `winter`, `autumn`; E04, E09, E18, E19, E20, E21, E22 | Sh: S6 | ~9 dni | najszybsza treść: sceny i zabawy czysto z biblioteki; wiele reaguje parallaxem R3 |
| **2: nowe sceny w całości z biblioteki** | `zoo`, `babies`, `space`, `dinopark`, `musicroom`, `arctic`, `nightforest`, `bugs`, `picnic`, `christmas`, `castle` | A (kryjówki v2: `krzak-do-chowania`, `wysoka-trawa`, `pien-drzewa`), Sh: S7, Au instrumenty | ~14 dni | najwięcej nowego widoku za najmniejszy koszt obrazków |
| **3: zabawy na istniejących zasobach** | E01 (kredki), E03 (tęcza), E07 (kształty), E11 (pory dnia), E12 (pory roku), E15 (misio), E17 (pojazdy), E14 (jedzenie), E06 (pociąg), E02 (mieszanie) | A: `paleta-malarska`, `pedzel` (v3 batch1), Sh: S10, S11 | ~8 dni | kolory i liczby: rdzeń edukacyjny |
| **4: wymaga obrazków v2** | `kitchen`, `bathroom`, `barn`, `harbour`, `rainy`, `beach`, `underwater`, `veggarden`, `street`, `playground`, `fruitshop`, `park`, `birthday` (pełne) | A: v2 batch1, batch2 | ~12 dni | wcześniej mają wersje „bez nowych” z zastępnikami |
| **5: wymaga obrazków v3 (flagowe edukacyjne)** | E13 (ciało), E05/E06 (palce), E08 (tekstury i materiały), E10 (przeciwieństwa), E16 (zawody), `construction` | A: v3 batch1, batch2, batch3, batch5, Sh: S8, Au materiały, H | ~12 dni | najlepsze pokazy Skia (E08), warto zrobić na końcu, gdy obrazki są |

Kolejność obrazków: v2 batch1 (krzak, trawa, pień, Edyta) → v3 batch1 (ciało, malowanie, palma, drzwi) → v2 batch2 → v3 batch2 (materiały)
→ v3 batch3 (zawody) → v3 batch4 (jedzenie i uczucia) → v3 batch5 → v3 batch6. Razem ok. 60 dni pracy agenta na pełny zakres, z czego fala 1+2 (~23 dni) daje
23 sceny i 7 zabaw w całości bez żadnych nowych obrazków.

Cel „8 godzin zabawy” z `DESIGN.md` jest spełniony po fali 1+2 (≈ 18 scen × ok. 10 min × kilka trybów + 7 zabaw). Licznik czasu nie istnieje w
aplikacji; to tylko cel treści.
