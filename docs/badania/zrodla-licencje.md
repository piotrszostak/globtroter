# Źródła danych i bibliotek – licencje i warunki (planer podróży offline)

Data sprawdzenia: **2026-12-12**; uzupełnienia **2026-12-13** (link przy „© OpenStreetMap”, fonty Protomaps, serwer Valhalla FOSSGIS, hosting pliku mapy, PKP PLK / KM / PKP Intercity) – oznaczone przypisami [47]–[57]. Kontekst: aplikacja mobilna, jeden użytkownik, dane lokalne na telefonie, regiony testowe: okolice Kłodzka, Półwysep Helski, Kampinos.
To streszczenie stron źródłowych, nie porada prawna. Treść stron traktowana jako dane.

Legenda kolumny „Offline OK?”: **tak** – licencja pozwala trzymać dane na urządzeniu bez limitu; **warunkowo** – są ograniczenia; **nie** – warunki zakazują trwałego zapisu.

---

## 1. Dane mapowe

| Źródło | Licencja | Wymagane uznanie autorstwa | Offline OK? | Koszt | Ryzyko |
|---|---|---|---|---|---|
| **OpenStreetMap (dane)** | ODbL 1.0 [1] | „© OpenStreetMap” / „© OpenStreetMap contributors” + informacja, że dane są na ODbL i link do openstreetmap.org/copyright [1][3] | **tak** | 0 zł | Share-alike dla **bazy pochodnej** używanej publicznie (patrz niżej) |
| **Geofabrik – wycinki .osm.pbf** (do budowy grafu tras) | ODbL 1.0 (dane OSM) [4] | jak OSM | **tak** | 0 zł; Polska 2,0 GB, dolnośląskie 175 MB, pomorskie 114 MB, mazowieckie 290 MB [4] | niskie |
| **Protomaps basemap (PMTiles, dzienne buildy)** | kafle = „Produced Work” z OSM na ODbL; kod BSD-3; styl wizualny CC0 [5][6] | © OpenStreetMap (wymagane); Protomaps – mile widziane, niewymagane [6] | **tak** – wycinek regionu `pmtiles extract`, z `--maxzoom` do zmniejszenia rozmiaru [5] | 0 zł; nie linkować bezpośrednio do buildów (adresy się zmieniają, hotlinking odradzany) – skopiować do siebie [5] | niskie; fonty i sprite'y w osobnym repo `basemaps-assets` – fonty SIL OFL 1.1, sprite'y z ikon MIT (patrz sekcja 7) [47][48] |
| **OpenMapTiles (schemat, np. kafle MapTiler/OpenFreeMap)** | kod BSD-3; projekt/schemat CC-BY 4.0 [7][8] | widoczne „© OpenMapTiles” (link do openmaptiles.org) **oraz** „© OpenStreetMap contributors” [8] | tak | 0 zł (zwolnienie z atrybucji tylko odpłatnie przez MapTiler) [8] | dodatkowa atrybucja do pilnowania; brak powodu, by wybierać zamiast Protomaps |

