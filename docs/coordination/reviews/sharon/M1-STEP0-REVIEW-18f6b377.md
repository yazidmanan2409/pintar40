# M1-r1 step 0 @ ar79/m1-records 18f6b3770 (draft by Second Eye, measured on K1's tip 460b0f89)

Freshness: M1-r1 current in the plan of record's last block. Read: M1-STEP0-MAP.md, `src/lib/buka-kembali.ts` at 460b0f89, and the diff 5576e3e6..460b0f89 over the tier-B paths.

**Tier B hunk list EMPTY: confirmed.** `git diff --stat 5576e3e6 460b0f89` over src/app/masuk, components/masuk, components/aktifkan, app/aktifkan, app/api/masuk, lib/buka-kembali.ts, components/bentuk, BarisHasil, SimpanIsian and TombolKirim prints nothing. M1 touches no tier-B and no tier-C file.

**Tier A (L-77, L-88c): ACCEPTED, conditions below.**
- Q1: two field codes (identity, message). Each is decided from what was typed alone, so neither says anything about an account; two lines (the range of each field) are enough.
- Q2: `noValidate` yes, as on F1's form: the server decides, the browser's own bubble goes, `required`, `minLength` and `maxLength` stay as attributes, no client pre-check.
- Q3: the door's codes are in scope; everything else of the route (the pace, the fixed wait, the origin check, the rpc call) is not.
- Q4: M1-D01 over the texts and Z-UX's walk over the markup is the right split.

**Conditions:**
1. Both new codes are decided from the typed identity and message alone, by one function (the btrim and character-count mirror of the database's first check is kept exactly), after the same fixed wait as every answer except the pace refusal, and before the pace; the two new codes cost no more or less time than the old one (M1-F01 holds the wait floor).
2. The redirect carries the code and nothing typed; no identity, no message, no length in the URL, a header, a cookie, a body or a log line (M1-F02 with the plant: the identity in the redirect, red).
3. The closed set of codes is static (M1-F03: ISIAN_IDENTITAS, ISIAN_PESAN, ISIAN, TUNGGU, GAGAL, DITOLAK; a code added turns it red); an unknown code draws the generic line.
4. `buka_kembali.terkirim` stays one text for every identity; GAGAL stays decided by the server alone, TUNGGU by the caller's address alone.
5. The field line is drawn by the field with the form foundation (aria-invalid, aria-describedby, focus once by a server-rendered autoFocus, no client state); the page stays stateless and signed-out; the page and the door response stay uncacheable as today.
6. When both fields are wrong, one field is named (the first) or both are; either way the choice is by typed input only.
7. M1-D01: before and after digest of every refusal, status and reset text of tiers A and B in ID and EN, equal after, with a plant. The M1-L01 to L03 pins stay; the family (CI2-*, L76-S01, E3B-D01, arb-masuk, S-12) stays green on the final sha.

The PR: FINAL needs ci and journeys on its frozen sha, Daisy on the two lines, Z-UX's keyboard and screen-reader walk (ID and EN, three widths), and the file list read against these conditions. No S8 (no migration).
