#!/usr/bin/env bash
SC=/tmp/claude-0/s/760892064585/scratchpad/jm
S2B=66bb8022165200e7580e379a49c5a609100547b0
cd /home/user/ard2
bash scripts/dev/siap.sh > $SC/siap-s2i.log 2>&1
curl -s -o /dev/null http://127.0.0.1:3999/ || (setsid nohup bash /home/user/aw/audit/perjalanan/pasang-walk.sh up /home/user/ard2 > $SC/up.log 2>&1 &)
for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:3999/ && break; sleep 3; done
cp /home/user/aw/audit/perjalanan/*.mjs audit/perjalanan/
git ls-remote origin ar79/s2b-blok > $SC/s2i-head-start.txt
runp() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $2 $3 $4 $5 $6 $7; }
runp s2bm $S2B ar79/s2b-blok s2i_m320 320 id en
runp s2bl $S2B ar79/s2b-blok s2i_l320 320 id en
git ls-remote origin ar79/s2b-blok > $SC/s2i-head-end.txt
echo ALL > $SC/s2i-all.done
