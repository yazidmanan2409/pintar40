#!/usr/bin/env bash
# Runs e2a-sonde.sql against the LOCAL stack and judges each line (exit 1 if any expectation is unmet). Usage: e2a-sonde.sh <worktree-with-supabase>  (the world: muat.sh, then --fiksasi ard2-kisi, then --fiksasi e2a-kisi)
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; WT="${1:?worktree}"
DB="$(cd "$WT" && npx --no-install supabase status -o env 2>/dev/null | grep -E '^DB_URL=' | cut -d= -f2- | tr -d '"')"; [ -n "$DB" ] || { echo "INFRA: no local DB" >&2; exit 3; }
OUT="$(psql "$DB" -v ON_ERROR_STOP=0 -f "$HERE/e2a-sonde.sql" 2>&1 | sed 's/^psql:[^ ]* //' | grep NOTICE | sed 's/^NOTICE:  //')"
printf '%s\n' "$OUT" > "${E2A_OUT:-$HERE/e2a-sonde-output.txt}"
bad=0
# id | line prefix | must contain (after the fix) | must-not-change?
check() { local id="$1" pre="$2" want="$3" kind="$4" line; line="$(printf '%s\n' "$OUT" | grep -F "$pre" | head -1)"
  if [ -n "$line" ] && printf '%s' "$line" | grep -Eq "$want"; then echo "HIJAU $id ($kind): $line" | cut -c1-230; else echo "MERAH $id ($kind): ${line:-<no line>}" | cut -c1-230; bad=$((bad+1)); fi; }
check E2A-1-tanda-tanpa-pemeriksaan "B1 mark with no check run" "REFUSED" "must be refused"
check E2A-2-tanda-dengan-ERROR      "B2 mark with an open ERROR" "REFUSED" "must be refused"
check E2A-3-data-api-status         "B3 data API" "REFUSED|0 row\(s\) changed|status now (INGESTED|STRUCTURED)" "must be refused or change nothing"
check E2A-4-tanda-setelah-hapus     "B4c mark after clearing" "REFUSED" "must be refused"
check E2A-5-setujui-dengan-ERROR    "B5 approve with an open ERROR" "REFUSED" "must be refused (the HIGH test, approve)"
check E2A-6-penulis-tak-bisa-hapus  "B4a data API" "0 row\(s\) changed" "must not change"
check E2A-7-penulis-tak-bisa-turun  "B4b data API" "0 row\(s\) changed|REFUSED" "must not change"
check E2A-8-bekukan-ditolak-ERROR   "B6b freeze_release" "RELEASE_NOT_READY" "must not change"
check E2A-9-edit-setelah-segel   "B6c content edit after the seal" "REFUSED" "must be refused (publication cannot face an ERROR)"
echo "e2a-sonde: $bad red"; [ "$bad" -eq 0 ]
