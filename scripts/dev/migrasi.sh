#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# MIGRASI: ci.yml's two migration jobs, run locally by preflight.sh (Bob, 7 Dec: one local command that mirrors ci).
#
#   scripts/dev/migrasi.sh --maju      forward-only: every migration the previous schema applied is in HEAD, byte for
#                                      byte (ci.yml «Forward-only»). Needs no stack.
#   scripts/dev/migrasi.sh --riwayat   the recorded migration history equals the repository's, one linear series
#                                      (ci.yml migrations-clean). Run on a freshly reset database (preflight resets it).
#   scripts/dev/migrasi.sh --naik      the upgrade path: the previous schema with its own synthetic seed, then HEAD's
#                                      pending migrations on top, then the db contract (fable01) on the upgraded
#                                      database (ci.yml migrations-upgrade-path). Uses the running local stack; it leaves
#                                      the upgraded database behind, so the next db step resets it (preflight does).
#
# The previous schema is what ci.yml compares against: on a branch, the merge base with origin/main (what its pull
# request is compared with); on main itself, the commit before (HEAD's first parent). With none reachable, or only a
# shallow clone's cut-off commit (which is not a previous schema), the check cannot run: it prints «NOT RUN: <reason>»
# and exits 3, never 0 (Sharon, ENV-GHCR-HOSTS.md; preflight.sh makes the row NOT RUN and the run VOID).
# Exit: 0 passed (or, said by name, nothing to check), 1 failed, 3 NOT RUN.
# ---------------------------------------------------------------------------
set -uo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$REPO"
MODE="${1:-}"
NOTRUN_RC=3
belum() { echo "NOT RUN: $1"; exit "$NOTRUN_RC"; }
why_no_base() {
  if [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" = true ]; then
    echo "$1: the clone is shallow and the previous schema is not in it (git fetch --unshallow, or git fetch origin main)"
  else
    echo "$1: no previous schema is reachable (git fetch origin main)"
  fi
}

base_sha() {
  local mb
  mb="$(git merge-base HEAD refs/remotes/origin/main 2>/dev/null || true)"
  if [ -n "$mb" ] && [ "$mb" = "$(git rev-parse HEAD)" ]; then mb="$(git rev-parse -q --verify 'HEAD^1' 2>/dev/null || true)"; fi
  [ -n "$mb" ] && git cat-file -e "$mb^{commit}" 2>/dev/null || return 1
  # a shallow clone cuts its history at the commits listed in its shallow file: one of them is not a previous schema
  if [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" = true ] && grep -qx "$mb" "$(git rev-parse --git-path shallow)" 2>/dev/null; then return 1; fi
  echo "$mb"
}

case "$MODE" in
  --maju)
    BASE="$(base_sha)" || true
    [ -n "${BASE:-}" ] || belum "$(why_no_base forward-only)"
    echo "previous schema: $BASE"
    status=0; n=0
    while IFS= read -r f; do
      n=$((n + 1)); name="$(basename "$f")"
      if [ ! -f "supabase/migrations/$name" ]; then echo "FAIL applied migration $name removed from HEAD"; status=1; continue; fi
      git show "$BASE:$f" | cmp -s - "supabase/migrations/$name" || { echo "FAIL applied migration $name was edited in HEAD"; status=1; }
    done < <(git ls-tree --name-only "$BASE" supabase/migrations/ | grep -E '\.sql$')
    echo "forward-only: $n previously applied migration(s) checked"
    exit $status ;;

  --riwayat)
    : "${SUPABASE_DB_URL:?migrasi --riwayat: SUPABASE_DB_URL is not set}"
    diff -u <(ls supabase/migrations | sed -E 's/^([0-9]{14})_.*/\1/' | sort) \
            <(psql -At -c "select version from supabase_migrations.schema_migrations order by version" "$SUPABASE_DB_URL") \
      && echo "history: $(ls supabase/migrations | wc -l) migrations, recorded = repository" ;;

  --naik)
    : "${SUPABASE_DB_URL:?migrasi --naik: SUPABASE_DB_URL is not set}"
    BASE="$(base_sha)" || true
    [ -n "${BASE:-}" ] || belum "$(why_no_base upgrade)"
    if ! git ls-tree -d "$BASE" supabase/migrations | grep -q .; then echo "previous commit $BASE has no migrations directory: nothing to upgrade"; exit 0; fi
    if git diff --quiet "$BASE" HEAD -- supabase/migrations; then
      echo "no migration changed since the base ($BASE): nothing to upgrade through (as ci.yml, which then skips its stack)"; exit 0
    fi
    echo "previous schema: $BASE; migrations changed: $(git diff --name-only "$BASE" HEAD -- supabase/migrations | wc -l) file(s)"
    WT="$(mktemp -d "${TMPDIR:-/tmp}/pintar-naik-XXXXXX")"
    trap 'git worktree remove --force "$WT" >/dev/null 2>&1; rm -rf "$WT"' EXIT
    git worktree add --detach "$WT" "$BASE" >/dev/null 2>&1 || { echo "FAIL could not check out the previous schema $BASE"; exit 1; }
    # the previous schema and its own seed, on the running stack (the same project: the same containers)
    "$REPO/node_modules/.bin/supabase" db reset --local --workdir "$WT" || { echo "FAIL the previous schema did not reset"; exit 1; }
    npx --no-install supabase migration up --local || { echo "FAIL HEAD's pending migrations did not apply on the previous schema"; exit 1; }
    psql -v ON_ERROR_STOP=1 -q -1 -f selftest/db/fable01.sql "$SUPABASE_DB_URL" || exit 1
    out="$(psql -v ON_ERROR_STOP=1 -At -F ' | ' -c "select test_id, ok, detail from selftest.run_fable01()" "$SUPABASE_DB_URL")" || exit 1
    echo "$out"
    ! grep -qE '\| f \|' <<< "$out" || { echo "FAIL the db contract does not hold on the upgraded database"; exit 1; }
    echo "upgrade: the db contract holds on the upgraded database" ;;

  *) echo "migrasi: --maju | --riwayat | --naik" >&2; exit 2 ;;
esac
