# Roadmap

> Plans, not commitments. Dates and scope may change.

| Phase | Focus |
|---|---|
| **0 · UX design** ✅ | All screens and journeys for v1 (this repository) |
| **1 · Data and schema** | Harvest open sources (Wikidata, Commons, OSM, OpenHistoricalMap) first; then LGD boundaries; then ASI and DAMH lists merged into golden records (150 m plus fuzzy name match); epigraphy and overlays after that |
| **2 · App and localisation** | Mobile and web app in Kannada and English, offline-first, MapLibre on OpenStreetMap |
| **3 · Citizen reporting and cases** | Condition checks, leads, the six-gate case engine, officer links, dossier PDF, grievance bridge |
| **4 · More states** | Further states and languages |

## Two repositories

- **bhuvazhi-app** (this repository): design now, app code later.
- **bhuvazhi-engine** (coming, open source): harvesters and merge, case state machine, dossier generator, officer links and APIs.

## Out of scope for v1

- Any automatic filing on government portals (iPGRS, CPGRAMS, RTI Online, Janaspandana)
- Bhoomi or e-sign integration
- Satellite imagery in the public app
- In-app turn-by-turn navigation (it hands off to a maps app)
- Gamification such as leaderboards (undecided)

## Before any public launch

- Native Kannada review of all copy
- Legal review of the statutory tracks and time limits
- A DPDP Act 2023 privacy notice and data-protection review
- Confirmation of the terms of every data source used
- A review of how sensitive locations are handled, with heritage experts
