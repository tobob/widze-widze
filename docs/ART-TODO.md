# Obrazki z Pastelek: stan i zamówienia

Zasada: obrazki tylko z Pastelek (`npm run sync-art`), brakujące zamawiamy w Pastelkach, nie rysujemy w aplikacji.
Stan na 2026-12-20, sprawdzony na żywo w `https://pastelki.club/api/library` (813 pozycji). Plan scen i lista rzeczy na
scenę: `SCENES-PLAN.md`.

Zamówienie v4 (2026-12-20, braki z 29 nowych scen: szafa, umywalka, kuchenka, akwarium, leżak, skrzynia ze skarbem, znak drogowy, kozica, świerk, paproć, planety, kwiaty łąkowe itd., 43 pozycje, pole `_scenes` = do której sceny pasują): `art-order-v4.json`. Nie wysłane, czeka na zatwierdzenie Boba.

## Jak zamawiać (jak to przewidują Pastelki)

- Zlecenie rysunku = `POST /api/admin/generate` (panel admina, zakładka „Generuj”) z listą `{name, name_en, category, brief}`;
  kategorie z `config.CATEGORIES` (`zwierzeta`, `dom`, `jedzenie`, `natura`, `domki`, `pojazdy`, `morze`…). Slug nadawany jest
  z polskiej nazwy. Rysuje Mac (claude CLI, subskrypcja Boba), potem Bob ocenia swipe'em (prawo = publikacja). Kolejka do oceny
  ma limit 40, więc wysyłać partiami.
- Gotowa lista do wklejenia/wysłania: **`docs/art-order.json`** (pole `subjects`, 23 pozycji). **Nie wysłana** (to koszt
  rysowania Claude i czas Boba przy ocenie), czeka na decyzję Boba. Po publikacji: `studio sync-art widze-widze`, dopisanie
  rzeczy w `src/game/items.ts`, potem `npm run check-game`.
- Atrybuty (kolor, kształt, odgłos) każdej nowej rzeczy są w `SCENES-PLAN.md`; po publikacji obejrzeć obrazek, czy kolor główny
  i kształt się zgadzają, zanim trafią do tagów.

## Stan pozycji z pierwszej listy

| pozycja | stan | uwagi |
|---|---|---|
| 33 obrazki z `src/game/items.ts` | jest | wszystkie w bibliotece (sprawdzone) |
| koń (iha) | jest | `horse`, `zrebaczek`, `buzka-konia` |
| kaczka z kaczuszkami | jest | `rodzinka-kaczek`, `duckling`, `kaczuszka-z-mama` |
| kogut (kukuryku) | jest | `kogut` |
| osioł (ia) | jest | `osiolek`, `buzka-osiolka` |
| koza (mee) | jest częściowo | `kozlatko` (koźlę), `buzka-kozki`; dorosła koza całym ciałem: opcjonalnie, nie blokuje |
| gołąb (gru gru) | jest | `golab` |
| kot śpiący (wariant reakcji) | jest | `kot-drzemie` |
| pies szczekający (wariant) | opcjonalnie | wystarczy `dog` z reakcją w kodzie |
| trójkątna rzecz | jest + brak | jest: `namiot`, `party-hat`, `sople`, `osniezony-szczyt`; brak: kawałek pizzy, kawałek arbuza |
| kwadratowe okno | brak | `kwadratowe-okno` (jest tylko `okno-zima`) |
| serce, gwiazdka w kilku kolorach | jest | `heart-toy`, `strawberry`, `star`, `rozgwiazda`, `gwiazda-*`, `fajerwerk`, `papierowa-korona` |
| biała rzecz | jest | `cloud`, `snowman`, `egg`, `kalafior`, `iglo` |
| czarna rzecz | jest | `crow`, `kos`, `pingwin`, `orka`, `sunglasses` |
| fioletowa i różowa w każdej scenie | jest | `krokus`, `grapes`, `plum`, `meduza`; różowych bardzo dużo |
| pary duży/mały | nie wymaga obrazków | ten sam slug wstawiony dwa razy w scenie (rozmiar w danych sceny) |
| tła scen (fale, piasek, księżyc, gwiazdy) | jest | `fala`, `sea`, `moon`, `star`, `tree`; tło sceny to nadal Skia |

