# AR-D · «Menunggu Anda»: one count per person over every decision they own (C-4) — design record

Second Eye, 2 Dec 06:40Z. For Sharon (authority and the confidentiality of counts) and Daisy (words, ARD-KATA `5de9a6f8`). **No code until AR-C merges**; then on `ar79/ar-d` from that main. Committed on ar79/ar-c (2 Dec), so ar79/ar-d starts from it once AR-C merges.

Findings: L-45, L-58, L-69, L-83; R-2 rides along. The inventory was read on ar79/ar-c (migrations up to 321); every citation is the latest definition.

## 1 · The decisions people own today (the inventory)

| Kind | Pending marker | Owner, by the act's own authority check | Counted today by a «nothing waits» line? |
|---|---|---|---|
| A · held sitting (resume or close) | a sitting frozen by a suspension (`ditahan_sejak`) | CAN_MANAGE_SITTINGS over the place; blocked while the account is suspended (`pengerjaan_ditahan_periksa`, 20270114100000:704) | no: per-learner panel on «Siapa» only |
| B · continue on another device | `assessment_sessions.lanjut_diminta_pada` (Uji Penguasaan) | CAN_MANAGE_SITTINGS (`izinkan_lanjut`, 20270121240000:146) | no: said only on that learner's «Siapa» panel row («minta lanjut», pengerjaan-tampil.ts:95), with the «Izinkan lanjut» act (pengerjaan-aksi.ts:118). Nothing above that panel counts it: this is L-45 (the learner is told it «tampil di daftar kelas guru Anda») |
| C · extra attempt | `attempt_requests.status='PENDING'` | CAN_REVIEW_INTEGRITY over the class; never the requester, the learner or SYSTEM_ADMIN (`boleh_putuskan_percobaan`, 20270114100000:831) | no: a separate line above Pim-A (L-58) |
| D · management decision | `management_decisions.state <> 'DECIDED'` | HoD or dean over the node; **not whoever referred it** (20261205100000:41) | Pim-A, but **over-counts** one case: `menunggu()` (pimpinan-kontrak.ts:240) is «not DECIDED», so it includes the reader's own open INTEGRITY_REFERRAL, which `menungguOrangLain` (:150) says they cannot decide |
| E · answer-key correction | `key_corrections.status='PENDING'` | `koreksi_penegas`, not the proposer (20270115110000:123, 674) | no: Studio home has no bucket; /studio/tinjau's empty line checks packages only (L-69) |
| F · integrity observation | `integrity_signal_decided` false | CAN_REVIEW_INTEGRITY over the sitting (`boleh_atas_sesi`) | no: only /studio/integritas. **A fourth C-4 sighting**, not in the findings: Studio home and Pim-A say nothing waits while observations do |
| G · content review, H · release step, I · question health | Studio buckets | CAN_REVIEW (not the author), CAN_FREEZE/PUBLISH, CAN_REVIEW_QUESTION_HEALTH | yes, Studio home |
| J · certificate review, K · incoming transfer, L · account request, M · provisioning to-dos | various | CAN_PUBLISH; CAN_AUTHORIZE_TRANSFER; SYSTEM_ADMIN; CAN_PROVISION_PEOPLE | Konfigurasi's «Yang menunggu», which has **no empty line**: hidden when nothing waits, so no false claim |

**Daisy's question:** there is no retake decision of the teacher's. The teacher only requests one, and the approver decides. After a decision nothing waits on the teacher: an approved attempt is the learner's to start. So `menunggu.guru.ulang` has nothing behind it. Proposal: drop it. A teacher who is also an approver sees kind C under their approver block. The teacher's two real kinds are A (`menunggu.guru.lepas`) and B (`menunggu.guru.lanjut`).

## 2 · Authority: one read, the act's own predicates

`menunggu_saya()` is SECURITY DEFINER and stable, keyed on the caller (`auth.uid()`). It takes no person parameter and returns one row per kind with n > 0: `(jenis, n, tertua timestamptz, lingkup)`.
- **Each kind is counted with the same predicate that authorises its act:** `boleh_putuskan_percobaan`, the management scope minus own referrals, `koreksi_penegas` minus own proposals, CAN_MANAGE_SITTINGS over the place for A and B, and `boleh_atas_sesi` for F. So a count can never exceed what the person may act on, and a person never sees a count for a kind they don't own.
- **Counts only:** no names, no reasons, no ids. `tertua` orders the rows (Daisy: the longest wait first) and is never shown.
- **The working-context school** filters it, as Pim-A does today.
- **One registry row** in `client_rpc_registry`, which `preflight:rpc` checks.
- The page links go to the existing queues, which keep their own authorisation.

