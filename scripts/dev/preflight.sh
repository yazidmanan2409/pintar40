#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# PRE-FLIGHT: the full local run before CI, with the machine kept apart from the code (ruling 83, P-2, P-4, P-5).
# `npm run preflight` runs it: one command that mirrors ci.yml's jobs locally, in ci's order (Bob, 7 Dec).
#
#   scripts/dev/preflight.sh [--langkah=STEP,...] [--keluar=DIR]
#                            [--tanpa-reset] [--tanpa-lanjut] [--ukur] [-- <arguments for selftest/run.ts, e.g. --only=F07-*>]
#
# --ukur prints only the size check (L-2) and runs nothing.
#
# RESUME (scripts/dev/lanjut.sh; Bob, 9 Dec): a run cut off by a restart is repeated on the SAME commit and resumes from the step it
# had not finished. A step already passed on the same FINGERPRINT (the commit, the lockfile and installed node_modules, the Supabase CLI
# version, the pinned image digests, the Node version, the suite's arguments) is not run again, and only if its marker is proven: its log is
# kept beside it and must hash to the recorded value. Any change to an input, a missing or altered log, or a tree with uncommitted changes
# means the step runs. Steps that depend on an earlier step's output rerun together ({build, suite}, {migrations, upgrade}). Each row says
# RESUMED or the step's own result, and «preflight: PASS» is printed only when EVERY step has a valid pass for the current fingerprint.
# --tanpa-lanjut turns the whole thing off (every step runs, nothing is read or written).
#
# The steps (default: all, in this order), each with the ci.yml job it mirrors:
#   lint, typecheck, build-identity, build   «install · lint · typecheck · build» (check), its build env included
#   scan                                     «guard · no sensitive values anywhere in the tree»
#   baseline                                 «baseline · frozen documents are what they say they are»
#   forward-only                             migrations-upgrade-path's «Forward-only» (scripts/dev/migrasi.sh --maju)
#   migrations   [db]                        «migrations · clean database + seed»: a forced reset, then the history
#   upgrade      [db]                        «migrations · previous schema → HEAD» (scripts/dev/migrasi.sh --naik)
#   suite        [db]                        «selftest contract (strict, local stack)»
#   plants, redcase  [db]                    «red case · …»: the plants and the injected defects
#
# In order:
#   1. With a [db] step asked for: bersih.sh --hapus, then siap.sh. The [db] steps run only once siap prints READY. If it
#      prints INFRA, there is no local stack: the other steps still run (as in ci, they need none), every [db] step is
#      NOT RUN, and the run is VOID. With no [db] step asked for, the stack is not started at all.
#   2. Each step in turn. The suite and the plants are each preceded by a FORCED `supabase db reset --local`, so a db
#      suite never runs on a world another run has used (I-2). `--tanpa-reset` skips it, for replaying I-2 only: those
#      steps carry an INFRA (world) row, and under S-1 such a run is never GREEN (RED if a row fails, else VOID), its FAIL rows not attributed to the code until a reset run reproduces them.
#   3. While a step runs, a heartbeat every PREFLIGHT_DENYUT seconds (default 120): `siap.sh --denyut`, the runtime,
#      the database and the disk. The FIRST lost heartbeat stops the step at once and the run is VOID (I-1). H-1: a
#      database that does not answer while the step's OWN `supabase db reset` runs is that reset, not a lost machine,
#      for at most PREFLIGHT_RESET_GRACE seconds (default 900); such beats are written RESET in HEARTBEAT.txt.
#
# Every step, and every row of the suite, is classed:
#   PASS   it passed
#   FAIL   it failed, and the machine was healthy: a finding about the code
#   INFRA  the machine failed: a lost heartbeat, a heartbeat not READY at the step's end, or a signal code cannot
#          produce (the runtime gone, a registry refusal). A signal code CAN produce (a missing facility, a port in
#          use, a refused database, a full disk) is INFRA only on an unhealthy machine, and FAIL on a healthy one.
# The run is RED when any row is FAIL (its INFRA rows listed beside it), VOID when a row is INFRA and none is FAIL,
# and GREEN when every step passed (scripts/dev/kelas.sh, after Sharon's S-1). A VOID run is never red or green
# evidence, and it is kept like any other run. After an INFRA row the remaining steps are NOT RUN.
#
# Output (kept, never cleaned): DIR (default $HOME/pintar-preflight/<commit>-<UTC time>): SUMMARY.txt, ROWS.txt (the
# suite's rows with their class), HEARTBEAT.txt, and one log per step. The local stack's keys are redacted from them.
# Exit: 0 GREEN, 1 RED, 3 VOID.
#
# A requested row that did not run is NOT RUN, with its reason, and is never a PASS: the forward-only and upgrade rows
# in a clone with no previous schema (a shallow clone), baseline assertions 4 and 5 in a clone with no previous manifest,
# and every [db] row with no local stack. While one stands the run is VOID (exit 3), never PASS and never exit 0
# (Sharon, ENV-GHCR-HOSTS.md). To ask only for the rows that can run here, name them: --langkah=lint,typecheck,scan.
#
# The LAST LINE is the one answer: `preflight: PASS`, `preflight: FAIL (<steps>)` or `preflight: VOID (<cause>)`, with
# `(not run: <names>: <why>)` beside it whenever a row did not run, and `(only the steps asked: ...)` after a --langkah
# subset: `preflight: VOID (not run: migrations, upgrade, suite, plants, redcase: no local stack: ...)`.
# ---------------------------------------------------------------------------
set -uo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$REPO"
ALL="lint,typecheck,build-identity,build,scan,baseline,forward-only,migrations,upgrade,suite,plants,redcase"
DB_STEPS=" migrations upgrade suite plants redcase "
STEPS="$ALL"; OUT=""; RESET=1; UKUR=0; LANJUT=1; SUITE_ARGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --langkah=*) STEPS="${1#*=}" ;;
    --keluar=*) OUT="${1#*=}" ;;
    --tanpa-reset) RESET=0 ;;
    --ukur) UKUR=1 ;;
    --tanpa-lanjut) LANJUT=0 ;;
    --) shift; SUITE_ARGS=("$@"); break ;;
    -h|--help) sed -n '2,48p' "$0"; exit 0 ;;
    *) echo "preflight: unknown argument $1" >&2; exit 2 ;;
  esac
  shift