## Do zamówienia (23 pozycji, stan: brak, zamówione: 0)

| slug (przewidywany) | nazwa pl / en | kategoria | kolor | kształt | opis (brief) | stan |
|---|---|---|---|---|---|---|
| `edyta-z-lupa` | Edyta z lupą / Edyta the sheep with a magnifying glass | zwierzeta | white | - | owieczka Edyta (jak obrazek sheep, biała, kremowa pyszczek) patrzy przez dużą lupę, uśmiech, pk-* części na lupę, głowę i uszy | brak |
| `edyta-macha` | Edyta macha / Edyta the sheep waving | zwierzeta | white | - | ta sama owieczka Edyta stoi i macha kopytkiem na pożegnanie, uśmiech | brak |
| `edyta-ziewa` | Edyta ziewa / Edyta the sheep yawning | zwierzeta | white | - | ta sama owieczka Edyta ziewa, oczy przymknięte, mała chmurka snu; do sceny „zasypia” | brak |
| `edyta-spi` | Edyta śpi / Edyta the sheep asleep | zwierzeta | white | - | ta sama owieczka Edyta śpi zwinięta w kłębek, oczy zamknięte, spokojna | brak |
| `raczka-wskazujaca` | Rączka wskazująca / pointing hand | dom | brown | - | dziecięca rączka z wyciągniętym palcem wskazującym (jak podpowiedź dotknięcia), ciepły beż, bez rękawa, 100x100 | brak |
| `kwadratowe-okno` | Kwadratowe okno / square window | dom | brown | square | kwadratowe okno z firanką i parapetem, widać błękitne niebo, drewniana brązowa ramka | brak |
| `kawalek-pizzy` | Kawałek pizzy / slice of pizza | jedzenie | yellow | triangle | trójkątny kawałek pizzy z serem i jedną oliwką, żółty, wyraźny trójkąt | brak |
| `kawalek-arbuza` | Kawałek arbuza / slice of watermelon | jedzenie | red | triangle | trójkątny klin arbuza: czerwony miąższ, zielona skórka, czarne pestki | brak |
| `garnek` | Garnek / cooking pot | dom | blue | round | garnek z pokrywką i dwoma uszkami, niebieski, para w kształcie serduszka | brak |
| `czajnik` | Czajnik / kettle | dom | red | - | czajnik z dzióbkiem i gwizdkiem, czerwony, lekka para | brak |
| `wanna-z-piana` | Wanna z pianą / bathtub with bubbles | dom | white | - | biała wanna na łapkach z pianą i bańkami mydlanymi, bez dziecka | brak |
| `kolderka-w-kratke` | Kołderka w kratkę / patchwork blanket | dom | pink | square | złożona kołderka w kolorowe kwadraty, do chowania rzeczy pod spodem (scena: ukryte) | brak |
| `drabina` | Drabina / ladder | dom | brown | - | drewniana drabina z kilkoma szczeblami, brązowa | brak |
| `taczka` | Taczka / wheelbarrow | dom | red | - | mała czerwona taczka z jedną kolorową kupką siana albo jabłek | brak |
| `konewka` | Konewka / watering can | dom | green | - | zielona konewka z kropelkami wody | brak |
| `strach-na-wroble` | Strach na wróble / friendly scarecrow | dom | brown | - | przyjazny strach na wróble w kapeluszu z łatką, uśmiechnięty, wcale nie straszny, wróbelek na ramieniu | brak |
| `orzel` | Orzeł / eagle | zwierzeta | brown | - | przyjazny orzeł z rozpostartymi skrzydłami, brązowy z białą głową | brak |
| `parasol-plazowy` | Parasol plażowy / beach umbrella | dom | red | triangle | duży parasol plażowy w czerwono-białe paski wbity w piasek | brak |
| `boja` | Boja / buoy | domki | red | round | czerwono-biała boja na falach, pływa | brak |
| `kaluza` | Kałuża / puddle | natura | blue | round | błękitna kałuża z kółkami na wodzie i odbiciem chmurki, kropla spada | brak |
| `sygnalizacja-swietlna` | Sygnalizacja świetlna / traffic light | pojazdy | red | - | pionowa sygnalizacja z trzema kolorowymi światłami: czerwone, żółte, zielone, na szarym słupku | brak |
| `fontanna` | Fontanna / fountain | domki | blue | round | niska parkowa fontanna z tryskającą wodą i kropelkami, jasnoniebieska | brak |
| `trzcina` | Trzcina / reeds | natura | green | - | kępa trzcin z brązowymi kolbami, nad wodą | brak |

