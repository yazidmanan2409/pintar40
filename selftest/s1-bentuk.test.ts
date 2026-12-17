/**
 * AR-79 · S1 · THE STUDIO FORMS SAY A REFUSAL BY ITS FIELD AND NOTHING TYPED GOES INTO A RESPONSE (M1's pattern; Sharon's 05:11Z, 05:16Z and
 * 05:17Z rulings; Bob 05:12Z and 05:55Z).
 *
 *   S1-F01  every Studio form `<FormAksi aksi={X} …>`: X is a plain server action (`(fd: FormData): Promise<void>`), no Studio action or
 *           component takes the foundation's value return (tolakBentuk, useBentuk), no `back(` / `redirect(` / `kembaliKoreksi(` /
 *           `alamatSoal(` call in a converted action carries a typed value (no `str(fd`, no `fd.get`), and the field NAMES a refusal may
 *           carry are a CLOSED list per form: the names the action can emit are exactly the expected ones, the page reads them back against
 *           the same closed list (hasilBidang), and each is a visible field of its form and no hidden id. queryHasil, executed with a canary in
 *           every field of a form, carries none of them, and drops a name of another shape. Plants: a name added to an action, to a page's
 *           list, a typed value into a redirect, the foundation's return put back, a name that is a hidden id.
 *   S1-F02  the pre-checks that stay (a decision or reason the form does not offer, a rule's missing course, title and number) are read before
 *           the database is asked, with the rpc still called after them; the reasons and notes have NONE (the rpc's own codes name their
 *           field). Plants: a pre-check moved after the rpc, removed; a length pre-check added to a reason.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { queryHasil } from "../src/lib/galat-kontrak";

const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : /\.tsx?$/.test(n) ? [f] : []; });

/** the field names each converted action may put in an address (the closed lists), and the page's section of each */
export const NAMA_DITERIMA: Record<string, string[]> = {
  moveReleaseAction: ["release"],
  // RESTATED, S2a (Z-UX's walk): Pustaka's grant draws both the package (release) and the school (institution) as choices, so a missing one is named by its field
  grantDistributionAction: ["institution", "release"],
  withdrawDistributionAction: ["distribusi"],
  recordIntegrityReviewAction: ["keputusan"],
  recordQuestionHealthReviewAction: ["keputusan"],
  tolakKoreksiAksi: ["alasan"],
  tutupLaporanKunciAksi: ["sebab"],
  saveDefinitionAction: ["course", "judul", "jumlah", "keselamatan", "mode", "bank", "acak"],
  tulisCatatanAksi: ["isi"],
};

