# KC1 walk on f247bc16168f26ce6215f3225e7ea0761672e311 (ar79/kc1-c, PR #63), ID and EN at 1280/390/320

Harness verdict: FAILED, 2 assertions MERAH of 33 per language (31 HIJAU): L-K1B-ringkasan at 390 and 320 (8K2's class report scrolls sideways by 3px). KC1's OWN assertions are all HIJAU in ID and EN.
Script commit 46979fdf; remote head ar79/kc1-c verified at the start and end; the newest migrations (20270130120000, 20270131100000) were applied first, then the world loaded from this product's migrations.

KC1's assertions (all green, ID and EN, all three widths):
- K1-started-stays: 8K1 (started) is still on the ORIGINAL release; K1-notstarted-moves: 8K2 (not started) is on the correction release;
- K1-sesi-started / K1-sesi-notstarted: 8K1's six finished Uji Penguasaan sit on ONE release (the original), 8K2's six on ONE (the correction): no mixed cell by this path;
- K1-skor: scoring unchanged: 6 of 8K1's sittings were recalculated under the corrected key (red-first on main: 5; the sixth is the late learner, scored with the corrected key on the original test);
- K1-layar-8k1 / -8k2: both classes show their chapter figure (8K1 Pemahaman 67%, 8K2 100%), no «Lebih dari satu tes», no too-few-learners words. On main 130766d5 8K1 had no figure.
Plants (tanam/, ID 1280): bl (a mixed line written into 8K1's /bukti), ns (8K2's placement read swapped), fg (8K2's figure removed): exactly K1-layar-8k1, K1-notstarted-moves, K1-layar-8k2 went red.
Red-first on main 130766d5 was 3 red (K1-started-stays, K1-sesi-started, K1-layar-8k1): audit/79/tangkapan/130766d5/kc1-merah/.

The two red are NOT KC1's: L-K1B-ringkasan, 8K2's class report (/edukator/ringkasan) at 390 and 320: the page is 3px wider than the viewport. Measured at 320: «Bagian B» strip 261px in a 256px box, «Bagian C Kenaikan» section 291px in a 256px box.
8S's report in the same build does not overflow. KC1's diff against the AR-D3 frozen sha (a59238e5) touches no report or layout component (migrations, konfigurasi/page.tsx, the Studio key-correction page, hle.ts, soal-kontrak.ts, tests), so the overflow is in the base. What 8K2 has that 8S lacks: all six learners at 100% and a Kenaikan of 0.
Not proven: that it is pre-existing on main (the same class would need a run on a59238e5/main). Offered as an AR-H item (the 321–389 band).

Cross-school check (other school's admin sees only its own skipped class): NOT WALKED. The world holds one school (the bootstrap tenant) and no content distributed to a second school.
Limits: a class started in only part is not in the world; «started» is the assignment's.
