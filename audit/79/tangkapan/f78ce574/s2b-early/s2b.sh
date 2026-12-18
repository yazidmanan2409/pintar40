#!/usr/bin/env bash
SC=/tmp/claude-0/s/760892064585/scratchpad/jm
AW=/home/user/aw; WT=/home/user/ard2
fase() {  # fase <sha> <tag>
  cd $WT && git checkout -q --detach "$1" || return 3
  bash $AW/audit/perjalanan/bangun-app.sh $WT > $SC/bangun-$2.log 2>&1 || return 3
  (setsid nohup bash $AW/audit/perjalanan/pasang-walk.sh up $WT > $SC/up.log 2>&1 &)
  for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:3999/ && break; sleep 3; done
  eval "$(npx --no-install supabase status -o env 2>/dev/null | grep -E '^(API_URL|ANON_KEY|SERVICE_ROLE_KEY|DB_URL)=' | sed 's/^/export /')"
  export SUPABASE_URL=$API_URL SUPABASE_ANON_KEY=$ANON_KEY SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY SUPABASE_DB_URL=$DB_URL
  timeout 300 bash audit/dunia/muat.sh > /dev/null 2>&1
  cp $AW/audit/perjalanan/*.mjs audit/perjalanan/; cp $AW/audit/dunia/fiksasi/*.sql audit/dunia/fiksasi/
}
S2B=f78ce57401afce705c29fe2158348d41cc7fe28b
BASEFULL=daeb1fa1929a25cfa65457efb1063229b83aa3f2
cd /home/user/ard2
bash scripts/dev/siap.sh > $SC/siap-s2b.log 2>&1
git fetch -q origin ar79/s2b-blok
git ls-remote origin ar79/s2b-blok > $SC/s2b-head-start.txt
runp() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $2 $3 $4 $5 $6 $7; }
fase $S2B s2b || { echo FASE-GAGAL > $SC/s2b.err; exit 3; }
cd /home/user/ard2
for w in 1280 390 320; do runp s2bl $S2B ar79/s2b-blok s2b_$w $w id en; done
echo HEADDONE > $SC/s2b-head.done
fase $BASEFULL s2bb || { echo FASE-GAGAL > $SC/s2b.err; exit 3; }
cd /home/user/ard2
runp s2bl $BASEFULL main s2bb_1280 1280 id en
git ls-remote origin ar79/s2b-blok > $SC/s2b-head-end.txt
echo ALL > $SC/s2b-all.done
