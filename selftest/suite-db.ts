/**
 * AR-C row T-F22-K06: which db suites a run executes. A full run executes them all, in file order. A targeted run
 * (--only=…) executes the suites that own the ids asked for AND the suites they declare they need (`needs`, followed
 * transitively), still in file order: a suite that reads a world another suite builds (fable22's F22-K06 reads
 * fable05t1's persona) cannot be run alone and report «persona … not found».
 */
export type SuiteDb = { file: string; emits: readonly string[]; needs?: readonly string[] };

export function pilihSuiteDb<T extends SuiteDb>(runners: readonly T[], only: readonly string[] | null): T[] {
  if (!only) return [...runners];
  const pilih = new Set(runners.filter((r) => only.some((id) => r.emits.some((p) => id.startsWith(p)))).map((r) => r.file));
  let tambah = true;
  while (tambah) {
    tambah = false;
    for (const r of runners) {
      if (!pilih.has(r.file)) continue;
      for (const n of r.needs ?? []) if (!pilih.has(n)) { pilih.add(n); tambah = true; }
    }
  }
  return runners.filter((r) => pilih.has(r.file));
}