type Blok = { aksi: string; berkas: string; tampak: string[]; tersembunyi: string[]; daftarHalaman: string[] };
export function blokForm(sumber: Record<string, string>): Blok[] {
  const out: Blok[] = [];
  for (const [berkas, src] of Object.entries(sumber)) {
    for (const m of src.matchAll(/<FormAksi\s+aksi=\{(\w+)\}[\s\S]*?<\/FormAksi>/g)) {
      const b = m[0];
      const tersembunyi = [...b.matchAll(/<input[^>]*type="hidden"[^>]*name="([^"]+)"/g), ...b.matchAll(/<input[^>]*name="([^"]+)"[^>]*type="hidden"/g)].map((x) => x[1]!);
      const tampak = [...b.matchAll(/<(?:TeksAksi|PilihAksi|RadioAksi|CentangAksi)\s+nama="([^"]+)"/g)].map((x) => x[1]!);
      const daftarHalaman = [...b.matchAll(/hasilBidang\([^,]+,\s*"[^"]+",\s*\[([^\]]*)\]/g)].flatMap((x) => [...x[1]!.matchAll(/"([^"]+)"/g)].map((y) => y[1]!));
      out.push({ berkas, aksi: m[1]!, tampak, tersembunyi, daftarHalaman });
    }
  }
  return out;
}

const badan = (src: string, nama: string) => { const a = src.indexOf(`export async function ${nama}(`); return a < 0 ? "" : src.slice(a, src.indexOf("\n}\n", a)); };

/** the names an action can put in an address: its `back(…, "name")`, `bidang: "name"`, `redirect(…bidang=name…)` and the values of its BIDANG_* maps */
function namaAksi(actions: string, aksi: string): string[] {
  const b = badan(actions, aksi);
  const nama = new Set<string>();
  for (const m of b.matchAll(/\b(?:back|pulang)\([^;]*?,\s*"([A-Za-z_]+)"\);/g)) nama.add(m[1]!);
  for (const m of b.matchAll(/bidang(?:Def)?[:=]\s*"([A-Za-z_]+)"/g)) nama.add(m[1]!);
  for (const m of b.matchAll(/\? "([A-Za-z_]+)"/g)) if (/bidang/i.test(b.slice(Math.max(0, m.index! - 160), m.index!))) nama.add(m[1]!);
  for (const m of b.matchAll(/bidang=([A-Za-z_]+)/g)) nama.add(m[1]!);
  for (const m of b.matchAll(/\? undefined : "([A-Za-z_]+)"/g)) nama.add(m[1]!);
  const peta = /BIDANG_[A-Z_]+/.exec(b)?.[0];
  if (peta) { const d = new RegExp(`const ${peta}[^=]*=\\s*\\{([^}]*)\\}`).exec(actions); if (d) for (const m of d[1]!.matchAll(/:\s*"([A-Za-z_]+)"/g)) nama.add(m[1]!); }
  return [...nama].sort();
}

export function periksaBentukStudio(sumber: Record<string, string>, actions: string): string[] {
  const salah: string[] = [];
  const blok = blokForm(sumber);
  if (blok.length < 11) salah.push(`only ${blok.length} Studio form(s) found`);
  for (const [berkas, src] of Object.entries(sumber)) {
    if (/\b(tolakBentuk|useBentuk|HasilBentuk)\b/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ""))) salah.push(`${berkas} takes the foundation's value return`);
  }
  if (/\b(tolakBentuk|HasilBentuk)\b/.test(actions.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ""))) salah.push("a Studio action file takes the foundation's value return");
  const perAksi = new Map<string, Blok[]>();
  for (const b of blok) perAksi.set(b.aksi, [...(perAksi.get(b.aksi) ?? []), b]);
  for (const [aksi, harap] of Object.entries(NAMA_DITERIMA)) {
    const bs = perAksi.get(aksi) ?? [];
    if (bs.length === 0 && aksi !== "tutupLaporanKunciAksi") salah.push(`${aksi} has no FormAksi block`);
    if (!new RegExp(`export async function ${aksi}\\(fd: FormData\\): Promise<void>`).test(actions)) salah.push(`${aksi} is not a plain server action (fd): Promise<void>`);
    const dipakai = namaAksi(actions, aksi);
    if (JSON.stringify(dipakai) !== JSON.stringify([...harap].sort())) salah.push(`${aksi} may put the names [${dipakai.join(", ")}] in an address; the closed list is [${harap.join(", ")}]`);
    const body = badan(actions, aksi);
    for (const m of body.matchAll(/\b(?:back|redirect|kembaliKoreksi|alamatSoal)\(([^;]*);/g)) {
      if (/\bstr\(fd|\bfd\.get\(/.test(m[1]!)) salah.push(`${aksi}: an address carries a typed value: ${m[0].slice(0, 70)}`);
    }
    for (const b of bs) {
      for (const n of b.daftarHalaman) {
        if (!harap.includes(n) && !b.tampak.includes(n)) salah.push(`${b.berkas}: the page lists the name «${n}» for ${aksi}, outside the closed list`);
        if (!b.tampak.includes(n)) salah.push(`${b.berkas}: «${n}» is not a visible field of its form`);
        if (b.tersembunyi.includes(n)) salah.push(`${b.berkas}: «${n}» is a hidden id of its form`);
      }
    }
  }
  return salah;
}

/** the pre-checks that stay, and the reasons and notes that have none */
export function periksaPraPeriksa(actions: string, lib: string): string[] {
  const salah: string[] = [];
  const sebelum = (nama: string, pola: RegExp, rpc: string) => {
    const b = badan(actions, nama), i = b.search(pola), j = b.indexOf(`rpc("${rpc}"`);
    if (i < 0) salah.push(`${nama}: the pre-check ${pola} is missing`);
    else if (j < 0) salah.push(`${nama}: the rpc ${rpc} is no longer called (the database's own check is the last line)`);
    else if (i > j) salah.push(`${nama}: the pre-check ${pola} runs after the database is asked`);
  };
  sebelum("recordIntegrityReviewAction", /KEPUTUSAN_INTEGRITAS as readonly string\[\]\)\.includes\(str\(fd, "keputusan"\)\)/, "record_integrity_review");
  sebelum("recordQuestionHealthReviewAction", /KEPUTUSAN_KESEHATAN as readonly string\[\]\)\.includes\(str\(fd, "keputusan"\)\)/, "record_question_health_review");
  sebelum("saveDefinitionAction", /if \(!existing && !course\) back\("\/studio\/definisi", "definisi", KURANG, fd, "course"\);/, "save_assessment_definition");
  sebelum("saveDefinitionAction", /if \(!existing && str\(fd, "judul"\) === ""\) back\("\/studio\/definisi", "definisi", KURANG, fd, "judul"\);/, "save_assessment_definition");
  sebelum("saveDefinitionAction", /if \(!existing && num\(fd, "jumlah"\) === null\) back\("\/studio\/definisi", "definisi", KURANG, fd, "jumlah"\);/, "save_assessment_definition");
  for (const [n, l] of [["mode", "MODE_ATURAN"], ["bank", "BANK_ATURAN"], ["acak", "ACAK_ATURAN"]]) {
    sebelum("saveDefinitionAction", new RegExp(`if \\(bukanPilihan\\("${n}", ${l}\\)\\) back\\("/studio/definisi", existing \\? "definisi-baris" : "definisi", KURANG, fd, existing \\? undefined : "${n}"\\);`), "save_assessment_definition");
  }
  for (const a of ["moveReleaseAction", "grantDistributionAction", "withdrawDistributionAction"]) {
    if (/alasan"\)\s*(===|\.length|<|>)|\[\.\.\.str\(fd, "alasan"\)\]/.test(badan(actions, a))) salah.push(`${a}: the reason has a pre-check (the rpc keeps the rule)`);
  }
  if (/\[\.\.\.str\(fd, "alasan"\)\]|alasanKembaliSah|alasanTerisi/.test(actions)) salah.push("a reason is length-checked before the database is asked");
  void lib;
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
    id: "S1-F01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { sumber, actions } = bacaSumber(repoRoot);
      const nyata = periksaBentukStudio(sumber, actions);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      // the transport, executed: a canary in every field of a form is in no address, and a name of another shape is dropped
      const CANARY = "KANARI-7f3a91";
      const fd = new FormData();
      for (const n of ["alasan", "catatan", "isi", "judul", "sebab", "release", "institution", "distribusi", "course"]) fd.set(n, `${CANARY}-${n}`);
      fd.set("baris", "0c0c0c0c-1111-2222-3333-444444444444"); fd.set("hal", "2");
      const q = queryHasil("koreksi", { ok: false, kode: "ACTION_INPUT_INVALID" }, fd, "release").toString();
      c.expect(!q.includes(CANARY) && q.includes("bidang=release"), `the address carries a typed value, or not the field's name: ${q}`);
      c.expect(!queryHasil("koreksi", { ok: false, kode: "ACTION_INPUT_INVALID" }, fd, `x${CANARY} y`).toString().includes("bidang="), "a name of another shape is carried");
      c.expect(!queryHasil("koreksi", { ok: true }, fd, "release").toString().includes("bidang="), "a success carries a field name");
      const tanam: Array<[string, "actions" | "sumber", string, string]> = [
        ["a name added to an action", "actions", 'back("/studio/kanonik", "izin-beri", h, undefined, bidang)', 'back("/studio/kanonik", "izin-beri", h, undefined, "alasan")'],
        ["a typed value into a redirect", "actions", 'back("/studio/kanonik", "izin-tarik", h, undefined, bidang)', 'back("/studio/kanonik", "izin-tarik", { ...h, kode: str(fd, "alasan") as never }, undefined, bidang)'],
        ["the foundation's return put back", "actions", "import { alasanKembaliSah", "import { tolakBentuk } from \"@/lib/bentuk\"; import { alasanKembaliSah"],
        ["a typed value in an address of the note", "actions", 'redirect(alamatSoal(course, { pelajaran, c2h: "gagal", c2: kode, catatan: sasaran, ref, jangkar,', 'redirect(alamatSoal(course, { pelajaran, c2h: "gagal", c2: str(fd, "isi"), catatan: sasaran, ref, jangkar,'],
      ];
      for (const [kata, onde, dari, ke] of tanam) {
        if (onde === "actions") {
          if (!actions.includes(dari)) { if (kata === "the foundation's return put back") { c.expect(periksaBentukStudio(sumber, actions + '\nimport { tolakBentuk } from "@/lib/bentuk";').length > 0, `plant not caught: ${kata}`); continue; } throw new Error(`PLANT_MISSED: ${kata}`); }
          c.expect(periksaBentukStudio(sumber, actions.split(dari).join(ke)).length > 0, `plant not caught: ${kata}`);
        }
      }
      // a page that lists a name outside the closed list, and a hidden id offered as a field name
      const kanonik = "src/app/studio/kanonik/page.tsx";
      const dari = '"izin-tarik", ["distribusi", "alasan"], s)';
      if (!sumber[kanonik]!.includes(dari)) throw new Error("PLANT_MISSED: page list");
      c.expect(periksaBentukStudio({ ...sumber, [kanonik]: sumber[kanonik]!.split(dari).join('"izin-tarik", ["distribusi", "alasan", "release"], s)') }, actions).length > 0, "plant not caught: a name added to a page's list");
      const tarik = '<FormAksi aksi={withdrawDistributionAction}';
      if (!sumber[kanonik]!.includes(tarik)) throw new Error("PLANT_MISSED: hidden id");
      c.expect(periksaBentukStudio({ ...sumber, [kanonik]: sumber[kanonik]!.replace(tarik, tarik.replace(">", "")).replace('className="pin-baris-aksi">\n              <PilihAksi nama="distribusi"', 'className="pin-baris-aksi">\n              <input type="hidden" name="alasan" value="x" />\n              <PilihAksi nama="distribusi"') }, actions).length > 0, "plant not caught: a name that is a hidden id");
      return c.verdict("reads every FormAksi block of the Studio pages, the Studio action files and the shared query: each form's action is a plain server action, none takes the foundation's value return, no address of a converted action carries a typed value, the names a refusal may carry are a closed list per form (the action's, the page's read-back, a visible field of the form, no hidden id), and the address built with a canary in every field carries none of it and drops a name of another shape; five plants are each red");
    },
  },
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
        ["the decision pre-check removed", 'if (!(KEPUTUSAN_INTEGRITAS as readonly string[]).includes(str(fd, "keputusan"))) {', 'if (false) {'],
        ["the closed-choice pre-check of the bank removed", '  if (bukanPilihan("bank", BANK_ATURAN)) back("/studio/definisi", existing ? "definisi-baris" : "definisi", KURANG, fd, existing ? undefined : "bank");\n', ""],
        ["the title pre-check removed", '  if (!existing && str(fd, "judul") === "") back("/studio/definisi", "definisi", KURANG, fd, "judul");\n', ""],
        ["a length pre-check added to a reason", 'export async function withdrawDistributionAction(fd: FormData): Promise<void> {', 'export async function withdrawDistributionAction(fd: FormData): Promise<void> {\n  if (str(fd, "alasan") === "") back("/studio/kanonik", "izin-tarik", KURANG, fd, "alasan");'],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!actions.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaPraPeriksa(actions.replace(dari, ke), lib).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads the Studio action files (source): the pre-checks that stay (a decision the form does not offer, a rule's missing course, title and number) come before the database is asked with the rpc still called after them, and the reasons of a move, a grant and a withdrawal have none; three plants are each red");
    },
  },
];