### Co share-alike ODbL znaczy dla naszej lokalnej bazy
- Share-alike (§4.4) dotyczy bazy pochodnej, którą „używasz publicznie”; „publicznie” = wobec osób innych niż Ty [9]. **Prywatne użycie przez jednego użytkownika nie uruchamia obowiązku udostępnienia.**
- Gdy **rozpowszechniamy aplikację z wbudowanym wycinkiem OSM** (np. w sklepie), przekazujemy bazę/produkt – trzeba dać atrybucję i zaoferować odbiorcom kopię danych w formie maszynowej (§4.6) [9][2]. Dla niezmienionego wycinka wystarczy wskazać źródło (Geofabrik/Protomaps).
- Mapa (obrazek, render) to zwykle „Produced Work” – może mieć inną licencję niż dane, ale wynik służący do wyciągania danych jest już bazą [2].
- **Własne dane użytkownika (notatki, plany, oceny)** trzymane osobno i tylko odwołujące się do obiektów OSM = „Collective Database” → nie podlegają share-alike [9][10]. Ryzyko pojawia się przy **mieszaniu** danych z innych źródeł z danymi OSM w jednej tabeli (np. scalanie listy restauracji z Google z POI OSM i usuwanie duplikatów) [10].
- Atrybucja w aplikacji: w rogu mapy, czytelna; może się zwinąć po 5 s lub po przesunięciu mapy, ale wtedy licencja ma być łatwa do znalezienia (przycisk „(i)”, ekran „O aplikacji”). Nie wolno jej od początku chować za przyciskiem [3].
- **Link do openstreetmap.org/copyright (sprawdzone 2026-12-13):** link nie jest bezwzględnie wymagany – to jeden ze sposobów; wytyczne podają, że można to zrobić, czyniąc tekst „OpenStreetMap” linkiem do openstreetmap.org/copyright. Wymagane jest, by użytkownik mógł dotrzeć do informacji o licencji i pochodzeniu danych; przy ekranie startowym bez linku – link w łatwo dostępnym miejscu (np. pozycja menu „Licencje danych”). W materiałach drukowanych/PDF adres openstreetmap.org/copyright musi być wypisany [3].
- **Offline:** wytyczne nie mówią osobno o aplikacjach offline (strona nie podaje) [3]. Wniosek dla nas: „© OpenStreetMap” jako link do openstreetmap.org/copyright (działa, gdy jest sieć) **i** w „O aplikacji” wypisany adres oraz krótka informacja, że dane są na ODbL – czytelne także bez sieci (nasze założenie, zgodne z zasadą „łatwo znaleźć”).

### Hosting pliku mapy (.pmtiles, dziesiątki MB) – sprawdzone 2026-12-13

| Opcja | Limit rozmiaru | Warunki | Koszt | Ryzyko |
|---|---|---|---|---|
| **GitHub Releases** (USA) | każdy plik < 2 GiB; brak limitu łącznego rozmiaru wydania i transferu [51]; w samym repo pliki > 100 MiB blokowane, ostrzeżenie od 50 MiB → plik mapy nie do gita, tylko do wydania [52] | ogólne warunki GitHub (nie czytane w tym sprawdzeniu) | 0 zł | niskie; nie europejskie |
| **Codeberg** (Codeberg e.V., warunki odwołują się do prawa niemieckiego; siedziby wprost strona nie podaje) – wydania Forgejo | limit pojedynczego załącznika – strona nie podaje; próg „1,5 GiB pakietów, LFS i załączników” na konto, powyżej prośba o zgodę; „brak limitu dla uzasadnionych zastosowań”, ale duże projekty mogą być przejrzane [53] | publiczna treść na wolnej licencji (CC NC/ND niedozwolone); repozytoria prywatne nie jako „osobista chmura”; brak gwarancji dostępności [53][54] | 0 zł | niskie–średnie: wycinki OSM na ODbL pasują do zasad; kilka regionów × dziesiątki MB mieści się w 1,5 GiB, każda nowa wersja mapy dolicza się do progu |

Wniosek: **Codeberg Releases** (europejski, zgodny z licencją danych), GitHub Releases jako zapas. Niesprawdzone: czy oba serwują pliki wydań z nagłówkami CORS i obsługą zapytań zakresowych (HTTP Range) – potrzebne tylko, gdyby aplikacja czytała plik zdalnie zamiast pobrać go w całości do telefonu.

## 2. Biblioteki mapowe

