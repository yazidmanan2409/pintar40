# S1-r1 (Studio): route confirmation and walk plan (Z-UX, documents only; nothing is walked before the frozen sha)

Drafted 16 Dec 04:5xZ against main e9df266c, from S4-ROUTE-LIST-DRAFT (6654c3e2, drafted from 407c5eed). Bob's brief: S1-r1 in the plan of record (f5d383be), the owner's S1 direction of 04:40Z.

## 1 · The S1 rows against main e9df266c
| Check | Result |
|---|---|
| The 11 pages | all present: /studio, /studio/bank, /studio/definisi, /studio/integritas, /studio/kanonik, /studio/kanonik/[terbitan], /studio/paket/[course], /studio/pratinjau/[pelajaran], /studio/tinjau, /studio/tinjau/kunci/[koreksi], /studio/unggah |
| The handler | /api/draf-ai (src/app/api/draf-ai/route.ts) present; called only by DrafAi on /studio/paket/[course] |
| Added, renamed or moved since 407c5eed | none: `git ls-tree` of src/app/studio and src/app/api/draf-ai shows exactly these 12 files; the only commits touching them since are W1's filler conversions (cc7b4df2, 86a75f4d, 2c8fac12, 6c11ea18), which keep the words |
| Shared | /api/assets/* stays S4 infrastructure (S1 verifies its own calls); server actions are in src/app/studio/actions.ts and soal-actions.ts (not routes) |

## 2 · Worlds and personas (to be confirmed by Second Eye's step-0 map; what I already hold)
- Author journey (L-84, L-125): the W12 world (Cendekia entitled to AI drafting through the local stand-in provider, answering only under PINTAR_AI_STUB_HARNESS=1; 8A's teacher holds the draft package «Perbandingan dan Skala»). The allowance near its end gives AI_JATAH_HABIS on a long or second request; fixture w12-plafon gives AI_PLAFON; W13 (Melati, no entitlement) shows the absent AI button.
- Other pages (bank, definisi, unggah, tinjau, kunci, kanonik, integritas, pratinjau): the staff personas from the earlier Studio and review walks (ar-d, ar-e4*); I will list the exact persona per page once the step-0 map names who is meant to see each.
- OPEN (a): can the harness answer /api/draf-ai with an accept-able draft in the walk world, so a draft exists to accept? If not, the fixture needs one pre-ingested draft question.

## 3 · Invocations (one per surface and language; three widths inside; form presses last)
Widths 1280, 390, 320 inside each invocation; ID and EN are separate invocations (the language is chosen once on /masuk, as in M1). Each invocation: load the world once, run all read-only passes at the three widths, then the screen-reader pass, then the form presses, the data-changing press last.
| Inv | Surface | Pages | Persona |
|---|---|---|---|
| S1-A | Package and AI drafting | /studio/paket/[course] (head, steps, draft section, lesson sections), /api/draf-ai through the page | W12 teacher |
| S1-B | Studio home and authoring pages | /studio, /studio/bank, /studio/definisi, /studio/unggah, /studio/pratinjau/[pelajaran] | author / staff per step-0 map |
| S1-C | Review and key correction | /studio/tinjau, /studio/tinjau/kunci/[koreksi] | reviewer persona |
| S1-D | Canon and integrity | /studio/kanonik, /studio/kanonik/[terbitan], /studio/integritas | staff persona |
Absent AI button (W13) is a short step inside S1-A's second world; the AI_PLAFON case is its own tail step (fixture w12-plafon, data-changing, last).

## 4 · Steps inside each invocation
1. S1-0 Reading pass (read-only, three widths): headings in order, one h1, landmarks named, pills and chrome as H1 left them, no horizontal scroll, every control named, no ID text in EN (the missing-locale findings: the page text read in EN, compared against the ID text of the same page, any shared sentence flagged), no raw keys or braces.
2. S1-1 Keyboard pass: tab order through the page, no trap, visible focus ring, the held «Ajukan» (L-144) reachable with its reason described.
3. S1-2 Screen-reader pass (its own step, accessibility tree through ariaSnapshot; not a live reader): names, roles, states and descriptions of every control; the result slots are live regions; every disabled or held control carries aria-disabled and a described reason.
4. **S1-L84** (accepting a draft: announced confirmation exactly once): with a draft waiting, press «Terima» by keyboard. Judged: one status or alert line «✓ Soal {n} diterima.» / «✓ Question {n} accepted.» appears in a live region; the line count in the page is exactly one (not twice, not zero) and it stays one after a re-render; focus is on a visible control (not lost to body); the accepted draft leaves the waiting list and the count of drafts waiting drops by one; accepting a second draft announces a new line (a new node). Red first: plant removes the live region or doubles the line (DOM plant), and main e9df266c is read first as the before (expected: no line).
5. **S1-L125** (a refusal keeps typed values): in the AI request form, select objectives, set the number, type the excerpt, leave the rights tick off, send by keyboard. Judged: the refusal is one announced line in the form's result slot; the objectives, number, excerpt and (when ticked) the rights tick are all kept; the resend with the tick added succeeds without retyping; for the allowance refusal (AI_JATAH_HABIS) and the ceiling refusal (AI_PLAFON) the same keep rule; the form keeps the legitimate input and leaves the sensitive values out of the response: the excerpt text appears in no URL, header, cookie or server-rendered body (checked as in M1's no-echo step). Red first: plant clears the tick after the refusal (read against main, where L-125 says it clears).
6. S1-F forms (the F1 foundation, each Studio form): noValidate, one announced line by the field or one top line per code, aria-invalid and aria-describedby, focus once, values kept: the AI request, add and edit question, validation run, drop draft, release move, upload, key correction. Non-destructive refusals first; data-changing presses last; one destructive press (drop draft) final.
7. S1-9 Close: the head of the frozen branch read at the start and the end of each invocation (the gate), package exit code, VERDICT.md pinned «S1-r1 @ sha».

## 4b · Revision after Bob's 04:41Z note (owner direction, Daisy)
- **S1-A is ONE author journey**, in this order inside one invocation per language: open the package; accept an AI draft (S1-L84: announced confirmation exactly once, counted); then, from the same page, send the AI request form so that it is refused (rights tick off), correct it and resubmit (S1-L125: typed input kept; nothing sensitive in the URL or the page). B to D stay as drafted.
- **S1-L84 counting rule (Daisy):** the line's text is «Soal {i} diterima.» / its EN twin, WITHOUT a tick: the component draws the ✓ (BarisHasil). Focus also moves to the card. So the announcement is counted from the accessibility tree and the live region: exactly one live-region node carrying the sentence, one announcement after the press (a MutationObserver on the live regions counts additions and text changes after the press), not one for the line and one more for the focused card's name; the ✓ is read from the drawn mark, not required in the text.
- **L-144 (held «Ajukan»):** observation only; the owner authorised no scope change; recorded in S1-1, never judged.
- (a) and (b) go to Second Eye's step-0 map (the AI-draft source in the walk world; the personas for kanonik, integritas and tinjau); I take them from there.

## 5 · Evidence and discipline
- Evidence: audit/79/tangkapan/<sha8>/s1-walk/<invocation>/, VERDICT.md, pushed before any message; verdict messages by create_trigger to Bob and Sharon, copy Daisy.
- Freshness: git fetch and read the last ACTIVE REVISIONS block before starting and before sending; the verdict names S1-r1 and the code sha.
- A before-walk on main e9df266c for L-84 and L-125 only (ID, 1280), to show the two checks red before the build.
- One run at a time; never kill a run mid-reset; Docker is checked by the monitor.

## 6 · Open questions
- (a) as in §2: an accept-able draft in the walk world.
- (b) Which persona sees /studio/kanonik, /studio/integritas and /studio/tinjau (the step-0 map).
- (c) L-144 (held «Ajukan») is not named in S1-r1's content; I include it as a read-only observation unless Bob says it is out of scope.
- (d) The «MASIH_ADA entry for studio/_lib (1)» removal is a repository check, not a walk step; I do not walk it.
