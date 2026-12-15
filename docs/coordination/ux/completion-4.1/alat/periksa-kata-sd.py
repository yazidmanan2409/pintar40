#!/usr/bin/env python3
"""Daisy's word check for the SD stage rows: python3 -I periksa-kata-sd.py <hle.ts> <ark1-harapan.json>
Reads the `stageTable` block of hle.ts (entries "key": { SD: { id: "...", en: "..." }, ... }) and compares the SD id and en of each
expected key exactly (SAMA / BEDA / BELUM), as periksa-kata.py does for the main table. Also checks the keys listed under
"tanpa_baris_sd": none of them may have an SD row (a guarded official-record key). Written 15 Dec 2026 for K1; same rules of use as periksa-kata.py."""
import json, re, sys
t = open(sys.argv[1], encoding="utf-8").read()
h = json.load(open(sys.argv[2], encoding="utf-8"))
a = t.find("const stageTable")
b = t.find("\n};", a) if a >= 0 else -1
blok = t[a:b] if a >= 0 and b > a else ""
S = r'"((?:[^"\\]|\\.)*)"'
sd = {}
for m in re.finditer(r'^  "([a-zA-Z0-9_.\-]+)":\s*\{(.*?)^  \},?\s*$', blok, re.M | re.S):
    k, body = m.groups()
    s = re.search(r'\bSD:\s*\{\s*id:\s*' + S + r',\s*en:\s*' + S, body, re.S)
    if s: sd[k] = (s.group(1), s.group(2))
n = {"SAMA": 0, "BEDA": 0, "BELUM": 0, "SD_TERLARANG": 0}
for k, (iid, ien) in h["kunci"].items():
    if k not in sd: n["BELUM"] += 1; print(f"BELUM {k}"); continue
    d, e = sd[k]
    if d == iid and e == ien: n["SAMA"] += 1; continue
    n["BEDA"] += 1; print(f"BEDA  {k}\n   id now: {d}\n   id want: {iid}\n   en now: {e}\n   en want: {ien}")
for k in h.get("tanpa_baris_sd", []):
    if k in sd: n["SD_TERLARANG"] += 1; print(f"SD_TERLARANG {k}: has an SD row, the guard forbids it")
for k, (d, e) in sd.items():
    if re.search(r"\b[Aa]nda\b", d) and k not in h["kunci"] and k not in h.get("tanpa_baris_sd", []):
        print(f"CATATAN {k}: an SD row says «Anda» and is not in the harapan")
print(n)