| Biblioteka | Licencja | Uznanie autorstwa | Offline OK? | Najnowsza wersja | Ryzyko |
|---|---|---|---|---|---|
| **MapLibre GL JS** (web/PWA, WebView) | BSD-3-Clause (+ fragmenty: mapbox-gl-js ≤1.13 BSD-3, glfx.js MIT-podobna, d3-color BSD) [11][12] | zachować nota licencyjną w dystrybucji binarnej [11] | tak – z biblioteką `pmtiles` (protokół dla GL JS) [13] | **6.22.0, 2026-12-10** (npm) [12] | niskie |
| **MapLibre Native** (Android/iOS) | BSD-2-Clause [14] | nota licencyjna w dokumentacji/materiałach aplikacji [14] | **tak** – PMTiles z pliku lokalnego `pmtiles://file://…` lub `pmtiles://asset://…`; ale PMTiles **nie** działa z mechanizmem „offline packs” i cache [16] | Android **13.5.5 (3 gru)**, iOS **7.1.0 (25 lis)** [15]; PMTiles od Android 11.7/11.8 i iOS 6.10 [16][17] | niskie; adres po `pmtiles://` musi być pełny [16] |
| **PMTiles** (format + biblioteki) | implementacje BSD-3, specyfikacja CC0/domena publiczna [13] | nie | **tak** – jeden plik, czytany lokalnie [13] | npm `pmtiles` **4.5.0, 2026-08-10** [12]; spec v3 [13] | niskie |
| `@protomaps/basemaps` (style) | BSD-3 (kod), CC0 (wygląd) [6] | nie | tak | **5.7.2, 2026-03-10** [12] | niskie |

## 3. Wyznaczanie tras

| Silnik | Licencja | Offline na telefonie | Profile | Najnowsza wersja | Ryzyko |
|---|---|---|---|---|---|
| **GraphHopper** | Apache 2.0 (świadomie, by dało się wbudować w zamknięty produkt) [18] | **„no longer officially supported”** (ang. „już oficjalnie nie wspierane”) – ma działać na Androidzie, demo tylko w 1.0; zalecany jest tryb online /navigate [18]; zgłoszone problemy ze „scoped storage” Androida [19] | car, bike, racingbike, mtb, foot, hike, truck, bus, motorcycle; własne profile; **transport publiczny z GTFS** [18] | **11.1, 29 wrz** (rok na stronie niewidoczny; po 11.0 z 14.10.2025) [20] | **wysokie dla offline**: utrzymanie wersji mobilnej na własną rękę |
| **Valhalla** | MIT [21] | **tak, z założenia**: kafle hierarchiczne o małym zużyciu pamięci, „offline routing”, używana na iOS/Android [21]; wrapper **valhalla-mobile** (MIT, Android AAR / iOS Swift Package), trasy liczone wyłącznie z kafli na urządzeniu [22][23] | auto, pedestrian, bicycle, multimodal z transportem publicznym (kostowanie w czasie działania) [21] | Valhalla **3.9.3, 2026-11-17** [24]; valhalla-mobile **0.6.6, 16 lis** [25] | średnie: wrapper młody (0.x), obsługuje głównie liczenie tras [22] |
| **Valhalla – publiczny serwer FOSSGIS** (valhalla1.openstreetmap.de) | serwer demonstracyjny FOSSGIS e.V. z grafem całej planety, „fair usage” jak serwery demo OSRM i Nominatim, egzekwowany limitami [21]; warunki FOSSGIS: najwyżej **1 zapytanie/s**, jeden serwer, **bez gwarancji dostępności**, głównym celem jest obsługa ich strony i twórców OSM [50]; dyskusja opiekunów: limit na użytkownika, dopuszczone serie do 10 zapytań, serwer „nieużyteczny dla usług produkcyjnych osób trzecich” [49] | **nie dotyczy** – wymaga sieci | jak Valhalla | – | aplikacje dla użytkowników końcowych: zgłosić w GitHub Discussions i wysyłać nagłówek `X-Client-Id` [21]; najwyżej rzadkie użycie online jako dodatek; **offline liczymy na urządzeniu** (valhalla-mobile + własne kafle) |
| **OSRM** | BSD-2-Clause [26] | **nie** – README opisuje tylko Docker/serwer i wiązania Node/Python; brak wsparcia mobilnego [26] | car/bike/foot (profile Lua) | **v26.11.0, 1 lis** [27] | wysokie: wymaga serwera → sprzeczne z offline |

