/**
 * AR-79 · S1 · THE STUDIO FORMS ON THE AR-F FOUNDATION (Sharon's S1 ruling 1: conditions a-e for every converted form).
 *
 *   S1-F02  the pre-checks of the release and distribution forms (Sharon: a blank required field comes back named by its field from the
 *           typed input alone; the rpc keeps its own check as the last line): a blank reason on a release move, a blank target, a blank
 *           school, a blank withdrawal reason are each returned as ACTION_INPUT_INVALID by the field BEFORE the database is asked; the reason
 *           of a move is drawn by Daisy's own sentence (studio.terbitan.kode.release_move_reason_required, through the form's `khusus`);
 *           the rpc is still called after the pre-check. Plants: a pre-check moved after the rpc, removed, or named by the wrong field.
 *   S1-F01  for every Studio page block `<FormStudio aksi={X} …>`: X is a server action that takes the form's state and returns it
 *           (`(prev: HasilBentuk, fd: FormData): Promise<HasilBentuk>`), and its refusals come back through `tolakBentuk` with ONE
 *           named allow-list of the typed field names it may return; that allow-list is EXACTLY the form's visible typed fields
 *           (so the author loses nothing they typed and gets nothing back they did not), holds NO hidden id (the page's own hidden
 *           inputs of that form) and no secret by name; the converted actions log no typed value; a failure nobody named still
 *           redirects with its reference, never as state; the form is `noValidate` (FormStudio) and the response a POST of a
 *           server action, drawn by a page that holds no state. Plants: a hidden id added to an allow-list, a secret name added,
 *           a visible field left out, a console call carrying the form data added, the redirect of an unnamed failure turned
 *           into state.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const RAHASIA = /pass|sandi|(^|[_-])pin($|[_-])|secret|rahasia|token|otp|recovery|pulih|kartu|kode_?sekali|one_?time/i;
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : /\.tsx$/.test(n) ? [f] : []; });

type Blok = { aksi: string; berkas: string; tampak: string[]; tersembunyi: string[] };
/** every FormStudio block of the Studio pages and components: its action, its visible typed fields and its hidden inputs */
export function blokForm(sumber: Record<string, string>): Blok[] {
  const out: Blok[] = [];
  for (const [berkas, src] of Object.entries(sumber)) {
    for (const m of src.matchAll(/<FormStudio\s+aksi=\{(\w+)\}[\s\S]*?<\/FormStudio>/g)) {
      const b = m[0];
      const tersembunyi = [...b.matchAll(/<input[^>]*type="hidden"[^>]*name="([^"]+)"/g), ...b.matchAll(/<input[^>]*name="([^"]+)"[^>]*type="hidden"/g)].map((x) => x[1]!);
      const tampak = [...b.matchAll(/<(?:TeksStudio|PilihStudio|RadioStudio|CentangStudio)\s+nama="([^"]+)"/g)].map((x) => x[1]!);
      out.push({ berkas, aksi: m[1]!, tampak, tersembunyi });
    }
  }
  return out;
}

