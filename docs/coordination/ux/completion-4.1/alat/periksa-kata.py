#!/usr/bin/env python3
"""Daisy's word check against a branch: python3 -I periksa-kata.py <hle.ts> <harapan.json>
Prints, per expected key: SAMA (both languages match), BEDA (shows what differs), BELUM (key not there yet).

How Daisy runs it (OBSERVATION, written at the 7 Dec reconciliation from the script and from use; no behaviour changed):
- <hle.ts> is the file of the branch under review, taken without switching branches:
  git fetch origin <branch> && git show origin/<branch>:src/lib/hle.ts > $SCRATCH/hle-<tag>.ts
  Never `git checkout <branch> -- <path>` inside the docs lane: it stages other branches' files there.
- <harapan.json> is {"sumber": "where the words come from", "kunci": {"<key>": ["<ID text>", "<EN text>"]}}, one per batch
  in alat/ (arc-, ard-, are-harapan.json). It is written from the KATA file BEFORE the keys exist, so the first run is red on purpose
  (BELUM and BEDA) and green means every key SAMA. Add the keys of any late amendment before the final run.
- It reads only entries written as  "key": { default: "...", en: "..." }  and compares the strings exactly, so a curly quote, a
  non-breaking space or a trailing full stop shows as BEDA with both texts printed. An entry written in another form shows as BELUM.
- It checks only the keys in the file. It does not check that no other key says the same thing, and it does not read the screen:
  the rendered words are judged separately, from the walk's words_* records and captures.
- Run it on the head the builder names as frozen, and say which head in the verdict: 13 of 13 on one head says nothing about the next."""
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