Grupy: **Edyta** (4 pozycje: z lupą, macha, ziewa, śpi; z lupą = ikona, przewodnik i zagadka; macha/ziewa/śpi = koniec rundy
i scena „zasypia”, ta sama owieczka co `sheep`, części `pk-*` do animacji); **rączka wskazująca** (zamiast rysowanej w kodzie);
**do scen** (pozostałe, każda użyta w 1–2 scenach, patrz `SCENES-PLAN.md`).

Kolejność, gdy Bob zwolni zamówienie: najpierw Edyta + rączka (ikona, splash, przewodnik), potem rzeczy do scen etapu 3.

## Sceny

24 sceny po 10–14 rzeczy: `SCENES-PLAN.md`. Z 229 różnych obrazków użytych w planie brakuje tylko pozycji z tabeli wyżej.
Zanim scena dostanie `ready: true`, `npm run check-game` musi być zielony.

## Aktualizacja 2026-12-20: feedback Boba (całe zwierzęta, krzaki do chowania)

Stan sprawdzony na żywo w `/api/library` (813 pozycji). **Zamówienie NIE wysłane**: `POST /api/engine/generate` zwraca limit
(kurator dziś 10/10, pozostało 0), a `POST /api/admin/generate` wymaga sesji admina Boba (ciasteczko). Gotowa lista:
**`art-order-v2.json`** (batch1 = 12 pozycji, batch2 = 18). Wysłać w panelu „Generuj” (wkleić `batch1`) albo od jutra
`POST /api/engine/generate` z tokenem silnika; potem batch2, gdy kolejka do oceny spadnie poniżej 40.

| zwierzę z `items.ts` | w bibliotece dziś | pełne ciało? | co użyć |
|---|---|---|---|
| cow | `cow` (buzki) | tylko głowa | **podmienić na `krowa`** (zwierzeta, cała, jest) |
| lamb | `lamb` (maluchy) | głowa + kępa wełny | zamówione: Owieczka cała (slug `owieczka-cala`) |
| pig | `pig` (zwierzeta) | tylko buźka | **`prosiaczek`** (cały, jest) albo zamówiona Świnka cała (`swinka-cala`) |
| dog, horse, duck, hen, frog, hedgehog, teddy, bee, butterfly, ladybug, snail, cat | jest | tak (cat: siedzi, całe) | bez zmian |
| kogut, osiolek | jest | tak | bez zmian |
| koza dorosła | tylko `kozlatko`, `buzka-kozki` | koźlę całe | zamówiona: Koza (`koza`) |
| sheep | `sheep` | głowa + wełna | Edyta (zamówiona), tymczasem `owieczka-po-strzyzeniu` |

Kryjówki: są `kepka-trawy` (cienka), `krzak-z-czerwonymi-owocami` (goły), `kamien`. Zamówione: `krzak-do-chowania`, `zywoplot`,
`wysoka-trawa`, `pien-drzewa` (półprzezroczystość robi kod: wnętrza jasne, kontur zostaje). Stan: **zamówione w pliku, czeka na
wysłanie**; po swipe'ie Boba: `studio sync-art widze-widze`.

Sluggi do podmiany w `items.ts` po publikacji: `cow`→`krowa` (od razu), `pig`→`prosiaczek` (od razu), `lamb`→`owieczka-cala`,
`sheep`→Edyta (`edyta-*`), nowe: `koza`, `swinka-cala`, `krzak-do-chowania`, `zywoplot`, `wysoka-trawa`, `pien-drzewa`.
Sluggi nadaje serwer z polskiej nazwy, sprawdzić po wysłaniu.
