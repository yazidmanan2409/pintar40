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
 *            the owner-school gate put back, and the action's owner-school target put back, are each seen. Also (Daisy 04:56Z): the receiver's
 *            class line says which release it is on now with the same date-and-time stamp as the options, read from the school's own
 *            distributed row; the plant that removes it is seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { kodeGalat, kunciKode, KODE_PINDAH } from "../src/lib/galat-kontrak";
import { barisHasilTanpaFormulir } from "../src/lib/koreksi-hasil";

const ID_TUJUAN = "Terbitan tujuan ini sudah tidak dapat dipilih untuk kelas ini. Muat ulang halaman untuk melihat pilihan yang ada sekarang.";
const EN_TUJUAN = "This release can no longer be chosen for this class. Reload the page to see the choices available now.";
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
  if (!/\{(?:bolehPindah \? )?pindahan\.map\(\(a\) => \{/.test(halaman))
    salah.push("the section draws assignments the reader may not move (another school's form or class name)");
  const pindah = aksi.slice(aksi.indexOf("export async function moveReleaseAction"), aksi.indexOf("// ------------------------------------------------------------- distribution"));
  if (!/wajibDalamKonteks\(\{ sekolah: await sekolahDari\("penugasan", assignment\) \}, "koreksi"\)/.test(pindah))
    salah.push("the move's context check is not aimed at the assignment's school");
  if (/sekolahDari\("kursus", course\)/.test(pindah)) salah.push("the move still requires the course owner's school as the context");
  if (!/penugasan: "learning_assignments",/.test(konteks)) salah.push("the shared target lookup has no assignment kind");
  return salah;
}

/** The receiver's section (E4a rebuild): supplementary to the walk (audit/e4a-penerima.mjs), which is the acceptance. */
export function salahPenerima(kanonik: string, aksi: string): string[] {
  const salah: string[] = [];
  if (!/supabase\.rpc\("release_move_options", \{ p_assignment: a\.id \}\)/.test(kanonik)) salah.push("Pustaka does not ask release_move_options for the school's own assignments");
  if (!/\.eq\("status", "ACTIVE"\)\.in\("institution_id", \[\.\.\.ids\]\)/.test(kanonik)) salah.push("the assignments are not the active school's own");
  if (!/<input type="hidden" name="dari" value="kanonik" \/>/.test(kanonik)) salah.push("the receiver's form does not say it comes from Pustaka");
  if (!/aria-describedby=\{tertahan \? alasanId : undefined\}>\{s\("studio\.paket\.pindah\.tombol"\)\}/.test(kanonik)) salah.push("the receiver's button does not name its cause line");
  if (!/<AlasanNonaktif id=\{alasanId\}>\{s\(kunciKode\("RELEASE_MOVE_STARTED"\)\)\}<\/AlasanNonaktif>/.test(kanonik)) salah.push("the started class's cause line is not drawn through AlasanNonaktif");
  if (!/dariKanonik \? "\/studio\/kanonik" : `\/studio\/paket\/\$\{course\}`/.test(aksi)) salah.push("the move does not return a receiver to Pustaka");
  // Daisy (04:56Z): the «now on» line, with the same date-and-time stamp as the options, from the school's own distributed row
  if (!/\$\{s\("studio\.paket\.pindah\.sekarang"\)\} \$\{when\(terbitSekarang\.get\(a\.plp_release_id\) \?\? null, locale, zonaDari\(a\.institution_id\)\)\}/.test(kanonik))
    salah.push("the receiver's class line does not say which release it is on now, with the options' own date-and-time stamp");
  if (!/const terbitSekarang = new Map\(catalogue\.map\(\(r\) => \[r\.plp_release_id, r\.published_at\]/.test(kanonik)) salah.push("the «now on» stamp is not read from the school's own distributed row");
  // Bob 09:22Z, Sharon's Addendum 2: a press answered for a row whose last option has gone is still answered (ONE rule, src/lib/koreksi-hasil.ts)
  if (!/const hasilTanpaForm = barisHasilTanpaFormulir\(sp, tugasDiterima\.map\(\(a\) => a\.id\), bisaPindah\.map\(\(a\) => a\.id\)\);/.test(kanonik))
    salah.push("Pustaka does not ask the one rule for an outcome whose row has no form (over the school's own listed rows only)");
  if (!/\{bisaPindah\.length > 0 \|\| hasilTanpaForm\.length > 0 \? \(\s*<section className=\{card\} id="koreksi">/.test(kanonik)) salah.push("the «Koreksi» section is not drawn for an outcome when no option is left");
  if (!/\{hasilTanpaForm\.map\(\(id\) => <HasilDi key=\{id\} q=\{sp\} bagian="koreksi" baris=\{id\} kalimat=\{banner\} \/>\)\}/.test(kanonik)) salah.push("the outcome line of a row with no option left is not drawn");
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
      const kanonik = baca(ctx.repoRoot, "src/app/studio/kanonik/page.tsx");
      const g = salahPenerima(kanonik, aksi);
      c.expect(g.length === 0, g.join("; "));
      const tanamDesc = kanonik.replace("aria-describedby={tertahan ? alasanId : undefined}>{s(\"studio.paket.pindah.tombol\")}", ">{s(\"studio.paket.pindah.tombol\")}");
      c.expect(tanamDesc !== kanonik && salahPenerima(tanamDesc, aksi).length > 0, "the plant that removes the receiver button's description was not seen");
      const tanamSekarang = kanonik.replace('${s("studio.paket.pindah.sekarang")} ${when(terbitSekarang.get(a.plp_release_id) ?? null, locale, zonaDari(a.institution_id))}', '');
      c.expect(tanamSekarang !== kanonik && salahPenerima(tanamSekarang, aksi).length > 0, "the plant that removes the «now on» line was not seen");
      const tanamHasil = kanonik.replace("bisaPindah.length > 0 || hasilTanpaForm.length > 0 ? (", "bisaPindah.length > 0 ? (");
      c.expect(tanamHasil !== kanonik && salahPenerima(tanamHasil, aksi).length > 0, "the plant that draws the section only when an option remains was not seen");
      const tanamAksi = aksi.replace('sekolahDari("penugasan", assignment)', 'sekolahDari("kursus", course)');
      c.expect(tanamAksi !== aksi && salahE4a(halaman, tanamAksi, konteks).length > 0, "the plant that puts back the action's owner-school target was not seen");
      return c.verdict("the package page asks CAN_ASSIGN_LEARNING in each assignment's own school and draws only those assignments, and the move's " +
        "context check is aimed at the assignment's school through the shared lookup, and Pustaka asks the school's own assignments' options and names the cause line from the button; the plants are seen");
    },
  },
  {
    id: "E4A-A02",
    run: async (ctx) => {
      const c = new Checks();
      // Daisy's §2(3), Bob 07:08Z: a STALE press (the page offered what is no longer a target) must be told so, never «Ada kendala di PINTAR»
      const galat = (code: string) => ({ code, details: "RELEASE_MOVE_TARGET_UNAVAILABLE", message: "the target release is not published" });
      for (const [sebab, e] of [["not in the line (sqlstate of the old refusal)", galat("P0001")], ["not owned or distributed (sqlstate of the old refusal)", galat("P0001")], ["not published", galat("PR060")]] as const) {
        const k = kodeGalat(e as never);
        c.expect(k === "RELEASE_MOVE_TARGET_UNAVAILABLE", `a stale press, ${sebab}: mapped to ${k}, expected RELEASE_MOVE_TARGET_UNAVAILABLE`);
        c.expect(kunciKode(k) === "studio.terbitan.kode.release_move_target_unavailable", `${sebab}: drawn through ${kunciKode(k)}`);
      }
      c.expect(kodeGalat({ code: "PR060", details: "SESSION_RELEASE_MISMATCH", message: "x" } as never) === "ACTION_FAILED", "another PR060 is still ACTION_FAILED");
      c.expect((KODE_PINDAH as readonly string[]).includes("RELEASE_MOVE_TARGET_UNAVAILABLE"), "the code is in KODE_PINDAH");
      const hle = baca(ctx.repoRoot, "src/lib/hle.ts");
      const m = /"studio\.terbitan\.kode\.release_move_target_unavailable":\s*\{\s*default:\s*"((?:[^"\\]|\\.)*)",\s*en:\s*"((?:[^"\\]|\\.)*)"/.exec(hle);
      c.expect(m !== null && JSON.parse(`"${m[1]}"`) === ID_TUJUAN && JSON.parse(`"${m[2]}"`) === EN_TUJUAN, "the line is not Daisy's text exactly");
      // plants: the code taken out of the contract, and the mapper's line taken out, are each seen
      const kontrak = baca(ctx.repoRoot, "src/lib/galat-kontrak.ts");
      const tanamDaftar = kontrak.replace(', "RELEASE_MOVE_TARGET_UNAVAILABLE"] as const', '] as const');
      c.expect(tanamDaftar !== kontrak && !/KODE_PINDAH = \[[^\]]*RELEASE_MOVE_TARGET_UNAVAILABLE/.test(tanamDaftar), "the plant that takes the code out of KODE_PINDAH was not seen");
      const tanamPeta = kontrak.replace('if (e?.details === "RELEASE_MOVE_TARGET_UNAVAILABLE") return "RELEASE_MOVE_TARGET_UNAVAILABLE";', "");
      c.expect(tanamPeta !== kontrak && !/e\?\.details === "RELEASE_MOVE_TARGET_UNAVAILABLE"/.test(tanamPeta), "the plant that takes the mapper's line out was not seen");
      return c.verdict("a stale press onto a release not in the line, not owned or distributed, or not published carries one detail code that the screen maps and draws with Daisy's line, never ACTION_FAILED; another PR060 is still ACTION_FAILED; the plants are each seen");
    },
  },
  {
    id: "E4A-A03",
    run: async (ctx) => {
      const c = new Checks();
      // Sharon's Addendum 2 (conditions 1-3): the stale press is answered on BOTH pages by ONE rule, for a listed row only
      const baris = "11111111-1111-4111-8111-111111111111", lain = "22222222-2222-4222-8222-222222222222", palsu = "not-a-row";
      const q = (b: string) => ({ hasil: "gagal", bagian: "koreksi", baris: b });
      c.expect(JSON.stringify(barisHasilTanpaFormulir(q(baris), [baris], [])) === JSON.stringify([baris]), "a listed row with no form is answered");
      c.expect(barisHasilTanpaFormulir(q(baris), [baris], [baris]).length === 0, "a row whose form is drawn is answered in its own block, not here");
      c.expect(barisHasilTanpaFormulir(q(lain), [baris], []).length === 0, "a row the page does not list (another school's row) draws nothing");
      c.expect(barisHasilTanpaFormulir(q(palsu), [baris], []).length === 0, "a forged id draws nothing");
      c.expect(barisHasilTanpaFormulir({ hasil: "gagal", bagian: "izin-beri", baris }, [baris], []).length === 0, "another section's outcome draws nothing");
      c.expect(barisHasilTanpaFormulir({ bagian: "koreksi", baris }, [baris], []).length === 0 && barisHasilTanpaFormulir({ hasil: "gagal", bagian: "koreksi" }, [baris], []).length === 0, "no outcome, or no row named, draws nothing");
      const kanonik = baca(ctx.repoRoot, "src/app/studio/kanonik/page.tsx");
      const paket = baca(ctx.repoRoot, "src/app/studio/paket/[course]/page.tsx");
      const lib = baca(ctx.repoRoot, "src/lib/koreksi-hasil.ts");
      const salahPaket = (src: string) => {
        const f: string[] = [];
        if (!/const hasilTanpaForm = barisHasilTanpaFormulir\(sp, pindahan\.map\(\(a\) => a\.id as string\), bolehPindah \? pindahan\.map\(\(a\) => a\.id as string\) : \[\]\);/.test(src)) f.push("the owner's page does not ask the one rule over the rows it lists");
        if (!/\{bolehPindah \|\| hasilTanpaForm\.length > 0 \? \(\s*<section className=\{card\} id="koreksi">/.test(src)) f.push("the owner's «Koreksi» section is not drawn for an outcome when no option is left");
        if (!/\{hasilTanpaForm\.map\(\(id\) => <HasilDi key=\{id\} q=\{sp\} bagian="koreksi" baris=\{id\} kalimat=\{banner\} \/>\)\}/.test(src)) f.push("the owner's outcome line of a row with no option left is not drawn");
        return f;
      };
      const f = salahPaket(paket);
      c.expect(f.length === 0, f.join("; "));
      c.expect(/!q\.hasil \|\| q\.bagian !== "koreksi" \|\| !q\.baris/.test(lib) && /didaftar\.includes\(q\.baris\) && !digambar\.includes\(q\.baris\)/.test(lib), "the one rule is not the rule the pages are built on");
      // OWN-2 (Bob 09:52Z): a list-level «koreksi» line (no `baris`) answers ANY row id in the address, listed or not; neither page draws one
      const listaKoreksi = (src: string) => src.split("\n").filter((l) => /<HasilDi\b[^\n]*bagian="koreksi"/.test(l) && !/<HasilDi\b[^\n]*\sbaris=/.test(l));
      c.expect(listaKoreksi(paket).length === 0 && listaKoreksi(kanonik).length === 0, `OWN-2: a «Koreksi» line is drawn for a row id the page does not list (${listaKoreksi(paket).length} on the owner's page, ${listaKoreksi(kanonik).length} on Pustaka)`);
      c.expect(listaKoreksi(paket.replace('{hasilTanpaForm.map(', '<HasilDi q={sp} bagian="koreksi" kalimat={banner} />\n{hasilTanpaForm.map(')).length === 1, "the plant that draws a list-level «Koreksi» line was not seen");
      // the sentence is the page's own: `banner` is outcomeLine(sp, ...), and these draws pass nothing from the address
      c.expect(/const banner = outcomeLine\(sp, locale\)/.test(kanonik) && !/sp\.baris[^;\n]*kalimat/.test(kanonik + paket), "the outcome sentence is not the page's own");
      // plants: the heading-with-outcome rule dropped on the owner's page, a listed-rows check dropped from the rule, and a row drawn without the list
      const tanamJudul = paket.replace("bolehPindah || hasilTanpaForm.length > 0 ? (", "bolehPindah ? (");
      c.expect(tanamJudul !== paket && salahPaket(tanamJudul).length > 0, "the plant that drops the owner's heading-with-outcome rule was not seen");
      const tanamDaftar = lib.replace("didaftar.includes(q.baris) && !digambar.includes(q.baris)", "!digambar.includes(q.baris)");
      c.expect(tanamDaftar !== lib && !/didaftar\.includes\(q\.baris\)/.test(tanamDaftar), "the plant that draws a row the page does not list was not seen");
      const fungsiPalsu = (didaftar: readonly string[], digambar: readonly string[], b: string) => (b && !digambar.includes(b) ? [b] : []);
      c.expect(fungsiPalsu([baris], [], palsu).length === 1 && barisHasilTanpaFormulir(q(palsu), [baris], []).length === 0, "the forged-id plant is not told apart from the rule");
      return c.verdict("a stale press is answered on both Pustaka and the owner's package page by ONE rule, for a row the page lists and no other (another school's row and a forged id draw nothing, heading included); the sentence is the page's own; the plants (the heading rule dropped, the list check dropped) are each seen");
    },
  },
];