## 4. Rozkłady jazdy (GTFS)

| Feed / region | Licencja / warunki | Uznanie autorstwa | Offline OK? | Koszt | Ryzyko |
|---|---|---|---|---|---|
| **Koleje Dolnośląskie** (Kłodzko) – kolejedolnoslaskie.pl/rozklady-gtfs | statyczny GTFS „bezterminowo i bez zgody”, na własne ryzyko; dostęp przez stronę opisany jako **testowy**, może zostać zmieniony/ograniczony; dla stałego dostępu kontakt mailowy z przewoźnikiem; aktualizacja raz dziennie [28] | dla GTFS: niewskazane; dla GTFS-RT: podać źródło i czas pozyskania [28] | tak | 0 zł | **średnie**: plik za loginem (podanym publicznie na stronie), status „testowy”; stopka „All rights reserved” |
| **Polskie pociągi (mkuran.pl `polish_trains.zip`)** – obejmuje KD, **Polregio (Hel: Gdynia–Hel)**, SKM Trójmiasto, Koleje Mazowieckie, PKP Intercity; rozkład z PKP PLK [29] | warunki ponownego wykorzystania PKP PLK + KM [29]; PKP PLK: bezpłatnie, **obowiązek podania źródła, czasu wytworzenia i pozyskania informacji oraz poinformowania PKP PLK o przetwarzaniu** [30] | PKP PLK (+ Koleje Mazowieckie), data pozyskania [30] | tak | 0 zł | **średnie**: obowiązek informowania PKP PLK; feed zbudowany przez osobę prywatną, „as is” [29] |
| **PKP PLK – warunki szczegółowo (2026-12-13)** | podstawa: ustawa z 11.08.2021 o otwartych danych; dotyczy informacji z BIP i stron PLK (m.in. portalpasazera.pl); **brak nazwanej licencji** (CC BY – strona nie podaje); bez odrębnych warunków: podać źródło, czas wytworzenia i pozyskania, poinformować PLK o przetworzeniu; zasadniczo bezpłatnie, opłata możliwa przy dodatkowych kosztach; wniosek: informacjapubliczna@plk-sa.pl, odpowiedź zwykle do 14 dni [30]. **Gdzie pobrać rozkład / GTFS – strona nie podaje**; w praktyce `polish_trains.zip` z mkuran.pl [29] | „Dane rozkładowe: PKP Polskie Linie Kolejowe S.A.”, czas wytworzenia i pozyskania | tak | 0 zł | średnie: obowiązek informowania (np. e-mail przy pierwszym użyciu – nasze założenie) |
| **Koleje Mazowieckie (Kampinos) – warunki** | podać źródło, czas wytworzenia i pozyskania; udostępniać dalej w formie otrzymanej; informować o przetworzeniu; podać autora, jeśli znany; opłaty wg uchwały 450/Z/2023 (kwota w treści strony niepodana); **brak nazwanej licencji**; o rozkładach/GTFS strona nie mówi [55] | „Koleje Mazowieckie”, czas wytworzenia i pozyskania [55] | tak | 0 zł (jeśli plik z mkuran.pl) | średnie: wymóg „formy otrzymanej” a nasza konwersja do lokalnej bazy – do potwierdzenia u KM |
| **PKP Intercity** (`pkpic.zip`, mkuran.pl) – letnie pociągi na Hel | dane z Krajowego Punktu Dostępowego (dane.gov.pl), dostęp do FTP przewoźnika po e-mailu do PKP Intercity; kod konwertera MIT, licencji danych wynikowych README nie podaje [56]; Mobility Database podaje CC0 (wynik wyszukiwania, strona nieczytana) [57]. Pociągi PKP IC są też w `polish_trains.zip` [29] | wg `attributions.txt` w paczce | tak | 0 zł | średnie: licencja danych IC niepotwierdzona u źródła – używać `polish_trains.zip` |
| Polregio osobno (`polregio.zip`) | wg Mobility Database feed ma być wygaszony na rzecz `polish_trains.zip` (wynik wyszukiwania; strona mkuran.pl tego nie potwierdziła) [31][29] | – | – | – | użyć `polish_trains.zip` |
| **SKM Trójmiasto** (dojazd do Gdyni) – własne dane bip.skm.pkp.pl/otwarte-dane | wg Transitland: **CC-BY 4.0**, użycie komercyjne dozwolone [32] (strona SKM niesprawdzona bezpośrednio) | „PKP Szybka Kolej Miejska w Trójmieście Sp. z o.o.” [32] | tak | 0 zł | niskie |
| **ZTM Warszawa (Kampinos) – mkuran.pl `warsaw.zip`** | warunki korzystania z danych ZTM Warszawa + **ODbL dla kształtów tras autobusowych** (z OSM) [29]; Mobility Database podaje CC0 [33] – **sprzeczność**, wiążące są warunki ZTM; strona ZTM zwróciła błąd 403, nie przeczytana | wszystkie wpisy z `attributions.txt`: ZTM Warszawa, Mikołaj Kuranowski, OpenStreetMap contributors [29] | tak | 0 zł | **średnie**: treść warunków ZTM niezweryfikowana |
| WKD (`wkd.zip`) | CC0 1.0 [29] | nie | tak | 0 zł | brak |
| GTFS-RT (opóźnienia) | PKP PLK: CC BY 4.0 + warunki PLK, endpoint niestabilny [29]; pozycje pojazdów Warszawa: wymagane „Miasto Stołeczne Warszawa”, data pobrania, link do api.um.warszawa.pl [29] | jw. | nie dotyczy (wymaga sieci) | 0 zł | tylko jako dodatek online |

