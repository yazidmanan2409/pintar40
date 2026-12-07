# siap.sh: Sharon's C2 and C3 (ENV-GHCR-HOSTS.md, ea54e6c6), for her review

Change: `scripts/dev/siap.sh` on claude/audit-79-world (this commit). Bob's word: 7 Dec 09:05Z.

- **C2 (pulls).** Every pull goes through `dipin`, in the parent shell, which refuses anything not `…@sha256:<64 hex>` (INFRA image, exit 3).
  - Docker Hub `<repo>@<lock digest>` is tried first.
  - After a registry refusal, `ghcr.io/<repo>@<lock digest>` is tried.
  - A digest a registry does not serve answers «not found». That is an image fault, not a registry refusal, so after the retries it ends as INFRA image. There is no tag anywhere.
  - After the pull, the image must carry the lock digest (`punya_digest`).
- **C3 (what runs).** `cek_digest_jalan` runs after the stack is healthy, in every mode except the heartbeat.
  - Each running `supabase_*` and `mailpit` container's image must carry the lock's digest for its repository. The registry host is ignored.
  - One line per container. A foreign or unknown digest is INFRA image.
- **Plants** (red-first only, named in the header, never on an evidence run): `SIAP_TANAM=tag`, `SIAP_TANAM=asing`.

## Evidence (7 Dec 2026, this container)

**Red 1: a planted tag-only pull, 09:07Z.** Mailpit was missing. Nothing was pulled, and the run exited 3:
```
siap: PLANT tag: a tag-only pull of axllent/mailpit:v1.31.3
INFRA image: refused a pull not pinned by digest: axllent/mailpit:v1.31.3 (only <repo>@sha256:<64 hex> is pulled)
```
**Green: the full gate, 09:08Z.** Mailpit was pulled by digest from Docker Hub; supabase start then ran:
```
siap: image axllent/mailpit:v1.31.3 missing (or another digest): pulling by digest
siap: image axllent/mailpit:v1.31.3 pulled from axllent/mailpit@sha256:ed9b00c609e7…
siap: images pulih (1 pulled, 5 already present, all pinned)
siap: incident captured: /tmp/claude-0/s/760892064585/scratchpad/siap/kejadian-20261207T090828Z-stack.txt
siap: stack not running: supabase start
siap: stack pulih (database, Auth, Mailpit healthy)
siap: digest mailpit ok (axllent/mailpit@sha256:ed9b00c609e7…)
siap: digests ok (1 running stack containers on the lock's digests)
READY
```
That run checked only mailpit. The container pattern missed digits in the project name (supabase_db_pintar40); this was fixed in this commit. Re-checked with --tanpa-pulih:
```
siap: images ok (6 present, all pinned by digest)
siap: digest mailpit ok (axllent/mailpit@sha256:ed9b00c609e7…)
siap: digest supabase_storage_pintar40 ok (supabase/storage-api@sha256:105a2584129c…)
siap: digest supabase_rest_pintar40 ok (postgrest/postgrest@sha256:85258123312d…)
siap: digest supabase_auth_pintar40 ok (supabase/gotrue@sha256:c0c25187a6b8…)
siap: digest supabase_kong_pintar40 ok (kong@sha256:1b53405d8680…)
siap: digest supabase_db_pintar40 ok (supabase/postgres@sha256:6942962433a5…)
siap: digests ok (6 running stack containers on the lock's digests)
READY
```
**Red 2: a planted foreign digest** (--tanpa-pulih, exit 3):
```
siap: PLANT asing: the lock's digest for mailpit taken as a foreign one
siap: digest mailpit FOREIGN (axllent/mailpit:v1.31.3 carries sha256:ed9b00c609e7…, the lock pins sha256:000000000000…)
INFRA image: running stack container(s) not on the lock's digests: mailpit
```
**ghcr by digest** (direct docker pull, 09:10Z):
- ghcr serves the lock's own digests: `ghcr.io/axllent/mailpit@sha256:ed9b00c6…` and `ghcr.io/supabase/gotrue@sha256:c0c25187…` both pulled.
- An absent digest answers «…: not found». That is not a registry-refusal pattern, so it ends as INFRA image (fail closed).

**Stated limits:**
- siap's own ghcr fallback was not exercised end to end, because Docker Hub answered.
- The stack containers run the local digest-pinned tags (`supabase/postgres:17.6.1.167` etc., no registry prefix), so the CLI did not substitute an image of its own. Its pre-pull of the excluded realtime image is the CLI's, by tag. It is not started, so it is not part of what runs.
