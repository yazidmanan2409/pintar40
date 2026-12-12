# Second Eye restart note, close of 12 Dec 2026 (owner's day close; nothing running; all worktrees clean and pushed)

## Done (all merged by Bob)
E7 (#77, 03:11:52Z, merge 42468712; migration 20270131180000; HoD form deliberately not included). E6b (#78, 06:09:59Z, merge e16a29c8, head c0ff85c4; test-only: E6B-C01..C05, manifest, static registration; full preflight PASS on its tree). Paths record §6 corrected (maps sha 42b9d046).

## Next, when Bob starts it: E7b (a head of department raises a wrong key)
**Parked draft, sent to no one: `E7B-DESIGN.md` (sha 2f93f9c6).** On the day E7b starts, send it to Sharon, Daisy and Z-UX together (Bob's 05:17Z message), plus Bob; no E7b code until all three have marked it. Its two shaping facts: no HoD page shows a question (teacher_question_evidence is EDUCATOR-only and returns learner names), so one new page /pimpinan/[simpul]/soal and one new function kunci_soal_lingkup(node) with no learner data; and E7's kunci_pelapor_sekolah gives a HoD school-wide authority (scope_node_id unread), which E7b tightens to appointment scope in the same migration. Triage rule (Bob): within-scope findings fixed inside E7b; material security/privacy/integrity/journey issues fixed before acceptance; split only with a genuine architectural dependency and the owner's approval via Bob; out-of-scope improvements recorded with a named resolution point.
Then W1 (order ruled by the owner).

## Open carry-forward (unchanged)
A2B-SP2 membership filter; transfer_execute «not found» before authority; TRANSFER_PERIOD_MISSING to sender; distributed_releases() exposing owner fields to teachers; koreksi-hasil.ts comment; Daisy's request-form-notice question; F-3 (tangguhkan_akun mutual platform-admin suspension; reassess at 4.1 close); F-4 expiry; cohort-level assignment sittings record no class (production assigns to classes).

## Standing rules (unchanged)
Bob merges; no force-push or history rewrite; commits and PR bodies carry no trailers or model/session identifiers; never touch `.github/*-request.txt` or `supabase/config.toml`; no production/staging write; red first; one full preflight per head, no edits in a worktree during it; BUILD-READY to Sharon and Bob before preflight; do not dispatch journeys; read every trigger back after creating it (a prompt of an existing trigger can be changed only from the session it posts into: disable it and create a new one).

## Practical
- Stack: `bash scripts/dev/siap.sh` (after a container restart; it also kills a running preflight). Worktree node_modules: `cp -al /home/user/e4d/node_modules node_modules`. Static gate: `env -u SUPABASE_DB_URL npx tsx selftest/run.ts`; the 8 known environment failures: F01-R01, F01-R07, F01-R08, F05-R01, F06-R01, DAISY-04-TIDAK-ADA-01, BOB06-A01, BOB26-K01.
- E6b tests need the local stack, `SUPABASE_DB_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres` and fable01 installed (after a `db reset` run `--only=F05-T14` first); `E6B_DEBUG=1` prints each race.
- Walk harness: scratchpad walk-e7.sh (may be gone) resets DB, builds, `next start -p 3999`; audit/*.mjs are the walks.
- Session ids: Bob Sharon, Daisy, Z-UX: find them by title in list_sessions (session ids are not written in the repository).
