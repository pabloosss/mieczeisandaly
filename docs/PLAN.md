# Czego brakuje do grywalnej wersji

[Start](../README.md) · [Gladiator i jego rozwój](GLADIATOR.md)

**Stan początkowy, 27 grudnia 2026 r.** Wybraliśmy wstępny kierunek wyglądu postaci. W repozytorium przed dodaniem dokumentacji znajdowały się wyłącznie materiały referencyjne. Poniżej jest proponowana kolejność prac. Puste pola oznaczają rzeczy do wykonania lub rozstrzygnięcia.

**Kreator i walka** działają w przeglądarce bez dodatkowego silnika, na JavaScripcie i SVG. Docelowa platforma wydania pozostaje otwarta. [Uruchomienie i sterowanie](../README.md).

## 1. Jedna postać, różne sylwetki

**Cel** — sprawdzić, czy gracz widzi skutki rozdania punktów, a sprzęt pasuje również w ruchu.

- [ ] Wybrać platformę docelową i silnik. Dodać minimalny uruchamialny projekt oraz instrukcję startu.
- [x] Przygotować własną postać 2D z oddzielną głową, tułowiem, miednicą, dłońmi, stopami i zginanymi kończynami.
- [x] Dodać podgląd rozdzielania i cofania punktów siły, zręczności i żywotności. Zapewnić możliwość powrotu do wyglądu początkowego.
- [x] Umożliwić tworzenie gladiatora od zera bez gotowych postaci, losowania wyglądu i automatycznego podziału punktów.
- [x] Dodać galerię wariantów jednej cechy, zbliżenie twarzy i historię zmian.
- [x] Udostępnić przymiarkę napierśnika, naramiennika, nagolenników i sandałów dopasowanych do sylwetki podczas oddychania.
- [x] Dodać miecz, tarczę i mocowania wyposażenia do ruchu w walce.
- [x] Przygotować stanie w gotowości, zamach, wykrok, trafienie, powrót do gardy i blok. Obejrzeć ruch w obie strony.

### Co można już sprawdzić

