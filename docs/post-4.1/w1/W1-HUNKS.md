# W1 · non-site hunks (Sharon's condition 2), run on the whole branch

`node scripts/w1/hunks.mjs 8598a1e5 HEAD docs/post-4.1/w1/W1-SITES.json` on head `1087fa3d`: **77 hunks outside the converted site lines**, in 19 files. Expected zero; each is listed and classed. An import-only hunk is excused by the script; every hunk below is a change that is not a fill site.

| File | Hunks | Why |
|---|---|---|
| `app/edukator/ringkasan/page.tsx` | 4 | a local name «isi» renamed so the helper's name is free (no behaviour change) |
| `app/konfigurasi/sertifikat/page.tsx` | 1 | a local name «isi» renamed so the helper's name is free (no behaviour change) |
| `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx` | 4 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `app/pemeliharaan/page.tsx` | 7 | a local name «isi» renamed so the helper's name is free (no behaviour change) |
| `app/pendataan/[pekerjaan]/page.tsx` | 2 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `app/studio/paket/[course]/page.tsx` | 9 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `components/aktivasi/FormAktivasi.tsx` | 1 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `components/koleksi/Koleksi.tsx` | 1 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `components/laporan/KomposisiKelas.tsx` | 2 | a local name «isi» renamed so the helper's name is free (no behaviour change) |
| `components/laporan/KomposisiPengembangan.tsx` | 6 | a local name «isi» renamed so the helper's name is free (no behaviour change) |
| `components/mengajar/AturPengerjaan.tsx` | 2 | the «Label: description» cut (pecahLabel), R4 refuses a .split on a copy sentence |
| `components/pendataan/PeriksaDaftar.tsx` | 1 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `components/sertifikat/CetakKeadaan.tsx` | 2 | a local named isi renamed (kalimatCetak) and the «cetak.periksa» cut at its gap moved to isiSambung |
| `components/studio/AsalAi.tsx` | 2 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `components/studio/CatatanPeninjau.tsx` | 1 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `components/studio/SoalKerja.tsx` | 1 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |
| `lib/hle.ts` | 29 | G2b: Daisy's 29 words and the three {jam_zona} keys (adjacent lines are one hunk) |
| `lib/isi.ts` | 1 | the helper itself (a new file) |
| `lib/pengerjaan-tampil.ts` | 1 | a hand-rolled filler retired into the helper (its definition, its import, and the calls whose callee changed) |

## Every hunk