done
DENYUT="${PREFLIGHT_DENYUT:-120}"
RESET_GRACE="${PREFLIGHT_RESET_GRACE:-900}"   # H-1: the longest a step's own db reset may hold the database down (its timeout)
SHA="$(git rev-parse HEAD)"
OUT="${OUT:-$HOME/pintar-preflight/${SHA:0:8}-$(date -u +%Y%m%dT%H%M%SZ)}"
[ "$UKUR" = 1 ] && OUT="$(mktemp -d)"   # --ukur writes nothing it keeps, and removes only this folder
mkdir -p "$OUT"
SUM="$OUT/SUMMARY.txt"; HB="$OUT/HEARTBEAT.txt"; RESET_JEJAK="$OUT/.reset-sejak"
: > "$HB"
{ echo "commit $SHA"; echo "started $(date -u +%FT%TZ)"; echo "steps $STEPS"; echo "heartbeat every ${DENYUT}s"; } > "$SUM"

# How a failure is classed (S-1: RED first; INFRA only on an unhealthy machine or a cause code cannot produce)
source "$REPO/scripts/dev/kelas.sh"
source "$REPO/scripts/dev/tapis.sh"
redact() { # no kept file holds a key: the stack's own values, and every key shape tapis.sh knows (S-2)
  local f
  for f in "$OUT"/* "${SIAP_LOG_DIR:-${TMPDIR:-/tmp}/pintar-siap-log}"/*; do
    [ -f "$f" ] && [ ! -L "$f" ] || continue
    K1="${NEXT_PUBLIC_SUPABASE_ANON_KEY:-}" K2="${SUPABASE_SERVICE_ROLE_KEY:-}" perl -pi -e \
      'for my $k (@ENV{qw(K1 K2)}) { next unless length($k) > 8; s/\Q$k\E/«key redacted»/g }' "$f"
    tapis_berkas "$f"
  done
}
row() { echo "$1" | tee -a "$SUM"; }
VOID=0; FAILED=0; STACK=1; STACK_WHY=""; FAILS=""; NOTRUN=0; NR_NAMES=(); NR_WHY=()
# A requested row that did not run is NOT RUN, never a PASS, and the run is never PASS and never exit 0 while one stands
# (Sharon, ENV-GHCR-HOSTS.md, gap-2 item 1): every such row goes through here.
not_run() { # <step> <reason>
  row "NOT RUN $1  ($2)"
  NOTRUN=1; NR_NAMES+=("$1"); NR_WHY+=("$2")
}
nr_text() { # the rows that did not run, grouped by their reason: «a, b: why; c: why»
  local why seen="" i names out=""
  for why in "${NR_WHY[@]}"; do
    case "$seen" in *"|$why|"*) continue ;; esac
    seen="$seen|$why|"; names=""
    for i in "${!NR_WHY[@]}"; do [ "${NR_WHY[$i]}" = "$why" ] && names="${names:+$names, }${NR_NAMES[$i]}"; done
    out="${out:+$out; }$names: $why"
  done
  printf '%s' "$out"
}

finish() {
  local verdict code
  verdict="$(putusan "$FAILED" "$(( VOID | NOTRUN ))")"
  # d) NO PATH PRINTS PASS WITH A STEP NOT VALID: every requested step has its own PASS row or a RESUMED row whose marker still proves
  # (read once more now); anything else makes the run VOID, whatever the other checks said
  if [ "$verdict" = GREEN ]; then
    local st sans=""
    for st in ${STEPS//,/ }; do
      if grep -qE "^RESUMED +$st " "$SUM"; then
        [ -n "$FP" ] && lanjut_sah "$LSTORE" "$FP" "$st" > /dev/null 2>&1 || sans="$sans $st"
      elif ! grep -qE "^PASS +$st " "$SUM"; then sans="$sans $st"; fi
    done
    if [ -n "$sans" ]; then verdict=VOID; VOID=1; echo "INFRA  resume  no valid pass for:$sans" >> "$SUM"; fi
  fi
  case "$verdict" in RED) code=1 ;; VOID) code=3 ;; *) code=0 ;; esac
  { echo "finished $(date -u +%FT%TZ)"; echo "RUN $verdict"; } >> "$SUM"
  if [ "$verdict" = RED ] && [ "$RESET" = 0 ]; then
    echo "RED on an UNRESET world (--tanpa-reset): its FAIL rows are NOT attributed to the code until a run with the forced reset reproduces them." >> "$SUM"
  elif [ "$verdict" = RED ] && [ "$VOID" = 1 ]; then
    echo "RED, with INFRA beside it: the FAIL rows above are findings about the code; the INFRA rows listed with them say what the machine also did." >> "$SUM"
  fi
  [ "$verdict" = VOID ] && echo "VOID, not a result: an INFRA or NOT RUN row above says why, and no row failed. Fix that and repeat the run on the same commit." >> "$SUM"
  rm -f "$JEJAK_DIR/berjalan"
  redact
  local line
  case "$verdict" in
    GREEN) line=PASS ;;
    RED) line="FAIL (${FAILS# })" ;;
    *) if [ "$VOID" = 1 ]; then line="VOID ($(grep -m1 -E '^INFRA ' "$SUM" | sed -E 's/^INFRA +//' | cut -c1-160))"; else line="VOID"; fi ;;
  esac
  [ "$NOTRUN" = 1 ] && line="$line (not run: $(nr_text))"
  [ "$STEPS" != "$ALL" ] && line="$line (only the steps asked: ${STEPS//,/, })"
  echo "preflight: $line" >> "$SUM"
  echo "evidence: $OUT"
  echo "preflight: $line"
  exit "$code"
}

JEJAK_DIR="${SIAP_JEJAK_DIR:-$HOME/pintar-preflight}"; mkdir -p "$JEJAK_DIR"
# ---- 0b. will this machine hold the run? (ruling 86, L-2: a warning, never a block) ------------------------------
# The estimate: each step's last measured length in the kept runs (a PASS or FAIL row's «(Ns)»), else a default.
# The machine's lifetime: from the trace, each earlier boot's last uptime (how long it stayed up).
perkiraan() {
  local total=0 st d
  for st in ${STEPS//,/ }; do
    d="$(grep -hE "^(PASS|FAIL) +$st +rc=[0-9]+ \(([0-9]+)s\)" "$JEJAK_DIR"/*/SUMMARY.txt 2>/dev/null | sed -E 's/.*\(([0-9]+)s\).*/\1/' | tail -1)"
    if [ -z "$d" ]; then case "$st" in suite) d=1500 ;; plants) d=1800 ;; redcase) d=2400 ;; *) d=120 ;; esac; fi
    total=$((total + d))
  done
  echo "$total"
}
umur_mesin() { # prints "<median seconds> <boots>" over the earlier boots in the trace, or nothing
  local cur; cur="$(cat "${SIAP_BOOT_FILE:-/proc/sys/kernel/random/boot_id}" 2>/dev/null)"
  [ -s "$JEJAK_DIR/jejak-mesin.log" ] || return 0
  local v n
  v="$(awk -v cur="$cur" '{ b=""; u=""; for (i=1;i<=NF;i++) { if ($i ~ /^boot=/) b=substr($i,6); if ($i ~ /^uptime=/) u=substr($i,8) }
       if (b != "" && b != cur && u ~ /^[0-9]+$/ && u+0 > max[b]+0) max[b]=u }
       END { for (b in max) print max[b] }' "$JEJAK_DIR/jejak-mesin.log" | sort -n)"
  [ -n "$v" ] || return 0
  n="$(wc -l <<< "$v")"
  echo "$(sed -n "$(( (n + 1) / 2 ))p" <<< "$v") $n"
}
EST="$(perkiraan)"; LIFE="$(umur_mesin)"
if [ -n "$LIFE" ]; then
  read -r MED BOOTS <<< "$LIFE"
  if [ "$EST" -gt "$MED" ]; then
    row "WARN   size  keep the session active for the whole run (wait on it within the turn: an idle session may be suspended or reclaimed, L-5), or use CI, the full run's stable route (L-3: push, or dispatch ci.yml). The run is estimated at $((EST / 60)) min, but this machine stayed up a median $((MED / 60)) min over its last $BOOTS boot(s) (the trace). Starting anyway."
  else
    echo "size: estimated $((EST / 60)) min, within this machine's median uptime of $((MED / 60)) min ($BOOTS boot(s))" >> "$SUM"
  fi
