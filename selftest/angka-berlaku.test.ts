/**
 * Which sitting and which answer the misunderstanding list and the question statistics count (catalogue MC-11,
 * migration 20270203110000). Sittings are written straight into the tables from the seeded finalised Uji Penguasaan,
 * inside a transaction that is rolled back; what is under test is what the figures select from them.
 *
 *   ANGKA-D2  the class list: four learners hold a wrong option in a counted result, a fifth only through a changed
 *             choice, a late or superseded answer, a mapping, a set-aside sitting or a sitting since retaken; the
 *             population is who sat; a figure read under the earlier catalogue keeps its own population
 *   ANGKA-D4  the question statistics over the same rows
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";

function jalankan(sql: string): { ok: boolean; out: string } {
  const r = spawnSync("psql", ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", process.env.SUPABASE_DB_URL!], { encoding: "utf8", input: sql });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.status === 0 ? "" : (r.stderr ?? "")}`.trim() };
}

/** One saved row: the option («B» the key, «S» the wrong one with a named misunderstanding), its number, whether counted. */
type Baris = ["B" | "S", number, boolean];
type Duduk = { baris: Baris[]; mode?: "PRE_TEST"; disisihkan?: true };
/** A learner's sittings, oldest first. */
type Murid = Duduk[];

const salah: Murid = [{ baris: [["S", 1, true]] }];
const empatSalah: Murid[] = [salah, salah, salah, salah];

/** The figures as the class page and the question statistics read them, for these learners and nobody else. */
function ukur(murid: Murid[], katalog: "current" | "MC-10" = "current") {
  const isi = murid.flatMap((m, i) => m.map((d, j) => {
    const sid = `md5('angka-s-${i}-${j}')::uuid`, orang = `md5('angka-p-${i}')::uuid`, butir = `md5('angka-b-${i}-${j}')::uuid`;
    const status = d.disisihkan ? "TERMINATED" : "FINALIZED";
    return `
insert into public.assessment_sessions select (jsonb_populate_record(null::public.assessment_sessions, to_jsonb(s) || jsonb_build_object(
  'id', ${sid}, 'person_id', ${orang}, 'mode', '${d.mode ?? "POST_TEST"}', 'status', '${status}',
  'finalized_at', now() - interval '1 day' + interval '${j} minutes', 'created_at', now() - interval '2 days' + interval '${j} minutes'))).* from t s;
insert into public.presented_items select (jsonb_populate_record(null::public.presented_items, to_jsonb(p) || jsonb_build_object('id', ${butir}, 'session_id', ${sid}))).* from tp p;
${d.baris.map(([pilih, seq, dihitung]) => `
insert into public.responses (presented_item_id, session_id, institution_id, client_seq, value, value_digest, is_final, receipt_mode, received_at)
select ${butir}, ${sid}, s.institution_id, ${seq}, v.value, public.content_digest(v.value::text), ${dihitung}, 'LIVE', now() from t s, x,
  lateral (select jsonb_build_object('pilihan', x.${pilih === "B" ? "kunci" : "keliru"}) as value) v;`).join("")}
${d.disisihkan ? "" : `
insert into public.assessment_results select (jsonb_populate_record(null::public.assessment_results, to_jsonb(r) || jsonb_build_object(
  'id', md5('angka-r-${i}-${j}')::uuid, 'session_id', ${sid}, 'person_id', ${orang}, 'supersedes_result_id', null))).* from tr r;`}`;
  })).join("\n");
  const kat = katalog === "current" ? "public.current_metric_catalogue()" : `'${katalog}'`;
  return jalankan(`
begin;
create temp table t on commit drop as
  select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id join auth.users u on u.id = a.auth_user_id
   where u.email = 'peraga-siswa@evaluasi.pintar.test' and s.status = 'FINALIZED' and s.mode = 'POST_TEST' limit 1;
create temp table tp on commit drop as select p.* from public.presented_items p join t on t.id = p.session_id
  join public.items i on i.id = p.item_id and i.item_type = 'MCQ_SINGLE'
 where exists (select 1 from public.item_options o where o.item_id = p.item_id and not o.is_correct and o.misconception_code is not null)
 order by p.position limit 1;
create temp table tr on commit drop as select r.* from public.assessment_results r join t on t.id = r.session_id and r.supersedes_result_id is null;
create temp table x on commit drop as select
  (select o.label from public.item_options o join tp on tp.item_id = o.item_id where o.is_correct order by o.label limit 1) as kunci,
  (select o.label from public.item_options o join tp on tp.item_id = o.item_id where not o.is_correct and o.misconception_code is not null order by o.label limit 1) as keliru;
set local session_replication_role = replica;
-- nobody else in the class or on this question has a result, for the length of this transaction
delete from public.assessment_results r using public.assessment_sessions s, t where r.session_id = s.id
  and (s.class_node_id = t.class_node_id or exists (select 1 from public.presented_items p, tp where p.session_id = s.id and p.item_id = tp.item_id));
delete from public.responses r using public.presented_items p, tp where r.presented_item_id = p.id and p.item_id = tp.item_id;
${isi}
set local session_replication_role = origin;
select set_config('pintar.metric_boundary_node', t.class_node_id::text, true) is not null from t;
select set_config('pintar.metric_catalogue', ${kat}, true) is not null;
select 'daftar|' || public.calc_class_misconceptions(t.class_node_id, t.institution_id, ${kat})::text from t;
select 'butir|' || coalesce((select st.correct_count || '/' || st.evidence_count from public.service_item_statistics st, tp where st.item_id = tp.item_id), '0/0')
  || '|' || coalesce((select u.chosen_count::text from public.service_distractor_uptake u, tp, x where u.item_id = tp.item_id and u.label = x.keliru), '0');
rollback;`);
}

