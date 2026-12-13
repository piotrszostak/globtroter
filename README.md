# Globtroter

An offline-first trip planner for one person, built as a mobile web app (PWA) for Android.

Plan your days in a region, see each attraction's opening hours, prices, limits and park rules, and get warnings when a plan doesn't fit them – all without a network connection once the app is installed.

> Status: early, personal project. The interface and docs are in Polish.

## Features

- Trips and day plans stored locally in the browser (IndexedDB)
- Prepared region data – every fact (hours, prices, rules) has a source and a check date; first region: Kłodzko Valley, Poland
- Warnings for closed days, unknown hours, timed tickets and similar conflicts
- Your own corrections and attractions on top of the region data
- Backup to a file and restore, undo
- Works offline and installs from the browser; shows a "Refresh" bar when a new version is available

Planned: offline maps (OpenStreetMap / Protomaps), routes, calendar export (.ics), weather (Open-Meteo), more regions.

## Tech

Svelte 5, TypeScript, Vite, vite-plugin-pwa · tests with Vitest · Oxlint, Oxfmt, svelte-check.

## Run it

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run sprawdz   # format check, lint, types, tests
npm run build     # production build in dist/ (service worker enabled)
npm run preview   # serve the build
```

## Data and credits

- Region facts come from official attraction and park websites, cited in `src/dane/` and `docs/badania/`. Check them before you travel – they change.
- App icon: "Maki7-globe.svg" by Mapbox (Maki icons), CC0, via Wikimedia Commons.
- Fonts: Inter and Fraunces (SIL Open Font License) via Fontsource.

## License

[MIT](LICENSE)
