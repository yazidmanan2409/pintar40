/**
 * AR-79 · M1 · THE REOPENING FORM, POSTED THE WAY A BROWSER WITHOUT SCRIPT POSTS IT (L-77, L-88c; Sharon's M1-STEP0-REVIEW and pre-review §5.3 and §5.4), against the running app.
 *
 *   M1-F01  an urlencoded POST to /masuk/buka-kembali/kirim (no script, no multipart): an empty identity, a 255-character identity, an empty message, a message of 9, of 501 and of
 *           spaces only are each a 303 whose Location carries ONLY the field's code (ISIAN_IDENTITAS or ISIAN_PESAN) after the fixed wait (≥ 780 ms) and WITHOUT using the pace; the
 *           page it names is a 200 that draws the line by that field (its own id, the field aria-invalid and described by it, autofocus, one alert, the form novalidate, the
 *           sentence in Daisy's words in both languages) and no top line; an unknown identity answers the same Location, status and body from two addresses as any other; a
 *           second valid post from one address reaches the pace line (TUNGGU) while a refused input after it still says its field's code (the pace is not spent by a refusal).
 *   M1-F02  NO ECHO: what was typed (a token in the identity and one in the message) is in no Location, no header (set-cookie included), no response body of the door, and no body
 *           of the page it redirects to; the redirect and the page are not cacheable; plants: the identity put into the redirect, into a cookie, into the page, each red.
 */
import { Checks, type Context, type SelfTest } from "./lib";
import { ipUji } from "./bob26.test";
import { t, type HleEvent } from "../src/lib/hle";

const PINTU = "/masuk/buka-kembali/kirim";
const HALAMAN = "/masuk/buka-kembali";

