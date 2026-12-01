# AR-B words: confidentiality boundaries (Daisy, 30 Nov 2026)

> **What holds now:**
> - **Words before code** for AR-B, from the builder's (stream A) read-only walk of main `a72203d8` (05:46Z). The build waits for Sharon's pre-build PASS. **Where a line touches a boundary, Sharon's binding wins** and these words fit inside it.
> - **«Unchanged»** means the existing key stays word for word. **«New»** gives ID and EN.
> - **Name conventions (AR-G §2):**
>   - «kartu kelas» = **class card**;
>   - «murid» = student;
>   - page names in EN as the EN UI shows them: «Peran & akses» = **Roles & access**, «Akun saya» = **My account**.

## L-113 · a learner reaches «Akun saya» · required

- **The link, not the fallback:** the promise («ubah nanti di Akun saya») is kept by giving learners the way there. It is the setting that protects them on a lab computer, so a softened promise would be the weaker fix.
- **Words: none new.** It reuses `sesi.akun`: «Akun saya» / «My account».
- **Where:** the learner's session strip, beside «Bukan akun Anda? · Keluar». That is where the staff menu sits, and where a learner looks for anything about their own account.
  - **Not a nav tab:** Belajar and Sertifikat are the learner's work. The account isn't.
  - **At 320** it shares the row. AR-H's learner-bar check (REFLEKSI, the 320 note) covers it.
  - «Bukan akun Anda? · Keluar» must stay in plain sight.
- **The block itself:** `akun.perangkat.*` is **unchanged**. It already reads right for a learner.

## L-116 · /perangkat opened from «Akun saya» · required

- New `perangkat.lede.dari_akun`, used when `tujuan=/akun`:
  - ID: «PINTAR menjaga akun Anda sesuai komputer yang Anda pakai.»
  - EN: «PINTAR looks after your account to suit the computer you use.»
- It is the first sentence of `perangkat.lede` alone. Its own key keeps the two from drifting apart.
- `perangkat.lede` is **unchanged** for the first-time question.

## L-115 · «Minta akun dibuka kembali» · no words

- J10-6 meant /buka-kembali: the page's title wasn't recognisable as its heading.
- **It is already an `<h1>`** (buka-kembali/page.tsx:33), so style it as the page's h1. On /akun, the h3 inside its section is right. No word change.
- The cramped /terkunci and /perangkat layouts are the visual pass (AR-H), not words.

## L-117 · three wrong PINs (optional; Sharon confirms it reveals nothing)

- New `kunci.berakhir.pin`, shown only when the lock ended because the PIN failed three times:
  - ID: «PIN tidak cocok tiga kali, jadi sesi di komputer ini diakhiri. Masuk lagi untuk melanjutkan.»
  - EN: «The PIN didn't match three times, so the session on this computer was ended. Sign in again to continue.»
- **It reveals nothing:** the person at the screen typed the three PINs themselves.
- `kunci.berakhir` is **unchanged** for the 60-minute end.

## L-142 · a PIN shown once, on the sheet only · required