type Hasil = { sampel: number; pola: number; ditahan: number; butir: string };
function baca(c: Checks, r: { ok: boolean; out: string }, apa: string): Hasil | null {
  const d = r.out.split("\n").find((x) => x.startsWith("daftar|"));
  const b = r.out.split("\n").find((x) => x.startsWith("butir|"));
  if (!c.expect(r.ok && Boolean(d) && Boolean(b), `${apa}: the figures could not be read: ${r.out.slice(-400)}`)) return null;
  const j = JSON.parse(d!.slice(7)) as { value: { occurrences: number }[]; sample: number; withheld?: { count: number } };
  return { sampel: j.sample, pola: j.value.reduce((n, v) => n + v.occurrences, 0), ditahan: j.withheld?.count ?? 0, butir: b!.slice(6) };
}

/** The fifth learner, who holds the wrong option only in a way that must not count; what the list and the question then read. */
const KELIMA: [string, Murid, { sampel: number; butir: string }][] = [
  ["a changed choice", [{ baris: [["S", 1, true], ["B", 2, true]] }], { sampel: 5, butir: "1/5|4" }],
  ["three changes of one answer", [{ baris: [["B", 1, true], ["S", 2, true], ["B", 3, true]] }], { sampel: 5, butir: "1/5|4" }],
  ["a late or superseded answer, kept uncounted", [{ baris: [["B", 1, true], ["S", 2, false]] }], { sampel: 5, butir: "1/5|4" }],
  ["a sitting since retaken", [{ baris: [["S", 1, true]] }, { baris: [["B", 1, true]] }], { sampel: 5, butir: "1/5|4" }],
  ["a mapping only", [{ mode: "PRE_TEST", baris: [["S", 1, true]] }], { sampel: 4, butir: "0/4|4" }],
  ["a sitting set aside", [{ disisihkan: true, baris: [["S", 1, true]] }], { sampel: 4, butir: "0/4|4" }],
];

export const angkaBerlakuTests: SelfTest[] = [
  {
    id: "ANGKA-D2",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const lima = baca(c, ukur([...empatSalah, salah]), "five counted");
      if (lima) c.expect(lima.sampel === 5 && lima.pola === 5 && lima.ditahan === 0, `five learners in a counted result: sample ${lima.sampel}, occurrences ${lima.pola}, withheld ${lima.ditahan}`);
      for (const [apa, kelima, mau] of KELIMA) {
        const h = baca(c, ukur([...empatSalah, kelima]), apa);
        if (h) c.expect(h.sampel === mau.sampel && h.pola === 0 && h.ditahan === 1, `${apa}: sample ${h.sampel} (expected ${mau.sampel}), occurrences ${h.pola}, patterns withheld ${h.ditahan}: the pattern must fall under the floor of five`);
      }
      const benar: Murid = [{ baris: [["B", 1, true]] }];
      const bersih = baca(c, ukur([benar, benar, benar, benar, benar]), "nobody wrong");
      if (bersih) c.expect(bersih.sampel === 5 && bersih.pola === 0 && bersih.ditahan === 0, `five sat and nobody is wrong: sample ${bersih.sampel}, occurrences ${bersih.pola}, withheld ${bersih.ditahan}`);
      const lama = baca(c, ukur([...empatSalah, KELIMA[0][1]], "MC-10"), "the earlier catalogue");
      if (lama) c.expect(lama.sampel === 5 && lama.pola === 5, `read under MC-10 the population is MC-10's: sample ${lama.sampel}, occurrences ${lama.pola}`);
      return c.verdict("executes on a database, rolled back: the class list counts only the counted answer of each learner's latest finished Mastery Check; a changed, late, superseded or retaken answer, a mapping and a set-aside sitting leave the pattern under the floor; the population is who sat; under MC-10 the figure keeps its earlier population");
    },
  },
  {
    id: "ANGKA-D4",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      for (const [apa, kelima, mau] of KELIMA) {
        const h = baca(c, ukur([...empatSalah, kelima]), apa);
        if (h) c.expect(h.butir === mau.butir, `${apa}: correct/answered|wrong chosen ${h.butir}, expected ${mau.butir}`);
      }
      return c.verdict("executes on a database, rolled back: the question statistics count one counted answer per learner from the latest finished Mastery Check, however often it was changed");
    },
  },
];
