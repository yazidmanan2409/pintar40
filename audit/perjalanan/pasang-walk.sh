#!/usr/bin/env bash
# The walk runner's setup and teardown (MENJALANKAN.md §6 steps 5 and 6), saved so it is not rebuilt each time.
#   audit/perjalanan/pasang-walk.sh up   <worktree>    copy audit/dunia and audit/perjalanan in (no dunia.json), link
#                                                      playwright, stop any next-server, start the app on :3999 from the worktree
#   audit/perjalanan/pasang-walk.sh down <worktree>    stop the app and remove the copies, so the worktree is clean again
# The worktree must be the product at the frozen sha, built by bangun-app.sh with the stack up. Never edits tracked files.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; SRC="$(cd "$HERE/../.." && pwd)"
ACT="${1:?up|down}"; WT="$(cd "${2:?worktree}" && pwd)"; PORT="${SIAP_PORT:-3999}"
# both acts remove audit/dunia and audit/perjalanan in the worktree: never the copies this script runs from
if [ "$SRC" -ef "$WT" ]; then
  echo "pasang-walk: refused: $WT is where this script runs from; run it from another copy of the audit scripts" >&2; exit 2
fi
# stop the app by its PORT (never `pkill -f <pattern>`: a pattern matches the calling shell's own command line)
stop_app() { fuser -k -n tcp "$PORT" >/dev/null 2>&1 || true; sleep 2; }
case "$ACT" in
  up)
    stop_app
    rm -rf "$WT/audit/dunia" "$WT/audit/perjalanan"; mkdir -p "$WT/audit/node_modules"
    cp -r "$SRC/audit/dunia" "$WT/audit/dunia"; cp -r "$SRC/audit/perjalanan" "$WT/audit/perjalanan"
    rm -f "$WT/audit/dunia/dunia.json"
    ln -sfn "$(npm root -g)/playwright" "$WT/audit/node_modules/playwright"
    [ -f "$WT/.next/AUDIT_SHA" ] || { echo "pasang-walk: $WT is not built by bangun-app.sh (.next/AUDIT_SHA missing)" >&2; exit 3; }
    # the runtime environment: the stack's own values, then CI's synthetic constants exactly as audit-79-dunia.yml exports them
    # (the keys are read into variables and never printed or written)
    val() { (cd "$WT" && npx --no-install supabase status -o env 2>/dev/null) | grep -E "^$1=" | head -1 | cut -d= -f2- | tr -d '"'; }
    SUPABASE_URL="$(val API_URL)"; SUPABASE_ANON_KEY="$(val ANON_KEY)"; SUPABASE_SERVICE_ROLE_KEY="$(val SERVICE_ROLE_KEY)"; SUPABASE_DB_URL="$(val DB_URL)"
    [ -n "$SUPABASE_URL" ] && [ -n "$SUPABASE_SERVICE_ROLE_KEY" ] || { echo "pasang-walk: the stack gave no API_URL/SERVICE_ROLE_KEY" >&2; exit 3; }
    export SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY SUPABASE_DB_URL
    export NEXT_PUBLIC_SUPABASE_URL="$SUPABASE_URL" NEXT_PUBLIC_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
    export NEXT_PUBLIC_APP_URL="http://127.0.0.1:$PORT" PINTAR_BUILD_SHA="$(cat "$WT/.next/AUDIT_SHA")"
    export CARD_PEPPER=synthetic-card-pepper-fable01-32plus CARD_EMAIL_DOMAIN=cards.synthetic.pintar.test
    export CERT_SECRET_KEY_V1=synthetic-certificate-key-fable04-32plus PINTAR_AI_STUB_HARNESS=1
    export PINTAR_SMTP_HOST=127.0.0.1 PINTAR_SMTP_PORT=54325 PINTAR_SMTP_USER=noreply@pintarselalu.test PINTAR_SMTP_PASSWORD=sink-accepts-any
    (cd "$WT" && setsid nohup npx --no-install next start -p "$PORT" -H 127.0.0.1 >"$WT/.app.log" 2>&1 < /dev/null &)
    for _ in $(seq 1 60); do curl -s -o /dev/null -m 3 "http://127.0.0.1:$PORT/masuk" && break; sleep 1; done
    curl -s -o /dev/null -m 3 "http://127.0.0.1:$PORT/masuk" || { echo "pasang-walk: the app did not answer on :$PORT (see $WT/.app.log)" >&2; exit 3; }
    echo "pasang-walk: app up from $WT (stamp $(cat "$WT/.next/AUDIT_SHA"))" ;;
  down)
    stop_app
    rm -rf "$WT/audit/dunia" "$WT/audit/perjalanan" "$WT/audit/node_modules" "$WT/.app.log"
    rmdir "$WT/audit" 2>/dev/null || true
    echo "pasang-walk: down; $WT status: $(git -C "$WT" status --short | wc -l) changed path(s)" ;;
  *) echo "usage: $0 up|down <worktree>" >&2; exit 2 ;;
esac
