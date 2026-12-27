# Gladiator i jego rozwój

[Start](../README.md) · [Plan prac](PLAN.md)

## Ręczne tworzenie gladiatora

Po otwarciu [kreatora](../kreator/index.html) i po wybraniu **Nowa postać** pole imienia jest puste. Gladiator ma łysą głowę i neutralną minę. Zaczyna bez zarostu i dodatków, z zerowymi atrybutami oraz 12 wolnymi punktami.

Gracz sam wybiera kolor skóry, fryzurę, kolor włosów, zarost, kolor zarostu, minę, dodatek i kolor przepaski. Usunięto gotowe postacie i losowanie wyglądu. Sylwetka zmienia się z każdym przydzielonym punktem, a wybrane szczegóły wyglądu pozostają bez zmian. Kliknięcie nazwy między strzałkami otwiera galerię wybranej cechy. Każda miniatura pokazuje tego samego gladiatora z jedną zmianą. Dostępnych jest 9 fryzur, 8 opcji zarostu, 8 min i 7 opcji dodatków. Gracz może wybrać m.in. fryzurę „Wicher”, podkręcone wąsy, przepaskę na oko albo barwy wojenne w kolorze tkaniny przy pasie.

Lupa przybliża twarz. Zmiana atrybutów przywraca pełny widok. Przejście między sylwetkami trwa 190 ms i uwzględnia systemowe ograniczenie animacji. W podglądzie gladiator oddycha i mruga. Na arenie ten sam gladiator ma stawy i pozy walki.

Historia przechowuje do 80 zmian bieżącej postaci. Cofnięcie całego podziału punktów to jeden krok. Wczytanie postaci lub rozpoczęcie nowej czyści historię. Jeśli gracz ma niezapisane zmiany, kreator pyta o ich porzucenie przed przełączeniem postaci. Zbliżenie i przymiarka służą wyłącznie do podglądu.

- [body.js](../kreator/body.js) wyznacza proporcje i rysuje tułów oraz kończyny w SVG.
- [fighter.js](../kreator/fighter.js) składa z tych części zawodnika ze stawami, bronią i pozami walki.
- [face.js](../kreator/face.js) rysuje głowę i jej elementy.
- [creator.js](../kreator/creator.js) obsługuje wygląd, punkty i zapisy w `localStorage` pod kluczem `gladiatorzy.creator.v1`. Odczytuje także postacie zapisane w poprzedniej wersji.

## Kierunek wybrany do dalszych prób

Punktem odniesienia jest szkic **„Czterech gladiatorów, cztery sylwetki”**. Pokazuje tę samą postać na starcie i po przeznaczeniu punktów na jedną z trzech cech. To wstępnie zaakceptowany kierunek. Ostateczne proporcje, twarz i wartości liczbowe pozostają otwarte.

Na szkicu wojownik stoi przodem z lekko rozstawionymi nogami. Ma prosty czarny kontur, łysą głowę, jedną uniesioną brew, spojrzenie w bok, lekki uśmieszek i krótką czerwoną przepaskę. Ręce są odsunięte od tułowia. Tak można ocenić sylwetkę przed dodaniem ozdób. Zachowaj czytelność postaci w rozmiarze, w jakim będzie widoczna podczas walki.

**Najważniejsza zasada** — gracz ma poznać własnego gladiatora po zmianie statystyk. Rywal ma móc ocenić jego mocne strony po budowie ciała. Zmiana cechy nie powinna losować nowej twarzy, fryzury ani koloru skóry.

## Trzy cechy sylwetki

