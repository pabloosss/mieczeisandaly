# Instrukcje do pracy nad grą

Zacznij od [modelu gladiatora](docs/GLADIATOR.md), [ustaleń o walce](docs/WALKA.md) i [planu prac](docs/PLAN.md). Przed zmianą sprawdź stan bieżącej gałęzi. Jeśli między dokumentacją a kodem jest rozbieżność, opisz ją przy aktualizacji.

## Kierunek

- Jedyną inspiracją z serii jest druga część *Swords and Sandals*. Projektujemy własne postacie, interfejs, świat i zasoby. Zależy nam na prostej kresce, humorze i czytelności w małej skali.
- Katalog `Swords and Sandals 2 (full v2.0.2) download/` zawiera materiały referencyjne. Nie uruchamiaj tych plików w ramach testów projektu. Nie dołączaj ich do kompilacji, paczek ani zasobów naszej gry.
- Zachowaj tożsamość postaci przy zmianie statystyk. Siłę, zręczność i żywotność powinno być widać na tym samym wojowniku. Uwzględnij także mieszane rozkłady punktów.
- Projektuj sylwetkę razem z punktami mocowania zbroi i broni. Jeśli zmiana dotyczy proporcji, obejrzyj ją w ruchu z założonym wyposażeniem.
- Traktuj wcześniejsze szkice i próby animacji jako materiał projektowy. Odrzuconego filmu z manekinem i stylistyki antycznej wazy nie używaj jako wzorca.

## Kreator i pierwszy pojedynek

- Zachowaj tworzenie postaci od zera. Gracz sam wybiera wygląd i rozdziela punkty. Galeria pokazuje warianty jednej cechy, a sześciokąt tylko obrazuje wynik. Zachowaj odczyt wcześniejszych zapisów.
- Pliki źródłowe są w `kreator/`. Po ich zmianie odtwórz `Kreator_gladiatora.html` poleceniem `python3 kreator/pakuj.py` z katalogu głównego. Zapisuj źródła i zgodną z nimi wersję do pobrania razem. [Instrukcja testu](README.md#sprawdzenie-po-zmianach).
- Pierwszy pojedynek ma być turowy. Uwzględnij dystans, energię, różne rodzaje ciosów, prowokacje, magię i widownię. Rozwój opiera się na ośmiu atrybutach bez drzewka talentów. Szczegóły i nierozstrzygnięte kwestie są w [zasadach walki](docs/WALKA.md).
- Budowa ma próbną pulę 12 punktów, a pięć cech walki osobną pulę 10. Liczby walki zmieniaj tylko w `kreator/rules.js` i aktualizuj tabelę w [zasadach](docs/WALKA.md). Arena odtwarza zdarzenia z zasad i sama nie zmienia wyniku.
- Po stworzeniu postaci gracz trafia od razu na arenę. Zachowaj to przejście. Po zmianach w walce uruchom `node tests/zasady.cjs` i `node tests/arena.cjs`.

## Jak zapisywać ustalenia

1. Przy kolejnych decyzjach aktualizuj właściwy rozdział w języku polskim. Zapisuj, co się zmieniło i jaki ma to wpływ na rozgrywkę lub wygląd. Zastąp nieaktualną zasadę w miejscu, w którym była opisana.
2. Rozróżniaj **ustalenie**, **propozycję** i **wykonanie**. Pozytywna ocena kierunku graficznego nie zatwierdza wszystkich liczb ani mechanik. Sam wpis w dokumentacji nie zamyka zadania.
3. Po wykonaniu funkcji zaznacz jej pozycję w planie i dodaj krótki sposób weryfikacji. Przy pierwszej uruchamialnej wersji dopisz do README wymagania, sposób uruchomienia i sterowanie.
4. Trzymaj się zakresu bieżącego zlecenia. Dobieraj krótkie sprawdzenia do zmienianego elementu. Zgłaszaj, co rzeczywiście sprawdzono i co pozostaje otwarte.