else
  echo "size: estimated $((EST / 60)) min; no earlier boot in the trace to compare with" >> "$SUM"
fi
[ "$UKUR" = 1 ] && { tail -1 "$SUM"; rm -rf "$OUT"; exit 0; }

# ---- 0. a run in progress is marked on disk, so a restart under it is found and named by the next gate (L-1) --------
export SIAP_RUN="$OUT"

# ---- 0c. RESUME: which steps already passed on exactly these inputs (scripts/dev/lanjut.sh) ------------------------
source "$REPO/scripts/dev/lanjut.sh"
LSTORE="$JEJAK_DIR/lanjut"; FP=""; declare -A BISA=(); RESUMED=()
if [ "$LANJUT" = 1 ]; then
  if FP="$(lanjut_sidik "$REPO" "${SUITE_ARGS[@]}" 2> "$OUT/.lanjut")"; then
    echo "resume fingerprint ${FP:0:16}" >> "$SUM"
    for st in ${STEPS//,/ }; do lanjut_sah "$LSTORE" "$FP" "$st" > /dev/null 2>&1 && BISA[$st]=1; done
    for st in ${STEPS//,/ }; do   # a step resumes only if every step it depends on (that this run asks for) resumes too
      for mate in $(lanjut_unit "$st"); do
        [[ " ${STEPS//,/ } " == *" $mate "* ]] && [ "${BISA[$mate]:-}" != 1 ] && { unset 'BISA[$st]'; break; }
      done
    done
  else
    FP=""; echo "resume off: $(cat "$OUT/.lanjut")" >> "$SUM"
  fi
  rm -f "$OUT/.lanjut"
else
  echo "resume off (--tanpa-lanjut)" >> "$SUM"
fi

# ---- 1. cleanup and readiness ----------------------------------------------------------------------------------
DB_WANTED=0
for st in ${STEPS//,/ }; do [[ "$DB_STEPS" == *" $st "* ]] && [ "${BISA[$st]:-}" != 1 ] && DB_WANTED=1; done
if [ "$DB_WANTED" = 0 ]; then
  # no [db] step asked for: nothing here needs the stack, so it is not started (and nothing is said to have run on it)
  STACK=0; STACK_WHY="not needed"
  row "== no database step asked for: the local stack is not started"
else
  bash scripts/dev/bersih.sh --hapus > "$OUT/bersih.log" 2>&1
  row "== bersih: $(tail -1 "$OUT/bersih.log")"
  bash scripts/dev/siap.sh > "$OUT/siap.log" 2>&1
  GATE="$(tail -1 "$OUT/siap.log")"
  grep -E 'ended by a REBOOT|restarted since the last check' "$OUT/siap.log" | sed 's/^siap: /== previous: /' | tee -a "$SUM"
  echo "$OUT" > "$JEJAK_DIR/berjalan"
  row "== siap: $GATE"
  if [ "$GATE" != READY ]; then
    STACK=0; STACK_WHY="${GATE#INFRA }"
    row "== no local stack ($STACK_WHY): the steps that need none run; each [db] step is NOT RUN, and the run is VOID, never PASS"
  fi
fi

# The stack's address and keys for the app; the values are never printed.
[ "$STACK" = 1 ] && eval "$(npx --no-install supabase status -o env 2>/dev/null | grep -E '^(API_URL|ANON_KEY|SERVICE_ROLE_KEY|DB_URL|PUBLISHABLE_KEY|SECRET_KEY)=' | sed 's/^/SB_/')"
export NEXT_PUBLIC_SUPABASE_URL="${SB_API_URL:-}" NEXT_PUBLIC_SUPABASE_ANON_KEY="${SB_ANON_KEY:-${SB_PUBLISHABLE_KEY:-}}"
export SUPABASE_SERVICE_ROLE_KEY="${SB_SERVICE_ROLE_KEY:-${SB_SECRET_KEY:-}}" SUPABASE_DB_URL="${SB_DB_URL:-}" DB_URL="${SB_DB_URL:-}"
# Synthetic, CI's own values (ci.yml, «Build against the local stack and run the whole manifest»): not secrets.
export NEXT_PUBLIC_APP_URL=http://127.0.0.1:3999 SELFTEST_APP_PORT=3999 PINTAR_BUILD_SHA="$SHA"
export CARD_PEPPER=synthetic-card-pepper-fable01-32plus CARD_EMAIL_DOMAIN=cards.synthetic.pintar.test
export CERT_SECRET_KEY_V1=synthetic-certificate-key-fable04-32plus
export PINTAR_SMTP_HOST=127.0.0.1 PINTAR_SMTP_PORT=54325 PINTAR_SMTP_USER=noreply@pintarselalu.test PINTAR_SMTP_PASSWORD=sink-accepts-any
if [ "$STACK" = 1 ] && [ -z "$SUPABASE_DB_URL" ]; then
  STACK=0; STACK_WHY="supabase status gave no database URL"; row "== no local stack ($STACK_WHY): each [db] step is NOT RUN, and the run is VOID, never PASS"
fi

# ---- 2. the steps, each under the heartbeat --------------------------------------------------------------------
cmd_for() {
  case "$1" in
    lint) echo "npm run --silent lint" ;;
    typecheck) echo "npm run --silent typecheck" ;;
    build-identity) echo "npm run --silent selftest:build-identity" ;;
    # ci.yml check's «Production build»: its placeholder public env, and none of the stack's values
    build) echo "env -u SUPABASE_SERVICE_ROLE_KEY -u SUPABASE_DB_URL -u DB_URL -u CARD_PEPPER -u CARD_EMAIL_DOMAIN" \
      "-u CERT_SECRET_KEY_V1 -u PINTAR_SMTP_HOST -u PINTAR_SMTP_PORT -u PINTAR_SMTP_USER -u PINTAR_SMTP_PASSWORD" \
      "NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=ci-placeholder" \
      "NEXT_PUBLIC_APP_URL=http://127.0.0.1:3999 PINTAR_BUILD_SHA=$SHA npm run --silent build" ;;
    scan) echo "node scripts/guard/sensitive-scan.mjs --tree" ;;
    # ci checks out the full history for it; a shallow clone cannot evaluate its assertions 4 and 5, and that is NOT RUN (exit 3)
    baseline) cat <<'C'
