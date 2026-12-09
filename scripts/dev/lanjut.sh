#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# LANJUT: a preflight that was cut off (a restart, a lost session) resumes from the step it had not finished, and NEVER trusts anything
# it cannot prove (Bob, 9 Dec, on the owner's safeguards; Sharon reviews it for any route to a false PASS). Sourced by preflight.sh.
#
#   FINGERPRINT   one hash of ALL the inputs a step's result depends on: the commit; the lockfile and the installed node_modules
#                 (node_modules/.package-lock.json); the Supabase CLI version; the pinned container image digests (images.lock, which
#                 siap.sh holds the running stack to); the Node version; and the suite's own arguments. A tree with ANY uncommitted or
#                 untracked change has NO fingerprint: nothing is resumed and nothing is written (a marker for a tree nobody committed
#                 would name a state nobody can reproduce). A change to any input is a different fingerprint, so every marker is void.
#   MARKER        written ONLY when a step exits 0 and its row is a PASS. It holds the fingerprint, the step, the time, the sha256 of
#                 the step's full log (kept beside it) and a hash of itself. On resume a marker counts only if its fingerprint is the
#                 current one, its log is present and hashes to the recorded value, and its own hash holds; anything else (missing,
#                 truncated, edited, another fingerprint) means the step runs again.
#   STORAGE       $SIAP_JEJAK_DIR (default $HOME/pintar-preflight)/lanjut/<fingerprint>/: the project's own evidence folder, outside any
#                 worktree and outside /tmp, so it survives a worker restart. A fresh machine has none and runs everything.
#   UNITS         steps that depend on an earlier step's output rerun TOGETHER: {build, suite} (the suite's app tests run the build's
#                 output) and {migrations, upgrade} (upgrade follows migrations' reset history). The other steps start from their own
#                 reset or know nothing of a database, exactly as in a full run, so a resumed step never relies on a world a previous
#                 step left behind.
# ---------------------------------------------------------------------------

lanjut_hash() { # <file>: sha256 of a file, or "absent"
  if [ -f "$1" ]; then sha256sum "$1" | cut -d' ' -f1; else echo absent; fi
}

lanjut_sidik() { # <repo> <suite args...>: prints the fingerprint, or nothing (and says why on fd 2) when the tree is not exactly a commit
  local repo="$1"; shift
  local dirty
  dirty="$(git -C "$repo" status --porcelain --untracked-files=normal 2>/dev/null)" || { echo "lanjut: not a git work tree" >&2; return 1; }
  if [ -n "$dirty" ]; then echo "lanjut: the tree has uncommitted or untracked changes: no marker is read or written" >&2; return 1; fi
  {
    echo "commit $(git -C "$repo" rev-parse HEAD)"
    echo "lock $(lanjut_hash "$repo/package-lock.json")"
    echo "installed $(lanjut_hash "$repo/node_modules/.package-lock.json")"
    echo "cli $( (cd "$repo" && npx --no-install supabase --version 2>/dev/null) | head -1 )"
    echo "images $(lanjut_hash "$repo/scripts/dev/images.lock")"
    echo "node $(node --version 2>/dev/null)"
    echo "args $*"
  } | sha256sum | cut -d' ' -f1
}

lanjut_tulis() { # <store> <fingerprint> <step> <log> <pass row>: records a PASS; refuses anything that is not a PASS row
  local store="$1" fp="$2" step="$3" log="$4" row="$5" dir body
  case "$row" in PASS\ *) ;; *) return 1 ;; esac
  [ -s "$log" ] || return 1
  dir="$store/$fp"; mkdir -p "$dir" || return 1
  cp -f "$log" "$dir/$step.log" || return 1
  body="$(printf 'lanjut 1\nfingerprint %s\nstep %s\nfinished %s\nlogsha %s\nrow %s\n' "$fp" "$step" "$(date -u +%FT%TZ)" "$(lanjut_hash "$dir/$step.log")" "$row")"
  printf '%s\nself %s\n' "$body" "$(printf '%s\n' "$body" | sha256sum | cut -d' ' -f1)" > "$dir/$step.ok.tmp" && mv -f "$dir/$step.ok.tmp" "$dir/$step.ok"
}

lanjut_sah() { # <store> <fingerprint> <step>: 0 only for a marker proven for THIS fingerprint; prints its row and log path on success
  local store="$1" fp="$2" step="$3" dir m body self want
  dir="$store/$fp"; m="$dir/$step.ok"
  [ -f "$m" ] && [ -f "$dir/$step.log" ] || return 1
  [ "$(sed -n 1p "$m")" = "lanjut 1" ] || return 1
  [ "$(sed -n 2p "$m")" = "fingerprint $fp" ] || return 1
  [ "$(sed -n 3p "$m")" = "step $step" ] || return 1
  want="$(sed -n 5p "$m")"; [ "$want" = "logsha $(lanjut_hash "$dir/$step.log")" ] || return 1
  case "$(sed -n 6p "$m")" in "row PASS "*) ;; *) return 1 ;; esac
  [ "$(wc -l < "$m")" = 7 ] || return 1
  body="$(sed -n 1,6p "$m")"; self="$(sed -n 7p "$m")"
  [ "$self" = "self $(printf '%s\n' "$body" | sha256sum | cut -d' ' -f1)" ] || return 1
  sed -n 6p "$m" | sed 's/^row //'
}

lanjut_unit() { # <step>: the steps that must rerun together with it (itself included)
  case "$1" in
    build|suite) echo "build suite" ;;
    migrations|upgrade) echo "migrations upgrade" ;;
    *) echo "$1" ;;
  esac
}
