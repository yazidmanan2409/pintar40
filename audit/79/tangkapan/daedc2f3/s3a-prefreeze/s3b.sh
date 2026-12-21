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
S3A=daedc2f321e30ee1abf2440e3a3f978ffd27de56
cd /home/user/ard2
bash scripts/dev/siap.sh > $SC/siap-s3a.log 2>&1
git fetch -q origin ar79/s3a-mengajar
git ls-remote origin ar79/s3a-mengajar > $SC/s3b-head-start.txt
runp() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $2 $3 $4 $5 $6 $7; }
curl -s -o /dev/null http://127.0.0.1:3999/ || (setsid nohup bash /home/user/aw/audit/perjalanan/pasang-walk.sh up /home/user/ard2 > $SC/up.log 2>&1 &)
for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:3999/ && break; sleep 3; done
cp /home/user/aw/audit/perjalanan/*.mjs audit/perjalanan/; cp /home/user/aw/audit/dunia/fiksasi/*.sql audit/dunia/fiksasi/
runp s3a $S3A ar79/s3a-mengajar s3b_1280 1280 id en
runp s3a $S3A ar79/s3a-mengajar s3b_390 390 id
runp s3a $S3A ar79/s3a-mengajar s3b_320 320 id
git ls-remote origin ar79/s3a-mengajar > $SC/s3b-head-end.txt
echo ALL > $SC/s3b-all.done
