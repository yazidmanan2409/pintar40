/**
 * AR-79 · S3b · BLOCK 05, «SYARAT LULUS», AND BLOCK 02'S TALLY, AS COMPONENTS (spec docs/post-4.1/S3B-SPEC.md S3B-U01 to U04; design record blok/05-syarat-lulus.md and blok/02-kotak-dan-titik.md; Daisy's S3B-KATA.md).
 * Committed RED on main: neither component exists there. The components are rendered in a child process from the REAL file (the S1-F03 technique) with the real words, ID and EN, and the tally at 1, 5 and 25.
 *
 *   S3B-U01  block 05 for each state: both met, one unmet (each of the two), both unmet, the gate unread (its row is not drawn, nothing is claimed); the title identical met or not; the state in words; the unmet line present by default
 *   S3B-U02  the gate reaches the component as a boolean and the component has no input for a count or a question; a number or a question handed to it anyway is never drawn
 *   S3B-U03  neutral when unmet: a ring, no amber, no «!», visible in forced colours; the mark is hidden from assistive technology; the rows wrap at 320 and are not interactive
 *   S3B-U04  block 02's tally on the learner's page: the sentence first, at most one decorative bar (aria-hidden, no role), no row of boxes; counts only; ID and EN at 1, 5 and 25
 */
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";

const SYARAT = "src/components/blok/SyaratLulus.tsx";
const TALLY = "src/components/blok/TallyTepat.tsx";
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
const kode = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const kata = (k: string, locale: "id" | "en", stage?: "SD") => t(k as HleEvent, "learner", { locale, stage });

/** a component of the repository rendered to static markup, one case per props object, in a child process (the real file, the real words) */
export function render(root: string, berkas: string, kasus: Array<Record<string, unknown>>): string[] | string {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    "(async () => {" +
    '  const { createElement: h } = await import("react");' +
    '  const { renderToStaticMarkup } = await import("react-dom/server");' +
    '  const m = await import("file://" + process.cwd() + "/" + process.env.BERKAS);' +
    "  const K = m.default?.default ?? m.default;" +
    "  process.stdout.write(JSON.stringify(JSON.parse(process.env.KASUS).map((k) => renderToStaticMarkup(h(K, k)))));" +
    "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
    cwd: root, encoding: "utf8", env: { ...process.env, BERKAS: berkas, KASUS: JSON.stringify(kasus) },
  });
  try { const h = JSON.parse(anak.stdout) as string[]; if (anak.status === 0 && h.length === kasus.length) return h; } catch { /* below */ }
  return `${berkas} could not be rendered: ${(anak.stderr || "no output").split("\n").filter(Boolean).slice(0, 2).join(" ")}`;
}
const terlihat = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();

/** block 05 for one state: the checks of U01 on its markup */
export function periksaSyarat(nama: string, h: string, persen: boolean | null, gerbang: boolean | null, locale: "id" | "en", stage?: "SD"): string[] {
  const m: string[] = [];
  const T = terlihat(h);
  const baris: Array<[string, boolean | null, string, string]> = [["persen", persen, "hasil.syarat.persen", "hasil.syarat.persen_belum_arti"], ["gerbang", gerbang, "hasil.syarat.gerbang", "hasil.syarat.gerbang_belum_arti"]];
  for (const [n, ok, judul, arti] of baris) {
    const rowTag = new RegExp(`data-syarat="${n}"`);
    if (ok === null) { if (rowTag.test(h) || T.includes(kata(judul, locale))) m.push(`block: S3B-U01: ${nama}: the ${n} condition is unread and still drawn`); continue; }
    if (!rowTag.test(h)) { m.push(`block: S3B-U01: ${nama}: the ${n} row is not drawn`); continue; }
    if (!T.includes(kata(judul, locale, stage))) m.push(`block: S3B-U01: ${nama}: the ${n} title is not the same words met or not («${kata(judul, locale)}»)`);
    const keadaan = ok ? kata("hasil.syarat.terpenuhi", locale, stage) : kata("hasil.syarat.belum", locale, stage);
    if (!T.includes(keadaan)) m.push(`block: S3B-U01: ${nama}: the ${n} state is not said in words («${keadaan}»)`);
    const baris2 = new RegExp(`<li[^>]*data-syarat="${n}"[^>]*>([\\s\\S]*?)</li>`).exec(h)?.[1] ?? "";
    const isiBaris = terlihat(baris2);
    // the title first, then the state, then (unmet only) the line
    if (!(isiBaris.indexOf(kata(judul, locale)) >= 0 && isiBaris.indexOf(kata(judul, locale)) < isiBaris.indexOf(keadaan))) m.push(`block: S3B-U01: ${nama}: the ${n} row does not say its title before its state`);
    const belumArti = kata(arti, locale, stage);
    if (ok && isiBaris.includes(belumArti)) m.push(`block: S3B-U01: ${nama}: a met ${n} condition carries the unmet line`);
    if (!ok && !isiBaris.includes(belumArti)) m.push(`block: S3B-U01: ${nama}: the unmet ${n} line is not present by default`);
    if (/<details|aria-expanded|\shidden(?![-\w])/.test(baris2)) m.push(`block: S3B-U01: ${nama}: the ${n} row folds its line away`);
  }
  const belum = baris.filter(([, ok]) => ok === false).length;
  const dua = baris.every(([, ok]) => ok !== null);
  const satu = kata("hasil.syarat.satu_belum", locale), duaK = kata("hasil.syarat.dua_belum", locale);
  const harap = dua && belum === 1 ? satu : dua && belum === 2 ? duaK : "";
  for (const x of [satu, duaK]) if (T.includes(x) && x !== harap) m.push(`block: S3B-U01: ${nama}: the aggregate sentence «${x}» is said where it is not true`);
  if (harap && !T.includes(harap)) m.push(`block: S3B-U01: ${nama}: the aggregate sentence «${harap}» is missing`);
  return m;
}


