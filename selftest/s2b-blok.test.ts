/**
 * AR-79 · S2b · PENDATAAN, PIMPINAN, DEKAN ON THE DESIGN BLOCKS (spec docs/post-4.1/S2B-SPEC.md, Pete; claude/s2b-spec).
 * Each plant runs on a doctored in-memory copy of the real component, compiled and rendered in a child process (D1/D2's technique).
 *
 *   S2B-U01  the leader's objectives and competency list shows every row (no cut at eight)
 *   S2B-U08a Daisy's 17 ARS2B keys (docs S2B-KATA-TABEL.md section A, alat/ars2b-harapan.json on lane-daisy-k1-prep 3f3629072), ID and EN, exactly
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { muat } from "./d1-primitif.test";

const NILAI = "src/components/bukti/NilaiLaporan.tsx";
const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** a competency list of n objectives, each with a figure (nothing withheld), as the evaluator returns it */
const daftar = (n: number) => ({ status: "ok", metric_id: "school.mastery_by_domain", value: Array.from({ length: n }, (_, i) => ({ competency: `Tujuan ${i + 1}`, mean_score: 0.7, learners: 30 })) });

export function periksaDaftar(html: string, n: number): string[] {
  const m: string[] = [];
  const baris = (html.match(/<li\b/g) ?? []).length;
  if (baris !== n) m.push(`list: S2B-U01: ${n} objectives draw ${baris} rows, not every one`);
  for (let i = 1; i <= n; i++) if (!html.includes(`Tujuan ${i}<`)) { m.push(`list: S2B-U01: the objective «Tujuan ${i}» is not drawn`); break; }
  return m;
}

/** Daisy's ARS2B words, section A (key, ID, EN): the English counts agreement-free, three «address already used» lines one neutral sentence, two refusals that name no cause */
const HARAPAN_A: Array<[string, string, string]> = [
  ["laporan.sekolah.mapel_cukup", "{mapel}: {n} dari {m} kelas cukup untuk ditafsirkan.", "{mapel}: classes with enough to interpret: {n} of {m}."],
  ["aktivasi.kelas.banyak.akun", "{n} yang sudah punya akun", "already with an account ({n})"],
  ["aktivasi.kelas.banyak.staf", "{n} guru atau staf", "teachers or staff ({n})"],
  ["aktivasi.kelas.banyak.pendataan", "{n} murid yang datanya masih menunggu di Pendataan", "students whose data still waits in Pendataan ({n})"],
  ["aktivasi.kelas.banyak.terpilih", "Dipilih: {murid} murid di {kelas} kelas.", "Selected: students {murid}, classes {kelas}."],
  ["aktivasi.kelas.banyak.tombol", "Buat kartu untuk {murid} murid", "Make cards (students: {murid})"],
  ["pendataan.peta.tanpa_kelas", "{n} baris belum punya kelas. Murid tanpa kelas bisa masuk, tetapi tidak menerima materi apa pun. Untuk daftar murid, pilih kelasnya pada Tempat («Satu pilihan untuk semua»).", "Rows with no class yet: {n}. A student without a class can sign in but receives no material. For a list of students, choose their class under Place («One choice for everyone»)."],
  ["pendataan.periksa_nama.sisa", "{n} nama yang ditandai belum diperiksa.", "Flagged names still to check: {n}."],
  ["pendataan.mungkin_ganda.sisa", "{n} pasangan nama sama belum dipilih.", "Same-name pairs still needing a choice: {n}."],
  ["pendataan.staf.selesai", "✓ {n} guru atau staf tercatat di sekolah ini. Langkah berikutnya: berikan perannya di Peran & akses.", "✓ Teachers or staff recorded at this school: {n}. Next: give their role in Roles & access."],
  ["aktivasi.tunggu.jumlah", "{n} orang menunggu akun.", "People waiting for an account: {n}."],
  ["aktivasi.tunggu.cocok", "{n} orang yang menunggu akun cocok dengan pencarian ini.", "People waiting for an account who match this search: {n}."],
  ["pendataan.kode.gagal", "Kode itu tidak bisa dipakai. Pilih tiga huruf atau angka yang lain.", "That code can't be used. Choose another three letters or digits."],
  ["aktivasi.galat.ditolak", "PINTAR menolak, dan tidak ada yang dibuat. Periksa data orang ini, atau minta Admin PINTAR. Muat ulang halaman ini untuk melihat daftar terbaru.", "PINTAR refused, and nothing was made. Check this person's details, or ask an Admin PINTAR. Reload this page to see the current list."],
  ["aktivasi.galat.dipakai", "Alamat ini tidak bisa dipakai. Pakai alamat lain.", "This address can't be used. Use another address."],
  ["aktivasi.staf.gagal.EMAIL_TERPAKAI", "Alamat ini tidak bisa dipakai. Pakai alamat lain.", "This address can't be used. Use another address."],
  ["orang.email.gagal.EMAIL_TERPAKAI", "Alamat ini tidak bisa dipakai. Pakai alamat lain.", "This address can't be used. Use another address."],
];

/** the ID and EN text of a key in the dictionary source, or null */
export function teksKunci(hle: string, kunci: string): { id: string; en: string } | null {
  const m = new RegExp(`^\\s*"${kunci.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}": \\{ default: "((?:[^"\\\\]|\\\\.)*)", en: "((?:[^"\\\\]|\\\\.)*)" \\},?\\s*$`, "m").exec(hle);
  return m ? { id: JSON.parse(`"${m[1]}"`), en: JSON.parse(`"${m[2]}"`) } : null;
}

export function periksaKataA(hle: string): string[] {
  const m: string[] = [];
  for (const [k, id, en] of HARAPAN_A) {
    const t = teksKunci(hle, k);
    if (!t) { m.push(`dictionary: S2B-U08a: the key «${k}» is not in the dictionary in the plain form`); continue; }
    if (t.id !== id) m.push(`dictionary: S2B-U08a: «${k}» ID is «${t.id}», Daisy's is «${id}»`);
    if (t.en !== en) m.push(`dictionary: S2B-U08a: «${k}» EN is «${t.en}», Daisy's is «${en}»`);
  }
  return m;
}

/** Daisy's design-block words, section B and the count-free «semua» line of section C */
const HARAPAN_B: Array<[string, string, string]> = [
  ["laporan.belum_dapat_disimpulkan", "Belum dapat disimpulkan.", "Not enough evidence to say yet."],
  ["laporan.belum_dapat_disimpulkan.blok", "Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.", "Figures are not shown here so that the result of a smaller part cannot be worked out from them."],
  ["pimpinan.kesiapan.catatan", "Belum dapat disimpulkan bukan hasil yang buruk. Artinya PINTAR belum boleh menyimpulkan apa pun, dan angkanya muncul sendiri ketika buktinya memenuhi syarat.", "Not enough evidence to say yet is not a poor result. It means PINTAR may not conclude anything yet, and the figure appears on its own once the evidence qualifies."],
  ["laporan.bab.belum", "Belum dapat disimpulkan. Sekarang {n} murid; perlu {m}.", "Not enough evidence to say yet. Students so far: {n}; needed: {m}."],
  ["ketiadaan.jumlah.murid", "Sekarang {have} murid; perlu {needed}.", "Students so far: {have}; needed: {needed}."],
  ["laporan.murid_seluruh_sekolah", "Murid (jumlah seluruh sekolah)", "Students (whole school total)"],
  ["laporan.sekolah.ranah_tertahan_semua", "Sudah ada hasil untuk tujuan pembelajaran, tetapi belum ada yang dapat ditampilkan.", "There are results for learning objectives, but none can be shown yet."],
];
/** section C: the school summary's cause lines the block sentence replaces (the .uji.* family stays) */
const PENSIUN_C: string[] = ["pimpinan.kelas.murid", "pimpinan.kelas.bukti_saja", "pimpinan.kelas.belum", "laporan.kisi.belum", "laporan.sekolah.mapel_belum_ada", "laporan.sekolah.mapel_belum_cukup", "laporan.sekolah.angkatan_belum.murid", "laporan.sekolah.angkatan_belum.pindah", "laporan.sekolah.angkatan_belum.kelas", "laporan.sekolah.ranah_tertahan.murid.satu", "laporan.sekolah.ranah_tertahan.murid.banyak", "laporan.sekolah.ranah_tertahan.kelas.satu", "laporan.sekolah.ranah_tertahan.kelas.banyak", "laporan.sekolah.ranah_tertahan.pindah.satu", "laporan.sekolah.ranah_tertahan.pindah.banyak", "laporan.sekolah.ranah_tertahan_semua.murid.satu", "laporan.sekolah.ranah_tertahan_semua.murid.banyak", "laporan.sekolah.ranah_tertahan_semua.kelas.satu", "laporan.sekolah.ranah_tertahan_semua.kelas.banyak", "laporan.sekolah.ranah_tertahan_semua.pindah.satu", "laporan.sekolah.ranah_tertahan_semua.pindah.banyak"];

export function periksaKataB(hle: string): string[] {
  const m: string[] = [];
  for (const [k, id, en] of HARAPAN_B) {
    const t = teksKunci(hle, k);
    if (!t) { m.push(`dictionary: S2B-U08b: the key «${k}» is not in the dictionary in the plain form`); continue; }
    if (t.id !== id) m.push(`dictionary: S2B-U08b: «${k}» ID is «${t.id}», Daisy's is «${id}»`);
    if (t.en !== en) m.push(`dictionary: S2B-U08b: «${k}» EN is «${t.en}», Daisy's is «${en}»`);
  }
  for (const k of PENSIUN_C) if (hle.includes(`"${k}"`)) m.push(`dictionary: S2B-U08b: the retired key «${k}» is still in the source`);
  for (const k of ["laporan.sekolah.ranah_tertahan.uji.satu", "laporan.sekolah.ranah_tertahan.uji.banyak", "laporan.sekolah.ranah_tertahan_semua.uji.satu", "laporan.sekolah.ranah_tertahan_semua.uji.banyak"]) if (!hle.includes(`"${k}"`)) m.push(`dictionary: S2B-U08b: the key «${k}» (more than one test) must stay`);
  return m;
}

