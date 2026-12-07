# The crawl job (seeded-world) of audit-journeys.yml, read as text: one Mailpit everywhere, as siap.sh and ci.yml have it.
import re, sys
t = open(sys.argv[1]).read()
a = t.index("  seeded-world:"); b = t.index("\n  production-posture:", a)
job = t[a:b]
starts = re.findall(r"supabase start -x ([^\s\\]+)", job)
checks = {
  "the crawl job's stack start excludes mailpit (-x …,mailpit)": bool(starts) and all(s.split(",")[-1] == "mailpit" for s in starts),
  "exactly one Mailpit sink is started by the job": len(re.findall(r"docker run[^\n]*axllent/mailpit", job)) == 1,
  "that sink is named «mailpit» on SMTP 54325 and API 54324 (ci.yml, job B, siap.sh)": "--name mailpit -p 127.0.0.1:54325:1025 -p 127.0.0.1:54324:8025 axllent/mailpit:v1.31.3" in job,
  "no second sink («pintar-mailpit», 54334, 54335) remains": not re.search(r"pintar-mailpit|5433[45]", job),
  "the app's own mail goes to that sink (PINTAR_SMTP_PORT=54325)": "PINTAR_SMTP_PORT=54325" in job,
}
for k, v in checks.items(): print(("PASS " if v else "FAIL ") + k)
sys.exit(0 if all(checks.values()) else 1)
