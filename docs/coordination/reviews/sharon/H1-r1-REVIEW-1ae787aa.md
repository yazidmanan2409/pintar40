# H1-r1 @ 1ae787aa (ar79/h1-layout; base f0831aa1 = main): content review

Freshness: last ACTIVE REVISIONS block of the plan of record (K1-r5, 01:51Z) leaves H1 at H1-r1; read before and after. Diff f0831aa1..1ae787aa: 27 files (836 insertions, 34 deletions): 12 selftest files, 8 CSS/TSX/TS in src, hle.ts (+13), a new lib file. This is the content verdict; it is not FINAL.

**Condition 1, L-01 opt-in: MET.** `:where(p, li, small, .pin-meta, .pin-hint, .pin-msg):not(:is(nav, header, footer, [role=navigation], [role=tablist], .pin-auth, .pin-masuk) *) a:not([class])`: unclassed links in prose only, not a flip of the global `a`; zero specificity so every class rule stays in charge. `.pin-auth` or `.pin-masuk` is on masuk, masuk/lupa, masuk/buka-kembali, aktifkan, auth/callback, terkunci, perangkat, pemeliharaan and id/[pintarId], so M1's screens are excluded. Evidence still owed: the computed-style digest for chrome, session strip, buttons, rows, pills, tabs, breadcrumb and brand (Z-UX's after-walk against 401612fe; H1-tautan plants are in the PR).

**Condition 2, cache and auth guard: MET on the file list.** No changed path is proxy.ts, next.config.ts, src/app/api/**, src/lib/supabase/**, a route or server-action file, or _jawab.ts or an importer. The diff of src contains no line matching cache-control, no-store, headers(, cookies(, vary, revalidate, dynamic or force-. layout.tsx: `generateMetadata` calls `currentLocale()`, which the layout component already calls in the same request; no new read of a header. H1-G01 (h1-pagar) is the structural guard and has plants.

**Condition 3, session chrome: MET.** Only `.pin-sesi-keluar`'s border token changed (--line-strong to --line-control, 1.6:1 to 3.4:1); no markup. Sign-out, sign-out-everywhere and device-lock controls are untouched. H1-K03 plants (old token, a weaker later override, a washed-out value). Owed: the Z-UX reachability check at 320, 390 and 1280.

**Condition 4, accessible names never reveal correctness: MET.** The new strings say a position only («Soal i dari n», «Pelajaran i dari n, halaman p dari q»); the pretest dots became aria-hidden with one hidden position line; the lesson line is `role=status` polite and carries counts only; the `accepted` state stays in a visual class on a hidden element. No key, result or correctness word enters a name.

**Condition 5, generateMetadata: MET in code, digest owed.** The template is `%s · {app.name}` with the locale from the page's cookie; app.name is the same word in both languages, so no title changes. MASIH_ADA's layout entry is removed in this PR (arc-lokal diff shows only that line). Owed: the per-route title digest before and after (H1-JUDUL runs both languages; the plan's digest of routes is Z-UX or Second Eye's).

**The five restated predicates, read as restatements:**
- B5B-NAMA-K01: from «dots carry role=img with a name» to «dots hidden and the position said once in a hidden line». Same purpose (the position is available), tighter on the markup (the regex requires aria-hidden dots and the pin-sr line). Accepted.
- J614-K01: «Page 1/2» to «Page 1 of 2» (both languages); same assertions on the language of the counter. Accepted.
- UX2-JUDUL-01: now matches the template in generateMetadata and the locale-dependent `nama`; the per-route title assertions below it are unchanged. Accepted.
- D2R-C05: the paragraph search tolerates the extra class; the position check (the paragraph directly after the verdict block) is unchanged. Accepted.
- DAISY-05-STRUKTUR-01: the row boundary is the first bare `<div>` after the row's name, where the wrapper was. Accepted; it stays correct only while no bare `<div>` sits inside a row before its result wrapper, which the render of every row in the test would show as a truncated slice.

**One structural note for L-06:** removing `aria-live` from the two wrappers in PanelStruktur relies on BarisHasil's own role (`status` or `alert`, confirmed in BarisHasil.tsx line 47), so a result is announced once. H1-L06 holds that with three plants.

**FINAL needs, on the frozen sha:** the sha final on S2 PASS (Second Eye says «sha final on PASS»; a later head voids this verdict for the changed files only if the diff shows more than test lines); ci and journeys concluded from the API with RELEASE_SHA in the journeys log; Z-UX's after-walk per surface with the computed-style digest and the reachability check; Daisy's pass on the new strings; the static gate, quoted from its last line (Second Eye: 724 passed, 8 failed, the usual 8).
