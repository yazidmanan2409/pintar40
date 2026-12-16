#!/usr/bin/env bash
# CI-T2 (preventive). The stack's host ports 54320-54329 lie in Linux's ephemeral range (32768-60999), so an outbound
# connection made before the stack starts can be handed one of them as its source port, and the database then cannot bind it
# (CI-W54322). They are reserved here: APPENDED to whatever the runner already reserves (never replaced), then READ BACK, and
# a port that is not in the setting fails the step. The same text is the first step of every job that starts a stack (a job
# cannot call this file before it has checked the repository out), and selftest/ci-t2.test.ts holds the two equal.
# A preventive measure, not a proven root-cause correction.
set -euo pipefail
cur="$(sysctl -n net.ipv4.ip_local_reserved_ports)"
sudo sysctl -q -w "net.ipv4.ip_local_reserved_ports=${cur:+$cur,}54320-54329"
now="$(sysctl -n net.ipv4.ip_local_reserved_ports)"
echo "reserved ports: before='${cur}' after='${now}'"
for p in $(seq 54320 54329); do
  tr ',' '\n' <<<"$now" | awk -F- -v p="$p" '{ a = $1; b = ($2 == "" ? $1 : $2) } p + 0 >= a + 0 && p + 0 <= b + 0 { f = 1 } END { exit !f }' \
    || { echo "::error::port $p is not reserved ('$now')"; exit 1; }
done
