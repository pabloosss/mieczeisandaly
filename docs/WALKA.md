# Pierwszy pojedynek

[Start](../README.md) · [Gladiator](GLADIATOR.md) · [Plan prac](PLAN.md)

**Stan na 27 grudnia 2026 r.** Ustaliliśmy kierunek walki. W repozytorium działa [kreator](../Kreator_gladiatora.html). Pojedynek pozostaje do przygotowania.

## Ustalenia

Punktem odniesienia dla tempa walki i decyzji gracza jest *Swords and Sandals 2*. Tworzymy własne postacie, grafikę, animacje, interfejs i kod. Pierwszym celem jest jeden pełny pojedynek gladiatora stworzonego przez gracza z jednym przeciwnikiem.

- Gracze wykonują ruchy na zmianę. Przy wyborze akcji liczą się odległość od przeciwnika, zasięg broni i pozostała energia.
- Gracz decyduje, czy skrócić dystans, zaatakować, wycofać się lub odpocząć. Poszczególne ciosy mają różnić się celnością, siłą i kosztem.
- Prowokacje, reakcje widowni i zaklęcia mają dawać dodatkowe możliwości w turze.
- Rozwój gladiatora opiera się na ręcznym rozdzielaniu punktów między osiem atrybutów. Na tym etapie rezygnujemy z drzewka talentów.

## Atrybuty

Obecny kreator używa 12 punktów i trzech cech do wyznaczania [sylwetki](GLADIATOR.md#sześciokąt-sylwetek). To parametry podglądu. Docelową pulę dla ośmiu cech trzeba ustalić osobno. Przy rozszerzaniu zapisów zachowaj imię, wygląd i dotychczasowe punkty postaci.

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

## Akcje do zaprojektowania

| Grupa | Co wybiera gracz | Co trzeba jeszcze ustalić |
| --- | --- | --- |
| Ruch | Podejście, wycofanie, skok | Długość ruchu i koszt energii |
| Atak | Cios szybki, zwykły lub mocny | Różnice w celności, obrażeniach i koszcie |
| Zmiana dystansu w walce | Szarża lub odepchnięcie | Wymagana odległość i wpływ siły na odrzut |
| Obrona i regeneracja | Blok lub odpoczynek | Czas trwania bloku, odzyskiwana energia i ryzyko |
| Charyzma | Prowokowanie rywala lub zagrzewanie widowni | Reakcje rywala i korzyści z poparcia tłumu |
| Magia | Użycie dostępnego zaklęcia lub mikstury | Wymagania, koszt, liczba użyć i czas działania |

## Jak ocenić pierwszą wersję

1. Wczytaj własnego gladiatora. Sprawdź, czy zachował wygląd i proporcje z kreatora.
2. Ustaw przeciwnika poza zasięgiem. Gracz powinien wiedzieć, dlaczego nie dosięgnie rywala i ile energii zużyje na podejście.
3. W zwarciu porównaj trzy rodzaje ataku na tym samym przeciwniku. Sprawdź, czy przy małej ilości energii gracz nadal może podjąć decyzję i wrócić do walki.
4. Powtórz próbę po zmianie atrybutów. Sprawdź osobno celność, obrażenia i koszt ruchu. Powiększenie rysunku postaci nie powinno przypadkowo zwiększyć zasięgu broni.
5. Sprawdź zwycięstwo, porażkę i rewanż. Każda akcja powinna rozliczać się jeden raz, także po szybkim dwukrotnym kliknięciu.
