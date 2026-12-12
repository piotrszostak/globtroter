# Plan: plaster „Mapa” (makieta 2)

Stan: 2026-12-12, plan przedstawiony, czeka na „ok” użytkownika.
Biblioteki wybrane: `docs/decyzje.md` (2026-12-12 · Biblioteka mapy) – jeszcze nie zainstalowane.

## Co zobaczy użytkownik
- W planie dnia przycisk „Mapa” → mapa regionu offline (przesuwanie, przybliżanie, obracanie), kolory jak w makiecie.
- Ponumerowane pinezki atrakcji z planu dnia, w kolejności zwiedzania.
- Przełączniki Atrakcje / Jedzenie / Noclegi / Parkingi; jedzenie, noclegi i parkingi z danych OSM w pliku mapy.
- Podpis „© OpenStreetMap” w rogu mapy.
- Dolny panel: dzień i lista przystanków, przycisk „Plan” wraca do planu.

## Kroki
1. Położenie atrakcji Doliny Kłodzkiej: współrzędne z OSM, przy każdej numer obiektu OSM i data sprawdzenia; nie zgadywać. Logika z testami.
2. Fonty do napisów na mapie skopiowane do aplikacji (offline); najpierw licencja (Protomaps basemaps-assets, w `docs/badania/zrodla-licencje.md` nieopisana). Bez potwierdzenia: mapa bez napisów i karta decyzji.
3. Ekran mapy z pinezkami, filtrami i panelem.
4. Instalacja `maplibre-gl` 6.22.0 i `pmtiles` 4.5.0 (dokładne wersje); plik mapy poza gitem (24 MB) + odtwarzanie jedną komendą.

Podagenci: krok 1 równolegle z krokami 2–3; krok 4 na końcu.

## Jak sprawdzić
Testy położeń i filtrów; podgląd w panelu, także rozmiar telefonu; podgląd z wyłączoną siecią (mapa dalej się wyświetla).

## Poza tym plastrem
Linia trasy, km i czas z makiety (Valhalla – osobny plaster; linia prosta odrzucona), „Start nawigacji”, „Moja pozycja”, wyszukiwarka, Hel i Kampinos.

## Plik mapy
`public/mapy/dolina-klodzka.pmtiles` (24 MB, build Protomaps 20261212, schemat basemap 4.15.2), w `.gitignore`.
Odtworzenie narzędziem `pmtiles` (go-pmtiles 1.31.2 z GitHub protomaps/go-pmtiles, sha256 Linux_x86_64.tar.gz `3ed7dbf4ec2e6dfe5e25b6f70d1ffc932729f93c86db353bf514dd71010a312f`):

    pmtiles extract https://build.protomaps.com/20261212.pmtiles public/mapy/dolina-klodzka.pmtiles --bbox=16.15,50.15,17.0,50.62 --maxzoom=14

Starsze buildy znikają z serwera – przy odtwarzaniu wziąć najnowszą datę.