Why one function and not per-page counts: C-4 recurred three times because each page counted its own subset. A static test pins that every «Menunggu Anda» block and every `menunggu.kosong` draws from `menunggu_saya()` alone. A sweep fails on any other empty-line condition near those keys.

**Fix carried with it:** Pim-A's count stops including the reader's own open integrity referral (kind D). The function's predicate excludes it, and the page's list keeps showing it as «waiting for others».

## 3 · Where it is drawn (each surface shows the kinds acted on there; the empty line only when all of them are 0)

| Surface | Kinds | Replaces |
|---|---|---|
| /mengajar, above «Layak dikerjakan lebih dulu» (L-45) | A, B; and C, D, E, F if the person also owns them (one block per person, Daisy §1) | `mengajar.layak.kosong` retired. The suggestion card stays below and never stands in for the block |
| /pimpinan Bagian A (L-58) | C, D, E, F | the separate kesempatan line and `pimpinan.menunggu.*` count all kinds |
| Studio home, and the /studio/tinjau empty line (L-69) | E, F, G, H, I | Studio's empty line counts E and F too |
| Konfigurasi «Yang menunggu» | unchanged (J–M); no false claim today | out of AR-D, noted for AR-H |

**Kinds A and B are reached where they are already acted on.** The «Menunggu Anda» row links to the class's «Siapa» panel, where the learner's row already says «ditahan» or «minta lanjut» with its act. The row needs one thing the panel lacks: a way to land on the right class and assessment when there are several, by linking to the oldest one. Daisy words the two rows.

## 4 · R-2 (/mengajar and /mengajar/[kelas])

- **Today:** /mengajar lists a running assessment two or three times. It appears in the class row's meta line, again under «berjalan» with a bare date, and a third time in the f1 note. /mengajar/[kelas] lists it once, also with a bare date.
- **Proposal:** each running assessment is listed once, in the «berjalan» list. Its dates use Daisy's `mengajar.berjalan.dibuka`, `.ditutup` and `.tanpa_tutup`. The class row's meta line keeps the count only. The f1 note («Lihat murid yang belum mengumpulkan») becomes that row's action, not a separate mention.
- A Uji Cepat's title already carries its opening time. The listing then takes no second «dibuka».

## 5 · L-83 (the package head)

`studio.state.explain.ACTION_REQUIRED` names the step (Daisy §5). The plan's line also asks for «counts waiting AI drafts, with L-143». Daisy's words don't carry a count, so I propose the step name only in AR-D. The draft count rides with L-143. **Bob to confirm.**

## 6 · Red first (static where it proves the point; db for the counts; journey for the surfaces)

- **db (each case rolled back):** for each kind, the owner's count is 1 and a non-owner's is 0 (the proposer, the requester, the referrer and the learner included). An unrelated school's item counts 0. Plants: the own-referral exclusion removed; the proposer exclusion removed.
- **static:** every block and empty line reads `menunggu_saya` only; `mengajar.layak.kosong` is gone; R-2's single listing with labelled dates (rendered).
- **journey (the audit builder):** a continue request, a retake request and a correction each appear in their owner's block, and the empty line is absent while any waits (plan §3). R-2 at 1280, 390 and 320.

## 7 · Questions

1. **Sharon:**
   - Is the authority/confidentiality shape right: a caller-keyed definer function, counts only, each kind on its act's predicate?
   - Should kind F be in AR-D? It is the same C-4 fault, outside the four findings.
   - Is anything about kind A's count (held because of a suspension) more than a teacher may know? The per-learner panel already shows «ditahan».
2. **Daisy:**
   - Dropping `menunggu.guru.ulang`.
   - Words for kind F's row, and for kind B's row and its «Siapa» action.
   - «berjalan» as R-2's one listing.
3. **Bob:** L-83's draft count (§5); F's scope; Konfigurasi left as is.

## 8 · Decided (2 Dec)

