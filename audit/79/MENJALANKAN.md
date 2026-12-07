# Running the audit world and the journeys locally (ruling 79, track 3c)

Everything here is synthetic and local: the world loads only into the local stack (127.0.0.1:54322/postgres; the
loader refuses any other database, `audit/dunia/uji-penjaga.sh` proves it). Nothing touches staging or production.
CI does the same in `.github/workflows/audit-79-dunia.yml`, which is the authority for every step and value below.

## 1. The stack and the mail sink
- `npx --no-install supabase start -x studio,imgproxy,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta,mailpit`
- Mailpit (the SMTP sink J10 and J12 read): the `docker run … axllent/mailpit:v1.31.3` line in the workflow's
  «Start the local stack» step (SMTP 127.0.0.1:54325, API 127.0.0.1:54324).
- In a cloud container whose Docker daemon is not running: start `dockerd` first, then `docker start mailpit`; the
  supabase containers come back with Docker. **Superseded by `scripts/dev/siap.sh` (full mode), which does all of it**
  (runtime, images, stack, Mailpit) and writes an incident file first; use it (`scripts/dev/README.md`).

## 2. Build and start the app (production mode, port 3999)
- Environment: the stack's own values from `npx supabase status -o env` (API_URL, ANON_KEY, SERVICE_ROLE_KEY, DB_URL)
  plus CI's synthetic values exactly as the workflow's «Build and start the app» step exports them
  (NEXT_PUBLIC_APP_URL=http://127.0.0.1:3999, CARD_PEPPER, CARD_EMAIL_DOMAIN, CERT_SECRET_KEY_V1,
  PINTAR_AI_STUB_HARNESS=1, PINTAR_SMTP_*). All are synthetic CI constants, not secrets.
- Build ONLY once the stack is up: the NEXT_PUBLIC_* values are baked into the build; a build made while the stack was
  down serves 500 («URL and Key are required»).
- `npm run build`, then `npx next start -p 3999 -H 127.0.0.1`. A stale server keeps the port: stop `next-server`
  (not only `next start`) before starting again.