out="$(node scripts/baseline-parity.mjs 2>&1)"; rc=$?; printf '%s\n' "$out"
[ "$rc" = 3 ] && rc=1
if [ "$rc" = 0 ] && grep -q 'not evaluated' <<< "$out"; then
  echo "NOT RUN: baseline assertions 4-5 (no previous manifest in the history: a shallow clone; git fetch --unshallow); assertions 1-3 passed"; exit 3
fi
exit $rc
C
      ;;
    forward-only) echo "bash scripts/dev/migrasi.sh --maju" ;;
    migrations) echo "bash scripts/dev/migrasi.sh --riwayat" ;;
    upgrade) echo "bash scripts/dev/migrasi.sh --naik" ;;
    suite) printf 'npx --no-install tsx selftest/run.ts --accept-justified-skips'; printf ' %q' "${SUITE_ARGS[@]}" ;;
    plants) echo "node scripts/dev/plants.mjs run --db-url=$SUPABASE_DB_URL" ;;
    redcase) echo "node scripts/dev/redcase-local.mjs --db-url=$SUPABASE_DB_URL" ;;
    # H-1's own proof, never in a real run (PREFLIGHT_UJI=1 only): uji-reset resets the database inside the step, as the
    # red cases do, on a healthy machine; uji-mati stops the database with no reset running, so the heartbeat must
    # still find it lost.
    uji-reset) [ "${PREFLIGHT_UJI:-}" = 1 ] || return 1
      echo "for i in 1 2 3; do npx --no-install supabase db reset --local || exit 1; done" ;;
    uji-mati) [ "${PREFLIGHT_UJI:-}" = 1 ] || return 1
      echo "docker stop supabase_db_pintar40 >/dev/null; sleep $((DENYUT * 3)); docker start supabase_db_pintar40 >/dev/null; sleep 30" ;;  # the stopped step leaves the database down: start it again after
    # the resume's own proofs (selftest/preflight-lanjut.test.ts), never in a real run: cheap steps that need no stack and say they ran
    uji-lulus-a|uji-lulus-b|uji-lulus-c) [ "${PREFLIGHT_UJI:-}" = 1 ] || return 1
      echo "echo $1 >> \"\${PREFLIGHT_UJI_CATATAN:?}\"; echo \"$1 ran\"" ;;
    uji-gagal) [ "${PREFLIGHT_UJI:-}" = 1 ] || return 1
      echo "echo uji-gagal >> \"\${PREFLIGHT_UJI_CATATAN:?}\"; echo 'uji-gagal failed'; exit 1" ;;
    *) return 1 ;;
  esac
}