**Bob (06:38Z), placements:**
1. **The teacher's «retake requests»: dropped.** The model has no teacher decision there: the teacher requests and the approver decides. «Menunggu Anda» lists the decisions the reader owns, so a teacher's own pending request is not one. This is recorded as the correction of a plan error, not a scope change. If Daisy wants a teacher to see the status of their own requests, that is a separate line, not part of the count.
2. **Integrity observations (kind F): IN AR-D,** for whoever owns the review (CAN_REVIEW_INTEGRITY). This is C-4's authority, every decision a person owns. It is a count only: no learner, no reason, nothing for anyone without the capability. Had Sharon found it could not be done cleanly within AR-D's size, it would have moved to AR-E, named.
3. **L-83:** the step's name goes in AR-D, in Daisy's words. The count of waiting AI drafts goes with L-143 in AR-E. Both batches' records name it.
4. **Konfigurasi's «Yang menunggu»** has no empty line, so it makes no false claim. It goes to AR-H.

**Sharon (06:36Z and 06:39Z, ARD-PREREVIEW-CONDITIONS.md on her branch): APPROVED in shape, with D-1 to D-6.**
- (a) Yes to the shape. (b) F is in, counted on `boleh_atas_sesi(CAN_REVIEW_INTEGRITY)` only, never with a reason (L-134). (c) A may be counted, but not while the learner is suspended (D-3).
- **D-1:** A and B count exactly the rows that `daftar_pengerjaan` and «Siapa» list for the reader, with the professional-learning exclusion and the class or place scope. Pinned: a professional sitting held in the class counts 0.
- **D-2:** the working school is resolved server-side, never passed as a parameter. `lingkup` is only the reader's own scope. `tertua` is for ordering and is never rendered.
- **D-3:** count only what the act would accept from this reader now: no own request, own proposal or own referral, and no suspended learner. Pinned per kind.
- **D-4:** the columns are exactly `(jenis, n, tertua, lingkup)`, with no ids, names or reasons. Asserted.
- **D-5:** one plant per kind that widens its predicate to role-only, each caught. Plus the professional (D-1) and suspended (D-3) cases.
- **D-6:** ADR-0021 grants with ONE registry row (STAFF/CAPABILITY); the migration sha to Sharon; red first; a caller sweep; the Pim-A own-referral fix pinned; lint.
- Her earlier general conditions (1–6) are met by D-1 to D-6. In particular: read the existing queue's own predicate, preferably the queue RPC itself; and professional learning is excluded from the same source rows as the queue, not just the same gate.

**Daisy (06:42Z, ARD-KATA 1281d695):**
- `menunggu.guru.ulang` dropped. The teacher's two kinds are `lepas` and `lanjut`, each linking to the oldest one's «Siapa» panel. A teacher who is also an approver sees retakes in their approver rows.
- Kind F's row: `menunggu.integritas` «{n} catatan integritas menunggu tinjauan Anda» / «{n} integrity notes waiting for your review». It is a count and names no learner. `studio.integritas.kosong` shows only when it is 0. Whether it appears on /pimpinan is Sharon's to confirm.
- R-2: «berjalan» is the one listing. The class row keeps the count, with «Lihat murid yang belum mengumpulkan» as its action. A Uji Cepat has no second «dibuka», but it still carries «jadwal ditutup …» or «tanpa jadwal tutup».

~~**Open before code:** Sharon to confirm F's row on /pimpinan (Daisy's question).~~ **Sharon (06:54Z): yes, F's row goes on /pimpinan Bagian A too.** It is counted per reader on `boleh_atas_sesi(CAN_REVIEW_INTEGRITY)` only, so a leader without the capability gets no row. **Condition:** Studio and Bagian A read the same `menunggu_saya()` row, with no second count, and never show a reason.

Code starts on ar79/ar-d from main once AR-C has merged.

## 9 · The journey contract (the audit builder, 06:59Z)

The code is at claude/audit-79-world d50eb52e, audit/perjalanan/ar-d.mjs (fixture ard-menunggu). The red-first evidence is 27829910 (audit/79/tangkapan/4e92139e/ar-d-merah-lokal/BACA.txt): 13 of 14 checks are red at each of 1280, 390 and 320, and M4 is red by its plant. The checks read words (ARD-KATA 5de9a6f8):
- **The block:** the element whose own text is exactly «Menunggu Anda» / «Waiting for you», and its nearest ancestor with more text. Its rows are the elements whose text begins «{n} ».
- **On /mengajar,** the heading comes before «Layak dikerjakan lebih dulu».
- **On /pimpinan,** «{n} keputusan menunggu Anda.» (or «Satu …») equals the sum of the rows' n.
- **The rows checked:**
  - «1 murid meminta izin melanjutkan»;
  - «1 permintaan kesempatan tambahan menunggu persetujuan Anda»;
  - «1 perbaikan kunci menunggu konfirmasi Anda», checked on /pimpinan, Studio home and /studio/tinjau.
