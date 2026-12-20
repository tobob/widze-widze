# Plan scen: 24 sceny po 10–14 rzeczy

Stan: 2026-12-20, etap 3 z `DESIGN.md`. Plan do przeglądu Bobem/centrali; kod scen (`src/game/scenes.ts`, `items.ts`) powstaje osobno.

## Jak czytać

- **slug** = identyfikator obrazka w bibliotece Pastelek. Pogrubione `NOWY` = obrazka jeszcze nie ma (zlecenie: `docs/art-order.json`, lista w `ART-TODO.md`); slug nowego to przewidywany slug z polskiej nazwy.
- **kolory / kształt / odgłos** = czym rzecz jest jednoznacznie (tylko to, co oczywiste na obrazku). Kolory i kształty trzeba potwierdzić okiem po `sync-art` (nie widziałem rysunków, tylko kolor główny z biblioteki).
- **rozmiar:** `duży` / `mały` = rzecz stoi w scenie jako para tej samej rzeczy w dwóch rozmiarach (ten sam slug wstawiony dwa razy, bez nowego obrazka); `-` = zwykły rozmiar.
- **ukryte:** `tak` = rzecz schowana (za krzakiem, w pudełku, pod kocykiem), widać kawałek; do trybu „Ukryte w scenie” (2–3 na scenę).
- Odgłosy: do dzisiejszych (muu, be, miau, hau, kwa, ko ko, chrum, bzz, kum kum) dochodzą: **mee** (koza), **iha** (koń), **ia** (osioł), **kukuryku** (kogut), **gru gru** (gołąb), **ćwir** (ptaszek), **hu hu** (sowa), **kra** (wrona, mewa), **pi pi** (kurczątko). Każdy to nowy klip cechy w głosie Edyty (pl/en) i wpis `SoundId` w kodzie.
- Szary nie jest kolorem zagadek (poza listą 10 kolorów), więc rzeczy szare mają tylko odgłos/kształt.
- Kolory zagadek: dobieraj tak, by w scenie na dany kolor odpowiadały 1–3 rzeczy (generator i tak odrzuca niejednoznaczne). Podsumowanie pod każdą sceną pokazuje, które kolory/odgłosy dają zagadkę.

## Światy i sceny

### Dom

#### `playroom`: Pokój zabaw (jest w kodzie (szkielet))

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `lamp` | lamp | orange | - | - | - | nie |
| 2 | `clock` | clock | blue | round | - | mały | nie |
| 3 | `balloon` | balloon | red | round | - | - | nie |
| 4 | `teddy` | teddy bear | brown | - | - | duży | nie |
| 5 | `car` | car | red | - | - | - | nie |
| 6 | `book` | book | green | square | - | - | nie |
| 7 | `ball` | ball | blue | round | - | - | nie |
| 8 | `block` | toy block | blue | square | - | mały | nie |
| 9 | `heart-toy` | heart | pink | heart | - | - | nie |
| 10 | `star` | star | yellow | star | - | mały | nie |
| 11 | `party-hat` | party hat | blue | triangle | - | - | nie |
| 12 | `kitten` | kitten | grey | - | miau | - | tak |
| 13 | `kolyska` | cradle | yellow | - | - | - | tak |

Rzeczy: 13, ukryte: 2. Kolory (blue×4, brown×1, green×1, orange×1, pink×1, red×2, yellow×2); dobre zagadki koloru: orange, red, brown, green, pink, yellow. Odgłosy: meow×1. Kształty: heart×1, round×3, square×2, star×1, triangle×1.

#### `kitchen`: Kuchnia

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `stol` | table | brown | square | - | duży | nie |
| 2 | `lodowka` | fridge | green | square | - | duży | nie |
| 3 | **NOWY** `garnek` | cooking pot | blue | round | - | - | nie |
| 4 | **NOWY** `czajnik` | kettle | red | - | - | mały | nie |
| 5 | `cup` | cup | red | - | - | mały | nie |
| 6 | `talerz` | plate | white | round | - | - | nie |
| 7 | `szklanka` | glass | blue | - | - | - | nie |
| 8 | `apple` | apple | red | round | - | - | nie |
| 9 | `banana` | banana | yellow | - | - | - | nie |
| 10 | `bread` | bread | brown | - | - | - | nie |
| 11 | `egg` | egg | white | round | - | - | nie |
| 12 | `milk` | milk | white | square | - | - | nie |
| 13 | `cheese` | cheese | yellow | triangle | - | - | tak |
| 14 | `cat` | cat | orange | - | miau | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×2, brown×2, green×1, orange×1, red×3, white×3, yellow×2); dobre zagadki koloru: brown, green, blue, red, white, yellow, orange. Odgłosy: meow×1. Kształty: round×4, square×3, triangle×1.

