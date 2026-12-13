# Screens and flows

> Prototype UX design. All names, numbers and cases on the screens are fictional samples.

The design has 30 boards. Source files are in [`design/screens/`](../design/screens/). Start with **Flows**, which links every screen.

## Journeys

1. **Citizen explores:** choose a language, browse with or without an account, open a site, go offline.
   Consent → Discover → Nearby → Site → Sensitive
2. **Citizen finds something and follows it:** check a site or report an unlisted stone, upload when back online, watch the case progress, and escalate if an office stalls.
   Capture → Queue → Cases → CaseMobile → Escalate → Profile
3. **Citizen on the web:** the same map and reporting for people without the app, and anyone can follow a case by its number.
   WebHome → WebReport → WebTrack
4. **A case through every gate:** staff sign in by link; officers act from secure single-case links without accounts.
   SignIn → CaseBoard → GateTriage → GateRevenue (Officer: Tahsildar) → GateScholar → GateGovt (Dossier, Officer: DAMH) → GateCustody (Officer: custodian) → GateLive
5. **Keeping the record clean:** condition checks on known sites, merging duplicates from different sources, and the planner overlay.
   Verify → Merge → Planner

## Screen index

| File | Surface | Screen |
|---|---|---|
| `Flows.dc.html` | Overview | Every screen and flow (**start here**) |
| `Main.dc.html` | Overview | Roles, information architecture, principles, guardrails |
| `Progress.dc.html` | Component | Case progress ring |
| `Consent.dc.html` | Mobile | Onboarding and DPDP consent |
| `Discover.dc.html` | Mobile | Discovery map with era timeline |
| `Nearby.dc.html` | Mobile | Nearby list and offline packs |
| `Site.dc.html` | Mobile | Site detail, audio-first, sources side by side |
| `Sensitive.dc.html` | Mobile | Sensitive site, public vs scholar view |
| `Capture.dc.html` | Mobile | Check a site (condition) or send a lead |
| `Queue.dc.html` | Mobile | Offline upload queue and review outcomes |
| `Cases.dc.html` | Mobile | My cases |
| `CaseMobile.dc.html` | Mobile | Case detail with progress |
| `Escalate.dc.html` | Mobile | File a grievance (iPGRS, CPGRAMS, RTI) |
| `Profile.dc.html` | Mobile | Profile and my data |
| `WebHome.dc.html` | Web | Public map |
| `WebReport.dc.html` | Web | Report a site |
| `WebTrack.dc.html` | Web | Public case tracker |
| `SignIn.dc.html` | Web | Staff sign-in by link |
| `CaseBoard.dc.html` | Web | Case board, by gate |
| `GateTriage.dc.html` | Web | Gate 1, triage |
| `GateRevenue.dc.html` | Web | Gate 2, revenue check |
| `GateScholar.dc.html` | Web | Gate 3, scholar review |
| `GateGovt.dc.html` | Web | Gate 4, government action |
| `GateCustody.dc.html` | Web | Gate 5, custody assigned |
| `GateLive.dc.html` | Web | Gate 6, discovery live |
| `Verify.dc.html` | Web | Citizen checks queue |
| `Merge.dc.html` | Web | Merge review for duplicate records |
| `Planner.dc.html` | Web | Civic planner overlay and heritage check |
| `Officer.dc.html` | Secure link | Officer request page (Tahsildar, DAMH, Muzrai, custodian, expired) |
| `Dossier.dc.html` | Document | Case dossier PDF (A4) |

## Mobile navigation

Five tabs, the same in Kannada and English: **Explore, Nearby, Capture, My cases, Profile.**
