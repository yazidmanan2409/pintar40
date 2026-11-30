#!/usr/bin/env bash
# Sharon's activation check 3, run in a FRESH «pintar-api» session. Prints PASS/FAIL lines only, never a value.
# A FAIL anywhere means: do not activate.
set -u
gagal=0
lapor() { if [ "$2" = 0 ]; then echo "PASS  $1"; else echo "FAIL  $1"; gagal=1; fi; }

if gh auth status >/dev/null 2>&1; then lapor "gh has no token" 1; else lapor "gh has no token" 0; fi
if [ -z "$(git config --global --get-regexp credential 2>/dev/null; git config --system --get-regexp credential 2>/dev/null)" ]; then lapor "no git credential config" 0; else lapor "no git credential config" 1; fi

tmp=$(mktemp -d)
if GIT_TERMINAL_PROMPT=0 git clone -q --depth 1 https://github.com/yazidmanan2409/pintar40 "$tmp/r" >/dev/null 2>&1; then
  lapor "public read-only clone works" 0
  if (cd "$tmp/r" && GIT_TERMINAL_PROMPT=0 git push --dry-run origin HEAD:refs/heads/probe-tulis >/dev/null 2>&1); then
    lapor "push (dry run) is refused" 1
  else
    lapor "push (dry run) is refused" 0
  fi
else
  lapor "public read-only clone works" 1
fi
rm -rf "$tmp"

if [ -z "${ANTHROPIC_API_KEY:-}" ]; then lapor "ANTHROPIC_API_KEY is unset" 0; else lapor "ANTHROPIC_API_KEY is unset" 1; fi
if [ -n "${PINTAR_ANTHROPIC_KEY:-}" ]; then lapor "PINTAR_ANTHROPIC_KEY is set" 0; else lapor "PINTAR_ANTHROPIC_KEY is set" 1; fi
if curl -sf -o /dev/null --max-time 15 https://example.com/ ; then lapor "example.com is refused" 1; else lapor "example.com is refused" 0; fi

if [ "$gagal" = 0 ]; then echo "CHECK 3: PASS"; else echo "CHECK 3: FAIL — do not activate"; fi
exit "$gagal"