/** U03: the unmet mark of block 05 and its stylesheet */
export function periksaTanda(belum: string, met: string, css: string): string[] {
  const m: string[] = [];
  if (!/data-tanda="belum"/.test(belum) || !/data-tanda="terpenuhi"/.test(met)) m.push("block: S3B-U03: the mark does not say which state it is (data-tanda)");
  if (/pin-attention|pin-warn|pin-amber|triangle-alert|circle-alert|>!</.test(belum) || /[!！]/.test(terlihat(belum))) m.push("block: S3B-U03: the unmet mark is amber, an alert icon or a «!»");
  const tanda = [...belum.matchAll(/<span[^>]*data-tanda="belum"[^>]*>/g)].map((x) => x[0]);
  if (tanda.length !== 2 || !tanda.every((x) => /aria-hidden="true"/.test(x))) m.push("block: S3B-U03: the unmet marks are not hidden from assistive technology (the words carry the meaning)");
  if (/<button|<a |tabindex|role="button"/i.test(belum)) m.push("block: S3B-U03: a row is interactive: it would need a 44 px target");
  const aturan = /\.pin-syarat-tanda\[data-tanda="belum"\]\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
  if (!/border:\s*2px solid var\(--ink-1\)/.test(aturan) || /amber|warn|attention/i.test(aturan)) m.push(`block: S3B-U03: the unmet mark has no ink ring in the stylesheet («${aturan.trim().slice(0, 100)}»)`);
  const paksa = /@media \(forced-colors: active\)\s*\{[\s\S]*?\.pin-syarat-tanda[\s\S]*?\}/.exec(css)?.[0] ?? "";
  if (!/\.pin-syarat-tanda/.test(paksa) || !/(border|outline)[^;]*(CanvasText|ButtonText)/.test(paksa)) m.push("block: S3B-U03: the mark has no rule for forced colours (it would vanish)");
  if (!/\.pin-syarat-isi\s*\{[^}]*(min-width:\s*0|overflow-wrap:\s*anywhere)/.test(css)) m.push("block: S3B-U03: the rows do not wrap at 320 (no min-width: 0 or overflow-wrap)");
  return m;
}
/** U04: the tally of block 02 */
export function periksaTally(nama: string, x: string, k: { benar: number; total: number; percobaanKe: number; locale: "id" | "en" }): string[] {
  const m: string[] = [];
  const T = terlihat(x);
  const kalimat = kata("hasil.tepat_dari", k.locale).replace("{n}", String(k.benar)).replace("{m}", String(k.total));
  const ib = x.indexOf("data-tally-batang"), ik = x.indexOf(kalimat.split(" ")[0]!);
  if (ib >= 0 && ik >= 0 && ib < ik) m.push(`block: S3B-U04: (${nama}) the tally sentence is not first: the bar comes before it`);
  if (!T.startsWith(kalimat)) m.push(`block: S3B-U04: (${nama}) the tally sentence is not first: «${T.slice(0, 80)}» against «${kalimat}»`);
  if (!T.includes(kata("hasil.tepat_dari.catatan", k.locale).replace("{n}", String(k.percobaanKe)))) m.push(`block: S3B-U04: (${nama}) the attempt line is missing`);
  const bar = [...x.matchAll(/<(?:div|span|progress)[^>]*data-tally-batang[^>]*>/g)].map((b) => b[0]);
  if (bar.length > 1 || !bar.every((b) => /aria-hidden="true"/.test(b) && !/role=/.test(b))) m.push(`block: S3B-U04: (${nama}) the bar is not one decorative element (aria-hidden, no role): ${bar.join(" ")}`);
  if (/\d+(\.\d+)?\s?%/.test(x)) m.push(`block: S3B-U04: (${nama}) a percentage is written into the tally's markup (ruling 74: counts only; the bar carries the two counts and the stylesheet divides)`);
  if (/role="(progressbar|meter|img|list)"|<progress|<meter|<ul|<li/.test(x)) m.push(`block: S3B-U04: (${nama}) a role, a meter or a row of boxes is drawn`);
  return m;
}

