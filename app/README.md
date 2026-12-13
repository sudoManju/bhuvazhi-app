# BhuVazhi clickable prototype

A static, front-end-only prototype of every BhuVazhi screen and journey. **Prototype · sample data only.** See the [DISCLAIMER](../DISCLAIMER.md).

Live: https://sudomanju.github.io/bhuvazhi-app/

## What's inside

| Area | Routes |
|---|---|
| Public web | `#/` home page · `#/explore` map (`?q=` search) · `#/site/:id` · `#/report` · `#/track/:case` · `#/tour` |
| Info and legal | `#/about` · `#/help` (FAQ) · `#/contact` · `#/privacy` · `#/terms` · `#/accessibility` · any unknown route shows a not-found page |
| Staff console | `#/signin` · `#/console` case board · `#/console/case/:case` (gates 1 to 6, `?gate=n` to view any) · `#/console/case/:case/dossier` · `#/console/checks` · `#/console/merge` · `#/console/planner` |
| Officer secure links | `#/officer/tahsildar|damh|muzrai|custodian|expired?case=:case` |
| Citizen mobile app | `#/m/onboard` · `perms` (location and camera) · `explore` · `nearby` · `site/:id` · `sensitive/:id` · `capture` · `queue` · `cases` · `case/:case` · `escalate/:case` · `profile` · `notifs` · `help` · `legal/about|privacy|terms|accessibility|contact` |

- Plain HTML, CSS and JavaScript modules. No build step, no backend, no tracking.
- State (cases, queue, language, sign-in) lives in your browser's `localStorage`. **Tour › Reset demo data** clears it.
- Maps: MapLibre GL JS (vendored) with OpenStreetMap raster tiles.
- Sample data in `js/data.js` is fictional. Protected monuments use public, approximate positions; unprotected sample sites are rounded to about 1 km and at-risk sites show only a 1 km area.
- Web basics: skip link, focus moved to the page on every route change, page titles and descriptions, Open Graph preview image, app icons and `manifest.webmanifest` (installable), `sw.js` offline cache of the app shell, `404.html` that redirects deep paths into the app, print and reduced-motion styles, a one-time notice that data stays in this browser.
- About video: `media/about-bhuvazhi.mp4` (1:45, persona by persona) with an "I am a…" persona chooser, transcript and English / Kannada (draft) captions on the home and About pages. Re-make it with `tools/video/` (see its README).
- Logo: the path pin (`favicon.svg`, concepts in `design/logo/`).
- Mobile basics: permissions priming after onboarding, simulated offline mode (Profile) with an offline banner, notifications from case activity, help, about and legal screens, empty states.
- Kannada UI copy is a draft (`js/i18n.js`) and needs native review.

## Run locally

```sh
cd app
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

`.github/workflows/pages.yml` publishes this folder to GitHub Pages on every push to `main` that touches `app/`.
