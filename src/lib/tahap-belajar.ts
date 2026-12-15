/**
 * AR-79 · K1 · WHICH REGISTER A LEARNER'S OWN SCREENS SPEAK IN (KEPUTUSAN-KAMU-SD and its amendment, Daisy 15 Dec; Sharon's conditions (a) to (e),
 * Bob 15 Dec 00:18Z). Nothing records a school's stage, so «SD» is DERIVED from names, and every doubt falls to «Anda» (null): the cost of a wrong «Anda»
 * is a formal sentence to a child, the cost of a wrong «kamu» is a familiar one to a teenager.
 *
 * A learner is SD only if ALL hold:
 *   1. every open placement's Tingkat name reads as a number 1 to 6;
 *   2. no placement's name carries a non-SD stage word (SMP, MTs, SMA, SMK, MA, SLTP, SLTA, Menengah, Universitas, Semester);
 *   3. among the institution's Tingkat, those that read as a grade are read: the highest is 4, 5 or 6 and none reads above 6; a name that does not
 *      read and makes no claim to being a grade is ignored, one that does (a grade-like token) or carries a stage word makes the school unreadable;
 *   4. the institution's name carries no non-SD stage word;
 *   5. otherwise null: no placement, an unreadable name, a failed or empty read, an error.
 *
 * A NAME IS READ LINEARLY AND ONLY IF SHORT: ASCII only (no Unicode digit, no look-alike letter, no non-breaking space), at most 40 characters for a
 * Tingkat (120 for the institution's name, which is searched for stage words only); a longer name is «cannot read», so «Anda». The period is the learner's
 * CURRENT one: the one their open placements sit in, and the school's Tingkat are read in that period only (a stale «6» from an old period could wrongly
 * confirm «SD»); placements in two periods, or in none, read «Anda» (Sharon, 15 Dec 00:24Z).
 *
 * THE NAMES ARE USED TO COMPUTE ONE BOOLEAN ON THE SERVER AND NEVER LEAVE: the functions return a number or "SD" or null, nothing is echoed, logged or
 * put in an error, and nothing about the school's structure reaches the client. The reader makes the minimum reads: the learner's own open memberships;
 * the nodes of those memberships by id (a Kelas through its parent, by id); that one institution's Tingkat nodes (id, name, kind), capped; the
 * institution's name. It is a plain read under the learner's own row security, per request, never stored; a page that asks twice wraps it in
 * React's `cache` (K1's wiring), which keeps it per request.
 */

const KATA_BUKAN_SD = new Set([
  "smp", "smpn", "sma", "sman", "smk", "smkn", "mts", "mtsn", "mtss", "sltp", "slta", "ma", "man", "mas",
  "menengah", "universitas", "semester", "tsanawiyah", "aliyah",
]);
/** words that may stand beside the number: the level's own word (and «SD», which is allowed and not required) */
const KATA_PENGANTAR = new Set(["kelas", "kls", "tingkat", "tk", "grade", "sd"]);
const ROMAWI: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };

/** ASCII-only lower case: toLowerCase would also fold look-alikes (the Kelvin sign is a «k») */
const kecil = (s: string) => s.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 32));
/** the tokens of a name: split on ASCII space, tab and punctuation only, so a non-breaking space or other look-alike stays inside a token and the name is unreadable */
function pecah(nama: string): string[] {
  return nama.split(/[ \t\-–—_.,;:/()]+/).filter((x) => x !== "");
}

/** a name that carries a non-SD stage word (the words above, as whole words, case-insensitive) */
export function adaKataBukanSD(nama: string | null | undefined): boolean {
  if (typeof nama !== "string") return false;
  return pecah(nama).some((k) => KATA_BUKAN_SD.has(kecil(k)));
}

/**
 * A school-year suffix is set aside FIRST (Daisy: the structure writes «Kelas 8 — TA 2026/2027», and the year numerals would otherwise look like a
 * second grade): «— TA 2026/2027», «TA 2026/2027», «2026/2027», also «2026/27», only when the second year follows the first. A year that is not a range
 * («TA 2026») or not consecutive is not a known suffix, and the name falls to «Anda».
 */
