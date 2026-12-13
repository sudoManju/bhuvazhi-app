# Product overview

> Prototype UX design. See the [DISCLAIMER](../DISCLAIMER.md).

## The problem

Karnataka has thousands of hero stones (*viragal*), inscriptions, stepped tanks (*kalyani*), temples and fort walls. Many are recorded somewhere: by ASI, the state Department of Archaeology, Museums and Heritage (DAMH), Wikidata, OpenStreetMap, Epigraphia Carnatica or local historians. But those records are scattered, rarely say what condition a site is in today, and give a citizen no clear path when a stone is being buried, moved or built over.

## The idea

BhuVazhi is two things on one record:

- **An aggregation layer.** It merges existing records into one "golden record" per site, with every source shown side by side and linked. Records within 150 m with closely matching names are merged automatically; uncertain pairs go to a scholar. BhuVazhi never edits a source; it points to it.
- **A civic case engine.** A citizen's report about a site at risk becomes a numbered case that passes through six gates, from triage to discovery live, with each responsible office acting through a secure single-case link. The case progress ring shows how far a case has come. See [case-workflow.md](case-workflow.md).

The only new data citizens add is **condition** (intact, neglected, encroachment threat, renovation risk, missing), plus **leads** for unlisted stones, which go to scholars and never reach the public map directly.

## Who it's for

| Role | Surface | Can do |
|---|---|---|
| Citizen / visitor | Mobile app, public web | Explore without an account; sign in by phone or email to check sites, report leads, and follow and escalate cases |
| Moderator | Web console | Triage, revenue check, condition checks and merges in assigned districts |
| Scholar | Web console | Scholar review, readings and track recommendation (two sign-offs) |
| State coordinator | Web console | Government action, grievance bridge, custody, go-live and invites |
| Officer (Tahsildar, DAMH, ASI, Muzrai) | Secure link | Answer one request on one case; no account needed |
| Custodian | Secure link | Accept custody, decide location release, monthly checks |
| Civic planner | Web planner view | See protected zones and run a heritage check on a project alignment |

## Design principles

1. **Every fact shows its source.** Each site page lists the records it came from, with IDs, sync dates and links.
2. **Listen first, read second.** Site pages open on a 90-second narration in the user's language.
3. **Works with no signal.** Capture, reports and saved districts work offline.
4. **Protect before we publish.** At-risk sites show a fuzzed area of about 1 km, not a point, and no directions. Exact coordinates stay hidden until custody is assigned.
5. **Bilingual by default.** Kannada and English are equal, and search matches across scripts.

## Guardrails

| Guardrail | How the design handles it |
|---|---|
| Provenance | Source records are never edited; merges can be undone |
| Pending vs verified | Trust badges everywhere; leads never appear as pins |
| Coordinate fuzzing | At-risk sites appear as a 1 km area; share links carry no coordinates |
| DPDP Act 2023 | Browsing needs no account; contributing asks only for phone or email; separate opt-ins; export and delete in Profile |
| Photo metadata | Device data stripped; only GPS and time kept |
| Safe handling | "Do not clean, chalk, wet or rub the stone" must be acknowledged before taking photos |
| Statutory zones | AMASR 100 m prohibited and 200 m regulated rings shown with an "Information only, not legal advice" note |
| Uploads | Licence shown before upload; pushing photos to Wikimedia Commons is opt-in per check |
| Geospatial | Only approved public base maps and Bhuvan/KGIS layers; no satellite layer in the public app |

## Look and feel (first proposal, not a brand)

- Stone ground `#F6F4EF`, ink `#16232A`, laterite accent `#A3431C`
- Pins by shape and colour: ASI filled circle (blue), State filled square (amber), Unprotected ring, At-risk shaded area
- Type: Space Grotesk (headings), Inter (text), Noto Sans Kannada

## Known gaps

- All Kannada copy is a draft and needs native review. The Kannada wordmark in the mockups uses a Tamil letter (ழ) by mistake and must be corrected.
- Gate time limits and the Muzrai track's legal provision are working assumptions.
