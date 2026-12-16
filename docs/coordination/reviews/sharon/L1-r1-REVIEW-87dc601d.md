# L1 · PR #94 · review of 87dc601db5e82a30df4e1ea38dce19db500e7605 (base = main 1dbd4144)

Read by Sharon, 16 Dec 2026, given 20:38Z (clock read). Read-only, on the exact head. NOT a FINAL: ci 49897860018 and journeys 49898945213 were in progress at the read.

## Read and found sound
- Diff: 17 files; none under supabase/, .github/, src/lib/supabase; preflight.sh and ci.yml untouched; base = main.
- 18 failure-log sites converted (aktivasi 2, konfigurasi 3 incl. page, kenaikan 1, kesempatan 1, lapor 2, mengajar 4, pengerjaan 2, pemeliharaan 2, struktur 1): matches my independent list. Eight carry no reference (kesempatan, lapor move, sediakan, akhiri, atur, jadwal, pemeliharaan x2): my earlier count of six was short; eight is right.
- Per class the line still diagnoses: label (with closed mode for activation), reference where there is one, function, code, constraint name, detail only as a closed token, Auth status / code / class name only in closed shapes; message, hint, stack, bare object, address never.
- DETAIL token risk walked: migrations use literal tokens or `detail = p_code` from an internal parameter; check/unique/FK DETAILs («Failing row contains», «Key (..)=(..)») cannot match the closed shape.
- No other log in src carries .message/.details/.hint/.stack; the one throw built from a message is the engine's, allow-listed as «L2: thrown messages», and L1-N01 is red on a log of a message in that file, on a new throwing file, and when the listed line is gone.

## Findings
- **L1-R1 (required, text only):** selftest/manifest.json «proves» for L1-N01 says «the allow-list of exceptions is empty and the test is red if it is not». The test, PENGECUALIAN and its header hold exactly ONE entry. A record of a security check must say what it checks: correct the manifest line to the one entry (and that it can only shrink). Moves the head: ci and journeys on 87dc601d lapse.
- **L1-R2 (named limit, no change):** the bare-object rule (S1's PESAN_DB) matches the names error, e, err only. Today no console call in src passes another bare error name (scanned), but a new `console.error("x", created)` would pass L1-N01. Carried to the guard unit; not a block.

## Status
Content: MET except L1-R1. FINAL needs: the corrected head, ci complete (19 jobs, conclusions from the API, all new ids PASS, manifest = main + three new ids), journeys from the branch with RELEASE_SHA = the head, my six conditions on that head.
