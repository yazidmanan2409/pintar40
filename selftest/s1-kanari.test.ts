/**
 * AR-79 · S1 · NO TYPED TEXT IN ANY RESPONSE, POSTED THE WAY A BROWSER POSTS IT, against the running app (Sharon 05:11Z; Bob 05:12Z and 05:55Z; M1-F02's pattern).
 *
 *   S1-C01  a canary typed into a text field and posted so that the server really refuses it (a reviewer's note with a control character; a new
 *           rule without its chapter, the title holding the canary): the refusal is a 303 whose Location carries the code and the NAME of the field
 *           (never the canary), the page it names draws the line by that field (its own id, aria-invalid, an alert), and the canary is in no
 *           Location, no header (set-cookie included), no body of the post, no body or header of the page it redirects to; those pages are not
 *           cacheable. Proves the real posts of those two forms; the other forms' addresses are proved by S1-F01 (executed with a canary in
 *           every field) and their code paths by reading (S1-F01, S1-F02). Plants: the canary put into the redirect, a cookie, the page.
 *           The app's own log is not read here (the harness keeps none apart): that nothing typed is logged is S1-T02 and S1-F01 by reading.
 */
import { randomBytes } from "node:crypto";
import { Checks, type SelfTest } from "./lib";
import { psql } from "./bob26.test";
import { type Komputer } from "./bob29.test";
import { tersusun } from "./konteks-uji";
import { GURU, KADEP, type Dunia, bersihkan, dunia, masuk, muat, soalDi, terbitkan } from "./c1w-layar.test";

/** where the canary is, among the parts of an exchange (named), as text */
export function periksaKanari(bagian: Record<string, string>, kanari: string): string[] {
  return Object.entries(bagian).filter(([, v]) => v.includes(kanari)).map(([k]) => `the canary is in ${k}`);
}
const tajuk = (r: Response) => [...r.headers].map(([k, v]) => `${k}: ${v}`).join("\n") + "\n" + r.headers.getSetCookie().join("\n");
const ke = (r: Response) => (r.headers.get("location") ?? "").replace(/&amp;/g, "&");
function formDengan(html: string, penanda: string, isi: Record<string, string>): Record<string, string> | string {
  const bentuk = tersusun(html).split(/<form\b/).slice(1).map((b) => b.split(/<\/form>/)[0]).filter((b) => b.includes(penanda));
  if (bentuk.length !== 1) return `${bentuk.length} form(s) hold ${penanda}`;
  const out: Record<string, string> = {};
  for (const m of bentuk[0].matchAll(/<input\b[^>]*\btype="hidden"[^>]*>/g)) {
    const nama = /\bname="([^"]*)"/.exec(m[0])?.[1];
    const nilai = (/\bvalue="([^"]*)"/.exec(m[0])?.[1] ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    if (nama) out[nama] = nilai;
  }
  return { ...out, ...isi };
}