#### `bathroom`: Łazienka z kąpielą

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | **NOWY** `wanna-z-piana` | bathtub with bubbles | white | - | - | duży | nie |
| 2 | `gumowa-kaczuszka` | rubber duck | yellow | - | kwa | - | nie |
| 3 | `soap` | soap | pink | square | - | - | nie |
| 4 | `toothbrush` | toothbrush | blue | - | - | - | nie |
| 5 | `zolty-recznik` | towel | yellow | square | - | duży | nie |
| 6 | `mydelniczka-z-bankami` | soap dish with bubbles | pink | - | - | - | nie |
| 7 | `banka` | soap bubble | blue | round | - | - | nie |
| 8 | `nocnik` | potty | blue | - | - | - | nie |
| 9 | `szczoteczka-do-wlosow` | hairbrush | pink | - | - | - | nie |
| 10 | `termometr` | thermometer | red | - | - | mały | nie |
| 11 | `kapibara-w-kapieli` | capybara in the bath | blue | - | - | - | tak |
| 12 | `zolty-kubeczek-z-kaczuszka` | duck bath toy cup | yellow | - | - | mały | tak |

Rzeczy: 12, ukryte: 2. Kolory (blue×4, pink×3, red×1, white×1, yellow×3); dobre zagadki koloru: white, yellow, pink, red. Odgłosy: quack×1. Kształty: round×1, square×2.

#### `bedroom`: Sypialnia wieczorem

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `bed` | bed | blue | - | - | duży | nie |
| 2 | `pillow` | pillow | white | square | - | - | nie |
| 3 | `lamp` | lamp | orange | - | - | mały | nie |
| 4 | `clock` | clock | blue | round | - | mały | nie |
| 5 | `moon` | moon | yellow | - | - | - | nie |
| 6 | `star` | star | yellow | star | - | mały | nie |
| 7 | **NOWY** `kwadratowe-okno` | square window | brown | square | - | - | nie |
| 8 | `teddy` | teddy bear | brown | - | - | duży | nie |
| 9 | `book` | book | green | square | - | - | nie |
| 10 | `pizama` | pyjamas | blue | - | - | - | nie |
| 11 | `kapcie` | slippers | pink | - | - | - | nie |
| 12 | **NOWY** `kolderka-w-kratke` | patchwork blanket | pink | square | - | - | tak |
| 13 | `cat` | cat | orange | - | miau | - | tak |
| 14 | `kot-drzemie` | napping cat | orange | - | miau | - | nie |

Rzeczy: 14, ukryte: 2. Kolory (blue×3, brown×2, green×1, orange×3, pink×2, white×1, yellow×2); dobre zagadki koloru: blue, white, orange, yellow, brown, green, pink. Odgłosy: meow×2. Kształty: round×1, square×4, star×1.

### Wieś

#### `farm`: Podwórko (jest w kodzie (grywalna))

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `sun` | sun | yellow | round | - | - | nie |
| 2 | `tree` | tree | green | - | - | duży | nie |
| 3 | `barn` | barn | red | - | square | duży | nie |
| 4 | `traktor` | tractor | red | - | - | - | nie |
| 5 | `cow` | cow | black, white | - | muu | - | nie |
| 6 | `lamb` | lamb | white | - | be | - | nie |
| 7 | `pig` | pig | pink | - | chrum | - | nie |
| 8 | `dog` | dog | brown | - | hau | - | nie |
| 9 | `cat` | cat | orange | - | miau | - | nie |
| 10 | `hen` | hen | brown | - | ko ko | - | tak |
| 11 | `duck` | duck | yellow | - | kwa | mały | nie |
| 12 | `kogut` | rooster | red, orange | - | kukuryku | - | tak |

Rzeczy: 12, ukryte: 2. Kolory (black×1, brown×2, green×1, orange×2, pink×1, red×3, white×2, yellow×2); dobre zagadki koloru: yellow, green, red, black, white, pink, brown, orange. Odgłosy: baa×1, cluck×1, doodle×1, meow×1, moo×1, oink×1, quack×1, square×1, woof×1. Kształty: round×1.