/** the allow-list of one converted action: the const list its tolakBentuk calls are given */
export function daftarAksi(actions: string, aksi: string): { nama: string[]; masalah: string[] } {
  const masalah: string[] = [];
  const a = actions.indexOf(`export async function ${aksi}(`);
  if (a < 0) return { nama: [], masalah: [`${aksi} is not an exported action of the Studio action files`] };
  const badan = actions.slice(a, actions.indexOf("\n}\n", a));
  if (!new RegExp(`export async function ${aksi}\\(prev: HasilBentuk, fd: FormData\\): Promise<HasilBentuk>`).test(actions.slice(a, a + 200))) masalah.push(`${aksi} does not take and return the form's state`);
  const pakai = [...badan.matchAll(/tolakBentuk\(prev, fd, (\w+)/g)].map((m) => m[1]!);
  if (pakai.length === 0) masalah.push(`${aksi} returns no refusal as the form's state`);
  const unik = [...new Set(pakai)];
  if (unik.length > 1) masalah.push(`${aksi} uses ${unik.length} different allow-lists`);
  const m = new RegExp(`const ${unik[0] ?? "?"}\\s*(?::[^=]+)?=\\s*(\\[[^\\]]*\\])`).exec(actions);
  const nama = m ? [...m[1]!.matchAll(/"([^"]+)"/g)].map((x) => x[1]!) : [];
  if (!m) masalah.push(`${aksi}'s allow-list is not a readable const list`);
  if (/console\.[a-z]+\([^)]*\b(fd|alasan|catatan|isi)\b/.test(badan)) masalah.push(`${aksi} logs what was typed`);
  if (!/\b(pulang|back|kembaliKoreksi|redirect)\(/.test(badan)) masalah.push(`${aksi} has no redirect for a failure nobody named and for success`);
  return { nama, masalah };
}

/** the problems of the converted forms, as text */
export function periksaBentukStudio(sumber: Record<string, string>, actions: string): string[] {
  const salah: string[] = [];
  const blok = blokForm(sumber);
  if (blok.length < 4) salah.push(`only ${blok.length} converted form(s) found`);
  const perAksi = new Map<string, Blok[]>();
  for (const b of blok) perAksi.set(b.aksi, [...(perAksi.get(b.aksi) ?? []), b]);
  for (const [aksi, bs] of perAksi) {
    const { nama, masalah } = daftarAksi(actions, aksi);
    salah.push(...masalah);
    const tampak = [...new Set(bs.flatMap((b) => b.tampak))].sort();
    const sembunyi = new Set(bs.flatMap((b) => b.tersembunyi));
    if (JSON.stringify([...nama].sort()) !== JSON.stringify(tampak)) salah.push(`${aksi}: the allow-list (${nama.join(", ")}) is not exactly the form's visible typed fields (${tampak.join(", ")})`);
    for (const n of nama) {
      if (sembunyi.has(n)) salah.push(`${aksi}: the allow-list returns «${n}», a hidden field of the form`);
      if (RAHASIA.test(n)) salah.push(`${aksi}: the allow-list returns «${n}», a secret by name`);
    }
  }
  return salah;
}

/** the pre-checks of the release and distribution actions, in their source */
export function periksaPraPeriksa(actions: string, lib: string): string[] {
  const salah: string[] = [];
  const badan = (nama: string) => { const a = actions.indexOf(`export async function ${nama}(`); return a < 0 ? "" : actions.slice(a, actions.indexOf("\n}\n", a)); };
  const sebelumRpc = (nama: string, pola: RegExp, rpc: string) => {
    const b = badan(nama), i = b.search(pola), j = b.indexOf(`rpc("${rpc}"`);
    if (i < 0) salah.push(`${nama}: the pre-check ${pola} is missing`);
    else if (j < 0) salah.push(`${nama}: the rpc ${rpc} is no longer called (the database's own check is the last line)`);
    else if (i > j) salah.push(`${nama}: the pre-check ${pola} runs after the database is asked`);
  };
  sebelumRpc("moveReleaseAction", /if \(!release\) return tolakBentuk\(prev, fd, NAMA_PINDAH, "ACTION_INPUT_INVALID", "release"\);/, "move_learning_assignment_release");
  sebelumRpc("moveReleaseAction", /if \(alasan === ""\) return tolakBentuk\(prev, fd, NAMA_PINDAH, "ACTION_INPUT_INVALID", "alasan"\);/, "move_learning_assignment_release");
  sebelumRpc("grantDistributionAction", /if \(!release\) return tolakBentuk\(prev, fd, NAMA_BERI_IZIN, "ACTION_INPUT_INVALID", "release"\);/, "grant_release_distribution");
  sebelumRpc("grantDistributionAction", /if \(!institution\) return tolakBentuk\(prev, fd, NAMA_BERI_IZIN, "ACTION_INPUT_INVALID", "institution"\);/, "grant_release_distribution");
  sebelumRpc("withdrawDistributionAction", /if \(str\(fd, "alasan"\) === ""\) return tolakBentuk\(prev, fd, NAMA_TARIK_IZIN, "ACTION_INPUT_INVALID", "alasan"\);/, "withdraw_release_distribution");
  sebelumRpc("recordIntegrityReviewAction", /if \(!\(KEPUTUSAN_INTEGRITAS as readonly string\[\]\)\.includes\(str\(fd, "keputusan"\)\)\) return tolakBentuk\(prev, fd, NAMA_TINJAUAN_INTEGRITAS, "ACTION_INPUT_INVALID", "keputusan"\);/, "record_integrity_review");
  sebelumRpc("recordQuestionHealthReviewAction", /if \(!\(KEPUTUSAN_KESEHATAN as readonly string\[\]\)\.includes\(str\(fd, "keputusan"\)\)\) return tolakBentuk\(prev, fd, NAMA_TINJAUAN_KESEHATAN, "ACTION_INPUT_INVALID", "keputusan"\);/, "record_question_health_review");
  sebelumRpc("tutupLaporanKunciAksi", /if \(!\(TUTUP as readonly string\[\]\)\.includes\(sebab\)\) return tolakBentuk\(prev, fd, NAMA_TUTUP, "ACTION_INPUT_INVALID", "sebab"\);/, "kunci_laporan_tolak");
  sebelumRpc("saveDefinitionAction", /if \(!existing && !course\) return tolakBentuk\(prev, fd, NAMA_DEFINISI, "ACTION_INPUT_INVALID", "course"\);/, "save_assessment_definition");
  sebelumRpc("saveDefinitionAction", /if \(!existing && str\(fd, "judul"\) === ""\) return tolakBentuk\(prev, fd, NAMA_DEFINISI, "ACTION_INPUT_INVALID", "judul"\);/, "save_assessment_definition");
  sebelumRpc("saveDefinitionAction", /if \(!existing && num\(fd, "jumlah"\) === null\) return tolakBentuk\(prev, fd, NAMA_DEFINISI, "ACTION_INPUT_INVALID", "jumlah"\);/, "save_assessment_definition");
  // the two refusals whose own code names one field, drawn by that field, and only for the form that has the field (a row has no safety field)
  const def = badan("saveDefinitionAction");
  if (!/kode === "DEFINITION_MIX_TOTAL" && \(!existing \|\| num\(fd, "jumlah"\) !== null\)\) return tolakBentuk\(prev, fd, NAMA_DEFINISI, kode, "jumlah"\)/.test(def)) salah.push("saveDefinitionAction: the mix refusal is not drawn by its number-of-questions field");
  if (!/kode === "DEFINITION_SAFETY_OVER" && !existing\) return tolakBentuk\(prev, fd, NAMA_DEFINISI, kode, "keselamatan"\)/.test(def)) salah.push("saveDefinitionAction: the safety refusal is not drawn by its field (for the new-rule form only)");
  sebelumRpc("tulisCatatanAksi", /if \(panjang < 1 \|\| panjang > 1000 \|\| \/\[\\x01-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F\]\/\.test\(tulis\)\) return tolakBentuk\(prev, fd, NAMA_CATATAN, "NOTE_TEXT_INVALID", "isi"\);/, "catatan_peninjau_tulis");
  if (!/if \(kode === "NOTE_TEXT_INVALID"\) return tolakBentuk\(prev, fd, NAMA_CATATAN, kode, "isi"\);/.test(badan("tulisCatatanAksi"))) salah.push("tulisCatatanAksi: the database's own NOTE_TEXT_INVALID is not drawn by the note's field");
  sebelumRpc("tolakKoreksiAksi", /if \(panjang < 10 \|\| panjang > 300\) return tolakBentuk\(prev, fd, NAMA_TOLAK_KOREKSI, "CORRECTION_REASON_REQUIRED", "alasan"\);/, "tolak_koreksi_kunci");
  if (!/"ACTION_INPUT_INVALID:alasan": "studio\.terbitan\.kode\.release_move_reason_required"/.test(lib)) salah.push("a blank reason on a move is not drawn with Daisy's sentence");
  return salah;
}

