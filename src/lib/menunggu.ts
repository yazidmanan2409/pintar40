import { format, type HleEvent, type Locale } from "@/lib/hle";
import { melayani, type Pasangan } from "@/lib/konteks";
import { ALAMAT_ANTREAN } from "@/lib/pengerjaan-kontrak";
import { KEMAMPUAN_STUDIO, tabStudio, type TabStudio } from "@/lib/studio-tab";

import { isi } from "@/lib/isi";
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
/**
 * D2: the administrator's own waiting kinds on /konfigurasi, counted by the page itself (not by menunggu_saya), drawn by the same card. They keep the
 * names they had on the page («impor», «akun», «kelas», «studio», «kesempatan»), so a hook or a test that named a row still finds it.
 */
export const JENIS_ADMIN = ["impor", "akun", "kelas", "studio", "kesempatan"] as const;
export type JenisAdmin = (typeof JENIS_ADMIN)[number];
export type BarisMenunggu = { jenis: Jenis | JenisAdmin; n: number; tertua: string | null; lingkup: string | null };

/** The sentence of each kind (Daisy, ARD-KATA); `{n}` stands for the count. */
export const KUNCI: Record<Jenis | JenisAdmin, HleEvent> = {
  impor: "menunggu.admin.pendataan",
  akun: "menunggu.admin.aktivasi",
  kelas: "menunggu.admin.tanpa_kelas",
  studio: "menunggu.admin.studio",
  // an existing row with its existing words (A1): a count-first fragment, so the count is put before it
  kesempatan: "kesempatan.menunggu",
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
export function untuk(baris: BarisMenunggu[] | null, jenis?: readonly (Jenis | JenisAdmin)[]): BarisMenunggu[] {
  return (baris ?? []).filter((b) => !jenis || jenis.includes(b.jenis));
}

/** The sum of the counts, over the kinds a surface draws (every kind when it names none). */
export function jumlah(baris: BarisMenunggu[] | null, jenis?: readonly (Jenis | JenisAdmin)[]): number {
  return untuk(baris, jenis).reduce((n, b) => n + b.n, 0);
}

/**
 * MAY THE EMPTY LINE BE SAID. Only for a reading that arrived and held nothing of the kinds this surface draws. A failed
 * reading says nothing at all, and a surface that has other waiting things of its own (the Studio's buckets) says its own
 * line only when this and those are both nothing.
 */
export function garisKosong(baris: BarisMenunggu[] | null, jenis?: readonly (Jenis | JenisAdmin)[]): boolean {
  return baris !== null && untuk(baris, jenis).length === 0;
}

/** One row's sentence: the kind's words with the count in them, singular in English («1 student»). */
export function kalimat(b: Pick<BarisMenunggu, "jenis" | "n"> & Partial<BarisMenunggu>, s: (k: HleEvent) => string, locale: Locale): string {
  const kata = s(KUNCI[b.jenis]);
  const n = format.number(b.n, locale);
  // the attempts row keeps its existing words, a fragment that follows its count; every other kind's key holds its own count
  return format.tunggal(b.jenis === "kesempatan" ? `${n} ${kata}` : isi(kata, { n }), locale);
}

/**
 * THE ROUTE (the owner, 02:36Z; Sharon 02:55Z): every count that is not zero gives the reader a way to the decisions it counts,
 * where their permissions allow, and never an id (D-4: the reading carries none, so neither does an address).
 *
 * `tempat` is every purpose · place pair the reader holds (tempatSaya). EACH KIND IS ROUTED BY ITS OWN TARGET'S RULE, never
 * because the reader holds some pair: the pair that takes the reader there must serve that page (melayani: the rule the shell
 * offers a surface by) AND carry what the act needs where that page lists it. A kind with no such pair has no route, and its
 * row stays plain text. There is no fallback to a page that lists no decision (Studio's home draws a count, not the corrections
 * or the observations it counts).
 *
 * A route is only a way there: the page it reaches decides again, from the reader's grants, what it shows (D-127 §1; nothing
 * here widens anything), and it lists the working school's rows while the count spans every school the reader holds, so no
 * sentence of the block promises a list.
 *
 *   lepas, lanjut   /mengajar#berjalan      a Mengajar pair that carries CAN_MANAGE_SITTINGS (a teacher, a head's teaching
 *                                           pair): «Sedang berjalan», where each assessment opens its «Siapa» list, and a
 *                                           held sitting whose window has closed is listed too (berjalanTertahan)
 *   ulang           /pimpinan?kesempatan=buka#kesempatan   a Pimpinan pair with CAN_REVIEW_INTEGRITY (the approver, who is never
 *                                           the platform operator: boleh_putuskan_percobaan); else the school administrator's
 *                                           /konfigurasi/kesempatan (a school's pair, CAN_REVIEW_INTEGRITY)
 *   keputusan       /pimpinan#pin-antre     a Pimpinan pair: Kepala departemen or Dekan are exactly management_learner_roles
 *   koreksi         /studio/tinjau          a Studio pair that has the review tab (the confirmer holds CAN_REVIEW or CAN_PUBLISH)
 *   integritas      /studio/integritas      a Studio pair that has the integrity tab (CAN_REVIEW_INTEGRITY)
 */
export function rute(tempat: readonly Pasangan[]): Partial<Record<Jenis, string>> {
  const ada = (jalur: string, syarat: (p: Pasangan) => boolean = () => true) => tempat.some((p) => melayani(p, jalur) && syarat(p));
  const punya = (k: string) => (p: Pasangan) => p.kemampuan.includes(k);
  const tabStudioAda = (tab: TabStudio) => ada("/studio", (p) =>
    tabStudio(new Set(p.kemampuan.filter((k) => (KEMAMPUAN_STUDIO as readonly string[]).includes(k))), p.peran).includes(tab));
  const r: Partial<Record<Jenis, string>> = {};
  if (ada("/mengajar", punya("CAN_MANAGE_SITTINGS"))) {
    r.lepas = "/mengajar#berjalan";
    r.lanjut = "/mengajar#berjalan";
  }
  // the approver is never the platform operator, and a Dekan carries no integrity review
  const penyetuju = (p: Pasangan) => punya("CAN_REVIEW_INTEGRITY")(p) && !p.peran.includes("SYSTEM_ADMIN");
  if (ada("/pimpinan", penyetuju)) r.ulang = `${ALAMAT_ANTREAN.pimpinan}#kesempatan`;
  else if (ada("/konfigurasi", (p) => p.tempat !== null && !p.platform && p.peran.includes("INSTITUTION_ADMIN") && penyetuju(p))) r.ulang = ALAMAT_ANTREAN.konfigurasi;
  if (ada("/pimpinan")) r.keputusan = "/pimpinan#pin-antre";
  if (tabStudioAda("tinjau")) r.koreksi = "/studio/tinjau";
  if (tabStudioAda("integritas")) r.integritas = "/studio/integritas";
  return r;
}

/**
 * AR-D (Daisy, 03:00Z): WHAT WAITS ON ONE RUNNING ASSESSMENT, for its row in «Sedang berjalan». From the rows of the list «Siapa»
 * draws for that assessment (daftar_pengerjaan, the one authority): the held sittings of learners still in the class plus the
 * continue requests nobody has allowed yet, the same two readings menunggu_saya counts (ARD-D03). A number only: no learner, no id.
 * A list the database did not give is nothing here, never an error drawn on the row.
 */
export function hitungMenunggu(
  baris: ReadonlyArray<{ keadaan: string; murid_aktif: boolean; lanjut_diminta_pada?: string | null; izin_berlaku_sampai?: string | null }> | null,
): number {
  return (baris ?? []).filter((r) =>
    (r.keadaan === "FROZEN" && r.murid_aktif)
    || (r.keadaan === "OPEN" && Boolean(r.lanjut_diminta_pada) && !r.izin_berlaku_sampai)).length;
}

/** The rows with something waiting first, each group in its own order (a stable partition, never a sort by the count). */
export function urutMenunggu<T>(baris: readonly T[], n: (x: T) => number): T[] {
  return [...baris.filter((x) => n(x) > 0), ...baris.filter((x) => n(x) <= 0)];
}

/**
 * AR-D (Daisy 03:51Z, M4): WHO HAS NOT SUBMITTED ONE RUNNING ASSESSMENT, for the action on its «Sedang berjalan» row
 * («Lihat murid yang belum mengumpulkan — {n} murid»). The row's own count: the class's roster less the learners who submitted
 * THIS assessment, the same two numbers the row's «n/m mengumpulkan» draws, never a figure across assessments. 0 draws no action.
 */
export function belumMengumpulkan(b: { mengumpulkan: number }, murid: number): number {
  return Math.max(0, murid - b.mengumpulkan);
}