#### `barn`: Obora

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `hay` | hay | yellow | - | - | duży | nie |
| 2 | `krowa` | cow | white, brown | - | muu | duży | nie |
| 3 | `horse` | horse | brown | - | iha | - | nie |
| 4 | `osiolek` | donkey | grey | - | ia | - | nie |
| 5 | `kozlatko` | kid goat | white | - | mee | - | nie |
| 6 | `pig` | pig | pink | - | chrum | - | nie |
| 7 | `hen` | hen | brown | - | ko ko | mały | nie |
| 8 | `kogut` | rooster | red, orange | - | kukuryku | - | nie |
| 9 | `koszyk-z-jajkami` | basket of eggs | brown | - | - | - | nie |
| 10 | `bucket` | bucket | red | - | - | - | nie |
| 11 | **NOWY** `drabina` | ladder | brown | - | - | - | nie |
| 12 | **NOWY** `taczka` | wheelbarrow | red | - | - | mały | nie |
| 13 | `cielatko` | calf | white | - | muu | - | tak |
| 14 | `kitten` | kitten | grey | - | miau | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (brown×5, orange×1, pink×1, red×3, white×3, yellow×1); dobre zagadki koloru: yellow, white, pink, red, orange. Odgłosy: cluck×1, doodle×1, heehaw×1, maa×1, meow×1, moo×2, neigh×1, oink×1. Kształty: -.

#### `orchard`: Sad

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `jablon-latem` | apple tree in summer | green, red | - | - | duży | nie |
| 2 | `jablon-wiosna` | apple tree in spring | green, white | - | - | duży | nie |
| 3 | `apple` | apple | red | round | - | duży | nie |
| 4 | `apple` | apple | red | round | - | mały | nie |
| 5 | `pear` | pear | green | - | - | - | nie |
| 6 | `plum` | plum | purple | round | - | - | nie |
| 7 | `cherry` | cherries | red | round | - | - | nie |
| 8 | `koszyk` | basket | brown | - | - | - | nie |
| 9 | **NOWY** `drabina` | ladder | brown | - | - | - | nie |
| 10 | `kos` | blackbird | black | - | ćwir | - | nie |
| 11 | `ladybug` | ladybug | red | round | - | - | nie |
| 12 | `bee` | bee | yellow | - | bzz | - | nie |
| 13 | `hedgehog` | hedgehog | brown | - | - | - | tak |
| 14 | `squirrel` | squirrel | brown | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (black×1, brown×4, green×3, purple×1, red×5, white×1, yellow×1); dobre zagadki koloru: green, white, purple, black, yellow. Odgłosy: bzz×1, tweet×1. Kształty: round×5.

#### `pond`: Staw z kaczkami

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `pond` | pond | blue | round | - | duży | nie |
| 2 | `kaczka-na-stawie` | duck on a pond | yellow | - | kwa | - | nie |
| 3 | `rodzinka-kaczek` | duck family | yellow | - | kwa | duży | nie |
| 4 | `duckling` | duckling | yellow | - | kwa | mały | nie |
| 5 | `labedz` | swan | white | - | - | - | nie |
| 6 | `zaba-na-lisciu-lilii` | frog on a lily pad | green | - | kum kum | - | nie |
| 7 | `kijanka` | tadpole | green | - | - | mały | nie |
| 8 | `wazka` | dragonfly | blue | - | - | - | nie |
| 9 | **NOWY** `trzcina` | reeds | green | - | - | - | nie |
| 10 | `most` | bridge | brown | - | - | - | nie |
| 11 | `lawka` | bench | brown | - | - | - | nie |
| 12 | `bocian` | stork | white | - | - | - | nie |
| 13 | `fish` | fish | blue | - | - | - | tak |
| 14 | `turtle` | turtle | green | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×3, brown×2, green×4, white×2, yellow×3); dobre zagadki koloru: blue, yellow, white, brown. Odgłosy: quack×3, ribbit×1. Kształty: round×1.

### Natura

#### `meadow`: Łąka (w kodzie jako „Ogród” (garden, szkielet): przemianować)

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `sun` | sun | yellow | round | - | - | nie |
| 2 | `cloud` | cloud | white | - | - | - | nie |
| 3 | `rainbow` | rainbow | red, yellow, blue, green | - | - | duży | nie |
| 4 | `stokrotka` | daisy | white | - | - | - | nie |
| 5 | `tulipan` | tulip | red | - | - | - | nie |
| 6 | `dmuchawiec` | dandelion clock | white | round | - | - | nie |
| 7 | `motyl-na-kwiatku` | butterfly on a flower | blue | - | - | - | nie |
| 8 | `bee` | bee | yellow | - | bzz | - | nie |
| 9 | `ladybug` | ladybug | red | round | - | mały | nie |
| 10 | `konik-polny` | grasshopper | green | - | - | - | nie |
| 11 | `kroliczek` | baby bunny | white | - | - | duży | nie |
| 12 | `snail` | snail | orange | - | - | mały | nie |
| 13 | `mushroom` | mushroom | brown | - | - | - | tak |
| 14 | `zajac` | hare | brown | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×2, brown×2, green×2, orange×1, red×3, white×4, yellow×3); dobre zagadki koloru: yellow, red, blue, green, orange, brown. Odgłosy: bzz×1. Kształty: round×3.

