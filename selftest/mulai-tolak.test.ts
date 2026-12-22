/**
 * AR-79 · A REFUSED «Mulai» IS SAID, NEVER AN ERROR PAGE (Sharon, MULAI-REFUSAL-UNIT-SPEC.md, top section; Daisy,
 * ARMULAI-KATA.md §5; owner 22 Dec: option A, an accepted exception to the named-refusal requirement for 4.1).
 *
 * Every case draws the learner's own «Mulai» in the running app, changes the state, presses THAT drawn form through the
 * real route as a browser without script does, FOLLOWS the answer, and reads what the learner sees; no new sitting.
 * A reason is named only where the learner's own reads show the assignment is theirs; every other refused press gets one
 * neutral line, the same whoever asks and whatever the id. The words are Daisy's, written here as she gave them.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { Checks, type Context, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { tersusun } from "./konteks-uji";
import { dunia, bersihkan, muat, masuk, mulai, sebagai, sebagaiEmail, rapi, muridUji, GURU, type Dunia } from "./a1-layar.test";
import type { Komputer } from "./bob29.test";
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { pesertaUji, guruPeserta, type PesertaUji } from "./s3b-dunia";

export const KATA = {
  jadwal: "Asesmen ini tidak sedang dibuka.",
  habis: "Kesempatan untuk asesmen ini sudah terpakai semua.",
  berakhir: "Keikutsertaan dalam asesmen ini sudah berakhir.",
  ditarik: "Materi ini sudah ditarik, jadi asesmen ini tidak dapat dimulai.",
  lain: "Tidak ada asesmen yang dapat dimulai di sini.",
  arti: "Jika ini keliru, tanyakan kepada guru Anda.",
  kembali: "Kembali ke Belajar",
} as const;
const ADMIN = "siklus-admin@synthetic.pintar.test";

// ------------------------------------------------------------------ the page as a learner's browser reads it
type Halaman = { status: number; path: string; h: string };
const teks = (h: string) => h.replace(/<!-- -->/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
/** GET as the browser does, through a redirect by status or by the streamed page's own. */
export async function baca(k: Komputer, jalur: string): Promise<Halaman> {
  let path = jalur;
  for (let i = 0; i < 4; i++) {
    const r = await k.halaman(path);
    const ke = r.headers.get("location");
    if (ke && r.status >= 300 && r.status < 400) { const u = new URL(ke, "http://x"); path = u.pathname + u.search; continue; }
    const mentah = await r.text();
    const alih = /NEXT_REDIRECT;[a-z]+;([^;"\\]+)/.exec(mentah)?.[1];
    if (alih) { path = alih; continue; }
    return { status: r.status, path, h: tersusun(rapi(mentah)) };
  }
  return { status: 0, path, h: "" };
}
export const tidakDitemukan = (p: Halaman) => /NEXT_HTTP_ERROR_FALLBACK;404/.test(p.h);
export const utama = (p: Halaman) => teks(/<main\b[\s\S]*<\/main>/.exec(p.h)?.[0] ?? "");
/** The refusal screen's three parts: the heading, the second line (or none), the way back. */
export function penolakan(p: Halaman): { judul: string; arti: string | null; ke: string; label: string } | null {
  const s = /<section class="pin-refusal">([\s\S]*?)<\/section>/.exec(p.h)?.[1];
  if (!s) return null;
  const a = [...s.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].find((m) => /pin-btn/.test(m[1]));
  const arti = /<p class="pin-intro">([\s\S]*?)<\/p>/.exec(s)?.[1];
  return { judul: teks(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(s)?.[1] ?? ""), arti: arti === undefined ? null : teks(arti), ke: /href="([^"]*)"/.exec(a?.[1] ?? "")?.[1] ?? "", label: teks(a?.[2] ?? "") };
}

// ------------------------------------------------------------------ «Mulai», drawn and then pressed
export type Tombol = { path: string; isian: [string, string][] } | null;
export async function gambar(k: Komputer, path: string): Promise<Tombol> {
  const p = await baca(k, path);
  const form = [...p.h.matchAll(/<form\b[\s\S]*?<\/form>/g)].map((m) => m[0]).find((f) => f.includes('name="penugasan"'));
  if (!form) return null;
  const isian = [...form.matchAll(/<input\b[^>]*>/g)].map((m) => [/\bname="([^"]*)"/.exec(m[0])?.[1] ?? "", /\bvalue="([^"]*)"/.exec(m[0])?.[1] ?? ""] as [string, string]).filter(([n]) => n !== "");
  return { path, isian };
}
/** The press of that drawn form; `ganti` alters a hidden field only where a case says so. Then the answer, followed. */
export async function tekan(ctx: Context, k: Komputer, t: Tombol, ganti: Record<string, string> = {}, ke?: string): Promise<{ status: number; arah: string; halaman: Halaman }> {
  const fd = new FormData();
  for (const [n, v] of t!.isian) fd.set(n, ganti[n] ?? v);
  const cookie = [...k.kue].map(([a, b]) => `${a}=${b}`).join("; ");
  const r = await fetch(`${ctx.appUrl}${ke ?? t!.path}`, { method: "POST", body: fd, redirect: "manual", headers: { cookie, origin: ctx.appUrl!, "x-real-ip": k.ip } });
  for (const c of r.headers.getSetCookie()) { const [p] = c.split(";"); const i = p.indexOf("="); k.kue.set(p.slice(0, i).trim(), p.slice(i + 1)); }
  const lok = r.headers.get("location") ?? "";
  const u = new URL(lok || "/", "http://x");
  const arah = lok ? decodeURIComponent(u.pathname + u.search) : "";
  return { status: r.status, arah, halaman: lok ? await baca(k, u.pathname + u.search) : { status: r.status, path: "", h: "" } };
}

// ------------------------------------------------------------------ what every refused press must be
const sesiAda = (aa: string) => psql(`select count(*) from public.assessment_sessions where assessment_assignment_id = ${lit(aa)}`);
function bernama(c: Checks, nama: string, r: Awaited<ReturnType<typeof tekan>>, judul: string, arti: string | null, ke: string): void {
  const p = penolakan(r.halaman);
  c.expect(r.status === 303 && r.halaman.status === 200, `${nama}: «Mulai» answered ${r.status}, then ${r.halaman.status}: never an error page`);
  c.expect(p?.judul === judul, `${nama}: the learner reads «${p?.judul ?? utama(r.halaman).slice(0, 90)}», not «${judul}»`);
  c.expect(p?.arti === arti, `${nama}: the second line is «${p?.arti}», not «${arti}»`);
  c.expect(p?.ke === ke, `${nama}: the way back goes to «${p?.ke}», not «${ke}»`);
}
/** The one neutral answer: its line, no second line, «Kembali ke Belajar» to /belajar. */
function netral(c: Checks, nama: string, r: Awaited<ReturnType<typeof tekan>>): void {
  bernama(c, nama, r, KATA.lain, null, "/belajar");
  c.expect(penolakan(r.halaman)?.label === KATA.kembali, `${nama}: the way back reads «${penolakan(r.halaman)?.label}», not «${KATA.kembali}»`);
}
const tanpaSesiBaru = (c: Checks, nama: string, aa: string, sebelum: string) => c.expect(sesiAda(aa) === sebelum, `${nama}: a sitting was made by a refused start (${sebelum} → ${sesiAda(aa)})`);

// ------------------------------------------------------------------ the states, made by the product's own functions
const jadwal = (la: string, dari: string, sampai: string) => sebagaiEmail(ADMIN, `select public.ubah_jadwal_penugasan(${lit(la)}, now() ${dari}, now() ${sampai}, 'uji coba Mulai yang basi')`);
/** An Uji Cepat opened to the class by its teacher; the assignment's id. */
function ujiCepat(d: Dunia, kelas = d.kelas): string {
  const modul = psql(`select x.module_id from public.assessment_assignments a join public.assessment_definitions x on x.id = a.assessment_definition_id where a.id = ${lit(d.pre)}`);
  const o = sebagaiEmail(GURU.identitas, `select 'Q=' || (public.launch_quick_assessment(${lit(kelas)}::uuid, ${lit(modul)}::uuid, 3, 15))::text`);
  return /Q=\([0-9a-f-]{36},([0-9a-f-]{36})\)/.exec(o)?.[1] ?? "";
}
/** The learner sits it elsewhere (another tab, another browser) and hands it in, through the product's own functions. */
function dudukDiTempatLain(uid: string, aa: string): void {
  const s = mulai(uid, aa, 3);
  sebagai(uid, `select public.finish_my_session(${lit(s)}, null)`);
}
/** TIME PASSING, by one plain UPDATE (no replica role, no bypass): no product function closes an Uji Cepat before its minutes
 *  end, so its closing time is moved into the past, on the test's own assignment only (the Chief Architect and Sharon, 22 Dec). */
const tutupWaktuCepat = (aa: string) => psql(`update public.assessment_assignments set closes_at = opens_at + interval '1 millisecond' where id = ${lit(aa)}`);

const bersama = async (ctx: Context, c: Checks, isi: (d: Dunia, murid: Komputer, tag: string) => Promise<void>) => {
  const tag = randomBytes(3).toString("hex");
  muat(ctx.repoRoot);
  const d0 = dunia(tag);
  if (!c.expect(typeof d0 !== "string", String(d0))) return;
  try {
    const m = await masuk(ctx.appUrl!, muridUji(tag), "BELAJAR");
    if (!c.expect(typeof m !== "string", String(m))) return;
    await isi(d0 as Dunia, m as Komputer, tag);
  } finally {
    bersihkan();
  }
};

// ------------------------------------------------------------------ the database's own `may_start_assessment`, as a freshly migrated database holds it
const MD5_MAY_START = "aab94e66fb89655d9abcf88ecc56792a";
const md5MayStart = () => psql("select md5(pg_get_functiondef('public.may_start_assessment(uuid)'::regprocedure))");
/** NOT a product path: the one accepted exception (no product function can produce a reason that does not exist, or a fault). */
const gantiMayStart = (badan: string) => psql(`create or replace function public.may_start_assessment(p_assessment_assignment uuid) returns table(ok boolean, reason text)
  language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$ begin ${badan} end $f$`);
const jejak: string[] = [];
const catat = (baris: string) => { jejak.push(baris); if (process.env.MULAI_JEJAK) writeFileSync(process.env.MULAI_JEJAK, jejak.join("\n") + "\n"); };

export const mulaiTolakTests: SelfTest[] = [
  {
    id: "MULAI-U01",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      await bersama(ctx, c, async (d, k) => {
        const u = d.murid.masuk.uid;
        const jalur = `/belajar/${d.la}/pemetaan`;
        // (1) not open: the school's «Ubah jadwal» while the learner stands on the screen: the reason, by name
        let t = await gambar(k, jalur);
        if (!c.expect(t !== null, "Pemetaan Awal draws no «Mulai»")) return;
        jadwal(d.la, "+ interval '2 days'", "+ interval '3 days'");
        let s = sesiAda(d.pre);
        bernama(c, "schedule moved", await tekan(ctx, k, t), KATA.jadwal, KATA.arti, `/belajar/${d.la}`);
        tanpaSesiBaru(c, "schedule moved", d.pre, s);
        jadwal(d.la, "- interval '1 day'", "+ interval '30 days'");
        // a direct visit is unchanged: after the state is restored «Mulai» is drawn again, without the flag
        c.expect((await gambar(k, jalur)) !== null, "a direct visit no longer draws «Mulai» after the schedule was restored");
        // the address the refused press led to, read again now that a start is allowed: the answer only names, it never draws «Mulai»
        const lagi = `${jalur}?mulai=ditolak`;
        c.expect(penolakan(await baca(k, lagi))?.judul === KATA.lain && (await gambar(k, lagi)) === null, "after a refused press «Mulai» is drawn again once a start is allowed");
        // (2) the only attempt used in another tab: the product's own next page, no refusal line (accepted case D)
        t = await gambar(k, jalur);
        dudukDiTempatLain(u, d.pre);
        s = sesiAda(d.pre);
        const r = await tekan(ctx, k, t);
        c.expect(r.status === 303 && r.halaman.status === 200 && r.halaman.path === `/belajar/${d.la}/peta` && penolakan(r.halaman) === null,
          `attempt used: the learner should land on the reading map, got ${r.status} → ${r.halaman.status} ${r.halaman.path} «${utama(r.halaman).slice(0, 80)}»`);
        tanpaSesiBaru(c, "attempt used", d.pre, s);
        // (3) the teacher ends the assignment while the learner stands on the screen: the neutral line (accepted case B)
        const tp = await gambar(k, `/belajar/${d.la}/penguasaan`);
        if (!c.expect(tp !== null, "Uji Penguasaan draws no «Mulai»")) return;
        sebagaiEmail(ADMIN, `select public.akhiri_penugasan(${lit(d.la)}, 'ENDED', 'uji coba Mulai yang basi', true)`);
        s = sesiAda(d.post);
        netral(c, "assignment ended", await tekan(ctx, k, tp));
        tanpaSesiBaru(c, "assignment ended", d.post, s);
      });
      return c.verdict("on the cycle's two screens, a press after «Ubah jadwal» names «not open»; after the attempt was used elsewhere the learner lands on the reading map; after «Akhiri penugasan» the neutral line with the way back; no press is an error page and none makes a sitting");
    },
  },
  {
    id: "MULAI-U02",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      await bersama(ctx, c, async (d, k) => {
        const u = d.murid.masuk.uid;
        const gambarCepat = async (nama: string) => {
          const q = ujiCepat(d);
          if (!c.expect(q !== "", `${nama}: no Uji Cepat could be launched`)) return null;
          const t = await gambar(k, `/belajar/asesmen/${q}`);
          return c.expect(t !== null, `${nama}: the Uji Cepat draws no «Mulai»`) ? { q, t } : null;
        };
        // (1) sat in another tab, then pressed: theirs by their own sitting, so the reason is named
        let g = await gambarCepat("attempt used"); if (!g) return;
        dudukDiTempatLain(u, g.q);
        let s = sesiAda(g.q);
        bernama(c, "attempt used", await tekan(ctx, k, g.t), KATA.habis, KATA.arti, "/belajar");
        tanpaSesiBaru(c, "attempt used", g.q, s);
        // and a direct visit of that finished one is unchanged: not found
        c.expect(tidakDitemukan(await baca(k, `/belajar/asesmen/${g.q}`)), "a direct visit of a finished Uji Cepat no longer answers «not found»");
        // (2) sat in another tab, then closed: theirs, so «not open» is named
        g = await gambarCepat("closed after sitting"); if (!g) return;
        dudukDiTempatLain(u, g.q);
        tutupWaktuCepat(g.q);
        s = sesiAda(g.q);
        bernama(c, "closed after sitting", await tekan(ctx, k, g.t), KATA.jadwal, KATA.arti, "/belajar");
        tanpaSesiBaru(c, "closed after sitting", g.q, s);
        // (3) closed and never sat: nothing of theirs shows it, so the neutral line (accepted case A)
        g = await gambarCepat("closed, never sat"); if (!g) return;
        tutupWaktuCepat(g.q);
        s = sesiAda(g.q);
        netral(c, "closed, never sat", await tekan(ctx, k, g.t));
        tanpaSesiBaru(c, "closed, never sat", g.q, s);
        // (4) an id no assignment has, the drawn form's own way back pointing at that same address
        g = await gambarCepat("unknown id"); if (!g) return;
        const asing = randomUUID();
        netral(c, "unknown id", await tekan(ctx, k, g.t, { penugasan: asing, kembali: `/belajar/asesmen/${asing}` }));
      });
      return c.verdict("on the standalone screen a press is named only where the learner holds a sitting of their own (attempt used; closed after sitting); never sat, or an unknown id, reads the neutral line; a direct visit is unchanged");
    },
  },
  {
    id: "MULAI-U03",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      await bersama(ctx, c, async (d, k, tag) => {
        // a staff reader whom row security shows the learner's sitting: the participant, who teaches the learner's Kelas
        const p0 = pesertaUji(d, tag);
        if (!c.expect(typeof p0 !== "string", String(p0))) return;
        const p = p0 as PesertaUji;
        const s0 = await masuk(ctx.appUrl!, guruPeserta(tag), "BELAJAR");
        if (!c.expect(typeof s0 !== "string", String(s0))) return;
        const staf = s0 as Komputer;
        const q = ujiCepat(d), tutup = ujiCepat(d);
        if (!c.expect(q !== "" && tutup !== "", "no Uji Cepat could be launched")) return;
        mulai(d.murid.masuk.uid, q, 1); // left unfinished, on purpose
        tutupWaktuCepat(tutup);
        c.expect(sebagai(p.uid, `select 'N=' || count(*) from public.assessment_sessions where assessment_assignment_id = ${lit(q)}`).includes("N=1"),
          "row security does not show the staff reader the learner's sitting, so this case would prove nothing");
        const lain = psql(`select id from public.assessment_assignments where institution_id <> ${lit(d.inst)} order by id limit 1`);
        const laLain = psql(`select l.id from public.learning_assignments l where l.institution_id = ${lit(d.inst)} and l.id <> ${lit(d.la)} and l.node_id <> ${lit(d.kelas)} order by l.id limit 1`);
        if (!c.expect(lain !== "" && laLain !== "", "no assignment of another school or of another class to compare with")) return;
        const sama = async (siapa: Komputer, nama: string, jalur: (id: string) => string, ids: string[]) => {
          const asing = randomUUID();
          const acuan = { polos: await baca(siapa, jalur(asing)), bendera: await baca(siapa, `${jalur(asing)}?mulai=ditolak`) };
          c.expect(tidakDitemukan(acuan.polos) && penolakan(acuan.bendera)?.judul === KATA.lain && penolakan(acuan.bendera)?.arti === null,
            `${nama}: an id that does not exist reads «${utama(acuan.polos).slice(0, 60)}» without the flag and «${utama(acuan.bendera).slice(0, 60)}» with it`);
          for (const id of ids) {
            const polos = await baca(siapa, jalur(id)), bendera = await baca(siapa, `${jalur(id)}?mulai=ditolak`);
            c.expect(tidakDitemukan(polos) && utama(polos) === utama(acuan.polos), `${nama}: without the flag ${id} does not answer as an unknown id does: «${utama(polos).slice(0, 90)}»`);
            c.expect(utama(bendera) === utama(acuan.bendera) && penolakan(bendera)?.ke === "/belajar", `${nama}: with the flag ${id} does not answer as an unknown id does: «${utama(bendera).slice(0, 90)}»`);
          }
        };
        const cepat = (id: string) => `/belajar/asesmen/${id}`;
        await sama(k, "learner, standalone (another school, not their class, their class's closed one)", cepat, [lain, d.pdAa, tutup]);
        // a second Kelas of the test's own that the learner is not in (the name bersihkan() removes), taught by the cycle's teacher
        const kelasLain = psql(`insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
          select institution_id, parent_id, 'CLASS', ${lit(`Kelas A1 lain ${tag}`)}, academic_period_id from public.org_nodes where id = ${lit(d.kelas)} returning id`).split("\n")[0];
        const guru = psql(`select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(GURU.identitas)}`);
        sebagaiEmail(ADMIN, `select public.grant_role(${lit(guru)}::uuid, 'EDUCATOR', ${lit(kelasLain)}::uuid, now() + interval '30 days')`);
        const tutupLain = ujiCepat(d, kelasLain);
        if (!c.expect(tutupLain !== "", "no Uji Cepat could be launched to the other class")) return;
        tutupWaktuCepat(tutupLain);
        await sama(k, "learner, standalone (closed, not their class)", cepat, [tutupLain]);
        await sama(staf, "staff reader, standalone (the learner's own Uji Cepat)", cepat, [q]);
        await sama(k, "learner, Pemetaan Awal", (id) => `/belajar/${id}/pemetaan`, [laLain]);
        await sama(k, "learner, Uji Penguasaan", (id) => `/belajar/${id}/penguasaan`, [laLain]);
      });
      return c.verdict("an id of another school, of the school but not the learner's class (open and closed), and one that does not exist answer identically, with and without the flag, on the standalone and both cycle screens; a staff reader whom row security shows another's sitting is answered the same");
    },
  },
  {
    id: "MULAI-U04",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      await bersama(ctx, c, async (d, _k, tag) => {
        const p0 = pesertaUji(d, tag);
        if (!c.expect(typeof p0 !== "string", String(p0))) return;
        const p = p0 as PesertaUji;
        const guru = psql(`select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(GURU.identitas)}`);
        sebagaiEmail(ADMIN, `select public.grant_role(${lit(guru)}::uuid, 'EDUCATOR', ${lit(p.pd)}::uuid, now() + interval '30 days')`);
        // the participant is a staff member who does NOT teach: a head of department, the teaching role revoked
        const bagian = psql(`select id from public.org_nodes where name = ${lit(`Pengembangan S3b ${tag}`)}`);
        const mengajar = psql(`select id from public.role_assignments where person_id = ${lit(p.pid)} and role = 'EDUCATOR' and revoked_at is null`);
        sebagaiEmail(ADMIN, `select public.grant_role(${lit(p.pid)}::uuid, 'HEAD_OF_DEPARTMENT', ${lit(bagian)}::uuid, now() + interval '30 days')`,
          `select public.revoke_role(${lit(mengajar)}::uuid, 'uji coba Mulai: tidak mengajar')`);
        c.expect(psql(`select string_agg(distinct role::text, ',') from public.role_assignments where person_id = ${lit(p.pid)} and revoked_at is null`) === "HEAD_OF_DEPARTMENT", "the participant still holds a teaching role");
        const m = await masuk(ctx.appUrl!, guruPeserta(tag), "BELAJAR");
        if (!c.expect(typeof m !== "string", String(m))) return;
        const k = m as Komputer;
        const modul = psql(`select module_id from public.assessment_definitions where id = ${lit(p.defPre)}`);
        const cepatPd = () => /Q=\([0-9a-f-]{36},([0-9a-f-]{36})\)/.exec(sebagaiEmail(GURU.identitas, `select 'Q=' || (public.launch_quick_assessment(${lit(p.pd)}::uuid, ${lit(modul)}::uuid, 3, 15))::text`))?.[1] ?? "";
        const q1 = cepatPd(), q2 = cepatPd();
        if (!c.expect(q1 !== "" && q2 !== "", "no Uji Cepat could be launched to the participant's class")) return;
        // (1) the only attempt used in another tab: named, and no second line
        const t = await gambar(k, `/belajar/asesmen/${q1}`);
        if (!c.expect(t !== null, "the participant's Uji Cepat draws no «Mulai»")) return;
        dudukDiTempatLain(p.uid, q1);
        let s = sesiAda(q1);
        bernama(c, "participant, attempt used", await tekan(ctx, k, t), KATA.habis, null, "/belajar");
        tanpaSesiBaru(c, "participant, attempt used", q1, s);
        // (2) the release withdrawn: named on the cycle's screen; the Uji Cepat over the same material reads the neutral line
        const siklus = await gambar(k, `/belajar/${p.la}/pemetaan`), cepat = await gambar(k, `/belajar/asesmen/${q2}`);
        if (!c.expect(siklus !== null && cepat !== null, "the participant's screens draw no «Mulai»")) return;
        sebagaiEmail(ADMIN, `select public.withdraw_release(${lit(p.rilis)}::uuid, 'uji coba Mulai: materi ditarik')`);
        s = sesiAda(p.pre);
        bernama(c, "participant, material withdrawn", await tekan(ctx, k, siklus), KATA.ditarik, null, `/belajar/${p.la}`);
        tanpaSesiBaru(c, "participant, material withdrawn", p.pre, s);
        s = sesiAda(q2);
        netral(c, "Uji Cepat over withdrawn material", await tekan(ctx, k, cepat));
        tanpaSesiBaru(c, "Uji Cepat over withdrawn material", q2, s);
      });
      return c.verdict("a professional-learning participant who does not teach reads the named reason with no second line (attempt used; material withdrawn); an Uji Cepat whose material was withdrawn reads the neutral line");
    },
  },
  {
    id: "MULAI-U05",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      await bersama(ctx, c, async (d, k, tag) => {
        // canonical material shared to the school, an Uji Cepat over it, and then the sharing withdrawn
        psql(`\\i ${join(ctx.repoRoot, "selftest", "db", "fable05.sql")}`);
        const paket = JSON.parse(psql(`begin; select to_jsonb(x)::text from selftest.canonical_package(${lit(`Mulai kanonik ${tag}`)}) x; commit;`).split("\n").find((b) => b.startsWith("{")) ?? "{}") as { modul?: string; rel?: string; course?: string };
        if (!c.expect(Boolean(paket.modul && paket.rel && paket.course), "no canonical material")) return;
        const bagikan = sebagaiEmail("kanonik-admin@pintar.test", `select 'D=' || public.grant_release_distribution(${lit(paket.rel!)}::uuid, ${lit(d.inst)}::uuid, 'uji coba Mulai')`);
        const dist = /D=([0-9a-f-]{36})/.exec(bagikan)?.[1] ?? "";
        sebagaiEmail(ADMIN, `select public.set_school_pass_mark(${lit(d.inst)}::uuid, ${lit(paket.course!)}::uuid, 60, 'uji coba Mulai: batas ketuntasan contoh')`);
        const o = sebagaiEmail(GURU.identitas, `do $l$ declare v text; begin
            begin v := public.launch_quick_assessment(${lit(d.kelas)}::uuid, ${lit(paket.modul!)}::uuid, 3, 15)::text; exception when others then v := 'REFUSED ' || sqlerrm; end;
            perform set_config('mulai.q', v, false); end $l$`, "select 'Q=' || current_setting('mulai.q')");
        const q = /Q=\([0-9a-f-]{36},([0-9a-f-]{36})\)/.exec(o)?.[1] ?? "";
        if (!c.expect(dist !== "" && q !== "", `the material was not shared, or no Uji Cepat could be launched over it: ${/Q=(.*)/.exec(o)?.[1] ?? o.slice(0, 200)}`)) return;
        const t = await gambar(k, `/belajar/asesmen/${q}`);
        if (!c.expect(t !== null, "the Uji Cepat over shared material draws no «Mulai»")) return;
        sebagaiEmail("kanonik-admin@pintar.test", `select public.withdraw_release_distribution(${lit(dist)}::uuid, 'uji coba Mulai: ditarik')`);
        const s = sesiAda(q);
        // the start is refused while may_start_assessment answers ok: still no «Mulai» after the press
        c.expect(sebagai(d.murid.masuk.uid, `select 'M=' || ok::text from public.may_start_assessment(${lit(q)}::uuid)`).includes("M=true"), "may_start_assessment does not answer ok here, so this case does not show that its answer draws nothing");
        const r = await tekan(ctx, k, t);
        netral(c, "material no longer shared", r);
        c.expect(!r.halaman.h.includes('name="penugasan"'), "«Mulai» is drawn after a refused press");
        tanpaSesiBaru(c, "material no longer shared", q, s);
      });
      return c.verdict("an Uji Cepat over material that is no longer shared with the school reads the neutral line, never an error page");
    },
  },
  {
    id: "MULAI-U06",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      // (1) a learner whose only enrolment has ended, and (2) a suspended one: what they read after the press
      for (const kasus of ["departed", "suspended"] as const) {
        await bersama(ctx, c, async (d, k) => {
          const murid = d.murid.masuk;
          const q = ujiCepat(d);
          if (!c.expect(q !== "", `${kasus}: no Uji Cepat`)) return;
          const milik = ujiCepat(d);
          if (!c.expect(milik !== "", `${kasus}: no second Uji Cepat`)) return;
          const tc = await gambar(k, `/belajar/asesmen/${q}`), tp = await gambar(k, `/belajar/${d.la}/pemetaan`), tm = await gambar(k, `/belajar/asesmen/${milik}`);
          if (!c.expect(tc !== null && tp !== null && tm !== null, `${kasus}: no «Mulai» drawn`)) return;
          dudukDiTempatLain(murid.uid, milik); // theirs by their own sitting
          if (kasus === "departed") {
            const en = psql(`select id from public.enrollments where person_id = ${lit(murid.pid)} and status = 'ACTIVE'`);
            sebagaiEmail(ADMIN, `select public.akhiri_pendaftaran(${lit(en)}::uuid, 'TRANSFER_EXTERNAL', null, null)`);   // the school's today (its own clock), never UTC's current_date
          } else {
            sebagaiEmail("sysadmin@synthetic.pintar.test", `select public.tangguhkan_akun(${lit(murid.pid)}::uuid, 'ADMINISTRATIVE', 'uji coba Mulai: penangguhan')`);
          }
          if (kasus === "departed") {
            const s = sesiAda(milik);
            bernama(c, "departed, their own Uji Cepat", await tekan(ctx, k, tm), KATA.berakhir, KATA.arti, "/belajar");
            tanpaSesiBaru(c, "departed, their own Uji Cepat", milik, s);
          }
          for (const [nama, t, aa] of [["standalone", tc, q], ["Pemetaan Awal", tp, d.pre]] as const) {
            const s = sesiAda(aa);
            const r = await tekan(ctx, k, t);
            const baris = `${kasus}, ${nama}: POST ${r.status} → ${r.arah || "(no redirect)"} → ${r.halaman.status} ${r.halaman.path} | ${utama(r.halaman).slice(0, 160)}`;
            catat(baris);
            c.expect(r.status < 500 && r.halaman.status < 500, `${kasus}, ${nama}: an error page (${baris})`);
            // a press that ends at sign-in reads the sign-in page everyone reads (its general help is not about this learner);
            // anything else must name no suspension or closure
            if (r.halaman.path.startsWith("/masuk")) {
              const umum = utama({ status: 200, path: "/masuk", h: tersusun(rapi(await (await fetch(`${ctx.appUrl}/masuk`)).text())) });
              c.expect(utama(r.halaman) === umum, `${kasus}, ${nama}: the sign-in page reads differently for this learner: «${utama(r.halaman).slice(0, 300)}»`);
            } else {
              c.expect(!/ditangguhkan|penangguhan|suspend|ditutup karena/i.test(utama(r.halaman)), `${kasus}, ${nama}: the screen names a suspension or closure: «${utama(r.halaman).slice(0, 300)}»`);
            }
            tanpaSesiBaru(c, `${kasus}, ${nama}`, aa, s);
          }
        });
      }
      return c.verdict(`after the only enrolment has ended, or a suspension, a press of the screen drawn before is never an error page, names no suspension and makes no sitting (${jejak.join(" / ")})`);
    },
  },
  {
    id: "MULAI-U07",
    requires: ["app", "network", "db", "build"],
    run: async (ctx) => {
      const c = new Checks();
      // LAST in this file: it replaces a function every test reads, so it refuses to start unless that function is the migrated one
      if (!c.expect(md5MayStart() === MD5_MAY_START, `may_start_assessment is not the migrated function (${md5MayStart()}): nothing was replaced`)) return c.verdict("");
      const asli = psql("select pg_get_functiondef('public.may_start_assessment(uuid)'::regprocedure)");
      await bersama(ctx, c, async (d, k) => {
        const jalur = `/belajar/${d.la}/pemetaan`;
        const t = await gambar(k, jalur);
        if (!c.expect(t !== null, "Pemetaan Awal draws no «Mulai»")) return;
        const s = sesiAda(d.pre);
        try {
          gantiMayStart("ok := false; reason := 'ALASAN_BARU'; return next;");
          netral(c, "a reason added later", await tekan(ctx, k, t));
          gantiMayStart("ok := false; reason := 'PERSON_SUSPENDED'; return next;");
          netral(c, "a suspended person is never named", await tekan(ctx, k, t));
          gantiMayStart("raise exception 'uji galat: bukan penolakan';");
          const r = await tekan(ctx, k, t);
          c.expect(r.status === 500, `a fault that is no refusal must still reach the error page: ${r.status} → ${r.arah}`);
        } finally {
          psql(asli);
          c.expect(md5MayStart() === MD5_MAY_START, "may_start_assessment was NOT restored to the migrated function");
        }
        tanpaSesiBaru(c, "replaced function", d.pre, s);
      });
      return c.verdict("a reason that does not exist yet, and a suspended person, read the neutral line; a fault that is no refusal still reaches the error page; the function is restored and read back");
    },
  },
];
