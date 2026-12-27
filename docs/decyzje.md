# Decyzje o projekcie globtroter

Wpis: data, decyzja, powód, odrzucone opcje. Własne założenia agenta oznaczone „(założenie)”. Zamkniętych tematów nie otwieramy bez nowego powodu.

## 2026-12-12 · Ustalenia przed budową MVP (/wypytaj)

Makiety 9 ekranów zaakceptowane (płótno „globtroter”: https://claude.ai/artifact/3Yn3qrwRb2HpbHJx4XW2mg).
Badania źródeł i zasad regionów: `docs/badania/` (stan na 2026-12-12).

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Platforma | Najpierw aplikacja w przeglądarce (PWA), później natywna; logika i dane pisane tak, żeby dało się je przenieść | Szybka pętla z podglądem w panelu, a natywna da później pełne trasy offline | Od razu natywna (Expo); tylko PWA bez planu przeniesienia |
| Telefon | Android | Telefon użytkownika; PWA na Androidzie bez większych ograniczeń | iPhone, oba |
| Użytkownicy | Tylko właściciel, niekomercyjnie | Darmowe Open-Meteo i OSM bez obowiązku udostępniania bazy | Znajomi; publicznie/płatnie |
| Dane atrakcji | Przygotowany plik regionu (godziny, ceny, limity, zasady) ze źródłem i datą sprawdzenia, pobierany z regionem | Dane z oficjalnych stron, pewne i opisane | Ręczne wpisywanie; plik + poprawki użytkownika |
| Oceny restauracji | Bez zewnętrznych ocen: punkty z OSM + własne gwiazdki i notatki | Google, Foursquare i Yelp zabraniają zapisywania ocen; offline i za darmo | Foursquare online; Google online |
| Przypomnienia | Lista w aplikacji + eksport do kalendarza (.ics) | PWA nie zaplanuje powiadomienia bez serwera; kalendarz dzwoni offline | Tylko lista; push przez serwer |
| Trasy | Publiczny serwer Valhalla (FOSSGIS) przy planowaniu online; wynik zapisany w planie na offline | Ten sam silnik co w przyszłej wersji natywnej, bez klucza | GraphHopper z kluczem; linia prosta |
| „Prowadź do” | Mapa z pozycją GPS i zapisaną trasą + „Otwórz w innej aplikacji” | Działa offline, bez budowania nawigacji | Od razu inna aplikacja; własna nawigacja krok po kroku |
| Eksport | Markdown + GPX + JSON; PDF przez druk przeglądarki | Offline, bez dodatkowej biblioteki | Własny PDF z mapą |
| Regiony offline | Trzy gotowe: Dolina Kłodzka, Półwysep Helski, Puszcza Kampinoska | Pliki zasad i tak przygotowywane ręcznie dla regionu | Dowolna ramka na mapie |
| Odkrywaj | Proste reguły: tagi atrakcji + zainteresowania + pogoda + pora roku | Offline i testowalne | Model językowy online |

Poza MVP: współdzielenie na żywo, nawigacja głosowa, oceny z Google/Foursquare.

Założenia (agent):
- Mapa: MapLibre GL JS + PMTiles z buildów Protomaps, wycięte do 3 regionów (`docs/badania/zrodla-licencje.md`). (założenie, do potwierdzenia kartą przy instalacji bibliotek)
- Rozkłady: GTFS z mkuran.pl (`polish_trains.zip`, `warsaw.zip`), połączenia liczone własnym prostym algorytmem. (założenie)
- Pogoda: Open-Meteo z podpisem „Weather data by Open-Meteo.com”. (założenie)

## 2026-12-12 · Narzędzia projektu (/nowy-projekt)

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Sposób pracy | Jak w zasadach startera: polski, bez czytania kodu, agent commituje sam po bramce, karty decyzji, dziennik w `docs/decyzje.md`, wszystkie skille | Zgodne z zasadami ogólnymi użytkownika | Zmiany ustawień |
| Język | TypeScript | Kształt danych regionu pilnowany przed uruchomieniem; łatwiej przenieść do natywnej | JavaScript |
| Gdzie narzędzia | Node z systemu, w sandboxie | Prościej niż kontener | Kontener Podmana; później |
| Ekrany i testy | Svelte 5.60.2 + Vitest 5.1.2 na Vite 8.4.2; wersja natywna później przez Capacitor | Ten sam kod przejdzie na telefon bez przepisywania; najwięcej gotowych rozwiązań dla map i PWA | Preact → Expo; Dioxus (Rust) |
| Formatowanie i lint | Oxfmt 0.82.0 (przypięty) + Oxlint 1.97.0 z `--type-aware` (oxlint-tsgolint 7.0.2009) | Szybkie, jedno źródło | Prettier + ESLint; Biome |
| Typy w ekranach | svelte-check 4.8.0 + TypeScript 6.0.3 | svelte-check nie wspiera TS 7.0 (wymaga 6.x albo ≥7.1) | Bez sprawdzania typów w ekranach |

Założenia (agent):
- Fonty Fraunces i Inter na razie z Google Fonts (link w `index.html`); przed pracą offline trzeba je hostować w aplikacji. (założenie)
- Bilet godzinowy PNGS: wejście H:00–H:59, w następnej godzinie tylko przeniesienie w kasie, potem przepada (regulamin zakupu online § 3 ust. 2 i FAQ pngs.gov.pl, sprawdzone 2026-12-12). (założenie co do odczytu „spóźnienia większego niż godzina”)

## 2026-12-12 · Zapis podróży

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Zapis w telefonie | IndexedDB przez własny mały moduł; podróż jako dokument `{ wersjaFormatu: 1, podroz }`, ten sam kształt co przyszły eksport/import JSON | Dużo miejsca, offline, bez nowej biblioteki | Biblioteka idb; localStorage |

Założenia (agent):
- Uszkodzony albo nieznany zapis jest pomijany przy starcie, a aplikacja mówi, ile pominęła; pozostałe podróże się wczytują. (założenie)
- Okna otwarcia tras PNGS zaczynają się od 1.06 (Szczeliniec) i 15.06 (Błędne Skały), bo data otwarcia sezonu 2027 nie jest ogłoszona; wcześniej planer pokaże „Brak godzin otwarcia w tym terminie”. (założenie, do uzupełnienia po ogłoszeniu sezonu)
- Kopalnia Złota: godziny 09:15–16:00 przez cały rok, bo strona podaje sprzeczne dane. (założenie)

## 2026-12-12 · Biblioteka mapy (plaster „Mapa”)

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Wyświetlanie mapy | maplibre-gl 6.22.0 + pmtiles 4.5.0 (obie BSD-3) | Mapa wektorowa z jednego pliku regionu, ostra przy powiększaniu, kolory z makiety; ta sama rodzina co MapLibre Native w wersji natywnej | Leaflet 1.9.4 + protomaps-leaflet (wydania z 2023 i 2025, wolniejsze rysowanie); własne rysowanie kafli |

## 2026-12-12 · Poprawki po przeglądzie projektu

Założenia (agent):
- Zmiana planu od razu zmienia stan aplikacji, a zapisy do bazy idą po kolei; gdy zapis się nie uda, zmiana zostaje na ekranie z komunikatem błędu. (założenie)
- Odczyt zapisu: czas punktu to liczba całkowita od 1 minuty (bez górnej granicy), godzina biletu 0–23, daty dni bez powtórzeń; inny zapis liczy się jako uszkodzony. (założenie)
- Aplikacja przy każdym starcie prosi o trwałe miejsce (`navigator.storage.persist()`), bez komunikatu na ekranie. (założenie)

## 2026-12-12 · Ustalenia po przeglądzie (/wypytaj)

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Kolejność | Najpierw plaster „offline” (aplikacja otwiera się bez sieci, fonty w aplikacji), potem mapa | Bez tego nie da się sprawdzić mapy offline ani głównej obietnicy aplikacji | Najpierw mapa |
| Plik mapy | Pobierany przy regionie przyciskiem „Pobierz mapę regionu”, nie w paczce aplikacji | Aplikacja zostaje mała, pobierane tylko potrzebne regiony | Mapa w paczce aplikacji |
| Nowa wersja aplikacji | Pasek „Jest nowa wersja · Odśwież” | Nic nie zmienia się w trakcie planowania bez zgody | Ciche włączenie przy następnym starcie |
| Brak danych atrakcji | Szary chip „Godziny nieznane”; stuknięcie w kartę rozwija uwagę ze źródłem i datą sprawdzenia | Odróżnia „zamknięte” od „nie wiemy” | Sama zmiana tekstu; osobny ekran atrakcji |
| Usuwanie punktu | Od razu + pasek „Cofnij” przez kilka sekund | Bezpieczne na dotyku bez dodatkowego stuknięcia | Pytanie przed usunięciem; bez zmian |
| Edycja | Nazwa i czas punktu (formularz po stuknięciu w kartę); godzina biletu niezależna od godziny planu; usuwanie podróży z „Cofnij”; nazwa i daty podróży, przy skróceniu z punktami w usuwanych dniach – ostrzeżenie | Poprawki bez zakładania od nowa; prawdziwe ostrzeżenia o biletach | – |

## 2026-12-12 · Aktualizacja ze startera 05c79ba → 8b3ba66

- Wybór: naniesiona nowa sekcja zasad „Źródła i licencje” (tylko open source, przy podobnych opcjach europejskie, bez płatnych usług i prób, grafiki i dźwięki z domeny publicznej ze źródłem, „dlaczego” przy każdej propozycji) i kraj pochodzenia na karcie nowej biblioteki.
- Powód: zmiana wzoru startera (commit 8b3ba66); projekt zmieniał w `CLAUDE.md` tylko sekcję „Ten projekt”, więc bez kolizji.
- Pominięte: nic.

## 2026-12-12 · Plaster „offline”

- Zapis aplikacji w telefonie: vite-plugin-pwa 2.0.0 (MIT) z Workboxem 7.4.1 (MIT). Powód: dojrzałe rozwiązanie, samo tworzy listę plików i obsługę „Odśwież”; odrzucony własny service worker (więcej pracy i ryzyko, że stara wersja nie zejdzie z telefonu). Uwaga: `npm audit` – 4 umiarkowane w `glob`/`minimatch`, tylko przy budowaniu.
- Fonty Fraunces i Inter z pakietów Fontsource 5.3.2 (OFL 1.1), już nie z Google Fonts (zamyka założenie z wpisu „Narzędzia projektu”). Odrzucone: pliki ręcznie w projekcie.
- Ikona: globus na stojaku „Maki7-globe.svg” (Mapbox, CC0, Wikimedia Commons), żółty na granacie. Odrzucone: globus z siatką (czytelniejszy, ale pospolity). Źródło w `docs/badania/zrodla-licencje.md`.

Założenia (agent):
- Pasek „Jest nowa wersja · Odśwież” na górze ekranu, jasny panel z granatowym przyciskiem, bez przycisku zamknięcia; wspólne miejsce z komunikatem błędu (dół zajmują przyciski ekranów). (założenie)
- Aplikacja co godzinę, gdy jest sieć, pyta o nową wersję (bywa otwarta godzinami). Bez komunikatu „gotowa do pracy offline”. (założenie)
- Do zapisu w telefonie wchodzą tylko fonty z alfabetem łacińskim (z polskimi znakami); pliki map nie wchodzą (pobierane osobno). Razem ok. 354 KB. (założenie)

## 2026-12-12 · Złe rady w ostrzeżeniach

- Poza sezonem PNGS jeden chip „Poza sezonem: bez biletów, na własne ryzyko” zamiast godzin i biletu godzinowego; przy Błędnych Skałach dodatkowo „Droga na parking górny zamknięta”. Powód: poza sezonem trasa jest bez obsługi i bez biletów (komunikat PNGS). Odrzucone: zostawić „Brak godzin otwarcia”.
- Zakres poza sezonem tylko ze źródła: Błędne Skały 12.11–30.04 (FAQ: droga zamknięta listopad–kwiecień), Szczeliniec 12.11–31.12 (od 1.01 do otwarcia sezonu źródła milczą). Dni bez godzin przed ogłoszonym otwarciem sezonu: chip „Godziny nieznane – otwarcie sezonu nieogłoszone”. (założenie)
- Gdy źródło podaje ostatnie wejście (Jaskinia, Kopalnia), sprawdzamy tylko godzinę wejścia, nie koniec zwiedzania. Powód: godziny wyjścia źródła nie podają.
- Okno wjazdu Błędnych Skał: tekst „Autem na parking górny: wjazd :00–:15”, nadal tylko gdy godzina wypada poza oknem; bez nowego pola w zapisie podróży. Odrzucone: pole „dojazd autem” w punkcie (zmiana formatu zapisu). (założenie: chip tylko poza oknem, bo chipy znaczą problem)

## 2026-12-12 · Kopia podróży w pliku

- Na liście podróży „Zapisz kopię do pliku” (jeden plik `globtroter-kopia-RRRR-MM-DD.json` ze wszystkimi podróżami) i „Wczytaj z pliku”. Powód: podróże są tylko w pamięci przeglądarki; wyczyszczenie danych albo odinstalowanie je kasuje.
- Ta sama podróż już w aplikacji → dodawana jako „Nazwa (kopia)” z nowym id (wybór użytkownika). Odrzucone: zastąpienie obecnej, pominięcie istniejących.
- Format pliku: `{ rodzaj: "globtroter-kopia", wersjaKopii: 1, utworzono, podroze: [zapis podróży jak w bazie] }`; przyjmowany też plik z jedną podróżą. Uszkodzone podróże pomijane i liczone. Stały przykład: `src/logika/przyklady/kopia-wersja-1.json`. (założenie)
- Bez podróży przycisk „Zapisz kopię” jest schowany; „Wczytaj z pliku” zostaje (nowy telefon). (założenie)

## 2026-12-12 · Plan rozwoju (/wypytaj)

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Kolejność | E1 domknięcie planu dnia → E2 Android → E3 mapa offline → E5 pogoda i Odkrywaj → potem trasy, eksport i .ics, Hel i Kampinos, pociągi, wersja natywna | Pierwszy wyjazd za 1–3 miesiące; najbardziej brakuje mapy | Pogoda albo eksport przed mapą; wszystko po kolei bez terminu |
| Region testowy | Dolina Kłodzka (wybór agenta na prośbę użytkownika) | Jedyny z gotowymi danymi | Hel lub Kampinos najpierw; nowy region |
| Karta poza sezonem | Cena i pytanie o godzinę biletu schowane; wracają, gdy dzień jest w sezonie | Karta nie przeczy sama sobie | Wyszarzyć z dopiskiem „w sezonie” |
| Rozwinięta karta atrakcji | Godziny, ceny, limity, zasady i uwagi; przy każdej grupie źródło i data sprawdzenia | W terenie nie trzeba szukać strony | Tylko zasady i źródło |
| Dane z innego roku | Szary chip „dane z 2026”, gdy rok dnia planu różni się od roku sprawdzenia | Uczciwie, bez zgadywania nowych cen | Jedna uwaga na podróż; nic |

## 2026-12-12 · Rozwinięta karta atrakcji (/prototyp)

- Układ „tabelka + i”: po stuknięciu w kartę wiersze Godziny (dnia z planu), Bilety, Wejście, Dojazd, Zasady, po jednej linijce; uwagi i źródło wiersza po stuknięciu „i”; pod spodem data sprawdzenia. Powód: krótko na telefonie w terenie, źródło o jedno stuknięcie. Odrzucone: sekcje z pełnymi godzinami sezonu i źródłem pod każdą (długa karta).
- Wiersz „Godziny” pokazuje godziny dnia z planu, nie cały sezon. Poza sezonem wiersza „Bilety” nie ma (zgodnie z decyzją „Plan rozwoju”). Fakt, którego źródło nie podaje: „Nie podano”, a w szczegółach, czego szukano. (założenie)

## 2026-12-12 · Własne poprawki danych atrakcji (/wypytaj)

Nowy powód do zmiany decyzji „Dane atrakcji: przygotowany plik” (wpis „Ustalenia przed budową MVP”): planowanie i aktualizacja danych mają działać bez sesji z Claude'em.

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Zakres | Poprawki istniejących atrakcji + własne atrakcje w regionie | Coroczne zmiany cen i godzin oraz brakujące miejsca bez Claude'a | Tylko poprawki; także nowe regiony |
| Miejsce | „Popraw” pod źródłem w szczegółach wiersza („i”); formularz tylko tego wiersza | Poprawiasz to, co właśnie czytasz | Jeden formularz całej atrakcji |
| Godziny | Lista okresów sezonu (od–do, otwarcie, zamknięcie, ostatnie wejście) + dni zamknięcia + okres poza sezonem | Ten sam kształt co plik, działa dla ostrzeżeń w każdym roku | Godziny tylko na daty wyjazdu; zamknięcia tylko z pliku |
| Źródło | Data sprawdzenia = dziś; źródło: link albo „sprawdzone na miejscu” | Zasada „źródło i data” zostaje, w terenie bez szukania linku | Link wymagany; źródło opcjonalne |
| Pierwszeństwo | Nowsza data sprawdzenia wygrywa; starsza poprawka widoczna jako „zastąpiona”, do usunięcia | Zawsze najbardziej aktualna informacja | Poprawka zawsze wygrywa |
| Kopia | Poprawki i własne atrakcje w tym samym pliku kopii; stare kopie dalej się wczytują | Odinstalowanie nie kasuje poprawek | Osobny plik; bez kopii |
| Własna atrakcja | Z „Dodaj punkt”: „+ Nowa atrakcja regionu” (nazwa, miejscowość), reszta przez „Popraw” | Dodajesz, gdy potrzebujesz | Osobny ekran „Atrakcje regionu” |
| Położenie | Własne atrakcje bez położenia; „wskaż na mapie” w etapie mapy | Łatwiej palcem niż współrzędnymi | Współrzędne od razu |

Założenia (agent):
- „Wróć do danych z pliku” usuwa poprawkę, z paskiem „Cofnij”. (założenie)
- Własnej atrakcji użytej w podróży nie da się usunąć. (założenie)
- Okno wjazdu i data otwarcia sezonu tylko z pliku regionu. (założenie)

## 2026-12-13 · Nowy plan rozwoju (przegląd planu)

Nowy powód do zmiany kolejności z wpisu „Plan rozwoju”: plan dnia nie liczy czasu dojazdu między punktami, a w regionie jest tylko 7 atrakcji (za mało dla „Odkrywaj”).

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Kolejność | A Android → B1 plik mapy pobierany osobno → B2 pinezki i „Moja pozycja” → B3 filtry i „wskaż na mapie” → test mapy na telefonie → D trasy → przypomnienia .ics → pogoda → przegląd danych przed wyjazdem → F Hel i Kampinos → Odkrywaj → E notatka, GPX, PDF → G pociągi → H wersja natywna | Czas dojazdu daje prawdziwe ostrzeżenia o biletach; .ics i pogoda małe i przydatne od razu; Odkrywaj ma sens przy większej liczbie atrakcji | Pogoda i Odkrywaj przed trasami (poprzednia kolejność) |
| Mapa | Trzy plastry z osobnym commitem; przed „ok” poprawiony `docs/plany/mapa.md` | Mniejsze kroki łatwiej sprawdzić i cofnąć | Jeden duży plaster |
| „Prowadź do” | „Moja pozycja” i „Otwórz w innej aplikacji” w plastrze B2 | Decyzja z MVP nie miała etapu; nawigacja już na pierwszy wyjazd | Po trasach |
| Test na telefonie | Także po mapie (pamięć, płynność, pobranie 24 MB, miejsce w Chrome) | Podgląd nie pokazuje tych ryzyk | Tylko etap A |
| Dane przed wyjazdem | Stały krok tydzień przed wyjazdem: oficjalne strony, poprawki danych | Dane sprawdzone w 2026, wyjazd w 2027; otwarcie sezonu PNGS nieogłoszone | Bez przeglądu |
| Hel i Kampinos | Zmiana kształtu godzin dotyka poprawek i własnych atrakcji użytkownika → karta decyzji i test wczytania kopii w wersji 2; przy tym decyzja o usuwaniu własnej atrakcji | Zasada: format danych użytkownika tylko kartą | – |

Odpowiedzi użytkownika (2026-12-13):
- Pierwszy wyjazd dopiero, gdy aplikacja będzie sprawna – bez terminu i pośpiechu; kolejność zostaje jak wyżej.

Otwarte pytania (do użytkownika):
- Auto czy pociąg – przy aucie pociągi (G) zaczynają się od przycisku do portalu przewoźnika online, offline później.

Założenia (agent):
- Przed filtrami B3 sprawdzić w B1, czy plik Protomaps ma restauracje, noclegi i parkingi przy przybliżeniu 14; jeśli nie, potrzebny osobny wycinek OSM. (założenie)
- Miejsce pliku mapy do pobrania (Codeberg albo GitHub Releases) – karta decyzji w B1. (założenie)

## 2026-12-13 · Przeglądarka na telefonie (test na Androidzie)

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Przeglądarka docelowa | Brave na Androidzie (Chromium) | Chrome na telefonie wyłączony; Brave ma tę samą obsługę instalacji, offline i pamięci | Włączyć Chrome; Firefox (Focus nie instaluje aplikacji i kasuje dane) |

Założenia (agent):
- Wyniki testu i uwagi do decyzji: `HANDOVER.md`, „Otwarte sprawy”. (założenie: uwagi z testu idą do decyzji osobnymi kartami)

## 2026-12-13 · Publikacja na GitHubie

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Licencja kodu | MIT (`LICENSE`, pole `license` w `package.json`) | Wybór użytkownika; prosta, zgodna z bibliotekami projektu | – |
| Wizytówka | Krótki `README.md` po angielsku; reszta dokumentacji zostaje po polsku | Prośba użytkownika | – |

## 2026-12-13 · Aktualizacja z centrali 8b3ba66 → 7ce0c3c

- Wybór: naniesione zmiana nazwy „starter” → „centrala” (mapa, `.gitignore`, skille, wersja w `.claude/centrala-wersja`, propozycje w `.claude/do-centrali/`), nowe zasady w `CLAUDE.md` (sam `HANDOVER.md` po commicie, nowy element wzoruje się na najbliższym podobnym, `/przekazanie` w trakcie długiego zadania) i sprawdzanie stylów w bramce. Część plików naniósł wcześniej edytor centrali.
- Poprawka projektu: `narzedzia/package.json` z `"type": "commonjs"`, bo narzędzie stylów używa `require`, a `package.json` projektu ma `"type": "module"` – bez niej bramka blokowałaby każdy commit ze stylami. Plik narzędzia zostaje jak we wzorze. Wybór użytkownika.
- Odrzucone: bramka bez sprawdzania stylów.
- Pominięte: nic.

## 2026-12-13 · Aktualizacja z centrali 7ce0c3c → 5f42e77

- Wybór: w `CLAUDE.md` nowy `cel: projekt` w propozycjach do centrali i wyjątki w ustawieniach jako propozycja wgrywana w edytorze centrali przyciskiem „Wgraj do projektu” (zamiast fragmentu do ręcznego wklejenia). Skill `aktualizuj-projekt`, `narzedzia/README.md` i `narzedzia/package.json` naniósł wcześniej edytor centrali; `package.json` we wzorze to ta sama poprawka, którą projekt miał już od poprzedniej aktualizacji.
- Bez zmian: opis projektu, pułapki i dwie zasady, których wzór już nie ma („Dalej / kontynuuj…”, „Bash bez zbędnych zgód”) – ta aktualizacja ich nie dotyczyła. Ustawienia i hooki bez zmian.
- Pominięte: nic.

## 2026-12-13 · Hosting aplikacji i pliku mapy (B1)

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Hosting | GitHub Pages (`piotrszostak.github.io/globtroter/`): aplikacja i pliki map pod jednym adresem | Pliki wydań Codeberg i GitHub nie mają nagłówka `Access-Control-Allow-Origin` (sprawdzone `curl` 2026-12-13), więc aplikacja nie pobrałaby z nich mapy; ten sam adres omija problem i daje aplikacji adres w sieci. Wybór użytkownika | Codeberg Pages (europejskie, rekomendowane); tylko lokalnie |

| Pobieranie mapy | Wiersz „Mapa regionu offline · Pobierz · 24 MB” pod tytułem podróży, z paskiem postępu; po pobraniu „Mapa regionu w telefonie” (w B2 tu przycisk „Mapa”) | Widać go tam, gdzie mapa jest potrzebna; pobranie raz na region. Wybór użytkownika | Sekcja na liście podróży; pole w formularzu nowej podróży |

- Mapa zapisywana w prywatnej pamięci strony (OPFS), nie w IndexedDB: jeden duży plik, który MapLibre czyta przez `FileSource` z pmtiles; zapis trafia do pliku dopiero po całym pobraniu. (założenie)
- Aplikacja budowana z adresami względnymi (`base: "./"`), żeby ta sama paczka działała pod `localhost:4173` i na GitHub Pages. (założenie)
| Styl mapy (B2) | `@protomaps/basemaps` 5.7.2 (kod BSD-3, wygląd CC0) z kolorami makiety „Mapa dnia” | Gotowy styl do schematu pliku mapy, bez dziur w drogach i napisach. Wybór użytkownika | Własny styl |

- Ekran mapy (B2): pinezki ponumerowane jak lista planu dnia, dymek z godziną i „Otwórz w innej aplikacji” (adres `geo:`), „Moja pozycja” i „Północ u góry” z kontrolek MapLibre, panel z przystankami i przyciskiem „Plan”; bez wyszukiwarki, filtrów, km i „Start nawigacji” z makiety (B3 i etap D). (założenie)
- Położenia atrakcji z obiektów OSM (kasa albo wejście, gdy są w OSM; inaczej środek obiektu). Szczeliniec: środek rezerwatu, bo kasa w OSM ma uwagę o złym położeniu. (założenie)
- Fonty napisów i ikony mapy w paczce aplikacji (`public/mapa-zasoby/`, źródło w `ZRODLA.md`), w pamięci offline. (założenie)
- Plik mapy nie trafia do gita gałęzi `main`; leży w wydaniu na gałęzi `gh-pages`, które przygotowuje agent, a wypycha użytkownik. (założenie)

## 2026-12-27 · Filtry mapy (B3, pierwsza część)

- Przełączniki Atrakcje, Jedzenie, Noclegi i Parkingi nad mapą, kolory z makiety „Mapa dnia”; na start włączone wszystko poza noclegami; kółka od przybliżenia 11, po stuknięciu dymek z nazwą, datą danych i „Otwórz w innej aplikacji”. (założenie)
- Miejsca z osobnego wycinka OSM (`npm run miejsca`, Overpass API → `public/miejsca/<region>.json`, w gicie i w pamięci offline), bo plik mapy nie ma parkingów, a restauracje rzadko (wynik B1). Parkingi prywatne i tylko dla klientów pominięte. (założenie)
- Hotel z restauracją ma dwa wpisy, po jednym w każdym filtrze; niepełna odpowiedź Overpass nie nadpisuje pliku. (założenie)

## 2026-12-27 · Odpowiedzi użytkownika: motyw, położenie, dane, dojazd

| Temat | Decyzja | Powód | Odrzucone |
|---|---|---|---|
| Wygląd nocą | Aplikacja ma tryb dzienny i nocny (własny ciemny motyw) | Wybór użytkownika; Brave sam przyciemnia stronę bez własnego motywu | Wymuszony jasny wygląd |
| „Wskaż na mapie” | Nowe, nieobowiązkowe pole położenia we własnej atrakcji; zgodność ze starymi kopiami nie jest wymagana przy tej zmianie | Wybór użytkownika | – |
| Własna atrakcja bez danych | „Godziny nieznane” zamiast „Dane sprawdzone <dziś>” | Ekran nie sugeruje sprawdzenia, którego nie było | Zostawić datę |
| Karta, pola daty i godziny, komunikat „Popraw” | Najpierw szkice, potem kod | Wybór użytkownika | Od razu kod |
| Dojazd | Auto; pociągi (G) zaczynają się od linku do przewoźnika | Odpowiedź na otwarte pytanie z 2026-12-13 | Pełne rozkłady offline na start |
