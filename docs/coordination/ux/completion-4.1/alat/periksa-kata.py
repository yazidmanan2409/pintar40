#!/usr/bin/env python3
"""Daisy's word check against a branch: python3 -I periksa-kata.py <hle.ts> <harapan.json>
Prints, per expected key: SAMA (both languages match), BEDA (shows what differs), BELUM (key not there yet)."""
import json, re, sys
t = open(sys.argv[1], encoding="utf-8").read()
h = json.load(open(sys.argv[2], encoding="utf-8"))["kunci"]
rows = {k: (d, e) for k, d, e in re.findall(r'^\s*"([a-zA-Z0-9_.\-]+)":\s*\{\s*default:\s*"((?:[^"\\]|\\.)*)"(?:,\s*en:\s*"((?:[^"\\]|\\.)*)")?', t, re.M)}
n = {"SAMA": 0, "BEDA": 0, "BELUM": 0}
for k, (iid, ien) in h.items():
    if k not in rows: n["BELUM"] += 1; print(f"BELUM {k}"); continue
    d, e = rows[k]
    if d == iid and e == ien: n["SAMA"] += 1; continue
    n["BEDA"] += 1; print(f"BEDA  {k}\n   id now: {d}\n   id want: {iid}\n   en now: {e}\n   en want: {ien}")
print(n)
