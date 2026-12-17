/**
 * AR-79 · D1 · THE DESIGN FOUNDATION: the guarantees every primitive must pass (spec docs/post-4.1/D1-FOUNDATION-SPEC.md, §2; the owner's Design Rules Version 1).
 * The primitive of this pass is the row that is a link (src/components/blok/BarisTautan.tsx, F2). Each test names the primitive, the guarantee and the measured
 * value in its failure, and carries its own red-first plants (a doctored in-memory copy of the primitive that is compiled and run, or a doctored text).
 *
 *   D1-U01  guarantee 1  no literal that reaches the screen in the primitive (no JSX text, no literal aria-label, title, alt or placeholder, no sentence in a string passed on)
 *   D1-U02  guarantee 6  the text is at least 12 px and its colour measures at least 4.5 : 1 on its own fill (hover included), computed from the token values the CSS uses
 *   D1-T01  F0           the primitive's CSS holds tokens only: no raw colour, no px or rem size (the existing tokens are the one list)
 *   D1-U03  guarantee 9  no tracking, no fetch, no write in a primitive: fetch, XMLHttpRequest, sendBeacon, WebSocket, a dynamic import, new Image().src, a remote url(), an external src or href, a storage write: one plant each
 *   D1-U04  guarantee 10 reading order: the text comes before the chevron in the markup
 *   D1-U05  guarantee 11 every chevron and mark is aria-hidden, and the row has one name (its text)
 *   D1-S03  S3           the row takes only a root-relative path (not //host, not a full URL, not javascript:, not a backslash spelling, not a control character); callers never build a path from unencoded free text
 */
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { Checks, type SelfTest } from "./lib";

const PRIMITIF = "src/components/blok/BarisTautan.tsx";
const BAGIAN = "src/components/blok/Bagian.tsx";
const NAMA = "row-link";

/** a doctored in-memory copy of one source file of the child's world: the primitive's own, or the icon's */
export type Ubah = { primitif?: (src: string) => string; ikon?: (src: string) => string };

const ANAK = `
const Module = require("node:module");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const root = process.cwd();
const rq = Module.createRequire(path.join(root, "package.json"));
const { createElement: h } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const asli = Module._load;
const kompil = (rel, teks) => {
  const js = ts.transpileModule(teks, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React, esModuleInterop: true } }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", "require", "React", js)(m, m.exports, (r) => rq(r.startsWith("@/") ? path.join(root, "src", r.slice(2)) : r), require("react"));
  return m.exports;
};
const stub = {};
if (process.env.SRC_IKON) stub[path.join(root, "src/components/Ikon")] = kompil("ikon", process.env.SRC_IKON);
Module._load = function (request, ...rest) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
const berkasP = process.env.BERKAS || "${PRIMITIF}";
const sumber = process.env.SRC_PRIMITIF || fs.readFileSync(path.join(root, berkasP), "utf8");
const modul = process.env.SRC_PRIMITIF || process.env.SRC_IKON ? kompil("primitif", sumber) : require(path.join(root, berkasP));
const K = modul.default && modul.default.default ? modul.default.default : modul.default;
const { props, anak } = JSON.parse(process.env.MASUKAN);
process.stdout.write(renderToStaticMarkup(h(K, props, anak)));
`;

/** the primitive, real or doctored, rendered to markup in a child process (the S1-F03 technique) */
export function muat(root: string, ubah: Ubah = {}, berkas = PRIMITIF): (props: Record<string, unknown>, anak: string) => string {
  const src = (rel: string, f?: (s: string) => string) => (f ? f(readFileSync(join(root, rel), "utf8")) : "");
  const SRC_PRIMITIF = src(berkas, ubah.primitif), SRC_IKON = src("src/components/Ikon.tsx", ubah.ikon);
  return (props, anak) => {
    const r = spawnSync(process.execPath, ["--import", "tsx", "-e", ANAK], { cwd: root, encoding: "utf8", env: { ...process.env, SRC_PRIMITIF, SRC_IKON, BERKAS: berkas, MASUKAN: JSON.stringify({ props, anak }) } });
    if (r.status !== 0) throw new Error(`the child render failed: ${(r.stderr || "").split("\n").filter(Boolean).filter((l) => /Error|Cannot|not found|code:/.test(l)).slice(0, 3).join(" ").slice(0, 400)}`);
    return r.stdout;
  };
}

