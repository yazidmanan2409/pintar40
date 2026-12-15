/**
 * AR-79 · K1 · WHICH REGISTER A LEARNER'S OWN SCREENS SPEAK IN (KEPUTUSAN-KAMU-SD; Sharon's conditions, K1-STEP0-RULINGS-548bddfa; Bob, 15 Dec).
 *
 * «SD» only when EVERY one of the learner's own open placements has a Tingkat whose number is 1 to 6. Anything else — a placement that
 * disagrees, no placement, a name with no clear number, an unreadable node, any error — is null, which every caller reads as «Anda». The
 * stage comes from the school's structure only: never from age, never chosen by the learner, never from a course.
 *
 * THE NAME IS READ FOR ONE DIGIT AND NEVER LEAVES. `tahapDariNama` returns 1..6 or null; the name is not echoed, logged or put in an error.
 * The set of shapes it reads is CLOSED (below). A school that names its Tingkat another way reads «Anda»: the safe direction.
 *
 * THE NODES ARE FETCHED BY THE IDS OF THE LEARNER'S OWN OPEN MEMBERSHIPS, never by listing the school's. A Kelas names its Tingkat through
 * its parent, fetched by that id in one more read.
 */

/**
 * The closed set of name shapes: an optional word (Kelas, Tingkat, Grade, Class, Level), ONE digit 1-6, and optionally a year range after a
 * separator («Tingkat 5 — 2026/27», «5 TA 2026/2027»). No sign, no leading zero, no second digit, no letter after the digit.
 */
const BENTUK = /^(?:(?:kelas|tingkat|grade|class|level)\s+)?([1-6])(?:(?:\s*[—–-]\s*|\s+)(?:TA\s*)?\d{4}\s*\/\s*\d{2,4})?$/i;

/** the Tingkat number 1 to 6 a name states, or null; the name itself never leaves */
export function tahapDariNama(nama: string | null | undefined): number | null {
  if (typeof nama !== "string" || nama.length > 60) return null;
  const m = BENTUK.exec(nama.trim());
  return m ? Number(m[1]) : null;
}

/** «SD» only for a non-empty list in which every name states a number 1 to 6; otherwise null. Never throws. */
export function tahapBelajar(namaTingkat: ReadonlyArray<string | null | undefined>): "SD" | null {
  try {
    if (!Array.isArray(namaTingkat) || namaTingkat.length === 0) return null;
    return namaTingkat.every((n) => tahapDariNama(n) !== null) ? "SD" : null;
  } catch {
    return null;
  }
}

type Baris = Record<string, unknown>;
/** the part of the Supabase client the reader uses: a select with `.is` and `.in` */
export type PembacaTahap = {
  from: (tabel: string) => {
    select: (kolom: string) => {
      is: (kolom: string, nilai: null) => PromiseLike<{ data: Baris[] | null; error: unknown }>;
      in: (kolom: string, nilai: string[]) => PromiseLike<{ data: Baris[] | null; error: unknown }>;
    };
  };
};

/**
 * The learner's stage, read under their own row security: own open memberships, then the nodes by those ids, then the Kelas's parents by id.
 * Null on any failure or doubt.
 */
export async function tahapPembelajar(db: PembacaTahap): Promise<"SD" | null> {
  try {
    const m = await db.from("memberships").select("node_id").is("valid_to", null);
    if (m.error || !m.data || m.data.length === 0) return null;
    if (m.data.some((r) => typeof r.node_id !== "string")) return null;
    const idNode = [...new Set(m.data.map((r) => r.node_id as string))];
    const n = await db.from("org_nodes").select("id, kind, parent_id, name").in("id", idNode);
    if (n.error || !n.data || n.data.length !== idNode.length) return null;
    const nama: Array<string | null> = [];
    const idInduk: string[] = [];
    for (const r of n.data) {
      if (r.kind === "COHORT") nama.push(typeof r.name === "string" ? r.name : null);
      else if (r.kind === "CLASS" && typeof r.parent_id === "string") idInduk.push(r.parent_id);
      else return null;
    }
    if (idInduk.length > 0) {
      const ids = [...new Set(idInduk)];
      const p = await db.from("org_nodes").select("id, kind, parent_id, name").in("id", ids);
      if (p.error || !p.data) return null;
      for (const id of idInduk) {
        const baris = p.data.find((r) => r.id === id);
        nama.push(baris && baris.kind === "COHORT" && typeof baris.name === "string" ? baris.name : null);
      }
    }
    return tahapBelajar(nama);
  } catch {
    return null;
  }
}
