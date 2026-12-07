import { format, type HleEvent, type Locale } from "@/lib/hle";

/**
 * AR-D (C-4; L-45, L-58, L-69): «MENUNGGU ANDA», ONE READING FOR EVERY SURFACE.
 *
 * Each page used to count its own subset and say «nothing waits» while something waited for that very person: a continue
 * request above no line of the teacher's, a retake request outside the approver's «Keputusan», a key correction outside
 * the Studio's empty line. `menunggu_saya()` is the one reading (migration 20270129100000): keyed on the caller, one row
 * per kind with anything waiting, COUNTS ONLY, each kind counted on the predicate that authorises its act. This file is
 * the only caller of it (ARD-A04 sweeps for a second), and every block and every empty line is drawn from what it returns.
 *
 * A READING THAT FAILED IS NOT AN EMPTY ONE. `menungguSaya()` returns null when the read could not be made, and the empty
 * line is claimed for an empty list only: a person is never told «nothing waits» because the database was unreachable.
 *
 * `tertua` orders the rows in the database and is never drawn; `lingkup` is the database's label for the school when every
 * counted row is in one, and is not drawn either: the page's own working school is the context the person is standing in.
 */
export const JENIS = ["lepas", "lanjut", "ulang", "keputusan", "koreksi", "integritas"] as const;
export type Jenis = (typeof JENIS)[number];
/**
 * The kinds the /pimpinan page draws (Bagian A and B). Its headline and its block both take THIS list, so the count above the
 * lines is the sum of the lines (Sharon's R-1): a head of department also holds a held sitting or a continue request, which
 * are the teacher's rows on /mengajar and are not drawn here, so they must not be in the headline either.
 */
export const JENIS_PIMPINAN = ["ulang", "keputusan", "koreksi", "integritas"] as const satisfies readonly Jenis[];
export type BarisMenunggu = { jenis: Jenis; n: number; tertua: string | null; lingkup: string | null };

/** The sentence of each kind (Daisy, ARD-KATA); `{n}` stands for the count. */
export const KUNCI: Record<Jenis, HleEvent> = {
  lepas: "menunggu.guru.lepas",
  lanjut: "menunggu.guru.lanjut",
  ulang: "menunggu.pimpinan.ulang",
  keputusan: "menunggu.pimpinan.keputusan",
  koreksi: "menunggu.koreksi",
  integritas: "menunggu.integritas",
};

const dikenal = (j: unknown): j is Jenis => typeof j === "string" && (JENIS as readonly string[]).includes(j);

/**
 * The database's rows as the page reads them. Anything that is not a list is a reading that did not arrive (null); a row
 * of an unknown kind, or whose count is not a positive whole number, is dropped (a kind with nothing waiting has no row).
 */
export function bacaBaris(data: unknown): BarisMenunggu[] | null {
  if (!Array.isArray(data)) return null;
  const baris: BarisMenunggu[] = [];
  for (const r of data as Array<Record<string, unknown>>) {
    const n = Number(r?.n);
    if (!dikenal(r?.jenis) || !Number.isInteger(n) || n <= 0) continue;
    baris.push({
      jenis: r.jenis, n,
      tertua: typeof r.tertua === "string" ? r.tertua : null,
      lingkup: typeof r.lingkup === "string" ? r.lingkup : null,
    });
  }
  return baris;
}

/** What waits for the reader, or null when the reading could not be made (never «nothing»). */
export async function menungguSaya(): Promise<BarisMenunggu[] | null> {
  try {
    // loaded here, not at the top: the rest of this file is pure and is executed by the self-tests without a request
    const { supabaseServer } = await import("@/lib/supabase/server");
    const { data, error } = await (await supabaseServer()).rpc("menunggu_saya");
    return error ? null : bacaBaris(data ?? []);
  } catch {
    return null;
  }
}

/** The rows of the kinds a surface draws (all of them when it names none); a failed reading has none. */
export function untuk(baris: BarisMenunggu[] | null, jenis?: readonly Jenis[]): BarisMenunggu[] {
  return (baris ?? []).filter((b) => !jenis || jenis.includes(b.jenis));
}

/** The sum of the counts, over the kinds a surface draws (every kind when it names none). */
export function jumlah(baris: BarisMenunggu[] | null, jenis?: readonly Jenis[]): number {
  return untuk(baris, jenis).reduce((n, b) => n + b.n, 0);
}

/**
 * MAY THE EMPTY LINE BE SAID. Only for a reading that arrived and held nothing of the kinds this surface draws. A failed
 * reading says nothing at all, and a surface that has other waiting things of its own (the Studio's buckets) says its own
 * line only when this and those are both nothing.
 */
export function garisKosong(baris: BarisMenunggu[] | null, jenis?: readonly Jenis[]): boolean {
  return baris !== null && untuk(baris, jenis).length === 0;
}

/** One row's sentence: the kind's words with the count in them, singular in English («1 student»). */
export function kalimat(b: Pick<BarisMenunggu, "jenis" | "n"> & Partial<BarisMenunggu>, s: (k: HleEvent) => string, locale: Locale): string {
  return format.tunggal(s(KUNCI[b.jenis]).split("{n}").join(format.number(b.n, locale)), locale);
}