heartbeat() { # [the step's process group] prints the cause and returns 1 when the machine is lost
  local r pg="${1:-}" now sejak
  # No local stack: siap's heartbeat would report only the stack it lacks, and the steps that run need none. A machine
  # signal in their own log (disk, runtime, registry) is still classed INFRA by kelas.sh.
  if [ "$STACK" = 0 ]; then echo "$(date -u +%TZ) not watched: no local stack" >> "$HB"; return 0; fi
  r="$(bash scripts/dev/siap.sh --denyut 2>&1 | tail -1)"; now=$(date +%s)
  if [ "$r" = READY ]; then rm -f "$RESET_JEJAK"; echo "$(date -u +%TZ) $r" >> "$HB"; return 0; fi
  # H-1: the database not answering WHILE THE STEP ITSELF RESETS IT (a `supabase db reset` in the step's own process
  # group: the red cases' and the plant groups' fresh stacks) is the reset's "Recreating database / Restarting
  # containers", not a lost machine, for at most PREFLIGHT_RESET_GRACE seconds of beats in a row. Any other cause (disk,
  # runtime), a database down with no reset of the step's running, or one down past the grace is still lost at once
  # (I-1). The beat after the step ends passes no group, so a reset that leaves the database dead is lost there.
  if [ -n "$pg" ] && [ "$r" = "INFRA stack: the database does not answer on 54322" ] \
     && pgrep -g "$pg" -f "supabase db reset" > /dev/null 2>&1; then
    [ -s "$RESET_JEJAK" ] || echo "$now" > "$RESET_JEJAK"
    sejak="$(cat "$RESET_JEJAK")"
    if [ $((now - sejak)) -lt "$RESET_GRACE" ]; then
      echo "$(date -u +%TZ) RESET the step's own supabase db reset is running; the database is not answering ($((now - sejak))s of ${RESET_GRACE}s)" >> "$HB"
      return 0
    fi
    r="$r, through the step's own reset for over ${RESET_GRACE}s"
  fi
  rm -f "$RESET_JEJAK"
  echo "$(date -u +%TZ) $r" >> "$HB"
  echo "${r#INFRA }"; return 1
}

