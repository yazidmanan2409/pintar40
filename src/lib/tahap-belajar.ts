/**
 * AR-79 · K1 · WHICH REGISTER A LEARNER'S OWN SCREENS SPEAK IN (KEPUTUSAN-KAMU-SD and its amendment, Daisy, final form 15 Dec 01:08Z; Sharon's conditions).
 * Nothing records a school's stage, so «SD» is DERIVED from names, and it needs AFFIRMATIVE EVIDENCE; every doubt falls to «Anda» (null): the cost of a wrong
 * «Anda» is a formal sentence to a child, the cost of a wrong «kamu» is a familiar one to a teenager. A real primary school whose name says nothing
 * («Sekolah Cendekia») stays «Anda» until its level is recorded (option A): the owner's stated trade.
 *
 * A learner is SD only when ALL hold:
 *   1. affirmative evidence: the institution's name holds a primary word (SD, SDN, SDS, SDIT, SDI, MI, MIN, MIS, MIT, Sekolah Dasar, Ibtidaiyah), or the
 *      Tingkat name of every one of the learner's placements holds SD, Sekolah Dasar or Ibtidaiyah («Kelas 4 SD»);
 *   2. no contrary evidence: neither the institution's name nor a placement's Tingkat name holds a non-primary stage word (SMP, SMA, MTs, ... as a whole word);
 *   3. every open placement's Tingkat name reads as a grade 1 to 6 (a learner with no placement, an unreadable name or two that disagree is not SD);
 *   4. every read was made and was not empty; otherwise null.
 * No other Tingkat of the school is read.
 *
 * A NAME IS READ LINEARLY AND ONLY IF SHORT: ASCII only (no Unicode digit, no look-alike letter, no non-breaking space), at most 40 characters for a
 * Tingkat (120 for the institution's name, which is searched for words only); a longer name is «cannot read», so «Anda».
 *
 * THE NAMES ARE USED TO COMPUTE ONE BOOLEAN ON THE SERVER AND NEVER LEAVE: the functions return a number or "SD" or null, nothing is echoed, logged or
 * put in an error, and nothing about the school's structure reaches the client. The reader makes the minimum reads: the learner's own open memberships;
 * the nodes of those memberships by id (a Kelas through its parent, by id), all in ONE academic period (two periods, or none, is «Anda»); the institution's name. It is a plain read under the learner's own row
 * security, per request, never stored; a page that asks twice wraps it in React's `cache` (K1's wiring), which keeps it per request.
 */

/** MA, MAN and MAS are ordinary words and name elements («Mas Agung»): they are contrary evidence only as written, in capitals (Daisy, 15 Dec 01:30Z) */
const SINGKATAN_BUKAN_SD = new Set(["MA", "MAN", "MAS"]);
/** every other stage word is contrary in ANY case: a lower-case «smp negeri» must never slip through */
const KATA_BUKAN_SD_PANJANG = new Set(["smp", "smpn", "sltp", "mts", "mtsn", "mtss", "sma", "sman", "slta", "smk", "smkn", "menengah", "universitas", "semester", "tsanawiyah", "aliyah"]);
/** words that may stand beside the number: the level's own word (and «SD», which is allowed and not required) */
const KATA_PENGANTAR = new Set(["kelas", "kls", "tingkat", "tk", "grade", "sd", "sekolah", "dasar", "ibtidaiyah"]);
/** the primary-level words: an institution's name may carry any of these as a whole word, a Tingkat name only SD, Sekolah Dasar or Ibtidaiyah */
const KATA_SD_LEMBAGA = new Set(["sd", "sdn", "sds", "sdit", "sdi", "mi", "min", "mis", "mit", "ibtidaiyah"]);
const KATA_SD_TINGKAT = new Set(["sd", "ibtidaiyah"]);
/** the abbreviations count as evidence only in capitals («SD», not «sd» or «Sd»: «mi» is also a noodle); the long forms count in any case (Bob, 15 Dec 01:10Z) */
const SINGKATAN_SD = new Set(["sd", "sdn", "sds", "sdit", "sdi", "mi", "min", "mis", "mit"]);

/** the name holds one of these words as a whole word, or the two words «Sekolah Dasar» side by side (ASCII lower case, split on ASCII space and punctuation) */
function adaKataSD(nama: string | null | undefined, kata: ReadonlySet<string>): boolean {
  if (typeof nama !== "string" || nama.length > 120) return false;
  const asli = pecah(nama);
  const t = asli.map(kecil);
  return t.some((k, i) => kata.has(k) && (!SINGKATAN_SD.has(k) || asli[i] === asli[i]!.replace(/[a-z]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 32))))
    || t.some((k, i) => k === "sekolah" && t[i + 1] === "dasar");
}
const ROMAWI: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };

/** printable ASCII only: a look-alike letter (a Cyrillic «S» in «SD-ЅMP») must not hide a stage word, so any other character makes the name unreadable (Sharon) */
const ASCII = /^[\x20-\x7E]*$/;

