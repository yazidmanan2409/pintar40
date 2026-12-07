# AR-E · E2 · the new refusal codes for Daisy's words (proposed; the first red tests fix the final list)

From the impact map ARE2-IMPACT.md, read from main d6f754e4. A code reading: each row is a hypothesis until its red test walks it. BOB07-K02 requires a code for every `raise` of the migration that last defines `enforce_content_status`, so a new refusal cannot arrive without one. Existing codes are in `src/lib/galat-kontrak.ts` (KODE_KONTEN, CONTENT_CHECK_ERRORS at 204) and `src/lib/terbitan-kontrak.ts` (READINESS_*).

| Code | Raised where (the database, by the one check helper) | Who sees it | New text? |
|---|---|---|---|
| CONTENT_CHECK_MISSING | `langkah_konten(course, 'VALIDATED')`: no completed check of the current revision | the author (CAN_DRAFT), Studio package page, the «Tandai lolos pemeriksaan» button | yes |
| CONTENT_CHECK_STALE | `langkah_konten` to IN_REVIEW or APPROVED, `freeze_release`, `publish_release`: the mark's revision or content hash no longer equals the current one (an edit, or a draft added after the mark) | the reviewer (approve), the publisher (freeze, publish) | yes |
| CONTENT_CHECK_ERRORS | the same three paths and the mark: an open mandatory finding (ERROR), whatever the mark says (Sharon's HIGH test) | author, reviewer and publisher | NO: the code and its line exist today (it is only enforced by the screen); it gains the database as a second raiser |
| CONTENT_DRAFT_PENDING | the mark: a generated draft is not yet kept or removed | the author | yes |

Not new: READINESS_NOT_VALIDATED, READINESS_*_ERROR (publish readiness, already worded). Who sees a code is a Studio screen; the surfaces are the package page's step buttons and its refusal line (DAISY-18, shown by name at press time).
Open for Daisy: whether CHECK_MISSING and CHECK_STALE read as one line for the author («Jalankan pemeriksaan lagi») or two; the build does not need the answer before the red tests.
