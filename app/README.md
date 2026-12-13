# BhuVazhi clickable prototype

A static, front-end-only prototype of every BhuVazhi screen and journey. **Prototype · sample data only.** See the [DISCLAIMER](../DISCLAIMER.md).

Live: https://sudomanju.github.io/bhuvazhi-app/

## What's inside

| Area | Routes |
|---|---|
| Public web | `#/` map · `#/site/:id` · `#/report` · `#/track/:case` · `#/tour` |
| Staff console | `#/signin` · `#/console` case board · `#/console/case/:case` (gates 1 to 6, `?gate=n` to view any) · `#/console/case/:case/dossier` · `#/console/checks` · `#/console/merge` · `#/console/planner` |
| Officer secure links | `#/officer/tahsildar|damh|muzrai|custodian|expired?case=:case` |
| Citizen mobile app | `#/m/onboard` · `explore` · `nearby` · `site/:id` · `sensitive/:id` · `capture` · `queue` · `cases` · `case/:case` · `escalate/:case` · `profile` |

- Plain HTML, CSS and JavaScript modules. No build step, no backend, no tracking.
- State (cases, queue, language, sign-in) lives in your browser's `localStorage`. **Tour › Reset demo data** clears it.
- Maps: MapLibre GL JS (vendored) with OpenStreetMap raster tiles.
- Sample data in `js/data.js` is fictional. Protected monuments use public, approximate positions; unprotected sample sites are rounded to about 1 km and at-risk sites show only a 1 km area.
- Kannada UI copy is a draft (`js/i18n.js`) and needs native review.

## Run locally

```sh
cd app
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

`.github/workflows/pages.yml` publishes this folder to GitHub Pages on every push to `main` that touches `app/`.
