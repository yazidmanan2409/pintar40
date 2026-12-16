/**
 * AR-79 · K1 · THE STAGE READ UNDER A LEARNER'S OWN LOGIN (Sharon's condition: the code readings of the row security become a run). Against the local stack's real Auth and
 * PostgREST: a seeded learner signs in, and tahapPembelajar reads through that session's client, so the rows it sees are the ones row security gives that learner.
 *
 *   K1-D01  as seeded (a school name with no primary word) the answer is null; with a primary word in the school's name it is «SD» (a placement on the cohort AND the class,
 *           and with the cohort membership ended so the parent must be read through the class); a contrary stage word in the name, and a cohort moved to another academic
 *           period (two periods), give null; the learner cannot read another school's nodes or its name; and a signed-out client reads nothing and gets null.
 *           Every row the test changes it puts back, and says so.
 */
import { createClient } from "@supabase/supabase-js";
import { Checks, type Context, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { tahapPembelajar, type PembacaTahap } from "../src/lib/tahap-belajar";

const SISWA = { email: "alpha-siswa-1@synthetic.pintar.test", password: "Sintetis-AlphaSiswa1-76!" };

async function masuk(ctx: Context) {
  const klien = createClient(ctx.supabaseUrl!, ctx.supabaseAnonKey!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await klien.auth.signInWithPassword(SISWA);
  if (error) throw new Error(`sign-in failed for the seeded learner: ${error.message}`);
  return klien;
}

export const k1MuridTests: SelfTest[] = [
  {
    id: "K1-D01",
    requires: ["db", "network"],
    run: async (ctx) => {
      const c = new Checks();
      const orang = psql(`select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA.email)}`);
      const lembaga = psql(`select o.institution_id from public.memberships m join public.enrollments e on e.id = m.enrollment_id join public.org_nodes o on o.id = m.node_id
        where e.person_id = ${lit(orang)} and m.valid_to is null limit 1`);
      const namaAsli = psql(`select name from public.institutions where id = ${lit(lembaga)}`);
      const kohor = psql(`select o.id from public.memberships m join public.enrollments e on e.id = m.enrollment_id join public.org_nodes o on o.id = m.node_id
        where e.person_id = ${lit(orang)} and m.valid_to is null and o.kind = 'COHORT' limit 1`);
      const memberKohor = psql(`select m.id from public.memberships m join public.enrollments e on e.id = m.enrollment_id
        where e.person_id = ${lit(orang)} and m.valid_to is null and m.node_id = ${lit(kohor)} limit 1`);
      const periodeAsli = psql(`select academic_period_id from public.org_nodes where id = ${lit(kohor)}`);
      const lain = psql(`select i.id from public.institutions i where i.id <> ${lit(lembaga)} and i.is_synthetic order by i.created_at limit 1`);
      const dipulihkan: string[] = [];
      /** a fixture write: the structure's own guards (memberships_guard, the period triggers) refuse an in-place edit, so it is made with replication-role triggers off, as the other fixtures are, and put back */
      const ubah = (sql: string) => psql(`begin; set local session_replication_role = replica; ${sql}; commit; select 1`);
      const namai = (n: string) => ubah(`update public.institutions set name = ${lit(n)} where id = ${lit(lembaga)}`);
      try {
        const klien = await masuk(ctx);
        const baca = () => tahapPembelajar(klien as unknown as PembacaTahap);

        // the rows the learner may read: their own school's nodes and its name; nothing of another school
        const sendiri = await klien.from("org_nodes").select("id").eq("institution_id", lembaga);
        c.expect(!sendiri.error && (sendiri.data?.length ?? 0) >= 2, `the learner reads ${sendiri.data?.length ?? "no"} node(s) of their own school (error: ${sendiri.error?.message ?? "none"})`);
        const lainSimpul = await klien.from("org_nodes").select("id").eq("institution_id", lain);
        c.expect(!lainSimpul.error && (lainSimpul.data?.length ?? 0) === 0, `the learner reads ${lainSimpul.data?.length ?? "?"} node(s) of another school`);
        const lainNama = await klien.from("institutions").select("name").eq("id", lain);
        c.expect(!lainNama.error && (lainNama.data?.length ?? 0) === 0, `the learner reads the name of another school (${lainNama.data?.length ?? "?"} row(s))`);
        const namaSendiri = await klien.from("institutions").select("name").eq("id", lembaga);
        c.expect(!namaSendiri.error && namaSendiri.data?.length === 1, "the learner cannot read their own school's name");

        // as seeded: a school name with no primary word is not affirmative evidence
        c.expect((await baca()) === null, `as seeded («${namaAsli}») the answer is not null`);

        // a primary word in the school's name, placements on the cohort AND the class
        namai("SD Sintetis Alpha"); dipulihkan.push("name");
        c.expect((await baca()) === "SD", "a primary word in the school's name with a grade-5 cohort and class is not «SD»");

        // the cohort membership ended: the class's PARENT must be read through the learner's own row security
        ubah(`update public.memberships set valid_to = now(), close_reason = 'ENROLLMENT_ENDED' where id = ${lit(memberKohor)}`); dipulihkan.push("member");
        c.expect((await baca()) === "SD", "with only the class membership open, the parent cohort is not read (the answer is not «SD»)");
        ubah(`update public.memberships set valid_to = null, close_reason = null where id = ${lit(memberKohor)}`); dipulihkan.splice(dipulihkan.indexOf("member"), 1);

        // a contrary stage word in the name is not SD, whatever else the name holds
        namai("SD dan SMP Sintetis Alpha");
        c.expect((await baca()) === null, "a contrary stage word in the school's name still gives «SD»");
        namai("SD Sintetis Alpha");

        // two academic periods: the cohort moved to another period of the school
        ubah(`insert into public.academic_periods (institution_id, name, starts_on, ends_on) values (${lit(lembaga)}, 'K1-uji-2099', '2099-01-01', '2099-12-31')`);
        const periodeBaru = psql(`select id from public.academic_periods where institution_id = ${lit(lembaga)} and name = 'K1-uji-2099'`);
        dipulihkan.push("periode");
        ubah(`update public.org_nodes set academic_period_id = ${lit(periodeBaru)} where id = ${lit(kohor)}`); dipulihkan.push("kohor");
        c.expect((await baca()) === null, "a learner whose placements sit in two academic periods is not null");
        ubah(`update public.org_nodes set academic_period_id = ${lit(periodeAsli)} where id = ${lit(kohor)}`); dipulihkan.splice(dipulihkan.indexOf("kohor"), 1);
        c.expect((await baca()) === "SD", "after the cohort is put back in its period the answer is not «SD» again");

        // signed out: nothing is readable, so null
        await klien.auth.signOut();
        c.expect((await baca()) === null, "a signed-out client is not null");
      } finally {
        if (dipulihkan.includes("kohor")) ubah(`update public.org_nodes set academic_period_id = ${lit(periodeAsli)} where id = ${lit(kohor)}`);
        ubah(`update public.memberships set valid_to = null, close_reason = null where id = ${lit(memberKohor)}`);
        ubah(`update public.institutions set name = ${lit(namaAsli)} where id = ${lit(lembaga)}`);
        ubah(`delete from public.academic_periods where institution_id = ${lit(lembaga)} and name = 'K1-uji-2099'`);
      }
      c.expect(psql(`select name from public.institutions where id = ${lit(lembaga)}`) === namaAsli, "the school's name was not put back");
      c.expect(psql(`select count(*) from public.academic_periods where institution_id = ${lit(lembaga)} and name = 'K1-uji-2099'`) === "0", "the test period was not removed");
      return c.verdict("under a seeded learner's own login: as seeded the answer is null; a primary word in the school's name gives «SD» (cohort and class, and the class alone so the parent is read); a contrary stage word and two academic periods give null; the learner reads their own school's nodes and name and nothing of another school; a signed-out client gets null; every row changed was put back");
    },
  },
];
