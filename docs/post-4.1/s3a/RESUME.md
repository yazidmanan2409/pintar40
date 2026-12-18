# S3a · Second Eye resume note (WIP, not a candidate)

Written 18 Dec 2026, 13:0xZ; paused at the owner's pause (Bob, 14:00Z / 21:00 WIB). Scratch walk script: `docs/post-4.1/s3a/scratch/s3a-walk.test.ts.txt`. Local stack stopped cleanly; restart with `bash scripts/dev/siap.sh` in `/home/user/d2`. No scheduled message is armed. Branch `ar79/s3a-blok`, cut from main `c55a937a8` (S2b merged, pinned 66bb8022). No S3a code exists yet.

## Where I stopped
Waiting for **Sharon's FINAL on the S3a spec**. The spec of record is `docs/post-4.1/S3A-SPEC.md` on `claude/s3a-spec` @ `2a0f306b7` (Pete). Build to that head once Sharon says FINAL. No build before it.

## Done (nothing pushed to code)
- Day-one leader-surface check (U12 method, by call and by import, mengajar allowlist off) on main: 4 hits, all in `src/app/mengajar/[kelas]/bukti/page.tsx` (keliru_tertahan line 106, bagian_tertahan line 186, PopulasiKelas lines 243 and 250); zero elsewhere. Bob ruled: NOT a breach, the educator door `ajar.kelas` (`src/lib/pengajar.ts:159`) is the guard.
- Render walk on the local stack (main c55a937a8): educator = 200; leader of the school with no educator grant = 307 to the context chooser, byte-identical to a nonexistent id, no figure or cause; holder of both = 200 educator view in Mengajar context, 307 chooser in Mengelola context. Now in the spec (section 0, row 10, S3A-U10).
- Spec read sent to Pete and applied: `menungguKelas` is the one headline reading; "closed" needs `berjalan([id],["OPEN","CLOSED"])` (say it in the PR); a professional-learning class draws no submission headline unless Daisy words one; R9 = 2 px ink outline on the lowest band span in `KomposisiKelas.tsx` (shared with the leader's class report); R11 is LATER (the truncation is the session strip `BarisSesi`, not `PemilihKelas`); bukti page = words only.
- Primary action rule (Pete; Daisy confirms words only): «Bukti» when any assignment is open or closed with submissions, «Siapkan» otherwise; quiet links keep today's conditions (ringkasan only when jenis != PARTICIPANT; catatan_pengembangan only PARTICIPANT; umpan-balik only while UMPAN_BALIK_TERBUKA). Headline directly under the title, before MenungguAnda and PemilihKelas.

## Next (in order, after FINAL)
1. Test-only commit FIRST: U07 capture of the scheduling rules BEFORE the page is touched: unit capture of `waktuSekolah` and the `WINDOW_INVALID` branch of `ubahJadwalAksi` (`src/app/mengajar/pengerjaan-aksi.ts:97`) in two zones, with a planted rule change; render capture of the class page with a fixture assignment in five states (ACTIVE ordinary, ACTIVE PL class, scheduled, ended, withdrawn) asserting the links and hooks (`data-akhiri-buka`, `data-jadwal-buka`, `data-materi-berakhir`, `data-materi-riwayat`, `data-rilis-dihentikan`, `data-rilis-diperbaiki`, `#materi #akhiri #jadwal`). RPC idempotence stays the database's, no DB test.
2. S3A-U05/U10 three-reader route test (educator, leader without grant, holder of both) using the scratch method below.
3. Then the build rows per the spec; red first; list journeys that read `pin-actions`, `pin-facts` or the button labels from a grep of `audit/*.mjs` and `audit/staging/*.mjs`; sweep them in the same change; streamed-page route tests resolve with `tersusun`.
4. Freeze per Sharon's six conditions; Bob dispatches journeys and merges.

## Method notes
- Docker was restarted with `bash scripts/dev/siap.sh` (in `/home/user/d2`) and the DB reset; it stops on its own, restart the same way. Fixtures: `siklus-guru` (EDUCATOR on the cycle class), `siklus-kaprodi` (HoD, same school). A scratch walk test (SelfTest registered in `selftest/app.test.ts` and `selftest/manifest.json`, run with `npx tsx selftest/run.ts --accept-justified-skips --only=ID`) must run inside a worktree with a real `node_modules` (a symlink fails the Next build).
- Run the COMPLETE manifest with the DB up on a freshly reset DB before any freeze; a static-only gate skips 414 DB tests.
- Rules in force: no trailers on commits, no force-push, no merge by me, no `supabase/config.toml`, guidance paths need Sharon.

## Open
- Sharon's FINAL on the spec head; Daisy's words for the headline states and the primary rule.
- LATER (not S3a): R11 session strip wrapping; «di sekolah ini» wording for the absent school total; ~19 streamed route tests lacking `tersusun`.

## Added at the pause (13:1xZ)
- Daisy's S3a words (arrived by message, scheduled 13:20Z): `lane-daisy-k1-prep` @ `c2b659896`, `S3A-KATA.md` and `alat/ars3a-harapan.json` (11 keys: 9 new `mengajar.kelas.kepala.*`, `mengajar.bukti.intro` and `tur.pg.6.isi` changed). Put them in exactly; PL class draws NO headline; 0-student guard «Kelas ini belum punya murid.»; tests at 1, 5, 25 in both languages. The primary action is never repeated as a quiet link.
- Docker had already stopped itself when I tried to stop the stack; nothing is running. No scheduled message of mine is armed (the ones listed belong to others).
- Open: S3a waits for Sharon's FINAL on the spec head. S2b KB PR #136 is Pete's. Nothing else is mine.
