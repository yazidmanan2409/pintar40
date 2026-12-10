/**
 * E4b2 · Uji Cepat: the school's missing pass mark is said BEFORE the button is pressed (button #3; page and read source, no
 * database change; the words already exist: `mengajar.cepat.tolak.ketuntasan`, shown until now only after pressing).
 *
 * The rule is the database's, in one place: school_pass_mark_current (the seal trigger's own function) through the existing read
 * school_pass_mark(institution, course), which the school's own staff may call. The page asks it for the chosen chapter's course.
 * The press stays the authority: the action never uses the read, and a read that fails leaves the button as it was.
 *
 *   E4B2-A01  readers: pengajar.batasKetuntasanAda asks school_pass_mark and answers true / false / null (null when the read failed);
 *             page: «no mark» draws the existing line with its id, names it from the commit button (aria-describedby) and
 *             disables that button; the line is also drawn on the stage before; the action does not use the read. Plants: the
 *             description removed, and the button left enabled, are each seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

export function salahE4b2(pengajar: string, halaman: string, aksi: string): string[] {
  const salah: string[] = [];
  const fn = pengajar.slice(pengajar.indexOf("export async function batasKetuntasanAda"));
  const badan = fn.slice(0, fn.indexOf("\n}\n") + 3);
  if (!/export async function batasKetuntasanAda\(institusiId: string, courseId: string\): Promise<boolean \| null>/.test(badan)) salah.push("the reader does not answer true, false or null");
  if (!/c\.rpc\("school_pass_mark", \{ p_institution: institusiId, p_course: courseId \}\)/.test(badan)) salah.push("the reader does not ask school_pass_mark");
  if (!/if \(error \|\| !data\) return null;/.test(badan)) salah.push("a failed read is not left unknown");
  if (!/return \(data as \{ percent\?: unknown \}\)\.percent != null;/.test(badan)) salah.push("the reader does not answer from the mark's percent");
  if (!/const batasKosong = batasAda === false;/.test(halaman)) salah.push("the page does not decide «no mark» from a known absence only");
  if (!/<AlasanNonaktif id="cepat-batas">\{s\("mengajar\.cepat\.tolak\.ketuntasan"\)\}<\/AlasanNonaktif>/.test(halaman)) salah.push("the page does not draw the existing line with its id");
  if (!/disabled=\{batasKosong\}/.test(halaman)) salah.push("the commit button is not disabled when there is no mark");
  if (!/aria-describedby=\{batasKosong \? "cepat-batas" : undefined\}/.test(halaman)) salah.push("the commit button does not name its cause line");
  if ((halaman.match(/<AlasanNonaktif id="cepat-batas/g) ?? []).length < 2) salah.push("the line is not drawn before the review stage as well");
  if (/batasKetuntasanAda/.test(aksi)) salah.push("the action uses the read: the database decides when the button is pressed");
  return salah;
}

export const e4b2AppTests: SelfTest[] = [
  {
    id: "E4B2-A01",
    run: async (ctx) => {
      const c = new Checks();
      const pengajar = baca(ctx.repoRoot, "src/lib/pengajar.ts");
      const halaman = baca(ctx.repoRoot, "src/app/mengajar/[kelas]/uji-cepat/page.tsx");
      const aksi = baca(ctx.repoRoot, "src/app/mengajar/actions.ts");
      c.expect(aksi.length > 0, "the action file was not read");
      const f = salahE4b2(pengajar, halaman, aksi);
      c.expect(f.length === 0, f.join("; "));
      const tanamDesc = halaman.replace('aria-describedby={batasKosong ? "cepat-batas" : undefined}', "");
      c.expect(tanamDesc !== halaman && salahE4b2(pengajar, tanamDesc, aksi).length > 0, "the plant that removes aria-describedby was not seen");
      const tanamAktif = halaman.replace("disabled={batasKosong}", "");
      c.expect(tanamAktif !== halaman && salahE4b2(pengajar, tanamAktif, aksi).length > 0, "the plant that leaves the button enabled was not seen");
      return c.verdict("the Uji Cepat page asks the database's own pass-mark read for the chosen chapter's lesson, says the existing line before the " +
        "button is pressed, names it from the disabled commit button, and the action does not use the read; both plants are seen");
    },
  },
];