- **The empty line:** while anything waits, none of «Tidak ada yang menunggu keputusan Anda», «Tidak ada keputusan yang menunggu Anda» or studio.beranda.tak_ada_tugas appears. With nothing waiting, exactly «Tidak ada yang menunggu keputusan Anda.».
- **R-2:** each row under «Sedang berjalan» / «Yang sedang berjalan di kelas ini» says «dibuka X» and either «jadwal ditutup X» or «tanpa jadwal tutup». No date stands outside those labels. The row's title appears exactly once in main, so /mengajar's class card names no running assessment, as §4 has it.
- **Hooks (agreed):** the block carries `data-menunggu`, and each row `data-menunggu-jenis="<jenis>"` with `data-n`. The harness reads them **as well as** the words, never instead of them.

## 10 · As built (7 Dec), and what differs from the design

**Hook name.** The contract above says `data-menunggu`; the audit builder's code reads `data-menunggu-anda` on the block (and `data-menunggu-jenis`, `data-n` on the rows). Built as the code reads it. ~~`data-menunggu`~~

**One reading, one caller.** `menunggu_saya()` (migration 20270129100000) is the only reader; `src/lib/menunggu.ts` is its only caller, and ARD-A04 sweeps `src` for a second. A reading that failed is `null`, never an empty list, and the empty line is claimed only for a successful empty reading (`garisKosong`). A person is not told «nothing waits» because the database was unreachable.

**Kind C (`ulang`) leaves out requests from passed learners (L-166, owner decision).** A learner who passed has no voluntary retake, so a request that has lapsed under 322 is not waiting for anyone. It is counted on `not lulus_berlaku(person, learning assignment)`, with a plant (`ard:ulang-lulus`). The requester and the learner are never counted for their own request (`ard:ulang-peminta`).

**One deviation from D-2, flagged to Sharon.** `selftest/db/fable22.sql:463` pins that no function other than `konteks_*` and `sesi_akhiri_inti` reads the working context (D-127: the working context narrows presentation and never authority). So the count spans every school where the caller holds the authority, and `lingkup` is that school's name when every counted row is in one school, otherwise null. It is not drawn: the page's own working school is the context the person stands in. The narrower and safer scope is the caller's own authority.

**Registry.** One row, `STAFF`. It declares no single capability (each kind has its own), so its authorisation kind is null.

**No class link for `lepas` / `lanjut`.** The reading carries counts only (D-4: no ids), so there is no class to link to. The rows on /mengajar are not links; the teacher finds the learner in the class's «Siapa» panel, which is already on the page. Kind C links to the approver's queue.

**Daisy's column finding (/pimpinan «C Penguasaan per topik», 1280).** The table `.pin-lk-kisi-tabel` had a style for the record and for print, none for the screen, so the columns ran into each other at 1280. Fixed in `experience.css` with the screen rules (width, collapsed borders, cell padding, header rule). ARD-A08 reads the screen rules with the print blocks stripped.

**English wording to confirm (Daisy).** `menunggu.pimpinan.keputusan` in English, «{n} leadership decisions waiting for you», is provisional wording of the build, not from ARD-KATA.

**Retired.** `mengajar.layak.kosong` and `pimpinan.menunggu.nihil` (the two false empty lines), and the separate retake line on /pimpinan: the count is now one row of the block.

**Not in AR-D.** Konfigurasi's «Yang menunggu» and the rule of Daisy's about it go to AR-H; the count of waiting AI drafts goes with L-143 to AR-E.

**Sharon, 02:16Z (a to d accepted, each with a red case).**
- **319-S1:** the revoke and its assertion only, in AR-D's migration. The older functions (`daftar_pengerjaan`, `my_cycle_state`, `session_outcome`) are existing grants and are not touched here: a separate security decision for the owner, which Sharon writes up. The `arc-c4:222` pin stays.
- **a. Working context accepted;** her D-2 wording is superseded on that point. Red cases (ARD-D05): authority in one school counts only that school; two live assignments count both with no single school named; a revoked or an expired assignment counts nothing from its school; a plant that counts across all schools is caught (`/* ard:keputusan-tempat */`).
- **b. Registry, one STAFF row with kind null:** accepted because the note names each kind's own predicate (`boleh_atas_sesi` with CAN_MANAGE_SITTINGS or CAN_REVIEW_INTEGRITY, `boleh_putuskan_percobaan`, `management_scope_over_node`, `koreksi_penegas`) and ARD-D06 pins each count to the screen's own read: retake queue, decision queue, correction queue, integrity queue, professional exclusion included (ARD-D03 does lepas and lanjut against `daftar_pengerjaan`).
- **c. A2A-T01 class T:** the body asks `pengerjaan_tenggat_efektif` and holds no deadline arithmetic (ARD-D06 reads the body: no interval, no deadline column).
- **d. D2R-H18:** the correction count calls `koreksi_penegas` itself (ARD-D06), and only counts are returned (ARD-D02).


