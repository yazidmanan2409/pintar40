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
S2B=c203434b15147fb120ab7fe07de815f406b8ca7d
cd /home/user/ard2
bash scripts/dev/siap.sh > $SC/siap-s2f.log 2>&1
git fetch -q origin ar79/s2b-blok
git ls-remote origin ar79/s2b-blok > $SC/s2f-head-start.txt
runp() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $2 $3 $4 $5 $6 $7; }
fase $S2B s2f || { echo FASE-GAGAL > $SC/s2f.err; exit 3; }
cd /home/user/ard2
runp s2bm $S2B ar79/s2b-blok s2f_m1280 1280 id en
runp s2bl $S2B ar79/s2b-blok s2f_l1280 1280 id en
runp s2bm $S2B ar79/s2b-blok s2f_m390 390 id en
runp s2bl $S2B ar79/s2b-blok s2f_l390 390 id en
runp s2bm $S2B ar79/s2b-blok s2f_m320 320 id en
runp s2bl $S2B ar79/s2b-blok s2f_l320 320 id en
git ls-remote origin ar79/s2b-blok > $SC/s2f-head-end.txt
echo ALL > $SC/s2f-all.done