const PHRASE_ID = "Belum dapat disimpulkan.";

/** a mixed list: one objective with a figure, one withheld (too few learners), one cohort row with a figure and one cohort row withheld */
const campur = (jenis: "kompetensi" | "angkatan") => jenis === "kompetensi"
  ? { status: "ok", metric_id: "school.mastery_by_domain", value: [{ competency: "Pecahan senilai", mean_score: 0.7, learners: 30, withheld: null }, { competency: "Desimal", mean_score: null, learners: 4, needed: 10, withheld: "learners" }] }
  : { status: "ok", metric_id: "school.mastery_by_cohort", value: [{ cohort_node_id: "k1", mean_mastery: 0.7, learners: 30 }, { cohort_node_id: "k2", mean_mastery: null, learners: 3, withheld: "learners" }] };

export function periksaTertahan(html: string, jenis: "kompetensi" | "angkatan"): string[] {
  const m: string[] = [];
  const li = (html.match(/<li\b[\s\S]*?<\/li>/g) ?? []);
  const nama = jenis === "kompetensi" ? "Desimal" : "Angkatan Dua";
  const tertahan = li.find((x) => x.includes(nama)) ?? "";
  const teks = tertahan.replace(/<[^>]+>/g, "").trim();
  if (teks !== `${nama}. ${PHRASE_ID}`) m.push(`row: S2B-U02: the withheld ${jenis} row reads «${teks}», not «${nama}. ${PHRASE_ID}»`);
  if (/\d/.test(teks)) m.push(`row: S2B-U02: the withheld ${jenis} row carries a digit: «${teks}»`);
  if (!/data-belum-dapat/.test(tertahan) || !/data-baris-tujuan/.test(tertahan)) m.push(`row: S2B-U02: the withheld ${jenis} row lacks its hooks (data-baris-tujuan, data-belum-dapat)`);
  const ada = li.find((x) => x.includes(jenis === "kompetensi" ? "Pecahan senilai" : "Angkatan Satu")) ?? "";
  if (!/70\s?%/.test(ada) || /data-belum-dapat/.test(ada)) m.push(`row: S2B-U02: the row with a figure lost its figure or is marked withheld: «${ada.replace(/<[^>]+>/g, " ").trim()}»`);
  return m;
}

const BELUM = "src/components/bukti/BelumDapat.tsx";
const BLOK_ID = "Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.";
const BLOK_EN = "Figures are not shown here so that the result of a smaller part cannot be worked out from them.";
/** the leader's figures withheld for too few: three of them, each with its own counts (which must never be drawn) */
const KURANG = [
  { status: "below_minimum", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", have: 3, needed: 5 },
  { status: "below_minimum", metric_id: "class.participants", label_key: "metrik.peserta.label", have: 1, needed: 5 },
  { status: "below_minimum", metric_id: "class.topic_mastery", label_key: "metrik.topik.label", have: 4, needed: 5 },
];

export function periksaBlok(html: string, bahasa: "id" | "en", n: number): string[] {
  const m: string[] = [];
  const kalimat = bahasa === "id" ? BLOK_ID : BLOK_EN;
  const teks = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (n === 0) { if (html !== "") m.push("block: S2B-U04: no withheld figure draws something"); return m; }
  if (teks.split(kalimat).length !== 2) m.push(`block: S2B-U04: the block sentence is not drawn exactly once (${bahasa})`);
  if (!/data-blok-kalimat/.test(html)) m.push("block: S2B-U04: the sentence lacks its hook (data-blok-kalimat)");
  const li = html.match(/<li\b[\s\S]*?<\/li>/g) ?? [];
  if (li.length !== n) m.push(`block: S2B-U04: ${li.length} rows for ${n} withheld figures`);
  if (html.indexOf("data-blok-kalimat") > html.indexOf("<li")) m.push("block: S2B-U04: the sentence does not come directly after the heading, before the rows");
  const frasa = bahasa === "id" ? "Belum dapat disimpulkan." : "Not enough evidence to say yet.";
  for (const x of li) { const t = x.replace(/<[^>]+>/g, "").trim(); if (!t.endsWith(`. ${frasa}`) || /\d/.test(t) || !/data-belum-dapat/.test(x)) m.push(`block: S2B-U04: a row is not «{name}. ${frasa}» with no digit and its hook: «${t}»`); }
  if (/\d/.test(teks)) m.push(`block: S2B-U04: a digit is drawn in the block: «${teks.slice(0, 160)}»`);
  if (/pindah|moved|kelas|class|murid|student/i.test(kalimat) !== false) m.push("block: S2B-U04: the sentence names a cause, a class or a learner");
  return m;
}

const HALAMAN_PEMIMPIN = ["src/app/pimpinan/page.tsx", "src/app/pimpinan/[simpul]/page.tsx"];

/** every leader page draws its withheld-for-too-few figures through the one block and leaves the other absence cards as cards */
export function periksaHalaman(nama: string, src: string): string[] {
  const m: string[] = [];
  if (!/<BelumDapat\b/.test(src)) m.push(`page: S2B-U04b: ${nama} does not draw its withheld figures through BelumDapat`);
  if (!/!tertahanBelumCukup\(e\)/.test(src)) m.push(`page: S2B-U04b: ${nama} still draws a «not enough yet» card beside the block (the sentence would repeat)`);
  if (/\.map\(\(e, i\) => \(\s*<KartuKetiadaan/.test(src.replace(/\s+/g, " ").replace(/\{absen\.filter[^}]*\}\)/g, "")) && !/tertahanBelumCukup/.test(src)) m.push(`page: S2B-U04b: ${nama} draws every absence as a card`);
  return m;
}

const KELAS = "src/components/laporan/KomposisiKelas.tsx";

/** a leader's class view with every figure withheld for too few: n learners sat, and the cause named by `sebab` on the topic row */
export function kelasTertahan(n: number, sebab: "learners" | "class" | "moved") {
  const topik = { status: "ok", metric_id: "class.topic_mastery", label_key: "metrik.topik.label", sample: n,
    value: [{ objective_id: "o1", competency: "Pecahan senilai", title: null, mean_score: null, learners: n, needed: 5, withheld: sebab }] };
  const naik = { status: "below_minimum", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", have: n, needed: 5 };
  const pita = { status: "below_minimum", metric_id: "class.readiness_distribution", label_key: "metrik.kesiapan.label", have: n, needed: 5, population: { placed: 20, assessed: n, not_yet: 20 - n } };
  return [topik, naik, pita];
}
const BAB = (n: number) => ({ status: "ok", metric_id: "class.chapter_mastery", label_key: "metrik.bab.label", sample: n, value: [{ plp_release_id: "r1", chapter: "Bab Satu", learners: n, needed: 5, mean_mastery: null }] });

export function periksaKelas(a: string, b: string, nama: string): string[] {
  const m: string[] = [];
  if (a !== b) m.push(`class view: S2B-U05: ${nama}: the two renders differ (a leader could tell them apart)`);
  const teks = a.replace(/<[^>]+>/g, " ");
  if (/\d+ murid|perlu \d|needed|so far/i.test(teks)) m.push(`class view: S2B-U05: ${nama}: a count of learners is drawn: «${teks.replace(/\s+/g, " ").slice(0, 200)}»`);
  return m;
}

/** the class report decides the reader's persona by the reader's relation to the class, never by the dari (from where) parameter */
export function periksaPersona(src: string): string[] {
  const m: string[] = [];
  const k = /const untuk: Persona = ([^;]*);/.exec(src)?.[1] ?? "";
  if (!/tujuan === "MENGAJAR"/.test(k)) m.push("page: S2B-U05b: the persona is not decided by the reader's relation to the class (tujuan === MENGAJAR)");
  if (/\bdari\b|\basal\b/.test(k)) m.push("page: S2B-U05b: the persona is decided by the from-where parameter");
  return m;
}

/** «Kesiapan bukti»: a neutral surface (blue stays a reviewer's note), its figure larger, and its note drawn once on any page */
export function periksaKesiapan(css: string, ringkas: string, mapel: string, sekolah: string): string[] {
  const m: string[] = [];
  const kotak = /\.pin-kesiapan \{[^}]*\}/.exec(css)?.[0] ?? "";
  if (kotak === "") m.push("css: S2B-U07: the .pin-kesiapan rule is not found");
  if (/status-info/.test(kotak)) m.push(`css: S2B-U07: the readiness block is on the blue «info» surface: ${kotak}`);
  const angka = /\.pin-kesiapan-list \.pin-num \{[^}]*\}/.exec(css)?.[0] ?? "";
  if (!/font-size:\s*var\(--type-section\)/.test(angka)) m.push(`css: S2B-U07: the readiness figure is not larger (type-section): ${angka}`);
  const catatan = (src: string) => (src.match(/pimpinan\.kesiapan\.catatan/g) ?? []).length;
  if (catatan(ringkas) !== 1 || catatan(mapel) !== 1) m.push("component: S2B-U07: a readiness component does not draw its note exactly once");
  // the two components are alternatives on the school summary: never both on one page, so the note is drawn once
  const dua = /KesiapanMapel[\s\S]{0,200}RingkasKesiapan|\)\s*:\s*hKesiapan/.test(sekolah);
  if (!dua) m.push("page: S2B-U07: the school summary does not draw the readiness note as one OR the other component");
  return m;
}

