import type { Region } from "../logika/region";

// Wszystkie fakty z docs/badania/region-klodzko.md (tylko źródła oficjalne, sprawdzone 2026-12-12).
const SPRAWDZONO = "2026-12-12";
// Fakty poprawione po ponownym sprawdzeniu źródeł.
const SPRAWDZONO_13_12 = "2026-12-13";

const P_BILETY = "https://pngs.gov.pl/informacje-o-biletach";
const P_GODZ = "https://pngs.gov.pl/godziny-udostepniania-tras-turystycznych";
const P_KOM = "https://pngs.gov.pl/komunikat-turystyczny";
const P_PIES = "https://pngs.gov.pl/pies-w-parku";
const P_ZASADY = "https://pngs.gov.pl/zasady-obowiazujace-na-terenie-parku";
const P_FAQ = "https://pngs.gov.pl/najczesciej-zadawane-pytania";
const P_ZARZ9 = "https://pngs.gov.pl/uploads/files/69cf5bf8d972a757441330.pdf";
const P_ONLINE = "https://pngs.gov.pl/uploads/files/69cf5bf8da02d234080967.pdf";
const P_WLOCZ = "https://www.pngs.com.pl/data/wydawnictwa/Wloczykij_Stolowogorski_2026.pdf";
const P_GRZYBY = "https://pngs.gov.pl/szlaki-turystyczne/wycieczka-na-skalne-grzyby-z-batorowka";

const K = "https://www.czermna.pl/";
const T = "https://twierdza.klodzko.pl/zwiedzanie/";
const J = "https://jaskinianiedzwiedzia.pl";
const J_CEN = "https://jaskinianiedzwiedzia.pl/dla-zwiedzajacych/cennik";
const J_INFO = "https://jaskinianiedzwiedzia.pl/dla-zwiedzajacych/wazne-informacje";
const J_REZ = "https://jaskinianiedzwiedzia.pl/dla-zwiedzajacych/rezerwacja-indywidualna";
const J_PRZERWA =
  "https://jaskinianiedzwiedzia.pl/dla-zwiedzajacych/aktualnosci/614-przerwa-regulaminowa-2026-2027";
const J_SWIETA =
  "https://jaskinianiedzwiedzia.pl/dla-zwiedzajacych/aktualnosci/652-okres-swiateczny";
const Z_CEN = "https://kopalniazlota.pl/bilety-i-oferta/cennik-biletow/";
const Z_INFO = "https://kopalniazlota.pl/informacje-i-pomoc/";
const Z_DOJAZD = "https://kopalniazlota.pl/informacje-i-pomoc/dojazd/";
const Z_PRAKT = "https://kopalniazlota.pl/informacje-i-pomoc/praktyczne-informacje/";

const uwagaPoczatekSezonu = (koniecOkna: string) =>
  `Od otwarcia sezonu do ${koniecOkna} trasa czynna 9:00–19:00, ale data otwarcia sezonu 2027 nie jest ogłoszona, więc tego okna nie wpisano. Wejście tylko w kupionej godzinie (:00–:59); osobnej godziny ostatniego wejścia źródło nie podaje.`;

const UWAGA_POZA_SEZONEM =
  "Pełnych dni zamknięcia źródło nie podaje. Poza sezonem trasa bez obsługi i bez biletów, na własne ryzyko; możliwe czasowe zamknięcia.";

const OTWARCIE_SEZONU_2027 = {
  wartosc: null,
  zrodlo: P_GODZ,
  sprawdzono: SPRAWDZONO,
  uwaga: "Data otwarcia sezonu 2027 nie jest ogłoszona; do niej godziny tras są nieznane.",
};

const ZMIERZCH = {
  wartosc: "Zejść do 30 min po zachodzie słońca",
  zrodlo: P_ZARZ9,
  sprawdzono: SPRAWDZONO,
  uwaga:
    "Zakaz poruszania się bez zgody Dyrektora od 30 min po zachodzie do 30 min przed wschodem Słońca (§2 pkt 27). Wyjątek: dojście do Schroniska PTTK na Szczelińcu Wielkim, Pasterka i drogi publiczne.",
};

const DRONY = {
  wartosc: "Drony: tylko za zgodą dyrektora",
  zrodlo: P_ZASADY,
  sprawdzono: SPRAWDZONO,
};

