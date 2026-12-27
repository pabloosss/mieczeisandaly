# Pierwszy pojedynek

[Start](../README.md) · [Gladiator](GLADIATOR.md) · [Plan prac](PLAN.md)

**Stan na 27 grudnia 2026 r.** Ustaliliśmy kierunek walki. Działa [kreator](../Kreator_gladiatora.html) i pierwszy pojedynek, do którego gracz trafia od razu po stworzeniu postaci.

## Ustalenia

Punktem odniesienia dla tempa walki i decyzji gracza jest *Swords and Sandals 2*. Tworzymy własne postacie, grafikę, animacje, interfejs i kod. Pierwszym celem jest jeden pełny pojedynek gladiatora stworzonego przez gracza z jednym przeciwnikiem.

- Gracze wykonują ruchy na zmianę. Przy wyborze akcji liczą się odległość od przeciwnika, zasięg broni i pozostała energia.
- Gracz decyduje, czy skrócić dystans, zaatakować, wycofać się lub odpocząć. Poszczególne ciosy mają różnić się celnością, siłą i kosztem.
- Prowokacje, reakcje widowni i zaklęcia mają dawać dodatkowe możliwości w turze.
- Rozwój gladiatora opiera się na ręcznym rozdzielaniu punktów między osiem atrybutów. Na tym etapie rezygnujemy z drzewka talentów.

## Atrybuty