### 10.x · The route (owner, 02:36Z; Daisy 02:46Z, 02:59Z, 03:00Z; Sharon 02:55Z)

Every non-zero count is a way to its decisions, where permissions allow, and carries no id (D-4). `menunggu_saya` and the migration are unchanged.

- **One function, `rute(tempat)`** in `src/lib/menunggu.ts`, over every purpose · place pair the reader holds (`tempatSaya()`). **Each kind is routed by its own target's rule** (Sharon: never «any pair serves the page», never a Studio home that lists no decision): a pair that serves the page (`melayani`) AND carries what the act needs there. The target page decides again from the reader's grants, so a route widens nothing. A kind with no such pair is plain text.
- **Targets:** `lepas`, `lanjut` → `/mengajar#berjalan` (a Mengajar pair with `CAN_MANAGE_SITTINGS`); `ulang` → `/pimpinan?kesempatan=buka#kesempatan` (a Pimpinan pair with `CAN_REVIEW_INTEGRITY`, never the platform operator), else `/konfigurasi/kesempatan` (a school administrator's school pair with it; the queue is drawn on `/pimpinan` only with `?kesempatan=buka`, so the anchor alone would land on nothing); `keputusan` → `/pimpinan#pin-antre` (a Pimpinan pair: Kepala departemen or Dekan are exactly `management_learner_roles`); `koreksi` → `/studio/tinjau` and `integritas` → `/studio/integritas`, only where a Studio pair has that tab (no `/studio` fallback).
- **Look (Daisy):** the row's own sentence is the one link and is underlined (not colour alone, WCAG 1.4.1); a chevron ends it, drawn with an empty alternative text so it is not read; at least 44 px tall; focus ring; wraps at 320; `#berjalan` carries a scroll margin under the sticky header. A row with no route is plain text with none of that.
- **The marker (Daisy 03:00Z):** each row of «Sedang berjalan» reads its own list (`daftar_pengerjaan`, the same read «Siapa» draws) and says `mengajar.berjalan.menunggu` («{n} menunggu keputusan Anda» / «{n} waiting for your decision»), n = held sittings of learners still in the class + continue requests nobody has allowed, nothing on a row with 0; those rows come first (`hitungMenunggu`, `urutMenunggu`). A number only; no learner, no id. `menunggu_saya` stays counts-only.
- **A held sitting outlives its window (Sharon Q1, option b):** the scheduled closer skips a frozen sitting, so it can be held on an assignment whose window has closed (ARD-D07, executed). The teacher can still decide it (`lanjutkan_pengerjaan` has no window check; ending a held sitting needs it released first). `berjalanTertahan` lists the closed assignments that still hold an unfinished sitting, each confirmed from `daftar_pengerjaan` (FROZEN and the learner still active), in «Sedang berjalan» with its own labelled date and the existing `atur.meta.ditahan_menunggu`.
- **Stated limit (for Sharon):** the count is on authority; `/mengajar` lists the working school's classes of the reader's teaching appointments. A reader with authority beyond that (an administrator who also teaches, or authority in several schools) can be counted more than the page lists. No sentence promises a list (pinned), the per-school empty line is the reading's, and the count was not narrowed (it would break D-1).
- **EN:** `menunggu.pimpinan.keputusan` is «{n} management decisions waiting for you».
- **Tests, red first:** ARD-A10 (`rute` over ten readers, four plants), ARD-A11 (pages take every link from `rute()`; the three anchors exist; no sentence promises a list), ARD-A12 (rendered look and stylesheet), ARD-A13 (`pilihTertahan` executed, plant), ARD-A14 (`hitungMenunggu`, `urutMenunggu`, the words), ARD-D07 (DB: a held sitting survives the closer past its window and is still counted and listed). ARD-D07 and the three anchor/words pins in ARD-A11 describe facts already true, so they pass on the previous build.