const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");

// ---------------------------------------------------------------------------------------------- U01
export function periksaKata(src: string, nama = NAMA): string[] {
  const salah: string[] = [];
  const t = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  for (const m of t.matchAll(/>([^<>{}\n]*[A-Za-z]{2,}[^<>{}\n]*)</g)) salah.push(`${nama}: guarantee 1 (words from keys only): the markup text «${m[1]!.trim().slice(0, 40)}» is a literal`);
  for (const m of t.matchAll(/\b(aria-label|aria-description|title|alt|placeholder)=("[^"]*"|'[^']*')/g)) salah.push(`${nama}: guarantee 1: the attribute ${m[1]} carries the literal ${m[2]}`);
  return salah;
}

// ---------------------------------------------------------------------------------------------- the tokens (U02, T01)
type Token = Record<string, string>;
export function bacaToken(css: string): Token {
  const hasil: Token = {};
  for (const m of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+);/g)) hasil[m[1]!] = m[2]!.trim();
  return hasil;
}
/** a token's value, followed through var() to the end; undefined when it is not one value */
function nilai(tok: Token, ekspresi: string, kedalaman = 0): string | undefined {
  if (kedalaman > 8) return undefined;
  const m = /^var\((--[a-z0-9-]+)\)$/.exec(ekspresi.trim());
  if (!m) return ekspresi.trim();
  const v = tok[m[1]!];
  return v === undefined ? undefined : nilai(tok, v, kedalaman + 1);
}
const hex = (s: string): [number, number, number] | null => { const m = /^#([0-9a-f]{6})$/i.exec(s.trim()); return m ? [0, 2, 4].map((i) => parseInt(m[1]!.slice(i, i + 2), 16)) as [number, number, number] : null; };
const lum = ([r, g, b]: [number, number, number]) => { const f = (c: number) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
export const kontras = (a: [number, number, number], b: [number, number, number]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

/** the rules of the primitive in globals.css: selector → declarations */
export function aturanPrimitif(css: string, awalan = ".pin-baris-tautan"): Array<{ pemilih: string; deklarasi: Record<string, string> }> {
  const hasil: Array<{ pemilih: string; deklarasi: Record<string, string> }> = [];
  for (const m of css.matchAll(new RegExp(`(${awalan.replace(/\./g, "\\.")}[^{}]*)\\{([^{}]*)\\}`, "g"))) {
    const d: Record<string, string> = {};
    for (const x of m[2]!.split(";")) { const i = x.indexOf(":"); if (i > 0) d[x.slice(0, i).trim()] = x.slice(i + 1).trim(); }
    hasil.push({ pemilih: m[1]!.trim(), deklarasi: d });
  }
  return hasil;
}

export function periksaTipografi(css: string, awalan = ".pin-baris-tautan", nama = NAMA): string[] {
  const salah: string[] = [];
  const tok = bacaToken(css);
  const aturan = aturanPrimitif(css, awalan);
  if (aturan.length === 0) return [`${nama}: guarantee 6: no rule of ${awalan} found in globals.css`];
  const alas: Array<[string, string]> = [["--surface-1", "the surface"], ["--surface-0", "the page ground"]];
  for (const a of aturan) { const h = /:hover/.test(a.pemilih) ? a.deklarasi["background"] : undefined; if (h) alas.push([h.replace(/^var\((--[a-z0-9-]+)\)$/, "$1"), "hover"]); }
  for (const { pemilih, deklarasi } of aturan) {
    const ukuran = deklarasi["font-size"];
    if (ukuran !== undefined) {
      const px = /^(\d+(?:\.\d+)?)px$/.exec(nilai(tok, ukuran) ?? "");
      if (!px) salah.push(`${nama}: guarantee 6: ${pemilih} font size «${ukuran}» does not resolve to a px value`);
      else if (Number(px[1]) < 12) salah.push(`${nama}: guarantee 6: ${pemilih} text is ${px[1]} px, needs at least 12`);
    }
    const w = deklarasi["color"];
    if (w !== undefined) {
      const isi = hex(nilai(tok, w) ?? "");
      if (!isi) { salah.push(`${nama}: guarantee 6: ${pemilih} colour «${w}» does not resolve to a hex value`); continue; }
      for (const [k, nm] of alas) {
        const f = hex(nilai(tok, `var(${k})`) ?? "");
        if (!f) { salah.push(`${nama}: guarantee 6: the fill ${k} (${nm}) does not resolve to a hex value`); continue; }
        const r = kontras(isi, f);
        if (r < 4.5) salah.push(`${nama}: guarantee 6: ${pemilih} text on ${nm} measures ${r.toFixed(2)} : 1, needs at least 4.5`);
      }
    }
  }
  return salah;
}

export function periksaToken(css: string, awalan = ".pin-baris-tautan", nama = NAMA): string[] {
  const salah: string[] = [];
  for (const { pemilih, deklarasi } of aturanPrimitif(css, awalan)) {
    for (const [k, v] of Object.entries(deklarasi)) {
      const tanpa = v.replace(/var\(--[a-z0-9-]+\)/g, "");
      if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(tanpa)) salah.push(`${nama}: F0 (tokens only): ${pemilih} { ${k}: ${v} } holds a raw colour`);
      if (/\b\d*\.?\d+(px|rem|em)\b/.test(tanpa) && !/^border(-\w+)?$/.test(k)) salah.push(`${nama}: F0 (tokens only): ${pemilih} { ${k}: ${v} } holds a raw size`);
    }
  }
  return salah;
}

// ---------------------------------------------------------------------------------------------- U03
const LARANGAN: Array<[string, RegExp]> = [
  ["fetch", /\bfetch\s*\(/], ["XMLHttpRequest", /\bXMLHttpRequest\b/], ["sendBeacon", /\bsendBeacon\b/], ["WebSocket", /\bWebSocket\b/],
  ["a dynamic import", /\bimport\s*\(/], ["new Image().src", /new\s+Image\s*\(/], ["an external src or href", /\b(?:src|href)=["']https?:\/\//],
  ["a storage write", /\b(?:localStorage|sessionStorage|indexedDB)\b|document\.cookie/],
];
export function periksaPelacakan(src: string, css: string, awalan = ".pin-baris-tautan", nama = NAMA): string[] {
  const salah: string[] = [];
  const t = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  for (const [n, re] of LARANGAN) if (re.test(t)) salah.push(`${nama}: guarantee 9 (no tracking or fetch): the primitive uses ${n}`);
  for (const { pemilih, deklarasi } of aturanPrimitif(css, awalan)) for (const [k, v] of Object.entries(deklarasi)) if (/url\(\s*["']?(?:https?:)?\/\//i.test(v)) salah.push(`${nama}: guarantee 9: ${pemilih} { ${k} } loads a remote url()`);
  for (const m of t.matchAll(/^import[^;]*from\s+["']([^"']+)["']/gm)) if (/analytics|posthog|gtag|sentry|segment|mixpanel|vercel\/analytics/i.test(m[1]!)) salah.push(`${nama}: guarantee 9: the primitive imports ${m[1]}`);
  return salah;
}

// ---------------------------------------------------------------------------------------------- S3: the callers' paths
export function periksaPemanggil(berkas: Record<string, string>, ts: typeof import("typescript")): string[] {
  const salah: string[] = [];
  for (const [f, t] of Object.entries(berkas)) {
    if (f === PRIMITIF || !/<BarisTautan\b/.test(t)) continue;
    const sf = ts.createSourceFile(f, t, ts.ScriptTarget.ES2020, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const kunjungi = (n: import("typescript").Node) => {
      if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) && n.tagName.getText() === "BarisTautan") {
        const a = n.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "href");
        if (!a || !ts.isJsxAttribute(a) || !a.initializer || !ts.isJsxExpression(a.initializer) || !a.initializer.expression) { if (!a || !ts.isJsxAttribute(a) || !a.initializer || !ts.isStringLiteral(a.initializer)) salah.push(`${f}: row-link: S3: the href is not a path`); }
        else {
          const e = a.initializer.expression;
          const tidakAman = (x: import("typescript").Node): boolean => {
            if (ts.isTemplateExpression(x)) return x.templateSpans.some((s) => !(ts.isCallExpression(s.expression) && /^encodeURIComponent$/.test(s.expression.expression.getText())));
            return false;
          };
          let buruk = tidakAman(e);
          const dalam = (x: import("typescript").Node) => { if (tidakAman(x)) buruk = true; ts.forEachChild(x, dalam); };
          if (ts.isCallExpression(e)) e.arguments.forEach((arg) => dalam(arg));
          if (buruk) salah.push(`${f}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}: row-link: S3: a path built from free text without encodeURIComponent`);
        }
      }
      ts.forEachChild(n, kunjungi);
    };
    kunjungi(sf);
  }
  return salah;
}

function bacaSemua(root: string): Record<string, string> {
  const hasil: Record<string, string> = {};
  const jalan = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) jalan(p); else if (/\.tsx?$/.test(n)) hasil[relative(root, p).split("\\").join("/")] = readFileSync(p, "utf8"); } };
  jalan(join(root, "src"));
  return hasil;
}

const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

export const d1PrimitifTests: SelfTest[] = [
  {
    id: "D1-U01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = baca(repoRoot, PRIMITIF);
      c.expect(periksaKata(src).length === 0, periksaKata(src).join("; "));
      tolak(c, "a literal sentence added to the primitive", periksaKata(src.replace("<span className=\"pin-baris-tautan-isi\">{children}</span>", "<span className=\"pin-baris-tautan-isi\">{children}<b>Buka bagian ini</b></span>")), /guarantee 1.*«Buka bagian ini»/);
      tolak(c, "a literal aria-label", periksaKata(src.replace("<Link href={aman}", "<Link aria-label=\"Buka\" href={aman}")), /attribute aria-label/);
      return c.verdict("reads the source of the row-link primitive (src/components/blok/BarisTautan.tsx) with comments stripped: it has no markup text and no literal aria-label, title, alt or placeholder, so every word on screen is a child the page passes from its keys; two plants (a literal sentence in the markup, a literal aria-label) are each red, the failure naming the primitive and the guarantee");
    },
  },
  {
    id: "D1-U02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = baca(repoRoot, "src/app/globals.css");
      c.expect(periksaTipografi(css).length === 0, periksaTipografi(css).join("; "));
      tolak(c, "an 11 px label", periksaTipografi(css.replace("font-size: var(--type-meta);", "font-size: 11px;")), /text is 11 px, needs at least 12/);
      tolak(c, "a text token on a fill below 4.5 : 1", periksaTipografi(css.replace(/(\.pin-baris-tautan \{[^}]*)color: var\(--ink-1\);/, "$1color: var(--status-attention-soft);")), /measures \d\.\d\d : 1, needs at least 4\.5/);
      tolak(c, "a hover fill that the text cannot be read on", periksaTipografi(css.replace(/(\.pin-baris-tautan-tautan:hover \{ background: )var\(--surface-2\)/, "$1var(--ink-2)")), /text on hover measures/);
      return c.verdict("reads the source of src/app/globals.css and computes, from the token values (followed through var()), the font size of the row-link rule (at least 12 px) and the contrast of its text colour on the row at rest, on the page ground and on hover (at least 4.5 : 1); plants: an 11 px label, a text colour that measures below 4.5 on its fill, a hover fill the text cannot be read on, each red with the measured value in its message");
    },
  },
  {
    id: "D1-T01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = baca(repoRoot, "src/app/globals.css");
      c.expect(aturanPrimitif(css).length >= 4, `the rules of the row-link were not found in globals.css (${aturanPrimitif(css).length})`);
      c.expect(periksaToken(css).length === 0, periksaToken(css).join("; "));
      tolak(c, "a raw colour in the primitive's CSS", periksaToken(css.replace("color: var(--ink-1); }", "color: #333333; }")), /holds a raw colour/);
      tolak(c, "a raw size in the primitive's CSS", periksaToken(css.replace("padding: 0 var(--space-3);", "padding: 0 12px;")), /holds a raw size/);
      return c.verdict("reads the source of src/app/globals.css, the rules of .pin-baris-tautan: every colour, size and spacing is a var() token (no #hex, rgb(), px, rem or em); plants: a raw colour and a raw size are each red, naming the rule and the declaration");
    },
  },
  {
    id: "D1-U03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = baca(repoRoot, PRIMITIF);
      const css = baca(repoRoot, "src/app/globals.css");
      c.expect(periksaPelacakan(src, css).length === 0, periksaPelacakan(src, css).join("; "));
      const tambah = (baris: string) => src.replace("export default function", `${baris}\nexport default function`);
      const plant: Array<[string, string, RegExp]> = [
        ["fetch", "void fetch('/x');", /uses fetch/], ["XMLHttpRequest", "void new XMLHttpRequest();", /uses XMLHttpRequest/], ["sendBeacon", "void navigator.sendBeacon('/x');", /uses sendBeacon/],
        ["WebSocket", "void new WebSocket('wss://x');", /uses WebSocket/], ["a dynamic import", "void import('./x');", /uses a dynamic import/], ["new Image().src", "void (new Image().src = '/x.gif');", /uses new Image\(\)\.src/],
        ["an external src", "const a = <img src=\"https://x.test/a.gif\" />; void a;", /uses an external src or href/], ["a storage write", "void localStorage.setItem('a', 'b');", /uses a storage write/],
        ["an analytics import", "import { track } from '@vercel/analytics'; void track;", /imports @vercel\/analytics/],
      ];
      for (const [kata, baris, kunci] of plant) tolak(c, kata, periksaPelacakan(kata === "an analytics import" ? baris + "\n" + src : tambah(baris), css), kunci);
      tolak(c, "a remote url() in the CSS", periksaPelacakan(src, css.replace("color: var(--ink-1); }", "color: var(--ink-1); background-image: url(https://x.test/a.png); }")), /loads a remote url\(\)/);
      return c.verdict("reads the row-link primitive's source and CSS: no fetch, XMLHttpRequest, sendBeacon, WebSocket, dynamic import, new Image().src, external src or href, storage write, analytics import, and no remote url() in its rules; ten plants, one for each, are each red naming what was found");
    },
  },
  {
    id: "D1-U04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const urut = (html: string) => { const a = html.indexOf("KATA-UJI"), b = html.indexOf("<svg"); return a >= 0 && b >= 0 && a < b ? [] : [`${NAMA}: guarantee 10 (reading order): the chevron comes before the text in the markup (text at ${a}, chevron at ${b})`]; };
      const html = muat(repoRoot)({ href: "/konfigurasi/staf" }, "KATA-UJI");
      c.expect(urut(html).length === 0, urut(html).join("; "));
      const terbalik = muat(repoRoot, { primitif: (s) => s.replace('      <span className="pin-baris-tautan-isi">{children}</span>\n      <Ikon nama="chevron-right" />', '      <Ikon nama="chevron-right" />\n      <span className="pin-baris-tautan-isi">{children}</span>') });
      tolak(c, "the chevron placed before the text in source order (a doctored copy, run)", urut(terbalik({ href: "/konfigurasi/staf" }, "KATA-UJI")), /the chevron comes before the text/);
      return c.verdict("renders the real row-link (its source compiled and run in a child process) to rendered markup and checks that the text comes before the chevron; a plant (the chevron placed before the text in a doctored copy of the primitive, compiled and run) is red, naming the positions");
    },
  },
  {
    id: "D1-U05", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const periksa = (html: string) => {
        const m: string[] = [];
        const svg = [...html.matchAll(/<svg\b[^>]*>/g)].map((x) => x[0]);
        if (svg.length === 0) m.push(`${NAMA}: guarantee 11: no chevron was drawn`);
        for (const s of svg) if (!/aria-hidden="true"/.test(s)) m.push(`${NAMA}: guarantee 11 (decorative marks hidden): a chevron is not aria-hidden: ${s.slice(0, 60)}`);
        for (const s of html.matchAll(/<span\b[^>]*class="pin-tanda-tautan[^"]*"[^>]*>/g)) if (!/aria-hidden="true"/.test(s[0])) m.push(`${NAMA}: guarantee 11: the working dot is not aria-hidden`);
        if ((html.match(/<a\b/g) ?? []).length !== 1) m.push(`${NAMA}: guarantee 11: the row is not exactly one link`);
        const nama = html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<span[^>]*aria-hidden="true"[^>]*><\/span>/g, "").replace(/<[^>]+>/g, "");
        if (nama !== "KATA-UJI") m.push(`${NAMA}: guarantee 11: the row's name is «${nama}», not its one text`);
        return m;
      };
      const html = muat(repoRoot)({ href: "/konfigurasi/staf" }, "KATA-UJI");
      c.expect(periksa(html).length === 0, periksa(html).join("; "));
      const tanpaSembunyi = muat(repoRoot, { ikon: (x) => { const y = x.replace('aria-hidden="true"', ""); if (y === x) throw new Error("PLANT_MISSED: no aria-hidden in Ikon"); return y; } });
      tolak(c, "aria-hidden removed from the chevron (a doctored copy of the icon, run)", periksa(tanpaSembunyi({ href: "/konfigurasi/staf" }, "KATA-UJI")), /a chevron is not aria-hidden/);
      return c.verdict("renders the real row-link (its source compiled and run in a child process) to rendered markup: every chevron is aria-hidden, the working dot is aria-hidden, the row is exactly one link and its whole name is its one text; a plant (the icon's aria-hidden removed in a doctored copy, run) is red, naming the guarantee");
    },
  },
  {
    id: "D1-F3", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const N = "section";
      const src = baca(repoRoot, BAGIAN);
      const css = baca(repoRoot, "src/app/globals.css");
      const A = ".pin-bagian";
      c.expect(aturanPrimitif(css, A).length >= 4, `the rules of the section were not found in globals.css (${aturanPrimitif(css, A).length})`);
      for (const [kata, hasil] of [["words", periksaKata(src, N)], ["typography", periksaTipografi(css, A, N)], ["tokens", periksaToken(css, A, N)], ["tracking", periksaPelacakan(src, css, A, N)]] as Array<[string, string[]]>) c.expect(hasil.length === 0, `${kata}: ${hasil.join("; ")}`);
      tolak(c, "a literal sentence in the section", periksaKata(src.replace("{children}", "{children}<i>Lihat selengkapnya</i>"), N), /«Lihat selengkapnya»/);
      tolak(c, "an 11 px eyebrow", periksaTipografi(css.replace("font-size: var(--type-eyebrow);", "font-size: 11px;"), A, N), /text is 11 px/);
      tolak(c, "an eyebrow colour below 4.5 : 1", periksaTipografi(css.replace("text-transform: uppercase; color: var(--ink-3);", "text-transform: uppercase; color: var(--status-attention-soft);"), A, N), /measures \d\.\d\d : 1/);
      tolak(c, "a raw size on the badge", periksaToken(css.replace("padding: 0 var(--space-1);", "padding: 0 3px;"), A, N), /raw size/);
      tolak(c, "an analytics import in the section", periksaPelacakan("import { track } from '@vercel/analytics';\n" + src, css, A, N), /imports @vercel\/analytics/);
      c.expect(/scroll-margin-top: var\(--space-9\)/.test(css.slice(css.indexOf(".pin-bagian-judul"))), "section: guarantee 5: the heading has no scroll-margin that clears the sticky header");
      tolak(c, "the scroll offset set to 0", /scroll-margin-top: var\(--space-9\)/.test(css.replace("scroll-margin-top: var(--space-9)", "scroll-margin-top: 0")) ? [] : ["section: guarantee 5: the heading has no scroll-margin that clears the sticky header"], /guarantee 5/);
      const bentuk = (html: string, tingkat: number, dengan: { huruf?: boolean; label?: boolean }) => {
        const m: string[] = [];
        const h = /<h([1-6])\b([^>]*)>/.exec(html);
        if (!h || Number(h[1]) !== tingkat + 0) m.push(`${N}: a section at level ${tingkat} draws h${h?.[1] ?? "none"}`);
        if (!h || !/\bid="s1"/.test(h[2]!) || !/tabindex="-1"/.test(h[2]!)) m.push(`${N}: guarantee 5: the heading has no id or no tabindex -1 (an anchor cannot land on it and hold focus)`);
        if (!/<section[^>]*aria-labelledby="s1"/.test(html)) m.push(`${N}: the section is not named by its heading`);
        if (dengan.huruf && !/<span[^>]*class="pin-bagian-huruf"[^>]*aria-hidden="true"/.test(html)) m.push(`${N}: guarantee 11: the letter badge is not aria-hidden`);
        const e = html.indexOf("pin-bagian-eyebrow"), j = html.indexOf("pin-bagian-judul");
        if (dengan.label && !(e >= 0 && e < j)) m.push(`${N}: guarantee 10 (reading order): the eyebrow does not come before the heading`);
        if (dengan.label && !html.includes("LABEL-UJI")) m.push(`${N}: the eyebrow label is not drawn`);
        return m;
      };
      const render = muat(repoRoot, {}, BAGIAN);
      for (const tingkat of [2, 3] as const) {
        const html = render({ id: "s1", tingkat, label: "LABEL-UJI", huruf: "A", judul: "JUDUL-UJI" }, "ISI-UJI");
        c.expect(bentuk(html, tingkat, { huruf: true, label: true }).length === 0, bentuk(html, tingkat, { huruf: true, label: true }).join("; "));
        c.expect(html.includes("JUDUL-UJI") && html.indexOf("JUDUL-UJI") < html.indexOf("ISI-UJI"), `${N}: the title comes after the content or is missing`);
      }
      c.expect(!/pin-bagian-eyebrow/.test(render({ id: "s1", tingkat: 2, judul: "J" }, "")), `${N}: an eyebrow is drawn though neither a label nor a badge was passed`);
      const tingkatTiga = muat(repoRoot, { primitif: (x) => { const y = x.replace('tingkat === 3 ? "h3" : "h2"', '"h2"'); if (y === x) throw new Error("PLANT_MISSED: the level choice was not found"); return y; } }, BAGIAN);
      tolak(c, "the level always h2 (a section inside a section is not an exception: a doctored copy, run)", bentuk(tingkatTiga({ id: "s1", tingkat: 3, label: "LABEL-UJI", judul: "J" }, ""), 3, {}), /level 3 draws h2/);
      const tanpaId = muat(repoRoot, { primitif: (x) => { const y = x.replace(" tabIndex={-1}", ""); if (y === x) throw new Error("PLANT_MISSED: tabIndex not found"); return y; } }, BAGIAN);
      tolak(c, "focus not movable to the heading (tabIndex removed: a doctored copy, run)", bentuk(tanpaId({ id: "s1", tingkat: 2, judul: "J" }, ""), 2, {}), /guarantee 5/);
      const terbuka = muat(repoRoot, { primitif: (x) => { const y = x.replace(' aria-hidden="true"', ""); if (y === x) throw new Error("PLANT_MISSED: aria-hidden not found"); return y; } }, BAGIAN);
      tolak(c, "the letter badge without aria-hidden (a doctored copy, run)", bentuk(terbuka({ id: "s1", tingkat: 2, huruf: "A", judul: "J" }, ""), 2, { huruf: true }), /guarantee 11/);
      const terbalik = muat(repoRoot, { primitif: (x) => { const y = x.replace(/(<p className="pin-bagian-eyebrow">[\s\S]*?<\/p>\n      \) : null\}\n)(      <Judul[^\n]*\n)/, "$2$1"); if (y === x) throw new Error("PLANT_MISSED: the eyebrow and the heading were not found"); return y; } }, BAGIAN);
      tolak(c, "the heading before the eyebrow in source order (a doctored copy, run)", bentuk(terbalik({ id: "s1", tingkat: 2, label: "LABEL-UJI", judul: "J" }, ""), 2, { label: true }), /guarantee 10/);
      return c.verdict("reads the source of the section primitive (src/components/blok/Bagian.tsx) and the rules of .pin-bagian in src/app/globals.css: no literal word, tokens only, every text at least 12 px and at least 4.5 : 1 on its fill, no tracking or fetch, a scroll-margin that clears the sticky header; renders the real section to markup at level 2 and level 3 (the heading is h2 or h3 by its position, has its id and tabindex -1, names the section; the letter badge is aria-hidden; the eyebrow comes before the heading) and with neither label nor badge (no eyebrow); plants: a literal sentence, an 11 px eyebrow, a colour below 4.5, a raw size, an analytics import, the scroll offset 0, and four doctored copies run (the level always h2, tabIndex removed, aria-hidden removed from the badge, the heading before the eyebrow), each red naming the guarantee");
    },
  },
  {
    id: "D1-T02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { tabel } = (await import(pathToFileURL(join(repoRoot, "scripts/dev/token-tabel.mjs")).href)) as { tabel: (css: string) => string };
      const css = baca(repoRoot, "src/app/globals.css");
      const berkas = baca(repoRoot, "docs/post-4.1/d1/TOKENS.md");
      const dibuat = tabel(css);
      c.expect(berkas === dibuat, "docs/post-4.1/d1/TOKENS.md differs from what scripts/dev/token-tabel.mjs prints from globals.css: run node scripts/dev/token-tabel.mjs and commit the file (the token list and its measured contrast must not drift)");
      c.expect(/\| `--ink-3` \| `#5F6A73` \| 5\.53 : 1 \|/.test(dibuat), "the table does not carry --ink-3 with its measured contrast on the surface");
      c.expect(tabel(css.replace("--ink-3: #5F6A73;", "--ink-3: #9AA5AD;")) !== berkas, "plant not caught: a token value changed in globals.css and the table did not move");
      c.expect(tabel(css.replace("--space-5: 24px;", "--space-5: 25px;")) !== berkas, "plant not caught: a spacing token changed and the table did not move");
      c.expect(tabel(css.replace("--status-ok: #2F6E4A;", "--status-ok: #2F6E4A; --status-nova: #123456;")) !== berkas, "plant not caught: a token added in globals.css and the table did not move (no new token is allowed without the list)");
      return c.verdict("reads the file docs/post-4.1/d1/TOKENS.md and compares it with what scripts/dev/token-tabel.mjs prints from the :root block of the source src/app/globals.css (every existing token with its value and, for a colour, its measured contrast on both grounds): they are equal; plants: a colour value changed, a spacing value changed and a token added in globals.css each move the generated table, so the file would differ and the test would be red");
    },
  },
  {
    id: "D1-S03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const render = muat(repoRoot);
      const bentuk = (html: string) => (html.match(/<a\b/g) ?? []).length;
      c.expect(bentuk(render({ href: "/konfigurasi/staf?sekolah=a%20b" }, "x")) === 1 && /href="\/konfigurasi\/staf\?sekolah=a%20b"/.test(render({ href: "/konfigurasi/staf?sekolah=a%20b" }, "x")), "a root-relative path with an encoded query is not a link");
      c.expect(bentuk(render({ href: null }, "x")) === 0, "a row with no route is a link");
      const buruk: Array<[string, string]> = [["//host", "//evil.example/x"], ["a full URL", "https://evil.example/x"], ["javascript:", "javascript:alert(1)"], ["a backslash spelling", "/\\evil.example"], ["a tab before //", "\t//evil.example"], ["data:", "data:text/html,x"], ["an empty path", ""]];
      for (const [kata, h] of buruk) c.expect(bentuk(render({ href: h }, "x")) === 0 && /<span/.test(render({ href: h }, "x")), `row-link: S3: ${kata} became a link`);
      const longgar = muat(repoRoot, { primitif: (s) => { const y = s.replace('tujuanInternal(href, "")', "href"); if (y === s) throw new Error("PLANT_MISSED: the contract call was not found"); return y; } });
      for (const [kata, h] of buruk.slice(0, 4)) c.expect(bentuk(longgar({ href: h }, "x")) === 1, `the control for the plant: «${kata}» should reach a link when the contract is taken out`);
      tolak(c, "the destination contract taken out (a doctored copy, run)", buruk.slice(0, 4).flatMap(([, h]) => bentuk(longgar({ href: h }, "x")) === 1 ? [`row-link: S3: ${h} became a link`] : []), /S3/);
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const berkas = bacaSemua(repoRoot);
      const nyata = periksaPemanggil(berkas, ts);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(Object.values(berkas).some((t) => /<BarisTautan\b/.test(t)), "no page uses the row-link: the Konfigurasi lists are D1's proof page");
      tolak(c, "a caller that builds a path from free text", periksaPemanggil({ ...berkas, "src/app/baru/page.tsx": "export default function P({ sp }: { sp: { q: string } }) { return <BarisTautan href={`/x/${sp.q}`}>a</BarisTautan>; }" }, ts), /S3: a path built from free text without encodeURIComponent/);
      c.expect(periksaPemanggil({ ...berkas, "src/app/baru/page.tsx": "export default function P({ sp }: { sp: { q: string } }) { return <BarisTautan href={`/x/${encodeURIComponent(sp.q)}`}>a</BarisTautan>; }" }, ts).length === 0, "the control: an encoded path from free text was refused");
      return c.verdict("renders the real row-link (src/components/blok/BarisTautan.tsx) with seven bad destinations (//host, a full URL, javascript:, a backslash spelling, a tab before //, data:, empty): none becomes a link, each is plain text; a good root-relative path with an encoded query is a link; a row with no route is not; a plant (the destination contract taken out of a doctored copy, run) lets four of them through and is red; reads every caller of the row-link with the TypeScript compiler API: a path is a literal or a call, and a template literal interpolates only through encodeURIComponent (a plant that interpolates free text is red, a control that encodes it is green)");
    },
  },
];
