# claude/z-ux-journeys-mailpit a9b7db0c (from main 735eb057), reading proof

Check: audit/79/docker/journeys-mailpit/cek-crawl-mailpit.py <audit-journeys.yml>. A workflow cannot run locally; this reads the crawl job as text.

## main 735eb057 (red)
FAIL the crawl job's stack start excludes mailpit (-x …,mailpit)
PASS exactly one Mailpit sink is started by the job
FAIL that sink is named «mailpit» on SMTP 54325 and API 54324 (ci.yml, job B, siap.sh)
FAIL no second sink («pintar-mailpit», 54334, 54335) remains
FAIL the app's own mail goes to that sink (PINTAR_SMTP_PORT=54325)

## a9b7db0c (green)
PASS the crawl job's stack start excludes mailpit (-x …,mailpit)
PASS exactly one Mailpit sink is started by the job
PASS that sink is named «mailpit» on SMTP 54325 and API 54324 (ci.yml, job B, siap.sh)
PASS no second sink («pintar-mailpit», 54334, 54335) remains
PASS the app's own mail goes to that sink (PINTAR_SMTP_PORT=54325)

Diff: 1 file, 8 insertions, 7 deletions. diagnose-journeys.yml deliberately not changed (diagnostic, results not counted). A .github/workflows change: owner's merge. No PR opened. The first run of the real workflow after merge is the live proof; SIP-03/C3 catches an unpinned stack container if one remains.
