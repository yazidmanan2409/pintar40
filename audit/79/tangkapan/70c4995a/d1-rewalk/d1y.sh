#!/usr/bin/env bash
SC=/tmp/claude-0/s/760892064585/scratchpad/jm
D1=70c4995ad1e1823e30216a540487d43df91da6d1
cd /home/user/ard2
bash scripts/dev/siap.sh > $SC/siap-d1y.log 2>&1
curl -s -o /dev/null http://127.0.0.1:3999/ || (setsid nohup bash /home/user/aw/audit/perjalanan/pasang-walk.sh up /home/user/ard2 > $SC/up.log 2>&1 &)
for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:3999/ && break; sleep 3; done
cp /home/user/aw/audit/perjalanan/*.mjs audit/perjalanan/
git ls-remote origin ar79/d1-fondasi > $SC/d1y-head-start.txt
for w in 1280 390 320; do AUDIT_S1_PART=d1k $SC/run-walk.sh ar-s1 $D1 ar79/d1-fondasi d1y_$w $w id en; done
git ls-remote origin ar79/d1-fondasi > $SC/d1y-head-end.txt
echo ALL > $SC/d1y-all.done