Luka: lokalne autobusy w okolicach Kłodzka i na Helu – nie znaleziono feedów w sprawdzonych źródłach.

## 5. Pogoda

| Źródło | Licencja | Uznanie autorstwa | Offline OK? | Koszt | Ryzyko |
|---|---|---|---|---|---|
| **Open-Meteo API** | dane **CC BY 4.0**; kod serwera AGPLv3 [34][35] | link obok każdego miejsca, gdzie pokazujemy dane, np. „Weather data by Open-Meteo.com” [35]; część źródeł ma własne licencje (np. UK Met Office CC BY-SA) [35] | **tak** – CC BY pozwala kopiować i przechowywać; warunki nie zabraniają cache [34][35] | darmowo **tylko niekomercyjnie**: < 10 000 wywołań/dzień, 5 000/h, 600/min, 300 000/mies.; aplikacja z subskrypcją lub reklamami = komercyjna [34]; plany płatne Standard 1 mln / Professional 5 mln wywołań/mies., ceny widoczne dopiero w Stripe [36] | **średnie**: przejście na płatny plan, jeśli aplikacja kiedyś będzie płatna lub z reklamami |

## 6. Oceny restauracji (opcjonalnie)

| API | Przechowywanie / offline | Uznanie autorstwa | Koszt | Ryzyko |
|---|---|---|---|---|
| **Google Places** | **Zakaz** zapisywania treści poza usługą („pre-fetch, index, store”), zakaz kopiowania nazw, adresów, opinii; wolno trwale trzymać tylko `place_id`; współrzędne maks. 30 dni [37] → **offline niemożliwe** | logo/tekst „Google Maps” według ścisłych zasad, także na mapie innej niż Google [37] | `rating` i `userRatingCount` są w SKU **Enterprise** [38]: Place Details Enterprise 1 000 darmowych/mies., potem 20 USD/1000 [39] | **wysokie** (warunki + koszt) |
| **Foursquare Places API** | Bez limitu tylko `fsq_place_id` i ID zdjęć; pozostałe pola: Pay-as-you-go i Sandbox – **cache zabroniony**; Enterprise – 24 h, tylko na urządzeniu [40] → **offline niemożliwe** | „Powered by Foursquare” na każdym ekranie z danymi [41] | Pro: 0–500 wywołań darmowo (strona mówi też o „10 000 free calls”, niespójnie), potem 15 USD/1000; Premium 18,75 USD/1000 [42] | **wysokie** |
| **Yelp Places API** | cache maks. **24 h**, bez limitu tylko Business ID [43] → **offline niemożliwe** | wg „Display Requirements” (niesprawdzone) | trial 5 000 wywołań/30 dni tylko do oceny; płatne plany 30 000 wywołań/mies., cena niepodana [43]; pokrycie Polski niepotwierdzone [43] | **wysokie** |
| *Alternatywa:* **Foursquare OS Places** (otwarty zbiór POI) | Apache 2.0 – można trzymać lokalnie [44]; dostęp przez Hugging Face wymaga rejestracji [45] | atrybucja wg Apache 2.0 [44] | 0 zł | średnie: licencja programistyczna dla danych budzi wątpliwości [46]; **brak ocen** – tylko POI |