const TAHUN_AJARAN = /(?:[ \t]*[—–-][ \t]*|[ \t]+)(?:TA[ \t]*)?(\d{4})[ \t]*\/[ \t]*(\d{4}|\d{2})$/;
function buangTahunAjaran(nama: string): string {
  const m = TAHUN_AJARAN.exec(nama);
  if (!m) return nama;
  const a = Number(m[1]), b = Number(m[2]);
  const berurutan = m[2]!.length === 4 ? b === a + 1 : b === (a + 1) % 100;
  return berurutan ? nama.slice(0, m.index) : nama;
}

/**
 * The number a Tingkat name states, any size, or null: the first and only numeral after the level's own words are set aside (digits, or roman I V X up
 * to XII in capitals), with one class letter allowed beside it («Kelas 1A», «Kelas 4-B»). A stage word, two numerals, a word that is not a level word or a
 * class letter, a leading zero, a name over 40 characters, or no numeral at all reads as null: a closed set, so a school that names its levels another
 * way reads «Anda».
 */
export function bacaNomor(nama: string | null | undefined): number | null {
  if (typeof nama !== "string" || nama.length > 40) return null;
  if (adaKataBukanSD(nama)) return null;
  const angka: number[] = [];
  for (const k of pecah(buangTahunAjaran(nama))) {
    if (KATA_PENGANTAR.has(kecil(k))) continue;
    const d = /^(0|[1-9]\d{0,1})([A-Za-z]?)$/.exec(k);
    if (d) { angka.push(Number(d[1])); continue; }
    if (Object.hasOwn(ROMAWI, k)) { angka.push(ROMAWI[k]!); continue; }
    if (/^[A-Za-z]$/.test(k)) continue; // a class letter
    return null;
  }
  return angka.length === 1 ? angka[0]! : null;
}

/** a name that makes a claim to being a grade without reading as one: it holds a one- or two-digit number or a roman numeral as a word of its own */
function mengakuTingkat(nama: string): boolean {
  return pecah(nama).some((k) => /^\d{1,2}[A-Za-z]?$/.test(k) || Object.hasOwn(ROMAWI, k));
}

/** the Tingkat number 1 to 6 a name states, or null */
export function tahapDariNama(nama: string | null | undefined): number | null {
  const n = bacaNomor(nama);
  return n !== null && n >= 1 && n <= 6 ? n : null;
}

/**
 * The five rules over what was read. Null for anything short of all of them; never throws.
 *   namaPenempatan: the Tingkat name of each of the learner's open placements
 *   namaTingkatSekolah: the names of the institution's Tingkat nodes
 *   namaLembaga: the institution's name
 */
export function tahapBelajar(namaPenempatan: ReadonlyArray<string | null | undefined>, namaTingkatSekolah: ReadonlyArray<string | null | undefined>, namaLembaga: string | null | undefined): "SD" | null {
  try {
    if (!Array.isArray(namaPenempatan) || namaPenempatan.length === 0) return null;
    if (!namaPenempatan.every((n) => tahapDariNama(n) !== null)) return null; // rules 1 and 2 (a stage word reads as no number)
    if (!Array.isArray(namaTingkatSekolah) || namaTingkatSekolah.length === 0) return null;
    if (namaTingkatSekolah.some((n) => typeof n !== "string" || n.length > 40 || adaKataBukanSD(n))) return null;
    // rule 3 (Daisy, 15 Dec 00:58Z): among the school's Tingkat, those that read as a grade are read; the highest is 4, 5 or 6 and none reads above 6.
    // A name that does not read as a grade is ignored («Angkatan Guru 2026», «Tingkat Beban B8») ONLY if it makes no claim to being one: a name with a
    // grade-like token that does not read («Kelas 7 Pagi», «Grade 7 Honors») makes the whole school unreadable (Sharon, C2: it would hide a grade above 6).
    const angka: number[] = [];
    for (const n of namaTingkatSekolah) {
      const k = bacaNomor(n);
      if (k !== null) angka.push(k);
      else if (mengakuTingkat(n as string)) return null;
    }
    if (angka.length === 0) return null;
    const tertinggi = Math.max(...angka);
    if (!(tertinggi >= 4 && tertinggi <= 6)) return null;
    if (typeof namaLembaga !== "string" || namaLembaga.trim() === "" || namaLembaga.length > 120 || adaKataBukanSD(namaLembaga)) return null; // rule 4
    return "SD";
  } catch {
    return null;
  }
}

