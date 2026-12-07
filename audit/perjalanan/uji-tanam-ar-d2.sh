#!/usr/bin/env bash
# The plants of the AR-D2 walk, one run each (1280, ID), on a product whose world and fixture ard2-kisi are ALREADY loaded
# (AUDIT_AR_D2_TANPA_MUAT). Each plant must turn exactly its own checks red and nothing else. Run from the product's worktree
# (audit/perjalanan copied in by pasang-walk.sh), with AUDIT_SIAP, AUDIT_SHA, AUDIT_BRANCH set; output under $1.
#   audit/perjalanan/uji-tanam-ar-d2.sh <outdir>
set -uo pipefail
OUT="${1:?outdir}"; mkdir -p "$OUT"
# key | steps | the assertion ids that must turn red | the ids that MAY also turn red because the plant is a cascade of the same fault (declared, never silent)
PLANTS=(
  "r1|G1|R1-campur-keliling R1-campur-tanpa-angka-gabungan|R2-tanggal"      # a figure planted in the mixed cell is also a figure with no date
  "tgl|G1|R2-tanggal|"
  "versi|G1|R2-versi-keliling|R2-urutan-kolom-keliling"                     # two cells with one letter also break the A-B-C column order
  "urut|G1|R2-urutan-kolom-keliling|"
  "rank|G1|R2-tanpa-peringkat|"
  "cat|G1|R2-catatan|"
  "tak|G1|R3-tanpa-kode R3-satu-kelas-per-baris|"
  "min|G1,K8W|MIN-grid-8W K-kecil-K8W|"
  "sekolah|S1|R4-sekolah-pimpinan-campur R4-sekolah-ringkasan-tanpa-angka|"
  "pres|S1|R4-sekolah-pimpinan-presedensi|"
  "bukti|K8V|K-bukti-K8V|"
  "lap|K8V|K-lap-K8V|"
)
ok=0; bad=0
for p in "${PLANTS[@]}"; do
  IFS='|' read -r key steps want also <<<"$p"
  AUDIT_OUT="$OUT/$key" AUDIT_LEBAR=1280 AUDIT_AR_D2_TANPA_MUAT=1 AUDIT_AR_D2_TANAM="$key" AUDIT_AR_D2_SAJA="$steps" \
    node audit/perjalanan/ar-d2.mjs > "$OUT/$key.log" 2>&1
  got="$(python3 - "$OUT/$key" <<'PY'
import json,glob,sys
red=sorted({json.loads(l)['id'] for f in glob.glob(sys.argv[1]+'/**/ar-d2.jsonl',recursive=True) for l in open(f) if json.loads(l)['hasil']=='MERAH'})
print(' '.join(red))
PY
)"
  exp="$(echo $want | tr ' ' '\n' | sort | tr '\n' ' ' | sed 's/ $//')"
  python3 - "$got" "$want" "$also" > "$OUT/$key.verdict" <<'PY'
import sys
got,want,also=(set(x.split()) for x in sys.argv[1:4])
print("OK" if want <= got <= want | also else "MISMATCH", "missing=" + ",".join(sorted(want - got)), "unexpected=" + ",".join(sorted(got - want - also)), "cascade=" + ",".join(sorted(got & also)))
PY
  v="$(cat "$OUT/$key.verdict")"
  if [ "${v%% *}" = OK ]; then echo "PLANT $key: red = [$got] ($v)"; ok=$((ok+1)); else echo "PLANT $key: red = [$got], expected [$exp] also-allowed [$also]  <<< MISMATCH ($v)"; bad=$((bad+1)); fi
done
echo "plants: $ok as expected, $bad mismatched (of ${#PLANTS[@]})"
[ "$bad" -eq 0 ]