run_step() { # <name>
  local name="$1" cmd log="$OUT/$1.log" pid rc lost="" t0 next
  cmd="$(cmd_for "$name")" || { row "== $name: unknown step"; FAILED=1; return; }
  echo "== $name" >> "$SUM"
  if [ "$RESET" = 1 ] && { [ "$name" = suite ] || [ "$name" = plants ] || [ "$name" = migrations ]; }; then
    if ! timeout 900 npx --no-install supabase db reset --local > "$OUT/$name-reset.log" 2>&1; then
      local hb k sehat=1
      hb="$(heartbeat)" || sehat=0
      k="$(kelas_teks "$OUT/$name-reset.log" "$sehat")"
      if [ "$sehat" = 0 ]; then row "INFRA  $name  forced reset failed, the machine not healthy: $hb"; VOID=1
      elif [ "${k%% *}" = INFRA ]; then row "INFRA  $name  forced reset failed: ${k#INFRA }"; VOID=1
      else row "FAIL   $name  forced reset failed on a healthy machine (a migration or seed?): ${k#FAIL} (its log: $name-reset.log)"; FAILED=1; fi
      return
    fi
    echo "forced reset: done (supabase db reset --local)" >> "$SUM"
  fi
  t0=$(date +%s); next=$((t0 + DENYUT))
  setsid bash -c "$cmd" > "$log" 2>&1 < /dev/null &
  pid=$!
  while kill -0 "$pid" 2>/dev/null; do
    sleep 2
    if [ "$(date +%s)" -ge "$next" ]; then
      next=$(( $(date +%s) + DENYUT ))
      if ! lost="$(heartbeat "$pid")"; then
        kill -TERM -- "-$pid" 2>/dev/null; sleep 5; kill -KILL -- "-$pid" 2>/dev/null
        break
      fi
      lost=""
    fi
  done
  wait "$pid" 2>/dev/null; rc=$?
  if [ -n "$lost" ]; then
    row "INFRA  $name  heartbeat lost after $(( $(date +%s) - t0 ))s: $lost (step stopped)"; VOID=1; return
  fi
  # a row that could not run says so by its exit code (3) and a «NOT RUN: <reason>» line: never a PASS, whatever else it printed
  if [ "$rc" = 3 ] && [[ " baseline forward-only upgrade " == *" $name "* ]]; then
    local why; why="$(grep -m1 '^NOT RUN: ' "$log" | sed 's/^NOT RUN: //')"
    not_run "$name" "${why:-the step reported NOT RUN without a reason}"; return
  fi
  # the machine's health through the step: every beat READY (a lost one stopped it above) and READY at its end
  local hb sehat=1 k
  hb="$(heartbeat)" || sehat=0
  if [ "$RESET" = 0 ] && { [ "$name" = suite ] || [ "$name" = plants ]; }; then
    # I-2: a db step on a world that was not reset is not clean evidence; listed as INFRA, and its FAIL rows still count
    row "INFRA  $name  world: the database was not reset before this step (--tanpa-reset)"; VOID=1
  fi
  if [ "$name" = suite ]; then
    kelas_baris "$log" "$sehat" "$OUT"
    if [ "$N_FAIL" -gt 0 ]; then
      row "FAIL   $name  rc=$rc: $N_FAIL FAIL row(s), first $FIRST_FAIL$([ "$N_INFRA" -gt 0 ] && echo "; beside them $N_INFRA INFRA row(s), first $FIRST_INFRA")"
      FAILED=1; [ "$N_INFRA" -gt 0 ] && VOID=1
    elif [ "$N_INFRA" -gt 0 ]; then
      row "INFRA  $name  rc=$rc: $N_INFRA INFRA row(s), first $FIRST_INFRA"; VOID=1
    elif [ "$rc" = 0 ]; then
      row "PASS   $name  rc=0 ($(( $(date +%s) - t0 ))s)  $(grep -E '→ (GREEN|RED)$' "$log" | tail -1)"
    elif [ "$sehat" = 0 ]; then
      row "INFRA  $name  rc=$rc: the machine was lost by the end of the step: $hb"; VOID=1
    else
      k="$(tail -40 "$log" > "$OUT/.tail"; kelas_teks "$OUT/.tail" 1)"; rm -f "$OUT/.tail"
      if [ "${k%% *}" = INFRA ]; then row "INFRA  $name  rc=$rc: ${k#INFRA }"; VOID=1
      else row "FAIL   $name  rc=$rc: $(grep -E '→ RED$|^CONTRACT|crashed' "$log" | tail -1 | cut -c1-200) ${k#FAIL}"; FAILED=1; fi
    fi
    cat "$OUT/rows.sum" >> "$SUM"
  elif [ "$rc" = 0 ]; then
    row "PASS   $name  rc=0 ($(( $(date +%s) - t0 ))s)"
  elif [ "$sehat" = 0 ]; then
    row "INFRA  $name  rc=$rc: the machine was lost by the end of the step: $hb"; VOID=1
  else
    k="$(kelas_teks "$log" 1)"
    if [ "${k%% *}" = INFRA ]; then row "INFRA  $name  rc=$rc: ${k#INFRA }"; VOID=1
    else row "FAIL   $name  rc=$rc: $({ grep -m1 -E '^not ok' "$log" || grep -E '→ RED$|^FAILED|failed|Error' "$log" | tail -1; } | cut -c1-200) ${k#FAIL}"; FAILED=1; fi
  fi
}


