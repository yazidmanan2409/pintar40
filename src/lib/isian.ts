/**
 * CR-84 (3) (D-127; DG-24): A REFUSED SUBMISSION REOPENS WITH EXACTLY WHAT THE PERSON SENT.
 *
 * Studio's forms post to server actions that answer by sending the page back with a code (D-011). The page then drew
 * each form afresh from its defaults, so a refusal threw away what the person had typed or chosen. What they sent is
 * kept, for one press, in this browser tab's own session storage: never in the address (which reaches logs and
 * history) and never on the server. It is written when the form is sent, read and deleted the next time the form is
 * drawn, and put back only when that page says this form's submission was refused, for the same person, into the same
 * form (its hidden identity fields unchanged). A file is never kept.
 *
 * S1 (the owner's shared-device rule, Bob 05:24Z, Sharon's acceptance): WHAT ONE ACCOUNT TYPED NEVER REACHES ANOTHER ON THE SAME DEVICE.
 * (1) an empty owner (no signed-in viewer) never matches: nothing is kept for it and nothing is restored for it; (2) every kept entry
 * is removed by `hapusSemuaIsian` when the person signs out (BarisSesi's «Keluar», «Keluar dari semua perangkat») and, whatever
 * happened at sign-out (a failed or interrupted one, an expired session, another person signing in without signing out), by the
 * check every signed-in form makes BEFORE it restores or draws anything: an entry of another owner empties them all (`adaIsianAsing`).
 *
 * Pure over a minimal form shape, so the tests drive it with no browser.
 */

export type Bidang = { name: string; type: string; value: string; checked?: boolean; options?: ArrayLike<{ value: string }> };
export type Isian = { pemilik: string; nilai: Record<string, string> };

export const KUNCI_ISIAN = "pintar:isian:";

/**
 * S2a (Sharon 20:47Z, her allow-list is the rule): A REFUSED FORM RESTORES ONLY ELIGIBLE FIELDS. Eligibility is declared per field name HERE and the
 * default is NOT eligible: a field nobody classified is cleared, never kept and never put back. Never kept, whatever the form: destructive
 * confirmations (a typed phrase, a confirm box), passwords and one-time codes, sensitive recovery inputs (a person's PINTAR ID or other identifier
 * typed in a recovery or lookup form), files and buttons. `TIDAK_DIPULIHKAN` is the second net (a name pattern): a name that matches it is never kept
 * even if it is listed as eligible, and the test is red if one is listed. A test (S2A-B01) reads every input name in src/app and src/components and is
 * red for any name that is in neither list.
 */
export const PULIH: readonly string[] = [
  // the typed or chosen values of Studio's forms. A hidden field is not an eligible field: it is kept only so that a restore can see the form is the same one, and only if it is a declared matching id (ID_PENCOCOK below)
  "acak", "alasan", "bacaan", "bank", "baru", "catatan", "course", "distribusi", "institution", "isi", "jeda", "judul", "jumlah", "kegunaan",
  "keputusan", "keselamatan", "komposisi_MUDAH", "komposisi_SEDANG", "komposisi_SULIT", "kunci", "luring", "mode", "pelajaran", "percobaan",
  "pertanyaan", "ragu", "release", "sebab", "sumber", "tenggang_menit", "tingkat", "tujuan",
  // S2a: the maintenance forms (the message, the planned reason and its words, whether to announce); their selection (schools, classes, dates) stays in the address in its closed shapes
  "alasan_kode", "pesan", "umumkan", "reason", "valid_until", "persen", "keterangan", "jenis",
  // S2a: the next step written when a problem report is moved (the reporter-facing sentence; a refusal keeps it)
  "langkah",
  // S2a (Z-UX's walk): the choices of the grant and report-move forms come back with the typed fields: a person or a place the viewer was offered (an id), and a status (a closed code); a second press would otherwise have to name them again
  "person", "scope", "status",
];
/** the second net: a pattern of names that are never kept, whatever the form declares */
export const TIDAK_DIPULIHKAN = /konfirm|yakin|(^|_)pin($|_)|pid|sandi|password|^kode$|kode_(masuk|verifikasi|pemulihan|sekali)|otp|kartu|token|rahasia|secret|identitas|^email$|^username$/i;
/**
 * Every other field name in src/app and src/components, DECLARED not eligible (S2a commit 1: the names of forms that keep nothing, the hidden identity
 * fields, the filters, the credentials and recovery inputs, the confirmations, the buttons). A name is moved to PULIH only with its form's conversion
 * and the test (S2A-B01) that makes both lists complete.
 */