#### `forest`: Las

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `tree` | tree | green | - | - | duży | nie |
| 2 | `tree` | tree | green | - | - | mały | nie |
| 3 | `jelen` | deer | brown | - | - | duży | nie |
| 4 | `squirrel` | squirrel | brown | - | - | - | nie |
| 5 | `hedgehog` | hedgehog | brown | - | - | mały | nie |
| 6 | `fox` | fox | orange | - | - | - | nie |
| 7 | `owl` | owl | brown | - | hu hu | - | nie |
| 8 | `muchomor` | fly agaric | red, white | round | - | - | nie |
| 9 | `acorn` | acorn | brown | - | - | mały | nie |
| 10 | `kasztan` | chestnut | brown | - | - | - | nie |
| 11 | `sarna` | roe deer | brown | - | - | - | tak |
| 12 | `dzieciol` | woodpecker | blue, red | - | ćwir | - | tak |
| 13 | `kret` | mole | grey | - | - | - | tak |

Rzeczy: 13, ukryte: 3. Kolory (blue×1, brown×7, green×2, orange×1, red×2, white×1); dobre zagadki koloru: green, orange, red, white, blue. Odgłosy: hoot×1, tweet×1. Kształty: round×1.

#### `mountains`: Góry

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `osniezony-szczyt` | snowy mountain peak | white, grey | triangle | - | duży | nie |
| 2 | `sun` | sun | yellow | round | - | - | nie |
| 3 | `cloud` | cloud | white | - | - | - | nie |
| 4 | **NOWY** `orzel` | eagle | brown | - | - | - | nie |
| 5 | `bacowka` | shepherd’s hut | brown | triangle | - | - | nie |
| 6 | `baca` | shepherd | brown | - | - | - | nie |
| 7 | `sheep` | sheep | white | - | be | duży | nie |
| 8 | `lamb` | lamb | white | - | be | mały | nie |
| 9 | `kozlatko` | kid goat | white | - | mee | - | nie |
| 10 | `swistak` | marmot | brown | - | - | mały | nie |
| 11 | `namiot` | tent | pink | triangle | - | - | nie |
| 12 | `kamien` | stone | grey | round | - | - | nie |
| 13 | `krokus` | crocus | purple | - | - | - | tak |
| 14 | `kolejka-linowa` | cable car | red | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (brown×4, pink×1, purple×1, red×1, white×5, yellow×1); dobre zagadki koloru: yellow, pink, purple, red. Odgłosy: baa×2, maa×1. Kształty: round×2, triangle×3.

#### `veggarden`: Ogród warzywny

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `carrot` | carrot | orange | triangle | - | - | nie |
| 2 | `tomato` | tomato | red | round | - | - | nie |
| 3 | `ogorek` | cucumber | green | - | - | - | nie |
| 4 | `pumpkin` | pumpkin | orange | round | - | duży | nie |
| 5 | `kapusta` | cabbage | green | round | - | - | nie |
| 6 | `brokul` | broccoli | green | - | - | mały | nie |
| 7 | `kalafior` | cauliflower | white | - | - | - | nie |
| 8 | `corn` | corn | yellow | - | - | - | nie |
| 9 | `grabie` | rake | green | - | - | - | nie |
| 10 | **NOWY** `konewka` | watering can | green | - | - | - | nie |
| 11 | **NOWY** `strach-na-wroble` | friendly scarecrow | brown | - | - | duży | nie |
| 12 | `szklarnia` | greenhouse | blue | square | - | - | nie |
| 13 | `snail` | snail | orange | - | - | - | tak |
| 14 | `kret` | mole | grey | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×1, brown×1, green×5, orange×3, red×1, white×1, yellow×1); dobre zagadki koloru: orange, red, white, yellow, brown, blue. Odgłosy: -. Kształty: round×3, square×1, triangle×1.

### Woda

#### `beach`: Plaża

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `sun` | sun | yellow | round | - | - | nie |
| 2 | `sea` | sea | blue | - | - | - | nie |
| 3 | `fala` | wave | blue | - | - | - | nie |
| 4 | `zamek-z-piasku` | sandcastle | yellow | - | - | duży | nie |
| 5 | `bucket` | bucket | red | - | - | mały | nie |
| 6 | `shovel` | shovel | blue | - | - | - | nie |
| 7 | `krab` | crab | red | - | - | - | tak |
| 8 | `rozgwiazda` | starfish | orange | star | - | mały | nie |
| 9 | `muszelka` | seashell | pink | - | - | - | nie |
| 10 | `pilka-plazowa` | beach ball | pink, blue | - | - | - | nie |
| 11 | `dmuchane-kolko-do-plywania` | swim ring | pink | round | - | - | nie |
| 12 | **NOWY** `parasol-plazowy` | beach umbrella | red | triangle | - | duży | nie |
| 13 | `mewa` | seagull | white | - | kra | - | nie |
| 14 | `rak-pustelnik` | hermit crab | red | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×4, orange×1, pink×3, red×4, white×1, yellow×2); dobre zagadki koloru: yellow, orange, pink, white. Odgłosy: caw×1. Kształty: round×2, star×1, triangle×1.

