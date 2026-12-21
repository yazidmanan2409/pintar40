/**
 * AR-79 · S3a · THE THREE READERS ON EVERY PAGE S3a TOUCHES (spec docs/post-4.1/S3A-SPEC.md S3A-U05; Bob's ruling and the render walk of 18 Dec on main c55a937a8).
 * The twelve pages under /mengajar are the class's educator's: the door of each is the educator guard (ajar.kelas), read BEFORE any data. Three readers, each in ID and EN:
 *   (i)   the class's educator: 200, the page as today
 *   (ii)  a head of department of the same school with NO educator grant, asking in the Mengelola context: the answer for a nonexistent id, byte for byte apart from the typed id
 *   (iii) the same head of department given the educator grant on that class: the educator's page in the Mengajar context; in the Mengelola context the answer of (ii), never a silent switch
 * The route test reads the STREAMED content (tersusun), not the loading shell. Committed test-only first: it describes today's behaviour, and each plant shows it can fail.
 *
 *   S3A-U05s  every page opens with the educator guard before it reads any data (source), plants: a read before the guard, no guard
 *   S3A-U05   the three readers on the twelve pages, in the running app, ID and EN
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { Checks, type SelfTest } from "./lib";
import { psql, lit } from "./bob26.test";
import { masuk, teks, GURU, dunia, bersihkan, muat, type Dunia } from "./a1-layar.test";
import { tersusun } from "./konteks-uji";
import type { Komputer } from "./bob29.test";

const KADEP = { identitas: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** the eleven class pages; the Mengajar home has no class id and is read by the context guard alone */
export const HALAMAN_KELAS = [
  "", "/bukti", "/langkah", "/murid/{orang}", "/siapa?penugasan={aa}", "/siapkan", "/soal?penugasan={aa}", "/uji-cepat", "/uji-cepat/hasil?penugasan={aa}", "/ulang?penugasan={aa}", "/umpan-balik",
] as const;
export const HALAMAN_SEMUA = ["/mengajar", ...HALAMAN_KELAS.map((x) => `/mengajar/{kelas}${x}`)];