---

## 7. Fonty i działanie offline

| Źródło | Licencja | Wymagane uznanie autorstwa | Offline OK? | Koszt | Ryzyko |
|---|---|---|---|---|---|
| **Fraunces** (pakiet `@fontsource-variable/fraunces` 5.3.2) | SIL OFL 1.1; © 2020 The Fraunces Project Authors, github.com/undercasetype/Fraunces (plik `LICENSE` w pakiecie) | nie w aplikacji; licencja jedzie z pakietem, nie wolno sprzedawać samych fontów | **tak** – pliki w paczce aplikacji | 0 zł | niskie |
| **Inter** (pakiet `@fontsource-variable/inter` 5.3.2) | SIL OFL 1.1; © 2016 The Inter Project Authors, github.com/rsms/inter (plik `LICENSE` w pakiecie) | jak wyżej | **tak** | 0 zł | niskie |
| **Glify mapy Protomaps** (`protomaps/basemaps-assets`, katalog `fonts/`: Noto Sans Regular, Medium, Italic jako pliki `.pbf` dla MapLibre) [47] | SIL OFL 1.1; © 2022 The Noto Project Authors [48] | nie w aplikacji; zachować plik licencji i nota praw autorskich przy każdej kopii [48] | **tak** – OFL pozwala dołączać i rozpowszechniać fonty z oprogramowaniem (także zmienione); README zaleca dla własnych fontów własne repo, pliki można pobrać ZIP-em [47][48] | 0 zł | niskie; nie sprzedawać samych fontów, zmieniona wersja bez zastrzeżonej nazwy [48]; sprite'y z tego repo: z ikon tangrams/icons na MIT [47] |
| **Ikona aplikacji** (`public/ikony/`: `ikona.svg` i PNG 180/192/512 z niej) | CC0; „Maki7-globe.svg”, Mapbox (ikony Maki), https://commons.wikimedia.org/wiki/File:Maki7-globe.svg, plik https://upload.wikimedia.org/wikipedia/commons/e/e0/Maki7-globe.svg | nie (podane i tak) | **tak** | 0 zł | niskie; przekolorowana i na tle aplikacji |
| **vite-plugin-pwa** 2.0.0 + **Workbox** 7.4.1 (zapis aplikacji w telefonie) | MIT (npm, sprawdzone 2026-12-12) | nie | **tak** | 0 zł | niskie; `npm audit`: 4 umiarkowane w `glob`/`minimatch`, używanych tylko przy budowaniu na naszych plikach |

## Rekomendowany stos

1. **Mapa: MapLibre Native (Android/iOS) albo MapLibre GL JS (PWA) + PMTiles z buildu Protomaps**, wycięty `pmtiles extract` dla trzech regionów i skopiowany do aplikacji/pamięci telefonu.
   *Dlaczego:* licencje BSD/CC0, jeden plik bez serwera, odczyt z pliku lokalnego potwierdzony w dokumentacji MapLibre [5][13][16]. Jedyna atrybucja: © OpenStreetMap. OpenMapTiles dokłada drugą atrybucję CC-BY bez korzyści.