/** the pages draw their sections through D1's one section primitive (Bagian), never a hand-built section with its own heading */
export function periksaSeksi(nama: string, src: string, tautan = true): string[] {
  const m: string[] = [];
  const kode = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  if (!/import Bagian from "@\/components\/blok\/Bagian"/.test(kode)) m.push(`page: S2B-U06: ${nama} does not import the section primitive (Bagian)`);
  if (!/<Bagian\b/.test(kode)) m.push(`page: S2B-U06: ${nama} draws no section through Bagian`);
  if (/<section\b/.test(kode)) m.push(`page: S2B-U06: ${nama} still hand-builds a section (a <section> of its own, with its own aria-labelledby or heading)`);
  if (/<h2 id="pin-[a-z-]+">/.test(kode)) m.push(`page: S2B-U06: ${nama} still hand-builds a section heading (an h2 with its own id)`);
  if (/judulBagian\(/.test(kode)) m.push(`page: S2B-U06: ${nama} still draws a section heading through judulBagian`);
  // spec row 6 (R5): the lists of destinations are row-links
  if (tautan && !/<BarisTautan\b/.test(kode)) m.push(`page: S2B-U06: ${nama} has no row-link (BarisTautan) for its lists of destinations`);
  return m;
}
// the pages and components whose sections are all drawn through the primitive; `tautan`: the file has a list of destinations (row-links)
const HALAMAN_SEKSI: { f: string; tautan: boolean }[] = [
  { f: "src/app/pendataan/page.tsx", tautan: true }, { f: "src/app/pimpinan/page.tsx", tautan: true }, { f: "src/app/pimpinan/[simpul]/page.tsx", tautan: false },
  { f: "src/components/laporan/KomposisiSekolah.tsx", tautan: false }, { f: "src/components/pimpinan/KesiapanMapel.tsx", tautan: false }, { f: "src/components/pimpinan/RingkasKesiapan.tsx", tautan: false },
];

// S2B-U03 (spec row 2): the callers of NilaiLaporan print no learner count of their own, and NilaiLaporan prints one only after its early
// return for a leader's withheld row, so a count never stands beside a withheld figure.
export function periksaSapuan(nilai: string, pemanggil: Record<string, string>): string[] {
  const m: string[] = [];
  const kode = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const n = kode(nilai);
  const ret = n.search(/persona === "staff" && \(tertahanTujuan \|\| tertahanAngkatan\)/);
  const first = n.search(/\bjumlah\(/);
  if (ret < 0) m.push("page: S2B-U03: NilaiLaporan has no early return for a leader's withheld row");
  else if (first >= 0 && first < ret) m.push("page: S2B-U03: NilaiLaporan prints a learner count before the leader's withheld-row return");
  for (const [f, src] of Object.entries(pemanggil)) {
    if (/\bjumlah\(/.test(kode(src)) && /<NilaiLaporan\b/.test(kode(src))) m.push(`page: S2B-U03: ${f} draws NilaiLaporan and prints a learner count of its own`);
  }
  return m;
}
const PEMANGGIL_NILAI = ["src/components/pimpinan/AngkaTerkelola.tsx", "src/components/laporan/KomposisiSekolah.tsx", "src/components/laporan/KomposisiKelas.tsx", "src/app/pimpinan/page.tsx", "src/app/pimpinan/[simpul]/page.tsx"];

// S2B-U12 (Bob's enforcement sweep of the owner's rule): on a leader-facing surface a withheld figure shows the phrase alone: no learner count, no cause
// (moved, small class, fewer than, a protected part), no participants figure. The one allowed count is the school's own Murid total (institution.participants).
export function periksaBersih(nama: string, html: string): string[] {
  const m: string[] = [];
  const t = html.replace(/<[^>]+>/g, " ").replace(/&#?\w+;/g, "'").replace(/\s+/g, " ");
  if (/\b\d+\s*(murid|peserta|students|participants)\b/i.test(t) || /\b(Sekarang|So far)\b[^.]*\d/.test(t) || /\b(perlu|needed)\s*\d/i.test(t)) m.push(`render: S2B-U12: ${nama}: a withheld figure sits beside a learner count: «${t.slice(0, 160)}»`);
  if (/kurang dari|fewer than|pindah kelas|moved class|terlalu sedikit|too few students|dilindungi|a protected/i.test(t)) m.push(`render: S2B-U12: ${nama}: a withheld figure names a cause: «${t.slice(0, 160)}»`);
  return m;
}
export const LAPORAN_PEMIMPIN = [
  "src/components/laporan/KomposisiSekolah.tsx", "src/components/laporan/KisiTopik.tsx", "src/components/laporan/KomposisiKelas.tsx", "src/components/bukti/BelumDapat.tsx",
  "src/components/bukti/NilaiLaporan.tsx", "src/components/pimpinan/KesiapanMapel.tsx", "src/components/pimpinan/RingkasKesiapan.tsx", "src/components/pimpinan/AngkaTerkelola.tsx",
  "src/app/pimpinan/page.tsx", "src/app/pimpinan/[simpul]/page.tsx", "src/app/dekan/ringkasan/page.tsx", "src/app/edukator/ringkasan/page.tsx",
];
// a leader-facing file never draws a cause or count key for a withheld figure; the retired keys and the count sentences are named once here
export function periksaKunciTertahan(nama: string, src: string): string[] {
  const kode = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const m: string[] = [];
  for (const k of ["ranah_tertahan.murid", "ranah_tertahan.kelas", "ranah_tertahan.pindah", "angkatan_belum", "mapel_belum", "pimpinan.kelas.bukti_saja", "pimpinan.kelas.belum", "ketiadaan.dilindungi", "laporan.kisi.belum\""]) {
    if (kode.includes(k)) m.push(`source: S2B-U12: ${nama} draws the cause or count key «${k}»`);
  }
  return m;
}

// S2B-U13 (Bob; Z-UX): the session strip's name menu button had its 2 px focus ring clipped by the strip's own overflow: hidden. The strip keeps its ellipsis, so the room for the ring is made
// INSIDE the clip: padding at least the ring's width on every side, taken back by an equal negative margin so the layout does not move.
export function periksaCincin(css: string): string[] {
  const m: string[] = [];
  const blok = /\n\.pin-sesi-ket \{([^}]*)\}/.exec(css)?.[1] ?? "";
  if (!blok) return ["css: S2B-U13: the .pin-sesi-ket rule was not found"];
  if (/overflow:\s*hidden/.test(blok) && !(/padding:\s*var\(--space-1\)/.test(blok) && /margin:\s*calc\(-1\s*\*\s*var\(--space-1\)\)/.test(blok))) m.push("css: S2B-U13: .pin-sesi-ket clips its children (overflow: hidden) with no room inside the clip for a 2 px focus ring (padding var(--space-1) with an equal negative margin)");
  return m;
}

// S2B-U12 (a), the sweep by imports and key families (Bob; Sharon's design): every file that imports a component drawing a result, a withheld state or a cause is either a LEADER file
// (checked) or on the short EDUCATOR_ONLY allowlist with its reason; an unclassified importer fails, so a new page that imports a report component is caught. A leader file draws no
// withheld-state count or cause key (ketiadaan.jumlah/dilindungi, laporan.bab.belum, keliru_tertahan, mapel_belum, bagian_tertahan) and calls no count sentence, unless it is the one shared
// definition (KartuKetiadaan) or the reference sits under a persona gate (`pemimpin`, `institution.participants`) within the few lines above it.
export const KOMPONEN_LAPORAN = ["KartuKetiadaan", "BelumDapat", "NilaiLaporan", "PopulasiKelas", "PasanganBukti", "KisiTopik", "KomposisiKelas", "KomposisiSekolah", "KomposisiMurid", "AngkaTerkelola", "RingkasKesiapan", "KesiapanMapel", "HasilKelas"];
export const SAJA_PENGAJAR: Array<[RegExp, string]> = [
  [/^src\/app\/mengajar\//, "the educator's own class (the mengajar context; its pages open with the educator guard and a refusal page for anyone who is not that class's educator)"],
  [/^src\/app\/belajar\//, "the learner's own result (not a leader surface)"],
];
export const SAMA_SEMUA = [/^src\/components\//]; // components are checked by what they reference, whoever imports them
const KELUARGA_TERTAHAN = /ketiadaan\.jumlah|ketiadaan\.dilindungi|laporan\.bab\.belum|laporan\.komposisi\.keliru_tertahan|laporan\.sekolah\.mapel_belum|mengajar\.bukti\.bagian_tertahan|laporan\.metrik\.dilindungi/;
export function periksaSapuanImpor(berkas: Record<string, string>): string[] {
  const m: string[] = [];
  const kode = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const impor = new RegExp(`import[^;]*\\b(${KOMPONEN_LAPORAN.join("|")})\\b`);
  for (const [f, src] of Object.entries(berkas)) {
    const k = kode(src);
    const memuat = impor.test(k) || /KomposisiKelas|KomposisiSekolah/.test(f);
    if (!memuat) continue;
    const saja = SAJA_PENGAJAR.find(([r]) => r.test(f));
    if (saja) continue;
    const baris = k.split("\n");
    baris.forEach((ln, i) => {
      if (f.endsWith("/KartuKetiadaan.tsx")) return;
      const jendela = baris.slice(Math.max(0, i - 10), i + 1).join("\n");
      if (KELUARGA_TERTAHAN.test(ln) && !/pemimpin/.test(jendela)) m.push(`source: S2B-U12: ${f}:${i + 1}: a leader-facing file draws a withheld-state count or cause key outside a persona gate`);
      if (/\b(kalimatJumlah|kalimatDilindungi|kalimatJumlahOrang)\(/.test(ln) && !/institution\.participants|pemimpin/.test(jendela)) m.push(`source: S2B-U12: ${f}:${i + 1}: a leader-facing file calls a count sentence outside the school's own Murid total or a persona gate`);
    });
    // why U12 first missed the class node page (Z-UX's S2B-Q2): the class Murid card is an ELIGIBLE figure (status ok, «Murid 1») and the «N murid di kelas ini · N sudah mengerjakan …» line is the readiness
    // population: neither is a withheld-state key, so the key families never saw them. Two structural rules close it: (c) a leader file that draws the managed figures (AngkaTerkelola) must leave the class
    // participants figure out; (d) the class population line (PopulasiKelas) is drawn only under a persona gate.
    // (c) by CALL, not by key (Sharon's S2B-J5): every file that asks the leader's evidence read (buktiPimpinan / buktiPerKelas) is safe only because that one authority leaves the class participants
    // figure out; a file that draws the managed figures without asking it must leave the figure out itself
    const panggilBukti = /\b(buktiPimpinan|buktiPerKelas)\(/.test(k) && f !== "src/lib/pimpinan.ts";
    if (panggilBukti) { const lib = berkas["src/lib/pimpinan.ts"]; const g = lib ? periksaSimpulKelas(lib) : ["the leader's evidence read (src/lib/pimpinan.ts) was not read"]; for (const x of g) m.push(`${x} (asked by ${f})`); }
    if (/import[^;]*\bAngkaTerkelola\b/.test(k) && !panggilBukti && !/class\.participants/.test(k)) m.push(`source: S2B-U12: ${f}: a leader-facing file draws the managed figures but never leaves the class participants figure (the Murid card) out`);
    baris.forEach((ln, i) => {
      if (/<PopulasiKelas\b/.test(ln) && !/pemimpin|persona !== "staff"/.test(baris.slice(Math.max(0, i - 6), i + 1).join("\n"))) m.push(`source: S2B-U12: ${f}:${i + 1}: the class population line is drawn with no persona gate`);
    });
  }
  return m;
}

// DAISY-07-LAPORAN-02, restated (Bob's ruling): the class report read by a staff reader says the phrase alone for a figure not yet shown, and no «what will make a figure appear» line (the line would
// tell nobody-sat from some-sat); only the educator's own class report keeps that line.
export function periksaKelasPemimpin(jalan: string, teks: string, muncul: readonly string[], lead: RegExp, frasa: string, adaTakAdaAngka: boolean): string[] {
  const m: string[] = [];
  if (muncul.some((x) => teks.includes(x)) || lead.test(teks)) m.push(`page: S2B-U05e: ${jalan}: a leader's class report says what will make a figure appear (it tells the states apart)`);
  if (adaTakAdaAngka && !teks.includes(frasa)) m.push(`page: S2B-U05e: ${jalan}: a leader's class report with no figure yet does not say the phrase`);
  return m;
}

// S2B-J5 (Sharon; Z-UX's S2B-Q2): the leader's evidence read is the ONE authority: both reads (the node's figures and each class's) leave the class participants figure out through
// untukPemimpin (src/lib/peserta-kelas.ts), so every page that draws them, now or later, cannot draw the Murid card.
export function periksaSimpulKelas(libPimpinan: string): string[] {
  const k = libPimpinan.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const m: string[] = [];
  if (!/return untukPemimpin\(out, terbaca\);/.test(k)) m.push("source: S2B-U05f: the node's evidence read (buktiPimpinanDari) does not leave the class participants figure out through untukPemimpin");
  if (!/bukti: untukPemimpin\(bukti, terbaca\)/.test(k)) m.push("source: S2B-U05f: each class's evidence read (buktiPerKelasDari) does not leave the class participants figure out through untukPemimpin");
  return m;
}

export const s2bBlokTests: SelfTest[] = [
  {
    id: "S2B-U01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const render = muat(repoRoot, {}, NILAI);
      for (const n of [1, 8, 9, 20]) {
        const h = periksaDaftar(render({ entry: daftar(n), locale: "id", persona: "staff" }, ""), n);
        c.expect(h.length === 0, h.join("; "));
      }
      const lama = muat(repoRoot, { primitif: (src) => { const y = src.replaceAll('from "./', 'from "@/components/bukti/').replace(".map((row, i) => {", ".slice(0, 8).map((row, i) => {"); if (y === src) throw new Error("PLANT_MISSED: the list's map was not found"); return y; } }, NILAI);
      tolak(c, "the old cut at eight, at nine rows", periksaDaftar(lama({ entry: daftar(9), locale: "id", persona: "staff" }, ""), 9), /draw 8 rows/);
      const sumber = baca(repoRoot, NILAI);
      c.expect(!/\.slice\(\s*0\s*,\s*8\s*\)/.test(sumber), "the source still cuts the list at eight");
      return c.verdict("renders the real list (src/components/bukti/NilaiLaporan.tsx, compiled and run in a child process) to rendered markup with 1, 8, 9 and 20 objectives: every objective is drawn, none is cut (the leader's list had a cut at eight); plant: the old cut at eight is red at nine rows; and the source holds no slice(0, 8)");
    },
  },
  {
    id: "S2B-U08a", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hle = baca(repoRoot, "src/lib/hle.ts");
      const nyata = periksaKataA(hle);
      c.expect(nyata.length === 0, nyata.join("; "));
      tolak(c, "an English count put before its noun again", periksaKataA(hle.replace("{n} orang menunggu akun.\", en: \"People waiting for an account: {n}.\"", "{n} orang menunggu akun.\", en: \"{n} people are waiting for an account.\"")), /aktivasi\.tunggu\.jumlah/);
      tolak(c, "a key missing", periksaKataA(hle.replace('"aktivasi.galat.dipakai":', '"aktivasi.galat.dipakai_x":')), /aktivasi\.galat\.dipakai/);
      return c.verdict("reads the dictionary source (src/lib/hle.ts): Daisy's 17 ARS2B keys (S2B-KATA-TABEL.md section A) are each in the dictionary with exactly her Indonesian and her English (the English counts agreement-free, the three «address already used» lines one neutral sentence, the two refusals naming no cause); plants: an English count back before its noun and a missing key are each red");
    },
  },
  {
    id: "S2B-U08b", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hle = baca(repoRoot, "src/lib/hle.ts");
      const nyata = periksaKataB(hle);
      c.expect(nyata.length === 0, nyata.join("; "));
      tolak(c, "a retired cause line back", periksaKataB(hle + '\n  "laporan.sekolah.ranah_tertahan.pindah.satu": { default: "x", en: "y" },'), /retired key/);
      tolak(c, "the uji family dropped", periksaKataB(hle.replaceAll('"laporan.sekolah.ranah_tertahan.uji.satu"', '"x.uji.satu"')), /must stay/);
      tolak(c, "the block sentence naming a cause", periksaKataB(hle.replace("agar hasil bagian yang lebih kecil", "karena murid pindah, agar hasil bagian yang lebih kecil")), /laporan\.belum_dapat_disimpulkan\.blok/);
      return c.verdict("reads the dictionary source (src/lib/hle.ts): Daisy's design-block keys (the phrase «Belum dapat disimpulkan.», the one block sentence, the neutral readiness note, the bab line, the school total label, the educator-only count line, the count-free «semua» line) each exactly her Indonesian and English; the retired school-summary cause lines (murid, kelas, pindah, with their «semua» variants) are gone from the source and the .uji.* family stays; plants: a retired line back, the uji family dropped and a block sentence naming a cause are each red");
    },
  },
  {
    id: "S2B-U02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const tempat = { k1: "Angkatan Satu", k2: "Angkatan Dua" };
      const render = muat(repoRoot, {}, NILAI);
      for (const jenis of ["kompetensi", "angkatan"] as const) {
        const h = periksaTertahan(render({ entry: campur(jenis), locale: "id", persona: "staff", tempat }, ""), jenis);
        c.expect(h.length === 0, h.join("; "));
      }
      // S2B-W1 (Z-UX; Daisy's join rule): the name is trimmed, then joined to the phrase with one space if it already ends in . ! ? or …, otherwise with «. »
      const FRASA = { id: "Belum dapat disimpulkan.", en: "Not enough evidence to say yet." } as const;
      for (const bahasa of ["id", "en"] as const) {
        for (const [nama, harap] of [["Menyelesaikan persamaan linear satu variabel.", "variabel. "], ["Apakah ini benar?", "benar? "], ["Pecahan", "Pecahan. "], ["Pecahan  ", "Pecahan. "], ["Selesai…", "Selesai… "]] as const) {
          const e = { status: "ok", metric_id: "school.mastery_by_domain", value: [{ competency: nama, mean_score: null, learners: 2, needed: 5, withheld: "learners" }] };
          const tt = render({ entry: e, locale: bahasa, persona: "staff", tempat }, "").replace(/<[^>]+>/g, "|").replace(/\|+/g, "|").replace(/\s+/g, " ");
          c.expect(tt.includes(`${harap}${FRASA[bahasa]}`) && !/\.\.|\?\.|…\.|\s\./.test(tt.replace(FRASA[bahasa], "")), `a withheld row named «${nama}» is not joined as «${harap}${FRASA[bahasa]}» (${bahasa}): «${tt.slice(0, 160)}»`);
        }
      }
      // the educator's own class report keeps its progress line (Pete's spec row 2): the same row still carries its learners for an educator
      const guru = render({ entry: campur("kompetensi"), locale: "id", persona: "educator", tempat }, "").replace(/<[^>]+>/g, " ");
      c.expect(/\b4 murid/.test(guru), `the educator's own row lost her progress line: «${guru.trim().slice(0, 200)}»`);
      const lama = muat(repoRoot, { primitif: (src) => { const y = src.replaceAll('from "./', 'from "@/components/bukti/').replace('persona === "staff" && (tertahanTujuan', 'false && (tertahanTujuan'); if (!y.includes("false && (tertahanTujuan")) throw new Error("PLANT_MISSED: the leader's withheld branch was not found"); return y; } }, NILAI);
      tolak(c, "a withheld row printing its count again", periksaTertahan(lama({ entry: campur("kompetensi"), locale: "id", persona: "staff", tempat }, ""), "kompetensi"), /reads|digit|hooks/);
      return c.verdict("renders the real list (src/components/bukti/NilaiLaporan.tsx, compiled and run in a child process) for a leader reader with one objective with a figure and one withheld, and one cohort row with a figure and one withheld: each withheld row reads exactly «{name}. Belum dapat disimpulkan.» with no digit and carries its hooks (data-baris-tujuan, data-belum-dapat), the row with a figure keeps it; the educator's own row keeps her learners; plant: the withheld row printing its count again is red");
    },
  },
  {
    id: "S2B-U04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const render = muat(repoRoot, {}, BELUM);
      for (const bahasa of ["id", "en"] as const) {
        const h = periksaBlok(render({ entries: KURANG, locale: bahasa, persona: "staff" }, ""), bahasa, 3);
        c.expect(h.length === 0, h.join("; "));
      }
      c.expect(periksaBlok(render({ entries: [], locale: "id", persona: "staff" }, ""), "id", 0).length === 0, "an empty list draws something (none withheld, none drawn)");
      const lain = [{ status: "not_permitted", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label" }, { status: "below_minimum", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", withheld: { reason: "definitions" } }];
      c.expect(render({ entries: lain, locale: "id", persona: "staff" }, "") === "", "a refusal or a «more than one test» figure was drawn by the block (they keep their own cards)");
      const sertaTiap = muat(repoRoot, { primitif: (src) => { const y = src.replaceAll('from "./', 'from "@/components/bukti/').replace("{s(\"laporan.belum_dapat_disimpulkan.blok\")}", "{s(\"laporan.belum_dapat_disimpulkan.blok\")}{s(\"laporan.belum_dapat_disimpulkan.blok\")}"); if (y === src.replaceAll('from "./', 'from "@/components/bukti/')) throw new Error("PLANT_MISSED: the block sentence was not found"); return y; } }, BELUM);
      tolak(c, "the sentence drawn twice", periksaBlok(sertaTiap({ entries: KURANG, locale: "id", persona: "staff" }, ""), "id", 3), /not drawn exactly once/);
      return c.verdict("renders the real block (src/components/bukti/BelumDapat.tsx, compiled and run in a child process) for three withheld figures in Indonesian and English: the one block sentence is drawn exactly once, with its hook, directly before the rows; each row is «{figure}. Belum dapat disimpulkan.» with no digit and its hook; no list draws nothing; a refusal and a «more than one test» figure are left to their own cards; plant: the sentence drawn twice is red");
    },
  },
  {
    id: "S2B-U04b", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const h of HALAMAN_PEMIMPIN) {
        const src = baca(repoRoot, h);
        const nyata = periksaHalaman(h, src);
        c.expect(nyata.length === 0, nyata.join("; "));
        tolak(c, `${h} back to one card per absence`, periksaHalaman(h, src.replaceAll("<BelumDapat", "<Div").replaceAll("!tertahanBelumCukup(e)", "true")), /does not draw|still draws/);
      }
      return c.verdict("reads the source of the leader's pages (/pimpinan, which draws the school's figures and each class's, and /pimpinan/[simpul]): their figures withheld for too few go through the one block (BelumDapat), the other absence cards stay cards and none of the «not enough yet» cards is drawn beside the block; plants: each page back to one card per absence is red");
    },
  },
  {
    id: "S2B-U05", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const render = muat(repoRoot, {}, KELAS);
      const p = (n: number, sebab: "learners" | "class" | "moved") => ({ entries: kelasTertahan(n, sebab), perBab: BAB(n), locale: "id", persona: "staff", jenis: "LEARNER", namaKelas: "5C", buktiHref: null, target: 0.7, titik: null, awalAkhir: null });
      for (const bahasa of ["id", "en"]) {
        const q = (n: number, sebab: "learners" | "class" | "moved") => ({ ...p(n, sebab), locale: bahasa });
        // (a) no evidence against ONE learner's evidence; (b) the moved-learner cause against the small-class cause
        const a0 = periksaKelas(render(q(0, "learners"), ""), render(q(1, "learners"), ""), `nobody sat against one learner (${bahasa})`);
        c.expect(a0.length === 0, a0.join("; "));
        const b0 = periksaKelas(render(q(1, "moved"), ""), render(q(1, "class"), ""), `the moved-learner cause against the small-class cause (${bahasa})`);
        c.expect(b0.length === 0, b0.join("; "));
      }
      // the plant: the leader treated as the educator (the page's reader check undone) tells «nobody» from «one learner» again
      const lama = muat(repoRoot, { primitif: (src) => { const y = src.replaceAll('from "./', 'from "@/components/laporan/').replace('const pemimpin = untuk === "staff";', "const pemimpin = false;"); if (!y.includes("const pemimpin = false;")) throw new Error("PLANT_MISSED: the leader's switch was not found"); return y; } }, KELAS);
      const tanam = periksaKelas(lama(p(0, "learners"), ""), lama(p(1, "learners"), ""), "the plant");
      c.expect(tanam.length > 0, "plant not caught: the leader read as the educator renders nobody-sat and one-learner identically");
      // the educator's own class report keeps her progress line (the same data, persona educator, still says how many sat)
      const guru = render({ ...p(1, "learners"), persona: "educator" }, "").replace(/<[^>]+>/g, " ");
      c.expect(/\b1 murid/.test(guru) || /Sekarang 1 murid/.test(guru), `the educator's own report lost her progress line: «${guru.replace(/\s+/g, " ").slice(0, 200)}»`);
      return c.verdict("renders the real class report (src/components/laporan/KomposisiKelas.tsx, compiled and run in a child process) for a leader reader (persona staff, the reader's relation to the class, as /edukator/ringkasan decides it, never the dari=pimpinan parameter) with every figure withheld: the render for a class where nobody sat is byte-identical to the render for a class where ONE learner sat, and the render for the moved-learner cause is byte-identical to the small-class cause, in Indonesian and English, and no count of learners is drawn; the educator's own report keeps her progress line");
    },
  },
  {
    id: "S2B-U05b", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = baca(repoRoot, "src/app/edukator/ringkasan/page.tsx");
      const nyata = periksaPersona(src);
      c.expect(nyata.length === 0, nyata.join("; "));
      tolak(c, "the persona decided by the dari parameter", periksaPersona(src.replace(/const untuk: Persona = [^;]*;/, 'const untuk: Persona = dari === "pimpinan" ? "staff" : "educator";')), /relation|from-where/);
      return c.verdict("reads the source of the class report entry (src/app/edukator/ringkasan/page.tsx): the reader's persona is decided by the reader's own relation to the class (they teach it), never by the dari=pimpinan parameter, so a leader who arrives from the leader's page gets the leader's view and cannot be given the educator's by an address; plant: the persona decided by the dari parameter is red");
    },
  },
  {
    id: "S2B-U07", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = baca(repoRoot, "src/app/experience.css");
      const ringkas = baca(repoRoot, "src/components/pimpinan/RingkasKesiapan.tsx"), mapel = baca(repoRoot, "src/components/pimpinan/KesiapanMapel.tsx"), sekolah = baca(repoRoot, "src/components/laporan/KomposisiSekolah.tsx");
      const nyata = periksaKesiapan(css, ringkas, mapel, sekolah);
      c.expect(nyata.length === 0, nyata.join("; "));
      tolak(c, "the blue surface back", periksaKesiapan(css.replace(/(\.pin-kesiapan \{[^}]*background:\s*)var\(--surface-1\)/, "$1var(--status-info-soft)"), ringkas, mapel, sekolah), /blue/);
      tolak(c, "the note drawn twice in one component", periksaKesiapan(css, ringkas + 'pimpinan.kesiapan.catatan', mapel, sekolah), /exactly once/);
      return c.verdict("reads experience.css and the readiness components: «Kesiapan bukti» is on a neutral surface, never the blue «info» ground (blue stays a reviewer's note), its figure is set larger, and its note (pimpinan.kesiapan.catatan) is drawn exactly once by each component, which are alternatives on the school summary and never both on a page; plants: the blue surface back and the note drawn twice are each red");
    },
  },
  {
    id: "S2B-U03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const nilai = baca(repoRoot, "src/components/bukti/NilaiLaporan.tsx");
      const pem = Object.fromEntries(PEMANGGIL_NILAI.map((f) => [f, baca(repoRoot, f)]));
      const nyata = periksaSapuan(nilai, pem);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(Object.values(pem).some((x) => /<NilaiLaporan\b/.test(x)), "no caller of NilaiLaporan was found (the sweep reads nothing)");
      tolak(c, "a count printed before the withheld return", periksaSapuan('const a = jumlah(x);\n' + nilai, pem), /before the leader's withheld-row return/);
      tolak(c, "no early return", periksaSapuan(nilai.replace('persona === "staff" && (tertahanTujuan || tertahanAngkatan)', "false"), pem), /no early return/);
      tolak(c, "a caller printing its own count", periksaSapuan(nilai, { "x.tsx": "<NilaiLaporan />{jumlah(e.learners)}" }), /prints a learner count of its own/);
      return c.verdict("reads the source of NilaiLaporan and of every page and component that draws it (Pimpinan, its branch page, the class and school reports, the managed figures): a caller prints no learner count of its own, and NilaiLaporan prints one only after its early return for a leader's withheld row, so no count stands beside a withheld figure; plants: a count printed before that return, no early return, and a caller printing its own count are each red");
    },
  },
  {
    id: "S2B-U09", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const SEK = "src/components/laporan/KomposisiSekolah.tsx";
      const render = muat(repoRoot, {}, SEK);
      const kohort = (sebab: string) => [{ status: "ok", readiness: "OK", metric_id: "institution.cohort_comparison", label_key: "metrik.perbandingan_kohort.label",
        value: [{ cohort_node_id: "c1", recorded: true, learners: 2, needed: 5, mean_mastery: null, withheld: sebab }] }];
      const teks = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const BATAS = /kurang dari|fewer than|pindah|moved|terlalu sedikit|too few|under|di bawah/i;
      for (const bahasa of ["id", "en"]) {
        const hasil = ["learners", "class", "moved"].map((x) => render({ entries: kohort(x), locale: bahasa, tempat: { c1: "Angkatan 2026" } }, ""));
        c.expect(hasil[0] === hasil[1] && hasil[1] === hasil[2], `a withheld cohort row's markup differs by cause (${bahasa}): too few, class too small and moved are told apart`);
        const t = teks(hasil[0]!);
        c.expect((hasil[0]!.match(/data-blok-kalimat/g) ?? []).length === 1, `the block sentence is not drawn exactly once over the withheld cohort rows (${bahasa})`);
        c.expect(/Angkatan 2026\. (Belum dapat disimpulkan\.|Not enough evidence to say yet\.)/.test(t), `the cohort row is not «{name}. phrase» (${bahasa}): «${t.slice(0, 200)}»`);
        c.expect(!BATAS.test(t.replace(/Angkatan 2026\. (Belum dapat disimpulkan\.|Not enough evidence to say yet\.)/, "")), `a withheld cohort row still says a cause or a threshold (${bahasa}): «${t.slice(0, 240)}»`);
      }
      // plants, one per cause: the old cause-dependent sentence drawn again for that cause is caught (the three renderings differ)
      for (const sebab of ["learners", "class", "moved"]) {
        const lama = muat(repoRoot, { primitif: (src) => {
          const y = src.replaceAll('from "./', 'from "@/components/laporan/').replace(/\{sambungFrasa\(r\.cohort_node_id[^}]*\)\}/, `{r.withheld === "${sebab}" ? "sebab: ${sebab}" : "x"}`);
          if (y === src) throw new Error("PLANT_MISSED: the cohort line was not found");
          return y;
        } }, SEK);
        const h = ["learners", "class", "moved"].map((x) => lama({ entries: kohort(x), locale: "id", tempat: { c1: "Angkatan 2026" } }, ""));
        c.expect(!(h[0] === h[1] && h[1] === h[2]), `plant not caught: a cause-dependent cohort line for «${sebab}» renders identically`);
      }
      return c.verdict("renders the real school summary (src/components/laporan/KomposisiSekolah.tsx, compiled and run in a child process) for a withheld cohort row under each cause (too few learners, a class too small, a learner who moved), ID and EN: the three renderings are byte-identical, each reads «{name}. Belum dapat disimpulkan.» (EN «Not enough evidence to say yet.») and none says a cause or a threshold, so the causes cannot be told apart on a leader's surface");
    },
  },
  {
    id: "S2B-U10", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const KISI = "src/components/laporan/KisiTopik.tsx";
      const render = muat(repoRoot, {}, KISI);
      const kolom = (have: number) => [{ id: "k1", nama: "Kelas 5A", topik: { status: "below_minimum", readiness: "INSUFFICIENT_EVIDENCE", metric_id: "class.topic_mastery", label_key: "metrik.topik.label", have, needed: 5 }, target: 0.7, populasi: null, kenaikan: null }];
      const teks = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&#?\w+;/g, "'").replace(/\s+/g, " ").trim();
      for (const bahasa of ["id", "en"]) {
        const hasil = [0, 1, 3].map((n) => render({ kolom: kolom(n), locale: bahasa, huruf: "A" }, ""));
        c.expect(hasil[0] === hasil[1] && hasil[1] === hasil[2], `the topic grid's class header differs by how many learners sat (0, 1, 3) (${bahasa})`);
        const t = teks(hasil[1]!);
        c.expect(!/\d/.test(t.replace(/Kelas 5A/g, "")) , `the topic grid prints a count for a withheld class (${bahasa}): «${t.slice(0, 200)}»`);
        c.expect(/(Belum dapat disimpulkan\.|Not enough evidence to say yet\.)/.test(t), `the withheld class is not said as the phrase (${bahasa}): «${t.slice(0, 200)}»`);
      }
      // the per-class section of /pimpinan: zero sittings and below-threshold are the same cell for a leader (Pete's application of row 4)
      const hal = baca(repoRoot, "src/components/pimpinan/KelasBukti.tsx").replace(/\/\*[\s\S]*?\*\//g, "");
      c.expect(!/pimpinan\.kelas\.bukti_saja|pimpinan\.kelas\.belum\b/.test(hal) && /pimpinan\.kelas\.ada/.test(hal) && /laporan\.belum_dapat_disimpulkan/.test(hal),
        "the per-class section still tells «nobody sat» from «below the minimum» (pimpinan.kelas.belum / bukti_saja), or does not say the phrase");
      return c.verdict("renders the real topic grid (src/components/laporan/KisiTopik.tsx, compiled and run in a child process) for a withheld class where 0, 1 and 3 learners sat, ID and EN: the three renderings are byte-identical, hold no number, and say the phrase alone; and reads the source of /pimpinan: the «Per kelas» section does not tell zero sittings from below the minimum (the two retired status keys are not drawn), it says the phrase");
    },
  },
  {
    id: "S2B-U11", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const BAG = "src/components/blok/Bagian.tsx";
      // what a screen reader reads of the eyebrow: the text outside every aria-hidden element
      const dibaca = (h: string) => h.replace(/<span[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const render = muat(repoRoot, {}, BAG);
      for (const [bahasa, kata] of [["id", "Bagian"], ["en", "Section"]] as const) {
        const h = render({ id: "x", tingkat: 2, huruf: "A", kataHuruf: kata, judul: "Judul" }, "");
        c.expect(dibaca(h).startsWith(`${kata} A`), `a lettered section does not read «${kata} A» (${bahasa}): «${dibaca(h)}»`);
        c.expect(/<span class="pin-bagian-huruf" aria-hidden="true">A<\/span>/.test(h), `the visible letter badge is not decoration (${bahasa}): the letter would be read twice`);
      }
      // plants: the letter only in an aria-hidden badge (the read-aloud text gone) reads nothing of it
      const lama = muat(repoRoot, { primitif: (src) => { const y = src.replace(/\{huruf && kataHuruf \? <span className="pin-sr">\{huruf\}<\/span> : null\}/, "").replace(/\{huruf && kataHuruf \? <span className="pin-sr">\{kataHuruf\} <\/span> : null\}/, ""); if (y === src) throw new Error("PLANT_MISSED: the read-aloud text was not found"); return y; } }, BAG);
      const tanam = dibaca(lama({ id: "x", tingkat: 2, huruf: "A", kataHuruf: "Bagian", judul: "Judul" }, ""));
      c.expect(!tanam.startsWith("Bagian A"), "plant not caught: a letter in an aria-hidden badge alone still reads «Bagian A»");
      return c.verdict("renders the real section primitive (src/components/blok/Bagian.tsx, compiled and run in a child process) with a letter, ID and EN: the section reads «Bagian A» / «Section A» to a screen reader (the word and the letter in screen-reader-only text) while the visible badge stays aria-hidden so it is not read twice; plant: the primitive with the read-aloud text removed (a letter in an aria-hidden badge alone) reads no letter");
    },
  },
  {
    id: "S2B-U05c", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const KM = "src/components/pimpinan/KesiapanMapel.tsx";
      const render = muat(repoRoot, {}, KM);
      const mapel = (ada: number) => [{ mapel: "Matematika", cukup: 1, semua: 2, belum: [{ kelas: "Kelas 7E", ada, perlu: 5 }] }];
      const FRASA = { id: "Belum dapat disimpulkan.", en: "Not enough evidence to say yet." } as const;
      for (const bahasa of ["id", "en"] as const) {
        const [a0, a2, a4] = [0, 2, 4].map((n) => render({ mapel: mapel(n), locale: bahasa, huruf: "A" }, ""));
        c.expect(a0 === a2 && a2 === a4, `the readiness per subject tells a class with nobody from a class with some or with almost enough (${bahasa}): the markup differs by how many sat`);
        const baris = (a0!.match(/<small>[\s\S]*?<\/small>/g) ?? []).join(" ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
        c.expect(baris.includes(`Kelas 7E. ${FRASA[bahasa]}`) && !/\d/.test(baris.replace("Kelas 7E", "")), `the not-yet class line is not «Kelas 7E. phrase» without a digit (${bahasa}): «${baris}»`);
        // the whole-school line keeps its «n of m classes»
        c.expect(/1/.test(a0!.replace(/<[^>]+>/g, " ")) && /2/.test(a0!.replace(/<[^>]+>/g, " ")), `the whole-school «n of m classes» line is gone (${bahasa})`);
      }
      // plants: a line printing the count; a line that tells none from some
      const tanam = (ubah: (y: string) => string) => muat(repoRoot, { primitif: (src) => { const y = ubah(src.replaceAll('from "./', 'from "@/components/pimpinan/')); if (y === src.replaceAll('from "./', 'from "@/components/pimpinan/')) throw new Error("PLANT_MISSED: the not-yet line was not found"); return y; } }, KM);
      const cetak = tanam((y) => y.replace(/\{m\.belum\.map\(\(r\) => sambungFrasa[\s\S]*?\.join\(" "\)\}/, '{m.belum.map((r) => r.kelas + ": " + (r as { ada?: number }).ada).join("; ")}'));
      const beda = tanam((y) => y.replace(/\{m\.belum\.map\(\(r\) => sambungFrasa[\s\S]*?\.join\(" "\)\}/, '{m.belum.map((r) => r.kelas + ((r as { ada?: number }).ada === 0 ? " belum ada" : " sudah ada")).join("; ")}'));
      const p0 = (f: ReturnType<typeof tanam>, n: number) => f({ mapel: mapel(n), locale: "id", huruf: "A" }, "");
      c.expect(p0(cetak, 0) !== p0(cetak, 2) || /\d/.test((p0(cetak, 2).match(/<small>[\s\S]*?<\/small>/g) ?? []).join("").replace(/<[^>]+>/g, "")), "plant not caught: a line printing the count");
      c.expect(p0(beda, 0) !== p0(beda, 2), "plant not caught: a line telling none from some");
      return c.verdict("renders the real readiness per subject (src/components/pimpinan/KesiapanMapel.tsx, compiled and run in a child process) for a class below its minimum where 0, 2 and 4 learners sat, ID and EN: the rendered markup is byte-identical, the line reads «{class}. Belum dapat disimpulkan.» with no digit, and the whole-school «n of m classes» line stays; plants: a line printing the count, and a line that tells none from some, are each red");
    },
  },
  {
    id: "S2B-U12", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // (a0) the sweep by imports and key families over every importer of a report component under src (an importer that is neither checked nor on the educator-only allowlist is a failure)
      const semua: Record<string, string> = {};
      const jalan = (d: string) => { for (const e of readdirSync(join(repoRoot, d), { withFileTypes: true })) { const r = `${d}/${e.name}`; if (e.isDirectory()) jalan(r); else if (/\.(tsx|ts)$/.test(e.name)) semua[r] = baca(repoRoot, r); } };
      jalan("src/app"); jalan("src/components");
      semua["src/lib/pimpinan.ts"] = baca(repoRoot, "src/lib/pimpinan.ts");
      const importir = Object.keys(semua).filter((f) => new RegExp(`import[^;]*\\b(${KOMPONEN_LAPORAN.join("|")})\\b`).test(semua[f]!));
      c.expect(importir.length >= 12, `the sweep found only ${importir.length} importers of a report component (it reads too little)`);
      const tidakDikelaskan = importir.filter((f) => !SAJA_PENGAJAR.some(([r]) => r.test(f)) && !/^src\/(app\/(pimpinan|dekan|edukator)\/|components\/)/.test(f));
      c.expect(tidakDikelaskan.length === 0, `an importer of a report component is neither a leader file nor on the educator-only allowlist: ${tidakDikelaskan.join(", ")}`);
      const s0 = periksaSapuanImpor(semua);
      c.expect(s0.length === 0, s0.join("; "));
      tolak(c, "a withheld count key in a leader file", periksaSapuanImpor({ "src/app/pimpinan/baru/page.tsx": 'import { KisiTopik } from "@/components/laporan/KisiTopik";\nconst x = s("ketiadaan.jumlah.murid");' }), /withheld-state count or cause key/);
      tolak(c, "a count sentence in a leader file", periksaSapuanImpor({ "src/app/dekan/baru/page.tsx": 'import { KartuKetiadaan } from "@/components/bukti";\nconst x = kalimatJumlah(e, locale, "staff");' }), /count sentence/);
      tolak(c, "a leader page asking the evidence read while the read routes round the authority", periksaSapuanImpor({ "src/app/pimpinan/baru/page.tsx": 'import AngkaTerkelola from "@/components/pimpinan/AngkaTerkelola";\nconst b = await pim.buktiPimpinan(a, b);', "src/lib/pimpinan.ts": "export async function buktiPimpinanDari() { return out.filter(terbaca); }" }), /does not leave the class participants figure out/);
      tolak(c, "a leader page drawing the managed figures with no class participants exclusion", periksaSapuanImpor({ "src/app/pimpinan/baru/page.tsx": 'import AngkaTerkelola from "@/components/pimpinan/AngkaTerkelola";\nconst angka = bukti.filter((e) => e.status === "ok");' }), /never leaves the class participants figure/);
      tolak(c, "the class population line with no persona gate", periksaSapuanImpor({ "src/components/bukti/Baru.tsx": 'import { NilaiLaporan } from "@/components/bukti";\nconst x = 1;\n<PopulasiKelas populasi={p} locale={l} />' }), /no persona gate/);
      c.expect(periksaSapuanImpor({ "src/app/mengajar/[kelas]/baru/page.tsx": 'import { KartuKetiadaan } from "@/components/bukti";\nconst x = s("ketiadaan.jumlah.murid");' }).length === 0, "the educator-only allowlist does not hold the educator's own page");
      // (a) the leader-facing set, read as source: no cause or count key
      for (const f of LAPORAN_PEMIMPIN) { const h = periksaKunciTertahan(f, baca(repoRoot, f)); c.expect(h.length === 0, h.join("; ")); }
      // (b) the school summary (Dekan), rendered with every kind of withheld figure: the phrase alone, beside no count and no cause
      const SEK = "src/components/laporan/KomposisiSekolah.tsx";
      const render = muat(repoRoot, {}, SEK);
      const kurang = (metric: string, label: string, ekstra: Record<string, unknown> = {}) => ({ status: "below_minimum", readiness: "INSUFFICIENT_EVIDENCE", metric_id: metric, label_key: label, have: 3, needed: 5, ...ekstra });
      const lain = [
        kurang("institution.net_gain", "metrik.kenaikan_institusi.label"), kurang("institution.safety_gate_pass_rate", "metrik.gerbang_institusi.label", { not_applicable: 2 }),
        kurang("institution.verified_credentials", "metrik.sertifikat_institusi.label"), kurang("institution.competency_outcomes", "metrik.kompetensi.label"),
        kurang("institution.cohort_comparison", "metrik.perbandingan_kohort.label"),
        kurang("institution.net_gain", "metrik.kenaikan_institusi.label", { withheld: { reason: "subgroup", needed: 5 } }),
      ];
      for (const bahasa of ["id", "en"] as const) {
        const h = periksaBersih(`the school summary (${bahasa})`, render({ entries: lain, locale: bahasa, tempat: {} }, ""));
        c.expect(h.length === 0, h.join("; "));
      }
      // (c) the class report read by a leader, with a recurring-misconception figure whose patterns are withheld for being seen in few learners: no «fewer than» and no count of patterns
      const kelasR = muat(repoRoot, {}, "src/components/laporan/KomposisiKelas.tsx");
      const keliru = { status: "ok", metric_id: "class.misconceptions", label_key: "metrik.miskonsepsi.label", value: [], withheld: { reason: "patterns", count: 2, needed: 5 } };
      for (const bahasa of ["id", "en"] as const) {
        const h = periksaBersih(`the class report read by a leader (${bahasa})`, kelasR({ entries: [...kelasTertahan(1, "learners"), keliru], perBab: null, locale: bahasa, persona: "staff", jenis: "LEARNER", namaKelas: "5C", buktiHref: null, target: 0.7, titik: null, awalAkhir: null }, ""));
        c.expect(h.length === 0, h.join("; "));
      }
      // the school's own Murid total keeps its count (the one allowed count)
      const murid = render({ entries: [kurang("institution.participants", "metrik.peserta_institusi.label", { have: 4, needed: 10 })], locale: "id", tempat: {} }, "").replace(/<[^>]+>/g, " ");
      c.expect(/Sekarang 4 murid; perlu 10/.test(murid), `the school's own Murid total lost its count: «${murid.replace(/\s+/g, " ").slice(0, 160)}»`);
      // plants: a count beside a withheld figure, a cause, a retired key
      tolak(c, "a count beside a withheld figure", periksaBersih("x", "<p>Kenaikan</p><p>Sekarang 3 murid; perlu 5.</p>"), /learner count/);
      tolak(c, "a cause beside a withheld figure", periksaBersih("x", "<p>Kenaikan: belum ditampilkan, kurang dari 5 murid</p>"), /names a cause|learner count/);
      tolak(c, "a moved-learner cause", periksaBersih("x", "<p>ada murid yang pindah kelas lalu mengerjakan</p>"), /names a cause/);
      tolak(c, "a retired cause key", periksaKunciTertahan("x", 's("laporan.sekolah.angkatan_belum.pindah")'), /cause or count key/);
      return c.verdict("sweeps the leader-facing reporting set (the school summary, the topic grid, the class report, the withheld block, the objectives list, the readiness components, the managed figures, and the Pimpinan, branch, Dekan and class-report entries): read as source, none draws a cause or count key for a withheld figure; and the real school summary (the rendered markup of src/components/laporan/KomposisiSekolah.tsx, compiled and run in a child process) rendered with every kind of withheld school figure, ID and EN, shows the phrase alone beside no learner count and no cause, while the school's own Murid total keeps its count; plants: a count, a cause, a moved-learner cause and a retired key are each red");
    },
  },
  {
    id: "S2B-U05d", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // S2B-Q2 (Z-UX, Pete's application of row 4): on a leader's class view the Murid card (class.participants) is not a class count: the three class views below hold the same
      // other figures and differ ONLY in the participants figure (nobody, one learner, too few), and must render byte-identically; the educator's own report keeps her card
      const render = muat(repoRoot, {}, KELAS);
      const peserta = {
        nobody: { status: "below_minimum", readiness: "INSUFFICIENT_EVIDENCE", metric_id: "class.participants", label_key: "metrik.peserta.label", have: 0, needed: 1 },
        satu: { status: "ok", readiness: "OK", metric_id: "class.participants", label_key: "metrik.peserta.label", value: 1, sample: 1 },
        kurang: { status: "below_minimum", readiness: "INSUFFICIENT_EVIDENCE", metric_id: "class.participants", label_key: "metrik.peserta.label", have: 1, needed: 5 },
      };
      const p = (k: keyof typeof peserta, persona: string, bahasa: string) => ({ entries: [...kelasTertahan(1, "learners").map((e) => (e.metric_id === "class.readiness_distribution" ? { ...e, population: undefined } : e)), peserta[k]], perBab: null, locale: bahasa, persona, jenis: "LEARNER", namaKelas: "5C", buktiHref: null, target: 0.7, titik: null, awalAkhir: null });
      for (const bahasa of ["id", "en"]) {
        const [a, b, d] = (["nobody", "satu", "kurang"] as const).map((k) => render(p(k, "staff", bahasa), ""));
        c.expect(a === b && b === d, `a leader's class view differs by the participants figure (nobody / one learner / too few) (${bahasa}): the Murid card is a class count`);
      }
      const guru = render(p("satu", "educator", "id"), "").replace(/<[^>]+>/g, " ");
      c.expect(/\b1\b/.test(guru) && /murid|Murid/.test(guru), "the educator's own report lost her participants card");
      const lama = muat(repoRoot, { primitif: (src) => { const y = src.replaceAll('from "./', 'from "@/components/laporan/').replace(' && !(untuk === "staff" && kartuPeserta(e))', ""); if (y === src.replaceAll('from "./', 'from "@/components/laporan/')) throw new Error("PLANT_MISSED: the leader's participants card filter was not found"); return y; } }, KELAS);
      const [x, y] = [lama(p("nobody", "staff", "id"), ""), lama(p("satu", "staff", "id"), "")];
      c.expect(x !== y, "plant not caught: the participants card drawn again for a leader renders identically");
      return c.verdict("renders the real class report (the rendered markup of src/components/laporan/KomposisiKelas.tsx, compiled and run in a child process) for a leader reader with the same figures and a participants figure of nobody, one learner and too few, ID and EN: the three renderings are byte-identical (no Murid card for a class), while the educator's own report keeps her card; plant: the leader read as the educator tells them apart");
    },
  },
  {
    id: "S2B-U13", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = baca(repoRoot, "src/app/experience.css");
      const nyata = periksaCincin(css);
      c.expect(nyata.length === 0, nyata.join("; "));
      tolak(c, "the room for the ring removed", periksaCincin(css.replace(/(\n\.pin-sesi-ket \{[^}]*?)\s*padding:[^;]*;/, "$1")), /focus ring/);
      return c.verdict("reads the file src/app/experience.css: the session strip's name (.pin-sesi-ket), which clips its overflow to truncate a long name, holds room inside the clip for the 2 px focus ring of the button it contains (padding of one space step with an equal negative margin, so nothing moves); plant: the room removed is red");
    },
  },
  {
    id: "S2B-U05e", requires: [],
    run: async () => {
      const c = new Checks();
      const muncul = ["Angka ini muncul setelah murid menyelesaikan asesmen pertamanya."];
      const lead = /Sudah ada hasil untuk [0-9.]+ topik/;
      const frasa = "Belum dapat disimpulkan.";
      c.expect(periksaKelasPemimpin("x", `Murid ${frasa}`, muncul, lead, frasa, true).length === 0, "the checker flags a leader's class report that holds the phrase alone");
      tolak(c, "a leader page with the «will appear» line", periksaKelasPemimpin("x", `Murid ${frasa} ${muncul[0]}`, muncul, lead, frasa, true), /says what will make a figure appear/);
      tolak(c, "a leader page with the 2b lead", periksaKelasPemimpin("x", `${frasa} Sudah ada hasil untuk 1 topik, tetapi`, muncul, lead, frasa, true), /says what will make a figure appear/);
      tolak(c, "a leader page without the phrase", periksaKelasPemimpin("x", "Murid belum ada", muncul, lead, frasa, true), /does not say the phrase/);
      return c.verdict("the checker behind the restated DAISY-07-LAPORAN-02 (the rendered markup of the class report read by a staff reader, in selftest/app.test.ts): the leader's page says the phrase alone for a figure not yet shown and no line saying what will make a figure appear; plants: a page with that line, a page with the 2b lead and a page without the phrase are each red");
    },
  },
  {
    id: "S2B-U05f", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // (a) the objectives/readiness figure's class population line («N murid di kelas ini · N sudah mengerjakan …») is not drawn for a leader; the educator keeps it
      const pita = { status: "ok", metric_id: "class.readiness_distribution", label_key: "metrik.kesiapan.label", value: { butuh_pendampingan: 1, perlu_review: 2, siap_sertifikasi: 2 }, population: { placed: 5, assessed: 5, not_yet: 0 } };
      const render = muat(repoRoot, {}, NILAI);
      for (const bahasa of ["id", "en"]) {
        const staf = render({ entry: pita, locale: bahasa, persona: "staff", tempat: {} }, "").replace(/<[^>]+>/g, " ");
        const guru = render({ entry: pita, locale: bahasa, persona: "educator", tempat: {} }, "").replace(/<[^>]+>/g, " ");
        c.expect(!/\b5\b[^.]*(di kelas ini|in this class)/.test(staf), `a leader's readiness figure still draws the class population line (${bahasa}): «${staf.replace(/\s+/g, " ").slice(0, 200)}»`);
        c.expect(/\b5\b[^.]*(di kelas ini|in this class)/.test(guru), `the educator lost her class population line (${bahasa}): «${guru.replace(/\s+/g, " ").slice(0, 200)}»`);
      }
      const lama = muat(repoRoot, { primitif: (src) => { const y = src.replaceAll('from "./', 'from "@/components/bukti/').replace(/\{persona !== "staff" \? <PopulasiKelas[\s\S]*?\/> : null\}/, '<PopulasiKelas populasi={entry.population} locale={locale} />'); if (y === src.replaceAll('from "./', 'from "@/components/bukti/')) throw new Error("PLANT_MISSED: the guarded population line was not found"); return y; } }, NILAI);
      const tanam = lama({ entry: pita, locale: "id", persona: "staff", tempat: {} }, "").replace(/<[^>]+>/g, " ");
      c.expect(/\b5\b[^.]*di kelas ini/.test(tanam), "plant not caught: the population line drawn again for a leader reads the same");
      // (b) the leader's evidence read leaves the class participants figure out, for nobody, one learner and too few alike (the pure authority, executed), and both reads route through it
      const { untukPemimpin } = await import("../src/lib/peserta-kelas");
      const baca2 = (e: { status: string }) => e.status !== "not_permitted" && e.status !== "unavailable";
      const lain = { status: "ok", metric_id: "class.comprehension", label_key: "metrik.pemahaman.label", value: 0.7 };
      const murid = [
        { status: "below_minimum", metric_id: "class.participants", label_key: "metrik.peserta.label", have: 0, needed: 1 },
        { status: "ok", metric_id: "class.participants", label_key: "metrik.peserta.label", value: 1, sample: 1 },
        { status: "below_minimum", metric_id: "class.participants", label_key: "metrik.peserta.label", have: 1, needed: 5 },
      ];
      const hasil = murid.map((e) => JSON.stringify(untukPemimpin([e, lain] as never, baca2 as never)));
      c.expect(hasil[0] === hasil[1] && hasil[1] === hasil[2] && !hasil[0]!.includes("class.participants"), "the leader's evidence read tells nobody / one learner / too few apart by the class participants figure");
      c.expect(JSON.stringify(untukPemimpin([{ status: "below_minimum", metric_id: "institution.participants", label_key: "metrik.peserta_institusi.label", have: 4, needed: 10 }] as never, baca2 as never)).includes("institution.participants"), "the school's own Murid total was dropped with the class figure");
      const lib = baca(repoRoot, "src/lib/pimpinan.ts");
      const nyata = periksaSimpulKelas(lib);
      c.expect(nyata.length === 0, nyata.join("; "));
      tolak(c, "the node read routed round the authority", periksaSimpulKelas(lib.replace("return untukPemimpin(out, terbaca);", "return out.filter(terbaca);")), /buktiPimpinanDari/);
      tolak(c, "the per-class read routed round the authority", periksaSimpulKelas(lib.replace("bukti: untukPemimpin(bukti, terbaca)", "bukti: bukti.filter(terbaca)")), /buktiPerKelasDari/);
      return c.verdict("renders the real objectives and readiness figure (the rendered markup of src/components/bukti/NilaiLaporan.tsx, compiled and run in a child process) for a leader and for the educator: the leader's draws no class population line («N murid di kelas ini · N sudah mengerjakan …»), the educator's keeps it; and executes the one authority src/lib/peserta-kelas.ts (the leader's evidence read leaves the class participants figure out, nobody / one learner / too few alike, the school's own Murid total kept) and reads src/lib/pimpinan.ts: both reads route through it; plants: the line drawn again and either read routed round the authority are each red");
    },
  },
  {
    id: "S2B-U14", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // S2B-J6 (Bob's ruling, Sharon): /pimpinan «Per kelas» shows no roster size: classes of 1, 2 and 30 learners give the same leader cell
      const KB = "src/components/pimpinan/KelasBukti.tsx";
      const render = muat(repoRoot, {}, KB);
      const bk = [{ status: "below_minimum", readiness: "INSUFFICIENT_EVIDENCE", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", have: 3, needed: 5 }];
      const sel = (murid: number, bahasa: string) => render({ kelas: { id: "k1", nama: "Kelas 5A" }, bk, locale: bahasa, murid }, "");
      for (const bahasa of ["id", "en"]) {
        const [a, b, d] = [1, 2, 30].map((n) => sel(n, bahasa));
        c.expect(a === b && b === d, `a class's cell differs by its roster size (1, 2, 30) (${bahasa})`);
        c.expect(!/(Murid di kelas ini sekarang|Students in this class now)/.test(a!), `the cell still says the class's size (${bahasa})`);
      }
      // plant: a cell that draws the size it is given is red
      const lama = muat(repoRoot, { primitif: (src) => {
        const y = src.replace("{ kelas, bk, locale }: { kelas: { id: string; nama: string }; bk: readonly Envelope[]; locale: Locale }", "{ kelas, bk, locale, murid }: { kelas: { id: string; nama: string }; bk: readonly Envelope[]; locale: Locale; murid?: number }")
          .replace('<div className="pin-kelas-isi">', '<div className="pin-kelas-isi"><p>Murid di kelas ini sekarang · {murid}</p>');
        if (y === src) throw new Error("PLANT_MISSED: the cell was not found");
        return y;
      } }, KB);
      c.expect(lama({ kelas: { id: "k1", nama: "Kelas 5A" }, bk, locale: "id", murid: 1 }, "") !== lama({ kelas: { id: "k1", nama: "Kelas 5A" }, bk, locale: "id", murid: 30 }, ""), "plant not caught: a cell drawing the roster size reads the same for 1 and 30");
      return c.verdict("renders the real class cell of /pimpinan «Per kelas» (the rendered markup of src/components/pimpinan/KelasBukti.tsx, compiled and run in a child process) for classes of 1, 2 and 30 learners, ID and EN: the three cells are byte-identical and none says the class's size (a roster size next to a withheld result tells the cause); plant: a cell that draws the size it is given is red");
    },
  },
  {
    id: "S2B-U06", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const { f, tautan } of HALAMAN_SEKSI) {
        const src = baca(repoRoot, f);
        const nyata = periksaSeksi(f, src, tautan);
        c.expect(nyata.length === 0, nyata.join("; "));
        // one hand-built section planted on each file is red (the data-lk hooks do not excuse a hand-built section)
        tolak(c, `a hand-built section planted on ${f}`, periksaSeksi(f, src + '\n<section className="pin-lk-bagian" data-lk="x"><h2>x</h2></section>', tautan), /hand-builds a section/);
      }
      const pend = baca(repoRoot, "src/app/pendataan/page.tsx");
      tolak(c, "a hand-built section back on Pendataan", periksaSeksi("pendataan", pend + '\n<section className="pin-sec" aria-labelledby="pin-x"><h2 id="pin-x">x</h2></section>'), /hand-builds a section/);
      tolak(c, "a hand-built heading back", periksaSeksi("pendataan", pend + '\n<h2 id="pin-kode">x</h2>'), /hand-builds a section heading/);
      tolak(c, "no primitive", periksaSeksi("pendataan", pend.replaceAll("<Bagian", "<Div")), /draws no section through Bagian/);
      tolak(c, "no row-link", periksaSeksi("pendataan", pend.replaceAll("<BarisTautan", "<Div")), /no row-link/);
      return c.verdict("reads the source of Pendataan, Pimpinan, its branch page, the school summary and the two readiness components: every section is drawn through D1's one section primitive (Bagian: label, optional letter, a heading whose level is fixed by position, the section named by it), none is a hand-built section with its own aria-labelledby and heading, none is drawn by the old heading helper, and the lists of destinations are row-links (BarisTautan); plants: one hand-built section on each of those files, a hand-built section, a hand-built heading and a page with no primitive are each red");
    },
  },
];
