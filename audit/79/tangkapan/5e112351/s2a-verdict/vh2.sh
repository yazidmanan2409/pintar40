#!/usr/bin/env bash
SC=/tmp/claude-0/s/760892064585/scratchpad/jm
SHA=5e112351a2fa4f4f5954937d5caf92bf41422900
while [ ! -f $SC/vh-all.done ]; do sleep 30; done
cd /home/user/ard2
for w in 1280 390 320; do AUDIT_S1_PART=pem $SC/run-walk.sh ar-s1 $SHA ar79/s2a-konfigurasi vh2_pem_$w $w id; done
git ls-remote origin ar79/s2a-konfigurasi > $SC/vh2-head-end.txt
echo DONE > $SC/vh2.done