/**
 * THE ONE NORMALISATION, BEFORE THE ASCII CHECK (Daisy's rule 5, Sharon's ruling 15 Dec 01:47Z; exactly this and nothing wider): the em dash and en dash
 * (U+2014, U+2013) read as «-» and the no-break space (U+00A0) as a space. All three are separators, never a letter or a digit, so none can hide a word or a
 * numeral; it lets the stored seed «Kelas 5 — 2026/27» read. Every other non-ASCII character (U+2011, U+2212, U+3000, U+200B, accents, look-alikes) is still «Anda».
 */
const normal = (s: string) => s.replace(/[\u2013\u2014]/g, "-").replace(/\u00A0/g, " ");

/** ASCII-only lower case: toLowerCase would also fold look-alikes (the Kelvin sign is a «k») */
const kecil = (s: string) => s.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 32));
/** the tokens of a name: split on ASCII space, tab and punctuation only, so a non-breaking space or other look-alike stays inside a token and the name is unreadable */
function pecah(nama: string): string[] {
  return nama.split(/[ \t\-–—_.,;:/()]+/).filter((x) => x !== "");
}

/** a name that carries a non-SD stage word (the words above, as whole words, case-insensitive) */
export function adaKataBukanSD(nama: string | null | undefined): boolean {
  if (typeof nama !== "string") return false;
  return pecah(nama).some((k) => SINGKATAN_BUKAN_SD.has(k) || KATA_BUKAN_SD_PANJANG.has(kecil(k)));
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
  const nn = normal(nama);
  const inti = buangTahunAjaran(nn); // the school-year suffix is set aside first
  if (!ASCII.test(inti)) return null;
  if (adaKataBukanSD(nn)) return null;
  const angka: number[] = [];
  for (const k of pecah(inti)) {
    if (KATA_PENGANTAR.has(kecil(k))) continue;
    const d = /^(0|[1-9]\d{0,1})([A-Za-z]?)$/.exec(k);
    if (d) { angka.push(Number(d[1])); continue; }
    if (Object.hasOwn(ROMAWI, k)) { angka.push(ROMAWI[k]!); continue; }
    if (/^[A-Za-z]$/.test(k)) continue; // a class letter
    return null;
  }
  return angka.length === 1 ? angka[0]! : null;
}

/** the Tingkat number 1 to 6 a name states, or null */
export function tahapDariNama(nama: string | null | undefined): number | null {
  const n = bacaNomor(nama);
  return n !== null && n >= 1 && n <= 6 ? n : null;
}

/**
 * The rules over what was read. Null for anything short of all of them; never throws.
 *   namaPenempatan: the Tingkat name of each of the learner's open placements
 *   namaLembaga: the institution's name
 */
export function tahapBelajar(namaPenempatan: ReadonlyArray<string | null | undefined>, namaLembaga: string | null | undefined): "SD" | null {
  try {
    if (!Array.isArray(namaPenempatan) || namaPenempatan.length === 0) return null;
    if (!namaPenempatan.every((n) => tahapDariNama(n) !== null)) return null; // rule 3 (a stage word reads as no number: rule 2 for a Tingkat name)
    if (typeof namaLembaga !== "string" || namaLembaga.trim() === "" || namaLembaga.length > 120 || !ASCII.test(normal(namaLembaga)) || adaKataBukanSD(normal(namaLembaga))) return null; // rule 2, rule 4
    const bukti = adaKataSD(normal(namaLembaga), KATA_SD_LEMBAGA) || namaPenempatan.every((n) => adaKataSD(n, KATA_SD_TINGKAT)); // rule 1
    return bukti ? "SD" : null;
  } catch {
    return null;
  }
}

type Baris = Record<string, unknown>;
type Hasil = PromiseLike<{ data: Baris[] | null; error: unknown }>;
/** the part of the Supabase client the reader uses */
export type PembacaTahap = {
  from: (tabel: string) => {
    select: (kolom: string) => {
      is: (kolom: string, nilai: null) => Hasil;
      in: (kolom: string, nilai: string[]) => Hasil;
      eq: (kolom: string, nilai: string) => { limit: (n: number) => Hasil };
    };
  };
};

/** one institution's id from a set of nodes, or null when they are not all in one */
function satuLembaga(baris: Baris[]): string | null {
  const ids = new Set(baris.map((r) => r.institution_id));
  const id = [...ids][0];
  return ids.size === 1 && typeof id === "string" ? id : null;
}

/** the one academic period the learner's own placement nodes sit in, or null: two periods, or none, is «Anda» (only the current period counts) */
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
    const l = await db.from("institutions").select("name").eq("id", lembaga).limit(1);
    if (l.error || !l.data || l.data.length !== 1) return null;
    const nama = l.data[0]!.name;
    return tahapBelajar(penempatan, typeof nama === "string" ? nama : null);
  } catch {
    return null;
  }
}
