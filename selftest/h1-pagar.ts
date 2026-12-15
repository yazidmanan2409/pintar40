/**
 * AR-79 · H1 · THE CACHE AND AUTH GUARD (Sharon's condition 2 on H1 step 0, review of 83e5ee30; Bob, 14 Dec 23:53Z). H1 is layout and CSS and
 * touches nothing that sets a cache header or decides who may read: it is checked STRUCTURALLY on the diff, not by a list of four files.
 *
 *   - no changed line (added or removed) matches `cache-control`, `no-store`, `headers(` or `Vary`;
 *   - no changed path is `src/proxy.ts`, `next.config.ts`, anything under `src/app/api/` or `src/lib/supabase/`, a route or server-action file, the
 *     one no-store helper (`src/app/api/aktifkan/_jawab.ts`) or a file that imports it;
 *   - each commit's changed paths are inside its allow-list (the paths the map names for that commit), when one is given.
 *
 * Pure: it is given the changed paths and the patch text. `scripts/h1/pagar-diff.mjs` (the records branch) runs it over the real diff of the PR
 * and of each commit; selftest H1-G01 holds it to its fixtures.
 */
export type MasukanPagar = {
  /** the changed paths (`git diff --name-only`) */
  berkas: readonly string[];
  /** the patch text (`git diff -U0`) */
  patch: string;
  /** the files under src/ that import the no-store helper, found by reading src/ */
  pengimpor?: readonly string[];
  /** the commit's allow-list: exact paths, or a prefix ending in "/" */
  izin?: readonly string[] | null;
};

const GARIS_TERLARANG = /cache-control|no-store|headers\(|\bVary\b/i;
const JALUR_TERLARANG = [
  /^src\/proxy\.ts$/,
  /^next\.config\.[cm]?[jt]s$/,
  /^src\/app\/api\//,
  /^src\/lib\/supabase\//,
  /(^|\/)route\.[jt]sx?$/,
  /(^|\/)actions?\.[jt]sx?$/,
  /(^|\/)[^/]*-aksi\.[jt]sx?$/,
];

export function periksaPagar(m: MasukanPagar): string[] {
  const salah: string[] = [];
  for (const f of m.berkas) {
    if (JALUR_TERLARANG.some((r) => r.test(f))) salah.push(`a changed path is on the cache/auth path: ${f}`);
    else if ((m.pengimpor ?? []).includes(f)) salah.push(`a changed file imports the no-store helper: ${f}`);
    if (m.izin && !m.izin.some((i) => (i.endsWith("/") ? f.startsWith(i) : f === i))) salah.push(`a changed path is outside the commit's allow-list: ${f}`);
  }
  for (const garis of m.patch.split("\n")) {
    if (/^[+-](?![+-])/.test(garis) && GARIS_TERLARANG.test(garis)) salah.push(`a changed line mentions a cache or header rule: ${garis.slice(0, 80)}`);
  }
  return salah;
}