Te cechy sterują obecnym rysunkiem. [Zasady walki](WALKA.md#atrybuty) obejmuje też atak, obronę, kondycję, charyzmę i magię. Ich wpływ na wygląd pozostaje otwarty.

| Cecha | Co gracz powinien zauważyć | Proponowana korzyść w walce |
| --- | --- | --- |
| Siła | Większy wzrost, szersze barki, mocniejsze ramiona i uda. Nogi rosną razem z resztą ciała. | Mocniejsze uderzenia i łatwiejsze operowanie ciężką bronią |
| Zręczność | Smuklejsza talia, lżejsza góra ciała, wyraźniej zarysowane łydki i dłuższe nogi. | Sprawniejsze przemieszczanie się i uniki |
| Żywotność | Szerszy tułów i pas, masywniejsza sylwetka z mocnym oparciem na nogach. | Większa pula zdrowia |

### Sześciokąt sylwetek

Sześciokąt pokazuje wynik ręcznego podziału punktów. Kliknięcie wykresu nie zmienia atrybutów. Gracz używa **+** i **−** przy cechach, a strzałką przy liczniku cofa wszystkie punkty. Pula 12 punktów jest robocza. Można zostawić wolne punkty i zapisać postać w trakcie edycji.

| Pozycja | Sylwetka | Siła | Zręczność | Żywotność |
| --- | --- | ---: | ---: | ---: |
| Góra | Kulturysta | 12 | 0 | 0 |
| Prawa góra | Atleta | 6 | 6 | 0 |
| Prawy dół | Akrobata | 0 | 12 | 0 |
| Dół | Zapaśnik | 0 | 6 | 6 |
| Lewy dół | Osiłek | 0 | 0 | 12 |
| Lewa góra | Siłacz | 6 | 0 | 6 |
| Środek | Wszechstronny | 4 | 4 | 4 |
| Przed rozdaniem | Nowicjusz | 0 | 0 | 0 |

Funkcja `proportions` oblicza wszystko od nowa po zmianie punktów. Najpierw zbiera równe trójki dla środka. Następnie łączy pozostałe punkty w pary dla mieszanej sylwetki. Reszta przypada jednej dominującej cesze. Niewydane punkty zachowują udział sylwetki początkowej. Wymiary ciała są średnią ważoną tych wzorów. Przy rozkładzie 7/4/1 otrzymujemy 3 części wszechstronnego, 6 części atlety i 3 części kulturysty.

Przy ocenie następnej wersji porównaj nowicjusza z akrobatą po zasłonięciu etykiet. Akrobata ma wyższy pas, dłuższe nogi i smuklejszą talię. Po cofnięciu punktów postać wraca do poprzednich wymiarów.

## Wyposażenie i ruch

**Działa w kreatorze.** Przycisk z napierśnikiem włącza lub wyłącza przymiarkę. Napierśnik ze skrzydłami i jeden naramiennik zmieniają kształt razem z tułowiem i poruszają się przy oddychaniu. Wymiary nagolenników i sandałów zależą od nóg. Kamień na piersi przyjmuje kolor przepaski. Przymiarka pozostawia punkty bez zmian i nie dodaje graczowi przedmiotu.

**Działa na arenie.** Miecz, topór, włócznia, tarcza, naramiennik, karwasze, nagolenniki i sandały podążają za stawami. Po utracie pancerza napierśnik, naramiennik i nagolenniki znikają. Hełmów jeszcze nie ma. Dopasowanie pancerza powinno zachować rozpoznawalny kształt i ornamenty przedmiotu.

| Element | Co kontrolować podczas ruchu |
| --- | --- |
| Hełm | Wysokość osadzenia na głowie i widoczność oczu w otwartym hełmie |
| Napierśnik i pas | Szerokość klatki i talii osobno, szczególnie przy wysokiej żywotności |
| Naramienniki i karwasze | Pozycję barku, obrót ramienia i zgięcie łokcia podczas bloku |
| Nagolenniki | Długość podudzia i pozycję kolana przy wykroku |
| Miecz i tarcza | Chwyt dłoni i kierunek ostrza. Do porównania zostaw ten sam rozmiar miecza. |

W pierwszej próbie warto oddzielić wymiary rysunku od reguł trafienia. Jeśli siła ma zwiększać zasięg, opisz to jawnie w zasadach walki. W przeciwnym razie powiększenie grafiki mogłoby przypadkiem dać dodatkową przewagę.

## Otwarte pytania o rozwój i wygląd

| System | Możliwy efekt | Pytanie do rozstrzygnięcia |
| --- | --- | --- |
| Atak i obrona | Celność, parowanie i pewniejsza garda | Jak pokazać wpływ obu cech przy porównaniu ciosów? |
| Kondycja | Pula energii, tempo regeneracji, zadyszka | Kiedy opłaca się odpocząć zamiast zaatakować? |
| Charyzma | Prowokacje, mimika, reakcja widowni i ceny | Co można uzyskać prowokacją i jak się przed nią bronić? |
| Magia | Zaklęcia, zmiany wyglądu oczu lub znamiona | Jakie są koszty, ograniczenia i sposoby obrony? |
| Hełmy | Włosy, zarost i ozdoby przy nakryciu głowy | Które cechy wyglądu mają pozostać widoczne pod hełmem? |
| Stan podczas walki | Rany, zadyszka, chwiejąca się postawa, uszkodzenia zbroi | Jak odróżnić niskie zdrowie od braku energii? |
| Historia wojownika | Blizny, wybite zęby, tatuaże za turnieje | Które ślady zostają między walkami i czy gracz może je usunąć? |

Warto sprawdzić te same reguły na przeciwnikach. Jeśli gracz rozpoznaje sposób walki rywala po sylwetce, może zaplanować pierwszą turę jeszcze przed otwarciem statystyk.