| File | Old | New | First changed lines |
|---|---|---|---|
| `app/edukator/ringkasan/page.tsx` | 177,1 | 178,1 | -  const [isi, kepala, nav] = await Promise.all([ ⏎ +  const [ringkasanIsi, kepala, nav] = await Promise.all([ |
| `app/edukator/ringkasan/page.tsx` | 195,2 | 196,2 | -          cetakSebagai={isi && isi.peserta.length > 0 ? { laporan: "ringkasan.pengembangan", simpul: kelas } : null} /> ⏎ -       |
| `app/edukator/ringkasan/page.tsx` | 198,1 | 199,1 | -        ) : isi.peserta.length === 0 ? ( ⏎ +        ) : ringkasanIsi.peserta.length === 0 ? ( |
| `app/edukator/ringkasan/page.tsx` | 201,1 | 202,1 | -          <KomposisiPengembangan isi={isi} locale={locale} /> ⏎ +          <KomposisiPengembangan isi={ringkasanIsi} locale={loca |
| `app/konfigurasi/sertifikat/page.tsx` | 235,2 | 241,2 | -            const label = (k: HleEvent, isi: React.ReactNode, kunci: string) => ( ⏎ -              <p key={kunci} className="pin- |
| `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx` | 76,3 | 76,0 | -  const isi = (k: HleEvent, ganti: Record<string, string>) => ⏎ -    Object.entries(ganti).reduce((a, [kunci, v]) => a.split('{${ |
| `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx` | 118,1 | 116,1 | -            <span className="pin-ma">{isi("mengajar.cepat.hasil.muncul", { benda })}</span> ⏎ +            <span className="pin-m |
| `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx` | 120,1 | 118,1 | -              {isi("mengajar.cepat.hasil.dasar", { n: n(hasil.kelas.dinilai), total: n(hasil.kelas.terdaftar), benda })} ⏎ +      |
| `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx` | 128,1 | 126,1 | -              {isi("mengajar.cepat.hasil.dasar", { n: n(hasil.kelas.dinilai), total: n(hasil.kelas.terdaftar), benda })} ⏎ +      |
| `app/pemeliharaan/page.tsx` | 44,1 | 45,1 | -  let isi: React.ReactNode; ⏎ +  let isiHalaman: React.ReactNode; |
| `app/pemeliharaan/page.tsx` | 46,1 | 47,1 | -    isi = ( ⏎ +    isiHalaman = ( |
| `app/pemeliharaan/page.tsx` | 68,1 | 69,1 | -    isi = ( ⏎ +    isiHalaman = ( |
| `app/pemeliharaan/page.tsx` | 85,1 | 86,1 | -    isi = ( ⏎ +    isiHalaman = ( |
| `app/pemeliharaan/page.tsx` | 117,1 | 118,1 | -    isi = ( ⏎ +    isiHalaman = ( |
| `app/pemeliharaan/page.tsx` | 127,1 | 128,1 | -    isi = ( ⏎ +    isiHalaman = ( |
| `app/pemeliharaan/page.tsx` | 147,1 | 148,1 | -              {isi} ⏎ +              {isiHalaman} |
| `app/pendataan/[pekerjaan]/page.tsx` | 105,2 | 106,2 | -    // Sharon C151-2: the name as stored, every placeholder filled in one pass (isiKalimat) ⏎ -    isiKalimat(s(p.jenis === "LAHI |
| `app/pendataan/[pekerjaan]/page.tsx` | 241,1 | 242,1 | -                      {isiKalimat(s("pendataan.periksa_nama"), { a: format.number(n.ordinal, locale), nama: n.nama ?? "" })} ⏎ +  |
| `app/studio/paket/[course]/page.tsx` | 296,1 | 296,0 | -  const isiK = (k: HleEvent, v: Record<string, string>) => Object.entries(v).reduce((x, [a2, b2]) => x.split('{${a2}}').join(b2), |
| `app/studio/paket/[course]/page.tsx` | 466,1 | 467,0 | -            const isi = (k: HleEvent, v: Record<string, string>) => Object.entries(v).reduce((x, [a, b]) => x.split('{${a}}').joi |
| `app/studio/paket/[course]/page.tsx` | 479,1 | 480,1 | -                <p className="pin-meta" data-soal-ringkas="">{isi("studio.soal.ringkas", { soal: format.number(totalSoal, locale) |
| `app/studio/paket/[course]/page.tsx` | 505,1 | 506,1 | -                        const posisi = isi("studio.soal.posisi", { i: format.number(sebelumIni + qi + 1, locale), n: format.numbe |
| `app/studio/paket/[course]/page.tsx` | 512,1 | 513,1 | -                                judul={isi("studio.soal.ubah.judul", { posisi })} soal={q} lesson={l.id} suntingan={sunt} ⏎ +     |
| `app/studio/paket/[course]/page.tsx` | 571,1 | 572,1 | -                                <p className="pin-ket-3" data-soal-diubah={q.id}>{isi("studio.soal.diubah_oleh", { nama: sunt.nam |
| `app/studio/paket/[course]/page.tsx` | 623,1 | 624,1 | -                          judul={isi("studio.soal.tambah.judul", { pelajaran: l.judul })} soal={null} lesson={l.id} suntingan={nu |
| `app/studio/paket/[course]/page.tsx` | 643,1 | 644,1 | -                      <span className="pin-pager-posisi" aria-live="polite">{isi("studio.soal.pelajaran_dari", { i: format.number |
| `app/studio/paket/[course]/page.tsx` | 765,1 | 766,1 | -              tanya={isiK("studio.soal.buang.tanya", { judul: course.title, n: format.number(totalSoal, locale) })} ⏎ +           |
| `components/aktivasi/FormAktivasi.tsx` | 285,1 | 283,1 | -                    : isi("aktivasi.kelas.banyak.tombol", { murid: muridBanyak })} ⏎ +                    : isi(s("aktivasi.kelas |
| `components/koleksi/Koleksi.tsx` | 52,5 | 53,2 | -function kata(kunci: HleEvent, untuk: Persona, locale: Locale, isi: Record<string, string \| number> = {}): string { ⏎ -  let s = |
| `components/laporan/KomposisiKelas.tsx` | 231,1 | 244,1 | -    const isi = new Map<number, number>(); ⏎ +    const isiPerLangkah = new Map<number, number>(); |
| `components/laporan/KomposisiKelas.tsx` | 235,2 | 248,2 | -      const ke = isi.get(langkah) ?? 0; ⏎ -      isi.set(langkah, ke + 1); ⏎ +      const ke = isiPerLangkah.get(langkah) ?? 0; |
| `components/laporan/KomposisiPengembangan.tsx` | 22,1 | 23,1 | -export function susunCatatan(isi: CatatanPengembangan): { paket: Array<{ judul: string; baris: BarisPaket[] }>; tanpaPaket: Peser |
| `components/laporan/KomposisiPengembangan.tsx` | 24,1 | 25,1 | -  for (const orang of [...isi.peserta].sort(urutNama)) { ⏎ +  for (const orang of [...catatan.peserta].sort(urutNama)) { |
| `components/laporan/KomposisiPengembangan.tsx` | 32,1 | 33,1 | -    tanpaPaket: isi.peserta.filter((o) => o.paket.length === 0).sort(urutNama), ⏎ +    tanpaPaket: catatan.peserta.filter((o) =>  |
| `components/laporan/KomposisiPengembangan.tsx` | 36,1 | 37,1 | -export default function KomposisiPengembangan({ isi, locale }: { isi: CatatanPengembangan; locale: Locale }) { ⏎ +export default  |
| `components/laporan/KomposisiPengembangan.tsx` | 38,2 | 39,2 | -  const { paket, tanpaPaket } = susunCatatan(isi); ⏎ -  const penuh = isi.kolom === "FULL"; ⏎ +  const { paket, tanpaPaket } = su |
| `components/laporan/KomposisiPengembangan.tsx` | 52,1 | 53,1 | -  const belumMulai = [...new Set(isi.peserta.filter((o) => o.paket.length > 0 && o.paket.every((p) => !p.mulai)).map((o) => o.nam |
| `components/mengajar/AturPengerjaan.tsx` | 66,1 | 67,1 | -    const [depan, ...sisa] = s(kunci).split(": "); ⏎ +    const { depan, sisa } = pecahLabel(s(kunci)); |
| `components/mengajar/AturPengerjaan.tsx` | 71,1 | 72,1 | -          <span><strong>{depan}</strong>{sisa.length > 0 ? ': ${sisa.join(": ")}' : ""}</span> ⏎ +          <span><strong>{depan} |
| `components/pendataan/PeriksaDaftar.tsx` | 89,1 | 90,1 | -                <li key={'k${i}'}>{isi(k.kunci, k.isi)}</li> ⏎ +                <li key={'k${i}'}>{isiBaris(k.kunci, k.isi)}</li> |
| `components/sertifikat/CetakKeadaan.tsx` | 47,1 | 48,1 | -      <p className="pin-cetak-isi">{isi}</p> ⏎ +      <p className="pin-cetak-isi">{kalimatCetak}</p> |
| `components/sertifikat/CetakKeadaan.tsx` | 53,1 | 54,1 | -        <p>{periksaAwal}<span className="pin-cetak-alamat">{tautanCetak(url)}</span>{periksaAkhir ?? ""}</p> ⏎ +        <p>{isiSa |
| `components/studio/AsalAi.tsx` | 42,4 | 43,3 | -  const isi = (k: HleEvent, v: Record<string, string>) => Object.entries(v).reduce((x, [p, q]) => x.split('{${p}}').join(q), s(k) |
| `components/studio/AsalAi.tsx` | 60,1 | 60,1 | -      <p className="pin-meta">{isi("studio.ai.asal", { model: a.model, sumber, nama: a.pemohon ?? "—", waktu: waktu(a.diminta_pad |
| `components/studio/CatatanPeninjau.tsx` | 34,2 | 34,0 | -const isi = (teks: string, v: Record<string, string>) => Object.entries(v).reduce((x, [a, b]) => x.split('{${a}}').join(b), teks) |
| `components/studio/SoalKerja.tsx` | 49,2 | 49,0 | -const isi = (teks: string, v: Record<string, string>) => Object.entries(v).reduce((x, [a, b]) => x.split('{${a}}').join(b), teks) |
| `lib/hle.ts` | 3812,1 | 3812,1 | -  "metrik.peserta.label": { default: "Peserta", en: "Students" }, ⏎ +  "metrik.peserta.label": { default: "Murid", en: "Students" |
| `lib/hle.ts` | 3830,1 | 3830,1 | -  "metrik.peserta_institusi.label": { default: "Peserta", en: "Students" }, ⏎ +  "metrik.peserta_institusi.label": { default: "Mu |
| `lib/hle.ts` | 3947,1 | 3947,1 | -  "laporan.komposisi.tertahan_judul": { default: "Peserta", en: "Participants" }, ⏎ +  "laporan.komposisi.tertahan_judul": { defa |
| `lib/hle.ts` | 4610,1 | 4610,1 | -  "pengerjaan.galat.sitting_not_allowed": { default: "Anda tidak dapat mengatur sesi murid di kelas ini.", en: "You cannot manage |
| `lib/hle.ts` | 4622,1 | 4622,1 | -  "pengerjaan.galat.sitting_learner_suspended": { default: "Sesi ini baru dapat dilanjutkan atau diakhiri setelah akun murid akti |
| `lib/hle.ts` | 4628,2 | 4628,2 | -  "pengerjaan.galat.attempt_sitting_open": { default: "Murid ini masih memiliki sesi yang terbuka. Akhiri atau lanjutkan dulu seb |
| `lib/hle.ts` | 4637,1 | 4637,1 | -  "pengerjaan.galat.attempt_request_open": { default: "Permintaan untuk murid dan asesmen ini sudah menunggu keputusan.", en: "A  |
| `lib/hle.ts` | 4661,1 | 4661,1 | -  "atur.izinkan.tidak_ada": { default: "Murid ini tidak sedang mengerjakan asesmen ini lagi. Tidak ada yang diizinkan.", en: "Thi |
| `lib/hle.ts` | 4690,1 | 4690,1 | -  "studio.soal.galat.release_state_not_visible": { default: "Keadaan materi ini hanya dapat dibaca oleh guru dan murid kelasnya." |
| `lib/hle.ts` | 4813,1 | 4813,1 | -  "studio.catatan.petunjuk": { default: "Apa yang ditunjukkan pilihan ini tentang cara berpikir murid? Jangan menyebut nama atau  |
| `lib/hle.ts` | 5481,1 | 5481,1 | -  "config.pindah.arti": { default: "Pindahkan seorang murid ke Kelas lain di sekolah ini, pada tahun ajaran yang sama, atau tempa |
| `lib/hle.ts` | 5490,1 | 5490,1 | -  "config.pindah.tanpa_tujuan": { default: "Tidak ada Kelas lain pada tahun ajaran ini. Buat Kelas tujuannya dulu di Struktur sek |
| `lib/hle.ts` | 5505,2 | 5505,2 | -  "config.label.period_from": { default: "Dari tahun ajaran", en: "From academic year" }, ⏎ -  "config.label.period_to": { defaul |
| `lib/hle.ts` | 5538,1 | 5538,1 | -  "config.struktur.galat.tahun_di_luar": { default: "Gunakan tahun ajaran yang sedang berjalan, yang sebelumnya, atau yang beriku |
| `lib/hle.ts` | 5901,1 | 5901,1 | -  "config.pemeliharaan.perpanjang.sekarang": { default: "Sekarang diperkirakan selesai pukul {jam} {zona}.", en: "Now expected to |
| `lib/hle.ts` | 5905,2 | 5905,2 | -  "galat.maintenance_extended": { default: "Pemeliharaan diperpanjang sampai pukul {jam} {zona}. Yang terdampak akan melihat wakt |
| `lib/hle.ts` | 6859,1 | 6859,1 | -  "galat.rollover_input_incomplete": { default: "Pilih tahun ajaran asal dan tujuan, lalu kelas tujuan untuk sedikitnya satu kela |
| `lib/hle.ts` | 6871,1 | 6871,1 | -  "galat.move_other_year": { default: "Kelas tujuan ada di tahun ajaran lain. Murid pindah ke tahun ajaran berikutnya lewat Perga |
| `lib/hle.ts` | 6877,1 | 6877,1 | -  "galat.rollover_done": { default: "Keanggotaan kelas yang dipindahkan ke tahun ajaran baru:", en: "Class memberships moved to t |
| `lib/hle.ts` | 7169,1 | 7169,1 | -  "lupa.pin.lede": { default: "Ketik PINTAR ID yang ada di kartu PINTAR Anda dan PIN pribadi Anda. Setelah itu Anda membuat passw |
| `lib/hle.ts` | 7186,1 | 7186,1 | -  "idpage.lede": { default: "Ini PINTAR ID dari sebuah kartu PINTAR. PINTAR ID bukan kunci: untuk masuk, pemiliknya memakai email |
| `lib/hle.ts` | 7243,1 | 7243,1 | -  "orang.email.ok.aktif": { default: "Email dikoreksi. Orangnya masuk dengan alamat baru; PINTAR mengirim surel keamanan ke alama |
| `lib/hle.ts` | 7537,1 | 7537,1 | -  "masuk.dibuka_kembali_baru": { default: "Akun yang baru dibuka kembali memakai password atau PIN baru. Staf: buat password baru |
| `lib/hle.ts` | 7793,1 | 7793,1 | -  "studio.definisi.unit.percobaan": { default: "percobaan paling banyak", en: "attempts at most" }, ⏎ +  "studio.definisi.unit.pe |
| `lib/hle.ts` | 7800,1 | 7800,1 | -  "studio.definisi.f.percobaan": { default: "Batas percobaan", en: "Attempt limit" }, ⏎ +  "studio.definisi.f.percobaan": { defau |
| `lib/hle.ts` | 8230,1 | 8230,1 | -  "mengajar.sedia.kode.assign_class_invalid": { default: "Kelas ini tidak aktif atau belum punya tahun ajaran.", en: "This class  |
| `lib/hle.ts` | 8425,1 | 8425,1 | -  "mengajar.instrumen.PUBLIC_DEMO": { default: "Demonstrasi", en: "Demonstration" }, ⏎ +  "mengajar.instrumen.PUBLIC_DEMO": { def |
| `lib/hle.ts` | 8558,1 | 8558,1 | -  "galat.ai_data_pribadi": { default: "Sumber ini tampaknya memuat nama atau data murid, jadi tidak dikirim. Hapus data murid dar |
| `lib/hle.ts` | 8576,1 | 8576,1 | -  "studio.ai.teks_petunjuk": { default: "Jangan menempel nama atau data murid mana pun. Sampai {n} karakter.", en: "Do not paste  |
| `lib/isi.ts` | 0,0 | 1,81 | +/** ⏎ + * W1 · THE ONE WAY TO FILL A COPY-TABLE SENTENCE. ⏎ + * |
| `lib/pengerjaan-tampil.ts` | 8,9 | 8,1 | - ⏎ -/** A copy-table sentence with its {placeholders} filled; a person's words go in last, so nothing typed is read as one. */ ⏎  |