/** a page's door: the educator guard (ajar.kelas) comes BEFORE any other read of data on the page */
export function periksaPintu(nama: string, src: string): string[] {
  const kode = src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const pintu = kode.search(/\bajar\.kelas\(|\bkelasKonteks\(/);
  if (pintu < 0) return [`source: S3A-U05s: ${nama}: the page has no educator guard (ajar.kelas)`];
  const baca2 = kode.search(/\bajar\.(?!kelas\()\w+\(|\bub\.\w+\(|\bsupabaseServer\(\)|\bmenungguSaya\(\)|\btempatSaya\(\)|\bpm\.\w+\(/);
  return baca2 >= 0 && baca2 < pintu ? [`source: S3A-U05s: ${nama}: the page reads data before the educator guard`] : [];
}

type Jawaban = { status: number; kepala: string; teks: string; isi: string };
/** the page a reader gets, ids typed or held by the test masked, the streamed content resolved */
export async function ambilHalaman(k: Komputer, path: string, locale: "id" | "en", topeng: string[]): Promise<Jawaban> {
  k.kue.set("pintar-lang", locale);
  const r = await k.halaman(path);
  const body = await r.text();
  // the signed-in person's own name and initials are the chrome of the reader, not of the page
  const mask = (s: string) => topeng.reduce((a, id) => (id ? a.split(id).join("<id>").split(encodeURIComponent(id)).join("<id>") : a), s)
    .replace(/Guru Siklus \(sintetis\)|Kaprodi Siklus \(sintetis\)/g, "<nama>").replace(/Masuk sebagai [A-Z]{2} <nama>|Signed in as [A-Z]{2} <nama>/g, "Masuk sebagai <nama>");
  const kepala = ["content-type", "cache-control", "location"].map((h) => `${h}=${mask(r.headers.get(h) ?? "")}`).join(";");
  const penuh = tersusun(body).replace(/<script\b[\s\S]*?<\/script>/g, "");
  // the class switcher and the waiting list are the READER'S own (the classes they teach, what waits on them), so a person with one grant and a person with several differ there by design
  const sendiri = (h: string) => h.replace(/<div class="pin-switch"[\s\S]*?<\/div>/g, "").replace(/<section class="pin-sec pin-noprint" data-menunggu-anda[\s\S]*?<\/section>/g, "").replace(/<p class="pin-empty" data-menunggu-kosong[^>]*>[\s\S]*?<\/p>/g, "");
  const isi = /<main\b[\s\S]*?<\/main>/.exec(sendiri(penuh))?.[0] ?? sendiri(penuh);
  return { status: r.status, kepala, teks: mask(teks(penuh)).replace(/\s+/g, " ").trim(), isi: mask(teks(isi)).replace(/\s+/g, " ").trim() };
}

/** (ii) and (iii)-in-Mengelola: the same answer for a real class the reader may not open as for one that does not exist */
export function periksaSamaDenganTiada(rute: string, nama: string, a: Jawaban, tiada: Jawaban): string[] {
  const m: string[] = [];
  if (a.status >= 500) m.push(`route: S3A-U05: ${rute}: ${nama}: a server error (${a.status})`);
  if (a.status !== tiada.status) m.push(`route: S3A-U05: ${rute}: ${nama}: answers ${a.status}, a nonexistent id answers ${tiada.status}`);
  if (a.kepala !== tiada.kepala) m.push(`route: S3A-U05: ${rute}: ${nama}: other headers than a nonexistent id: ${a.kepala} against ${tiada.kepala}`);
  if (a.teks !== tiada.teks) m.push(`route: S3A-U05: ${rute}: ${nama}: another page than a nonexistent id`);
  if (/\b\d+\s*(murid|peserta|students|participants)\b|kurang dari|fewer than|perlu \d|Sekarang \d|needed \d/i.test(a.teks)) m.push(`route: S3A-U05: ${rute}: ${nama}: draws a figure or a cause`);
  return m;
}

/** (i) and (iii)-in-Mengajar: the educator's page, 200, and the same main content for both (only the signed-in name in the chrome differs) */
export function periksaPengajar(rute: string, nama: string, a: Jawaban, ref: Jawaban | null, namaKelas: string, perluNama: boolean): string[] {
  const m: string[] = [];
  if (a.status !== 200) m.push(`route: S3A-U05: ${rute}: ${nama}: answers ${a.status}, not 200`);
  if (perluNama && !a.isi.includes(namaKelas)) m.push(`route: S3A-U05: ${rute}: ${nama}: the page does not name the class`);
  if (ref && a.isi !== ref.isi) {
    let i = 0; while (i < a.isi.length && a.isi[i] === ref.isi[i]) i++;
    m.push(`route: S3A-U05: ${rute}: ${nama}: another main content than the class's educator gets, from character ${i}: «${a.isi.slice(Math.max(0, i - 120), i + 260)}» against «${ref.isi.slice(Math.max(0, i - 120), i + 260)}»`);
  }
  return m;
}

export const s3aRuteTests: SelfTest[] = [
  {
    id: "S3A-U05s", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas = HALAMAN_KELAS.map((x) => `src/app/mengajar/[kelas]${x.replace(/[?].*$/, "").replace("{orang}", "[orang]")}/page.tsx`);
      for (const f of berkas) { const g = periksaPintu(f, baca(repoRoot, f)); c.expect(g.length === 0, g.join(" | ")); }
      // plants on one page: a read before the guard; the guard gone
      const f = "src/app/mengajar/[kelas]/siapa/page.tsx", src = baca(repoRoot, f);
      const di = src.search(/\bajar\.kelas\(/);
      tolak(c, "a read before the guard", periksaPintu(f, src.slice(0, di) + "await ajar.faktaKelas(id);\n" + src.slice(di)), /reads data before the educator guard/);
      tolak(c, "no guard", periksaPintu(f, src.replace(/\bajar\.kelas\(/g, "ajar.tidak(")), /no educator guard/);
      // plants on the route checkers: each wrong answer a reader could be given is red
      const J = (o: Partial<Jawaban> = {}): Jawaban => ({ status: 307, kepala: "content-type=;cache-control=private;location=/?untuk=MENGAJAR&lanjut=%2Fmengajar%2F<id>", teks: "Mengajar · PINTAR", isi: "Mengajar · PINTAR", ...o });
      c.expect(periksaSamaDenganTiada("/x", "ok", J(), J()).length === 0, "the same answer is flagged");
      tolak(c, "a leader served the educator's page (200)", periksaSamaDenganTiada("/x", "p", J({ status: 200, teks: "Kelas 7A Murid 30" }), J()), /answers 200/);
      tolak(c, "a leader served another text with the same status", periksaSamaDenganTiada("/x", "p", J({ teks: "Kelas 7A" }), J()), /another page than a nonexistent id/);
      tolak(c, "a leader served other headers", periksaSamaDenganTiada("/x", "p", J({ kepala: "content-type=;cache-control=public;location=" }), J()), /other headers/);
      tolak(c, "a count beside a withheld figure for a leader", periksaSamaDenganTiada("/x", "p", J({ teks: "Sekarang 3 murid; perlu 5." }), J({ teks: "Sekarang 3 murid; perlu 5." })), /figure or a cause/);
      tolak(c, "a server error", periksaSamaDenganTiada("/x", "p", J({ status: 500 }), J({ status: 500 })), /server error/);
      const P = (o: Partial<Jawaban> = {}): Jawaban => ({ status: 200, kepala: "", teks: "Kelas 7A", isi: "Kelas 7A Bukti", ...o });
      c.expect(periksaPengajar("/x", "ok", P(), P(), "Kelas 7A", true).length === 0, "the educator's page is flagged");
      tolak(c, "the both-roles reader refused in the Mengajar context", periksaPengajar("/x", "b", P({ status: 307 }), P(), "Kelas 7A", true), /not 200/);
      tolak(c, "the both-roles reader given another main content (the leader's view)", periksaPengajar("/x", "b", P({ isi: "Kelas 7A Per kelas" }), P(), "Kelas 7A", true), /another main content/);
      tolak(c, "a page that does not name the class", periksaPengajar("/x", "b", P({ isi: "Bukti" }), null, "Kelas 7A", true), /does not name the class/);
      return c.verdict("reads the source of the eleven class pages under src/app/mengajar/[kelas]: each opens with the educator guard (ajar.kelas) before it reads any data (a class id read, a school read, the waiting list); plants: a read placed before the guard, the guard removed, and each wrong answer the route test could be given (a leader served the educator's page, another text, other headers, a count or cause, a server error, the both-roles reader refused or given another main content) are each red");
    },
  },
  {
    id: "S3A-U05", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      const hilang = `a2b5f000-0000-4000-8000-${randomBytes(6).toString("hex")}`;
      const orang = d.murid.belum.pid;
      const namaKelas = psql(`select name from public.org_nodes where id = ${lit(d.kelas)}`);
      const jejak: string[] = [];
      try {
        const guru0 = await masuk(ctx.appUrl!, GURU, `MENGAJAR:${d.inst}`);
        const kadep0 = await masuk(ctx.appUrl!, KADEP, `MENGELOLA:${d.inst}`);
        if (!c.expect(typeof guru0 !== "string" && typeof kadep0 !== "string", `${String(guru0)} ${String(kadep0)}`)) return c.verdict("");
        const [guru, kadep] = [guru0 as Komputer, kadep0 as Komputer];
        const rute = (templat: string, id: string) => templat.replace("{kelas}", encodeURIComponent(id)).replace("{orang}", orang).replace("{aa}", d.pre);
        const topeng = [d.kelas, hilang];
        // the head of department made the class's educator too (a synthetic row, written as the cycle's own seed writes them)
        psql(`do $$ declare p uuid; begin perform set_config('app.seed_intent','synthetic',true);
          select a.person_id into p from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(KADEP.identitas)};
          insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until) values (p, 'EDUCATOR', ${lit(d.kelas)}, ${lit(d.inst)}, now() - interval '1 day', now() + interval '365 days'); end $$;`);
        const kedua0 = await masuk(ctx.appUrl!, KADEP, `MENGAJAR:${d.inst}`);
        const kedua1 = await masuk(ctx.appUrl!, KADEP, `MENGELOLA:${d.inst}`);
        if (!c.expect(typeof kedua0 !== "string" && typeof kedua1 !== "string", `${String(kedua0)} ${String(kedua1)}`)) return c.verdict("");
        const [sebagaiGuru2, sebagaiPemimpin2] = [kedua0 as Komputer, kedua1 as Komputer];
        for (const bahasa of ["id", "en"] as const) {
          for (const t of HALAMAN_SEMUA) {
            const punyaKelas = t.includes("{kelas}");
            const nama = `${t}`;
            // the pages that name the class in their own text; the home lists each reader's own classes, so it is held to 200 alone
            const namaKelasDiTeks = punyaKelas && !/\/(uji-cepat\/hasil|ulang|umpan-balik)/.test(t);
            const g = await ambilHalaman(guru, rute(t, d.kelas), bahasa, topeng);
            for (const x of periksaPengajar(`${nama} (${bahasa})`, "(i) the class's educator", g, null, namaKelas, namaKelasDiTeks)) c.expect(false, x);
            const p2 = await ambilHalaman(sebagaiGuru2, rute(t, d.kelas), bahasa, topeng);
            for (const x of periksaPengajar(`${nama} (${bahasa})`, "(iii) both roles, Mengajar context", p2, punyaKelas ? g : null, namaKelas, namaKelasDiTeks)) c.expect(false, x);
            jejak.push(`${bahasa} ${nama}: educator ${g.status} / both-in-Mengajar ${p2.status}`);
            if (punyaKelas) {
              const a = await ambilHalaman(kadep, rute(t, d.kelas), bahasa, topeng);
              const tiada = await ambilHalaman(kadep, rute(t, hilang), bahasa, topeng);
              for (const x of periksaSamaDenganTiada(`${nama} (${bahasa})`, "(ii) a leader with no educator grant", a, tiada)) c.expect(false, x);
              const b = await ambilHalaman(sebagaiPemimpin2, rute(t, d.kelas), bahasa, topeng);
              const tiada2 = await ambilHalaman(sebagaiPemimpin2, rute(t, hilang), bahasa, topeng);
              for (const x of periksaSamaDenganTiada(`${nama} (${bahasa})`, "(iii) both roles, Mengelola context", b, tiada2)) c.expect(false, x);
              jejak.push(`${bahasa} ${nama}: leader ${a.status} (${a.kepala.split(";")[2]}) / nonexistent ${tiada.status}`);
            }
          }
        }
      } finally {
        if (process.env.S3A_JEJAK) writeFileSync(process.env.S3A_JEJAK, jejak.join("\n") + "\n");
        bersihkan();
      }
      return c.verdict("in the running app, in a school of its own with a class, learners and open assessments, on the twelve pages under /mengajar (the home and eleven class pages) in ID and EN, reading the streamed content: (i) the class's educator gets 200 and the page names the class; (ii) a head of department of the same school with no educator grant, asking in the Mengelola context, gets the answer for a nonexistent id (same status, same headers, same text apart from the typed id, no figure or cause); (iii) the same person given the educator grant gets the educator's page (the same main content) in the Mengajar context, and in the Mengelola context the answer of (ii)");
    },
  },
];