type Baris = Record<string, unknown>;
type Hasil = PromiseLike<{ data: Baris[] | null; error: unknown }>;
type Rantai = { eq: (kolom: string, nilai: string | boolean) => Rantai; limit: (n: number) => Hasil };
/** the part of the Supabase client the reader uses */
export type PembacaTahap = {
  from: (tabel: string) => {
    select: (kolom: string) => {
      is: (kolom: string, nilai: null) => Hasil;
      in: (kolom: string, nilai: string[]) => Hasil;
      eq: (kolom: string, nilai: string | boolean) => Rantai;
    };
  };
};

/** more Tingkat nodes than this in one institution is read as «not a school we can read»: «Anda» */
export const BATAS_TINGKAT = 60;

/** one institution's id from a set of nodes, or null when they are not all in one */
function satuLembaga(baris: Baris[]): string | null {
  const ids = new Set(baris.map((r) => r.institution_id));
  const id = [...ids][0];
  return ids.size === 1 && typeof id === "string" ? id : null;
}

/** the one academic period the learner's own placement nodes sit in, or null (two periods, or none, is «Anda»: only the current period is read) */
function satuPeriode(baris: Baris[]): string | null {
  const ids = new Set(baris.map((r) => r.academic_period_id));
  const id = [...ids][0];
  return ids.size === 1 && typeof id === "string" ? id : null;
}

/**
 * The learner's stage, read under their own row security. Null on any failure, empty read or doubt (a person with no enrollment at the school, a card
 * account, reads «Anda» here).
 */
export async function tahapPembelajar(db: PembacaTahap): Promise<"SD" | null> {
  try {
    const m = await db.from("memberships").select("node_id").is("valid_to", null);
    if (m.error || !m.data || m.data.length === 0) return null;
    if (m.data.some((r) => typeof r.node_id !== "string")) return null;
    const idNode = [...new Set(m.data.map((r) => r.node_id as string))];
    const n = await db.from("org_nodes").select("id, kind, parent_id, name, institution_id, academic_period_id").in("id", idNode);
    if (n.error || !n.data || n.data.length !== idNode.length) return null;
    const lembaga = satuLembaga(n.data);
    if (!lembaga) return null;
    const periode = satuPeriode(n.data);
    if (!periode) return null;
    const penempatan: Array<string | null> = [];
    const idInduk: string[] = [];
    for (const r of n.data) {
      if (r.kind === "COHORT") penempatan.push(typeof r.name === "string" ? r.name : null);
      else if (r.kind === "CLASS" && typeof r.parent_id === "string") idInduk.push(r.parent_id);
      else return null;
    }
    if (idInduk.length > 0) {
      const ids = [...new Set(idInduk)];
      const p = await db.from("org_nodes").select("id, kind, parent_id, name, institution_id, academic_period_id").in("id", ids);
      if (p.error || !p.data) return null;
      for (const id of idInduk) {
        const baris = p.data.find((r) => r.id === id);
        penempatan.push(baris && baris.kind === "COHORT" && baris.institution_id === lembaga && baris.academic_period_id === periode && typeof baris.name === "string" ? baris.name : null);
      }
    }
    const t = await db.from("org_nodes").select("id, name, kind").eq("institution_id", lembaga).eq("kind", "COHORT").eq("is_active", true).eq("academic_period_id", periode).limit(BATAS_TINGKAT + 1);
    if (t.error || !t.data || t.data.length === 0 || t.data.length > BATAS_TINGKAT) return null;
    const namaTingkat = t.data.map((r) => (typeof r.name === "string" ? r.name : null));
    if (namaTingkat.some((x) => x === null)) return null;
    const l = await db.from("institutions").select("name").eq("id", lembaga).limit(1);
    if (l.error || !l.data || l.data.length !== 1) return null;
    const nama = l.data[0]!.name;
    return tahapBelajar(penempatan, namaTingkat, typeof nama === "string" ? nama : null);
  } catch {
    return null;
  }
}
