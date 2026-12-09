# E2: words for the validation mark under Sharon's binding (Daisy, 7 Dec 2026)

**For:** Second Eye (build), Bob copied. **Status:** words complete before the build, 10 keys (`alat/are2-harapan.json`, BELUM 10 on main). Facts read on main: «Tandai lolos pemeriksaan» is the mark (`studio.langkah.periksa.tombol`), «Periksa isi sekarang» runs the check (`studio.paket.periksa_isi`), and the existing refusal lines sit under `studio.konten.kode.*`. Binding: AUDIT-79-AR79-PLAN §AR-E (B8) and L-143 (the mark refused with a pending draft; a draft added after the mark makes it stale).

## Refusal lines (one per cause; same prefix and shape as the existing `content_*` lines)
The key suffix is the code lowercased, as today. **If the RPC names a code differently, keep my text and change only the suffix; tell me.**

| Cause (Sharon's binding) | Key | Text |
|---|---|---|
| Mark with no completed check on the current revision | `content_check_not_run` | new |
| Mark with an open mandatory finding | `content_check_errors` | **exists, unchanged** («…jadi paket belum ditandai lolos…») |
| Either mark with a pending AI draft (L-143) | `content_pending_draft` | new; no count, so it fits the RPC's code without a figure |
| Approve, lock or publish when the mark is stale (edit, or a draft added, after the mark) | `content_mark_stale` | new; ONE neutral line for all three steps («…lalu ulangi langkah ini»), reworded 8 Dec after E2's refusal-codes map (CHECK_STALE is raised at approve, freeze and publish) |
| Approval's own re-check finds an ERROR | `content_approve_check_errors` | new; says the check ran again |
| Locking the release: the re-check finds an ERROR | `content_seal_check_errors` | new |
| Publishing: the re-check finds an ERROR | `content_publish_check_errors` | new |

## State lines (the approval screen never treats VALIDATED as «checked»)
- `studio.langkah.periksa.keadaan.berlaku`, `.basi`, `.belum`: the mark's three states, drawn beside «Tandai lolos pemeriksaan» and on the approval step.
- `studio.langkah.setujui.pemeriksaan`: one sentence on the approval step, so the second person knows the author's mark is not what approves: «PINTAR menjalankan pemeriksaan isi sekali lagi saat Anda menyetujui. Tanda lolos dari penyusun tidak menggantikannya.»

## Rules for the build
1. The state line is derived from the same fact the RPC checks (the mark's revision against the current one), never from the status word VALIDATED.
2. The refusal lines name the cause; none says «tidak berwenang» for a check cause. Approver-side lines tell the approver who must act (the author), as `content_reviewer_is_author` does.
3. `content_pending_draft` is the same text for both marks («Tandai sudah tersusun» and «Tandai lolos pemeriksaan»): «tandai lagi» holds for both.
4. The existing key `galat.ai_belum_diterima` (with its count, before «Ajukan») is unchanged.
5. kata-terlarang v3.3: no rule in scope for these keys (checked by prefix scope).
**Walk (Z-UX):** the mark with no check; after a clean check; after an edit (stale line on the approval step, approval refused with `content_mark_stale`); with a pending draft, then after deciding it; a draft added after the mark. ID and EN at 1280, 390, 320.

## Update 8 Dec, after ARE2-REFUSAL-CODES.md (`ar79/e2` 121feea0)
- **CONTENT_CHECK_STALE is raised at approve, freeze AND publish** (reviewer and publisher), so `content_mark_stale` is now ONE neutral line for the three steps: ID «Isi paket berubah sesudah ditandai lolos, jadi tandanya tidak berlaku lagi. Minta penyusun memeriksa dan menandai lolos lagi, lalu ulangi langkah ini.» EN «The package changed after it was marked as passed, so the mark no longer holds. Ask the author to check it and mark it as passed again, then repeat this step.»
- **CONTENT_CHECK_ERRORS is one code on four paths** (the mark, approve, freeze, publish) and the map gives it «no new text». The existing line says «… belum ditandai lolos», true only at the mark. The refusal's TEXT is chosen by the step the action was taking (the TS action knows it), not by a new code: mark → `content_check_errors` (existing); approve → `content_approve_check_errors`; freeze → `content_seal_check_errors`; publish → `content_publish_check_errors`. No new code is needed; if the action cannot tell the step, tell me and I word one neutral line instead.
- CHECK_MISSING and CHECK_STALE stay TWO lines (Bob 19:51Z); CHECK_MISSING is raised only at the mark; DRAFT_PENDING at the mark (both marks).
- `alat/are2-harapan.json` is updated (10 keys, BELUM 10 on main).

## Wording fix after Z-UX's walk of c5ab6cbe (9 Dec)

Z-UX found that while the mark is stale the page offers «Periksa isi sekarang» and «Ajukan untuk ditinjau» and no «Tandai lolos pemeriksaan» (the mark is already set; only the run has gone out of date). Three lines told the reader to mark again, a button that is not there. They now say only what is done: check again.

- `studio.langkah.periksa.keadaan.basi`: «Tanda lolos tidak berlaku lagi: isi berubah sesudah diperiksa. Periksa lagi.» / «…Check it again.»
- `studio.konten.kode.content_mark_stale`: «…Minta penyusun memeriksa isinya lagi, lalu ulangi langkah ini.» / «…Ask the author to check the content again, then repeat this step.»
- `studio.konten.kode.content_approve_check_errors`: «…lalu memeriksa isinya lagi.» / «…then check the content again.»

The text at the mark itself (`content_not_run`, existing `content_check_errors`) keeps «tandai lolos», because the mark button is there. `alat/are2-harapan.json` carries the new text (BEDA 3 on c5ab6cbe until the build takes them).