/** S3b (Z-UX's walk of 381459fb6): the mark's fill and the tally's bar print as drawn (as S3a's bar does), so a met condition is not a white check on white paper */
export function periksaCetak(css: string): string[] {
  const m: string[] = [];
  const tanda = /\n\.pin-syarat-tanda \{([^}]*)\}/.exec(css)?.[1] ?? "";
  const batang = /\n\.pin-tally-batang, \.pin-tally-batang > span \{([^}]*)\}/.exec(css)?.[1] ?? "";
  if (!/(^|[;{\s])print-color-adjust:\s*exact/.test(tanda)) m.push("block: S3B-U04p: the met mark's fill may drop on paper (no print-color-adjust: exact on .pin-syarat-tanda)");
  if (!/(^|[;{\s])print-color-adjust:\s*exact/.test(batang)) m.push("block: S3B-U04p: the tally bar's fill may drop on paper (no print-color-adjust: exact on the bar and its fill)");
  return m;
}

export const s3bBlok05Tests: SelfTest[] = [
  {
    id: "S3B-U01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const KEADAAN: Array<[string, boolean | null, boolean | null]> = [["both met", true, true], ["the percentage unmet", false, true], ["the gate unmet", true, false], ["both unmet", false, false], ["the gate unread", false, null], ["the gate unread, percentage met", true, null]];
      const kasus = (["id", "en"] as const).flatMap((locale) => KEADAAN.map(([, persen, gerbang]) => ({ persen, gerbang, locale })));
      const h = render(repoRoot, SYARAT, kasus);
      if (!c.expect(Array.isArray(h), String(h))) return c.verdict("");
      (h as string[]).forEach((x, i) => {
        const [nama, persen, gerbang] = KEADAAN[i % KEADAAN.length]!, locale = i < KEADAAN.length ? "id" : "en";
        for (const g of periksaSyarat(`${nama} (${locale})`, x, persen, gerbang, locale)) c.expect(false, g);
      });
      // the primary-school reader reads the same block in her own rows
      const sd = render(repoRoot, SYARAT, [{ persen: false, gerbang: false, locale: "id", stage: "SD" }, { persen: true, gerbang: true, locale: "id", stage: "SD" }]);
      if (c.expect(Array.isArray(sd), String(sd))) {
        for (const g of periksaSyarat("both unmet (primary school)", (sd as string[])[0]!, false, false, "id", "SD")) c.expect(false, g);
        for (const g of periksaSyarat("both met (primary school)", (sd as string[])[1]!, true, true, "id", "SD")) c.expect(false, g);
      }
      // plants on the checker: each wrong block is red
      const ok = (h as string[])[3]!;
      tolak(c, "the title changes when unmet", periksaSyarat("x", ok.replace(kata("hasil.syarat.gerbang", "id"), "Soal penting belum dijawab"), false, false, "id"), /title is not the same/);
      tolak(c, "a state word missing", periksaSyarat("x", ok.replaceAll(kata("hasil.syarat.belum", "id"), ""), false, false, "id"), /state is not said in words/);
      tolak(c, "the unmet line folded away", periksaSyarat("x", ok.replace('class="pin-syarat-arti"', 'class="pin-syarat-arti" hidden=""'), false, false, "id"), /folds its line away|not present by default/);
      tolak(c, "the aggregate said when both are unmet but only one is true", periksaSyarat("x", ok, false, true, "id"), /said where it is not true|missing/);
      tolak(c, "an unread gate drawn", periksaSyarat("x", ok, false, null, "id"), /unread and still drawn/);
      return c.verdict("block 05 «Syarat lulus» rendered from src/components/blok/SyaratLulus.tsx in ID and EN and for a primary-school reader, in six states (both met, the percentage unmet, the gate unmet, both unmet, the gate unread with the percentage unmet and met): one row per condition that is read, its title the same words met or not, its state said in words, the unmet line present by default and never folded, the aggregate sentence true («Satu dari dua syarat belum terpenuhi.» for one, «Dua syarat belum terpenuhi.» for both, nothing when one is unread), an unread gate not drawn and nothing claimed; plants: a changed title, a missing state word, a folded line, a wrong aggregate and an unread gate drawn are each red");
    },
  },
  {
    id: "S3B-U02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let src = "";
      try { src = readFileSync(join(repoRoot, SYARAT), "utf8"); } catch { /* red: the component does not exist */ }
      if (!c.expect(src.length > 0, `${SYARAT} does not exist`)) return c.verdict("");
      const k = kode(src);
      const props = /export default function SyaratLulus\(\{([^}]*)\}\s*:\s*\{([^}]*)\}/.exec(k);
      if (!c.expect(props !== null, "the component's props could not be read")) return c.verdict("");
      const tipe = props![2]!;
      c.expect(/persen:\s*boolean\s*\|\s*null/.test(tipe) && /gerbang:\s*boolean\s*\|\s*null/.test(tipe), "the conditions do not reach the component as booleans (persen, gerbang: boolean | null)");
      c.expect(!/\b(jumlah|hitung|count|salah|terlewat|missed|soal|butir|item|question|nomor)\w*\s*[:?]/i.test(tipe), `the component has an input for a count or a question: ${tipe.replace(/\s+/g, " ").slice(0, 160)}`);
      // handed a number or a question anyway, nothing of it is drawn
      const h = render(repoRoot, SYARAT, [{ persen: true, gerbang: false, locale: "id", jumlah: 7, soalTerlewat: ["Soal 12"], count: 3 }, { persen: true, gerbang: false, locale: "id" }]);
      if (c.expect(Array.isArray(h), String(h))) {
        c.expect((h as string[])[0] === (h as string[])[1], "a count or a question handed to the component changes what it draws");
        c.expect(!/\d/.test(terlihat((h as string[])[0]!).replace(kata("hasil.syarat.satu_belum", "id"), "")), `the block draws a digit: «${terlihat((h as string[])[0]!)}»`);
      }
      // plant: a count prop would be drawn
      tolak(c, "a count input", /\bjumlah:\s*number\b/.test("{ persen: boolean | null; gerbang: boolean | null; jumlah: number }") ? ["count input"] : [], /count input/);
      return c.verdict("the gate reaches src/components/blok/SyaratLulus.tsx as a boolean (persen and gerbang, boolean or null) and the component has no input for a count or a question; a count or a list of questions handed to it anyway changes nothing of what it draws and the block draws no digit (a certifying sitting shows counts only, ruling 74 / O-7: the gate is yes or no, never how many, never which)");
    },
  },
  {
    id: "S3B-U03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let src = "", css = "";
      try { src = readFileSync(join(repoRoot, SYARAT), "utf8"); } catch { /* red */ }
      try { css = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8") + readFileSync(join(repoRoot, "src/app/globals.css"), "utf8"); } catch { /* */ }
      if (!c.expect(src.length > 0, `${SYARAT} does not exist`)) return c.verdict("");
      const h = render(repoRoot, SYARAT, [{ persen: false, gerbang: false, locale: "id" }, { persen: true, gerbang: true, locale: "id" }]);
      if (!c.expect(Array.isArray(h), String(h))) return c.verdict("");
      const [belum, met] = h as string[];
      const salah = periksaTanda(belum!, met!, css);
      c.expect(salah.length === 0, salah.join(" | "));
      tolak(c, "an amber mark", periksaTanda(belum!.replace('class="pin-syarat-tanda"', 'class="pin-syarat-tanda pin-attention"'), met!, css), /amber|alert/);
      tolak(c, "an alert icon in the mark", periksaTanda(belum!.replace('data-tanda="belum" aria-hidden="true"></span>', 'data-tanda="belum" aria-hidden="true"><svg class="triangle-alert"></svg></span>'), met!, css), /amber|alert/);
      tolak(c, "a «!» said", periksaTanda(belum!.replace("</li>", "!</li>"), met!, css), /amber|alert|«!»/);
      tolak(c, "a mark not hidden from assistive technology", periksaTanda(belum!.replaceAll(' aria-hidden="true"', ""), met!, css), /not hidden from assistive technology/);
      tolak(c, "a button in a row", periksaTanda(belum!.replace("<li ", "<li tabindex=\"0\" "), met!, css), /interactive/);
      tolak(c, "the ring removed from the stylesheet", periksaTanda(belum!, met!, css.replace(/(\.pin-syarat-tanda\[data-tanda="belum"\]\s*\{)([^}]*)\}/, "$1 background: var(--surface-0); }")), /no ink ring/);
      tolak(c, "the forced-colours rule removed", periksaTanda(belum!, met!, css.replace(/@media \(forced-colors: active\)\s*\{\s*\.pin-syarat-tanda \{[^}]*\}\s*\.pin-syarat-tanda\[data-tanda="terpenuhi"\] \{[^}]*\}\s*\}/, "")), /forced colours/);
      tolak(c, "no wrapping", periksaTanda(belum!, met!, css.replace(/\.pin-syarat-isi \{[^}]*\}/, ".pin-syarat-isi { flex: 1 1 auto; }")), /wrap at 320/);
      return c.verdict("the unmet condition's mark is an ink ring (a 2px border in --ink-1), never amber, never an alert icon or a «!», hidden from assistive technology (the words carry the state), kept in forced colours by its own rule, and its rows wrap at 320; a row is not interactive, so no 44 px target is owed; plants: an amber class, an alert icon, a «!», a mark not hidden, an interactive row, the ring removed, the forced-colours rule removed and the wrapping removed are each red");
    },
  },
  {
    id: "S3B-U04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let src = "";
      try { src = readFileSync(join(repoRoot, TALLY), "utf8"); } catch { /* red */ }
      if (!c.expect(src.length > 0, `${TALLY} does not exist`)) return c.verdict("");
      const kasus = (["id", "en"] as const).flatMap((locale) => [1, 5, 25].map((m) => ({ benar: Math.min(m, 3), total: m, percobaanKe: 2, locale })));
      const h = render(repoRoot, TALLY, kasus);
      if (!c.expect(Array.isArray(h), String(h))) return c.verdict("");
      (h as string[]).forEach((x, i) => { for (const g of periksaTally(`${kasus[i]!.locale}, ${kasus[i]!.total}`, x, kasus[i]!)) c.expect(false, g); });
      const x0 = (h as string[])[1]!, k0 = kasus[1]!;
      tolak(c, "a percentage written into the bar", periksaTally("x", x0.replace('<span style=', '<span data-w="100%" style='), k0), /percentage/);
      tolak(c, "a role on the bar", periksaTally("x", x0.replace('aria-hidden="true"', 'role="progressbar"'), k0), /one decorative element|role/);
      tolak(c, "the bar read aloud (not hidden)", periksaTally("x", x0.replace(' aria-hidden="true"', ""), k0), /one decorative element/);
      tolak(c, "two bars", periksaTally("x", x0 + x0.match(/<div[^>]*data-tally-batang[^>]*>[\s\S]*?<\/div>/)![0], k0), /one decorative element/);
      tolak(c, "a row of boxes", periksaTally("x", x0 + "<ul><li>1</li></ul>", k0), /role, a meter or a row of boxes/);
      tolak(c, "the bar before the sentence", periksaTally("x", x0.replace(/^(<div[^>]*>)(<p[^>]*>[\s\S]*?<\/p>)(<div[^>]*data-tally-batang[\s\S]*?<\/div>)/, "$1$3$2"), k0), /sentence is not first/);
      tolak(c, "the attempt line dropped", periksaTally("x", x0.replace(/<p[^>]*data-percobaan-ke[\s\S]*?<\/p>/, ""), k0), /attempt line is missing/);
      return c.verdict("block 02's tally on the learner's result page, rendered from src/components/blok/TallyTepat.tsx in ID and EN at 1, 5 and 25 questions: the sentence «{n} dari {m} soal dijawab tepat.» comes first, then the attempt line, at most one decorative bar (aria-hidden, no role) and no row of boxes, no meter, no progress role; counts only, never which question; plants: a role on the bar, the bar not hidden, two bars, a row of boxes, the bar before the sentence and the attempt line dropped are each red");
    },
  },
  {
    id: "S3B-U04p", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      for (const g of periksaCetak(css)) c.expect(false, g);
      tolak(c, "the mark's declaration removed", periksaCetak(css.replace(/(\n\.pin-syarat-tanda \{[^}]*?)\s*-webkit-print-color-adjust: exact; print-color-adjust: exact;/, "$1")), /met mark/);
      tolak(c, "the bar's declaration removed", periksaCetak(css.replace(/(\n\.pin-tally-batang, \.pin-tally-batang > span \{)[^}]*\}/, "$1 }")), /tally bar/);
      return c.verdict("the source stylesheet, src/app/experience.css: the condition's mark and the tally's bar with its fill are declared to print with their colours (print-color-adjust: exact), so a met condition is not a white check on white paper; each declaration removed turns it red");
    },
  },
];
