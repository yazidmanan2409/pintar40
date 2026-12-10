# Z-UX restart note, 10 Dec (pause before 10:00Z)

Branch: claude/audit-79-world (all scripts and evidence pushed). Walk app and stack: stopped cleanly at save time (restart with scripts/dev/siap.sh, then audit/perjalanan/bangun-app.sh <worktree> and pasang-walk.sh up <worktree>; load the world from the worktree with audit/dunia/muat.sh so the migrations are applied before a walk).

Closed today: E4b2 (98686c51), E4c (7f7d0b57), E4b3 (8674da32) ACCEPTED, evidence under audit/79/tangkapan/<sha>/<walk>/VERDICT.md. E7 reachability probe on main 4fc9c579: the receiving admin and head reach /studio/tinjau (empty queue), the teacher is sent to /studio.

DONE since the first note: E4a #69 on 90911d63: Pustaka walk (ar-e4a.mjs) ACCEPTED 72/72 ID and EN, owner-page and forged-address walk (ar-e4a-pemilik.mjs) ACCEPTED 21/21 ID and EN, plants red; evidence audit/79/tangkapan/90911d63/e4a-walk and e4a-pemilik (earlier reds: e47a79f6 for the stale press, e4a-pemilik-merah). Fixtures added: dua-sekolah-kelas-c, kelas-sendiri-koreksi, jeda (a minute's pause so the corrected release is stamped later: a release takes its transaction's now()). Resume-by-step-id runner (AUDIT_MULAI_DARI, AUDIT_LEWATI) pushed.

Open, in this order (the E4a item below is history):
1. (done, see above) E4a #69 walk (unfrozen at 07:08Z for Daisy's stale-page press). Script audit/perjalanan/ar-e4a.mjs (two-school world + fixtures dua-sekolah, dua-sekolah-koreksi, dua-sekolah-kelas-c); run ID and EN at 1280/390/320, plants AUDIT_E4A_TANAM=hapus and =bocor at 1280 ID. Dry run on 0d974233: 63/63 green each language; the stale step (E4A-basi, last, data-changing) was not yet run. Named limit: the not-started class 8C on the older release is arranged by the world builder (one guarded update), the product moves it otherwise.
2. E4d walk (receiving teacher and owner's teacher, Uji Cepat, Ulang, class page's move link, ID and EN, 1280/390/320): prepare red on main after E4a merges; base: audit/perjalanan/ar-e4d-sonde2.mjs and the probe results under audit/79/tangkapan/4dc70b3c/e4d-sonde/.
3. E7 walk (receiving admin sees reporter and note on /studio/tinjau own-school section; owner's admin counts with four reasons; teacher and head none), data-changing steps last on a fresh load: prepare red on main when its build nears.
4. Later: E4b1, E4b4, E5; E6 is test-only (no walk).

How a walk runs: audit/perjalanan/run-walk.sh style (scratchpad jm/run-walk.sh, not in the repo): export SUPABASE_* from `npx supabase status -o env` in the worktree, CERT_SECRET_KEY_V1, AUDIT_SHA/AUDIT_BRANCH/AUDIT_SIAP/AUDIT_SCRIPT_SHA/AUDIT_OUT/AUDIT_LEBAR/AUDIT_BAHASA, then node audit/perjalanan/<script>.mjs from the worktree. Docker stops when idle: siap.sh again. A resumed run (AUDIT_MULAI_DARI, AUDIT_LEWATI) is always VOID. Verdicts go to Bob's session by one-shot scheduled task (persistent_session_id).
