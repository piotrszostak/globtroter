# Plan ramowy

Kolejność i powody: `docs/decyzje.md` (2026-12-13 · Nowy plan rozwoju). Stan: 2026-12-27.

## Etapy
- A. Plan dnia, kopia w pliku, poprawki danych, test na Androidzie – zrobiony, zostały poprawki po teście (niżej)
- **B. Mapa offline – teraz** (szczegóły: `docs/plany/mapa.md`)
- D. Trasy i czas dojazdu (autem) – później
- Przypomnienia .ics, potem pogoda – później
- Przegląd danych tydzień przed wyjazdem (też `npm run miejsca`) – później
- F. Hel i Kampinos – później
- Odkrywaj – później
- E. Notatka, GPX, PDF – później
- G. Pociągi (na start sam link do przewoźnika) – później
- H. Wersja natywna – później

## Teraz: B. Mapa offline
- Zrobiony: B1 pobieranie mapy do telefonu, przygotowane wydanie na GitHub Pages
- Zrobiony: B2 ekran mapy dnia z pinezkami
- Zrobiony: B3 filtry Jedzenie / Noclegi / Parkingi
- Wolny: B3 „wskaż na mapie” dla własnych atrakcji (zgoda na nowe pole położenia jest)
- Czeka na użytkownika: `git push origin gh-pages` i włączenie Pages na koncie (`main` wypchnięty)
- Czeka na użytkownika: test mapy na telefonie, odłożony przez użytkownika (pobranie 24 MB, płynność, GPS)

## Poprawki po teście na telefonie (z etapu A)
- Wolny: tryb dzienny i nocny (kolory nocne i sposób przełączania → szkic i karta)
- Wolny (najpierw szkic): szerokość rozwiniętej karty atrakcji
- Wolny: własna atrakcja bez danych pokazuje „Godziny nieznane” zamiast „Dane sprawdzone <dziś>”
- Wolny (najpierw szkic): szerokość pól daty i godziny, komunikat błędu „Popraw”
