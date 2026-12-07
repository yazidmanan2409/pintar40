# AR-D3 · build note (O1: a chapter figure never combines the results of more than one test)

Branch ar79/ar-d3, from main 18e238b9. Migration 20270130120000. Bounds: the owner's of 17:40Z (O1 only; every other manifestation is recorded in ARD3-SWEEP.md, none built).

## What changed
| Where | Change |
|---|---|
| calc_class_chapter_mastery | a chapter row at or above the minimum, standing on more than one definition: mean_mastery null, `withheld: 'definitions'`. A row on one definition has no new key (byte-identical) |
| calc_class_comprehension (Pemahaman) | pools every chapter, so one mixed chapter withholds the whole figure: `withheld {reason 'definitions', chapters n}`; `subgroup` is still decided first |
| calc_class_net_gain (Kenaikan) | a pair is always a pre and a post definition, so the rule is one pre and one post definition per chapter cell; withheld whole, same reason as Pemahaman |
| all three | restated from the latest definitions (20270111100000); ad-hoc sittings (is_ad_hoc) reach no cell; revoked from public, anon, authenticated and service_role, with a DO assert (aclexplode for PUBLIC) |
| metric_evaluate | not restated: it already passes any withheld object through as «dilindungi» |
| KartuKetiadaan | a 'definitions' withheld figure says «Lebih dari satu tes…» (key laporan.metrik.beberapa_tes), counts no learners |
| KomposisiKelas | a mixed chapter row reads «Lebih dari satu tes» (AR-D2's own key kisi.tes.banyak) |

CATALOGUE: unchanged (D-060(c)). Sample is unchanged (people who sat).

## Tests (red first; red on main, green with the migration)
ARD3-D01..D07 (selftest/ard3-db.test.ts, a rolled-back world, plants as text replacements in the deparsed function), ARD3-A01..A03 (selftest/ard3-app.test.ts, rendered). On main 18e238b9 D01, D02, D04, D05, D06 fail on the behaviour (a mixed chapter shows a mean of 1; Pemahaman and Kenaikan draw a figure; an ad-hoc sitting joins the chapter); D03 (single test byte-identical) and D07 (grants) pass there too, as guards. The migration-count pins in experience.test.ts move to 326.

## Open, for Sharon and the owner
1. **Words are provisional.** laporan.metrik.beberapa_tes has my wording in AR-D2's words; Daisy owns it. I could not reach her directly.
2. **kenaikan_awal_akhir** (the before → after pair behind Kenaikan, 20270103100000/M0111:1160-1221) is a client RPC that returns means over the same pairs and has no definitions check of its own. The page draws it only when Kenaikan is ok, so no page shows it for a mixed class; the RPC itself, called directly, still returns the means. Same root cause, AR-D2's rule, but it is a different function: I have NOT changed it. Sharon to say whether it joins AR-D3.
3. institution.net_gain (the same pairing at school level) is the same family and is not changed either (sweep row 5).
4. Staging S8 expectation: chapter figures, Pemahaman and Kenaikan are unchanged, because staging has no chapter on more than one POST_TEST definition (not verified for pre definitions; the AFTER read will show it).

## Evidence still to come
The full preflight and the push of the final candidate wait for the safeguard PR (#59) to merge, then main merged in.
