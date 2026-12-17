# S2a-r1 (Konfigurasi): pre-freeze walk plan and fixtures (Z-UX, 17 Dec; documents and fixtures only; nothing walked on a candidate)

Inputs: Bob 20:06Z; ACTIVE-GOVERNANCE §4 (07276d2d: one settled candidate, review while it is built, cheap checks before the freeze); Second Eye's S2a step-0 map (ar79/s2a-records, S2A-STEP0-MAP.md: 8 pages, 4 handlers, 33 `/konfigurasi` forms plus PanelStruktur, KenaikanKelas, staf, sertifikat, keamanan; findings L-88a, L-90, L-91, L-130, L-150; language per the owner's Option 1); Sharon's S2A-STEP0-REVIEW-90cf0f9e; the owner's S1 lessons (what cost a cycle in S1: the EN singular at count 1, the sign-in page's sign-out route, consecutive refusals, a redirect that left the page).
**The point:** these checks run on the BUILDER's branch as soon as a form is converted (not at the freeze), so a finding costs minutes, not a cycle. Each is a short walk with its own part in the walker (audit/perjalanan/ar-s1.mjs pattern; an `ar-s2a.mjs` is cut from it when the first converted form lands).

## A · The standing checks, run on EVERY affected form (the S1 `hakim` set, one rule for all)
For each form, refuse it THREE times in a row (refuse, edit a field, refuse again, refuse again), and judge each refusal:
1. the refusal stays WHERE THE FORM IS: same route and section anchor, never the home page or a section's root (S2a-new: S1's blank-target form went to /studio, found today on s2a-pindah: «a redirect that left the page»);
2. ONE announced line (role alert), by its field (aria-invalid, aria-describedby the line, focus on the field once) when the code names a field, otherwise one form-level line; never two lines;
3. what was typed is back in the fields, restored from the tab; nothing typed in the address, the page source or a header (the server side is E's canary test; the walk labels itself «browser-restored»);
4. no browser validation bubble: a press with empty required fields must reach PINTAR's line, not `reportValidity()` (S1 found it on «Tarik dari peredaran»; Sharon's S2a ruling: confirm buttons do not call it on noValidate forms): judged by «the press produced a request or a PINTAR line»;
5. no horizontal scroll at 320; the line is in view.
Also the shared-device step on one Konfigurasi form (variants a/b/c of S1-X) once the form wrapper is shared.

