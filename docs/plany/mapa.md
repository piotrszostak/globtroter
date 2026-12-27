# Plan: plaster „Mapa” (makieta 2)

Stan: 2026-12-27, B1 i B2 zrobione, z B3 zrobione filtry; stan kroków w `docs/plan.md`.
Biblioteki: `docs/decyzje.md` (2026-12-12 · Biblioteka mapy).

## Co zobaczy użytkownik
- Przy regionie przycisk „Pobierz mapę regionu” (ok. 24 MB, raz, potem offline); mapa nie siedzi w paczce aplikacji.
- W planie dnia przycisk „Mapa” → mapa regionu offline (przesuwanie, przybliżanie, obracanie), kolory jak w makiecie.
- Ponumerowane pinezki atrakcji z planu dnia, w kolejności zwiedzania; „Moja pozycja” (GPS) i przy pinezce „Otwórz w innej aplikacji”.
- Przełączniki Atrakcje / Jedzenie / Noclegi / Parkingi; „wskaż na mapie” dla własnych atrakcji.
- Podpis „© OpenStreetMap” w rogu mapy.
- Dolny panel: dzień i lista przystanków, przycisk „Plan” wraca do planu.

## Plastry (każdy z testami, podglądem i commitem)
B1. Plik mapy poza paczką: wyjąć `public/mapy` z budowania; miejsce pliku do pobrania – karta decyzji (Codeberg albo GitHub Releases, `docs/badania/zrodla-licencje.md`); pobieranie z paskiem postępu i zapis w telefonie (rozważyć OPFS + `FileSource` z pmtiles); instalacja `maplibre-gl` 6.22.0 i `pmtiles` 4.5.0 (dokładne wersje); sprawdzić, czy plik ma restauracje, noclegi i parkingi przy przybliżeniu 14.
   Wynik B1 (2026-12-13): hosting GitHub Pages (aplikacja i mapa pod jednym adresem, `npm run wydanie` → gałąź `gh-pages`); zapis w OPFS, mapa dla MapLibre przez `FileSource`; wiersz „Mapa regionu offline” pod tytułem podróży. Plik przy z14 ma hotele i pensjonaty, restauracje rzadko, parkingów brak (POI Protomaps są przerzedzone do z15) → filtry B3 potrzebują osobnego wycinka OSM albo pliku do z15.
B2. Położenie atrakcji Doliny Kłodzkiej (współrzędne z OSM, numer obiektu i data sprawdzenia; nie zgadywać, logika z testami); fonty napisów mapy w aplikacji (OFL 1.1, opisane w licencjach); ekran mapy z pinezkami dnia i panelem; „Moja pozycja”; „Otwórz w innej aplikacji”.
B3. Filtry Jedzenie / Noclegi / Parkingi (z pliku mapy albo osobnego wycinka OSM – wynik z B1); „wskaż na mapie” dla własnych atrakcji (zmiana zapisu użytkownika → karta decyzji i test starej kopii).
   Filtry (2026-12-27): osobny wycinek OSM, odświeżany `npm run miejsca`; „wskaż na mapie” czeka na kartę decyzji.
Na koniec: krótki test na prawdziwym telefonie (`/na-telefonie`).

Podagenci: w B2 położenia atrakcji równolegle z ekranem mapy.

## Jak sprawdzić
Testy położeń i filtrów; podgląd w panelu, także rozmiar telefonu; zbudowana wersja z wyłączoną siecią (mapa dalej się wyświetla).

## Poza tym etapem
Linia trasy, km i czas z makiety (etap D, Valhalla), wyszukiwarka, Hel i Kampinos.

## Plik mapy
`public/mapy/dolina-klodzka.pmtiles` (24 MB, build Protomaps 20261212, schemat basemap 4.15.2), w `.gitignore`.
Odtworzenie narzędziem `pmtiles` (go-pmtiles 1.31.2 z GitHub protomaps/go-pmtiles, sha256 Linux_x86_64.tar.gz `3ed7dbf4ec2e6dfe5e25b6f70d1ffc932729f93c86db353bf514dd71010a312f`):

    pmtiles extract https://build.protomaps.com/20261212.pmtiles public/mapy/dolina-klodzka.pmtiles --bbox=16.15,50.15,17.0,50.62 --maxzoom=14

Starsze buildy znikają z serwera – przy odtwarzaniu wziąć najnowszą datę.