const SZLAKI = {
  wartosc: "Tylko wyznaczone szlaki",
  zrodlo: P_ZASADY,
  sprawdzono: SPRAWDZONO,
};

export const dolinaKlodzka: Region = {
  id: "dolina-klodzka",
  nazwa: "Dolina Kłodzka",
  sprawdzono: SPRAWDZONO,
  atrakcje: [
    {
      id: "szczeliniec-wielki",
      nazwa: "Szczeliniec Wielki",
      miejscowosc: "Karłów",
      polozenie: {
        wartosc: { lat: 50.483856, lon: 16.342091 },
        zrodlo: "https://www.openstreetmap.org/way/715039536",
        sprawdzono: "2026-12-13",
        uwaga:
          "Środek rezerwatu Szczeliniec Wielki na szczycie; kasa w OSM ma oznaczenie, że jest narysowana z dużym przesunięciem, więc jej nie wzięto.",
      },
      godziny: {
        wartosc: [
          { od: "06-01", do: "06-14", otwarcie: "09:00", zamkniecie: "19:00" },
          { od: "06-15", do: "07-31", otwarcie: "08:00", zamkniecie: "20:00" },
          { od: "08-01", do: "08-31", otwarcie: "08:00", zamkniecie: "19:00" },
          { od: "09-01", do: "09-30", otwarcie: "09:00", zamkniecie: "18:00" },
          { od: "10-01", do: "11-11", otwarcie: "09:00", zamkniecie: "16:00" },
        ],
        zrodlo: P_GODZ,
        sprawdzono: SPRAWDZONO,
        uwaga: uwagaPoczatekSezonu("31.05"),
      },
      zamkniecia: {
        wartosc: [],
        zrodlo: P_KOM,
        sprawdzono: SPRAWDZONO,
        uwaga: `${UWAGA_POZA_SEZONEM} Zimą (po pierwszym śniegu) zamknięte: Piekielna Kuchnia, Piekło, Czyściec, Niebo i schody zejściowe – obejście przez „Afrykę”, powrót drogą wejścia.`,
      },
      pozaSezonem: {
        wartosc: { od: "11-12", do: "12-31", dojazdZamkniety: false },
        zrodlo: P_GODZ,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Godziny sezonu kończą się 11.11, a sezon zaczyna się w roku kalendarzowym („otwarcie sezonu–31.05”), więc 12.11–31.12 jest poza sezonem; komunikat (https://pngs.gov.pl/komunikat-turystyczny, 16.11.2026): sezon zamknięty, bez obsługi i biletów. Od 1.01 do otwarcia sezonu źródła nie podają, czy trwa sezon (zakres listopad–kwiecień dotyczy tylko drogi do Błędnych Skał), więc tego okresu nie wpisano.",
      },
      otwarcieSezonu: OTWARCIE_SEZONU_2027,
      ceny: {
        wartosc: [
          { nazwa: "Normalny", zl: 16 },
          { nazwa: "Ulgowy", zl: 8 },
        ],
        zrodlo: P_BILETY,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Bilet 0 zł (online i tak wymagany) m.in. dla dzieci do 7 lat i posiadaczy Karty Dużej Rodziny. Zwrot biletów niemożliwy.",
      },
      bilet: {
        wartosc: { rodzaj: "godzinowy", rezerwacja: "zalecana" },
        zrodlo: P_WLOCZ,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Bilet online gwarantuje wejście w danym dniu i godzinie. Poza sezonem sklep online nieczynny. Jak daleko naprzód można kupić bilet – nie znaleziono.",
      },
      limit: {
        wartosc: "400 osób na godzinę (park może dosprzedać w kasie, jeśli warunki pozwalają)",
        zrodlo: P_ONLINE,
        sprawdzono: SPRAWDZONO,
      },
      parking: {
        wartosc: "Brak dojazdu autem; parkingi ogólnodostępne w Karłowie",
        zrodlo: P_WLOCZ,
        sprawdzono: SPRAWDZONO,
        uwaga: "Opłaty za parking w Karłowie nie znaleziono (parkingi nie są w cenniku PNGS).",
      },
      zasady: [
        {
          wartosc: "Psy: zakaz na trasie",
          zrodlo: P_PIES,
          sprawdzono: SPRAWDZONO,
          uwaga:
            "Z psem (smycz + kaganiec) można wejść na tarasy północne i do Schroniska PTTK, powrót tą samą drogą.",
        },
        DRONY,
        ZMIERZCH,
        SZLAKI,
        {
          wartosc: "Szczyt ruchu 10–15; lepiej 8–10 lub 15–18",
          zrodlo: P_WLOCZ,
          sprawdzono: SPRAWDZONO,
          uwaga: "Dotyczy wakacji i długich weekendów.",
        },
        {
          wartosc: "Zimą część trasy zamknięta",
          zrodlo: P_KOM,
          sprawdzono: SPRAWDZONO,
        },
        {
          wartosc: "Grupy: max 50 osób z przewodnikiem sudeckim",
          zrodlo: P_ZARZ9,
          sprawdzono: SPRAWDZONO,
        },
      ],
    },
    {
      id: "bledne-skaly",
      nazwa: "Błędne Skały",
      miejscowosc: "Kudowa-Zdrój",
      polozenie: {
        wartosc: { lat: 50.480267, lon: 16.287143 },
        zrodlo: "https://www.openstreetmap.org/node/4303378232",
        sprawdzono: "2026-12-13",
        uwaga: "Kasa parku narodowego przy parkingu górnym, początek trasy.",
      },
      godziny: {
        wartosc: [
          { od: "06-15", do: "07-31", otwarcie: "08:00", zamkniecie: "20:00" },
          { od: "08-01", do: "08-31", otwarcie: "08:00", zamkniecie: "19:00" },
          { od: "09-01", do: "09-30", otwarcie: "09:00", zamkniecie: "18:00" },
          { od: "10-01", do: "11-11", otwarcie: "09:00", zamkniecie: "16:00" },
        ],
        zrodlo: P_GODZ,
        sprawdzono: SPRAWDZONO,
        uwaga: uwagaPoczatekSezonu("14.06"),
      },
      zamkniecia: {
        wartosc: [],
        zrodlo: P_KOM,
        sprawdzono: SPRAWDZONO,
        uwaga: `${UWAGA_POZA_SEZONEM} Droga na parking górny zamknięta poza sezonem (listopad–kwiecień).`,
      },
      pozaSezonem: {
        wartosc: { od: "11-12", do: "04-30", dojazdZamkniety: true },
        zrodlo: P_FAQ,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "FAQ: dojazd na parking górny tylko w sezonie, droga zamknięta poza sezonem (listopad–kwiecień). Początek od 12.11, bo godziny tras (https://pngs.gov.pl/godziny-udostepniania-tras-turystycznych) podają sezon do 11.11.",
      },
      otwarcieSezonu: OTWARCIE_SEZONU_2027,
      ceny: {
        wartosc: [
          { nazwa: "Normalny", zl: 16 },
          { nazwa: "Ulgowy", zl: 8 },
        ],
        zrodlo: P_BILETY,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Bilet 0 zł (online i tak wymagany) m.in. dla dzieci do 7 lat i posiadaczy Karty Dużej Rodziny. Zwrot biletów niemożliwy.",
      },
      bilet: {
        wartosc: { rodzaj: "godzinowy", rezerwacja: "zalecana" },
        zrodlo: P_WLOCZ,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Ograniczona liczba miejsc na godzinę. Poza sezonem sklep online nieczynny. Jak daleko naprzód można kupić bilet – nie znaleziono.",
      },
      limit: {
        wartosc: "350 osób na godzinę",
        zrodlo: P_ONLINE,
        sprawdzono: SPRAWDZONO,
      },
      parking: {
        wartosc:
          "Parking górny (sezonowy, płatny): samochód/motocykl 40 zł, auto z osobą z niepełnosprawnością 20 zł, autokar 80 zł. Alternatywa: Polana YMCA (DW387) 5 zł za rozpoczętą godzinę, ok. 4–5 km pieszo",
        zrodlo: P_BILETY,
        sprawdzono: SPRAWDZONO_13_12,
        uwaga: `Bilet wjazdowy na parking górny trzeba kupić na tę samą godzinę co bilet na trasę (Włóczykij 2026 s. 9). Wjazd na parking górny np. 15.06–31.07: 8:00–18:00, ostatni zjazd 19:30 (godziny udostępniania tras). Polana YMCA: mało miejsc, przyjechać rano; motocykl 15 zł jednorazowo. Według komunikatu turystycznego (${P_KOM}, 16.11.2026, sprawdzone 13.12.2026) wjazd samochodem na parking górny zamknięty, bez podanej daty końca – sprawdzić przed wyjazdem.`,
      },
      oknoWjazdu: {
        wartosc: {
          odMinuty: 0,
          doMinuty: 15,
          opis: "Ruch wahadłowy: wjazd w górę od pełnej godziny do :15, zjazd :30–:45. Bilet na parking górny (40 zł) na tę samą godzinę co bilet na trasę.",
        },
        zrodlo: P_GODZ,
        sprawdzono: SPRAWDZONO,
      },
      zasady: [
        {
          wartosc: "Psy: zakaz na trasie",
          zrodlo: P_PIES,
          sprawdzono: SPRAWDZONO,
          uwaga: "Okoliczne szlaki z psem dozwolone bez wchodzenia na trasę.",
        },
        DRONY,
        ZMIERZCH,
        SZLAKI,
        {
          wartosc: "Kładka dla wózków obok trasy, bezpłatna",
          zrodlo: P_WLOCZ,
          sprawdzono: SPRAWDZONO,
          uwaga: "Ścieżka Ułatwionego Dostępu (s. 26).",
        },
        {
          wartosc: "Zimą brak toalet na parkingu górnym",
          zrodlo: P_KOM,
          sprawdzono: SPRAWDZONO,
        },
      ],
    },
    {
      id: "skalne-grzyby",
      nazwa: "Skalne Grzyby",
      miejscowosc: "Batorów",
      polozenie: {
        wartosc: { lat: 50.462832, lon: 16.42116 },
        zrodlo: "https://www.openstreetmap.org/way/1332714108",
        sprawdzono: "2026-12-13",
        uwaga: "Środek obiektu Skalne Grzyby; wstęp wolny, bez kasy i osobnego wejścia w OSM.",
      },
      godziny: {
        wartosc: null,
        zrodlo: P_ZARZ9,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Brak godzin otwarcia; obowiązuje zakaz poruszania się od 30 min po zachodzie do 30 min przed wschodem Słońca. Godzin zależnych od słońca nie da się zapisać jako okno otwarcia.",
      },
      zamkniecia: {
        wartosc: [],
        zrodlo: P_KOM,
        sprawdzono: SPRAWDZONO_13_12,
        uwaga:
          "Dni zamknięcia ścieżki źródło nie podaje. Według listy zamkniętych szlaków w komunikacie („stan 1 października 2025 r.”, nadal na stronie 13.12.2026) część szlaków w okolicy jest zamknięta – sprawdzić przed wyjazdem.",
      },
      ceny: {
        wartosc: [{ nazwa: "Wstęp", zl: 0 }],
        zrodlo: P_FAQ,
        sprawdzono: SPRAWDZONO,
        uwaga: "Nie jest płatną trasą; wstęp do parku bezpłatny.",
      },
      bilet: {
        wartosc: { rodzaj: "bez-biletu", rezerwacja: "brak" },
        zrodlo: P_FAQ,
        sprawdzono: SPRAWDZONO,
      },
      limit: {
        wartosc: null,
        zrodlo: P_BILETY,
        sprawdzono: SPRAWDZONO,
        uwaga: "Nie znaleziono żadnych limitów wejść.",
      },
      parking: {
        wartosc: "Start z parkingu Batorówek",
        zrodlo: P_GRZYBY,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Opłaty za parking Batorówek nie znaleziono (brak w cenniku PNGS). Pętla 6,7 km, ok. 1 h 5 min w górę i 45 min w dół, łatwa.",
      },
      zasady: [
        {
          wartosc: "Psy: na smyczy i w kagańcu",
          zrodlo: P_PIES,
          sprawdzono: SPRAWDZONO,
          uwaga:
            "Dozwolone na ścieżce „Skalne Grzyby” i fragmencie czerwonego szlaku od parkingu Radkowskie Skały.",
        },
        DRONY,
        ZMIERZCH,
        SZLAKI,
        {
          wartosc: "Zielony szlak na Pielgrzyma zamknięty 1.01–31.07",
          zrodlo: P_FAQ,
          sprawdzono: SPRAWDZONO,
          uwaga: "Ochrona zagrożonych gatunków.",
        },
        {
          wartosc: "Część szlaków w okolicy zamknięta",
          zrodlo: P_KOM,
          sprawdzono: SPRAWDZONO_13_12,
          uwaga:
            "M.in. niebieski Wambierzyce Górne–„Dwa Borowiki”, odcinek czerwonego przy Skalnych Grzybach (obejście rowerówką), zielony Skalne Grzyby–Skalne Wrota. Lista z komunikatu „stan 1 października 2025 r.” (nadal na stronie 13.12.2026) – sprawdzić przed wyjazdem.",
        },
      ],
    },
    {
      id: "kaplica-czaszek",
      nazwa: "Kaplica Czaszek",
      miejscowosc: "Kudowa-Zdrój (Czermna)",
      polozenie: {
        wartosc: { lat: 50.451534, lon: 16.24194 },
        zrodlo: "https://www.openstreetmap.org/way/292939943",
        sprawdzono: "2026-12-13",
        uwaga: "Budynek kaplicy; osobnego wejścia ani kasy w OSM nie ma.",
      },
      godziny: {
        wartosc: [{ od: "01-01", do: "12-31", otwarcie: "09:30", zamkniecie: "17:00" }],
        zrodlo: K,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Strona podaje „codziennie” bez podziału na sezony. Ostatniego wejścia nie znaleziono.",
      },
      zamkniecia: {
        wartosc: null,
        zrodlo: K,
        sprawdzono: SPRAWDZONO,
        uwaga: "Dni zamknięcia nie znaleziono (strona pokazuje „codziennie”).",
      },
      ceny: {
        wartosc: [
          { nazwa: "Dorośli", zl: 20 },
          { nazwa: "Seniorzy (od 65 lat)", zl: 15 },
          { nazwa: "Dzieci i młodzież (6–18 lat)", zl: 12 },
          { nazwa: "Dzieci do 6 lat", zl: 0 },
        ],
        zrodlo: K,
        sprawdzono: SPRAWDZONO,
        uwaga: "Zwrotów nie przyjmują.",
      },
      bilet: {
        wartosc: { rodzaj: "wolne-wejscie", rezerwacja: "brak" },
        zrodlo: K,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Brak możliwości wcześniejszej rezerwacji; wejście według kolejności przychodzenia grup.",
      },
      limit: {
        wartosc: null,
        zrodlo: K,
        sprawdzono: SPRAWDZONO,
        uwaga: "Limitów nie znaleziono.",
      },
      parking: {
        wartosc: "Płatny parking przed schodami na plac kościelny (nie parafialny)",
        zrodlo: K,
        sprawdzono: SPRAWDZONO,
        uwaga: "Stawek nie znaleziono.",
      },
      zasady: [
        { wartosc: "Zakaz zdjęć i filmowania", zrodlo: K, sprawdzono: SPRAWDZONO },
        { wartosc: "Stosowny strój i zachowanie", zrodlo: K, sprawdzono: SPRAWDZONO },
        {
          wartosc: null,
          zrodlo: K,
          sprawdzono: SPRAWDZONO,
          uwaga: "Zasad dla psów nie znaleziono.",
        },
      ],
    },
    {
      id: "twierdza-klodzko",
      nazwa: "Twierdza Kłodzko",
      miejscowosc: "Kłodzko",
      polozenie: {
        wartosc: { lat: 50.440155, lon: 16.652527 },
        zrodlo: "https://www.openstreetmap.org/node/6747192153",
        sprawdzono: "2026-12-13",
        uwaga: "Kasa biletowa twierdzy.",
      },
      godziny: {
        wartosc: [
          {
            od: "04-01",
            do: "09-30",
            otwarcie: "09:00",
            zamkniecie: "19:00",
            ostatnieWejscie: "18:00",
          },
          {
            od: "10-01",
            do: "10-31",
            otwarcie: "09:00",
            zamkniecie: "18:00",
            ostatnieWejscie: "17:00",
          },
          {
            od: "11-01",
            do: "03-31",
            otwarcie: "09:00",
            zamkniecie: "16:00",
            ostatnieWejscie: "15:00",
          },
        ],
        zrodlo: T,
        sprawdzono: SPRAWDZONO,
        uwaga: "Ostatnie wejście godzinę przed zamknięciem; godziny wejść ustalane na bieżąco.",
      },
      zamkniecia: {
        wartosc: null,
        zrodlo: T,
        sprawdzono: SPRAWDZONO,
        uwaga: "Dni zamknięcia (święta) nie znaleziono.",
      },
      ceny: {
        wartosc: [
          { nazwa: "Górna trasa – cena wyższa", zl: 38 },
          { nazwa: "Górna trasa – cena niższa", zl: 30 },
          { nazwa: "Chodniki kontrminowe – cena wyższa", zl: 38 },
          { nazwa: "Chodniki kontrminowe – cena niższa", zl: 30 },
          { nazwa: "Pakiet Komendanta – cena wyższa", zl: 60 },
          { nazwa: "Pakiet Komendanta – cena niższa", zl: 50 },
        ],
        zrodlo: T,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Bilety indywidualne (do 15 osób). Strona nie podpisuje, która cena jest normalna, a która ulgowa. Grupy powyżej 15 osób: 33/28 zł, pakiet 55/45 zł.",
      },
      bilet: {
        wartosc: { rodzaj: "wolne-wejscie", rezerwacja: "brak" },
        zrodlo: T,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Bilety indywidualne w kasie i online, bez konieczności rezerwacji; grupy – formularz rezerwacyjny.",
      },
      limit: {
        wartosc: null,
        zrodlo: T,
        sprawdzono: SPRAWDZONO,
        uwaga: "Limitów nie znaleziono.",
      },
      parking: {
        wartosc: "Płatny parking przy ul. Czeskiej u podnóża twierdzy",
        zrodlo: T,
        sprawdzono: SPRAWDZONO,
        uwaga: "Stawek nie znaleziono.",
      },
      zasady: [
        {
          wartosc: "Psy: na smyczy, bez labiryntów",
          zrodlo: T,
          sprawdzono: SPRAWDZONO,
        },
        { wartosc: "Wygodne obuwie (bruk)", zrodlo: T, sprawdzono: SPRAWDZONO },
        { wartosc: "W podziemiach 8–10°C", zrodlo: T, sprawdzono: SPRAWDZONO },
      ],
    },
    {
      id: "jaskinia-niedzwiedzia",
      nazwa: "Jaskinia Niedźwiedzia",
      miejscowosc: "Kletno",
      polozenie: {
        wartosc: { lat: 50.234582, lon: 16.842732 },
        zrodlo: "https://www.openstreetmap.org/node/6718154148",
        sprawdzono: "2026-12-13",
        uwaga: "Kasa przy wejściu do jaskini.",
      },
      godziny: {
        wartosc: [
          {
            od: "01-01",
            do: "12-31",
            otwarcie: "09:00",
            zamkniecie: "16:40",
            ostatnieWejscie: "16:40",
          },
        ],
        zrodlo: J_INFO,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Źródło podaje 9:00–16:40, gdzie 16:40 to ostatnie wejście; kasa do 16:30. Zwiedzanie trwa ok. 45 min, godziny wyjścia źródło nie podaje.",
      },
      zamkniecia: {
        wartosc: [
          { rodzaj: "dzien-tygodnia", dzien: 1 },
          { rodzaj: "dzien-tygodnia", dzien: 4, od: "09-01", do: "04-30" },
          { rodzaj: "dzien-roku", dzien: "11-01" },
          { rodzaj: "daty", od: "2026-11-16", do: "2026-12-25", powod: "Przerwa regulaminowa" },
          { rodzaj: "daty", od: "2027-01-01", do: "2027-01-01", powod: "Przerwa regulaminowa" },
          { rodzaj: "daty", od: "2027-01-07", do: "2027-01-15", powod: "Przerwa regulaminowa" },
          { rodzaj: "daty", od: "2027-03-01", do: "2027-03-11", powod: "Przerwa regulaminowa" },
        ],
        zrodlo: J_INFO,
        sprawdzono: SPRAWDZONO_13_12,
        uwaga: `Poniedziałki zamknięte, czwartki otwarte tylko maj–sierpień. Daty przerwy regulaminowej 2026/27 ze strony ${J_PRZERWA} (otwarta: 26–31.12.2026, 02–06.01.2027, 16.01–28.02.2027; dalszych dat nie podano). Komunikat ${J_SWIETA} podaje „otwarta w terminie: 26.12-31.12.2026 oraz 02-06.01.2027”, ale nie mówi, czy także w poniedziałki i czwartki (28.12, 31.12.2026, 4.01.2027); strony tego nie rozstrzygają, więc reguła pn/czw zostaje – zapytać przed wyjazdem (tel. +48 600 580 670).`,
      },
      ceny: {
        wartosc: [
          { nazwa: "Normalny", zl: 65 },
          { nazwa: "Ulgowy", zl: 50 },
          { nazwa: "Senior (emeryt/rencista)", zl: 60 },
          { nazwa: "Trasa ekstremalna", zl: 370 },
          { nazwa: "Dzieci do 3 lat", zl: 0 },
          { nazwa: "Dopłata za foto/wideo", zl: 15 },
        ],
        zrodlo: J_CEN,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Cennik od 1.01.2026. Ulgowy: dzieci, uczniowie, studenci do 26 lat, osoby z niepełnosprawnością.",
      },
      bilet: {
        wartosc: { rodzaj: "wolne-wejscie", rezerwacja: "wymagana" },
        zrodlo: J_REZ,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Tylko wcześniejsza rezerwacja gwarantuje wejście (formularz, tel. +48 600 580 670 w 8:00–15:00, albo zakup na https://bilety.jaskinianiedzwiedzia.pl); ważna po potwierdzeniu mailem. Wejście o godzinie z rezerwacji, nie w pełnej godzinie jak w PNGS – typ biletu nie ma takiego rodzaju. Obsługa może zmienić godzinę wejścia. Jak daleko naprzód – nie znaleziono.",
      },
      limit: {
        wartosc: "Grupy po 15 osób; dzienne i roczne limity rezerwatu (liczb nie podano)",
        zrodlo: J_INFO,
        sprawdzono: SPRAWDZONO,
      },
      parking: {
        wartosc:
          "Ok. 1,5 km od jaskini (ok. 30 min pieszo), bez limitu czasu: samochód 18 zł, bus 25 zł, autokar 35 zł",
        zrodlo: J_INFO,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Płatność kartą tylko na parkingu jaskini. Z kartą parkingową osoby z niepełnosprawnością dojazd pod pawilon.",
      },
      zasady: [
        {
          wartosc: "Psy: bezwzględny zakaz",
          zrodlo: J_INFO,
          sprawdzono: SPRAWDZONO,
          uwaga: "Bez względu na wielkość; brak miejsca na pozostawienie zwierząt.",
        },
        {
          wartosc: "Odbiór rezerwacji 15 min przed wejściem",
          zrodlo: J_INFO,
          sprawdzono: SPRAWDZONO,
          uwaga:
            "FAQ na stronie głównej podaje 10 min – przyjęto ostrożniej 15 min. Doliczyć ok. 45 min na dojście z parkingu i odbiór.",
        },
        {
          wartosc: "Bez wózków i nosideł stelażowych",
          zrodlo: J_INFO,
          sprawdzono: SPRAWDZONO,
          uwaga: "Miękkie nosidła z przodu dozwolone.",
        },
        {
          wartosc: "W środku ok. 6°C, wilgotność ok. 100%",
          zrodlo: J_INFO,
          sprawdzono: SPRAWDZONO,
        },
        {
          wartosc: "Zwrot mailem najpóźniej dzień przed",
          zrodlo: J,
          sprawdzono: SPRAWDZONO,
        },
      ],
    },
    {
      id: "kopalnia-zlota",
      nazwa: "Kopalnia Złota",
      miejscowosc: "Złoty Stok",
      polozenie: {
        wartosc: { lat: 50.440198, lon: 16.874754 },
        zrodlo: "https://www.openstreetmap.org/way/715673159",
        sprawdzono: "2026-12-13",
        uwaga: "Budynek kasy kopalni.",
      },
      godziny: {
        wartosc: [
          {
            od: "04-01",
            do: "09-30",
            otwarcie: "09:15",
            zamkniecie: "17:30",
            ostatnieWejscie: "17:30",
          },
          {
            od: "10-01",
            do: "10-31",
            otwarcie: "09:15",
            zamkniecie: "16:45",
            ostatnieWejscie: "16:45",
          },
          {
            od: "11-01",
            do: "03-31",
            otwarcie: "09:15",
            zamkniecie: "16:00",
            ostatnieWejscie: "16:00",
          },
        ],
        zrodlo: Z_INFO,
        sprawdzono: SPRAWDZONO_13_12,
        uwaga:
          "Godziny trasy Kopalni Złota z tabeli sezonów (lato 1.04–30.09, jesień 1–31.10, zima 1.11–31.03); podana godzina to ostatnie wejście, godziny wyjścia strona nie podaje. Baner na https://kopalniazlota.pl/ i na podstronach („codziennie 9:00–16:00”, „Dziś otwarte”) zgadza się z sezonem zimowym poza godziną otwarcia (9:00 – tyle podaje tabela dla Muzeum Górnictwa); nagłówek tabeli pisze „Lato (kwiecień-październik)”, ale październik ma osobny sezon. Osada i Sztolnia Ochrowa mają krótsze godziny (lato do 17:00, październik do 16:30).",
      },
      zamkniecia: {
        wartosc: [
          { rodzaj: "dzien-roku", dzien: "11-01" },
          { rodzaj: "dzien-roku", dzien: "12-24" },
          { rodzaj: "dzien-roku", dzien: "12-25" },
        ],
        zrodlo: Z_INFO,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Zamknięte też w Wielkanoc – święto ruchome, typ zamknięć go nie wyraża. Poza tym czynne cały rok, także w niedziele.",
      },
      ceny: {
        wartosc: [
          { nazwa: "Normalny", zl: 58 },
          { nazwa: "Ulgowy", zl: 48 },
          { nazwa: "Dzieci do 4 lat", zl: 0 },
          { nazwa: "Podziemny spływ łodzią", zl: 25 },
        ],
        zrodlo: Z_CEN,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Ulga: dzieci od 4 lat, uczniowie, studenci, emeryci, renciści. Inne: Osada 42/32 zł, Sztolnia Ochrowa 31/26 zł, pakiety Złoty 98/78, Srebrny 75/62, Brązowy 69/58, Ochrowy 55/43 zł.",
      },
      bilet: {
        wartosc: { rodzaj: "wolne-wejscie", rezerwacja: "brak" },
        zrodlo: Z_CEN,
        sprawdzono: SPRAWDZONO,
        uwaga:
          "Indywidualnie bilety w kasach na miejscu, bez rezerwacji; bilety online – nie znaleziono. Grupy telefonicznie; spływ łodzią – rezerwacja min. 1 dzień wcześniej.",
      },
      limit: {
        wartosc: "Ograniczona liczba miejsc tylko na podziemnym spływie łodzią",
        zrodlo: Z_PRAKT,
        sprawdzono: SPRAWDZONO,
        uwaga: "Innych limitów nie znaleziono.",
      },
      parking: {
        wartosc: "Przy wejściu, bezpłatny, bez rezerwacji",
        zrodlo: Z_DOJAZD,
        sprawdzono: SPRAWDZONO,
        uwaga: "Miejsca dla autokarów i osób z niepełnosprawnością.",
      },
      zasady: [
        {
          wartosc: "Psy: na smyczy i w kagańcu, wstęp bezpłatny",
          zrodlo: Z_PRAKT,
          sprawdzono: SPRAWDZONO,
        },
        { wartosc: "Pod ziemią 7–10°C – ciepłe ubranie", zrodlo: Z_PRAKT, sprawdzono: SPRAWDZONO },
        {
          wartosc: "Bez wózków (ok. 8 pięter schodów)",
          zrodlo: Z_PRAKT,
          sprawdzono: SPRAWDZONO,
        },
        {
          wartosc: "Spływ łodzią: dzieci od 8 lat, rezerwacja dzień wcześniej",
          zrodlo: Z_PRAKT,
          sprawdzono: SPRAWDZONO,
        },
      ],
    },
  ],
};
