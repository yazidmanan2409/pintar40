/**
 * AR-79 · D1 · THE BROWSER LAYER IS WIRED, AND THERE IS NO GALLERY IN THE PRODUCT (spec §3, S1, S2, S6; the walk plan C1).
 *
 * The layout guarantees (D1-B01 wrapping, B02 44 px, B03 whole focus ring, B04 anchors, B05 forced colours and print) are MEASURED in the real Chromium by
 * audit/blok.mjs on a static page, at each unit's final, inside the journeys' last steps; they are not run in every PR's CI. This static test holds what CI can:
 *
 *   D1-B00  audit/blok.mjs carries the five checks and the five plants (each plant names the check that must go red), scripts/dev/galeri-statis.mjs carries the
 *           same five plants, audit/journey.mjs spawns blok.mjs twice as its last steps (the measurements and the plants mode), the page is written by the REAL components
 *           and the stylesheet name is read from the build manifest; a plant that removes any of them is red.
 *   D1-B06  no gallery file or route exists under src/app, and the production build's route manifests list no gallery path (the two stronger checks that replace the
 *           refusal test, S1); requires the build.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Checks, compiledBundle, type SelfTest } from "./lib";

const IDS = ["D1-B01", "D1-B02", "D1-B03", "D1-B04", "D1-B05", "D1-B07", "D1-B08"];

export function periksaKabel(blok: string, galeri: string, jurnal: string): string[] {
  const m: string[] = [];
  for (const id of IDS) if (!new RegExp(`catat\\("${id}"`).test(blok)) m.push(`audit/blok.mjs does not record the check ${id}`);
  const tanamBlok = [...(/const TANAM = \{([^}]*)\}/.exec(blok)?.[1] ?? "").matchAll(/"([A-Z0-9-]+[a-z-]+)":\s*"(D1-B0\d)"/g)].map((x) => `${x[1]}>${x[2]}`).sort();
  const tanamGaleri = [...(/export const TANAM = \{([\s\S]*?)\n\};/.exec(galeri)?.[1] ?? "").matchAll(/"([A-Z0-9-]+[a-z-]+)":/g)].map((x) => x[1]).sort();
  if (tanamBlok.length !== IDS.length) m.push(`audit/blok.mjs declares ${tanamBlok.length} plants, needs ${IDS.length} (one for each browser check)`);
  if (JSON.stringify(tanamBlok.map((x) => x.split(">")[0])) !== JSON.stringify(tanamGaleri)) m.push(`the plants of audit/blok.mjs (${tanamBlok.map((x) => x.split(">")[0]).join(", ")}) and of scripts/dev/galeri-statis.mjs (${tanamGaleri.join(", ")}) differ`);
  for (const x of tanamBlok) { const [p, id] = x.split(">"); if (!p!.startsWith(id!.replace("D1-", ""))) m.push(`the plant ${p} is declared against ${id}, whose number it does not carry`); }
  if (!/PLANT_MISSED/.test(blok)) m.push("audit/blok.mjs does not report a plant that stayed green (PLANT_MISSED)");
  if (!/page_client-reference-manifest\.js/.test(galeri) || !/entryCSSFiles/.test(galeri)) m.push("the static page does not read the stylesheet's name from the build manifest");
  if (!/blok\/BarisTautan\.tsx/.test(galeri) || !/blok\/Bagian\.tsx/.test(galeri) || !/renderToStaticMarkup/.test(galeri)) m.push("the static page is not written by the real components rendered to markup");
  if ((jurnal.match(/blok\.mjs/g) ?? []).length < 1 || !/\["D1B"[^\]]*\[\]\]/.test(jurnal) || !/\["D1P"[^\]]*\["--plants"\]\]/.test(jurnal)) m.push("audit/journey.mjs does not spawn blok.mjs for the measurements (D1B) and the plants mode (D1P)");
  if (jurnal.indexOf('"D1B"') < jurnal.indexOf("AUDIT_PLANT") || jurnal.indexOf('"D1B"') > jurnal.indexOf("await browser.close();\nwriteFileSync(join(OUT, \"journey.json\")")) m.push("the D1 steps of audit/journey.mjs are not among its last steps");
  return m;
}

const GALERI = /galer|gallery|\bblok\b|primitif/i;
export function periksaGalerI(daftar: string[]): string[] {
  return daftar.filter((p) => GALERI.test(p)).map((p) => `a gallery path exists: ${p}`);
}
function semuaBerkas(d: string, akar: string, hasil: string[] = []): string[] {
  for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) semuaBerkas(p, akar, hasil); else hasil.push(p.slice(akar.length + 1)); }
  return hasil;
}

export const d1PerambanTests: SelfTest[] = [
  {
    id: "D1-B00", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (r: string) => readFileSync(join(repoRoot, r), "utf8");
      const blok = baca("audit/blok.mjs"), galeri = baca("scripts/dev/galeri-statis.mjs"), jurnal = baca("audit/journey.mjs");
      const nyata = periksaKabel(blok, galeri, jurnal);
      c.expect(nyata.length === 0, nyata.join("; "));
      const merah = (kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      merah("a check removed from blok.mjs", periksaKabel(blok.replace('catat("D1-B03"', 'catat("D1-X03"'), galeri, jurnal), /does not record the check D1-B03/);
      merah("a plant removed from the static page", periksaKabel(blok, galeri.replace('"B05-chevron": ".pin-baris-tautan .pin-ikon { display: none; }",', ""), jurnal), /differ/);
      merah("the plants mode not spawned by the journeys", periksaKabel(blok, galeri, jurnal.replace('["D1P", "D1 browser layer, plants mode: each of the seven defects turns its own check red", ["--plants"]]', '["D1P", "x", []]')), /does not spawn blok\.mjs/);
      merah("the stylesheet hard-coded", periksaKabel(blok, galeri.replaceAll("entryCSSFiles", "entryCSS"), jurnal), /stylesheet's name/);
      merah("the page not written by the real components", periksaKabel(blok, galeri.replaceAll("renderToStaticMarkup", "renderX"), jurnal), /real components/);
      // the floor of the browser layer, named separately (S6): its checks and its plants, from the script itself, through the guard unit's own check
      const lain = (await import(pathToFileURL(join(repoRoot, "scripts/dev/floor-lain.mjs")).href)) as { periksaLain: (n: string, h: number, f: Record<string, number>) => string[] };
      const f = JSON.parse(baca("selftest/floor.json")) as { other?: Record<string, number> };
      const cek = new Set([...blok.matchAll(/catat\("(D1-B0\d)"/g)].map((x) => x[1])).size;
      const tanam = [...(/const TANAM = \{([^}]*)\}/.exec(blok)?.[1] ?? "").matchAll(/"[A-Z0-9-]+[a-z-]+":\s*"D1-B0\d"/g)].length;
      const lantai = f.other ?? {};
      c.expect(lain.periksaLain("browser-checks", cek, lantai).length === 0, `browser layer floor (checks): ${lain.periksaLain("browser-checks", cek, lantai).join("; ")}`);
      c.expect(lain.periksaLain("browser-plants", tanam, lantai).length === 0, `browser layer floor (plants): ${lain.periksaLain("browser-plants", tanam, lantai).join("; ")}`);
      merah("a browser check lost (six found, floor seven)", lain.periksaLain("browser-checks", cek - 1, lantai), /below its floor of 7/);
      merah("a browser plant lost", lain.periksaLain("browser-plants", tanam - 1, lantai), /below its floor of 7/);
      merah("no browser floor entry", lain.periksaLain("browser-checks", cek, { ...lantai, "browser-checks": 0 }), /no floor/);
      return c.verdict("reads the source of audit/blok.mjs, scripts/dev/galeri-statis.mjs and audit/journey.mjs and the file selftest/floor.json: the browser layer's own floor entries (its seven checks and its seven plants, named separately from the other runners) equal what audit/blok.mjs declares, through the guard unit's pure check, and a check or a plant lost, or a missing entry, is red; blok.mjs records the six checks (D1-B01 wrapping, B02 44 px, B03 whole focus ring, B04 anchors, B05 forced colours and print, B07 the chevron at the row's right edge) and reports a plant that stayed green; it declares six plants, the static page the same six, each named after the check it must turn red; the page is written by the real components rendered to markup and links the stylesheet read from the build manifest (never hard-coded); journey.mjs spawns blok.mjs twice among its last steps (D1B the measurements, D1P the plants mode, no workflow change); five plants (a check, a plant, the plants step, the manifest read, the real components) are each red");
    },
  },
  {
    id: "D1-B06", requires: ["build"],
    run: async (ctx) => {
      const c = new Checks();
      const dalam = semuaBerkas(join(ctx.repoRoot, "src/app"), join(ctx.repoRoot, "src/app")).filter((p) => !/^(\.|globals\.css)/.test(p));
      c.expect(periksaGalerI(dalam).length === 0, periksaGalerI(dalam).join("; "));
      const rute: string[] = [];
      for (const f of ["routes-manifest.json", "app-path-routes-manifest.json"]) {
        const teks = readFileSync(compiledBundle(ctx, f), "utf8").replace(/"[A-Za-z0-9._/-]*\/_next\/[^"]*"/g, "");
        rute.push(...[...teks.matchAll(/"(\/[A-Za-z0-9._\[\]()@/%-]*)"/g)].map((m) => m[1]!));
      }
      c.expect(rute.length > 40, `the route manifests list only ${rute.length} paths`);
      c.expect(periksaGalerI(rute).length === 0, periksaGalerI(rute).join("; "));
      c.expect(periksaGalerI([...dalam, "app/galeri/page.tsx"]).length > 0, "plant not caught: a gallery route file under src/app");
      c.expect(periksaGalerI([...rute, "/galeri-blok"]).length > 0, "plant not caught: a gallery path in the route manifest");
      return c.verdict(`reads the file list of src/app and the built route manifests (.next/routes-manifest.json and app-path-routes-manifest.json, the compiled bundle of the working tree): no gallery, blok or primitive route and no such file exists in the product, so the primitives' static page is served only by the audit package on its own port; two plants (a gallery route file, a gallery path in the manifest) are each red`);
    },
  },
];
