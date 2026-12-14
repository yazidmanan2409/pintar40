# F1 · the AR-F finding table (Bob's request, 14 Dec 18:57Z): each finding, its page and form, and the unit that closes it

Measured on main `1c3d6829`. «Located» means I found the form in the source by its words and the finding's journey; «to confirm» means the pass confirms the file at its own step 0. Units are the approved order (plan of record, 9 Dec 22:20Z): W1, **F1**, H1, K1, **M1** (sign-in and recovery screens, alone), **S1** Studio, **S2a** Konfigurasi, **S2b** Pendataan/Pimpinan/Dekan, **S3a** Mengajar, **S3b** learner and certificate pages, **S4** the rest.

| Finding | What the ledger says | Page · form (file) | Closes in | Evidence |
|---|---|---|---|---|
| **L-77** (J10-3) | the reopening form's short-message check is only the browser's bubble | `/masuk/buka-kembali` · `src/app/masuk/buka-kembali/page.tsx` (a sign-in recovery form) | **M1** (Sharon's L-76/L-78 item; she reviews before any change) | located |
| **L-84** (J6-2) | «Terima» gives no confirmation line | Studio · the AI draft's «Terima» (`studio.ai.terima`) in `src/components/studio/AsalAi.tsx` | **S1** | located |
| **L-88** (J8-1) — part a | an empty «Bagian» name is refused only by the browser | Konfigurasi · structure panel · `src/components/struktur/PanelStruktur.tsx` (fields `name="nama"`, `required`, lines ~223, ~325) | **S2a** | located |
| **L-88** — part b | the school code «A-1» is refused only by the browser | Pendataan · school code · `src/app/pendataan/page.tsx` (`BidangTeks name="kode"`, line ~131) | **S2b** | located |
| **L-88** — part c | the short reopening message | as L-77 | **M1** | located |
| **L-90** (J8-3) | old ✓ confirmations pile up | Konfigurasi · structure panel (`BarisHasil nada="ok"` lines in `PanelStruktur.tsx`) | **S2a** | to confirm |
| **L-91** (J8-4) | Kelas are added one per submission («1A, 1B, 1C» wanted) | Konfigurasi · structure panel · add-class form (`PanelStruktur.tsx`) | **S2a** (feature-shaped: Daisy's words first) | located |
| **L-120** (J5-8) | «Ubah jadwal»'s required «Alasan» is held only by the browser | Mengajar · `src/components/mengajar/UbahJadwal.tsx` (`required minLength maxLength` on `jadwal-alasan`; already a server action with `BarisHasil` for the refusal) | **S3a** for the page; **F1 proposes this one component as its «one form»** (see below) | located |
| **L-125** (J6-5) | after any refusal the rights statement comes back unticked while the source is kept | Studio · upload · `src/app/studio/unggah/page.tsx` (the statement's control is not a plain checkbox in this file; to confirm which component) | **S1** | to confirm |
| **L-130** (J8-10) | a role with no «Berlaku sampai» is held only by the browser | Konfigurasi · staff roles · `src/app/konfigurasi/staf/page.tsx` | **S2a** | located |
| **L-150** | a pass mark of 150 is held only by the browser («Value must be less than or equal to 100.») | Konfigurasi · «Batas ketuntasan» · `tetapkanBatasAction` form in `src/app/konfigurasi/page.tsx` (line ~1072) | **S2a** | located |

**Count:** M1 2 (L-77, L-88c); S1 2 (L-84, L-125); S2a 5 (L-88a, L-90, L-91, L-130, L-150); S2b 1 (L-88b); S3a 1 (L-120, with F1's component change). Nine findings, ten rows because L-88 has three parts; none is dropped.

## What F1 itself builds (the approved units table says «the shared form-error line, with one form»)
- **The foundation.** `BarisHasil` is already the announced line (alert for a refusal, status otherwise). What the nine findings lack is not the line but three behaviours around it, which F1 puts in the shared layer once: (1) the **field's own refusal line**, announced, tied to the field (`aria-describedby`, `aria-invalid`), where the field's value stays; (2) **focus** moves to the refusal (`FokusPeringatan` already does this for an alert); (3) a refusal **returns the typed values** to the form, so nothing the person entered is cleared (L-125's complaint).
- **The one form.** Every one of the nine belongs to a later pass, so no form is «owned by no pass». I propose F1's one form is **`UbahJadwal` (L-120)**: it is a self-contained component file (S3a rewrites the page around it, not the component), already a server action with `BarisHasil`, and its field rules (reason 10–300, a date) show every behaviour above. **Decision for Bob:** accept `UbahJadwal` as F1's one form, with S3a's acceptance closing the rest of its page? If not, name the form.
- **The authority is the server action** (mandatory, Bob): the rule lives in the action; the client shows what came back. F-1 (`noValidate`) is Sharon's and Z-UX's to rule.
- Out: sign-in, activation, recovery and card forms (13 files in the inventory) stay as they are until M1.

## For the plan of record (Bob records; each pass's acceptance closes its rows by name)
S1: L-84, L-125. S2a: L-88a, L-90, L-91, L-130, L-150. S2b: L-88b. S3a: L-120 (component converted in F1; page by S3a). M1: L-77, L-88c.
