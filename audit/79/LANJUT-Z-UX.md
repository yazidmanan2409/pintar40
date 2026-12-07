# Z-UX builder · resume note

## Paused 7 Dec 2026, ~07:00Z: FIRST ON RESUME (supersedes the older sections below; those are history)
Branch `claude/audit-79-world`, head after 79e2c10e. Nothing is running or in flight; `audit/dunia/dunia.json` stays uncommitted.
**Pushes under audit/dunia/** or audit/perjalanan/** no longer start a CI run**: audit-79-dunia is on demand only (PR #52, owner's word,
Sharon MET). Dispatch a CI walk only when genuinely needed.
Settled tonight (all with Bob; evidence under `audit/79/tangkapan/<sha>/`):
- **AR-C**: freeze walk on 1cc17a7a ACCEPTED (J3 24/0, J4 18/0, L-166 L1-L6 45/0; 689f70bc); merged to main 2fb7a377, closed on staging.
- **AR-D**: SETTLED on ar79/ar-d **ee51e051**, my walk **79e2c10e** (150/0, three widths, head SAME at start and end).
  Red set on main 2fb7a377 (b64c9444). Harness `audit/perjalanan/ar-d.mjs` (the manifest is in its header): M0-M7, R2, R2-kartu,
  K1-K4, T-*/TB-*, TWO (decisions in two assessments), MT (held sitting on a closed assignment), ANC (three anchors), MF, KP.
  Fixtures added: ard-ditahan-tutup, ard-dua-asesmen, ard-keputusan. Stated limit in BACA.txt: the plain-text row case is unit-level
  (ARD-A10, ARD-A12); the chevron's announcement is not measured (Daisy judges from the PNGs).
- **Docker**: the whole machine restarts when the session is idle (23 of 23 boots, none during a turn); keep the automatic recovery,
  no keep-alive (owner). `scripts/dev/siap.sh` captures an incident file BEFORE recovering (`kejadian-*` under $SIAP_LOG_DIR);
  findings in `audit/79/docker/TEMUAN-docker-berhenti.md`. Expect the stack down after any idle gap: run `scripts/dev/siap.sh`.
- **The stale-head guard** (Bob 05:35Z): set `AUDIT_BRANCH=<branch>` on every acceptance walk; the walk reads `git ls-remote` at the start and
  end and prints STALE instead of ACCEPTED if the head is not the sha asked for, moved, or cannot be read. Ask Bob which head to walk then.
