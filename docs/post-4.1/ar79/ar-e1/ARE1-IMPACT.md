# AR-E · E1 · the untrue sentence, words only (ARE-K01): impact map

Status: DRAFT, before any code. Words are Daisy's (ARE-KATA, not yet received): nothing is built until they arrive and AR-D3 has merged. Read from main d6f754e4; a code reading, nothing run.

1. Objective: one sentence stops saying more than is true: the result page's «Dihitung ulang» line (`hasil.dikoreksi`). Plan of record: AUDIT-79-AR79-PLAN.md §2 the item carried from AR-A (Daisy, ARA-KATA §12), «satu soal» untrue with several corrections.
2. Key: `hasil.dikoreksi` (ID and EN) in `src/lib/hle.ts` (type union ~538, table ~4654). Current ID reads «Hasil ini dihitung ulang karena penilaian soal diperbaiki. Hasil asli tetap tersimpan.»: check against ARE-KATA whether it is already the neutral clause or still needs Daisy's text; it is the only place the sentence lives.
3. Readers of the key (two): `src/app/belajar/[tugas]/hasil/page.tsx:196` and `src/components/siklus/HasilBersertifikasi.tsx:118`. Neither builds the sentence; both read the key. Sibling keys `hasil.dikoreksi.tanda` and `.asli` are not in scope unless ARE-KATA says so.
4. No SQL, no migration, no RPC, no new key unless Daisy names one; therefore no migration-count pin moves.
5. Tests to touch: whichever static tests pin the old words (grep the old string in selftest/ before editing, as the sweep for this unit); the word-guard (`kata-terlarang`) if Daisy lists «satu soal» there; a new check that the text in hle.ts equals ARE-KATA (as ARD3-A03 does).
6. Journey/walk: the learner's result page for a recalculated result (`/belajar/[tugas]/hasil`) and the certificate result card; Z-UX's walk in ID and EN at the three widths.
7. Callers in `.github/workflows` and `scripts/`: none for words; the sensitive-scan and the verdict run as for any unit.
8. One objective, no second: words only. Not built here: any change to how a correction is computed or shown.
9. Blocked on: Daisy's ARE-KATA; AR-D3's merge (shared files: hle.ts, manifest.json, static.test.ts).
