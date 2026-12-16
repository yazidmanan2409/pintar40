# S2a · the six answers Sharon asked for before the build (a list, not a review cycle; READ-ONLY; by reading main 1dbd4144, nothing run or walked)

Rule applied (Sharon): a form CONVERTS only if its refusal discards typed text a person would retype and it has a typed field. Plus Bob's shared-layer rule: **a refusal stays where the form is** (the field when the code names one, otherwise one form-level line; never a home page or section root). Classes: **C** convert (wrapper, field line, typed text kept) · **P** in place only (no typed text: refusal said at the form, no restore) · **K** keeps its own restore mechanism today (`kembaliDenganIsian`), left as is, tested · **N** nothing to convert (GET filter, or hidden fields only).

## 1 · The 33 forms of `/konfigurasi` (`page.tsx`), then the component forms
| # | line | action | typed fields | class | reason |
|---|---|---|---|---|---|
| 1 | 859 | GET person search | `cari_orang` | N | GET: the value is in the address |
| 2 | 1072 | tetapkanBatasAction | `persen` (number), `alasan` | C | typed; L-150 (`noValidate`, the server's `PASS_MARK_INPUT_INCOMPLETE` names `persen`) |
| 3 | 1127 | GET (pindah) | – | N | GET select |
| 4 | 1157 | pindahKelasAction | `kelas` select | P | a choice, nothing typed; MOVE_INPUT_INCOMPLETE says where the form is |
| 5 | 1170 | akhiriPendaftaranAction | `keterangan` textarea (+ `alasan` select) | C | typed note |
| 6 | 1212 | tempatkanMuridAction | `kelas` select | P | a choice |
| 7 | 1243 | daftarkanKembaliAction | `alasan` text (+ `jenis`, `kelas`) | C | typed reason |
| 8 | 1297 | daftarkanPesertaAction | selects | P | choices |
| 9 | 1391 | pindahkanLaporanAksi | `langkah` text (+ `status`) | C | typed next step |
| 10 | 1432 | GET (pemeliharaan filter) | – | N | GET |
| 11 | 1493 | jadwalkanPemeliharaanAction | `pesan`, `alasan`, dates | K | `kembaliDenganIsian` already returns it in the address; only the in-place check and a test |
| 12 | 1579 | ubahPemeliharaanAction (×2 buttons) | `alasan` | C | typed reason; MULAI/other buttons keep one `alasan` field line |
| 13 | 1629 | GET (daftar) | – | N | GET |
| 14 | 1651 | perpanjangPemeliharaanAction | `alasan`, `selesai` | K | `kembaliPanjang` keeps them today |
| 15 | 1709 | tarikPengumumanAction | `alasan` | C | typed reason |
| 16 | 1730 | terbitkanPengumumanAction | `pesan` | C | typed announcement |
| 17 | 1766 | GET (henti) | – | N | GET |
| 18 | 1799 | hentikanSekarangAction | `alasan` (+ `konfirmasi`) | C, never-restore | typed reason kept; `konfirmasi` never restored |
| 19 | 1907 | aturZonaWaktuAction | selects | P | choices |
| 20 | 1968 | transferAuthorizeAction | none | N | hidden fields only |
| 21 | 1976 | transferExecuteAction | none | N | hidden fields only |
| 22 | 1983 | transferRejectAction | `reason` | C | typed reason |
| 23 | 2005 | transferTerimaAction | selects | P | choices |
| 24 | 2046 | GET (cari sekolah) | `cari_sekolah` | N | GET |
| 25 | 2057 | transferMintaAction | `reason`, `to_institution` | C | typed |
| 26 | 2085 | transferRequestAction | `reason` | C | typed |
| 27 | 2165 | perpanjangPeranAction | `alasan` (+ until) | C | typed; ROLE_RENEW_* codes name `alasan` / the date |
| 28 | 2227 | revokeRoleAction | `alasan` | C | typed |
| 29 | 2255 | grantRoleAction (confirm step) | none (`yakin` hidden) | N, never-restore | confirmation |
| 30 | 2272 | tunjukAdminPertamaAction (confirm step) | none (`yakin` hidden) | N, never-restore | confirmation |
| 31 | 2283 | tunjukAdminPertamaAction | `valid_until` date (+ person select) | C | L-130 (`noValidate`; ROLE_INPUT_INCOMPLETE names the date) |
| 32 | 2302 | grantRoleAction | `valid_until` date (+ selects) | C | L-130 |
| 33 | 2497 | saveReportTemplateAction | selects | P | choices |

Count: **C 15** (2, 5, 7, 9, 12, 15, 16, 18, 22, 25, 26, 27, 28, 31, 32) · **K 2** (11, 14) · **P 6** (4, 6, 8, 19, 23, 33) · **N 10** (1, 3, 10, 13, 17, 20, 21, 24, 29, 30). The release-move finding (empty target → /studio) is Studio's, S2a's first item. This session reads Konfigurasi's own «required choice → section home» cases: `kembali(…, dari)`/`kembali(…, null)` in `pindahKelasAction`/`tempatkanMuridAction` (lines 311, 334) go to the section by `alamatBagian` with a code and an anchor: **in place**; no case found that sends to a home page (the S2a table re-checks each action when built).

**Component forms** (not in the 33): `PanelStruktur` (add Bagian/Tingkat/Kelas, rename, remove; client `useActionState`, `required`/`maxLength` only: L-88a, L-90, L-91) · C, lifts onto the wrapper; `KenaikanKelas` (`terapkanKenaikanAksi`, `tinjauKenaikanAksi`: choices + a note, to be read) · P unless a typed note · staf `ubahPeranAksi` (alasan), `akhiriTugasAksi` (alasan) · C · `putuskanKesempatanAksi` (alasan?) · C if typed · `putuskanTinjauanAksi` · C if typed · `FormTerbitUlang`, `FormCabut` (`/api/sertifikat/ganti`, certificate journey, **S3b reads the replacement**) · **question: S2a or S3b?** · `AkunPlatform`, `PemulihanPin`, `FormEmailUji` · **no storage at all** (your ruling; PIN, recovery and an address); in place only.

## 2 · The shared wrapper
`FormStudio` and its field components move to **`src/components/bentuk/`** (the folder of `useBentuk` already): `FormAksi.tsx` with `TeksAksi`, `PilihAksi`, `RadioAksi`, `CentangAksi` (same props: `aksi`, `awalan`, `hasil`, `id`, `className`, `data`, children; `hasil = {bidang, kalimat} | null`). **One commit** moves the files and changes Studio's imports and nothing else (all S1 tests green, S1-F03 renders the same markup). Konfigurasi converts after, one concern per commit.

## 3 · Never-restore
A **name list in `src/lib/isian.ts`** (`TIDAK_DIPULIHKAN`: `konfirmasi`, `konfirmasi_admin`, `yakin`, the maintenance-stop phrase field, `pin`, `password`) honoured at BOTH ends: `SimpanIsian` never saves a listed name and `pulihkanIsian` never puts one back. Test: (a) static, over every `<input|select|textarea>` name in src/app and src/components: any name matching `/konfirm|yakin|pin|sandi|password|kode_?masuk/i` must be in the list, and any converted form with a checkbox of confirmation that is not listed is red; (b) executed, on `isian.ts` with a fake store (as S1-I01): a form saved with a listed field and restored: the field is absent; plants: remove a name from the list, restore without the filter.

## 4 · The per-form table's columns (one table in the PR, by section)
form · line · handler · typed fields (kind) · hidden fields · closed-list selects · codes (each: names one field? which) · pre-checks (closed choices / required, typed input alone) · kept today (none / `kembaliDenganIsian` / client state) · class (C/P/K/N) · never-restore fields · tests that read it · walk (1280, 390). Same shape as S1's table.

## 5 · The EN sweep
Method as S1's: **S1-L01's one scanner** extended to every file below; measured BEFORE the freeze: (a) count of `s(`/`sl(` uses that bypass the page `locale` (today 166 + 182 stated; target 0 and the `MASIH_ADA` entry removed); (b) each section rendered at `pintar-lang=en` with the transfers fixture and scanned against `hle.ts` Indonesian defaults (no Indonesian-only string where an EN key exists). Files: `konfigurasi/page.tsx`, `[bagian]/page.tsx`, `catatan-masuk`, `email-uji`, `keamanan`, `kesempatan`, `sertifikat`, `staf` (pages + actions), `actions.ts`, `kenaikan-aksi.ts`, components `konfigurasi/*`, `struktur/PanelStruktur`, `kenaikan/KenaikanKelas`, `AkunPlatform`, `PemulihanPin`, `FormEmailUji`, `DaftarAntrean`; `evaluasi/page.tsx:8` stays S4's unless you rule otherwise (open question from the step-0 map).

## 6 · The fixture
(a) **Pindahkan**: a Studio course with one assignment whose release can move and one other released release in its cycle (the seeded Studio accounts have none: S1's C01 hit this; I will name the seed addition and keep it in the S2a test fixture, not the product); (b) **language pair**: one account, one school; the same session read once with `pintar-lang=id` and once with `en`; the test proves data, permissions and operations identical across the two (same rows, same refusal codes, same allowed actions) and only the words differ. The transfers section carries a transfer whose free-text reason is Indonesian while the cookie is `en`.

**Open for you:** (i) FormTerbitUlang/FormCabut: S2a or S3b? (ii) class K forms: leave their own mechanism (my proposal) or move onto the wrapper? (iii) the never-restore name list as above?

## Superseding item 3 (Sharon's restore rule, relayed by Bob 20:47Z, word for word)
«A refused form restores ONLY eligible fields. Eligibility is declared per field and the default is NOT eligible. A test fails on any named field of any form that is not classified as eligible or never-restore (so a forgotten field is cleared, not restored). Never restored, whatever the form: destructive confirmations (a typed phrase, a confirm box), passwords and one-time codes, sensitive recovery inputs (a person's PINTAR ID or other identifier typed in a recovery or lookup form), files, buttons.»
So the name list of item 3 becomes a per-field classification (eligible / never-restore; default not eligible) and the static test is: every named field of every form is classified, else red. With «a refusal stays where the form is» (same-address refusal screen for not-found and not-allowed alike; the redirect carries only the code, the field from the closed list and the existing row id) and no browser validation on a noValidate form. **S2a's FIRST commit lifts the wrapper into the shared layer AND classifies Studio's fields**, so Studio's behaviour is unchanged and the test covers it.

## Sharon's rulings on the three questions (20:58Z, her record 3595c05f) and the «typed text in an address» check
(i) FormTerbitUlang / FormCabut: NOT S2a (its own unit, S3b; her field-by-field review first). S2a stays inside /konfigurasi. (ii) Class K does NOT keep its own mechanism: jadwalkanPemeliharaan, perpanjangPemeliharaan and umumkan (terbitkanPengumuman) move onto the wrapper; `kembaliDenganIsian` and its page read-back go; a test is red if any redirect built in konfigurasi carries a free-text value. (iii) The restore rule is her allow-list (eligibility per field, default NOT eligible; a test fails on any input name in app and components that is not classified); my name list is the SECOND net (deny list honoured at save AND restore; a field declared eligible that matches it is red).

**Re-check of «kept today» for typed text in an address (by reading main 1dbd4144):**
- FAULT, confirmed: `kembaliDenganIsian` (actions.ts:41) puts `pm_pesan`, `pm_alasan`, `pp_alasan`, `pu_pesan` (each up to 500 characters) and dates into the redirect address: forms 11, 14 and 16 (jadwalkan, perpanjang, terbitkanPengumuman via `kembaliUmumkan`).
- To confirm in the table when built (each at its own line): `grantRoleAction`/`tunjukAdminPertamaAction` confirm step puts a person id, a scope id and the typed `valid_until` DATE in the address (`angkat`, `lingkup`, `sampai`; a closed date shape, ids; not free text, but the rule says «no typed value in any address»: ask Sharon whether a date counts); `kenaikan-aksi.ts` `ke()` carries `kn_d` (decisions as closed codes via `kodekan`, to read) and ids; `staf/actions.ts` `kembali(…, sisa)` merges a free `sisa` record: its callers to read; `kesempatan`, `sertifikat`, `pindah*`, `tempatkan`, `akhiri`, `kembali`, `peserta`, `ketuntasan` carry codes, ids and the section only (read).
- S1 forms (Studio) already satisfy the rule.
