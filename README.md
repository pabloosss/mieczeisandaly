# Gladiatorzy 2D

Robocza nazwa projektu. Tworzymy własną grę o walkach na arenie. Chcemy, by po sylwetce rywala można było odgadnąć, w co inwestował punkty, nawet gdy ma na sobie zbroję.

**Pierwszy działający element to [kreator gladiatora](kreator/index.html).** Na tym etapie można tworzyć i zapisywać postacie. Walka i wyposażenie pozostają w planie.

## Uruchomienie

Otwórz lokalnie `kreator/index.html` w aktualnej przeglądarce z włączonym JavaScriptem. Zachowaj wszystkie pliki katalogu obok siebie. Nie potrzeba serwera ani połączenia z internetem. Do pracy nad kreatorem wystarczy katalog `kreator/`. Pozostałe pliki wykonywalne pochodzą z innej gry.

Żeby przygotować wersję w jednym pliku, uruchom w katalogu głównym projektu `python3 kreator/pakuj.py` (Python 3.9 lub nowszy). Skrypt tworzy `Kreator_gladiatora.html`, zawierający również tło i czcionki. W obu wersjach interfejs działa tak samo.

## Sterowanie

1. Wpisz imię w pustym polu pod gladiatorem. Przy starcie i po wybraniu **Nowa postać** widzisz łysego gladiatora z neutralną miną, bez zarostu i dodatków.
2. Wybierz kolor skóry, fryzurę, zarost, minę, dodatek i kolor przepaski. Kolor włosów i kolor zarostu ustawiasz osobno.
3. Rozdaj 12 wolnych punktów między siłę, zręczność i żywotność. Każda cecha zaczyna od zera. Przyciski **+** i **−** zmieniają ją o jeden punkt. Strzałka przy liczniku cofa cały podział. Sześciokąt pokazuje wynik na bieżąco.
4. Kliknij **Zapisz postać**. W **Moich postaciach** możesz wczytać lub usunąć zapis i zacząć nową postać. Po wczytaniu możesz zaktualizować zapis albo zachować kopię.

Na telefonie przełączaj się między zakładkami **Wygląd** i **Atrybuty**. Zapisy z poprzedniej wersji kreatora pozostają dostępne.

Zapisy są lokalne. Wracaj do tego samego pliku w tej samej przeglądarce i profilu. Przeniesienie pliku, wyczyszczenie danych przeglądarki lub tryb prywatny mogą spowodować utratę dostępu do zapisów.

## Gdzie zacząć

| Dokument | Co w nim znajdziesz |
| --- | --- |
| [Instrukcje dla osób i agentów pracujących nad grą](AGENTS.md) | Jak kontynuować projekt i zapisywać kolejne decyzje |
| [Gladiator i jego rozwój](docs/GLADIATOR.md) | Wygląd, statystyki, dopasowanie pancerza i pomysły do sprawdzenia |
| [Plan prac i otwarte pytania](docs/PLAN.md) | Czego brakuje, w jakiej kolejności to zrobić i jak sprawdzić wynik |

## Następny cel

Chcemy sprawdzić, jak ten sam zestaw wyposażenia układa się podczas ciosu i bloku na każdej z sylwetek. Gdy sylwetki da się odróżnić w ruchu, można wykorzystać ten model w pierwszym pojedynku.

Docelowy przebieg rozgrywki do sprawdzenia to stworzenie gladiatora, walka, nagroda, rozwój lub zakup sprzętu i kolejne starcie z trudniejszym rywalem.
