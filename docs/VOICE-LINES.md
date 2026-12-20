# Linie głosowe Edyty (pl + en)

Generowane z `npm run voice-manifest` (źródło: `src/i18n/strings.json` i nazwy z biblioteki Pastelek). Głos: Edyta z Pastelek (`personas/personas.json`), nagrania z Jacka. Plik = `assets/voice/<lang>/<id>.m4a`, potem wpis `require` w `src/voice/index.ts` (`VOICE_FILES`). Do czasu nagrań warstwa głosu jest cicha, a dymek niesie zabawę. Tylko pl i en; pozostałe języki: sam dymek.

Zagadka = klip `lead` + klip cechy (np. `colour.red`), więc cecha jest nagrana raz i składa się z każdym otwarciem. Ton: ciepło, krótko, bez wykrzykników seriami.


## Otwarcie zagadki (osobny klip, potem klip cechy)

| id | pl | en |
|---|---|---|
| `lead` | Widzę, widzę coś… | I spy with my little eye something… |
| `lead.sound` | Widzę, widzę coś, co mówi… | I spy something that says… |

(Decyzja Boba 2026-12-20: zagadki o odgłosy używają `lead.sound` + klip odgłosu, np. „co mówi… muu”.)

## Cechy: kolory

| id | pl | en |
|---|---|---|
| `colour.red` | czerwonego | red |
| `colour.yellow` | żółtego | yellow |
| `colour.blue` | niebieskiego | blue |
| `colour.green` | zielonego | green |
| `colour.orange` | pomarańczowego | orange |
| `colour.purple` | fioletowego | purple |
| `colour.pink` | różowego | pink |
| `colour.brown` | brązowego | brown |
| `colour.white` | białego | white |
| `colour.black` | czarnego | black |

## Cechy: kształty

| id | pl | en |
|---|---|---|
| `shape.round` | okrągłego | round |
| `shape.square` | kwadratowego | square |
| `shape.triangle` | trójkątnego | triangular |
| `shape.heart` | w kształcie serca | heart-shaped |
| `shape.star` | w kształcie gwiazdki | star-shaped |

## Cechy: rozmiar

| id | pl | en |
|---|---|---|
| `size.big` | dużego | big |
| `size.small` | małego | small |

## Cechy: odgłosy

| id | pl | en |
|---|---|---|
| `sound.moo` | muu | moo |
| `sound.baa` | beee | baa |
| `sound.meow` | miau | meow |
| `sound.woof` | hau hau | woof |
| `sound.quack` | kwa kwa | quack |
| `sound.cluck` | ko ko ko | cluck cluck |
| `sound.oink` | chrum chrum | oink |
| `sound.bzz` | bzzz | bzzz |
| `sound.ribbit` | kum kum | ribbit |

## Pochwały (bez nagrody, spokojnie)

| id | pl | en |
|---|---|---|
| `praise.0` | Jest! | There it is! |
| `praise.1` | Tak! | Yes! |
| `praise.2` | Hurra! | Hooray! |

## Przewodnik i koniec rundy

| id | pl | en |
|---|---|---|
| `guide.hello` | Cześć! Jestem Edyta. Pobawimy się w „Widzę, widzę”? | Hi! I'm Edyta. Shall we play “I spy”? |
| `guide.ask` | Widzę, widzę coś czerwonego! Pokaż paluszkiem! | I spy something red! Show me with your finger! |
| `guide.found` | Jest! Jabłuszko! | There it is! An apple! |
| `guide.parent` | Rodzicu, możesz też sam zadawać zagadki. Edytę wyciszysz w ustawieniach. | Grown-up, you can also ask the riddles yourself. You can mute Edyta in the settings. |
| `end.text` | To już wszystko w tej scenie. Do zobaczenia! | That's all for this scene. See you soon! |

## Nazwy rzeczy (po dotknięciu: „To …”, tu sama nazwa)

| id | pl | en |
|---|---|---|
| `item.sun` | słońce | sun |
| `item.tree` | drzewo | tree |
| `item.barn` | stodoła | barn |
| `item.traktor` | traktor | tractor |
| `item.cow` | krowa | cow |
| `item.lamb` | owieczka | lamb |
| `item.pig` | świnka | pig |
| `item.dog` | pies | dog |
| `item.cat` | kot | cat |
| `item.hen` | kura | hen |
| `item.duck` | kaczka | duck |
| `item.lamp` | lampka | lamp |
| `item.clock` | zegar | clock |
| `item.balloon` | balonik | balloon |
| `item.teddy` | pluszowy miś | teddy bear |
| `item.car` | samochód | car |
| `item.book` | książka | book |
| `item.ball` | piłka | ball |
| `item.block` | klocek | toy block |
| `item.heart-toy` | serduszko | heart |
| `item.star` | gwiazdka | star |
| `item.party-hat` | czapeczka urodzinowa | party hat |
| `item.rainbow` | tęcza | rainbow |
| `item.cloud` | chmurka | cloud |
| `item.butterfly` | motyl | butterfly |
| `item.bee` | pszczoła | bee |
| `item.flower` | kwiatek | flower |
| `item.mushroom` | grzybek | mushroom |
| `item.ladybug` | biedronka | ladybug |
| `item.frog` | żaba | frog |
| `item.snail` | ślimak | snail |

Razem klipów na język: 66. Dochodzą przy kolejnych scenach (nazwy rzeczy) i trybach (etap 2).
