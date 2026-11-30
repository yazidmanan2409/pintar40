# Proposal · One feature record for the catalogue, the handbook and the website

**From:** Pete. **To:** the owner and Bob. **Date:** 30 November 2026. **Status:** proposal; nothing has been built or changed.

## The problem

PINTAR is described in three places: the feature catalogue, the handbook and the website. Each holds its own copy of what every feature does and whether it is built, approved or planned. Each ruling then has to be copied into all three by hand.

The evidence from the last two weeks:
- **The catalogue absorbed many changes by hand.** It went through 13 commits from 17 to 23 November, 11 of them to its feature data. They covered A3's acceptance, C2w's merge, the 4.2 fold into 4.5, the certificate rules (rulings 74–74b), the 4.2-06 split and Guest Mode's status.
- **The handbook has already drifted.** Draft 01 still mentions 4.2 73 times, and its coverage map 31 times, although ruling 72 retired 4.2 on 23 November.
- **The website has a roadmap section of its own.** It needs the same checks, and nothing tells us when it goes out of date.
- **The risk is not only extra work.** A reader who sees a feature as "available" on the website and "planned" in the catalogue loses trust in both. PINTAR's promise is that it never claims more than the evidence supports.

## The proposal

Keep **one feature record** and let the three documents read from it.

1. **The record already exists.** The catalogue's data (`docs/katalog-fitur/fitur.mjs` and `rencana.mjs`) holds, for each of the 100 features:
   - its id;
   - its name;
   - who it is for;
   - what it does, why it matters and an example;
   - its version and status;
   - a note;
   - its planning state.

   It becomes the single source, and gains one field: the ruling or record that sets the status (already kept in `coverage.mjs`).
2. **Each document draws from the record what it needs:**
   - the catalogue, all of it, as now;
   - the handbook, the status line and version of each feature it teaches, so a chapter never describes a planned feature as available;
   - the website, its feature and roadmap sections, in plain marketing wording but with the status taken from the record.
3. **A small check on every build.** It fails when:
   - a document names a status the record does not give;
   - a retired version appears (as 4.2 does now);
   - the three disagree.

   It works like the catalogue's existing overflow and coverage checks.
4. **One owner.** When a ruling changes a status, Bob (or whoever records the ruling) changes one line in the record. All three documents follow at their next build.

## What does not change

- **Each document keeps its own voice.** The website persuades, the handbook teaches and the catalogue explains. Only the facts are shared: names, versions, statuses and limits.
- **Daisy keeps the wording.** The record holds the approved terms, so her checks happen once.
- **No product code is touched.** The record describes the product; it is not read by PINTAR.

## Cost and timing

| Step | Effort | When |
|---|---|---|
| Add the "source" field to the record, and the check | about half a day | now, while the catalogue is fresh |
| The handbook reads status and version from the record | about a day | when the handbook resumes (it needs its 4.2 references updated anyway) |
| The website reads its roadmap and feature status from the record | about half a day | at the next website update |

## The trade-off

- **The structured data takes some discipline.** Prose must stay in the documents and facts in the record. I would keep the record as it is now: readable text, not a database.
- **Two documents can no longer show different statuses for the same feature on purpose.** I think that is a benefit.

## What I am asking for

Approval to do the first step now, and the other two when the handbook and the website next come up. If you prefer, I can do the first step only, and we decide on the rest after the handbook resumes.
