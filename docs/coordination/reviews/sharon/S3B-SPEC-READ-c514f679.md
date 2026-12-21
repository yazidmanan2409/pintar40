# S3b specification · read at c514f679 · NOT FINAL

Unit @ sha: docs/post-4.1/S3B-SPEC.md on claude/s3b-spec @ c514f679b98405942052cfca561cbc4e97a3f603 (main 0f70da9d2). Read 2026-12-21, git only (docs and the code the rulings touch).

## Rulings asked by Pete
1. **O-2 (certificate number on each learner-list row): LATER, not S3b.** The number is `<holder's PINTAR ID>/<sequence>` (migration 20261201100000), i.e. the account identifier; it is deliberately absent from the public check (`verify_certificate` returns no number). The list page says in its own header that nothing there renders a number, link or QR («a list is a way to choose one, not a way to present one»), and it holds its read to ten columns (Q-11, UX1-S1-CERT-COLS-01). O-2 would widen both for an optional label, on a screen browsed on shared computers. If the owner wants it later: own commit, own rows only, the existing column test restated with a reason, the number never in a URL, link text, title or the copy-link, and a print test.
2. **The two forms (FormCabut, FormTerbitUlang): field review PASSES with conditions.** Today: FormCabut posts a hidden `sertifikat` id and `alasan` (required, max 500) to a server action; FormTerbitUlang posts a hidden `sertifikat` id and `alasan` (required, 10 to 300) by POST to `/api/sertifikat/ganti`. Conditions for the move onto the shared wrapper: same method and target, same two fields and limits, no field in a URL, the two-step danger confirmation kept, typed value back on refusal, the reason never echoed to logs or other readers; authority stays with the database (the hidden id is the client's word, not a permission). S3B-U07 asserts all of these. `/verifikasi/[token]` is not named: unchanged.
3. K1 «Anda» places listed and held by a test: agreed.

## Findings on 0a (BLOCKERS for a spec FINAL)
- **S3B-S1 · the PD audience is not a dimension.** The pages that name the person must also be read for a professional-learning participant (the word «peserta», never «murid»; the adult register, never «kamu»; no «kelas» claim where the member kind has none). Add a column «audience» to 0a (school learner, primary / secondary; PD participant) for every page and every new learner-naming key (block 05's words and the tally sentence included), a rule that a new key has both forms or says why not, and a test S3B-U12: each page that names the person rendered for a PD participant, ID and EN, no «murid» and no «kamu», with a plant. (This is the S3a lesson, RB1-C2.)
- **S3B-S2 · U05 reader (ii) is not decided.** «The context chooser (307) or an empty own page» must be one exact answer per page, stated in 0a (the guard column), and compared with a nonexistent id's answer where the page has an id.

## Verdict
Spec content **NOT FINAL** at c514f679; S1 and S2 are the whole list. After the next head: one read, then FINAL.
