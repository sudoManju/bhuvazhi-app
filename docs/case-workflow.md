# Case workflow: six gates

> Prototype design. Statutes and procedures below are **informational, not legal advice**, and several are unverified working assumptions. See the [DISCLAIMER](../DISCLAIMER.md). All sample cases are fictional.

A citizen report about a site at risk becomes a case. A case moves forward only when its current gate is passed. Each of the first five gates locks one piece of the **Lingam progress emblem** (base plinth, pitha, spout tier, shaft, crown). When gate 6 passes, the whole emblem glows.

**Exact coordinates stay hidden from the public until custody is assigned.**

## The gates

| # | Gate | Owner | Passes when | Time limit (assumed) | Other exits |
|---|---|---|---|---|---|
| 1 | `TRIAGE` | Moderator | Photos are original, GPS fits, no existing record within 150 m | 24 h if urgent, otherwise 3 days | Duplicate · Needs info · Invalid |
| 2 | `REVENUE_CHECK` | Tahsildar, by secure link | Land status and survey number confirmed (land request form plus RTC) | 15 days, then grievance bridge | Clarify · No reply |
| 3 | `SCHOLAR_REVIEW` | Two scholars | At least 100 years old; type, period and reading recorded; legal track chosen | 14 days | Not heritage · Field visit |
| 4 | `GOVT_ACTION` | DAMH / ASI / Muzrai, by secure link | Track A: protection notification issued. Track B: referral accepted | Follow-ups at 14 and 30 days | More info · Declined |
| 5 | `CUSTODY_ASSIGNED` | Custodian, by secure link | Custodian accepts; boundary and baseline photos; location release decided | 7 days | Declined, reassign |
| 6 | `DISCOVERY_LIVE` | State coordinator | Published to the map and chosen feeds; contributor told | Same week | Scheduled |

### Legal tracks at gate 4

- **Track A, state protection:** a proposal to DAMH under section 4 of the Karnataka Ancient and Historical Monuments and Archaeological Sites and Remains Act, 1961 (or to ASI for sites of national importance).
- **Track B, religious endowment:** a referral to the Muzrai Department under the Karnataka Hindu Religious Institutions and Charitable Endowments Act, 1997. *The correct section (section 53 is assumed) is an open question.*

## Other case states

`NEEDS_INFO` (paused for the contributor) · `ON_HOLD` (waiting on a field visit) · `CLOSED_DUPLICATE` · `CLOSED_INVALID` · `CLOSED_NOT_HERITAGE` (under 100 years) · `CLOSED_DECLINED` (department said no; RTI and a switch of track are offered).

**Moving backwards:** only two ways. Government action can send a case back to scholar review when the department asks for more, and any gate can pause the case. Every move is logged with who, when and from which link.

## Case numbers

`CASE-KA-[district code]-[4 digits]`, for example `CASE-KA-BLR-0142` (fictional). Numbers are given at triage, so a lead closed as a duplicate never takes one.

## Grievance bridge (manual in v1)

When an office misses its time limit, BhuVazhi drafts the grievance text and the dossier PDF. A person files it themselves on iPGRS, Janaspandana, CPGRAMS or RTI Online, then pastes the acknowledgement number back into the case. **BhuVazhi does not connect to any government portal.**

## Stubbed or manual in v1

- KGIS / Bhuvan parcel lookup: a map layer lookup, with manual survey-number entry as the fallback
- RTC: uploaded by the Tahsildar's office; no Bhoomi integration
- Tourism, transit, Wikidata and OSM: export files and suggestions, not live writes
- Officer identity: link sent to the official number and email on record; no e-sign

## Open questions

1. Is there an official format for the land status request, or is a one-screen form enough?
2. Is KHRI&CE Act 1997 section 53 the right provision for Muzrai referrals, and who receives them?
3. Are the time limits per gate (24 h, 15, 14, 7 days) reasonable?
4. Who may release the exact location after custody: the custodian alone, or with the state coordinator?