1. Otwórz kreator i sprawdź puste imię, neutralną minę, brak włosów, zarostu i dodatków oraz podział 0/0/0 z 12 wolnymi punktami. Wybór **Nowa postać** powinien przywrócić ten sam stan.
2. Wpisz imię. Wybierz różne kolory włosów i zarostu oraz zmień kolor przepaski. Sprawdź, czy każda opcja zmienia tylko wybrany element.
3. Przyciskami **+** i **−** odtwórz [rozkłady punktów](GLADIATOR.md#sześciokąt-sylwetek). Sprawdź, czy postać zachowuje rysy twarzy, kliknięcie wykresu nie zmienia punktów, a cofnięcie całego podziału zachowuje imię i wygląd.
4. Zapisz postać, otwórz ponownie ten sam plik i wczytaj zapis. Porównaj imię, wygląd i punkty. Jeśli masz zapis z poprzedniej wersji, sprawdź też jego odczyt.
5. Przybliż twarz lupą, kliknij nazwę fryzury i wybierz inny wariant. Cofnij i ponów zmianę. Przy zmianie postaci sprawdź, czy można wrócić do niezapisanego wyglądu.
6. Włącz przymiarkę, porównaj skrajne sylwetki oraz podział 6/0/6. Przy zmianie koloru przepaski sprawdź ozdobę napierśnika. Po wyłączeniu przymiarki punkty i wygląd mają pozostać bez zmian.

### Pełna próba po dodaniu broni i animacji walki

1. Bez podpisów porównać start, trzy warianty po 12 punktów w jednej cesze oraz wariant mieszany 6 siły i 6 żywotności. Zwrócić szczególną uwagę na zręczność.
2. Na każdej sylwetce założyć ten sam komplet i wykonać cios oraz blok. Dłoń trzyma rękojeść, napierśnik nie zasłania głowy, elementy stykają się w stawach, a stopa podporowa nie ślizga się.
3. Cofnąć wszystkie punkty. Rozdać je ponownie w odwrotnej kolejności. Postać o tych samych statystykach ma wyglądać tak samo.

## 2. Pierwszy pojedynek

**Cel** — rozegrać od początku do końca starcie z jednym przeciwnikiem na jednej arenie. Ustaliliśmy walkę turową, osiem atrybutów i rozwój bez drzewka talentów. [Zasady walki i lista akcji](WALKA.md) opisują docelowy zakres. Pierwsza wersja działa. Tabela pokazuje pytania, na które trzeba odpowiedzieć, grając.

| Decyzja | Wariant na początek | Co sprawdzić |
| --- | --- | --- |
| Kolejność i dystans | Naprzemienne tury, jedna akcja na turę. Porównujemy odległość z zasięgiem broni. | Czy gracz rozumie, kiedy może trafić i po co robić krok? |
| Akcje i energia | Krok, cios szybki, zwykły albo mocny, blok i odpoczynek. Odpoczynek dostępny także przy zerowej energii. | Czy mocny cios ma koszt, który czasem uzasadnia wybór szybkiego? |
| Trafienie i obrona | Zasięg pozwala wykonać atak. Przy rozliczaniu ciosu uwzględniamy celność atakującego i obronę rywala. | Czy wynik jest zrozumiały bez tabel i czy można przełamać obronę? |
| Zasięg i pancerz | Broń określa zasięg, pancerz redukuje obrażenia. Model postaci nie zmienia samoczynnie tych wartości. | Czy ciężki pancerz nie uniemożliwia zakończenia walki? |
| Zachowanie rywala | Podejdź, jeśli jesteś za daleko. Przy braku energii odpocznij. W zwarciu reaguj na stan walki. | Czy rywal potrafi wygrać i czy nie powtarza bez końca bloku lub odpoczynku? |
| Koniec starcia | Przy zerowym zdrowiu przerwać turę i pokazać wynik oraz rewanż. | Czy po rozstrzygnięciu nie dochodzi do dodatkowego ciosu? |

- [x] Ustalić próbną pulę punktów dla ośmiu atrybutów i sposób wczytywania starszych postaci z trzema cechami.
- [x] Dodać skok, szarżę oraz odepchnięcie przy różnych odległościach.
- [x] Dodać prowokację, reakcje widowni, zaklęcia i mikstury.
- [x] Ustalić liczby próbne dla zdrowia, energii, kosztów akcji, obrażeń i redukcji. Zapisać je w jednym miejscu.
- [x] Zbudować reguły walki i przeciwnika. Rozliczać jedną akcję dokładnie raz, niezależnie od tempa animacji.
- [x] Pokazać zdrowie i energię obu stron, aktywną turę, dystans, koszt i przewidywany skutek akcji. Wyjaśnić niedostępną akcję.
- [x] Dodać reakcje na trafienie, blok, wyczerpanie, porażkę i zwycięstwo. Zsynchronizować efekt trafienia z chwilą kontaktu broni.
- [x] Sprawdzić wygraną, przegraną i rewanż (`node tests/arena.cjs`).
- [ ] Powtórzyć walkę dwiema różnymi sylwetkami i ocenić, czy opłaca się zmienić taktykę.

**Jak sprawdzić.** Stwórz postać, kliknij **Na arenę!** i spróbuj uderzyć z daleka. Gra powinna podać powód odmowy. Podejdź lub zaszarżuj, porównaj trzy ciosy, wyczerp energię i odpocznij. Wygraj, zagraj rewanż i przejdź do następnego rywala.

## 3. Powód, by wrócić na arenę

**Cel** — po pierwszej walce podjąć decyzję, której skutek da się odczuć w następnym starciu.

- [x] Kreator, imię, wygląd, atrybuty, lokalny zapis i odczyt gladiatora. Pierwsza wersja przyjmuje 12 punktów na próbę.
- [ ] Ustalić ostateczną liczbę punktów na start i przy awansie.
- [ ] Doświadczenie, złoto, nagrody i konsekwencje porażki. Ustalić, czy można ponownie walczyć tym samym zawodnikiem.
- [ ] Ekwipunek, porównanie przedmiotów i pierwszy sklep. Sprawdzić koszt noszenia ciężkiego sprzętu.
- [x] Kolejni przeciwnicy o odmiennej budowie, broni i taktyce.
- [ ] Pierwszy turniej z rozpoznawalnym mistrzem oraz nagrodą.
- [ ] Rozszerzyć zapis o wyposażenie, złoto oraz postęp rozgrywki. Po wczytaniu kolejna walka powinna być dostępna bez ponownego odbierania nagrody.

## 4. Dalsze decyzje

Po pierwszej serii walk ocenić balans ośmiu atrybutów, prowokacji i magii. Rozważyć trwałe ślady pojedynków i zużycie sprzętu. Osobno zaplanować własną nazwę gry, oprawę aren, dźwięki, muzykę, rozkład trudności i zakres kampanii.

Przed udostępnieniem gry sprawdzić pochodzenie zasobów i zawartość paczki. Materiały referencyjne trzymać poza wydaniem.
