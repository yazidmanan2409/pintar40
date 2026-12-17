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
D1=70c4995ad1e1823e30216a540487d43df91da6d1
BASE=05773d26299880571888f18abe6d5434f3fed822
cd /home/user/ard2
git ls-remote origin ar79/d1-fondasi > $SC/d1x-head-start.txt
runp() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $2 $3 $4 $5 $6 $7; }
fase $D1 d1 || { echo FASE-GAGAL > $SC/d1x.err; exit 3; }
cd /home/user/ard2
for w in 1280 390 320; do runp d1k $D1 ar79/d1-fondasi d1x_$w $w id en; done
cd /home/user/ard2
S=$SC
mkdir -p $S/d1x-blok $S/d1x-plants
node audit/blok.mjs --app=/home/user/ard2 --out=$S/d1x-blok > $S/d1x-blok.log 2>&1; echo "blok rc=$?" >> $S/d1x-blok.log
node audit/blok.mjs --app=/home/user/ard2 --out=$S/d1x-plants --plants > $S/d1x-plants.log 2>&1; echo "plants rc=$?" >> $S/d1x-plants.log
git ls-remote origin ar79/d1-fondasi > $SC/d1x-head-end.txt
echo ALL > $SC/d1x-all.done
