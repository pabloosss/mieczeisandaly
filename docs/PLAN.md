# Czego brakuje do grywalnej wersji

[Start](../README.md) · [Gladiator i jego rozwój](GLADIATOR.md)

**Stan początkowy, 27 grudnia 2026 r.** Wybraliśmy wstępny kierunek wyglądu postaci. W repozytorium przed dodaniem dokumentacji znajdowały się wyłącznie materiały referencyjne. Poniżej jest proponowana kolejność prac. Puste pola oznaczają rzeczy do wykonania lub rozstrzygnięcia.

**Kreator v1** działa jako osobny podgląd w przeglądarce. Nie wybraliśmy jeszcze docelowego silnika gry. [Uruchomienie i sterowanie](../README.md).

## 1. Jedna postać, różne sylwetki

**Cel** — sprawdzić, czy gracz widzi skutki rozdania punktów, a sprzęt pasuje również w ruchu.

- [ ] Wybrać platformę docelową i silnik. Dodać minimalny uruchamialny projekt oraz instrukcję startu.
- [ ] Przygotować własną postać 2D z oddzielną głową, tułowiem, miednicą, dłońmi, stopami i zginanymi kończynami.
- [x] Dodać podgląd rozdzielania i cofania punktów siły, zręczności i żywotności. Zapewnić możliwość powrotu do wyglądu początkowego.
- [ ] Dodać przełączany zestaw wyposażenia z napierśnikiem, naramiennikiem, nagolennikami, mieczem i tarczą.
- [ ] Przygotować stanie w gotowości, zamach, wykrok, trafienie, powrót do gardy i blok. Obejrzeć ruch w obie strony.

### Co można już sprawdzić

W kreatorze wybierz portret, cofnij punkty i wybierz kolejno rogi sześciokąta oraz jego środek. Ta sama głowa powinna pasować do siedmiu różnych sylwetek. Zmień rozkład ręcznie i zapisz postać. Zamknij plik, otwórz go ponownie i sprawdź imię, wygląd i punkty w zapisanej postaci.

### Pełna próba po dodaniu wyposażenia

1. Bez podpisów porównać start, trzy warianty po 12 punktów w jednej cesze oraz wariant mieszany 6 siły i 6 żywotności. Zwrócić szczególną uwagę na zręczność.
2. Na każdej sylwetce założyć ten sam komplet i wykonać cios oraz blok. Dłoń trzyma rękojeść, napierśnik nie zasłania głowy, elementy stykają się w stawach, a stopa podporowa nie ślizga się.
3. Cofnąć wszystkie punkty. Rozdać je ponownie w odwrotnej kolejności. Postać o tych samych statystykach ma wyglądać tak samo.

## 2. Pierwszy pojedynek

**Cel** — rozegrać od początku do końca starcie z jednym przeciwnikiem na jednej arenie. Roboczo zakładamy walkę turową. Przed kodowaniem trzeba ustalić poniższe reguły.

| Decyzja | Wariant na początek | Co sprawdzić |
| --- | --- | --- |
| Kolejność i dystans | Naprzemienne tury, jedna akcja na turę. Dystans bliski lub daleki. | Czy gracz rozumie, kiedy może trafić i po co robić krok? |
| Akcje i energia | Krok, szybki cios, mocny cios, blok i odpoczynek. Odpoczynek dostępny także przy zerowej energii. | Czy mocny cios ma koszt, który czasem uzasadnia wybór szybkiego? |
| Trafienie i obrona | W zasięgu cios trafia. Blok zmniejsza obrażenia następnego ataku do początku własnej tury. | Czy wynik jest zrozumiały bez tabel i czy można przełamać obronę? |
| Zasięg i pancerz | Broń określa zasięg, pancerz redukuje obrażenia. Model postaci nie zmienia samoczynnie tych wartości. | Czy ciężki pancerz nie uniemożliwia zakończenia walki? |
| Zachowanie rywala | Podejdź, jeśli jesteś za daleko. Przy braku energii odpocznij. W zwarciu reaguj na stan walki. | Czy rywal potrafi wygrać i czy nie powtarza bez końca bloku lub odpoczynku? |
| Koniec starcia | Przy zerowym zdrowiu przerwać turę i pokazać wynik oraz rewanż. | Czy po rozstrzygnięciu nie dochodzi do dodatkowego ciosu? |

- [ ] Ustalić liczby próbne dla zdrowia, energii, kosztów akcji, obrażeń i redukcji. Zapisać je w jednym miejscu.
- [ ] Zbudować reguły walki i przeciwnika. Rozliczać jedną akcję dokładnie raz, niezależnie od tempa animacji.
- [ ] Pokazać zdrowie i energię obu stron, aktywną turę, dystans, koszt i przewidywany skutek akcji. Wyjaśnić niedostępną akcję.
- [ ] Dodać reakcje na trafienie, blok, wyczerpanie, porażkę i zwycięstwo. Zsynchronizować efekt trafienia z chwilą kontaktu broni.
- [ ] Sprawdzić wygraną, przegraną i rewanż. Powtórzyć walkę dwiema różnymi sylwetkami i ocenić, czy opłaca się zmienić taktykę.

## 3. Powód, by wrócić na arenę

**Cel** — po pierwszej walce podjąć decyzję, której skutek da się odczuć w następnym starciu.

- [x] Kreator, imię, wygląd, atrybuty, lokalny zapis i odczyt gladiatora. Pierwsza wersja przyjmuje 12 punktów na próbę.
- [ ] Ustalić ostateczną liczbę punktów na start i przy awansie.
- [ ] Doświadczenie, złoto, nagrody i konsekwencje porażki. Ustalić, czy można ponownie walczyć tym samym zawodnikiem.
- [ ] Ekwipunek, porównanie przedmiotów i pierwszy sklep. Sprawdzić koszt noszenia ciężkiego sprzętu.
- [ ] Drugi przeciwnik o odmiennej budowie i taktyce. Następnie pierwszy turniej z rozpoznawalnym mistrzem oraz nagrodą.
- [ ] Rozszerzyć zapis o wyposażenie, złoto oraz postęp rozgrywki. Po wczytaniu kolejna walka powinna być dostępna bez ponownego odbierania nagrody.

## 4. Dalsze decyzje

Po pierwszej serii walk ocenić dodatkowe statystyki, prowokacje, magię, trwałe ślady pojedynków i zużycie sprzętu. Osobno zaplanować własną nazwę gry, oprawę aren, dźwięki, muzykę, rozkład trudności i zakres kampanii.

Przed udostępnieniem gry sprawdzić pochodzenie zasobów i zawartość paczki. Materiały referencyjne trzymać poza wydaniem.
