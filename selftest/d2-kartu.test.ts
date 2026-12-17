/**
 * AR-79 · D2 · THE DECISION CARD, ONE COMPONENT (spec docs/post-4.1/D2-DECISION-CARD-SPEC.md, §2; Sharon's Never lines for the block).
 * The card is src/components/menunggu/MenungguAnda.tsx; its rows are D1's row-link, whose own guarantees (44 px, chevron at the edge, focus ring, wrapping)
 * are D1's and are not re-tested here. Each plant runs on a doctored in-memory copy of the component, compiled and rendered in a child process.
 *
 *   D2-U01  no route, no link: a row with a route is ONE row-link; a row without one is plain text (no link, no chevron)
 *   D2-U02  order and empty state: the empty line only after a read that succeeded and as plain text (no live region); a failed read draws nothing, never the empty line
 *   D2-U03  one card name per meaning: the card takes no label of its own (its heading is the one key menunggu.judul)
 *   D2-U04  a row is a count and a place: its sentence holds the count and no name, id or reason; every route is a fixed path or anchor
 *   D2-U05  the headline sums exactly the kinds the block draws (/pimpinan passes ONE list to its count and to the block)
 *   D2-U07  the block is one landmark region named by its heading (or by a label where the page's own line says it), and each row's name is its own sentence
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { muat } from "./d1-primitif.test";

const KARTU = "src/components/menunggu/MenungguAnda.tsx";
const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const BARIS = [{ jenis: "lanjut", n: 2, tertua: null, lingkup: null }, { jenis: "ulang", n: 1, tertua: null, lingkup: null }];
const TAUTAN = { lanjut: "/mengajar#berjalan" };
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
const ganti = (dari: string | RegExp, ke: string) => (src: string) => { const y = src.replace(dari, ke); if (y === src) throw new Error(`PLANT_MISSED: ${String(dari).slice(0, 60)} was not found in the card`); return y; };

export function periksaRute(html: string): string[] {
  const m: string[] = [];
  const li = (j: string) => (html.match(new RegExp(`<li[^>]*data-menunggu-jenis="${j}"[^>]*>[\\s\\S]*?</li>`)) ?? [""])[0];
  const ber = li("lanjut"), tanpa = li("ulang");
  if ((ber.match(/<a\b/g) ?? []).length !== 1 || !/class="[^"]*\bpin-baris-tautan-tautan\b/.test(ber) || !/href="\/mengajar#berjalan"/.test(ber)) m.push(`card: D2-U01: a row with a route is not exactly one row-link: ${ber.slice(0, 120)}`);
  if (/<a\b|<svg/.test(tanpa) || !/class="[^"]*\bpin-baris-tautan-teks\b/.test(tanpa) || !tanpa.includes("1 permintaan kesempatan tambahan")) m.push(`card: D2-U01: a row with no route is not plain text without a link or a chevron: ${tanpa.slice(0, 120)}`);
  return m;
}

export const d2KartuTests: SelfTest[] = [
  {
    id: "D2-U01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const props = { baris: BARIS, locale: "id", persona: "educator", tautan: TAUTAN };
      const nyata = periksaRute(muat(repoRoot, {}, KARTU)(props, ""));
      c.expect(nyata.length === 0, nyata.join("; "));
      const selalu = muat(repoRoot, { primitif: ganti("<BarisTautan href={ke ?? null}>", '<BarisTautan href={ke ?? "/mengajar"}>') }, KARTU);
      tolak(c, "a row with no route rendered as a link", periksaRute(selalu(props, "")), /with no route is not plain text/);
      return c.verdict("renders the real card (src/components/menunggu/MenungguAnda.tsx, compiled and run in a child process) to rendered markup with one row that has a route and one that has none: the first is exactly one row-link to its fixed address, the second is plain text with no link and no chevron; a plant (a doctored copy that gives every row a route) is red");
    },
  },
  {
    id: "D2-U02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const render = muat(repoRoot, {}, KARTU);
      const kosong = render({ baris: [], locale: "id", persona: "educator" }, "");
      c.expect(/data-menunggu-kosong/.test(kosong) && kosong.includes("Tidak ada yang menunggu keputusan Anda.") && !/role=|aria-live/.test(kosong) && !/data-menunggu-anda/.test(kosong), `an empty successful read is the one plain line, not a card and not a live region: ${kosong.slice(0, 160)}`);
      c.expect(render({ baris: null, locale: "id", persona: "educator" }, "") === "", "a failed read draws nothing at all (never «nothing waits»)");
      c.expect(render({ baris: [], locale: "id", persona: "educator", kosong: false }, "") === "", "a page that says its own empty line passes kosong={false}: the card says none");
      const sembarang = muat(repoRoot, { primitif: ganti("if (baris === null) return null;", "if (baris === null) baris = [];") }, KARTU);
      tolak(c, "the empty line over a failed read", sembarang({ baris: null, locale: "id", persona: "educator" }, "") === "" ? [] : ["card: D2-U02: a failed read draws something"], /failed read draws something/);
      const hidup = muat(repoRoot, { primitif: ganti('<p className="pin-empty" data-menunggu-kosong="">', '<p className="pin-empty" role="status" data-menunggu-kosong="">') }, KARTU);
      tolak(c, "the empty line as a live region", /role="status"/.test(hidup({ baris: [], locale: "id", persona: "educator" }, "")) ? ["card: D2-U02: the empty line is a live region"] : [], /live region/);
      return c.verdict("renders the real card (its source compiled and run in a child process) to rendered markup: an empty successful read is the one plain line (no card, no role, no live region); a failed read draws nothing; a page that says its own empty line passes kosong={false} and the card says none; two plants (the empty line drawn over a failed read, the empty line given role=status) are each red");
    },
  },
  {
    id: "D2-U03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const sumber = baca(repoRoot, KARTU);
      const ts = (await import("node:module")).createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const nama = (src: string) => {
        const sf = ts.createSourceFile("k.tsx", src, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TSX);
        const hasil: string[] = [];
        const lihat = (n: import("typescript").Node) => {
          if (ts.isFunctionDeclaration(n) && n.modifiers?.some((x) => x.kind === ts.SyntaxKind.DefaultKeyword)) {
            const p = n.parameters[0]?.type;
            if (p && ts.isTypeLiteralNode(p)) for (const a of p.members) if (ts.isPropertySignature(a)) hasil.push(a.name.getText());
          }
          ts.forEachChild(n, lihat);
        };
        lihat(sf);
        return hasil;
      };
      const BOLEH = new Set(["baris", "locale", "persona", "jenis", "kosong", "tautan", "judulSebagai", "tanpaJudul"]);
      const lebih = (props: string[]) => props.filter((x) => !BOLEH.has(x)).map((x) => `card: D2-U03: the card takes a prop «${x}» of its own (a page may not pass its own label)`);
      const ada = nama(sumber);
      c.expect(ada.length >= 6, `the card's props could not be read (${ada.join(",")})`);
      c.expect(lebih(ada).length === 0, lebih(ada).join("; "));
      c.expect(/s\("menunggu\.judul"\)/.test(sumber) && !/judul\s*[?]?:\s*string/.test(sumber), "the card's label is not the one key menunggu.judul");
      tolak(c, "a page passing a custom label (a `judul` prop added)", lebih(nama(sumber.replace("tanpaJudul?: boolean;", "tanpaJudul?: boolean; judul?: string;"))), /takes a prop «judul»/);
      return c.verdict("reads the source of the card with the TypeScript compiler API: its props are exactly baris, locale, persona, jenis, kosong, tautan, judulSebagai and tanpaJudul, none of them a label, and the label drawn is the one key menunggu.judul; a plant (a `judul` prop added so a page could pass its own label) is red");
    },
  },
  {
    id: "D2-U04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const sumber = baca(repoRoot, "src/lib/menunggu.ts");
      const periksa = (html: string) => {
        const m: string[] = [];
        for (const h of html.matchAll(/href="([^"]*)"/g)) if (!/^\/[a-z][a-z0-9/-]*(?:#[a-z-]+)?(?:\?kesempatan=buka#kesempatan)?$/.test(h[1]!)) m.push(`card: D2-U04: the address «${h[1]}» is not a fixed path or anchor`);
        for (const h of html.matchAll(/href="([^"]*[0-9a-f]{8}-[0-9a-f]{4}-[^"]*)"/g)) m.push(`card: D2-U04: the address «${h[1]}» is not a fixed path or anchor (an id is in it)`);
        if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}/.test(html.replace(/href="[^"]*"/g, ""))) m.push("card: D2-U04: an id is in the card's text");
        return m;
      };
      const semua = [{ jenis: "lepas", n: 3, tertua: "2020-01-01T00:00:00Z", lingkup: "Sekolah Rahasia" }, { jenis: "lanjut", n: 2, tertua: "2020-01-01", lingkup: "Sekolah Rahasia" }, { jenis: "ulang", n: 1, tertua: null, lingkup: null }, { jenis: "keputusan", n: 4, tertua: null, lingkup: null }, { jenis: "koreksi", n: 5, tertua: null, lingkup: null }, { jenis: "integritas", n: 6, tertua: null, lingkup: null }];
      const rute = { lepas: "/mengajar#berjalan", lanjut: "/mengajar#berjalan", ulang: "/pimpinan?kesempatan=buka#kesempatan", keputusan: "/pimpinan#pin-antre", koreksi: "/studio/tinjau", integritas: "/studio/integritas" };
      for (const bahasa of ["id", "en"]) {
        const html = muat(repoRoot, {}, KARTU)({ baris: semua, locale: bahasa, persona: "staff", tautan: rute }, "");
        c.expect(periksa(html).length === 0, periksa(html).join("; "));
        c.expect(!/Sekolah Rahasia|2020-01-01/.test(html), `the reading's school or oldest wait is drawn (${bahasa})`);
        for (const n of [3, 2, 1, 4, 5, 6]) c.expect(new RegExp(`data-n="${n}"`).test(html) && html.includes(`${n} `), `the count ${n} is not in its row (${bahasa})`);
      }
      const salah = muat(repoRoot, { primitif: ganti("{kata}</BarisTautan>", "{kata} {b.lingkup}</BarisTautan>") }, KARTU);
      c.expect(/Sekolah Rahasia/.test(salah({ baris: semua, locale: "id", persona: "staff" }, "")), "the control for the plant: the doctored card should draw the school");
      tolak(c, "the school drawn in a row's sentence (a doctored copy, run)", /Sekolah Rahasia/.test(salah({ baris: semua, locale: "id", persona: "staff" }, "")) ? ["card: D2-U04: the reading's school is drawn"] : [], /school is drawn/);
      tolak(c, "an id in a route", periksa(`<a href="/studio/tinjau/3f2b8c1a-1111-4222-8333-444455556666">x</a>`), /not a fixed path/);
      tolak(c, "a query carrying a person", periksa(`<a href="/pimpinan?murid=ani">x</a>`), /not a fixed path/);
      c.expect(/export function rute\(/.test(sumber), "the route function moved");
      return c.verdict("renders the real card in Indonesian and English with all six kinds and a reading that carries a school name and an oldest-wait date: every sentence holds its count and neither of those, and every address is a fixed path or anchor (no id, no query carrying a person); plants: the school drawn in a row's sentence (a doctored copy, run), an id in a route and a query carrying a person are each red");
    },
  },
  {
    id: "D2-U05", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const sumber = baca(repoRoot, "src/app/pimpinan/page.tsx");
      const periksa = (src: string) => {
        const m: string[] = [];
        const hitung = (src.match(/jumlah\(tungguAnda, JENIS_PIMPINAN\)/g) ?? []).length;
        const kartu = /<MenungguAnda\b[^>]*jenis=\{JENIS_PIMPINAN\}/.test(src);
        if (hitung < 1) m.push("page: D2-U05: the headline does not sum the leader's kinds (JENIS_PIMPINAN)");
        if (!kartu) m.push("page: D2-U05: the block does not draw exactly the leader's kinds (jenis={JENIS_PIMPINAN})");
        if (/jumlah\(tungguAnda\)/.test(src) || /jumlah\(tungguAnda,\s*\[/.test(src)) m.push("page: D2-U05: a headline that sums another list than the block draws");
        return m;
      };
      c.expect(periksa(sumber).length === 0, periksa(sumber).join("; "));
      tolak(c, "a headline summing every kind (a held sitting included)", periksa(sumber.replaceAll("jumlah(tungguAnda, JENIS_PIMPINAN)", "jumlah(tungguAnda)")), /does not sum the leader's kinds|another list/);
      tolak(c, "the block drawing every kind", periksa(sumber.replace("jenis={JENIS_PIMPINAN}", "")), /does not draw exactly/);
      const lib = baca(repoRoot, "src/lib/menunggu.ts");
      const jp = /JENIS_PIMPINAN = \[([^\]]*)\]/.exec(lib)?.[1] ?? "";
      c.expect(!/lepas|lanjut/.test(jp), `the leader's kinds hold the teacher's («${jp}»)`);
      return c.verdict("reads the source of /pimpinan: the count above the block sums exactly the kinds the block draws (one list, JENIS_PIMPINAN, passed to both) and that list holds none of the teacher's kinds (held sittings, continue requests); plants: a headline summing every kind and a block drawing every kind are each red");
    },
  },
  {
    id: "D2-U07", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const periksa = (html: string, tanpa = false) => {
        const m: string[] = [];
        const sec = /<section\b[^>]*data-menunggu-anda[^>]*>/.exec(html)?.[0] ?? "";
        if (!sec) return ["card: D2-U07: no region was drawn"];
        if (tanpa ? !/aria-label="[^"]+"/.test(sec) : !/aria-labelledby="menunggu-anda-judul"/.test(sec) || !/<h[23] id="menunggu-anda-judul"[^>]*>Menunggu Anda<\/h[23]>/.test(html)) m.push(`card: D2-U07: the region is not named by its heading${tanpa ? " (or its label)" : ""}`);
        for (const li of html.matchAll(/<li[^>]*data-menunggu-jenis="[a-z]+"[^>]*>([\s\S]*?)<\/li>/g)) {
          const nama = li[1]!.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<span[^>]*aria-hidden="true"[^>]*><\/span>/g, "").replace(/<[^>]+>/g, "");
          if (!/^\d+ [^<]+$/.test(nama)) m.push(`card: D2-U07: a row's name is «${nama}», not its own sentence`);
          if (/aria-label=/.test(li[1]!)) m.push("card: D2-U07: a row is named by an aria-label of its own");
        }
        return m;
      };
      const props = { baris: BARIS, locale: "id", persona: "educator", tautan: TAUTAN };
      c.expect(periksa(muat(repoRoot, {}, KARTU)(props, "")).length === 0, periksa(muat(repoRoot, {}, KARTU)(props, "")).join("; "));
      c.expect(periksa(muat(repoRoot, {}, KARTU)({ ...props, tanpaJudul: true }, ""), true).length === 0, periksa(muat(repoRoot, {}, KARTU)({ ...props, tanpaJudul: true }, ""), true).join("; "));
      const tanpaNama = muat(repoRoot, { primitif: ganti('{...(tanpaJudul ? { "aria-label": s("menunggu.judul"), "data-tanpa-judul": "" } : { "aria-labelledby": "menunggu-anda-judul" })}', "") }, KARTU);
      tolak(c, "the region unnamed (a doctored copy, run)", periksa(tanpaNama(props, "")), /not named by its heading/);
      const berlabel = muat(repoRoot, { primitif: ganti("<BarisTautan href={ke ?? null}>{kata}</BarisTautan>", '<BarisTautan href={ke ?? null}><span aria-label="panah">{kata}</span></BarisTautan>') }, KARTU);
      tolak(c, "a row named by an aria-label of its own (a doctored copy, run)", periksa(berlabel(props, "")), /named by an aria-label/);
      return c.verdict("renders the real card (its source compiled and run in a child process) to rendered markup: the block is one region named by its heading «Menunggu Anda» (or by a label where the page's own line says it) and every row's whole name is its own sentence, the count first, no aria-label of its own; two plants (the region left unnamed, a row given an aria-label) are each red");
    },
  },
];