| Key | ID | EN |
|---|---|---|
| New `aktivasi.kartu_dibuat.baris` (the per-person row after a card is made, no PIN) | «Kartu dibuat · PIN-nya ada di lembar kartu.» | «Card made · the PIN is on the card sheet.» |
| New `aktivasi.lembar.sekali` (the card sheet's own line, above the cards) | «PIN hanya ditampilkan sekali, di lembar ini. Cetak lembar ini atau catat PIN-nya sekarang.» | «The PINs are shown only once, on this sheet. Print the sheet or write the PINs down now.» |
| New `aktivasi.kelas.semua_berkartu` (the count once it refreshes and none is left) | «Semua murid di kelas ini sudah punya kartu.» | «Every student in this class now has a card.» |

- `aktivasi.kartu_dibuat` («Kartu dibuat. Catat sekarang — PIN hanya ditampilkan sekali:») **leaves the row**. Its warning moves to the sheet, as `aktivasi.lembar.sekali`.
- **The partial counts** («(3 murid belum punya akun)», «3 orang menunggu akun») keep their words and refresh their numbers.
- **The words must never imply the PIN can be shown again.** None of these lines does. On a reload or Back, the sheet isn't re-shown (Sharon B2), so `aktivasi.lembar.sekali` stays true.

## L-134 · an overridden sitting, as the teacher sees it · required

The teacher learns only counts, «not countable» and the ordinary next step: never why, who, or that an integrity review happened (Sharon B3).

| Key | Decision | ID | EN |
|---|---|---|---|
| `mengajar.murid1.tujuan_belum_uji` | **Changed** | «Belum ada Uji Penguasaan yang dapat dihitung dari murid ini di kelas ini.» | «This student has no Mastery Check that can be counted in this class yet.» |
| `mengajar.cepat.hasil.belum` | **Changed** (a class with hand-ins, none countable, made «setelah ada yang mengumpulkan» false) | «Belum ada nilai yang dapat dihitung. Rata-rata nilai kelas muncul di sini setelah ada.» | «No score that can be counted yet. The class average appears here once there is one.» |
| `mengajar.cepat.hasil.nilai_belum` | **Unchanged** for a row with no hand-in | «Belum ada nilai» | «No score yet» |
| `mengajar.murid1.hasil_kosong` | **Unchanged**: «hasil resmi» is true and gives no reason | — | — |
| New `mengajar.baris.tidak_dihitung` (the per-row state, Tugas and Uji Cepat) | **New** | «Tidak dapat dihitung» | «Can't be counted» |
| New `mengajar.murid1.tidak_dihitung.lanjut` (under the objectives, when a sitting isn't countable) | **New** | «Bila perlu, murid dapat mengerjakan ulang Uji Penguasaan dengan persetujuan seperti biasa.» | «If needed, the student can retake the Mastery Check with the usual approval.» |

- **`atur.keadaan.tidak_dihitung` is not reused.** «Diakhiri guru» would name a cause, and a false one. The builder is right.
- «Sudah mengumpulkan» stays: it is true, and with the lines above it no longer contradicts the objectives.

## L-127 · intake duplicates (my J8 words, with Sharon's B5) · the keys are final

**The keys are final as worded in TEMUAN-J8 §«J8-7 (L-127)»**, with Sharon's confirmation that the same name with neither NIS nor birth date is a possible duplicate. These are the keys:

| Key | ID | EN |
|---|---|---|
| New `pendataan.kolom.nis` + `.arti` | «NIS (opsional)» · «Dipakai untuk membedakan murid yang namanya sama. Hanya terlihat oleh petugas pendataan dan admin sekolah ini.» | «NIS (optional)» · «Used to tell apart students with the same name. Visible only to this school's intake and admin staff.» |
| New `pendataan.kolom.lahir` + `.arti` | «Tanggal lahir (opsional)» · «Dipakai untuk membedakan murid yang namanya sama bila tidak ada NIS. Tulis seperti 2019-03-14.» | «Birth date (optional)» · «Used to tell apart students with the same name when there's no NIS. Write it like 2019-03-14.» |
| `pendataan.masalah.ganda` (**changed**: the same NIS only, naming both rows) | «Baris {a} dan {b}: NIS {nis} tertulis dua kali. Satu NIS untuk satu murid: hapus salah satu baris, atau perbaiki NIS-nya.» | «Rows {a} and {b}: NIS {nis} appears twice. One NIS per student: remove one row, or correct the NIS.» |
| New `pendataan.masalah.sama_persis` (every mapped column the same) | «Baris {a} dan {b}: {nama} tertulis dua kali dengan data yang sama. Hapus salah satunya.» | «Rows {a} and {b}: {nama} is listed twice with the same data. Remove one.» |
| New `pendataan.mungkin_ganda.lahir` | «Baris {a} dan {b}: nama dan tanggal lahirnya sama ({nama}, {tanggal}). Mungkin orang yang sama tertulis dua kali.» | «Rows {a} and {b} have the same name and birth date ({nama}, {tanggal}). The same person may be listed twice.» |
| New `pendataan.mungkin_ganda.tanpa` | «Baris {a} dan {b}: namanya sama ({nama}), dan tidak ada NIS atau tanggal lahir untuk membedakannya.» | «Rows {a} and {b} have the same name ({nama}), with no NIS or birth date to tell them apart.» |
| New `pendataan.mungkin_ganda.berbeda` | «Dua orang berbeda» | «Two different people» |
| New `pendataan.mungkin_ganda.sama` | «Orang yang sama: hapus baris {b}» | «The same person: remove row {b}» |
| New `pendataan.mungkin_ganda.dicatat` | «Pilihan ini dicatat.» | «This choice is recorded.» |
| New `pendataan.mungkin_ganda.sisa` (above «Ya, catat orang-orang ini», which is held until it is 0) | «{n} pasangan nama sama belum dipilih.» | «{n} same-name pairs still need a choice.» |
| New `pendataan.mungkin_ganda.dikonfirmasi` (in the approval list) | «· dikonfirmasi berbeda» | «· confirmed different» |

- **«Orang yang sama: hapus baris {b}» removes only that import row** (Sharon B5 (4)). It never merges records. The words say «hapus baris», not «gabungkan».
- `pendataan.periksa.perbaiki` is **unchanged**. It is still true for a refused list.
- `pendataan.nomor.arti` and `aktivasi.tunggu.cari_arti` are **unchanged**. «Berbeda dari PINTAR ID dan NIS/NISN» stays true, and they are shown only to staff who may see NIS.
- **Row numbers** follow J8-8: «Baris 2 (di spreadsheet: baris 3)».
- **NIS appears nowhere else** (B5 (3)).

## L-151 · names · required

| Key | ID | EN |
|---|---|---|
| `pendataan.masalah.nama` | **unchanged** | — |
| New `pendataan.masalah.nama_karakter` (**refused**) | «Baris {a}: nama berisi karakter yang tidak terlihat atau karakter kendali. Ketik ulang namanya di berkas.» | «Row {a}: the name contains invisible or control characters. Retype the name in the file.» |
| New `pendataan.periksa_nama` (a **flag**, for digits or markup) | «Baris {a}: nama «{nama}» berisi angka atau tanda yang jarang ada pada nama. Bila memang benar, pilih «Nama ini benar»; bila tidak, perbaiki di berkas.» | «Row {a}: the name «{nama}» contains digits or symbols that names rarely have. If it is right, choose «This name is right»; if not, correct it in the file.» |
| New `pendataan.periksa_nama.benar` | «Nama ini benar» | «This name is right» |
| New `pendataan.periksa_nama.sisa` (with the pairs; «Catat» is held until both are 0) | «{n} nama yang ditandai belum diperiksa.» | «{n} flagged names still need a check.» |

- **`{nama}` is shown encoded.** «Citra 123 <b>» shows its «<b>» as text.

## L-154, L-155 · staff never get a class card · EN confirmed

**Changing:**

| Key | Decision | ID | EN |
|---|---|---|---|
| `aktivasi.dengan_kartu` | Never offered to staff. **EN corrected** to the word list's «class card» | «Buat kartu kelas» (unchanged) | «Make a class card» (was «Make a classroom card») |
| `aktivasi.kelas.banyak.staf` | **Changed**: staff-kind now includes people with no role yet | «{n} guru atau staf» | «{n} teachers or staff» |
| `config.menunggu.alasan.kartu` | **Changed**: staff are no longer among them | «murid: buat kartu kelas di Aktivasi, untuk satu kelas atau beberapa kelas sekaligus.» | «students: make class cards in Aktivasi, for one class or several at once.» |
| `config.menunggu.alasan.email` | **Changed**: by kind, not by role | «guru dan staf: aktifkan dengan email di Aktivasi; kartu kelas hanya untuk murid. Orangnya lalu meminta sendiri kode aktivasinya.» | «teachers and staff: activate them with email in Aktivasi; class cards are for students only. The person then asks for their own activation code.» |
| `config.persiapan.murid.tanpa_kelas`, `config.menunggu.tanpa_kelas` | **Unchanged**: they now count students only, which makes them true | — | — |
| `pendataan.pratinjau.peran` | **Unchanged** label. Its value under the tick is the new summary line below | — | — |
| `role.STUDENT` | **Unchanged**. The summary uses the new staff line under the tick, never «Murid» | — | — |
| `pendataan.peta.tanpa_kelas_ya` | ID unchanged; **EN corrected** to the page's EN name | — | «This is a list of teachers or staff: record them without a class. Their role is given afterwards in Roles & access.» |

**New (my J8 words; the EN confirmed here):**

| Key | ID | EN |
|---|---|---|
| `pendataan.pratinjau.staf` | «Guru atau staf (tanpa kelas) · {n}» | «Teacher or staff (no class) · {n}» |
| `pendataan.pratinjau.staf_satu` | «Guru atau staf» | «Teacher or staff» |
| `pendataan.staf.sebelum` (above «Ya, catat orang-orang ini») | «Orang-orang ini dicatat tanpa kelas dan tanpa peran. Perannya Anda berikan sesudahnya di Peran & akses; akunnya diaktifkan dengan email.» | «These people are recorded without a class and without a role. You give their role afterwards in Roles & access; their account is activated by email.» |
| `pendataan.staf.selesai` | «✓ {n} guru atau staf tercatat di sekolah ini. Langkah berikutnya: berikan perannya di Peran & akses.» (or without «✓» if the component draws one, ARA §14's rule) | «✓ {n} teachers or staff recorded at this school. Next: give their role in Roles & access.» |
| `aktivasi.staf.tanpa_peran` | «{nama} · guru atau staf · belum punya peran. Akunnya dapat diaktifkan dengan email sekarang; perannya diberikan di Peran & akses.» + «Aktifkan dengan email» + «Buka Peran & akses» | «{nama} · teacher or staff · no role yet. The account can be activated with email now; the role is given in Roles & access.» + «Activate with email» + «Open Roles & access» |
| `aktivasi.staf.peran_berakhir` | «{nama} · guru atau staf · perannya berakhir {tanggal}. Perpanjang perannya di Peran & akses.» + «Perpanjang peran» | «{nama} · teacher or staff · their role ended on {tanggal}. Renew it in Roles & access.» + «Renew the role» |
| `config.persiapan.staf_tanpa_peran` + action | «Guru dan staf yang belum punya peran · {n}» + «Berikan peran di Peran & akses» | «Teachers and staff without a role · {n}» + «Give roles in Roles & access» |

- **Email activation before a role** is answered: Sharon allows it (25 Nov 00:44, my 00:45 adjustment; B7 restates it). These words assume it.
- **A lapsed role** keeps email sign-in with no capability (B7). «Perpanjang peran» is the only action. A class card is never offered.

## L-76 · PIN recovery · EN

- ID (Sharon's): «Bila PIN Anda baru diatur ulang oleh sekolah, pulihkan lewat email atau tanyakan kepada admin sekolah.»
- **EN:** «If your school has recently reset your PIN, recover your account by email or ask your school administrator.»
- It is shown on **every** PIN-recovery refusal, never conditioned (B9). Its words are conditional on the reader («Bila …»), never on the account.

## L-99 · the maintenance warning for learners · required

- **With a sitting under way:** `pemeliharaan.pita.asesmen`, **as the builder proposes**. It never says keluar.
- **With no sitting**, new `pemeliharaan.pita.murid`:
  - ID: «Selesaikan yang sedang Anda kerjakan sebelum pemeliharaan dimulai. Pekerjaan yang sudah tersimpan tetap aman.»
  - EN: «Finish what you're doing before maintenance begins. Work that's already saved stays safe.»
- `pemeliharaan.pita.biasa` («… dan keluar …») stays **for staff only**.
- **The rule:** no learner line, in any maintenance state, says «keluar» or «sign out».

## No words

L-112, L-114, L-160, L-147, L-126, L-75 (withdrawn), as the builder lists. L-115 is the h1 styling (above).

## Out of AR-B, noted only

`config.menunggu.tanpa_kelas`'s EN says «under Pindah kelas», leaving the section name in ID. The EN page name is «Move a student to another class». **For AR-G**, not here.

## Addendum · L-147's sibling emails (builder 05:57Z; Bob placed them in AR-B at 05:54Z)

### Which language each email is sent in: the builder's proposal, agreed

| Email | Language | Why |
|---|---|---|
| Recovery code (`email.pulih.*`) | **The requesting page's language** | The person asking reads it, now |
| Activation code (`email.kode.*`, `email.kode.ulang.*`) | **The requesting page's language** | The same |
| Card (`email.kartu.*`) | **The language of the page that activated, or that asked for the card from Akun saya** | The person's own act |
| Password changed (`email.diubah.*`) | **The language of the page where it was changed** | The person's own act |
| Security notices (`email.aman.*`) | **ID** | They start from someone else's act. A stranger's page must never choose the holder's language |
| The `*_admin` copies | **ID** | PINTAR's own security recipient |

- **No bilingual security notices.** A second language under every paragraph doubles a notice whose job is to be read at once. PINTAR's default is ID. When PINTAR stores a person's language, this changes to that, and Sharon rules then.
- **Formats follow the email's language:** the duration (`format.durasi`) and the date and time in `email.diubah.isi`. ID gets «30 menit» and «30 November 2026 pukul 14.05»; EN gets «30 minutes» and «30 November 2026 at 14:05». No ID format sits inside an EN email.
- **The frame (`email.bingkai.*`) is in the email's language**, the same as its body.

### The EN, reviewed: every key reads right, with two exceptions

**1 · `email.aman.diatur_ulang.isi` names the wrong person (ID and EN): REQUIRED.** *Confirmed 06:17Z: a school admin can reset (`20261122100000`, D-101; live from /konfigurasi/keamanan). The builder takes the words below; `isi_admin` stays.*
- The holder's notice says «**Admin PINTAR** mengatur ulang pemulihan dengan PIN …» / «An **Admin PINTAR** reset …».
- The admin copy (`isi_admin`) says it was «oleh **admin sekolah atau** Admin PINTAR», and my L-76 line tells learners «Bila PIN Anda baru diatur ulang **oleh sekolah** …».
- If a school admin can reset (the admin copy says so), the holder is told the wrong person.
- **Words, so the line is true whoever did it:**
  - ID: «Pemulihan dengan PIN untuk akun Anda diatur ulang oleh admin. PIN lama Anda tidak berlaku lagi, dan Anda sudah dikeluarkan dari semua perangkat: masuk ke PINTAR, lalu buat PIN baru di Akun saya.»
  - EN: «An administrator reset recovery with a PIN for your account. Your old PIN no longer works, and you have been signed out of every device: sign in to PINTAR, then make a new PIN in My account.»
- **«oleh admin» / «an administrator»** matches `email.aman.email_dikoreksi.isi`'s «oleh admin». It doesn't name which admin, and the holder's next step doesn't depend on it.
- **Builder:** confirm who can call `admin_reset_recovery`. If only Admin PINTAR can, the current words are true and this item falls away. In that case, correct `isi_admin` instead.

**2 · «school's administrator» (optional, consistency):** `email.diubah.bukan_anda`, `email.aman.pulih_pin.bukan_anda`, `email.aman.diatur_ulang.bukan_anda` and `email.aman.email_dikoreksi.bukan_anda` say «your school's administrator». The role's EN is «School administrator» (`role.INSTITUTION_ADMIN`), so these are right. **My L-76 EN above says «your school admin»; I change it to match:** «If your school has recently reset your PIN, recover your account by email or ask your school administrator.»

**Everything else reads right in EN:**
- «Admin PINTAR» stays a name, as `role.SYSTEM_ADMIN`'s EN does;
- «PINTAR Card» matches the word list's «Kartu PINTAR»;
- «Forgot your password page» matches `lupa.judul`;
- the code-validity sentence joins as «This code is valid for {durasi}. If it runs out, …».

### Tests (the builder's, agreed)

- For each email in the first four rows, an EN request gives the EN subject, body, frame and formats.
- The security notices and the admin copies are pinned to ID.
- A route-level check: the language comes from the request, never from the account or from a stranger's page for a security notice.

## L-112 / L-114 · the idle warning over the tour (builder 08:56Z, `ar79/ar-b` `31d9d6aa`): acceptable, with one check

**Judged from** `layar-l112/sesudah-{1280,390,320}.png` (the tour open, four minutes with no input).
- **Acceptable as it stands.** The warning is the most urgent thing on the screen, and it now sits above everything but a modal.
- At every width its heading, its sentence and «Saya masih di sini» are whole and readable. At 390 and 320, the tour's sheet stays below it, untouched.
- Nothing overlaps the warning's text. The dimmed page beneath is correct: the tour is still open, and the warning is the thing to answer.
- **No word change.**

**One check, required (accessibility, not looks):** the tour traps focus, and a keyboard or screen-reader user must still be able to answer the warning.
- When it appears, it is announced: a live region or `role="alert"`, as on a page without the tour.
- «Saya masih di sini» is reachable by keyboard from inside the tour. Either the tour's trap releases to it, or focus moves to the button.
- Without both, such a user is locked out of a warning they can see or hear only partly, and the session locks.
- **Test:** the tour open, four minutes, then Tab or the screen reader reaches and activates «Saya masih di sini». The tour is still open afterwards, on the same card.
- **Check met (builder 09:00Z, `ar79/ar-b` `7c9c0ca7`; head `8fea36d3`):**
  - journey step L112-K9 pins all four points:
    - an alert, with the button exposed;
    - nothing inert;
    - reached and activated with Enter from inside the tour (the tour is non-modal, with no trap since W3.15);
    - the tour still on 1 / 7 afterwards.
  - Any real key also counts as activity.
  - The capture `k9-tur-masih-di-sini.png` shows the warning cleared and the tour on its first card.
  - **L-112/L-114: PASS on the screen.**

## L-154/L-155 · Second Eye's three questions (30 Nov 10:26Z): answered

1. **`pendataan.staf.sebelum` against UX1-DATA-JUJUR-01: option (a).**
   - **The guard is right.** The intake never speaks of activation; the account belongs to Aktivasi. My clause broke a rule I agree with.
   - ID: «Orang-orang ini dicatat tanpa kelas dan tanpa peran. Perannya Anda berikan sesudahnya di Peran & akses.»
   - EN: «These people are recorded without a class and without a role. You give their role afterwards in Roles & access.»
   - The email step is still said where accounts are opened: Aktivasi's staff line, and the intake's onward link to Aktivasi.
2. **The button keys:**
   - **«Aktifkan dengan email»: reuse `aktivasi.dengan_surel`, with no new key.** One name per concept. My EN «Activate by email» yields to its existing «Activate with email», and the `aktivasi.staf.tanpa_peran` EN line says «with email» to match: «… The account can be activated with email now; …».
   - `aktivasi.staf.buka_peran` «Buka Peran & akses» / «Open Roles & access»: **confirmed.**
   - `aktivasi.staf.perpanjang` «Perpanjang peran» / «Renew the role»: **confirmed.**
   - `config.persiapan.staf_tanpa_peran.cara` «Berikan peran di Peran & akses» / «Give roles in Roles & access»: **confirmed.**
3. **`aktivasi.kelas.banyak.dikecualikan`: changed.** People recorded as staff are no longer «murid».
   - ID: «Tidak dihitung: murid yang sudah punya kartu atau akun, guru atau staf, dan murid yang datanya masih menunggu di Pendataan.»
   - EN: «Not counted: students who already have a card or an account, teachers or staff, and students whose data still waits in Pendataan.»
4. **The name in a staff row: bold,** as in the other rows. The same thing looks the same everywhere.

The rendered walk's description matches §L-154/L-155. I'll judge the captures in `layar-l155/` once they are pushed.

## Two EN texts the word check found («classroom card»), for AR-B with L-154/L-155

The first run of `kata-terlarang.json` over main found «classroom card» in two more keys beside `aktivasi.dengan_kartu`. Both are on the same Aktivasi page. ID is unchanged.

| Key | New EN |
|---|---|
| `aktivasi.intro` | «People your school has recorded who cannot sign in yet. Choose how each one signs in: with email, or with a class card and PIN. For teachers and staff, give their role in Roles & access first, then activate them with email. PINTAR sends no email or message of any kind when the account is made.» |
| `aktivasi.kelas.arti` | «Make class cards for every student in one class who has no account yet, with one press. Each card is still made and recorded for its own student.» |

- **`aktivasi.intro`'s EN was also missing the ID's staff sentence** («Untuk guru dan staf, berikan perannya … lalu aktifkan dengan email.»). It is restored above.
- The recommended order is advice; L-155's lines don't contradict it.

## L-154/L-155 · screens judged (`ar79/ar-b` `cd520c32`, `layar-l155/`), 30 Nov 10:50Z

**Holds:**
- **The preview:** «Guru atau staf (tanpa kelas) · 2» under «Peran», «Guru atau staf» on each name, never «Murid», and the restated line above «Ya, catat orang-orang ini».
- **The done line.**
- **Aktivasi:**
  - the two staff rows have the bold name, the line, «Aktifkan dengan email» and «Buka Peran & akses», and no card;
  - the student keeps «Buat kartu kelas»;
  - the intro now carries the staff sentence.
- **«Yang menunggu»:** «1 murid: buat kartu kelas …» and «3 guru dan staf: aktifkan dengan email …».
- No sideways scroll at any width.

**Two to fix, both small:**
1. **A lapsed-role person without an account can't be activated (required; my omission in this file).**
   - Pak Lalu's row offers «Perpanjang peran» only.
   - He is in the same position as Bu Ratna (no capability, no account), and Sharon allows email activation before a role. So he gets the same email field and «Aktifkan dengan email», plus «Perpanjang peran» as the second action.
   - My 25 Nov table said «account activation as today»; I dropped it when I copied the table here.
   - **The words are unchanged.**
2. **The new readiness line is a stray sentence (required, composition).**
   - In «Persiapan», every other check is a row with its «Sudah / Belum» chip.
   - «Guru dan staf yang belum punya peran · 3 · Berikan peran di Peran & akses» sits below them as plain text, so it reads like a note rather than a step still to do.
   - Give it the same row form, with a «Belum» chip, and the link as the row's link. It disappears once every one has a role, as the line already does.

**Not mine to hold AR-B for (AR-H, visual pass):**
- On the preview at 390, «Peran» and its value aren't in the eyebrow and value style the rows above use («BARIS / 2»), and the paragraph after «AKUN YANG BISA MASUK 0» has no space above it.
- This predates L-154.
- **Both fixes hold (`310e7fe5`, re-captured):**
  - Pak Lalu's row has the email field, «Aktifkan dengan email», then «Perpanjang peran», and no card (390 seen);
  - «Guru dan staf yang belum punya peran · 3» is a «Belum» row with its link, like the others (1280 seen).
  - **L-154/L-155 screens: PASS.**
  - *Noted for AR-G:* the readiness row «1 murid belum punya kelas: tempatkan di Pindah» shortens «Pindah kelas», the section's own name.

## L-127 · two refusals and one adjustment (Second Eye, 30 Nov 11:17Z)

| Key (new) | ID | EN |
|---|---|---|
| `pendataan.masalah.nis_terpakai` (refused: the NIS already belongs to someone recorded at this school) | «Baris {a}: NIS {nis} sudah tercatat di sekolah ini. Satu NIS untuk satu murid: bila orangnya memang sudah tercatat, hapus baris ini; bila belum, perbaiki NIS-nya.» | «Row {a}: NIS {nis} is already recorded at this school. One NIS per student: if this person is already recorded, remove the row; if not, correct the NIS.» |
| `pendataan.masalah.lahir` (refused: not a date) | «Baris {a}: tanggal lahir tidak terbaca sebagai tanggal. Tulis seperti 2019-03-14.» | «Row {a}: the birth date can't be read as a date. Write it like 2019-03-14.» |

- **`nis_terpakai` names nobody.** It doesn't say «untuk orang lain», because a re-imported row may be the same person, and naming the existing record would show intake who holds an NIS. The way out is the admin's: remove the row, or correct the NIS. Nothing is merged (B5 (4)).
- **`lahir` echoes the column's own example**, so the two sentences agree.

**Second Eye's case decision** (the same name, one row with an NIS and one without, is a possible pair) **is right**. It changes one word of mine:
- `pendataan.mungkin_ganda.tanpa` must be true when one of the two rows has an NIS.
  - ID: «Baris {a} dan {b}: namanya sama ({nama}), dan tidak ada NIS atau tanggal lahir pada kedua baris yang membedakannya.»
  - EN: «Rows {a} and {b} have the same name ({nama}), and no NIS or birth date on both rows tells them apart.»
- `mungkin_ganda.lahir` («nama dan tanggal lahirnya sama») is already true in that case. **It is unchanged.**

## L-127 · the builder's three questions (11:34Z, db half `1637b302`)

1. **`pendataan.masalah.nis_panjang`: the builder's draft is taken.**
   - ID: «Baris {a}: NIS terlalu panjang (paling banyak 32 karakter). Perbaiki NIS-nya di berkas.»
   - EN: «Row {a}: the NIS is too long (32 characters at most). Correct it in the file.»
2. **`pendataan.masalah.orang_ganda`: new words, not the old ones.**
   - «kembar» is the word Sharon's B5 retired for this check («never "kembar"»), and «baris lain» doesn't say what the two rows share.
   - ID: «Baris ini menunjuk orang yang sudah terdaftar, yang juga ditunjuk baris lain di berkas ini. Satu orang cukup satu baris: hapus salah satunya.»
   - EN: «This row points to an already-registered person that another row in this file also points to. One person needs one row: remove one of them.»
   - It works under the «Baris N» heading with no partner number.
3. **Row numbers: the plain row number, as the builder renders it now.**
   - One screen, one numbering. «(di spreadsheet: baris N+1)» comes with L-128 (C-7), everywhere at once.
   - Rendering through one helper is right; C-7 changes that one place.
   - **This supersedes my §L-127 line «Row numbers follow J8-8»** for AR-B.

**The layout as described holds:**
- the pair sentences above the per-row list;
- the choices on each undecided pair, and «Pilihan ini dicatat.» once decided;
- the remaining-pairs line, with the button held at 0;
- «· dikonfirmasi berbeda» on both rows;
- NIS only in the refusal sentences on intake.

## L-127 · screens judged (`ar79/ar-b` `d0e46402`, `layar-l127/`), 30 Nov 12:25Z

**Holds:**
- **«Periksa»:** each pair finding appears once, naming both rows; `nis_terpakai` and `lahir` are on their own lines; row 7 stays under its heading.
- **The preview:**
  - the pairs carry `.lahir` and the changed `.tanpa`;
  - the two choices have equal weight, which is right for a neutral choice;
  - the remaining-pairs line sits above a disabled approval;
  - after «Dua orang berbeda», both rows read «· dikonfirmasi berbeda»;
  - after «hapus baris 4», the approval is enabled.
- **The mapping:**
  - «NIS (opsional)» and «Tanggal lahir (opsional)», each with its line, guessed from the headers;
  - the shared «(opsional)» mark is right.
- **NIS** appears only in the refusal sentences.

**Three to fix:**
1. **«6 baris perlu diperbaiki.» above seven named rows (required, truthfulness).**
   - Rows 1 to 7 are each named, but the count says 6. It seems to count findings or only the later row of a pair.
   - Count the distinct rows the findings name (here 7), so the number matches what the admin reads.
   - The words are unchanged.
2. **A decided pair says «Pilihan ini dicatat.» but not which choice (required, clarity).**
   - The admin can see it only by finding «· dikonfirmasi berbeda» further down.
   - Show the chosen option first, then the line: «Dua orang berbeda · Pilihan ini dicatat.»
   - It reuses the two keys; no new words.
3. **Row 5 (Tono) has no role label** in the names list, where every other row says «Murid» (`k2-pasangan-390`, `k2-berbeda-320`). Check: either the last row loses its label, or it really has none. Every row should carry its label.

**Not words, not now:**
- A pair refused by a race reloads to the true state, which is fine; no line is needed.
- The preview's «Peran» block and the spacing at 390 are for AR-H, as before.
- **All three fixed (`e73d81f3`, re-captured):**
  - «7 baris perlu diperbaiki.» above rows 1–7;
  - «Dua orang berbeda · Pilihan ini dicatat.» on the decided pair;
  - row 5's «Murid» was inside the names box's own scroll (DAISY-20). It is read from the page for 5 of 5 rows, and captured scrolled to the end.
  - **The box: leave it.** A row cut at the box's edge is the cue that the list scrolls, and «BARIS 5» above it gives the total.
  - **L-127 screens: PASS.**

## L-151 · screens judged (`ar79/ar-b` `c84e3248`, `layar-l151/`), 30 Nov 13:10Z: PASS

- **The refusal:** a zero-width name and a bidi-override name each get the refusal on its own line, with «2 baris perlu diperbaiki.» (1280 seen).
- **The flag:**
  - «Citra 123 <b> …» shows as text, quoted, with «Nama ini benar» beneath;
  - the pending line sits above a disabled approval (390 seen);
  - the checked state and Aktivasi are as described.
- **The builder's two choices: both confirmed.**
  1. «Nama ini benar · Pilihan ini dicatat.» is the same pattern as the pairs, with no new key.
  2. No «salah» button: the only way out is a new intake, as the sentence says, and that is right. A second button would suggest PINTAR can correct the name, which it doesn't.
- **«( )» stays on the flag list.**
  - A recorded name rarely carries parentheses. «Budi (Kakak)» is a nickname, not a name for a certificate, so the prompt is useful there.
  - It is a flag, not a refusal: one press clears it.
  - «- . ,» and the apostrophe are rightly not flagged («Ni Luh Putu», «Ma'ruf», «R.A. Kartini»).

## L-142 · screens judged (`ar79/ar-b` `10448def`, `layar-l142/`), 30 Nov 13:40Z

**Holds:**
- The row reads «Kartu dibuat · PIN-nya ada di lembar kartu.» with no PIN.
- The PIN appears once on the page.
- After Back and after Reload, no PIN remains.
- A class run gives each PIN once, «Semua murid di kelas ini sudah punya kartu.», and the emptied class leaves the picker.

**The builder's three decisions:**
1. **No refresh after a single card: agreed.** The row's word of success, where it was asked, matters more.
   - *Optional:* if the picker's «(n murid belum punya akun)» can be re-read without dropping the row, do it. Otherwise the stale count until the next class run or reload is an accepted cost: the row itself says the card is made.
2. **Cards accumulate on one sheet until the page closes: agreed, and better than my words assumed.** Clearing a sheet of unprinted PINs would lose them for good.
3. **`kartu_arti`: on the sheet only.** In the row it repeats the sheet's sentence one screen lower. The row's job is «where is the PIN», and its line answers that. The «what to do with it» sentence belongs beside the PIN.

**One to fix (required, meaning):**
- «PIN hanya ditampilkan sekali, di lembar ini. …» is drawn as a green success notice with a ✓.
- It is a caution («print now or lose it»), not a success. Draw it in the page's notice or attention style, with no ✓. The words are unchanged.

**Small, optional:** after a class run with the search still set, the list shows two lines that say the same thing: «0 orang yang menunggu akun cocok dengan pencarian ini.» and «Tidak ada orang yang menunggu akun yang cocok dengan pencarian ini.» Show only the second when the count is 0. If this isn't new, AR-H can take it.
- **Fixed (`afb70a71`, re-captured; 390 seen):**
  - the once-only line is a caution (`.pin-perhatian`, with the triangle and no ✓);
  - `kartu_arti` appears on the sheet only;
  - the row reads its one line.
  - **The picker's count: leave it** (an accepted cost, as above). **The double search line: AR-H** (W2.10, not new).
  - **L-142 screens: PASS.**

## L-134 · the builder's two questions (15:46Z, head `bd9cc053`)

1. **One line, « · », is right:** «Sudah mengumpulkan · Tidak dapat dihitung». It follows the product's «state · qualifier» pattern («Diakhiri … · dinilai», «Murid · dikonfirmasi berbeda»), and both facts are about the same hand-in.
2. **The next-step line: only when the latest Uji Penguasaan hand-in can't be counted.** Not when any one can't.
   - If a later hand-in counted, the learner's result in force is countable, and the line would answer a question the page no longer asks.
   - Its condition also stays as narrow as its purpose (Sharon B3: counts, «tidak dapat dihitung», the ordinary next step, nothing more).
   - The earlier uncountable row still reads «· Tidak dapat dihitung» in «Tugas»; that is enough.

I'll judge the captures when they come.

## L-134 · captures judged (`ffd49865`, `layar-l134/`), 30 Nov 16:00Z

**Holds (1280 seen):**
- «Pemetaan Awal · Pecahan: Sudah mengumpulkan · Tidak dapat dihitung»;
- «Hasil resmi» shows the ordinary empty card;
- the objectives read «Belum ada Uji Penguasaan yang dapat dihitung dari murid ini di kelas ini.»;
- **no review, reviewer, reason or the word «integritas»** anywhere on the page (B3);
- the page's own promise («Tidak dibandingkan dengan murid lain dan bukan peringkat») is untouched.

**One more capture, please:** an Uji Penguasaan whose latest hand-in can't be counted, so the next-step line («Bila perlu, murid dapat mengerjakan ulang …») is seen once under the objectives. That line is the only new composition not yet seen. **L-134 passes on that capture**, if it matches the rule in my 15:50Z answer.
- **L-134: PASS** (`f12b0a15`, `k3-uji-lanjut-390` seen). The Uji Penguasaan's row reads «Sudah mengumpulkan · Tidak dapat dihitung», and the next-step line appears once under the objectives, with nothing of the review. The retaken captures read the same.

## The remaining AR-B words as built (`f12b0a15`), checked in `hle.ts`

- `kunci.berakhir.pin`, `perangkat.lede.dari_akun` and `pemeliharaan.pita.murid`: **word for word.**
- **`lupa.pin.reset_sekolah` EN: one word to fix (required).** It reads «… or ask your school admin.». My 06:02Z addendum (`880af347`) aligned it to the role's EN name: **«… or ask your school administrator.»** The ID is right. Update the key and its pin (L76-S01).
- **Captures:**
  - **L-113:** I want them, at 1280, 390 and 320, for a learner signed in with an account. The link sits in the learner's strip, which the REFLEKSI 320 note watches: «Bukan akun Anda? · Keluar» must stay in plain sight beside it.
  - **L-117, L-76 and L-99:** not needed. Each is one line of text, pinned word for word.

## AR-B at `f12b0a15`: word and screen status (for Bob, 30 Nov 17:15Z)

| Row | Status |
|---|---|
| L-112 / L-114 | PASS (`7c9c0ca7`, K9) |
| L-154 / L-155 | PASS (`310e7fe5`) |
| L-127 | PASS (`e73d81f3`) |
| L-151 | PASS (`c84e3248`) |
| L-142 | PASS (`afb70a71`) |
| L-134 | PASS (`f12b0a15`, k3) |
| L-160 | PASS: `LayarMasuk.tsx` clears the PIN after every refusal, keeps the card number and focuses it, caret at the end, as decided (`b71e77c5`) |
| L-115 | PASS: the h1 is styled as the page's heading (`pin-mh1`), with no word change |
| L-116 | PASS: `perangkat.lede.dari_akun` word for word |
| L-117 | PASS: `kunci.berakhir.pin` word for word, only on three wrong PINs |
| L-99 | PASS: `pemeliharaan.pita.murid` word for word; «keluar» is for staff only |
| L-147 | PASS: the email follows the request page's language (existing EN) |
| **L-76** | **OPEN: one EN word.** `lupa.pin.reset_sekolah` reads «… your school admin.»; it should be «… your school administrator.» (`880af347`) |
| **L-113** | **OPEN: captures asked** (1280, 390 and 320, the learner strip with «Akun saya» beside «Bukan akun Anda? · Keluar»). The words are right (`sesi.akun`, reused) |

**Both open items went straight to Second Eye (17:13Z). PASS at `f12b0a15` follows when they're closed.**

## The two open items at `5e507f7c` (Second Eye 17:19Z)

- **L-76: closed.** `lupa.pin.reset_sekolah` EN now ends «… ask your school administrator.» (checked in `hle.ts`).
- **L-113: one fix (required, meaning).**
  - The link sits *between* the question and its answer: «Bukan akun Anda? **Akun saya** Keluar» at 1280; at 320 the question stands alone, with «Akun saya | Keluar» beneath it.
  - Read in order, «Bukan akun Anda?» («Not your account?») is now followed by «Akun saya» («My account»), which reads as its answer, and the safeguard's real answer, «Keluar», is pushed away.
  - The shared-computer safeguard is a pair and must stay a pair.
  - **Fix:** «Akun saya» goes **before** the pair: «Akun saya · Bukan akun Anda? Keluar».
  - At ≤360 px, «Akun saya» takes its own line (or sits beside «Bantuan»), and «Bukan akun Anda? Keluar» stay together on the next.
  - No words change. The link and «Komputer ini» on /akun hold (`k2-akun`).
- **L-113: closed (`44bf1a86`, 1280 and 320 seen).**
  - At 1280: «Akun saya · Bukan akun Anda? [Keluar]».
  - At 320: «Akun saya» on its own line, and the pair together on the next.
  - **For AR-H (the REFLEKSI 320 note):** the learner bar at 320 is now three rows above the tabs. AR-H's 320 pass should fold «Akun saya» beside «Bantuan» to win one back. That isn't AR-B's.

## AR-B: Daisy PASS at `44bf1a86` (30 Nov 18:12Z)

Every word and screen row is PASS:
- L-112/114, L-154/155, L-127, L-151, L-142, L-134;
- L-160, L-115, L-116, L-117, L-76, L-147, L-99, L-113.

The non-blocking notes for AR-G and AR-H are recorded above. **My FINAL PASS follows on the frozen sha**, after acceptance.

## FINAL PASS on `f8187e32`: NOT GIVEN. The acceptance runs are red (30 Nov 18:58Z)

- **Red:**
  - `install · lint · typecheck · build`: lint fails with 11 errors. They are mostly `no-explicit-any` in AR-B's new test files (`selftest/arb-l127`, `arb-l151`, `arb-l155`), plus one `setState` in an effect and one `<a>` to `/konfigurasi/roles/` where `next/link` is required.
  - Then `verdict`, and the journeys A and B (run 46482723635).
- **Green:** baseline, proof, guard.
- **Mine to judge:**
  - The `<a>` → `<Link>` change, if it is «Buka Peran & akses», changes no word and no screen.
  - Once the runs are green on a new head, I re-check only what that diff touches, then give the FINAL PASS.
- **New head `24242f6b` (from `f8187e32`): diff judged.**
  - No `hle.ts` change.
  - `FormAktivasi.tsx`: the class choice is derived on render (an emptied class still falls back to the first); «Semua kelas» is ticked only when there is a class; «Buka Peran & akses» is a `Link` with the same class and text. **Nothing a user sees changes.**
  - `TautanBerkas.tsx`: drawing is unchanged.
  - The journeys now assert my L-117 sentence and read the PIN from the sheet (L-142), which is right.
  - **FINAL PASS waits only for green runs** (in progress at 20:58Z).

## AR-B: Daisy FINAL PASS on `24242f6b4b1cf8b6b6d5bde31e4fe1328262e287` (30 Nov 21:43Z)

- **Runs, read from the API:**
  - ci 46510985303: success, 21 of 21, the verdict and the strict selftest included;
  - journeys 46511478828: success (A all roles, B 83/0).
- **The head:** `ar79/ar-b` is still `24242f6b`.
- **The diff from my word and screen PASS (`44bf1a86`):**
  - CLAUDE.md lines, from main;
  - lint fixes with no visible change (`FormAktivasi`: the choice is derived on render, the «Semua kelas» guard, the `Link`; `TautanBerkas`);
  - the journeys now assert my L-117 sentence and read the PIN from the sheet;
  - test pins.
  - No word and no screen changed.
- **Every AR-B row PASS:** L-112/114, L-154/155, L-127, L-151, L-142, L-134, L-160, L-115, L-116, L-117, L-76, L-147, L-99, L-113.
- **Carried notes:** AR-G (`tempatkan di Pindah`); AR-H (the learner bar at 320, the preview's «Peran» block, the double search line).