#### `underwater`: Pod wodą

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `rybka-blazenek` | clownfish | orange | - | - | - | nie |
| 2 | `zolw-morski` | sea turtle | green | - | - | duży | nie |
| 3 | `delfinek-skaczacy` | jumping dolphin | blue | - | - | - | nie |
| 4 | `meduza` | jellyfish | purple | - | - | - | nie |
| 5 | `rozgwiazda` | starfish | orange | star | - | - | nie |
| 6 | `konik-morski` | seahorse | orange | - | - | mały | nie |
| 7 | `octopus` | octopus | purple | - | - | - | nie |
| 8 | `wodorosty` | seaweed | green | - | - | - | nie |
| 9 | `koralowiec` | coral | pink | - | - | - | nie |
| 10 | `rekin` | shark | blue | - | - | duży | nie |
| 11 | `krab` | crab | red | - | - | - | nie |
| 12 | `banka` | soap bubble | blue | round | - | mały | nie |
| 13 | `malz-z-perla` | clam with a pearl | pink | round | - | - | tak |
| 14 | `kotwica` | anchor | blue | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×4, green×2, orange×3, pink×2, purple×2, red×1); dobre zagadki koloru: orange, green, purple, pink, red. Odgłosy: -. Kształty: round×2, star×1.

#### `harbour`: Port z łódkami

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `kuter-rybacki` | fishing boat | blue | - | - | duży | nie |
| 2 | `statek` | ship | blue | - | - | duży | nie |
| 3 | `latarnia-morska` | lighthouse | red, white | - | - | duży | nie |
| 4 | **NOWY** `boja` | buoy | red | round | - | - | nie |
| 5 | `kotwica` | anchor | blue | - | - | - | nie |
| 6 | `mewa` | seagull | white | - | kra | - | nie |
| 7 | `boat` | boat | blue | - | - | mały | nie |
| 8 | `kajak` | kayak | orange | - | - | - | nie |
| 9 | `dzwig` | crane | yellow | - | - | - | nie |
| 10 | `szczeniak-w-lodce` | puppy in a boat | blue | - | - | - | nie |
| 11 | `whale` | whale | blue | - | - | - | tak |
| 12 | `zolta-lodz-podwodna` | yellow submarine | yellow | - | - | - | tak |
| 13 | `fish` | fish | blue | - | - | - | tak |

Rzeczy: 13, ukryte: 3. Kolory (blue×7, orange×1, red×2, white×2, yellow×2); dobre zagadki koloru: red, white, orange, yellow. Odgłosy: caw×1. Kształty: round×1.

#### `rainy`: Deszczowy dzień z kałużami

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `smutna-chmurka` | sad cloud | grey | - | - | - | nie |
| 2 | `raindrop` | raindrop | blue | - | - | - | nie |
| 3 | `umbrella` | umbrella | red | - | - | duży | nie |
| 4 | `umbrella` | umbrella | red | - | - | mały | nie |
| 5 | `boot` | rain boot | yellow | - | - | - | nie |
| 6 | **NOWY** `kaluza` | puddle | blue | round | - | duży | nie |
| 7 | `plaszczyk-przeciwdeszczowy` | raincoat | yellow | - | - | - | nie |
| 8 | `zaba-z-parasolka` | frog with an umbrella | green | - | kum kum | - | nie |
| 9 | `snail` | snail | orange | - | - | - | tak |
| 10 | `duck` | duck | yellow | - | kwa | - | nie |
| 11 | `dog` | dog | brown | - | hau | - | nie |
| 12 | `sztormiak-zolty-z-kapturem` | hooded raincoat | yellow | - | - | - | nie |
| 13 | `rainbow` | rainbow | red, yellow, blue, green | - | - | - | tak |

Rzeczy: 13, ukryte: 2. Kolory (blue×3, brown×1, green×2, orange×1, red×3, yellow×5); dobre zagadki koloru: blue, red, green, orange, brown. Odgłosy: quack×1, ribbit×1, woof×1. Kształty: round×1.

### Miasto

