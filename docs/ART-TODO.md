# Obrazki do zamówienia w Pastelkach

Zasada: obrazki tylko z Pastelek (`npm run sync-art`), brakujące zamawiamy w panelu Pastelek, nie rysujemy w aplikacji.
Stan na etap 1 (2026-12-20): wszystkie 33 obrazki z `src/game/items.ts` istnieją w bibliotece.

## Potrzebne od razu (ikona, przewodnik)

- **Edyta z lupą / lunetą** (owieczka patrząca przez szkło powiększające, z częściami `pk-*` do animacji). Dziś ikona to
  kompozycja `tools/art/icons.mjs` (obrazek `sheep` + lupa narysowana w skrypcie): zamienić na obrazek z Pastelek.
- **Edyta machająca / ziewająca / zasypiająca** (koniec rundy, scena „zasypia”).
- **Rączka wskazująca** (jest tylko ikona rysowana w kodzie, jak w Kolorowankach).

## Obrazki, których brakuje pod zagadki (sprawdzić w bibliotece, zamówić jeśli brak)

- Zwierzęta z odgłosami: koń (iha), kaczka z kaczuszkami, kogut (kukuryku), osioł (ia), koza (mee), gołąb (gru gru),
  pies szczekający / kot śpiący jako warianty reakcji.
- Kształty: trójkątna rzecz (namiot, dach, kawałek pizzy), kwadratowe okno, rzecz w kształcie serca i gwiazdki
  w kilku kolorach, żeby zagadki kształtu miały po 1-3 odpowiedzi w każdej scenie.
- Kolory: biała (chmurka, śnieg), czarna (kruk, kominiarz), fioletowa i różowa rzecz w każdej scenie.
- Rozmiar: pary duże/małe tej samej rzeczy (duży i mały kubek, duża i mała piłka).
- Tła scen: dziś tło to proste kształty Skia (niebo, wzgórza). Kolejne światy (plaża, kuchnia, las, noc) mogą
  potrzebować elementów tła: fale, piasek, drzewa w tle, księżyc, gwiazdy.

## Pozostałe sceny (DESIGN.md: 24 sceny w 6 światach)

Lista obrazków do każdej sceny powstaje przy dodawaniu sceny (etap 3): scena = `src/game/scenes.ts`, rzeczy =
`src/game/items.ts` (slug z Pastelek). Zanim scena dostanie `ready: true`, `npm run check-game` musi być zielony.
