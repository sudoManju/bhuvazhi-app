# BhuVazhi app

**A civic heritage map and case tracker for Karnataka, in Kannada and English.**

> [!WARNING]
> **Prototype. Not a working product.**
> This repository has design mockups, documentation and a clickable front-end prototype with fictional sample data. It has no backend and no real data.
> Everything here is provided **"as is", with no warranty of any kind**. Read the full [DISCLAIMER](DISCLAIMER.md) before using or sharing anything from this repository.

> [!IMPORTANT]
> BhuVazhi is an independent project. It is **not affiliated with, endorsed by or acting for** the Archaeological Survey of India (ASI), the Karnataka Department of Archaeology, Museums and Heritage (DAMH), the Muzrai (Hindu Religious Institutions and Charitable Endowments) Department, KSTDC, INTACH, or any other government or official body.

---

## What BhuVazhi is

BhuVazhi ("the path of the land") does two things:

1. **For citizens, it's a heritage map.** It brings together records that already exist (ASI, Karnataka DAMH, Wikidata, Wikimedia Commons, OpenStreetMap, Epigraphia Carnatica and others) on one page per site, and shows every source side by side with a link back to it.
2. **For officials, it's a case engine.** When a citizen finds an unprotected hero stone, inscription, kalyani or fort wall that is at risk, BhuVazhi turns the report into a tracked case. The case moves through six gates (triage, revenue check, scholar review, government action, custody, discovery live) until someone is formally responsible for the site.

The one thing citizens add is **current condition**: is the site intact, neglected, encroached or missing? Leads for unlisted stones go to scholars first. They never appear on the public map until they are sourced and checked.

Read more in [docs/product-overview.md](docs/product-overview.md).

## Try the clickable prototype

**https://sudomanju.github.io/bhuvazhi-app/** (published from [`app/`](app/) by GitHub Pages)

Every screen and journey from the design works in the browser: the public map, site pages, reporting a site, the public case tracker, the staff case console with all six gates, the dossier, officer secure links, and the citizen mobile app (shown in a phone frame on desktop, full screen on a phone). Kannada and English. Start with the **Tour** link in the yellow banner.

Try the full loop: report a site, sign in as staff, and move your new case through all six gates until it goes live on the map. Everything is fictional sample data kept in your own browser; nothing is sent anywhere.

## What's in this repository

| Path | What it is |
|---|---|
| [`app/`](app/) | The clickable prototype: a static web app (no build step, no backend). See [app/README.md](app/README.md). |
| [`design/`](design/) | The UX design: 30 boards covering mobile screens, web screens, officer links, the progress emblem and the case dossier. See [design/README.md](design/README.md). |
| [`docs/product-overview.md`](docs/product-overview.md) | The idea, users, principles and guardrails |
| [`docs/screens-and-flows.md`](docs/screens-and-flows.md) | Every screen and the five end-to-end journeys |
| [`docs/case-workflow.md`](docs/case-workflow.md) | The six-gate case workflow, case states and numbering |
| [`docs/roadmap.md`](docs/roadmap.md) | Phases, and what is in and out of v1 |
| [`docs/data-sources-and-attribution.md`](docs/data-sources-and-attribution.md) | The third-party sources BhuVazhi plans to use, and their licences |
| [`DISCLAIMER.md`](DISCLAIMER.md) | Prototype status, no warranty, no affiliation, not legal advice |
| [`NOTICE`](NOTICE) | Copyright, licences and third-party attributions |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) · [`SECURITY.md`](SECURITY.md) | How to take part, and how to report problems privately |

## Two repositories

| Repository | Status | Contents |
|---|---|---|
| **bhuvazhi-app** (this one) | UX design, prototype | Mobile and web app design, later the app code |
| **bhuvazhi-engine** | Coming later, as open source | The backend case engine: data harvesting and merging, the case state machine, the dossier generator and the officer links |

## Status

- ✅ UX design v1 (13 Dec 2026), covering all screens and journeys
- ✅ Clickable front-end prototype on GitHub Pages, with sample data
- ⏳ Native Kannada review of the UI copy
- ⏳ Legal review of the statutory workflow (see open questions in [docs/case-workflow.md](docs/case-workflow.md))
- ⏳ App code (this repo) and engine (separate repo)

## Licence

- **Design, documentation and images:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE). You may share and adapt them, including commercially, **as long as you credit "BhuVazhi by Manju (github.com/sudoManju)"**, link to the licence and say what you changed.
- **Source code** (the prototype in `app/`, and future code): [Apache License 2.0](LICENSES/Apache-2.0.txt). Bundled third-party code keeps its own licence (MapLibre GL JS, BSD-3-Clause, in `app/vendor/`).
- **The name "BhuVazhi" and the Lingam progress emblem** are not licensed as trademarks. You may not use them to suggest that your project is BhuVazhi or is endorsed by it.
- **Third-party material** (map data, records, photos, fonts) keeps its own licence. See [NOTICE](NOTICE) and [docs/data-sources-and-attribution.md](docs/data-sources-and-attribution.md).

Copyright © 2026 Manju ([@sudoManju](https://github.com/sudoManju)) and BhuVazhi contributors.