async function pos(asal: string, ip: string, isi: Record<string, string>): Promise<{ r: Response; ms: number; body: string }> {
  const mulai = Date.now();
  const r = await fetch(asal + PINTU, {
    method: "POST", redirect: "manual",
    headers: { origin: asal, "sec-fetch-site": "same-origin", "x-real-ip": ip, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(isi).toString(),
  });
  const body = await r.text();
  return { r, ms: Date.now() - mulai, body };
}
const kodeDari = (lokasi: string) => new URL(lokasi, "http://x").searchParams.get("kode");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
const PESAN_SAH = "Saya ingin kembali mengajar, hubungi saya.";

/** the page of one refusal: the line by the field, and nothing else of its kind */
export function periksaHalamanBidang(html: string, bidang: "IDENTITAS" | "PESAN", kalimat: string): string[] {
  const salah: string[] = [];
  const idGaris = bidang === "IDENTITAS" ? "bk-identitas-galat" : "bk-pesan-galat";
  const idMedan = bidang === "IDENTITAS" ? "bk-identitas" : "bk-pesan";
  if (!html.includes(`id="${idGaris}"`)) salah.push(`no line with id ${idGaris}`);
  if (!html.includes(esc(kalimat))) salah.push("Daisy's sentence is not on the page");
  const medan = new RegExp(`<(?:input|textarea)[^>]*id="${idMedan}"[^>]*>`).exec(html)?.[0] ?? "";
  if (!/aria-invalid="true"/.test(medan)) salah.push("the field is not aria-invalid");
  if (!new RegExp(`aria-describedby="[^"]*${idGaris}`).test(medan)) salah.push("the field is not described by its line");
  if (!/autofocus/i.test(medan)) salah.push("the field does not take focus (no autofocus)");
  if ((html.match(/role="alert"/g) ?? []).length !== 1) salah.push(`the page announces ${(html.match(/role="alert"/g) ?? []).length} alert(s), not one`);
  if (!/<form[^>]*\bnovalidate\b/i.test(html)) salah.push("the form is not novalidate");
  return salah;
}

/** nothing typed anywhere: Location, headers, body */
export function periksaTanpaGema(lokasi: string, header: string, body: string, ketik: string[]): string[] {
  const salah: string[] = [];
  for (const k of ketik) {
    if (decodeURIComponent(lokasi).includes(k)) salah.push("a typed value is in the Location");
    if (header.includes(k) || header.includes(encodeURIComponent(k))) salah.push("a typed value is in a header (a cookie included)");
    if (body.includes(k)) salah.push("a typed value is in the body");
  }
  return salah;
}

const kalimat = (kunci: string, locale: "id" | "en") => t(kunci as HleEvent, "public", { locale });
async function ambilHalaman(asal: string, lokasi: string, locale: "id" | "en"): Promise<{ status: number; html: string; header: string }> {
  const r = await fetch(asal + lokasi, { redirect: "manual", headers: { "sec-fetch-dest": "document", cookie: locale === "en" ? "pintar-lang=en" : "" } });
  return { status: r.status, html: await r.text(), header: [...r.headers].map(([k, v]) => `${k}: ${v}`).join("\n") };
}

export const m1FormTests: SelfTest[] = [
  {
    id: "M1-F01",
    requires: ["app", "network", "db"],
    run: async (ctx: Context) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const kasus: Array<[string, Record<string, string>, "IDENTITAS" | "PESAN"]> = [
        ["an empty identity", { identitas: "", pesan: PESAN_SAH }, "IDENTITAS"],
        ["a 255-character identity", { identitas: "a".repeat(255), pesan: PESAN_SAH }, "IDENTITAS"],
        ["an empty message", { identitas: "orang@contoh.test", pesan: "" }, "PESAN"],
        ["a message of 9", { identitas: "orang@contoh.test", pesan: "x".repeat(9) }, "PESAN"],
        ["a message of 501", { identitas: "orang@contoh.test", pesan: "x".repeat(501) }, "PESAN"],
        ["a message of spaces only", { identitas: "orang@contoh.test", pesan: " ".repeat(40) }, "PESAN"],
      ];
      for (const [nama, isi, bidang] of kasus) {
        const { r, ms } = await pos(asal, ipUji(), isi);
        const lokasi = r.headers.get("location") ?? "";
        c.expect(r.status === 303 && kodeDari(lokasi) === `ISIAN_${bidang}` && lokasi === `${HALAMAN}?kode=ISIAN_${bidang}`, `${nama}: ${r.status} ${lokasi}`);
        c.expect(ms >= 780, `${nama}: answered in ${ms} ms, under the fixed wait`);
        const kunci = bidang === "IDENTITAS" ? "buka_kembali.galat.isian_identitas" : "buka_kembali.galat.isian_pesan";
        for (const locale of ["id", "en"] as const) {
          const h = await ambilHalaman(asal, lokasi, locale);
          c.expect(h.status === 200, `${nama} (${locale}): the page answered ${h.status}`);
          const salah = periksaHalamanBidang(h.html, bidang, kalimat(kunci, locale));
          c.expect(salah.length === 0, `${nama} (${locale}): ${salah.join("; ")}`);
        }
      }
      // an unknown identity answers as any other, from two addresses; the same Location, status and body
      const a = await pos(asal, ipUji(), { identitas: `tiada-${Date.now()}@local.invalid`, pesan: PESAN_SAH });
      let ipB = ipUji(); const ipA = ipUji(); while (ipB === ipA) ipB = ipUji();
      const b = await pos(asal, ipB, { identitas: "ZZZZ ZZZ7", pesan: PESAN_SAH });
      c.expect(a.r.status === b.r.status && a.r.headers.get("location") === b.r.headers.get("location") && a.body === b.body && /hasil=terkirim/.test(a.r.headers.get("location") ?? ""),
        `an unknown e-mail and an unknown PINTAR ID answer differently: ${a.r.status} ${a.r.headers.get("location")} / ${b.r.status} ${b.r.headers.get("location")}`);
      // the pace: from one address a second valid post waits, and a refusal after it still says its own code (the pace is not spent by a refusal)
      const ip = ipUji();
      const p1 = await pos(asal, ip, { identitas: `tiada-satu-${Date.now()}@local.invalid`, pesan: PESAN_SAH });
      const p2 = await pos(asal, ip, { identitas: `tiada-dua-${Date.now()}@local.invalid`, pesan: PESAN_SAH });
      const p3 = await pos(asal, ip, { identitas: "", pesan: PESAN_SAH });
      c.expect(/hasil=terkirim/.test(p1.r.headers.get("location") ?? ""), `the first valid post: ${p1.r.headers.get("location")}`);
      c.expect(kodeDari(p2.r.headers.get("location") ?? "") === "TUNGGU", `the second valid post from one address is not paced: ${p2.r.headers.get("location")}`);
      c.expect(kodeDari(p3.r.headers.get("location") ?? "") === "ISIAN_IDENTITAS", `a refused input from a paced address does not say its field's code: ${p3.r.headers.get("location")}`);
      // plants of the page predicate: each defect turns it red
      const baik = (await ambilHalaman(asal, `${HALAMAN}?kode=ISIAN_PESAN`, "id")).html;
      const sam = kalimat("buka_kembali.galat.isian_pesan", "id");
      for (const [kata, ubah] of [
        ["no line", (h: string) => h.replace('id="bk-pesan-galat"', 'id="lain"')],
        ["the field not invalid", (h: string) => h.replace('aria-invalid="true"', "")],
        ["no autofocus", (h: string) => h.replace(/autofocus=""/i, "")],
        ["the form not novalidate", (h: string) => h.replace(/novalidate=""/i, "")],
      ] as const) c.expect(periksaHalamanBidang(ubah(baik), "PESAN", sam).length > 0, `plant not caught: ${kata}`);
      return c.verdict("an urlencoded post, as a browser without script sends it, answers each of six refusals (an empty and a 255-character identity, an empty message, 9, 501 and spaces only) with a 303 whose Location carries only the field's code after the fixed wait, without using the pace; the page draws the line by that field in both languages (its own id, aria-invalid, described by it, autofocus, one alert, novalidate, Daisy's sentence); an unknown e-mail and an unknown PINTAR ID answer identically; a second valid post from one address reaches the pace line and a refusal after it still says its field; four plants of the page are each red");
    },
  },
  {
    id: "M1-F02",
    requires: ["app", "network", "db"],
    run: async (ctx: Context) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const sidik = `ECHO${Date.now()}`;
      const ketik = [`${sidik}-identitas@local.invalid`, `${sidik} pesan yang cukup panjang`];
      const kasus: Array<[string, Record<string, string>]> = [
        ["a valid post", { identitas: ketik[0]!, pesan: ketik[1]! }],
        ["a refused identity", { identitas: `${"a".repeat(255)}${ketik[0]}`, pesan: ketik[1]! }],
        ["a refused message", { identitas: ketik[0]!, pesan: `${sidik} pendek` }],
      ];
      const ketikSemua = [sidik];
      for (const [nama, isi] of kasus) {
        const { r, body } = await pos(asal, ipUji(), isi);
        const lokasi = r.headers.get("location") ?? "";
        const header = [...r.headers].map(([k, v]) => `${k}: ${v}`).join("\n");
        const salah = periksaTanpaGema(lokasi, header, body, ketikSemua);
        c.expect(salah.length === 0, `${nama}: the door echoes what was typed: ${salah.join("; ")}`);
        c.expect(!/\bpublic\b|max-age=[1-9]/i.test(r.headers.get("cache-control") ?? ""), `${nama}: the door's answer is cacheable (${r.headers.get("cache-control")})`);
        if (lokasi) {
          const h = await ambilHalaman(asal, lokasi, "id");
          const s2 = periksaTanpaGema("", h.header, h.html, ketikSemua);
          c.expect(s2.length === 0, `${nama}: the page it redirects to echoes what was typed: ${s2.join("; ")}`);
          c.expect(/no-store|no-cache|private/i.test(h.header.toLowerCase().split("\n").find((l) => l.startsWith("cache-control")) ?? ""), `${nama}: the page is cacheable (${h.header.split("\n").find((l) => l.toLowerCase().startsWith("cache-control"))})`);
        }
      }
      // plants: the identity put into the redirect, into a cookie, into the page
      c.expect(periksaTanpaGema(`${HALAMAN}?kode=ISIAN_PESAN&identitas=${encodeURIComponent(ketik[0]!)}`, "", "", ketikSemua).length > 0, "plant not caught: the identity in the redirect");
      c.expect(periksaTanpaGema(HALAMAN, `set-cookie: bk=${encodeURIComponent(sidik)}; Path=/`, "", ketikSemua).length > 0, "plant not caught: the identity in a cookie");
      c.expect(periksaTanpaGema(HALAMAN, "", `<input value="${sidik}">`, ketikSemua).length > 0, "plant not caught: the identity in the page");
      return c.verdict("what was typed (a token in the identity and in the message) is in no Location, no header (set-cookie included) and no body of the door's answer, and no header or body of the page it redirects to, for a valid post and for each field's refusal; the door's answer and the page are not cacheable; three plants (the identity in the redirect, in a cookie, in the page) are each red");
    },
  },
];