#### `street`: Ulica z autami

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `czerwony-autobus-pietrowy` | double-decker bus | red | - | - | duży | nie |
| 2 | `tramwaj` | tram | yellow | - | - | - | nie |
| 3 | `woz-strazacki` | fire truck | red | - | - | - | nie |
| 4 | `karetka` | ambulance | white | - | - | - | nie |
| 5 | `woz-policyjny` | police car | blue | - | - | - | nie |
| 6 | `car` | car | red | - | - | mały | nie |
| 7 | `bicycle` | bicycle | green | - | - | - | nie |
| 8 | `smieciarka` | garbage truck | green | - | - | - | nie |
| 9 | `blok` | block of flats | yellow | square | - | duży | nie |
| 10 | `sklep` | shop | orange | - | - | - | nie |
| 11 | **NOWY** `sygnalizacja-swietlna` | traffic light | red | - | - | - | nie |
| 12 | `zolta-ciezarowka` | yellow truck | yellow | - | - | - | nie |
| 13 | `dog` | dog | brown | - | hau | - | tak |
| 14 | `cat` | cat | orange | - | miau | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×1, brown×1, green×2, orange×2, red×4, white×1, yellow×3); dobre zagadki koloru: yellow, white, blue, green, orange, brown. Odgłosy: meow×1, woof×1. Kształty: square×1.

#### `playground`: Plac zabaw

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `zjezdzalnia` | slide | red | - | - | duży | nie |
| 2 | `hustawka` | swing | red | - | - | - | nie |
| 3 | `piaskownica` | sandbox | brown | square | - | - | nie |
| 4 | `ball` | ball | blue | round | - | mały | nie |
| 5 | `skakanka` | jump rope | red | - | - | - | nie |
| 6 | `hulajnoga` | scooter | blue | - | - | - | nie |
| 7 | `rower-biegowy` | balance bike | green | - | - | - | nie |
| 8 | `trampolina` | trampoline | blue | round | - | - | nie |
| 9 | `bucket` | bucket | red | - | - | - | nie |
| 10 | `shovel` | shovel | blue | - | - | mały | nie |
| 11 | `lawka` | bench | brown | - | - | - | nie |
| 12 | `kite` | kite | pink | triangle | - | - | tak |
| 13 | `puppy` | puppy | white, brown | - | hau | - | tak |
| 14 | `golab` | pigeon | grey | - | gru gru | - | tak |

Rzeczy: 14, ukryte: 3. Kolory (blue×4, brown×3, green×1, pink×1, red×4, white×1); dobre zagadki koloru: brown, green, pink, white. Odgłosy: coo×1, woof×1. Kształty: round×2, square×1, triangle×1.

#### `fruitshop`: Sklep z owocami

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `stragan` | market stall | brown | - | - | duży | nie |
| 2 | `apple` | apple | red | round | - | - | nie |
| 3 | `banana` | banana | yellow | - | - | - | nie |
| 4 | `orange` | orange | orange | round | - | - | nie |
| 5 | `strawberry` | strawberry | red | heart | - | - | nie |
| 6 | `grapes` | grapes | purple | - | - | - | nie |
| 7 | `lemon` | lemon | yellow | - | - | - | nie |
| 8 | `pear` | pear | green | - | - | - | nie |
| 9 | `watermelon` | watermelon | green, red | - | - | duży | nie |
| 10 | `ananas` | pineapple | yellow | - | - | - | nie |
| 11 | `kiwi` | kiwi | green | round | - | mały | nie |
| 12 | `blueberries` | blueberries | blue | round | - | mały | nie |
| 13 | `koszyk` | basket | brown | - | - | - | tak |
| 14 | `cherry` | cherries | red | round | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×1, brown×2, green×3, orange×1, purple×1, red×4, yellow×3); dobre zagadki koloru: brown, yellow, orange, purple, green, blue. Odgłosy: -. Kształty: heart×1, round×5.

#### `park`: Park

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `tree` | tree | green | - | - | duży | nie |
| 2 | `lawka` | bench | brown | - | - | - | nie |
| 3 | **NOWY** `fontanna` | fountain | blue | round | - | - | nie |
| 4 | `kaczka-krzyzowka` | mallard | green, brown | - | kwa | - | nie |
| 5 | `golab` | pigeon | grey | - | gru gru | - | nie |
| 6 | `squirrel` | squirrel | brown | - | - | - | nie |
| 7 | `dog` | dog | brown | - | hau | - | nie |
| 8 | `balloon` | balloon | red | round | - | - | nie |
| 9 | `kite` | kite | pink | triangle | - | - | nie |
| 10 | `bicycle` | bicycle | green | - | - | mały | nie |
| 11 | `lody-w-rozku` | ice cream cone | pink, brown | triangle | - | - | nie |
| 12 | `dzieciecy-wozek` | pram | pink | - | - | - | nie |
| 13 | `wrobel` | house sparrow | brown | - | ćwir | - | tak |
| 14 | `hedgehog` | hedgehog | brown | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×1, brown×7, green×3, pink×3, red×1); dobre zagadki koloru: green, blue, red, pink. Odgłosy: coo×1, quack×1, tweet×1, woof×1. Kształty: round×2, triangle×2.

