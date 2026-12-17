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
SHA=5e112351a2fa4f4f5954937d5caf92bf41422900
fase $SHA vh || { echo FASE-GAGAL > $SC/vh.err; exit 3; }
cd /home/user/ard2
git ls-remote origin ar79/s2a-konfigurasi > $SC/vh-head-start.txt
run() { AUDIT_S1_PART=$1 $SC/run-walk.sh ar-s1 $SHA ar79/s2a-konfigurasi $4 $2 $3; }
P="s2f pindah izin pem pem3 rol3 s2c2 s2c4 s2d pd1 kt1"
for p in $P; do for w in 1280 390 320; do run $p $w id vh_${p}_$w; done; done
echo IDDONE > $SC/vh-id.done
for p in $P; do for w in 1280 390 320; do run $p $w en vh_en_${p}_$w; done; done
echo ENDONE > $SC/vh-en.done
for w in 1280 390 320; do run s2i $w id vh_s2i_$w; done
run s2i 1280 en vh_en_s2i_1280
run s2e 1280 id vh_s2e_id
AUDIT_TANPA_MUAT=1 run s2e 1280 en vh_s2e_en
git ls-remote origin ar79/s2a-konfigurasi > $SC/vh-head-end.txt
echo ALLDONE > $SC/vh-all.done