2. **Trasy: Valhalla przez valhalla-mobile**, kafle zbudowane z wycinków Geofabrik.
   *Dlaczego:* jako jedyny z trzech silników jest projektowany do offline na telefonie (MIT, małe zużycie pamięci, piesze/rower/auto) [21][22]. GraphHopper ma lepsze profile i GTFS, ale offline na telefonie jest już nie wspierany [18]. OSRM wymaga serwera [26].
3. **Transport publiczny: GTFS w lokalnej bazie** – `polish_trains.zip` (pociągi KD, Polregio, SKM, KM) + `warsaw.zip` (Kampinos) + ewentualnie GTFS KD bezpośrednio; obliczanie połączeń prostym własnym algorytmem na lokalnych danych (założenie: valhalla-mobile nie reklamuje trybu multimodal).
   *Dlaczego:* wszystkie są bezpłatne i pozwalają na kopię lokalną; trzeba pokazać atrybucje (PKP PLK + data pozyskania, ZTM/Kuranowski/OSM).
4. **Pogoda: Open-Meteo**, prognoza pobierana przy połączeniu i zapisywana na telefonie (CC BY pozwala), z napisem „Weather data by Open-Meteo.com”. Prywatne użycie mieści się w darmowym limicie.
5. **Restauracje: bez płatnych API ocen w trybie offline.** POI z OSM (już w danych) + własne oceny/notatki użytkownika w osobnej tabeli (Collective Database – bez share-alike). Oceny z Google/Foursquare/Yelp tylko jako opcjonalny podgląd **online**, nigdy zapisywany.

## Trzy największe ryzyka licencyjne

1. **Google / Foursquare / Yelp zakazują zapisywania ocen i treści** (Google: tylko `place_id`; Foursquare PAYG: zero cache; Yelp: 24 h) – funkcja „oceny offline” z tych źródeł łamałaby warunki [37][40][43].
2. **Share-alike ODbL przy mieszaniu danych**: scalanie zewnętrznych POI z OSM w jednej tabeli i udostępnianie aplikacji innym może wymusić udostępnienie całej bazy na ODbL; trzymać dane użytkownika osobno, a przy dystrybucji dawać atrybucję i wskazanie źródła danych [9][10].
3. **Niepewne warunki feedów GTFS**: KD – dostęp „testowy”, może zniknąć; PKP PLK – obowiązek informowania o przetwarzaniu i podawania czasu pozyskania; ZTM – treść warunków nieprzeczytana (403), sprzeczne informacje o licencji (CC0 w Mobility Database vs warunki ZTM) [28][30][29][33].

Do sprawdzenia ręcznie (nie udało się automatycznie): pełne warunki ZTM Warszawa (strona zwraca 403), strona otwartych danych SKM, warunki wyświetlania Yelp, pełne warunki FOSSGIS (strona blokuje automaty – limit 1 zapytanie/s znany tylko z wyniku wyszukiwania [50]), licencja danych PKP Intercity u źródła (KPD na dane.gov.pl), zgodność wymogu KM „w formie otrzymanej” z konwersją danych.

---

## Źródła (sprawdzone 2026-12-12; [3], [21], [29], [30] ponownie i [47]–[57] sprawdzone 2026-12-13)