resume_step() { # <name>: takes the step's proven pass instead of running it; 1 when anything does not hold (the step then runs)
  local name="$1" prow
  prow="$(lanjut_sah "$LSTORE" "$FP" "$name")" || return 1
  cp -f "$LSTORE/$FP/$name.log" "$OUT/$name.log" || return 1
  if [ "$name" = suite ]; then   # the rows are read again from the kept log, so the verdict is the log's, not the marker's word
    kelas_baris "$OUT/suite.log" 1 "$OUT"
    [ "$N_FAIL" = 0 ] && [ "$N_INFRA" = 0 ] || return 1
    cat "$OUT/rows.sum" >> "$SUM"
  fi
  echo "== $name" >> "$SUM"
  row "RESUMED $name  (passed on this fingerprint: ${prow#PASS }; its log is kept and hashed)"
  RESUMED+=("$name")
}

IFS=, read -r -a LIST <<< "$STEPS"
for s in "${LIST[@]}"; do
  if [ "$VOID" = 1 ]; then row "NOT RUN $s  (an INFRA row above: the machine is not to be trusted for the rest)"; continue; fi
  if [ "${BISA[$s]:-}" = 1 ] && resume_step "$s"; then continue; fi
  if [ "$STACK" = 0 ] && [[ "$DB_STEPS" == *" $s "* ]]; then not_run "$s" "no local stack: $STACK_WHY"; continue; fi
  run_step "$s"
  grep -qE "^FAIL +$s " "$SUM" && FAILS="$FAILS $s"
  # a PASS on a healthy machine is recorded for the next run on the same inputs; nothing else is ever recorded
  [ -n "$FP" ] && [ "$VOID" = 0 ] && prow="$(grep -E "^PASS +$s " "$SUM" | tail -1)" && [ -n "$prow" ] && lanjut_tulis "$LSTORE" "$FP" "$s" "$OUT/$s.log" "$prow"
done
finish