export const TIDAK_PULIH: readonly string[] = [
  "a", "akhiri_berjalan", "aksi", "asal", "assignment", "b", "bab", "bagian", "baris", "batch", "berkas", "butir", "cabut", "cara",
  "cari", "cari_orang", "cari_sekolah", "d", "dari", "darurat", "definisi", "diverifikasi", "email", "finding", "from_enrollment", "guru_ditinjau",
  "hal", "hal_jendela", "hal_lapor", "hal_pengumuman", "hal_peran", "hal_pindah", "harapan", "hasil", "hentikan", "hk_kelas", "hk_sekolah", "id",
  "identitas", "institusi", "item", "jeda_ada", "jendela", "kartu", "kategori", "ke", "kelas", "kelas_banyak", "kembali", 
  "kind", "kn_kelas", "kn_semua", "kn_tahun", "kode", "konfirmasi", "konfirmasi_admin", "koreksi", "kursus", "lakukan", "lanjut",
  "laporan", "lesson", "luring_ada", "menggantikan", "menit", "mulai", "murid", "nama", "nilai", "opsi", "orang", "ordinal", "panjang", "pasangan",
  "password", "pekerjaan", "pendaftaran", "penempatan", "pengumuman", "penugasan", "permintaan", "persona_id", "pid",
  "pin", "platform", "pm_cek", "pm_kelas", "pm_mulai", "pm_platform", "pm_sekolah", "pm_selesai", "pp_selesai", "putusan", "ref", "revisi",
  "ringkasan", "role", "sampai", "sekolah", "selesai", "sertifikat", "sesi", "sesudah", "sidik", "simpul", "sinyal", "soal", "staf",
  "standard_report", "tahap", "tahun", "tahun_ajaran", "tambah_peran", "tambah_sampai", "tambah_tempat", "tanggal", "tangkapan", "tempat",
  "terbit", "terbitan", "terjadi", "terus", "tinjau", "tinjauan", "title_key", "to", "to_institution", "to_period", "to_place", "to_programme",
  "transfer", "tugas", "ulang", "untuk", "username", "yakin", "zona",
];
export const boleh = (nama: string): boolean => PULIH.includes(nama) && !TIDAK_DIPULIHKAN.test(nama);

/**
 * S2a (Sharon's F5, Bob 02:55Z): A HIDDEN FIELD'S VALUE IS NEVER KEPT IN THE TAB UNLESS ITS NAME IS A DECLARED MATCHING ID. A hidden field is kept only so that a restore can see the
 * form is the same one (the same item, the same row); a hidden field that carries a person's name, an address, a typed reason or a date is not an identity and is never stored.
 * Declared by name (the hidden fields of the forms that mount SimpanIsian that name a row, a section or a closed flag), and even then only a value of an id's shape (letters,
 * digits and - _ : . only: no space, no @) is kept.
 */
export const ID_PENCOCOK: readonly string[] = [
  "asal", "assignment", "bagian", "baris", "batch", "course", "dari", "darurat", "definisi", "finding", "hal", "hal_jendela", "hal_lapor", "hal_pengumuman", "hal_peran", "hal_pindah",
  "item", "jeda_ada", "jendela", "kelas", "kind", "koreksi", "kunci", "langkah", "laporan", "lesson", "luring_ada", "menggantikan", "opsi", "orang", "panjang", "pelajaran",
  "pendaftaran", "penempatan", "pengumuman", "person", "platform", "pm_cek", "revisi", "role", "scope", "sekolah", "sinyal", "soal", "transfer",
];
const BENTUK_ID = /^[A-Za-z0-9_:.-]{1,80}$/;
const disimpan = (b: Bidang) => b.name !== "" && b.type !== "file" && b.type !== "submit" && b.type !== "button" && b.type !== "password" && !TIDAK_DIPULIHKAN.test(b.name)
  && (b.type === "hidden" ? ID_PENCOCOK.includes(b.name) && BENTUK_ID.test(b.value) : boleh(b.name));

