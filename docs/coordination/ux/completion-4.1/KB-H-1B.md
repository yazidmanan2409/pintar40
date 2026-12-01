# Step 1b: domain H files to copy to main

Daisy, 1 Dec 2026, for Bob. These are the authoritative and public H records on `ux-1/daisy-experience`, to copy to **the same paths on main**. Sharon's confidentiality review comes before the PR.

`main` and `ux-1/daisy-experience` share no history, so this is a file copy, not a merge.

## A. Binding rules (copy)

- `docs/coordination/ux/roadmap/TINJAUAN-AR79-PLAN.md`
- `docs/coordination/ux/completion-4.1/kata-terlarang.json`
- `docs/coordination/ux/completion-4.1/KATA-TERLARANG-CATATAN.md`
- `docs/coordination/ux/completion-4.1/KOSAKATA-RIWAYAT-DAN-PENOLAKAN.md`
- `docs/coordination/ux/completion-4.1/KEPUTUSAN-KAMU-SD.md`
- `docs/coordination/ux/completion-4.1/A3-KODE-PEMULIHAN.md`
- `docs/coordination/ux/roadmap/REFLEKSI-DESAIN-2026-11.md`
- `docs/coordination/ux/roadmap/AUDIT-79-SKRIP-PERJALANAN.md`

## B. Word records per batch (copy; they record why each word was chosen)

- `docs/coordination/ux/completion-4.1/ARA-KATA.md`, `ARB-KATA.md`, `ARC-KATA.md` (ARC is still being written; copy it at AR-C's acceptance)
- `docs/coordination/ux/completion-4.1/CI1B-KATA.md`, `D2R-KATA.md`, `Z-V2-KATA.md`, `A2-KATA-DESAIN.md`, `A2B-C2W-KATA.md`, `A2B-PERPANJANG-KATA.md`, `A2B-PILIH-KELAS-KATA.md`, `C2W-CATATAN-KATA.md`, `KATA-L1-F4.md`, `SAPU-KATA-RULING-78.md`
- `docs/coordination/ux/roadmap/CI1-KATA.md`, `CI2-KATA.md`

## C. Design system (copy; one item for Sharon)

- `docs/coordination/ux/sistem-desain/`: the whole folder, about 16 MB including fonts and render assets. The fonts are Inter, under the SIL OFL, and `OFL-Inter.txt` is in the folder, so they can be redistributed with their licence.
- **For Sharon:** the folder names the owner by first name as the decision-maker in its rulings («Yazid, 5 Oct»), in `README.md`, `01-colour.md`, `07-proposal.md`, `11-validation.md`, `design-system.json` and `components/Wordmark/README.md`. `tokens.json` also names the repository. Whether a ruling's author is named in a public record is her call. If not, the ruling should read «the owner».
- If the size is a problem, the minimum is `README.md`, `project/*.md`, `project/tokens.json`, `project/design-system.json` and `project/components/`. Assets and renders can follow.

## D. The H index page (new; copy)

- `docs/knowledge-base/H-experience.md` (updated 772c7961: links the three pages; journeys and recovery in §5)
- `docs/knowledge-base/H-KOSAKATA.md`, `H-PRINSIP.md`, `H-PERIKSA.md` (new, 772c7961)

## Not to copy: working records, not authoritative

- `completion-4.1/LANJUT-DAISY.md`, `TERIMA.md`, `KB-H-INVENTARIS.md`, `KB-H-1B.md`: logs and notes.
- `completion-4.1/USUL-KATA-TERJAGA.md`, `TINJAUAN-ACTIVE-GOVERNANCE.md`: proposals, now done or recorded elsewhere.
- `completion-4.1/alat/`: my review tools. They could go later as tooling, but they're not records.
- The October copies of `src/` on the ux branch: stale, never.

## On main, for Bob's pages (not copies)

- Put one «superseded» line at the top of `docs/product/PINTAR-DESIGN-LANGUAGE.md` and of `docs/coordination/ux/TERMINOLOGY-V1-FREEZE-PACKAGE.md`, pointing to `docs/knowledge-base/H-experience.md` §3. The words are in H-experience §3.
