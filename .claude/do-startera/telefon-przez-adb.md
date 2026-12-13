---
rodzaj: skill
cel: ogólne
skill: na-telefonie
dlaczego: Przez USB telefon dostaje adres localhost, więc działa offline, instalacja i schowek bez zapory i flag Chrome, a agent sam stuka i robi zrzuty.
---

Dopisać do `/na-telefonie` jako krok 0b (przed siecią lokalną):

- Telefon z debugowaniem USB (`adb devices` pokazuje `device`): `adb reverse tcp:<port> tcp:<port>`, a na telefonie adres `http://localhost:<port>`. To bezpieczny adres, więc działa service worker, instalacja aplikacji, offline i schowek; zapora i flagi przeglądarki niepotrzebne.
- „Bez sieci” = `adb reverse --remove tcp:<port>` i ponowne otwarcie strony.
- Agent steruje sam: `adb shell "input tap X Y; sleep 1; screencap -p /sdcard/Download/zrzut.png"`, potem `adb pull` do schowka roboczego; na końcu usuwa zrzuty z telefonu.
- Sandbox: `adb` musi być w `sandbox.excludedCommands`, a komenda zawierać tylko adb (samodzielnie albo `adb shell "…; …"`, ewentualnie `adb … && adb …`). Łańcuch z innymi komendami (`sleep`, przekierowanie `>`) idzie do sandboxa, który nie widzi USB („no devices/emulators found”).
- Tekst przez `adb shell input text` przyjmuje tylko znaki ASCII (spacja jako `%s`); polskie litery wpisuje użytkownik.
- Konsola strony przez `adb forward tcp:9222 localabstract:chrome_devtools_remote` nie działa z panelu podglądu (przeglądarka odrzuca połączenie WebSocket z innej strony); listę kart `http://localhost:9222/json` widać.
