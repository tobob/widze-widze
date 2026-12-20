# Dedykowane obrazki do scen: kolejność zamawiania (2026-12-20)

Obrazki zlecamy w Pastelkach (nie rysujemy w aplikacji). Wysyłka tylko w limicie: kolejka do oceny poniżej 40 i limit
kuratora 10 dziennie. Stan: 23 z `art-order.json` wysłane i czekają na ocenę Boba; reszta przygotowana.

1. `art-order.json` (23, wysłane): Edyta z lupą / macha / ziewa / śpi, rączka, okno, pizza, arbuz, garnek, czajnik,
   wanna, kołderka, drabina, taczka, konewka, strach na wróble, orzeł, parasol plażowy, boja, kałuża, sygnalizacja,
   fontanna, trzcina.
2. `art-order-v4.json` (43, przygotowane do scen z 2026-12-20), kolejno po 10 dziennie:
   - dzień 1 (sceny o największej luce): akwarium, skrzynia ze skarbem, molo, leżak, stół do szafy: szafa, wieszak
     z koszulką, umywalka, kuchenka, patelnia;
   - dzień 2: bagietka, precel, pączek, legowisko, smycz, znak drogowy, przystanek, kosz na śmieci, plecak, kozica;
   - dzień 3: świerk, paproć, amonit, Neptun, Wenus, mak, chaber, grążel, skrzynka jabłek, waga;
   - dzień 4: torba na zakupy, grządka, rzodkiewka, bańka na mleko, balon „3”, lampki, pulpit na nuty, szafka
     nocna, karuzela mobilna dla niemowląt, brama zoo; dzień 5: karuzela, huśtawka-równoważnia, pachołek.
3. `art-order-v2.json`, `art-order-v3.json`: później, gdy kolejka do oceny spadnie.

Po zatwierdzeniu przez Boba: `npm run sync-art`, podmiana slugów w `src/game/items.ts` i dodanie do scen.