### Pory roku

#### `winter`: Zima ze śniegiem

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `balwanek-z-miotla` | snowman with a broom | white | round | - | duży | nie |
| 2 | `sanki` | sled | brown | - | - | - | nie |
| 3 | `choinka` | Christmas tree | green | triangle | - | - | nie |
| 4 | `czapka-z-pomponem` | bobble hat | blue | - | - | - | nie |
| 5 | `mitten` | mitten | red | - | - | - | nie |
| 6 | `scarf` | scarf | red | - | - | - | nie |
| 7 | `iglo` | igloo | white | round | - | - | nie |
| 8 | `lyzwa` | ice skate | white | - | - | - | nie |
| 9 | `snowflake` | snowflake | white, blue | star | - | - | nie |
| 10 | `sople` | icicles | blue | triangle | - | - | nie |
| 11 | `karmnik` | bird feeder | red | square | - | - | nie |
| 12 | `narty` | skis | red | - | - | - | nie |
| 13 | `lis-polarny-zima` | Arctic fox in winter | white | - | - | - | tak |
| 14 | `sikora-bogatka` | great tit | yellow | - | ćwir | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×3, brown×1, green×1, red×4, white×5, yellow×1); dobre zagadki koloru: brown, green, blue, yellow. Odgłosy: tweet×1. Kształty: round×2, square×1, star×1, triangle×2.

#### `autumn`: Jesienne liście

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `kupka-lisci` | pile of leaves | orange, red, yellow | - | - | duży | nie |
| 2 | `jablon-jesien` | apple tree in autumn | orange | - | - | duży | nie |
| 3 | `pumpkin` | pumpkin | orange | round | - | duży | nie |
| 4 | `lisc-jesienny` | autumn leaf | orange | - | - | mały | nie |
| 5 | `kasztan` | chestnut | brown | - | - | - | nie |
| 6 | `acorn` | acorn | brown | - | - | - | nie |
| 7 | `muchomor` | fly agaric | red, white | round | - | - | nie |
| 8 | `squirrel` | squirrel | brown | - | - | - | nie |
| 9 | `hedgehog` | hedgehog | brown | - | - | - | nie |
| 10 | `umbrella` | umbrella | red | - | - | - | nie |
| 11 | `boot` | rain boot | yellow | - | - | - | nie |
| 12 | `kite` | kite | pink | triangle | - | - | nie |
| 13 | `galazka-jarzebiny` | rowan twig with berries | orange, red | - | - | - | tak |
| 14 | `sowa-sniezna` | snowy owl | white | - | hu hu | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (brown×4, orange×5, pink×1, red×4, white×2, yellow×2); dobre zagadki koloru: yellow, white, pink. Odgłosy: hoot×1. Kształty: round×2, triangle×1.

#### `spring`: Wiosenne kwiaty

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `kielek` | sprout | green | - | - | mały | nie |
| 2 | `krokus` | crocus | purple | - | - | - | nie |
| 3 | `tulipan` | tulip | red | - | - | - | nie |
| 4 | `stokrotka` | daisy | white | - | - | - | nie |
| 5 | `kwiat-jabloni` | apple blossom | white | - | - | - | nie |
| 6 | `jablon-wiosna` | apple tree in spring | green, white | - | - | duży | nie |
| 7 | `chick` | chick | yellow | - | pi pi | - | nie |
| 8 | `kurczatko-w-skorupce` | chick hatching from egg | yellow | - | pi pi | mały | tak |
| 9 | `koszyk-z-jajkami` | basket of eggs | brown | - | - | - | nie |
| 10 | `butterfly` | butterfly | purple | - | - | - | nie |
| 11 | `bee` | bee | yellow | - | bzz | - | nie |
| 12 | `jaskolka-dymowka` | barn swallow | blue | - | - | - | nie |
| 13 | `bocian` | stork | white | - | - | - | nie |
| 14 | `rainbow` | rainbow | red, yellow, blue, green | - | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×2, brown×1, green×3, purple×2, red×2, white×4, yellow×4); dobre zagadki koloru: green, purple, red, brown, blue. Odgłosy: bzz×1, peep×2. Kształty: -.

#### `birthday`: Przyjęcie urodzinowe

