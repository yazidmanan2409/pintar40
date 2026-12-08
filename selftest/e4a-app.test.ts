/**
 * E4a · the Studio «Koreksi» section on distributed content (page and action source; no database change).
 *
 * The release move is the ASSIGNMENT's school's act: move_learning_assignment_release and E3a's release_move_readiness ask
 * CAN_ASSIGN_LEARNING in the assignment's school, on content it owns or holds by distribution. The page asked the same
 * capability in the COURSE OWNER's school (`can(inst, …)`, inst = the owner), and the action required the context to be the
 * owner's school, so on distributed content the section was drawn for nobody (Z-UX, ar-e3b.mjs, E3B-{a,b}-bagian-*, Studio «Pindahkan» button #4).
 *
 *   E4A-A01  the page asks can(…, "CAN_ASSIGN_LEARNING") in each assignment's own school (the same can() the page uses), draws only
 *            those assignments (no form, no class name of another school), and asks release_move_readiness for those only; the
 *            action aims its context check at the assignment's school (sekolahDari("penugasan", …), one shared lookup). Plants:
 *            the owner-school gate put back, and the action's owner-school target put back, are each seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

/** The rule over the three sources; each string is one way it fails. */
export function salahE4a(halaman: string, aksi: string, konteks: string): string[] {
  const salah: string[] = [];
  if (!/select\("id, plp_release_id, status, node_id, institution_id"\)/.test(halaman)) salah.push("the page does not read each assignment's school");
  if (!/const pindahan = \(assignments \?\? \[\]\)\.filter\(\(a\) =>\s*can\(institutions\.find\(\(i\) => i\.id === a\.institution_id\), "CAN_ASSIGN_LEARNING"\)\)/.test(halaman))
    salah.push("the page does not ask CAN_ASSIGN_LEARNING in each assignment's own school");
  if (/can\(inst, "CAN_ASSIGN_LEARNING"\)/.test(halaman)) salah.push("the page still asks CAN_ASSIGN_LEARNING in the course owner's school");
  if (!/const bolehPindah = pindahan\.some\(/.test(halaman)) salah.push("the section is not decided by the assignments the reader may move");
  if (!/await Promise\.all\(pindahan\.flatMap\(/.test(halaman)) salah.push("the readiness read is not limited to the assignments the reader may move");
  if (!/\{pindahan\.map\(\(a\) => \{/.test(halaman) || !/barisDiHalaman=\{pindahan\.map\(/.test(halaman))
    salah.push("the section draws assignments the reader may not move (another school's form or class name)");
  const pindah = aksi.slice(aksi.indexOf("export async function moveReleaseAction"), aksi.indexOf("// ------------------------------------------------------------- distribution"));
  if (!/wajibDalamKonteks\(\{ sekolah: await sekolahDari\("penugasan", assignment\) \}, "koreksi"\)/.test(pindah))
    salah.push("the move's context check is not aimed at the assignment's school");
  if (/sekolahDari\("kursus", course\)/.test(pindah)) salah.push("the move still requires the course owner's school as the context");
  if (!/penugasan: "learning_assignments",/.test(konteks)) salah.push("the shared target lookup has no assignment kind");
  return salah;
}

export const e4aAppTests: SelfTest[] = [
  {
    id: "E4A-A01",
    run: async (ctx) => {
      const c = new Checks();
      const halaman = baca(ctx.repoRoot, "src/app/studio/paket/[course]/page.tsx");
      const aksi = baca(ctx.repoRoot, "src/app/studio/actions.ts");
      const konteks = baca(ctx.repoRoot, "src/lib/konteks-server.ts");
      const f = salahE4a(halaman, aksi, konteks);
      c.expect(f.length === 0, f.join("; "));
      // plants: each half of the cause put back must be seen
      const tanamHalaman = halaman.replace(/const pindahan = \(assignments \?\? \[\]\)\.filter\(\(a\) =>\s*can\(institutions\.find\(\(i\) => i\.id === a\.institution_id\), "CAN_ASSIGN_LEARNING"\)\);/,
        'const pindahan = (assignments ?? []).filter(() => can(inst, "CAN_ASSIGN_LEARNING"));');
      c.expect(tanamHalaman !== halaman && salahE4a(tanamHalaman, aksi, konteks).length > 0, "the plant that puts back the owner-school gate was not seen");
      const tanamAksi = aksi.replace('sekolahDari("penugasan", assignment)', 'sekolahDari("kursus", course)');
      c.expect(tanamAksi !== aksi && salahE4a(halaman, tanamAksi, konteks).length > 0, "the plant that puts back the action's owner-school target was not seen");
      return c.verdict("the package page asks CAN_ASSIGN_LEARNING in each assignment's own school and draws only those assignments, and the move's " +
        "context check is aimed at the assignment's school through the shared lookup; both plants are seen");
    },
  },
];
