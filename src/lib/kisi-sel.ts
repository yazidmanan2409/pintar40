import { tanggal } from "@/lib/tanggal";
import { isi } from "@/lib/isi";

/**
 * AR-D2 · THE CELL RULE (docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md §4; Daisy's ARD2-KATA.md). Pure, no I/O.
 *
 * class.topic_mastery's elements now say which test and when (migration 20270130110000): `versions`, `definitions`,
 * `first_final`, `last_final` (the school's local day), `test_key` (an opaque equality key, never drawn) and
 * `withheld` (`null | 'definitions'`). The calculator withholds a mixed-test cell ONCE, in the authority; every reader
 * draws what it says:
 *   - a figure: the figure and, under it, the day(s) it became final («selesai»), on EVERY figure;
 *   - `withheld = 'definitions'`: words only («Lebih dari satu tes»), no figure, no count, no label, no dash;
 *   - below the minimum: the existing dash, whatever stands behind it (nothing is revealed);
 *   - any other `withheld` word: withheld, no reason, and never a figure (a consumer never guesses);
 *   - `objective_id` null: its own row, one per class, in that class's column only, never aligned, no code shown.
 * In a row whose FIGURED cells differ in test (`test_key`) or version, each figure also carries «Tes {huruf} · versi
 * {n}», the letters assigned in column order (never figure or date order), and one line says the figures are not
 * compared. A dash or a withheld cell never counts towards that (Sharon 04:18Z). No time threshold in 4.1.
 */
export type ElemenTopik = {
  objective_id?: string | null; code?: string; competency?: string; title?: string | null;
  mean_score?: number | null; learners?: number; needed?: number | null;
  versions?: number[] | null; definitions?: number | null; first_final?: string | null; last_final?: string | null;
  test_key?: string | null; withheld?: string | null;
};

export type Label = { huruf: string; versi: string | null };
export type Sel =
  | { jenis: "angka"; nilai: number; dari: string | null; sampai: string | null; kunciTes: string | null; versi: string | null; label?: Label }
  | { jenis: "banyak_tes" }
  | { jenis: "ditahan" }
  | { jenis: "kosong" };

/** The figure an element may show, or null: a number, and no withholding word beside it. Every reader asks this. */
export function angkaBoleh(e: { mean_score?: unknown; withheld?: unknown }): number | null {
  if (e.withheld !== null && e.withheld !== undefined) return null;
  return typeof e.mean_score === "number" && Number.isFinite(e.mean_score) ? e.mean_score : null;
}

/** Withheld because more than one test stands behind it (at or above the minimum only: the calculator decides). */
export const banyakTes = (e: { withheld?: unknown }) => e.withheld === "definitions";

/** What one class's element draws. */
export function selDari(e: ElemenTopik): Sel {
  if (banyakTes(e)) return { jenis: "banyak_tes" };
  if (e.withheld !== null && e.withheld !== undefined) return { jenis: "ditahan" };
  const v = angkaBoleh(e);
  if (v === null) return { jenis: "kosong" };
  const versi = Array.isArray(e.versions) && e.versions.length > 0 ? e.versions.join("/") : null;
  return { jenis: "angka", nilai: v, dari: e.first_final ?? null, sampai: e.last_final ?? null, kunciTes: e.test_key ?? null, versi };
}

export type BarisKisi = {
  kunci: string;
  /** The row's name: the short title where it names the objective, else the statement; null for an unidentified topic. */
  nama: string | null;
  pernyataan?: string;
  /** objective_id null: drawn in this one class's column only, never aligned, never compared. */
  hanyaKelas: string | null;
  sel: Map<string, Sel>;
  /** The row's figures differ in test or version: letters and versions drawn, and the not-compared line. */
  catatan: boolean;
};

const HURUF = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** The rows of the grid, aligned across classes by objective_id ALONE, in the order the classes are listed. */
export function susunBarisKisi(kolom: ReadonlyArray<{ id: string; elemen: readonly ElemenTopik[] }>): BarisKisi[] {
  const baris = new Map<string, BarisKisi>();
  for (const k of kolom) {
    for (const e of k.elemen) {
      const sel = selDari(e);
      // only a figure, or a cell withheld at or above the minimum, makes a row; a dash is what an absent cell draws
      if (sel.jenis === "kosong") continue;
      const tak = !e.objective_id;
      const kunci = tak ? `?${k.id}:${e.code ?? e.competency ?? ""}` : (e.objective_id as string);
      let b = baris.get(kunci);
      if (!b) {
        const judul = e.title && e.title.trim() !== "" ? e.title : null;
        b = {
          kunci, nama: tak ? null : (judul ?? e.competency ?? e.code ?? kunci),
          pernyataan: !tak && judul && e.competency && e.competency.trim() !== judul.trim() ? e.competency : undefined,
          hanyaKelas: tak ? k.id : null, sel: new Map(), catatan: false,
        };
        baris.set(kunci, b);
      }
      b.sel.set(k.id, sel);
    }
  }
  for (const b of baris.values()) {
    // only the FIGURED cells speak, in column order
    const angka = kolom.map((k) => b.sel.get(k.id)).filter((s): s is Extract<Sel, { jenis: "angka" }> => s?.jenis === "angka");
    const tes = [...new Set(angka.map((s) => s.kunciTes ?? ""))];
    const versi = new Set(angka.map((s) => s.versi ?? ""));
    b.catatan = tes.length > 1 || versi.size > 1;
    if (b.catatan) for (const s of angka) s.label = { huruf: HURUF[tes.indexOf(s.kunciTes ?? "")] ?? "?", versi: s.versi };
  }
  return [...baris.values()];
}

/** «selesai 2 Nov 2026» or «selesai 2 Agu – 5 Nov 2026»: the school's local day, by the product's own formatter. */
export function kalimatSelesai(dari: string | null, sampai: string | null, locale: "id" | "en",
                               s: (k: "kisi.tanggal.selesai" | "kisi.tanggal.selesai_rentang") => string): string | null {
  if (!dari || !sampai) return null;
  const a = tanggal(dari, "baca", locale), z = tanggal(sampai, "baca", locale);
  if (!a || !z) return null;
  if (a === z) return isi(s("kisi.tanggal.selesai"), { tanggal: z });
  // the year is said once when both ends share it
  const tahun = dari.slice(0, 4) === sampai.slice(0, 4) ? ` ${dari.slice(0, 4)}` : "";
  const awal = tahun && a.endsWith(tahun) ? a.slice(0, -tahun.length) : a;
  return isi(s("kisi.tanggal.selesai_rentang"), { dari: awal, sampai: z });
}
