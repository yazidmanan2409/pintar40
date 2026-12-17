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
D2=93792083d7985407ac1b415714699a55b342e487
while [ ! -f $SC/d2w-all.done ] && [ ! -f $SC/d2w.err ]; do sleep 30; done
cd /home/user/ard2
git fetch -q origin ar79/d2-kartu
git ls-remote origin ar79/d2-kartu > $SC/d2z-head-start.txt
runp() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $2 $3 $4 $5 $6 $7; }
fase $D2 d2z || { echo FASE-GAGAL > $SC/d2z.err; exit 3; }
cd /home/user/ard2
for w in 1280 390 320; do runp d2k $D2 ar79/d2-kartu d2z_$w $w id en; done
mkdir -p $SC/d2z-blok $SC/d2z-plants
node audit/blok.mjs --app=/home/user/ard2 --out=$SC/d2z-blok > $SC/d2z-blok.log 2>&1; echo "blok rc=$?" >> $SC/d2z-blok.log
node audit/blok.mjs --app=/home/user/ard2 --out=$SC/d2z-plants --plants > $SC/d2z-plants.log 2>&1; echo "plants rc=$?" >> $SC/d2z-plants.log
git ls-remote origin ar79/d2-kartu > $SC/d2z-head-end.txt
echo ALL > $SC/d2z-all.done