## A2 · Owner's precision (Bob 20:33Z): «typed input comes back» means ONLY ELIGIBLE fields
Destructive confirmations (`konfirmasi`, `konfirmasi_admin`, `yakin`, the maintenance stop phrase, confirm checkboxes) and sensitive recovery inputs (AkunPlatform's fields, PemulihanPin's person id and reset inputs) must stay CLEARED after a refusal. One explicit row per such form:
| Row | Form | Step | Judged |
|---|---|---|---|
| A2-1 | staff role change (`konfirmasi_admin`) | refuse it with the confirmation typed/ticked | after the refusal the confirmation field is EMPTY/unticked; no `pintar:isian:` entry for the form holds it (key names and field NAMES read in tab storage, never values); nothing in the address or the page source |
| A2-2 | maintenance stop (the stop phrase) | refuse with the phrase typed | phrase field empty; storage holds no entry with it |
| A2-3 | removal/confirm forms in PanelStruktur (`yakin`/confirm checkbox) | refuse | unticked; storage clean |
| A2-4 | AkunPlatform (4 forms) | refuse each | every field empty; nothing stored |
| A2-5 | PemulihanPin (person id, reset) | refuse | empty; nothing stored; the page shows no value |
| A2-6 | any other form with a field named konfirmasi / yakin / confirm | found by a scan of the candidate's field names (name starts with konfirm, yakin, confirm) | same |
Each row has a PLANT that would restore it (write the entry back into tab storage after the refusal, or set the field's value in the DOM) and must turn the row red (red first). The eligible fields of the same forms are checked as in A (they DO come back); the check is per field: eligible back, ineligible empty. Storage is read as key names plus the form's field NAMES; typed values are never recorded in the evidence.

## B · Which forms (page, persona, refusal to take, expected shape). Personas and worlds are confirmed on the first load of the candidate; «?» = to confirm
| Form (page) | Persona | How to refuse it | Expected |
|---|---|---|---|
| Pass mark `tetapkanBatasAction` (/konfigurasi, persen + alasan) | school admin (world W15, fixture w15-paket for a school line) | persen blank; persen 150 (L-150); alasan blank | form-level line naming both fields (the existing sentence), values back |
| Grant role `grantRoleAction` (/konfigurasi, valid_until) (L-130) | platform or school admin | no «Berlaku sampai» (L-130); no scope | line `ROLE_INPUT_INCOMPLETE` / `ROLE_SCOPE_REQUIRED` at form level, not the browser |
| Structure add/rename/remove (PanelStruktur: add Bagian/Kelas) (L-88a, L-90, L-91) | school admin | empty «Bagian» name (L-88a); remove without reason; two adds in a row (L-90: do the ✓ lines pile up?); add several Kelas (L-91, Daisy's words first) | one line; no stack of old ✓ lines |
| Release move (study «Pindahkan», /studio/paket) | w14.admin, fixture s2a-pindah (DONE, pushed) | blank target (found: redirects to /studio), blank reason (form-level line, OK) | stays on the package page |
| Move class `pindahKelasAction`, end enrolment `akhiriPendaftaranAction`, place learner `tempatkanMuridAction`, re-enrol, add participants | school admin | missing date / reason / target | as A |
| Report move `pindahkanLaporanAksi`, maintenance `jadwalkanPemeliharaanAction` (mulai, selesai, pesan, alasan), announcements | admin | end before start; blank message; over-long | as A |
| Transfers (authorize, accept, reject, execute; /konfigurasi transfers section) | admins of two schools (W16, fixture pindah-e5; ids ds.a/ds.b when the two-school world is loaded) | blank reason; an unavailable target | as A; language fixture below |
| Staff `ubahPeranAksi`, `akhiriTugasAksi` (/konfigurasi/staf) | school admin | blank reason; missing date | as A |
| Certificates: `putuskanTinjauanAksi`, `FormTerbitUlang`, `FormCabut` (/konfigurasi/sertifikat) | school admin / platform | blank reason | as A (the replace form posts to /api/sertifikat/ganti: check its redirect stays on /konfigurasi/sertifikat#cabut) |
| Chances `putuskanKesempatanAksi` (/konfigurasi/kesempatan) | admin | decision without reason | as A |
| Security: AkunPlatform four forms, PemulihanPin (client fetch), email test (client fetch) | platform admin | blank fields | as A; PemulihanPin keeps its own mechanism: unchanged, spot-checked |
| Promotion `terapkanKenaikanAksi` (KenaikanKelas) | school admin | none selected | as A |

## C · Real routes (not only deep links)
- Reach every S2a page THE WAY A PERSON DOES: from the sidebar «Konfigurasi», the section links (NavKonfigurasi / TerusBagian), the in-page links and the Back button; each page opens with its h1, the nav marks the current section, no dead link, no raw key.
- The ROUTE AFTER every action: for each form A.1 above (refusal), and for the success: the page, the section anchor, the one status line.
- The sign-in page's sign-out route and the language switch on every S2a page (ID ↔ EN) keep the person on the same page and section (S1 lesson).
- The four handlers: only through their callers' forms (no direct hit), status and redirect read: /api/akun/hapus-data (303 to /konfigurasi/keamanan?…#akun-platform), /api/email/uji (JSON), /api/keamanan/pemulihan, /api/sertifikat/ganti (303 to /konfigurasi/sertifikat?…#cabut).

## D · Counts 0, 1 and many (every count-bearing sentence, ID and EN; singular forms are where S1 lost a cycle)
List each sentence that says a number and drive the page to 0, 1 and many (e.g. 2, 5): PanelStruktur (Bagian, Kelas, learners), the transfers list and its status counts, the staff list, certificate counts and reviews, the chances queue, announcements, the audit/note counts (catatan-masuk), promotion counts, `config.*` and `kenaikan.*` sentences (the wording-reader list S2A-WORDING-READERS.txt names them). Method: a fixture per count where the world lacks one (below), then a read-only pass recording the sentence at each count in ID and EN (Daisy judges the words; the walker only proves the three states exist and the page does not break: no «1 results», no «{n}»).

## E · Language (owner's Option 1: same account and school, switch ID ↔ EN; interface changes, data, permissions and operations identical)
- Equality walk: for each S2a section, with one person, load it in ID, then switch to EN (the language control, not a new sign-in) and record a language-blind digest: the set of forms and their field names, the numbers, the link targets and the enabled/disabled state of each control; assert the two digests are EQUAL (only words differ). Any difference is a finding.
- No leftover: in EN, no Indonesian UI sentence (the list of the page's own words vs the data): the school's own data stays as written (names, a transfer's free-text reason); everything PINTAR draws follows the cookie (the step-0 finding: 166 `s()` readers drew Indonesian).
- Fixture: the reader's cookie `en` and `id` (control) against a school whose own data is Indonesian (names, a transfer reason): the two-school world (dua-sekolah) and W16 transfers; proves which language wins for PINTAR's words (the cookie) and that data is untouched.

## F · Fixtures (all synthetic, claude/audit-79-world)
| Need | State |
|---|---|
| movable release (release move) | DONE: s2a-pindah.sql (unstarted class, second published release; one target) |
| transfers in two schools, ID data, EN reader | use W16 + pindah-e5 / dua-sekolah (read on the first load; extend with an Indonesian free-text reason if missing) |
| counts at 0, 1, many for structure, staff, chances, certificates, notes | to write as ONE fixture `s2a-hitung.sql` per section once Second Eye names the sentences (cheap: each is a few product calls); the plan is to read the world first and add only what is missing |
| a role grant world (L-130) | base world roles; check on the first load |
| certificates to re-issue / revoke | base W-certificate worlds (s3b territory); read first |

## G · Order and discipline
1. When a converted form lands on the builder's branch (a pushed commit), I run ONLY that form's part (A) at 1280 and 390, ID, within minutes, and message the builder (not a verdict, no pin).
2. Before the freeze: the C, D and E walks on the settled candidate's CI-green head; red first by plants (as S1: remove the mark, double the line, write the entry back).
3. The verdict on the frozen sha: all forms, three widths, ID and EN, head the same at both ends; screen reader = the accessibility tree plus an observer (disclosed); pin «S2a-r1 @ sha».
4. One local stack at a time (Second Eye holds it while building; I ask before starting mine, or use a second port); Docker dies when idle: rerun siap.sh; never kill a run mid-reset.

## H · Open questions (Bob, Second Eye, Sharon)
1. Which Konfigurasi forms convert (Second Eye's question 3: SimpanIsian or useBentuk, and how many of 33 + components): my table B is the superset; I walk what converts and spot-check the rest as «unchanged».
2. Is /evaluasi in S2a or S4 (his question 2)? Not in this plan until ruled.
3. Does a missing target / blank selection redirect (today's finding) belong to S2a's shared layer? I suggest yes: one rule «a refusal stays where the form is».

## I. Standing checks added 17 Dec 07:56Z (owner's approval of Design Rules Version 1; Bob): for EVERY design unit (D1, D2) and the S2b to S4 adoptions, in addition to A to G
1. **Widths:** desktop (1280), mobile 390 and 320, in each unit's walk (the existing three widths).
2. **Accessibility, four named steps per surface:** (a) keyboard only: every control reachable by Tab in reading order, no trap, the activation keys work (Enter/Space), the dialog/confirmation steps (KonfirmasiBahaya) closed by Escape and return focus; (b) focus: a visible focus mark on every control and, after a refusal, focus on the refused field (already in A); (c) screen-reader text: each control's accessible name (button text, `aria-label`, `pin-sr` parts), each field's `aria-describedby` line, `role=alert` lines, headings in order, landmarks; recorded as the accessibility tree text per page, compared before/after; (d) forced colours: the page under `forced-colors: active` (Playwright `forcedColors: 'active'`): every state still carried without colour (marks, selected, disabled, errors), recorded by screenshot and by a check that no information is carried by colour alone (the existing text-twin rule).
3. **Both languages** (ID and EN): the walk is run at each (A to G already require it); EN has no Indonesian-only text where an English key exists.
4. **Existing authorised functionality and navigation preserved:** per unit, a BEFORE and AFTER inventory on the same world and the same persona: the list of links (text and target) and forms (id, fields, buttons) reachable per role; the AFTER must contain every BEFORE entry (a removed entry is a finding unless the plan names it); every flow I walk in §C still completes (the valid press records what it recorded).
5. **No design-review annotations in production:** a scan of the built page's DOM and text for annotation markers (a marker convention is needed: **question to Pete/Bob: what do review annotations look like (a data attribute, a class, an overlay, a text prefix)?**), run on the production-mode build the walks already use; any hit is a finding.
Evidence as for A to G: one invocation per surface and language, three widths inside; presses last.