function bacaSumber(root: string): { sumber: Record<string, string>; actions: string } {
  const sumber: Record<string, string> = {};
  for (const d of ["src/app/studio", "src/components/studio"]) for (const f of walk(join(root, d))) sumber[f.replace(root + "/", "")] = readFileSync(f, "utf8");
  const actions = ["src/app/studio/actions.ts", "src/app/studio/soal-actions.ts", "src/app/studio/laporan-kunci-aksi.ts"].map((f) => readFileSync(join(root, f), "utf8")).join("\n");
  return { sumber, actions };
}

export const s1BentukTests: SelfTest[] = [
  {
    id: "S1-F02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { actions } = bacaSumber(repoRoot);
      const lib = readFileSync(join(repoRoot, "src", "app", "studio", "_lib.ts"), "utf8");
      const nyata = periksaPraPeriksa(actions, lib);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the reason pre-check removed", '  if (alasan === "") return tolakBentuk(prev, fd, NAMA_PINDAH, "ACTION_INPUT_INVALID", "alasan");\n', ""],
        ["the reason named by the wrong field", 'return tolakBentuk(prev, fd, NAMA_PINDAH, "ACTION_INPUT_INVALID", "alasan");', 'return tolakBentuk(prev, fd, NAMA_PINDAH, "ACTION_INPUT_INVALID", "release");'],
        ["the dismissal pre-check removed", '  if (!(TUTUP as readonly string[]).includes(sebab)) return tolakBentuk(prev, fd, NAMA_TUTUP, "ACTION_INPUT_INVALID", "sebab");\n', ""],
        ["the new rule's blank title reaches the database", '  if (!existing && str(fd, "judul") === "") return tolakBentuk(prev, fd, NAMA_DEFINISI, "ACTION_INPUT_INVALID", "judul");\n', ""],
        ["the safety refusal drawn on a row that has no such field", 'kode === "DEFINITION_SAFETY_OVER" && !existing', 'kode === "DEFINITION_SAFETY_OVER"'],
        ["the note's length rule read after the database", '  if (panjang < 1 || panjang > 1000 || /[\\x01-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]/.test(tulis)) return tolakBentuk(prev, fd, NAMA_CATATAN, "NOTE_TEXT_INVALID", "isi");\n', ""],
        ["the withdrawal pre-check moved after the database", '  if (str(fd, "alasan") === "") return tolakBentuk(prev, fd, NAMA_TARIK_IZIN, "ACTION_INPUT_INVALID", "alasan");\n', ""],
        ["the rpc no longer called", 'supabase.rpc("grant_release_distribution"', 'supabase.rpc("grant_release_distributionx"'],
        ["the key-decline range loosened", "if (panjang < 10 || panjang > 300)", "if (panjang < 1 || panjang > 3000)"],
        ["the decision pre-check removed", 'if (!(KEPUTUSAN_INTEGRITAS as readonly string[]).includes(str(fd, "keputusan"))) return tolakBentuk(prev, fd, NAMA_TINJAUAN_INTEGRITAS, "ACTION_INPUT_INVALID", "keputusan");', ""],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!actions.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaPraPeriksa(actions.replace(dari, ke), lib).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads the release and distribution actions and the Studio library: a blank reason on a release move, a blank target, a blank school and a blank withdrawal reason are each returned as ACTION_INPUT_INVALID by their field from the typed input alone, before the database is asked and with the rpc still called after it; a blank move reason is drawn with Daisy's own sentence; four plants (a pre-check removed, named by the wrong field, a pre-check removed from the withdrawal, the rpc no longer called) are each red");
    },
  },
  {
    id: "S1-F01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { sumber, actions } = bacaSumber(repoRoot);
      const nyata = periksaBentukStudio(sumber, actions);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const blok = blokForm(sumber);
      c.expect(blok.some((b) => b.aksi === "moveReleaseAction") && blok.some((b) => b.aksi === "grantDistributionAction") && blok.some((b) => b.aksi === "withdrawDistributionAction"), "the release and distribution forms are not all on the foundation");
      const tanam: Array<[string, string, string]> = [
        ["a hidden id added to an allow-list", 'const NAMA_PINDAH = ["release", "alasan"] as const;', 'const NAMA_PINDAH = ["release", "alasan", "assignment"] as const;'],
        ["a secret name added", 'const NAMA_TARIK_IZIN = ["distribusi", "alasan"] as const;', 'const NAMA_TARIK_IZIN = ["distribusi", "alasan", "token"] as const;'],
        ["a hidden mark added to the rule allow-list", '"komposisi_SULIT", "acak", "jeda", "luring",\n] as const;', '"komposisi_SULIT", "acak", "jeda", "luring", "jeda_ada",\n] as const;'],
        ["a visible field left out", 'const NAMA_BERI_IZIN = ["release", "institution", "alasan"] as const;', 'const NAMA_BERI_IZIN = ["release", "alasan"] as const;'],
        ["the form data logged", "  const distribution = uuidOrNull(str(fd, \"distribusi\"));\n  if (!distribution) return tolakBentuk(prev, fd, NAMA_TARIK_IZIN", "  console.log(fd);\n  const distribution = uuidOrNull(str(fd, \"distribusi\"));\n  if (!distribution) return tolakBentuk(prev, fd, NAMA_TARIK_IZIN"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!actions.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaBentukStudio(sumber, actions.replace(dari, ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads every FormStudio block of the Studio pages and the Studio action files: each form's action takes the form's state and returns it, its refusals come back through tolakBentuk with one named allow-list that is exactly the form's visible typed fields, holds none of the form's hidden ids and no secret by name, and the converted actions log nothing typed; four plants (a hidden id added, a secret name added, a visible field left out, the form data logged) are each red");
    },
  },
];