## 3. The world
- `audit/dunia/muat.sh`: resets the local database (every migration and the seed), loads 00–13 as one transaction, the
  later moments (NNb-*), then 99-periksa.sql; writes `audit/dunia/dunia.json` (ignored by git: the world's facts).
- `audit/dunia/muat.sh --fiksasi <name>`: one fixture from `audit/dunia/fiksasi/` on the loaded world.
- W14's certificates are issued THROUGH THE PRODUCT: `node audit/dunia/terbitkan.mjs` (J7 calls it itself). It issues
  from the signed-in page by a same-origin fetch (P-142-1 refuses a session POST without an origin signal).
- Never run the selftests or plants on a world-loaded database: they refuse (`scripts/dev/titik-lokal.mjs` on main;
  `audit/dunia/uji-selftest-menolak.sh` is the proof).

## 4. The journeys
- `APP_URL=http://127.0.0.1:3999 node audit/perjalanan/jN.mjs` (N = 1…12; j8-pin.mjs is J8's PIN probe). Each loads the
  world itself where it needs to. Defaults: 1280, 390 and 320, ID. Options: `AUDIT_LEBAR=1280`, `AUDIT_BAHASA=en`,
  `AUDIT_LALUAN=pembaca-layar|gerak-dikurangi|jaringan-lambat`, `AUDIT_SAMPAI=<step>` (a partial walk). J1's passes:
  reload the world before each (one learner serves every pass).
- Output: `audit-out/perjalanan/<jN>/<pass>-<lang>-<width>/` (screens, langkah.json, LABEL.txt); `RINGKASAN.txt` per journey.
- Saving captures: `bash audit/79/simpan-tangkapan.sh <sha> <jN>` → `audit/79/tangkapan/<sha>/<jN>/`.

## 5. AR-A's cross-surface assertions (A1, A2)
- `AUDIT_AR_A=1 node audit/perjalanan/j7.mjs` (module `audit/perjalanan/ar-a-periksa.mjs`); one JSON line per
  assertion in `<walk>/ar-a.jsonl`; the walk exits 1 on any red.
- The plant (A1 seen red): `AUDIT_AR_A_TANAM=1` alters one revoked certificate's public JSON in the test browser only.
- Against another product: locally, a `git worktree` of the target sha with this branch's `audit/` copied in and
  `node_modules` hard-linked (`cp -al`; Turbopack will not follow a symlink); in CI, dispatch `audit-79-dunia.yml` with
  input `sasaran` = a branch or a 40-hex sha of this repository (Sharon's review: ZUX-WORKFLOW-SASARAN.md).
- **Corrected 7 Dec (APPROVED: the owner via Bob, 02:21Z; PR #52 merged 02:46Z):** `audit-79-dunia.yml` runs ON DEMAND ONLY. A push starts
  no run, so evidence pushes cost nothing; dispatch a walk deliberately, when it is genuinely needed. A dispatch on the same branch still
  cancels a running one (concurrency per branch).

## 6. Walking a product sha: the acceptance walks (AR-C, AR-D), as they were run (7 Dec; recorded by Z-UX at reconciliation)
The rules every acceptance walk keeps are in the Z-UX handover pack; this is the recipe they did not give. **OBSERVATION** unless marked.
1. Take the frozen sha (40-hex) and the branch from Bob or the builder, and read `git ls-remote origin <branch>` yourself first. A head
   that has been replaced is the commonest waste: messages reach an idle session late.
2. `scripts/dev/siap.sh` (full mode): the stack is down after any idle gap.
3. A worktree of the product at the sha (`git worktree add --detach`), never edited; `node_modules` as §5 says. Build it with
   `audit/perjalanan/bangun-app.sh <worktree>` (stack up first; it stamps `.next/AUDIT_SHA`).
4. If the product's newest migration is beyond the database's, the gate stops at its first check with `INFRA migrations`: apply it first
   (`npx --no-install supabase migration up --local` from the worktree) or load a world from the worktree (§7).
5. Copy `audit/dunia` and `audit/perjalanan` into the worktree (remove `dunia.json`), link playwright
   (`ln -sfn "$(npm root -g)/playwright" audit/node_modules/playwright`), and remove them again after the run so the worktree stays clean.
6. Start the app from the worktree on :3999 as §2 says (stop `next-server` first). The gate refuses an app whose working directory,
   stamp or HEAD is not that worktree and sha. The helper that did this was a scratch script and was not saved.
7. Environment: `AUDIT_SIAP` (the audit tooling checkout's `scripts/dev/siap.sh`, so an older product still gets the `--app` gate),
   `AUDIT_SHA` (the full product sha), `AUDIT_BRANCH` (the branch under test: the stale-head guard, **APPROVED**, Bob 7 Dec 05:35Z),
   `AUDIT_SCRIPT_SHA` (the tooling commit), `AUDIT_OUT`. Options: `AUDIT_LEBAR=1280` (one width: a rehearsal, never a verdict),
   `AUDIT_AR_C=1` (the AR-C checks inside J3 and J4), `AUDIT_L166_SAJA` / `AUDIT_L166_TANAM` (L-166 parts and plants),
   `AUDIT_AR_D_TANAM` (AR-D plants `m4,m6,mf`).
8. Run `node audit/perjalanan/ar-d.mjs`, `ar-c-l166.mjs` or `j3.mjs` / `j4.mjs`. Rough times at three widths: AR-D 15 to 25 minutes, the
   L-166 walk 25, J3 9, J4 18. **Wait in the foreground, in loops under 10 minutes:** a run left in the background while no turn is
   running is lost when the machine restarts (twice before 7 Dec: 25 Nov and 2 Dec) and is then VOID.
9. Read `BACA.txt` in the output folder: `Run validity` is ACCEPTED, FAILED, VOID or STALE, with the `Remote head` line, the gate's reading,
   the stated limits and the file list. The exit code now agrees with it (0 ACCEPTED, 1 FAILED, 4 VOID/STALE; §8).
10. Keep the evidence under `audit/79/tangkapan/<first 8 of the sha>/<name>/`. Keep rehearsals and VOID attempts too, named as such, never
    deleted. Red first: any new check is run on the previous head or on main and that run is kept (`...-merah`). Push once per finished task.

## 7. Local traps (each one cost a run on 7 Dec)
- **A world load takes its migrations from the directory it runs in.** Loading from the main checkout resets the database to main's
  migrations (no `menunggu_saya` for an AR-D head), and the gate then stops with `INFRA migrations`. Load from the product's worktree.
- **The gate also runs BEFORE the first load**, so a database left at an older product fails it (step 4).
- **Ids change at every load.** Read `dunia()` again after each load. A class id read once opened «Halaman ini belum tersedia» after the
  fixture reload and made two AR-D checks red for the harness's reason, on main's red set and on a green attempt (fixed in b9dc46fe;
  the red set had over-counted them).
- **Declare constants above the walk loop.** A `const` defined below it is read before it is initialised and stops every step that
  uses it (twice, 7 to 21 steps stopped).
- **A list renders after the page loads.** Wait for a name in it before reading (the «Siapa» list); the first read saw nothing.
- **A check that reads one region cannot prove a fix in another.** R-2 passed on the «Sedang berjalan» rows while the class card still
  drew four unlabelled fractions: the world already had four running assessments, and the assertion never read the card. A world that
  cannot show the fault, or a check that does not look where the fault is, cannot prove the fix.
- **Messaging a teammate:** `send_later` reaches only your own session. Use `create_trigger` with `persistent_session_id` and `run_once_at`
  a few minutes ahead.

## 8. Known weaknesses and limits of the walks (OBSERVATION unless marked; none is a product weakness)
- **The exit code is the verdict** (LANDED, Bob's ruling (a), 7 Dec 09:17Z). Walks exit with `kodeKeluar()` from paket.mjs: 0 ACCEPTED,
  1 FAILED, 4 VOID or STALE; the gate keeps 3 (INFRA). Before, a VOID or STALE run exited 0.
- **No ACCEPTED without a confirmed head** (LANDED, ruling (b)). With `AUDIT_SHA` set and `AUDIT_BRANCH` unset, an otherwise ACCEPTED run
  reads STALE («AUDIT_SHA is set but AUDIT_BRANCH is not …») and exits 4. An unreadable remote still prints STALE, so a network fault
  stops an acceptance (by design).
  Proof: `node audit/perjalanan/uji-putusan.mjs [paket.mjs]`, which writes synthetic packages for VOID, STALE (a real branch whose
  head is not the sha asked for), no-branch, and a control (the real head, confirmed: ACCEPTED, exit 0). Red on the old paket.mjs (3 of
  4 red, the control green), green on the new one. Record: audit/79/tangkapan/penjaga-putusan/BACA.txt.
- **The anchor checks measure three widths** (1280, 390, 320), and the product's scroll-margin rules are two bars at or under 360 px and
  one bar plus a gap up to 1023 px, not derived from the real header height (the builder's note on ee51e051, 7 Dec 06:21Z). A header
  that wraps at another width, 321 to 389 px for instance, is not measured.
- **The measuring helpers are heuristics.** `jangkarDi` takes the lowest bottom of any sticky or fixed element touching the top (under
  200 px tall); `bentuk` takes the next visible sibling as «what follows» for a gap. A second sticky bar, or a hidden sibling,
  would change the result.
- **A fixture written past a guard breaks with the trigger it names** (loudly: it fails unless the trigger is enabled again), so a
  renamed trigger or a new constraint needs the fixture revisited (`ard-ditahan-tutup`, `w8`, `w9-tenggat`).
- Not measured by any walk (judged by Daisy from the PNGs, or covered at unit level, accepted by Bob 7 Dec 04:42Z and 05:27Z and
  printed as the walk's stated limit): the chevron's announcement to a screen reader, and a row shown as plain text because its reader
  cannot open the target (ARD-A10, ARD-A12).