1. https://www.openstreetmap.org/copyright
2. https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline
3. https://osmfoundation.org/wiki/Licence/Attribution_Guidelines
4. https://download.geofabrik.de/europe/poland.html
5. https://docs.protomaps.com/basemaps/downloads
6. https://github.com/protomaps/basemaps
7. https://openmaptiles.org/schema/
8. https://github.com/openmaptiles/openmaptiles/blob/master/LICENSE.md
9. https://opendatacommons.org/licenses/odbl/1-0/
10. https://osmfoundation.org/wiki/Licence/Community_Guidelines/Collective_Database_Guideline_Guideline
11. https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt
12. Rejestr npm: https://registry.npmjs.org/maplibre-gl , https://registry.npmjs.org/pmtiles , https://registry.npmjs.org/@protomaps/basemaps ; https://github.com/maplibre/maplibre-gl-js/releases
13. https://github.com/protomaps/PMTiles
14. https://github.com/maplibre/maplibre-native/blob/main/LICENSE.md
15. https://github.com/maplibre/maplibre-native/releases
16. https://maplibre.org/maplibre-native/android/examples/data/PMTiles/
17. https://maplibre.org/news/2025-02-03-maplibre-newsletter-january-2025/ , https://newreleases.io/project/github/maplibre/maplibre-native/release/android-v11.8.0
18. https://github.com/graphhopper/graphhopper
19. https://forum.kurviger.com/t/app-offline-routing-graphhopper-deprecation/4334 , https://discuss.graphhopper.com/t/offlne-routing-on-android/9176
20. https://github.com/graphhopper/graphhopper/releases
21. https://github.com/valhalla/valhalla
22. https://github.com/Rallista/valhalla-mobile
23. https://central.sonatype.com/artifact/io.github.rallista/valhalla-mobile
24. https://github.com/valhalla/valhalla/releases
25. https://github.com/Rallista/valhalla-mobile/releases
26. https://github.com/Project-OSRM/osrm-backend
27. https://github.com/Project-OSRM/osrm-backend/releases
28. https://kolejedolnoslaskie.pl/rozklady-gtfs/
29. https://mkuran.pl/gtfs/
30. https://bip.plk-sa.pl/ponowne-wykorzystywanie
31. https://mobilitydatabase.org/feeds/gtfs/mdb-2087
32. https://www.transit.land/feeds/f-u3t-skm~trojmiasto
33. https://mobilitydatabase.org/feeds/gtfs/mdb-2092
34. https://open-meteo.com/en/terms
35. https://open-meteo.com/en/licence
36. https://open-meteo.com/en/pricing
37. https://developers.google.com/maps/documentation/places/web-service/policies
38. https://developers.google.com/maps/documentation/places/web-service/data-fields
39. https://developers.google.com/maps/billing-and-pricing/pricing
40. https://docs.foursquare.com/fsq-developers-places/reference/usage-guidelines
41. https://foursquare.com/legal/terms/apilicenseagreement
42. https://foursquare.com/pricing/
43. https://docs.developer.yelp.com/docs/fusion-faq
44. https://docs.foursquare.com/data-products/docs/fsq-places-open-source , https://foursquare.com/resources/blog/products/foursquare-open-source-places-a-new-foundational-dataset-for-the-geospatial-community/
45. https://huggingface.co/datasets/foursquare/fsq-os-places
46. https://community.openstreetmap.org/t/foursquare-releases-100m-poi-dataset-under-apache-2-0/121883
47. https://github.com/protomaps/basemaps-assets (2026-12-13)
48. https://github.com/protomaps/basemaps-assets/blob/main/fonts/OFL.txt (2026-12-13)
49. https://github.com/valhalla/valhalla/discussions/3373 (2026-12-13)
50. https://fossgis.de/arbeitsgruppen/osm-server/nutzungsbedingungen (2026-12-13; strona blokuje automatyczny odczyt, treść tylko z wyniku wyszukiwania)
51. https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases (2026-12-13)
52. https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github (2026-12-13)
53. https://docs.codeberg.org/getting-started/faq/ (2026-12-13)
54. https://codeberg.org/Codeberg/org/src/branch/main/TermsOfUse.md (2026-12-13)
55. https://bip.mazowieckie.com.pl/pl/ponowne-wykorzystywanie-informacji-sektora-publicznego (2026-12-13)
56. https://github.com/MKuranowski/PKPIntercityGTFS (2026-12-13)
57. https://mobilitydatabase.org/feeds/gtfs/mdb-2088 (2026-12-13; tylko wynik wyszukiwania)
