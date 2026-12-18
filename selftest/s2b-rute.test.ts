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
  {
    id: "S2B-J02", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      // S2B-J5/J6 on the REAL route (Bob): as the head of department, /pimpinan/<a class with nobody> and /pimpinan/<a class with one enrolled learner> are the same page apart from the
      // class name, and neither draws a class Murid card, a roster size or a participants count. The two classes are made here (synthetic; org_nodes cannot be deleted so a rerun reuses them).
      const inst = psql("select id from public.institutions where name = 'Sekolah Sintetis Siklus'");
      const A = "Kelas Uji Kosong (S2B-J02)", B = "Kelas Uji Satu (S2B-J02)";
      if (!c.expect(/^[0-9a-f-]{36}$/.test(inst), `the fixture school is missing: ${inst}`)) return c.verdict("");
      for (const nama of [A, B]) {
        if (psql(`select count(*) from public.org_nodes where name = ${lit(nama)} and institution_id = ${lit(inst)}`) === "0") psql(`do $$ declare coh uuid; per uuid; cls uuid; begin
          select id into coh from public.org_nodes where institution_id = ${lit(inst)} and kind = 'COHORT' order by created_at limit 1;
          select id into per from public.academic_periods where institution_id = ${lit(inst)} order by starts_on limit 1;
          insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (${lit(inst)}, coh, 'CLASS', ${lit(nama)}, per) returning id into cls;
          insert into public.classes (node_id, subject, status) values (cls, 'Matematika', 'ACTIVE');
        end $$;`);
      }
      const idDari = (nama: string) => psql(`select id from public.org_nodes where name = ${lit(nama)} and institution_id = ${lit(inst)} limit 1`);
      const [a, b] = [idDari(A), idDari(B)];
      if (!c.expect(/^[0-9a-f-]{36}$/.test(a) && /^[0-9a-f-]{36}$/.test(b), `the two classes were not created: ${a} ${b}`)) return c.verdict("");
      // one enrolled learner in B (an existing synthetic learner of the school; once)
      psql(`insert into public.memberships (enrollment_id, node_id, academic_period_id)
        select e.id, ${lit(b)}, e.academic_period_id from public.enrollments e where e.institution_id = ${lit(inst)} and e.status = 'ACTIVE'
          and not exists (select 1 from public.memberships m where m.node_id = ${lit(b)}) order by e.created_at limit 1`);
      // ...and that learner has a COMPLETED, OFFICIAL sitting in B (so the class's participants figure is ok, «Murid 1», not withheld): a session made by the test (created, started, submitted, finalized
      // through the status steps the database enforces), then an evidence-class override to OFFICIAL, because the synthetic school's own evidence is SYNTHETIC. Once; sessions cannot be deleted.
      psql(`do $$ declare sid uuid; enr uuid; per uuid; pers uuid; rel uuid; def uuid; ver int; ket uuid; begin
        if exists (select 1 from public.assessment_sessions where class_node_id = ${lit(b)}) then return; end if;
        select e.id, e.person_id, e.academic_period_id into enr, pers, per from public.enrollments e join public.memberships m on m.enrollment_id = e.id and m.node_id = ${lit(b)} limit 1;
        select r.id into rel from public.plp_releases r where r.institution_id = ${lit(inst)} order by created_at limit 1;
        select d.id, d.version into def, ver from public.assessment_definitions d where d.institution_id = ${lit(inst)} order by created_at limit 1;
        select a.person_id into ket from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(KADEP.identitas)};
        insert into public.assessment_sessions (person_id, institution_id, enrollment_id, academic_period_id, class_node_id, plp_release_id, assessment_definition_id, assessment_definition_version,
          engine_version, scoring_policy_version, evidence_channel, evidence_class, mode, status)
        values (pers, ${lit(inst)}, enr, per, ${lit(b)}, rel, def, ver, 'pintar-engine/2', 'pintar-scoring/2', 'ONLINE', 'OFFICIAL', 'POST_TEST', 'CREATED') returning id into sid;
        update public.assessment_sessions set status = 'IN_PROGRESS', started_at = now() where id = sid;
        update public.assessment_sessions set status = 'SUBMITTED', submitted_at = now() where id = sid;
        update public.assessment_sessions set status = 'FINALIZED', finalized_at = now() where id = sid;
        insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
        select sid, ${lit(inst)}, s.evidence_class, 'OFFICIAL', 'S2B-J02 fixture: a completed sitting in the synthetic class', ket from public.assessment_sessions s where s.id = sid and s.evidence_class <> 'OFFICIAL';
      end $$;`);
      c.expect(psql(`select count(*) from public.official_sessions where class_node_id = ${lit(b)}`) !== "0", "the one-learner class has no completed official sitting (the fixture did not take)");
      const kadep0 = await masuk(ctx.appUrl!, KADEP, `MENGELOLA:${inst}`);
      if (!c.expect(typeof kadep0 !== "string", String(kadep0))) return c.verdict("");
      const kadep = kadep0 as Komputer;
      const [ja, jb] = [await ambil(kadep, `/pimpinan/${a}`, a), await ambil(kadep, `/pimpinan/${b}`, b)];
      const nama = (t: string, n: string) => t.split(n).join("<kelas>");
      c.expect(ja.status === 200 && jb.status === 200, `the class pages answered ${ja.status} and ${jb.status}`);
      const [ta, tb] = [nama(ja.teks, A), nama(jb.teks, B)];
      c.expect(ta === tb, `the class page differs between a class with nobody and a class with one enrolled learner (beyond the name)`);
      for (const [n, t] of [["nobody", ta], ["one learner", tb]] as const) {
        c.expect(!/di kelas ini sekarang|murid di kelas ini|Sekarang \d+ murid|perlu \d+/i.test(t), `the ${n} class page draws a class count or a roster size: «${t.slice(0, 200)}»`);
      }
      return c.verdict("in the running app, as the Siklus head of department, /pimpinan/<a class with nobody> and /pimpinan/<a class with one enrolled learner> (two synthetic classes made by the test) are the same page apart from the class name, and neither draws a class Murid card, a roster size or a participants count; a leader's class node page cannot tell the two apart");
    },
  },
];
