# Gladiatorzy 2D

Robocza nazwa projektu. Tworzymy własną grę o walkach na arenie. Chcemy, by po sylwetce rywala można było odgadnąć, w co inwestował punkty, nawet gdy ma na sobie zbroję.

**Działa [kreator gladiatora](kreator/index.html) i walka turowa na arenie.** Po stworzeniu postaci przycisk **Na arenę!** od razu zaczyna pojedynek. Na liście czeka czterech rywali. Nagrody, rozwój między walkami i sklep pozostają w planie.

## Uruchomienie

**[Pobierz Kreator_gladiatora.html](https://github.com/pabloosss/mieczeisandaly/raw/refs/heads/main/Kreator_gladiatora.html)** i otwórz plik w przeglądarce. Wystarczy ten jeden plik. Zawiera grafikę, czcionki i kod. Działa offline.

### Wersja źródłowa

Otwórz lokalnie `kreator/index.html` w aktualnej przeglądarce z włączonym JavaScriptem. Zachowaj wszystkie pliki katalogu obok siebie. Nie potrzeba serwera ani połączenia z internetem. Do pracy nad kreatorem wystarczy katalog `kreator/`. Pozostałe pliki wykonywalne pochodzą z innej gry.

Żeby przygotować wersję w jednym pliku, uruchom w katalogu głównym projektu `python3 kreator/pakuj.py` (Python 3.9 lub nowszy). Skrypt tworzy `Kreator_gladiatora.html`, zawierający również tło i czcionki. W obu wersjach interfejs działa tak samo.

## Sterowanie

1. Wpisz imię w pustym polu pod gladiatorem. Przy starcie i po wybraniu **Nowa postać** widzisz łysego gladiatora z neutralną miną, bez zarostu i dodatków.
2. Wybierz kolor skóry, fryzurę, zarost, minę, dodatek i kolor przepaski. Kolor włosów i kolor zarostu ustawiasz osobno. Kliknij nazwę między strzałkami, żeby porównać warianty na swojej postaci. Lupa przy imieniu przybliża twarz.
3. W zakładce **Budowa** rozdaj 12 wolnych punktów między siłę, zręczność i żywotność, a w zakładce **Walka** 10 punktów między atak, obronę, charyzmę, kondycję i magię. Każda cecha zaczyna od zera. Przyciski **+** i **−** zmieniają ją o jeden punkt. Strzałka przy liczniku cofa cały podział. Sześciokąt pokazuje wynik na bieżąco.
4. Kliknij ikonę napierśnika przy imieniu i zmień atrybuty. Pancerz dopasowuje się do sylwetki. To przymiarka, którą możesz wyłączyć tym samym przyciskiem.
5. Użyj **Cofnij** lub strzałki w prawo, żeby cofnąć albo ponowić ostatnią zmianę. Działają też **Ctrl+Z** i **Ctrl+Y**. W polu imienia tymi skrótami steruje przeglądarka.
6. Kliknij **Na arenę!**, żeby zapisać postać i od razu walczyć. Przycisk z haczykiem tylko zapisuje postać. W **Moich postaciach** możesz wczytać lub usunąć zapis i zacząć nową postać. Po wczytaniu możesz zaktualizować zapis albo zachować kopię.

Na telefonie przełączaj się między zakładkami **Wygląd** i **Atrybuty**. Przyciski zapisu i wejścia na arenę są pod atrybutami. Zapisy z poprzedniej wersji kreatora pozostają dostępne.

### Na arenie

Ty i rywal wykonujecie po jednej akcji na zmianę. Wybierz akcję przyciskiem na dole. Widać na nim szansę powodzenia i koszt energii. Najedź na przycisk, żeby zobaczyć obrażenia i działanie. Wyszarzona akcja po kliknięciu wyjaśnia, czego brakuje. [Pełne zasady](docs/WALKA.md).

| Klawisz | Akcja | Klawisz | Akcja |
| --- | --- | --- | --- |
| ← → | Cofnij się, podejdź | B, O | Blok, odpoczynek |
| ↑, Q | Skok, szarża | P, T | Prowokacja, porwanie tłumu |
| 1, 2, 3 | Cios szybki, zwykły, mocny | Z, X, C | Kula ognia, leczenie, mikstura |
| 4 | Odepchnięcie | | |

Po wygranej możesz zmierzyć się z następnym rywalem. Kolejność rywali zaczyna się od nowa po powrocie do kreatora.

### Zapisy

Zapisy są lokalne. Wracaj do tego samego pliku w tej samej przeglądarce i profilu. Przeniesienie pliku, wyczyszczenie danych przeglądarki lub tryb prywatny mogą spowodować utratę dostępu do zapisów.

## Sprawdzenie po zmianach

Przy zainstalowanych Node.js, pakiecie `playwright` i jego przeglądarce Chromium uruchom `node tests/kreator.cjs`. Aby sprawdzić wersję jednoplikową, podaj jej ścieżkę jako argument, np. `node tests/kreator.cjs Kreator_gladiatora.html`. Test uruchamia osobny profil i sprawdza ręczny wybór wyglądu, historię zmian, podział punktów, przymiarkę, widok mobilny i zapis postaci.

`node tests/zasady.cjs` sprawdza same zasady walki i nie potrzebuje przeglądarki. `node tests/arena.cjs` przechodzi z kreatora na arenę i rozgrywa walki ze wszystkimi rywalami na trzech rozmiarach ekranu. Też przyjmuje ścieżkę wersji jednoplikowej. Do samej gry te narzędzia są zbędne.

## Gdzie zacząć

| Dokument | Co w nim znajdziesz |
| --- | --- |
| [Instrukcje dla osób i agentów pracujących nad grą](AGENTS.md) | Jak kontynuować projekt i zapisywać kolejne decyzje |
| [Gladiator i jego rozwój](docs/GLADIATOR.md) | Wygląd, statystyki, dopasowanie pancerza i pomysły do sprawdzenia |
| [Zasady walki](docs/WALKA.md) | Ustalenia dotyczące tur, ośmiu atrybutów, energii i dystansu |
| [Plan prac i otwarte pytania](docs/PLAN.md) | Czego brakuje, w jakiej kolejności to zrobić i jak sprawdzić wynik |

## Następny cel

[Pojedynek turowy](docs/WALKA.md) działa. Następny etap to [powód, by wrócić na arenę](docs/PLAN.md#3-powód-by-wrócić-na-arenę): doświadczenie, złoto i sklep po wygranej walce.

Docelowy przebieg rozgrywki do sprawdzenia to stworzenie gladiatora, walka, nagroda, rozwój lub zakup sprzętu i kolejne starcie z trudniejszym rywalem.
