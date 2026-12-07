# E2: words for the validation mark under Sharon's binding (Daisy, 7 Dec 2026)

**For:** Second Eye (build), Bob copied. **Status:** words complete before the build, 10 keys (`alat/are2-harapan.json`, BELUM 10 on main). Facts read on main: «Tandai lolos pemeriksaan» is the mark (`studio.langkah.periksa.tombol`), «Periksa isi sekarang» runs the check (`studio.paket.periksa_isi`), and the existing refusal lines sit under `studio.konten.kode.*`. Binding: AUDIT-79-AR79-PLAN §AR-E (B8) and L-143 (the mark refused with a pending draft; a draft added after the mark makes it stale).

## Refusal lines (one per cause; same prefix and shape as the existing `content_*` lines)
The key suffix is the code lowercased, as today. **If the RPC names a code differently, keep my text and change only the suffix; tell me.**

| Cause (Sharon's binding) | Key | Text |
|---|---|---|
| Mark with no completed check on the current revision | `content_check_not_run` | new |
| Mark with an open mandatory finding | `content_check_errors` | **exists, unchanged** («…jadi paket belum ditandai lolos…») |
| Either mark with a pending AI draft (L-143) | `content_pending_draft` | new; no count, so it fits the RPC's code without a figure |
| Approval when the mark is stale (edit, or a draft added, after the mark) | `content_mark_stale` | new; addressed to the approver |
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
