# Running the audit world and the journeys locally (ruling 79, track 3c)

Everything here is synthetic and local: the world loads only into the local stack (127.0.0.1:54322/postgres; the
loader refuses any other database, `audit/dunia/uji-penjaga.sh` proves it). Nothing touches staging or production.
CI does the same in `.github/workflows/audit-79-dunia.yml`, which is the authority for every step and value below.

## 1. The stack and the mail sink
- `npx --no-install supabase start -x studio,imgproxy,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta,mailpit`
- Mailpit (the SMTP sink J10 and J12 read): the `docker run … axllent/mailpit:v1.31.3` line in the workflow's
  «Start the local stack» step (SMTP 127.0.0.1:54325, API 127.0.0.1:54324).
- In a cloud container whose Docker daemon is not running: start `dockerd` first, then `docker start mailpit`; the
  supabase containers come back with Docker.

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
- A push to `audit/dunia/**`, `audit/perjalanan/**` or the workflow starts a run; a dispatch on the same branch cancels a
  running one (concurrency per branch).
