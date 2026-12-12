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
