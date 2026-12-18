/**
 * AR-79 · S2b · A WRONG CLASS ID GIVES ONE RESPONSE (spec docs/post-4.1/S2B-SPEC.md row 9 and S2B-J01).
 * The leader's class card links to the class report entry (/edukator/ringkasan?kelas=<id>) and the leader's own page for a part of the school
 * is /pimpinan/<id>. A reader who types an id must not be able to tell another school's class, a class outside their scope, a class that
 * does not exist and a malformed id from one another: the same status, the same page, no server error.
 *
 *   S2B-J01  in the running app, as the head of department: the four kinds of id give the same status code, the same page text and the same headers that name the page
 */
import { randomBytes } from "node:crypto";
import { Checks, type SelfTest } from "./lib";
import { psql, lit } from "./bob26.test";
import { masuk, teks } from "./a1-layar.test";
import type { Komputer } from "./bob29.test";

const KADEP = { identitas: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const RUTE = (id: string) => [`/edukator/ringkasan?kelas=${id}`, `/pimpinan/${id}`];

type Jawaban = { status: number; teks: string; kepala: string };
/** the id the reader typed is echoed back in the page's own address data: that is their own input, so it is masked before the pages are compared */
async function ambil(k: Komputer, path: string, id: string): Promise<Jawaban> {
  const r = await k.halaman(path);
  const body = await r.text();
  const kepala = ["content-type", "cache-control", "location"].map((h) => `${h}=${r.headers.get(h) ?? ""}`).join(";");
  // the page a person reads: the markup without its scripts (the framework's own payload numbers its chunks differently on every request)
  const tampil = body.replace(/<script\b[\s\S]*?<\/script>/g, "");
  const polos = id === "" ? teks(tampil) : teks(tampil).split(id).join("<id>").split(encodeURIComponent(id)).join("<id>");
  return { status: r.status, teks: polos.replace(/\s+/g, " ").trim(), kepala };
}

/** the answers for the kinds of id must all be the one answer */
export function periksaSama(rute: string, kinds: Array<[string, Jawaban]>): string[] {
  const m: string[] = [];
  const [nama0, j0] = kinds[0]!;
  for (const [nama, j] of kinds) {
    if (j.status >= 500) m.push(`route: S2B-J01: ${rute}: ${nama} is a server error (${j.status})`);
    if (j.status !== j0.status) m.push(`route: S2B-J01: ${rute}: ${nama} answers ${j.status}, ${nama0} answers ${j0.status}`);
    if (j.teks !== j0.teks) {
      let i = 0; while (i < j.teks.length && j.teks[i] === j0.teks[i]) i++;
      m.push(`route: S2B-J01: ${rute}: ${nama} gives another page than ${nama0}, from character ${i}: «${j.teks.slice(Math.max(0, i - 40), i + 100)}» against «${j0.teks.slice(Math.max(0, i - 40), i + 100)}»`);
    }
    if (j.kepala !== j0.kepala) m.push(`route: S2B-J01: ${rute}: ${nama} has other headers than ${nama0}: ${j.kepala} against ${j0.kepala}`);
  }
  return m;
}

export const s2bRuteTests: SelfTest[] = [
  {
    id: "S2B-J01", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const inst = psql("select id from public.institutions where name = 'Sekolah Sintetis Siklus'");
      const kelasDari = (sekolah: string) => psql(`select n.id from public.org_nodes n join public.institutions i on i.id = n.institution_id where i.name = ${lit(sekolah)} and n.kind = 'CLASS' order by n.created_at, n.id limit 1`);
      const alpha = kelasDari("Sekolah Sintetis Alpha"), beta = kelasDari("Sekolah Sintetis Beta");
      if (!c.expect(/^[0-9a-f-]{36}$/.test(inst) && /^[0-9a-f-]{36}$/.test(alpha) && /^[0-9a-f-]{36}$/.test(beta), `the fixture lacks a school or a class: ${inst} ${alpha} ${beta}`)) return c.verdict("");
      // the same-school class OUTSIDE the head of department's scope (Sharon's NOTE; Bob): she heads Matematika, so a class under another department of the same school is
      // not hers. Synthetic rows made here, once (no migration, nothing under supabase/): org_nodes cannot be deleted (org_nodes_no_delete), so they stay in the throwaway test database and a rerun reuses them.
      const TANDA = "Kelas Uji Luar Lingkup (S2B-J01)";
      if (psql(`select count(*) from public.org_nodes where name = ${lit(TANDA)} and institution_id = ${lit(inst)}`) === "0") psql(`do $$ declare fak uuid; dep uuid; prog uuid; coh uuid; cls uuid; per uuid; begin
        select id into fak from public.org_nodes where institution_id = ${lit(inst)} and kind = 'FACULTY' order by created_at limit 1;
        select id into per from public.academic_periods where institution_id = ${lit(inst)} order by starts_on limit 1;
        insert into public.org_nodes (institution_id, parent_id, kind, name) values (${lit(inst)}, fak, 'DEPARTMENT', 'Bahasa (uji S2B-J01)') returning id into dep;
        insert into public.org_nodes (institution_id, parent_id, kind, name) values (${lit(inst)}, dep, 'PROGRAMME', 'SD Bahasa (uji)') returning id into prog;
        insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (${lit(inst)}, prog, 'COHORT', 'Kelas 5 Bahasa (uji)', per) returning id into coh;
        insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (${lit(inst)}, coh, 'CLASS', ${lit(TANDA)}, per) returning id into cls;
        insert into public.classes (node_id, subject, status) values (cls, 'Bahasa', 'ACTIVE');
      end $$;`);
      const luar = psql(`select id from public.org_nodes where name = ${lit(TANDA)} and institution_id = ${lit(inst)} limit 1`);
      if (!c.expect(/^[0-9a-f-]{36}$/.test(luar), `the out-of-scope class was not created: ${luar}`)) return c.verdict("");
      const hilang = `a2b5f000-0000-4000-8000-${randomBytes(6).toString("hex")}`;
      const kadep0 = await masuk(ctx.appUrl!, KADEP, `MENGELOLA:${inst}`);
      if (!c.expect(typeof kadep0 !== "string", String(kadep0))) return c.verdict("");
      const kadep = kadep0 as Komputer;
      const jenis: Array<[string, string]> = [["a class of the same school outside her scope", luar], ["another school's class (alpha)", alpha], ["another school's class (beta)", beta], ["a class that does not exist", hilang], ["a malformed id", "bukan-uuid"], ["an empty id", ""]];
      for (let i = 0; i < 2; i++) {
        const hasil: Array<[string, Jawaban]> = [];
        for (const [nama, id] of jenis.filter(([, x]) => !(i === 1 && x === ""))) hasil.push([nama, await ambil(kadep, RUTE(id)[i]!, id)]);
        const salah = periksaSama(RUTE("<id>")[i]!, hasil);
        c.expect(salah.length === 0, salah.join("; "));
      }
      // the checker itself, on doctored answers (a route that tells the ids apart): a status, a page and a header each differ
      const j = (status: number, t: string, k = "content-type=text/html") => ({ status, teks: t, kepala: k });
      const sama = periksaSama("x", [["a", j(200, "p")], ["b", j(200, "p")]]);
      c.expect(sama.length === 0, "the checker flags two identical answers");
      for (const [nama, lain, kunci] of [["another status", j(404, "p"), /answers 404/], ["another page", j(200, "q"), /another page/], ["another header", j(200, "p", "content-type=text/plain"), /other headers/], ["a server error", j(500, "p"), /server error/]] as const) {
        const hasil = periksaSama("x", [["a", j(200, "p")], ["b", lain]]);
        c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${nama} (got: ${hasil.join(" | ") || "nothing"})`);
      }
      return c.verdict("in the running app, as the Siklus head of department, on both routes (/edukator/ringkasan?kelas=<id>, the class report entry the leader's class card links to, and /pimpinan/<id>): a class of the SAME school outside her scope (made here, synthetic), another school's class (two schools), a class that does not exist, a malformed id and an empty id give the same status code (never a server error), the same page text and the same headers that name the page");
    },
  },
];