/** What a form holds now: every named field but files and buttons; a checkbox as "on" or "". */
export function isianDari(bidang: Iterable<Bidang>, pemilik: string): Isian {
  // S1: with no owner nothing is kept (an entry nobody could ever be given back is only text left on the device)
  if (pemilik === "") return { pemilik, nilai: {} };
  const nilai: Record<string, string> = {};
  for (const b of bidang) {
    if (!disimpan(b)) continue;
    nilai[b.name] = b.type === "checkbox" || b.type === "radio" ? (b.checked ? (b.type === "radio" ? b.value : "on") : (nilai[b.name] ?? "")) : b.value;
  }
  return { pemilik, nilai };
}

/**
 * Puts what was sent back into the same form: only for the same person, only when every hidden field still holds what
 * it held (the same item, the same finding), and never into a hidden field. Returns how many fields it restored.
 */
export function pulihkanIsian(bidang: Bidang[], isian: Isian | null, pemilik: string): number {
  if (!isian || pemilik === "" || isian.pemilik !== pemilik) return 0;
  for (const b of bidang) {
    if (b.type === "hidden" && b.name in isian.nilai && isian.nilai[b.name] !== b.value) return 0;
  }
  let n = 0;
  for (const b of bidang) {
    if (!disimpan(b) || b.type === "hidden" || !(b.name in isian.nilai)) continue;
    const v = isian.nilai[b.name];
    // a choice from a list comes back only if it is still one of the options the page drew (Sharon's condition for the eligible selects)
    if (b.options && !Array.from(b.options).some((o) => o.value === v)) continue;
    if (b.type === "checkbox") b.checked = v === "on";
    else if (b.type === "radio") b.checked = b.value === v;
    else b.value = v;
    n++;
  }
  return n;
}

/** Reads a stored value back, trusting nothing: anything not of the shape is nothing. */
export function bacaIsian(teks: string | null): Isian | null {
  if (!teks) return null;
  try {
    const x = JSON.parse(teks) as unknown;
    if (!x || typeof x !== "object") return null;
    const { pemilik, nilai } = x as Record<string, unknown>;
    if (typeof pemilik !== "string" || !nilai || typeof nilai !== "object") return null;
    const bersih: Record<string, string> = {};
    for (const [k, v] of Object.entries(nilai as Record<string, unknown>)) if (typeof v === "string") bersih[k] = v;
    return { pemilik, nilai: bersih };
  } catch {
    return null;
  }
}

/** The part of a Storage the two helpers below use (the tests give one without a browser). */
export type Gudang = { readonly length: number; key(i: number): string | null; getItem(k: string): string | null; removeItem(k: string): void };

const kunciIsian = (g: Gudang) => Array.from({ length: g.length }, (_, i) => g.key(i)).filter((k): k is string => !!k && k.startsWith(KUNCI_ISIAN));

/** Removes every kept entry of every form on this device; returns how many. Called at sign-out and when another owner's entry is found. */
export function hapusSemuaIsian(g: Gudang): number {
  const k = kunciIsian(g);
  for (const x of k) g.removeItem(x);
  return k.length;
}

/** True when any kept entry belongs to another owner than `pemilik` (or to no one). An empty `pemilik` finds nothing: a page with no viewer is not a signed-in page. */
export function adaIsianAsing(g: Gudang, pemilik: string): boolean {
  if (pemilik === "") return false;
  return kunciIsian(g).some((k) => {
    const x = bacaIsian(g.getItem(k));
    return x === null || x.pemilik !== pemilik;
  });
}