How a walk is run (the runner scripts lived in my scratchpad, so rebuild them): worktree of the product at the sha (never edit it);
`audit/perjalanan/bangun-app.sh <worktree>` (stamps `.next/AUDIT_SHA`); copy audit/dunia and audit/perjalanan into it, remove
dunia.json, symlink playwright into audit/node_modules; start the app on :3999 from that worktree; export `AUDIT_SIAP`, `AUDIT_SHA`
(full), `AUDIT_BRANCH`, `AUDIT_SCRIPT_SHA`; run `node audit/perjalanan/ar-d.mjs` with `AUDIT_OUT=...`; `AUDIT_LEBAR=320` for one width.
World loads take their migrations from the worktree, so load from the product's worktree, not the main checkout.
**Next:** AR-D2's walk once it is built after AR-D merges (Bob). Red first on the main it starts from, then green with the evidence
package. Report to Bob, Sharon and Daisy; a product red goes to them at once. Wait for the sha: messages reach a sleeping session late.
Lessons of the night: read ids again after every world load; declare constants above the walk loop; a world that cannot show the fault
cannot prove the fix (R2-kartu's four running assessments were already in the world: the check never read the card).

## History

## Current state (1 Dec 2026, 11:2xZ)
Branch `claude/audit-79-world`, head after 2919d361. Nothing is in flight: no run, no uncommitted work. `audit/dunia/dunia.json` stays uncommitted.
- **AR-A** (A1/A2 cross-surface assertions, `audit/perjalanan/ar-a-periksa.mjs`, inside J7 with `AUDIT_AR_A=1`): accepted on candidate a1536604. Evidence is under `audit/79/tangkapan/0f6f9c84/ar-a-a1536604-*`.
- **AR-B**: final head 24242f6b. CI run 46512302766: J7 success, 7 of 7 walks green. Locally: 21 of 21, and the plant was caught. Evidence is under `audit/79/tangkapan/*/ar-b-24242f6b-*`. Reported to Bob.
- **Knowledge base, domain F**: the local recipe is `audit/79/MENJALANKAN.md` (2919d361). The inventory went to Bob at 11:24Z.
- **Open, waiting on Bob:**
  - land audit/ and the workflow on main, or name this branch as their authority;
  - the stale probe id F01-D01 in `audit/dunia/uji-selftest-menolak.sh`;
  - the cross-surface checks as a per-batch layer.

## Paused 2 Dec 2026, 13:2xZ (owner, via Bob 10:08Z: pause before 14:00Z): FIRST ON RESUME, in order
Nothing is running; every worktree is clean (config.toml restored); the stack is READY. **Reset the local stack before any
selftest** (`supabase db reset --local`); journey B's data is left in it. Every world load needs audit/dunia ≥ 52de2f41
(W18's first R2 sitting below the target, since L-166/322 refuses a retake after a pass).
Done today on the critical path (reported to Bob, Second Eye, Sharon):
- **Preflight on ar79/ar-c a143b3ec: RUN GREEN** (eceb6f9d): suite 1,607/0 (1 justified skip, F01-R04), plants 195/195, redcase.
- **Row 7 journey B** (743cd536): GREEN on 01709119 (85 pass, BD11 environment); RED on main 5cbf08cf + the steps
  (S21d, S22b, S21k fail for the product reason). Earlier runs not counted are listed in its BACA.
1. **The L-166 walk** (`audit/perjalanan/ar-c-l166.mjs`, L1-L4, fixtures l166-dalam-batas, l166-izin-lewat) on the AR-C
   head Bob names. On a143b3ec at 10:27Z: 10 of 11 at every width; the 11th (L1-kesempatan) was a harness read, fixed in
   e49a8c3f; the re-run was stopped for row 7 (VOID). Red-first evidence: ffe87609/ar-c-l166-merah-lokal-3 (eec5fdc1).
2. **The AR-C freeze walk** on the frozen sha when Bob calls it: ar-c-periksa.mjs (G3, C1*, C2/R-1, C5, C6*), the L-166
   walk, and the AR-D walk only once AR-D exists (`ar-d.mjs`: red-first on ffe87609, 892d7794; block hook data-menunggu-anda).
3. Then the F §2 re-run from zero (gap 2), and the KB-D proposal.

## ~~Paused 2 Dec 2026, 04:4xZ~~ (superseded by the order above; row 7 done)
Nothing is running; every worktree is clean (config.toml restored); the stack is READY. **Reset the local stack before any
selftest** (`supabase db reset --local`); the world/journey data left in it is not for the self-tests.
1. **Row 7, journey B, red then green** (Second Eye's S21k–S21m, option (a)):
   - **red:** a worktree of main `5cbf08cf` with `git diff b9591ce4 3bd09b29 -- audit/journey.mjs` applied (applies cleanly);
     expected FAIL or BLOCKED at S21k for the right reason (no AR-C behaviour), not a harness lookup;
   - **green:** journey B on the AR-C head (3bd09b29 at the pause; take Bob's head on resume);
   - run with the scratchpad's `jb.sh <worktree> <out> <sha>` (job B by hand: migrations only, no seed; Mailpit 54325/54324;
     the workflow's synthetic constants; Chromium only, BD11 BLOCKED here for want of Firefox/WebKit, an environment reason);
   - send the step outputs to Second Eye, Sharon (she requires them) and Bob; push once.
   - History: run 1 (03:37–04:07Z) NOT COUNTED (harness: tugasBab() took S26's newer assignment; fixed in 3bd09b29);
     run 2 (from ~04:24Z) VOID, stopped at the owner's pause after 71 steps.
2. **Then the AR-C freeze walk** on the frozen sha (Bob calls it): ar-c-periksa.mjs (G3, C1, C1-guru, C1-lanjut,
   C1-approved, C2/R-1, C5, C6-akhir, C6-waktu incl. row 5c), each shown red on its plant; local first, CI per Bob.
3. Then the F §2 re-run from zero (gap 2), and the KB-D proposal.

Done 2 Dec (for the record): AR-C checks built and shown red (8b159ec1, 559e0bdc); row 5c fixture w9-tanpa-batas-tutup;
row 5b fixtures j3-disisihkan, j3-tanpa-resmi; preflight on 0be7d015 A and B GREEN; Daisy's recaptures acbcf76d (rows
5/5b/5c, 0be7d015) and 02b12b0a (R5-D/R5-E, 7fc63af7; Daisy passed 5 and 5c); F §2 co-review PASS (kb-f2 fe409ddf).

## ~~Paused 1 Dec 2026, 22:5xZ~~ (superseded by the order above) (owner, via Bob 22:50Z): what is pending, in order
Nothing is running and nothing is uncommitted; every worktree's `config.toml` is restored. The local world is loaded with fixture `j3-pemetaan-campur` (main stack); reset before any self-test.
1. **The AR-C freeze walk, the moment Bob sends the sha** (after rows 5 and 7).
   - G3 is built and shown red on 23868e95.
   - C1, C1-approved, C2/R-1 and C6 are still to build; C5 stays a skeleton until Daisy's row 5 keys exist.
   - Run locally first, then the CI dispatch through J7 (if the spend alarm allows; ask Bob).
2. **Amend F §2 with Second Eye**, from the ⚠ box (`audit/79/F-UJI-JALAN.md`'s seven items).
3. **Re-run F §2 / DEV-SETUP from zero** in a fresh worktree of main. Only a green re-run with a real passed count closes INVENTORY gap 2.
   - **Done tonight on main 3db85b82** (DEV-SETUP §6, §9a; ba1a7dc4):
     - `preflight.sh` RUN GREEN (1,535 passed, 0 failed, 1 justified skip F01-R04; plants 195/195; redcase PASS);
     - the release crawl GREEN (14 personas, broken=0), with the two local fixes (remove siap's Mailpit; link the preinstalled Playwright).
4. **Second Eye's row 5 captures:** fixture `j3-pemetaan-campur` (813b2fe2): Dimas Pratama, Pemetaan Awal 1 of 3, a certifying «Lulus.». Variants (a certifying «Belum lulus.», an open retake) are offered, waiting on his answer.
5. **KB-D consolidation proposal** (what moves to main, evidence, workflow, guards, CI cost): after AR-C.

## ~~Tomorrow (2 Dec)~~ (the order above supersedes it), set by Bob 15:30Z: the AR-C freeze walk comes FIRST the moment his sha arrives
- **AR-C:** the walk plan is approved (Bob 12:07Z).
  - G3 is built (`audit/perjalanan/ar-c-periksa.mjs`, in J4 with `AUDIT_AR_C=1`). Its red-first proof is on 23868e95 (`audit/79/tangkapan/23868e95/ar-c-g3-merah-lokal/`).
  - Still to build: C1, C1-approved, C2/R-1 and C6. C5 stays a skeleton until Daisy's row 5 keys exist.
  - Fixtures: `w9-lewat-tenggat`, `w9-tanpa-batas`.
  - CI after the freeze: run through J7, then cancel.
- **Knowledge base:** `docs/knowledge-base/DEV-SETUP.md` at 9a800198 IS the setup runbook (claude/kb-next3 9476fc1e, PR #47). INVENTORY gap 2 is «partly test-driven».
  - In a FRESH worktree of main, run: the full `selftest:local`; `scripts/dev/preflight.sh` (about 75 min: keep the session active); and the journeys step (`audit/crawl.mjs`), with the preinstalled Chromium through executablePath and no second `playwright install`.
  - Turn the «not run here» marks into results.
  - With Second Eye, amend F §2 from the ⚠ box.
  - Re-run §2 from zero. Only a green run with a real passed count closes gap 2.
  - Record: `audit/79/F-UJI-JALAN.md`.
- **The machine:** after a recycle, `scripts/dev/siap.sh` (main) restores Docker, the stack and Mailpit. Before the self-tests, run `supabase db reset --local`: never on a world-loaded database.

## ~~Paused 25 Nov 2026, 01:3xZ, on Bob's pause-and-save~~ (superseded by the state above)

~~Branch `claude/audit-79-world`. Nothing is in flight: no run, no uncommitted work.~~

## Done (track 3c)
- Captures J1–J12 at 1280/390/320, EN and the three passes are saved under `audit/79/tangkapan/<sha>/<jn>/`.
  The latest are J12 (`a47f76a0`), J1 (`83b51cc3`) and J8 re-taken (`0a424d0b`). Each was reported to Bob.
- J8's L5 now walks the working staff path (L-149 withdrawn). The no-class card check (L-154, in L-129's family) was answered from the code, reported 00:26Z.
- J9 [S] is not a new finding: it is the recorded gap PR-3 (ruling 73). Bob said to stage nothing for it.

## Next, in order

~~**Long-weekend pause (Bob, 26 Nov 08:11Z, the owner's word).** No development, captures or journey work, merges or deployments until the owner says so. **AR-79 resumes with AR-A,** where Z-UX owns the cross-surface journey assertions.~~ (Lifted: AR-A and AR-B are done; see the current state.)

1. **AR-79 cross-surface journey assertions, per batch.**
   - The plan and Daisy's review are in `docs/coordination/ux/roadmap/TINJAUAN-AR79-PLAN.md` on `origin/ux-1/daisy-experience`, read at 0bfd741f.
   - Each batch carries its dependent screens and journey assertions, and AR-G's word list goes first.
   - Write the assertions into the J harnesses (`audit/perjalanan/jN.mjs`, which record and do not judge) as data checks per batch. Wait for Bob's go per batch.
2. **The fixtures for L-08, L-11 and L-12** (§4 of that review). Put them in `audit/dunia/fiksasi/`, walked by keyboard and labelled synthetic:
   - **L-08, four empty states:**
     - an Uji Cepat result with no rows (W11);
     - a certificate list with no rows (W14);
     - `/studio/tinjau/kunci` with no pending correction (W14);
     - Studio's package page beyond N-8 (W12).
     Each empty state must say what is missing and what makes it appear. None may read a bare «Belum ada.» (L-92).
   - **L-11:** a sitting set aside by an integrity reviewer's downward override (L-134). The teacher's count line names no learner and no reason, and reads with «yang dapat dihitung».
   - **L-12:** an assignment whose package has no title. Staff see the placeholder («Bab tanpa judul · ubah di Studio»). A learner never sees it, only the subject and class.

## How to resume the local world (after a container restart)
- Start Docker, then the stack and Mailpit: `nohup dockerd &`, then `docker start mailpit`. The supabase containers come back with Docker.
- ~~Start the app with the scratchpad's `app-start.sh`;~~ Start the app as `audit/79/MENJALANKAN.md` §2 says; CI's equivalent is `.github/workflows/audit-79-dunia.yml`, «Build and start the app».
- Reload the world with `audit/dunia/muat.sh` (and `--fiksasi <name>` for a fixture). Reload it before each J1 pass; see J1's note.

## Standing rules
- Never merge into main. Never touch staging or production. No force-push and no rewriting history.
- Never touch `.github/*-request.txt`, and never commit `supabase/config.toml`.
- Synthetic, invented names only. No secrets in logs.
- Never run selftests on a world-loaded database.
- Run captures one at a time, and don't edit world SQL while a run reloads the world.
- Hand-offs to Bob go by a scheduled task into session_01PeHKpDJTipotM7xy8d7Rcc.