| # | slug | rzecz (en) | kolory | kształt | odgłos | rozmiar | ukryte |
|---|---|---|---|---|---|---|---|
| 1 | `cake` | cake | pink | round | - | duży | nie |
| 2 | `urodzinowa-swieczka` | birthday candle | pink | - | - | mały | nie |
| 3 | `balony` | balloons | pink, red, blue, yellow | - | - | - | nie |
| 4 | `gift` | gift | red | square | - | duży | nie |
| 5 | `gift` | gift | red | square | - | mały | nie |
| 6 | `party-hat` | party hat | blue | triangle | - | - | nie |
| 7 | `papierowa-korona` | paper crown | yellow | star | - | - | nie |
| 8 | `kolorowy-baner-z-choragiewkami` | bunting flags | pink, blue, yellow | triangle | - | - | nie |
| 9 | `muffinka-z-wisienka` | cupcake with cherry | pink, red | - | - | - | nie |
| 10 | **NOWY** `kawalek-pizzy` | slice of pizza | yellow | triangle | - | - | nie |
| 11 | `lody-w-rozku` | ice cream cone | pink, brown | triangle | - | - | nie |
| 12 | `trabka` | trumpet | yellow | - | - | - | nie |
| 13 | `teddy` | teddy bear | brown | - | - | - | tak |
| 14 | `fajerwerk` | firework | pink, yellow | star | - | - | tak |

Rzeczy: 14, ukryte: 2. Kolory (blue×3, brown×2, pink×7, red×4, yellow×6); dobre zagadki koloru: blue, brown. Odgłosy: -. Kształty: round×1, square×2, star×2, triangle×4.

## Podsumowanie

- 24 scen, 328 umieszczeń rzeczy, 229 różnych obrazków już w bibliotece, 17 nowych do zamówienia (poza obrazkami Edyty i rączką).
- Nowe odgłosy (9): mee, iha, ia, kukuryku, gru gru, ćwir, hu hu, kra, pi pi.
- Wszystkie slugi „istniejące” sprawdzone na żywo w `https://pastelki.club/api/library` (813 pozycji) dnia 2026-12-20.
- W kodzie dziś: `farm` (grywalna, = Podwórko), `playroom` i `garden` (szkielety). `garden` w kodzie ma być łąką (`meadow`) albo ogrodem warzywnym (`veggarden`): do ustalenia przy etapie 3.

## Stan wdrożenia (2026-12-20): 36 scen w kodzie

W `src/game/scenes.ts` jest 36 grywalnych scen (7 wcześniejszych + 29 nowych). Kolejność w tablicy = kolejność odblokowywania, od najprostszych (zwierzęta, zabawki, jedzenie) do trudniejszych (miejsca, pojazdy, święta, kosmos):
farm, playroom, pets, garden, babies, pond, market, kitchen, bakery, bedroom, bathroom, zoo, barn, forest, meadow, orchard, veggarden, spring, dinosaurs, beach, underwater, harbour, street, construction, playground, park, rainy, autumn, winter, arctic, birthday, christmas, space, music, clothes, mountains.

Odstępstwa od planu wyżej:
- Nowe sceny ponad plan: pets (zwierzątka domowe), babies (maluszki), market (stragan), bakery, zoo, dinosaurs, arctic, construction, christmas, space, music, clothes. Plan miał jeszcze `fruitshop` i `meadow` jako osobne sceny: `fruitshop` stał się `market` (owoce + warzywa + pieczywo), `meadow` jest łąką z kwiatami i owadami (garden zostaje ogrodem).
- Tylko istniejące obrazki Pastelek. Brakujące (nowe) są w `art-order-v4.json` (43 pozycje, `_scenes` mówi, do której sceny pasują); nic nie wysłane. Plan z `art-order*.json` (okno, garnek, drabina, taczka, bojka, kałuża, parasol plażowy itd.) nadal czeka, a sceny działają bez nich.
- Odgłosy tylko z istniejącego `SoundId` (muu, be, miau, hau, kwa, ko ko, chrum, bzz, kum kum). Nowych odgłosów (kogut, osioł, koń, mewa...) nie dopisywano, więc rzeczy takie jak kogut, osiołek czy koń mają tylko kolor i grupę.
- Grupy do liczenia są wąskie (np. `bigcat`, `safari`, `strings`) i każda scena ma najwyżej 5 rzeczy w grupie; rzeczy tej samej kategorii bez grupy zdarzają się tylko tam, gdzie wszystkie byłyby >5.
- Poprawione błędne tagi z wcześniejszych scen: parasol i rękawiczka są fioletowe (nie czerwone), latawiec pomarańczowy bez kształtu trójkąta (to romb), wiewiórka pomarańczowa.