export const s1KanariTests: SelfTest[] = [
  {
    id: "S1-C01",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const asal = ctx.appUrl!;
      const tag = randomBytes(3).toString("hex");
      const KANARI = `KANARI${randomBytes(4).toString("hex")}`;
      muat(ctx.repoRoot);
      const d0 = dunia(tag, `S1 kanari ${tag}`);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      try {
        terbitkan(d.course);
        const item = soalDi(d.course, "Pertanyaan awal nomor 1");
        const paket = (q = "") => `/studio/paket/${d.course}${q}`;
        // the note: a control character makes the database refuse it, whatever else the text holds
        const kadep0 = await masuk(asal, KADEP, `MENGELOLA:${d.inst}`);
        if (!c.expect(typeof kadep0 !== "string", String(kadep0))) return c.verdict("");
        const kadep = kadep0 as Komputer;
        const h1 = await (await kadep.halaman(paket(`?pelajaran=1&catatan=${item}:B`))).text();
        const f = formDengan(h1, `data-catatan-form="${item}:B"`, { isi: `${KANARI} \u0001` });
        if (!c.expect(typeof f !== "string", `the note's form: ${f}`)) return c.verdict("");
        const r = await kadep.kirim(paket(), { form: f as Record<string, string> });
        const corpPost = await r.text();
        const lokasi = ke(r);
        c.expect(r.status === 303 && /bidang=isi/.test(lokasi) && /c2=NOTE_TEXT_INVALID/.test(lokasi), `the note's refusal is not the code and the field's name: ${r.status} ${lokasi}`);
        const g = await kadep.halaman(lokasi.replace(asal, ""));
        const halaman = tersusun(await g.text());
        c.expect(/id="catatan-form-[^"]*-isi-galat"/.test(halaman) && /aria-invalid="true"/.test(halaman) && /role="alert"/.test(halaman), "the page does not draw the note's line by its field");
        c.expect(/no-store|private/.test(g.headers.get("cache-control") ?? "") || !/public/.test(g.headers.get("cache-control") ?? ""), "the page after a refusal is cacheable");
        const nyata = periksaKanari({ "the Location": lokasi, "the post's headers": tajuk(r), "the post's body": corpPost, "the page's headers": tajuk(g), "the page's body": halaman }, KANARI);
        c.expect(nyata.length === 0, nyata.join("; "));
        // a new rule without its chapter: the title carries the canary
        const guru0 = await masuk(asal, GURU, `MENGELOLA:${d.inst}`, `MENGAJAR:${d.inst}`);
        if (!c.expect(typeof guru0 !== "string", String(guru0))) return c.verdict("");
        const guru = guru0 as Komputer;
        const hd = await (await guru.halaman("/studio/definisi")).text();
        const fd = formDengan(hd, 'id="definisi-baru"', { judul: `${KANARI}-judul` });
        if (!c.expect(typeof fd !== "string", `the rule's form: ${fd}`)) return c.verdict("");
        const r2 = await guru.kirim("/studio/definisi", { form: fd as Record<string, string> });
        const b2 = await r2.text();
        const l2 = ke(r2);
        c.expect(r2.status === 303 && /bidang=course/.test(l2), `a rule without its chapter is not the code and the field's name: ${r2.status} ${l2}`);
        const g2 = await guru.halaman(l2.replace(asal, ""));
        const h2 = tersusun(await g2.text());
        c.expect(/id="definisi-baru-course-galat"/.test(h2) && /aria-invalid="true"/.test(h2), "the page does not draw the rule's line by its field");
        const nyata2 = periksaKanari({ "the Location": l2, "the post's headers": tajuk(r2), "the post's body": b2, "the page's headers": tajuk(g2), "the page's body": h2 }, KANARI);
        c.expect(nyata2.length === 0, nyata2.join("; "));
        // the control: the check sees a canary wherever it is put
        const kontrol = (bag: Record<string, string>) => periksaKanari(bag, KANARI).length > 0;
        c.expect(kontrol({ a: "x", b: `?isi=${KANARI}` }) && kontrol({ a: `set-cookie: x=${KANARI}` }) && kontrol({ a: `<p>${KANARI}</p>` }) && !kontrol({ a: "bersih" }), "the check does not see a canary in a redirect, a cookie or a page");
        return c.verdict("in the running app: a reviewer's note the database refuses (a control character beside a canary) and a new rule without its chapter (the canary in its title) are each a 303 whose address carries the code and the field's name; the page draws the line by that field (its id, aria-invalid, an alert); the canary is in no address, no header, no cookie and no body of the post or of the page; the control sees a canary in a redirect, a cookie and a page");
      } finally {
        bersihkan();
        psql(`begin; set local session_replication_role = replica; delete from public.catatan_peninjau c where not exists (select 1 from public.items i where i.id = c.item_id); commit;`);
      }
    },
  },
];