Trzy cechy budowy wyznaczają [sylwetkę](GLADIATOR.md#sześciokąt-sylwetek).

| Atrybut | Rola w pojedynku | Wpływ na sylwetkę w obecnym kreatorze |
| --- | --- | --- |
| Siła | Obrażenia fizyczne i używanie ciężkiej broni | Wzrost, szerokość barków, grubość ramion i ud |
| Zręczność | Przemieszczanie się, skok i dobór broni | Dłuższe nogi i smuklejsza talia |
| Atak | Szansa trafienia przeciwnika | Brak |
| Obrona | Szansa obrony przed ciosem | Brak |
| Żywotność | Maksymalne zdrowie | Masywniejszy tułów i szerszy pas |
| Charyzma | Skuteczność prowokacji i wpływ na publiczność | Brak |
| Kondycja | Pula energii i jej odzyskiwanie | Brak |
| Magia | Dostęp do zaklęć i mikstur | Brak |

Wszystkie osiem atrybutów działa w walce. Budowa ma 12 punktów, a pięć pozostałych cech osobną pulę 10 punktów. Sylwetka zależy tylko od budowy. Starsze zapisy dostają zera w nowych cechach i 10 punktów do rozdania.

## Zasady w pierwszej wersji

**Wykonanie.** Liczby są propozycją do prób, nie ustaleniem. Wszystkie leżą w [rules.js](../kreator/rules.js), a rywale w [rivals.js](../kreator/rivals.js).

- Arena ma 10 pól. Walka zaczyna się od dystansu 5. Pierwszy rusza zręczniejszy, przy remisie gracz.
- Zdrowie to 60 + 7 za punkt żywotności. Energia to 50 + 6 za punkt kondycji. Co turę wraca 3 energii i 1 za każde 3 punkty kondycji.
- Obrażenia to rzut broni + siła + 0,4 zręczności, pomnożone przez rodzaj ciosu. Pancerz przyjmuje 60% obrażeń, aż pęknie i spadnie z postaci. Gracz ma na start 30 pancerza, miecz i tarczę.
- **Ustalenie:** rywala można zabić samą prowokacją, jak w *Swords and Sandals*.
- Celność to baza ciosu + 3 za każdy punkt ataku ponad obronę rywala − 1 za punkt jego zręczności. Zawsze mieści się między 10% a 96%.
- Miecz i topór sięgają na 1 pole, włócznia na 2. Włócznia jest mniej celna w zwarciu. Rozmiar postaci nie zmienia zasięgu.

| Akcja | Energia | Działanie |
| --- | ---: | --- |
| Podejdź, cofnij się | 3 | 1 pole, od 5 zręczności 2 pola. Cofanie zniechęca tłum |
| Skok | 10 | Do 3 pól w przód, od 6 zręczności 4 |
| Szarża | 22 | Z dystansu 2–5. Celność 64, obrażenia ×1,25, odrzut o 1 pole |
| Szybki cios | 8 | Celność 86, obrażenia ×0,7 |
| Zwykły cios | 14 | Celność 71, obrażenia ×1 |
| Mocny cios | 24 | Celność 52, obrażenia ×1,6 |
| Odepchnięcie | 9 | Celność 80, odrzut 1–4 pola zależnie od różnicy siły. Uderzenie o mur to 5 obrażeń |
| Blok | 3 | Do następnej tury rywal ma −25% celności i zadaje połowę obrażeń. Zatrzymany cios daje kontrę: +15% celności |
| Odpoczynek | 0 | 24 + 3 za punkt kondycji. Rywal trafia o 15% łatwiej. Dostępny zawsze |
| Prowokacja | 7 | Szansa zależy od charyzmy obu stron. Zadaje od 2 + 0,6 charyzmy do 4 + 0,9 charyzmy obrażeń, omija pancerz i może zabić. Rywal traci też 5 energii i 15% celności oraz nie może blokować. Szansa to najwyżej 80%, a powtórzona tura po turze spada o 15% |
| Porwanie tłumu | 6 | Przesuwa poparcie widowni o 16 + 3 za punkt charyzmy |
| Kula ognia | 18 | Od 2 magii, 2–3 użycia. Zawsze trafia i omija pancerz |
| Leczenie | 16 | Od 4 magii, 1–2 użycia |
| Mikstura | 0 | Od 1 magii, 1 użycie, +40 energii |

Poparcie widowni od 30 daje +5% celności i +10% obrażeń, a od 70 dwa razy tyle. Działa też dla rywala.

## Rywale

| Rywal | Broń | Czego uczy |
| --- | --- | --- |
| Zadyszkus | Miecz, bez pancerza | Podstaw. Szybko traci energię |
| Tyczkus | Włócznia | Skracania dystansu |
| Kotletus Maximus | Topór | Oszczędzania energii przy długiej walce |
| Krwawy Marcel | Miecz | Łączenia wszystkich akcji, sam też używa magii |

W symulacji 1000 walk na parę, w których obie strony prowadził komputer, sześć przykładowych budów wygrywało z trzecim rywalem w 47–66% przypadków, a z czwartym w 30–50%. Postać bez rozdanych punktów przegrywała prawie zawsze. To punkt wyjścia do prób z graczami.

## Otwarte

- Rozwój po wygranej, nagrody i własny ekwipunek. Przymiarka w kreatorze nadal nie daje pancerza, bo każdy gracz ma ten sam zestaw startowy.
- Balans liczb po rozegraniu walk przez ludzi. Dźwięki.

## Jak ocenić pierwszą wersję

1. Wczytaj własnego gladiatora. Sprawdź, czy zachował wygląd i proporcje z kreatora.
2. Ustaw przeciwnika poza zasięgiem. Gracz powinien wiedzieć, dlaczego nie dosięgnie rywala i ile energii zużyje na podejście.
3. W zwarciu porównaj trzy rodzaje ataku na tym samym przeciwniku. Sprawdź, czy przy małej ilości energii gracz nadal może podjąć decyzję i wrócić do walki.
4. Powtórz próbę po zmianie atrybutów. Sprawdź osobno celność, obrażenia i koszt ruchu. Powiększenie rysunku postaci nie powinno przypadkowo zwiększyć zasięgu broni.
5. Sprawdź zwycięstwo, porażkę i rewanż. Każda akcja powinna rozliczać się jeden raz, także po szybkim dwukrotnym kliknięciu.
