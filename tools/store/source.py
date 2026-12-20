"""Source copy for the App Store listing: Polish (primary) and English written by hand; the rest is translated on
Jacek by translate.py into translations.json and reviewed. No em dash anywhere (Bob's rule)."""

REPO = "github.com/tobob/widze-widze"

PL = dict(
    name="Widzę, widzę z Edytą",
    subtitle="Spokojne zagadki dla maluchów",
    keywords="dzieci,przedszkolak,owieczka,kolory,kształty,odgłosy,zwierzęta,liczenie,rodzice,wspólna zabawa",
    promo="Spokojna zabawa w „widzę, widzę” dla rodzica i dziecka od 2 do 5 lat. 36 scen, owieczka Edyta czyta zagadki. Bez reklam, bez internetu, bez zbierania danych.",
    description="""{NAME} to spokojna zabawa w „widzę, widzę” dla dziecka w wieku od 2 do 5 lat i jego rodzica. Owieczka Edyta zadaje zagadkę w dymku, dziecko pokazuje właściwy obrazek palcem, a wtedy dzieje się coś łagodnie zabawnego.

JAK TO DZIAŁA
Na ekranie jest scena pełna przyjaznych obrazków: podwórko, kuchnia, staw, plaża, kosmos. Edyta mówi: „Widzę, widzę coś czerwonego”, a dziecko stuka w jabłko. Pomyłka to nie błąd: obrazek robi swój mały ruch, a Edyta mówi, co to jest. Po kilku próbach właściwy obrazek delikatnie się podświetla. Runda to pięć zagadek, a potem scena zasypia. Nic nie startuje samo.

CO JEST W ŚRODKU
• 36 scen: dom, wieś, natura, woda, miasto, pory roku i święta.
• Zagadki o kolory, kształty, odgłosy zwierząt i rozmiary.
• 5 trybów zabawy w każdej scenie: Widzę, widzę, Gdzie jest…?, Liczymy, Ukryte i Zgaduje Edyta (to Edyta zgaduje, co wybrało dziecko).
• W pokoju: Edyta prosi, żeby znaleźć coś czerwonego, a wy odkładacie telefon i rozglądacie się razem.
• Spacer: lista rzeczy do wypatrzenia na dworze albo z okna.
• Album: spokojna książeczka z rzeczami, które dziecko już znalazło.
• Edyta czyta zagadki na głos po polsku i po angielsku. W pozostałych 15 językach zagadka pojawia się w dymku i czyta ją rodzic.

SPOKOJNIE, BEZ POŚPIECHU
Nie ma punktów, gwiazdek, limitu czasu, serii ani nagród za częstsze granie. Nic nie miga i nic nie jest głośne, a ruch jest powolny i miękki. Runda zawsze ma koniec.

DLA RODZICÓW
• Bez reklam, bez zakupów i bez kont.
• Bez internetu: gra działa w całości offline, a głos Edyty jest nagrany w aplikacji.
• Nie zbieramy żadnych danych. Postępy i ustawienia zostają tylko na urządzeniu.
• Ustawienia i wszystkie linki są za bramką rodzicielską.
• Możesz sam zadawać zagadki: tryb bez zagadek i wyciszenie Edyty są w ustawieniach.
• Teksty w 17 językach: Polski, English, Deutsch, Français, Italiano, Español, Português, Nederlands, Svenska, Türkçe, 日本語, 中文, Українська, Čeština, Slovenčina, Română, Magyar.

Obrazki pochodzą z Pastelek, naszej własnej biblioteki pastelowych ilustracji (pastelki.club).
{NAME} ma otwarty kod źródłowy: """ + REPO,
)

EN = dict(
    name="I Spy with Edyta",
    subtitle="Calm riddles for ages 2-5",
    keywords="kids,preschool,sheep,colors,shapes,animal sounds,counting,animals,parents,together,learning,offline",
    promo="A calm game of \"I spy\" for a grown-up and a child aged 2 to 5. 36 scenes, and Edyta the sheep reads the riddles. No ads, no internet needed, no data collected.",
    description="""{NAME} is a calm game of "I spy" for a child aged 2 to 5 and a grown-up to play together. Edyta the sheep asks a riddle in her speech bubble, your child points at the right picture, and something gently funny happens.

HOW IT WORKS
A scene full of friendly pictures: a farmyard, a kitchen, a pond, the beach, outer space. Edyta says, "I spy with my little eye something red," and your child taps the apple. A wrong tap is not a mistake: the picture makes its own small move and Edyta says what it is. After a few tries the right picture softly glows. A round is five riddles, and then the scene falls asleep. Nothing starts by itself.

WHAT'S INSIDE
• 36 scenes: home, farm, nature, water, city, seasons and celebrations.
• Riddles about colors, shapes, animal sounds and sizes.
• 5 ways to play in every scene: I spy, Where is…?, Counting, Hide and seek and Edyta guesses (Edyta guesses what your child picked).
• In your room: Edyta asks you to find something red, and you put the phone down and look around together.
• A walk: a list of things to spot outside or from the window.
• My album: a quiet book of the things your child has already found.
• Edyta reads the riddles aloud in Polish and English. In the other 15 languages the riddle appears in her speech bubble for you to read.

CALM, NO HURRY
There are no points, stars, timers, streaks or rewards for playing more often. Nothing flashes and nothing is loud, and the movement is slow and soft. A round always comes to an end.

FOR PARENTS
• No ads, no purchases and no accounts.
• No internet needed: the game works fully offline, and Edyta's voice is recorded inside the app.
• We collect no data. Progress and settings stay on the device only.
• Settings and all links are behind a parental gate.
• You can ask the riddles yourself: a mode without riddles and a switch to mute Edyta are in the settings.
• Text in 17 languages: Polski, English, Deutsch, Français, Italiano, Español, Português, Nederlands, Svenska, Türkçe, 日本語, 中文, Українська, Čeština, Slovenčina, Română, Magyar.

The pictures come from Pastelki, our own library of pastel illustrations (pastelki.club).
{NAME} is open source: """ + REPO,
)

EN_GB = dict(
    EN,
    keywords="kids,preschool,sheep,colours,shapes,animal sounds,counting,animals,parents,together,learning,offline",
    promo="A calm game of \"I spy\" for a grown-up and a child aged 2 to 5. 36 scenes, and Edyta the sheep reads the riddles. No ads, no internet needed, no data collected.",
    description=EN["description"].replace("colors", "colours"),
)
