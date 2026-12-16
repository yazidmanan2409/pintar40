/**
 * AR-79 · S1 · THE STUDIO FIELDS, RENDERED (Sharon 06:02Z: «from a rendered check, not from reading»).
 *
 *   S1-F03  the real FormStudio and its four field components (TeksStudio, PilihStudio, RadioStudio, CentangStudio) are rendered to markup in a
 *           child process, once with no refusal and once with a refusal about one field: every field carries the `name` the action reads, the id
 *           `<awalan>-<name>` its line is keyed to, and its own label; with no refusal there is no line and no field is marked; with a refusal about
 *           «alasan» that field alone is aria-invalid and described by its line (`<awalan>-alasan-galat`), the line is an alert with the code's
 *           sentence, and no other field is marked; no typed value is in the markup (a field has no value but the page's first value). Plants: a
 *           field whose name changed, its id changed, a mark on the wrong field, a missing line, a value put in the markup.
 *   S1-F05  the close-report form says a refusal that names its reason by that field ALONE (Z-UX's walk, 16 Dec): the section's generic line («Ada kendala…»,
 *           which promises a reference code) is drawn only for a failure that names no field, so a refusal with `bidang=sebab` has exactly one line. Plant: the
 *           condition taken out (two alerts), and the field line taken out (none).
 *   S1-F04  the same refusal twice (Sharon's R1: refuse, edit, refuse again with the same code and field): the two addresses differ by a mark that is
 *           not typed text (queryHasil executed twenty times: every mark is six characters of a-z0-9 and no two are alike, and the field's name and
 *           the code are the same), and the form treats each mark as a new answer: its changed-field memory is keyed to the mark, its focus effect
 *           depends on it and the line's key is the mark. Plants: the memory not keyed, the focus effect with no dependency, the line unkeyed,
 *           the mark taken out of the address.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { queryHasil } from "../src/lib/galat-kontrak";

const SKRIP = `
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const m = await import("file://" + process.cwd() + "/src/components/studio/FormStudio.tsx");
const M = m.TeksStudio ? m : m.default;
const F = typeof M.default === "function" ? M.default : M.default.default;
const { TeksStudio, PilihStudio, RadioStudio, CentangStudio } = M;
const hasil = JSON.parse(process.env.HASIL);
const pohon = h(F, { aksi: async () => undefined, awalan: "f", hasil, id: "f" },
  h(TeksStudio, { nama: "alasan", label: "Alasan", textarea: true }),
  h(TeksStudio, { nama: "judul", label: "Judul", awal: "Judul awal" }),
  h(PilihStudio, { nama: "release", label: "Rilis", pilihan: [{ nilai: "x", teks: "X" }] }),
  h(RadioStudio, { nama: "sebab", legenda: "Sebab", pilihan: [{ nilai: "A", teks: "a" }, { nilai: "B", teks: "b" }], awal: "A" }),
  h(CentangStudio, { nama: "jeda", label: "Jeda" }));
process.stdout.write(renderToStaticMarkup(pohon));
`;

function render(root: string, hasil: unknown): { ok: boolean; html: string; err: string } {
  const a = spawnSync(process.execPath, ["--import", "tsx", "-e", `(async () => {${SKRIP}})().catch((e) => { process.stderr.write(String(e && e.message || e)); process.exit(1); })`],
    { cwd: root, encoding: "utf8", env: { ...process.env, HASIL: JSON.stringify(hasil) } });
  return { ok: a.status === 0, html: a.stdout, err: (a.stderr || "").split("\n").slice(0, 2).join(" ") };
}

const NAMA = ["alasan", "judul", "release", "sebab", "jeda"];
/** the problems of one render, as text */
export function periksaMarkup(html: string, salah: string | null): string[] {
  const m: string[] = [];
  for (const n of NAMA) {
    if (!new RegExp(`name="${n}"`).test(html)) m.push(`the field «${n}» does not carry name="${n}"`);
  }
  for (const n of NAMA) if (!new RegExp(`id="f-${n}"`).test(html)) m.push(`the field «${n}» does not carry id="f-${n}"`);
  const tanda = (n: string) => new RegExp(`<(?:input|textarea|select|fieldset)[^>]*(?:id="f-${n}"|name="${n}")[^>]*aria-invalid="true"|<(?:input|textarea|select|fieldset)[^>]*aria-invalid="true"[^>]*(?:id="f-${n}"|name="${n}")`).test(html);
  const ditandai = NAMA.filter(tanda);
  if (salah === null) {
    if (ditandai.length > 0) m.push(`with no refusal, ${ditandai.join(", ")} is marked invalid`);
    if (/id="[^"]*-galat"/.test(html)) m.push("with no refusal, a line is drawn");
  } else {
    if (JSON.stringify(ditandai) !== JSON.stringify([salah])) m.push(`only «${salah}» should be marked invalid; marked: [${ditandai.join(", ")}]`);
    if (!new RegExp(`id="f-${salah}-galat"`).test(html) || !/role="alert"/.test(html)) m.push("the refusal's line is not an alert with its own id");
    if (!new RegExp(`aria-describedby="[^"]*f-${salah}-galat`).test(html)) m.push("the field is not described by its line");
    if (!html.includes("Ada isian yang kosong")) m.push("the line does not say the code's sentence");
    if ((html.match(/id="[^"]*-galat"/g) ?? []).length !== 1) m.push("more than one line is drawn");
  }
  if (/value="(?!A"|B"|x"|Judul awal")/.test(html.replace(/<option[^>]*>/g, "")) ) m.push("a value other than the page's own is in the markup");
  return m;
}

/** the problems of the same refusal being said twice */
export function periksaDuaKali(form: string, alamat: string[]): string[] {
  const m: string[] = [];
  const tanda = alamat.map((a) => new URLSearchParams(a).get("u"));
  if (tanda.some((t) => !t || !/^[a-z0-9]{6}$/.test(t))) m.push("a refusal's address carries no mark of six characters");
  if (new Set(tanda).size !== tanda.length) m.push("two refusals of the same code and field have the same address");
  if (!/diubah\.nomor === nomor \? diubah\.nama : \[\]/.test(form)) m.push("the fields changed since the last answer are not forgotten when the mark changes");
  if (!/\}, \[nomor\]\);/.test(form)) m.push("the focus effect does not depend on the mark");
  if (!/<GarisBidang key=\{b\.jawab\}/.test(form)) m.push("the line is not keyed to the answer, so a second one is not announced afresh");
  return m;
}

export const s1RenderTests: SelfTest[] = [
  {
    id: "S1-F03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const a = render(repoRoot, null);
      const b = render(repoRoot, { bidang: "alasan", kalimat: "Ada isian yang kosong atau belum sesuai." });
      if (!c.expect(a.ok && b.ok, `the render failed: ${a.err || b.err}`)) return c.verdict("");
      const n1 = periksaMarkup(a.html, null), n2 = periksaMarkup(b.html, "alasan");
      c.expect(n1.length === 0, n1.join("; "));
      c.expect(n2.length === 0, n2.join("; "));
      // every kind of field, each as the one a refusal is about: the text field, the select, the radio group and the tick box
      for (const n of ["judul", "release", "sebab", "jeda"]) {
        const r = render(repoRoot, { bidang: n, kalimat: "Ada isian yang kosong atau belum sesuai." });
        const p = r.ok ? periksaMarkup(r.html, n) : [`the render failed: ${r.err}`];
        c.expect(p.length === 0, `(${n}) ${p.join("; ")}`);
      }
      if (n1.length + n2.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, string | null]> = [
        ["a field's name changed", a.html, 'name="release"', null],
        ["a field's id changed", a.html, 'id="f-judul"', null],
        ["a mark on the wrong field", b.html, 'aria-invalid="true"', "alasan"],
        ["the line missing", b.html, 'id="f-alasan-galat"', "alasan"],
        ["a typed value put in the markup", a.html, '<textarea', null],
      ];
      for (const [kata, html, dari, salah] of tanam) {
        if (!html.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const doktor = kata === "a field's name changed" ? html.replace(dari, 'name="lain"')
          : kata === "a field's id changed" ? html.replace(dari, 'id="f-lain"')
          : kata === "a mark on the wrong field" ? html.replace(dari, "").replace('<input type="text" id="f-judul"', '<input type="text" aria-invalid="true" id="f-judul"')
          : kata === "the line missing" ? html.replace(dari, 'id="f-x"')
          : html.replace(dari, '<input value="KANARI"');
        c.expect(periksaMarkup(doktor, salah).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("renders the real FormStudio and its four field components (TeksStudio, PilihStudio, RadioStudio, CentangStudio) to markup in a child process, with and without a refusal about one field: every field carries the name the action reads and its id, with no refusal nothing is marked and no line is drawn, with a refusal only that field is invalid and described by its alert line saying the code's sentence, and no typed value is in the markup; five plants are each red; each of the four kinds of field (text, select, radio group, tick box) is also rendered as the one a refusal is about, with its id, its mark and its line");
    },
  },
  {
    id: "S1-F04",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const form = readFileSync(join(repoRoot, "src/components/studio/FormStudio.tsx"), "utf8");
      const alamat = Array.from({ length: 20 }, () => queryHasil("koreksi", { ok: false, kode: "ACTION_INPUT_INVALID" }, undefined, "release").toString());
      const nyata = periksaDuaKali(form, alamat);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(alamat.every((a) => a.includes("bidang=release") && a.includes("kode=ACTION_INPUT_INVALID")), "the address lost the code or the field's name");
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the memory not keyed to the mark", "diubah.nomor === nomor ? diubah.nama : []", "diubah.nama"],
        ["the focus effect with no dependency", "}, [nomor]);", "});"],
        ["the line unkeyed", "<GarisBidang key={b.jawab}", "<GarisBidang"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!form.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaDuaKali(form.split(dari).join(ke), alamat).length > 0, `plant not caught: ${kata}`);
      }
      c.expect(periksaDuaKali(form, alamat.map((a) => a.replace(/&?u=[a-z0-9]{6}/, ""))).length > 0, "plant not caught: the mark taken out of the address");
      return c.verdict("executes queryHasil twenty times for the same refusal (the same code and field) and reads the source of src/components/studio/FormStudio.tsx: every address carries its own six-character mark that is not typed text, the form forgets the fields changed since the last answer when the mark changes, its focus effect depends on the mark and the line is keyed to the answer; four plants are each red");
    },
  },
  {
    id: "S1-F05",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = readFileSync(join(repoRoot, "src/app/studio/tinjau/page.tsx"), "utf8");
      const salah = (t: string): string[] => {
        const m: string[] = [];
        if (!/\{tutup === "gagal" && bidang !== "sebab" \? <BarisHasil nada="gagal">\{s\("galat\.action_failed"\)\}<\/BarisHasil> : null\}/.test(t)) m.push("the section's generic line is drawn for a refusal that names the reason's field (two alerts)");
        if (!/hasil=\{bidangTutup \? \{ bidang: "sebab", kalimat: s\(kunciKode\("ACTION_INPUT_INVALID"\)\)/.test(t)) m.push("the refusal that names the reason has no line by its field");
        return m;
      };
      const nyata = salah(src);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the condition taken out (two alerts)", 'tutup === "gagal" && bidang !== "sebab" ?', 'tutup === "gagal" ?'],
        ["the field line taken out (none)", 'hasil={bidangTutup ? {', 'hasil={false ? {'],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(salah(src.split(dari).join(ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads the source of the review page src/app/studio/tinjau/page.tsx: the section's generic line is drawn only for a close-report failure that names no field, and the refusal that names the reason has its line by that field, so exactly one line is said; two plants (the condition taken out, the field line taken out) are each red");
    },
  },
];
