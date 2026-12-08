/**
 * T1: two schools a fixture numbers never get one code.
 *
 * L1F4-K01..K08 failed on main 6671ab42 (CI 48010647616) with «duplicate key … institutions_namespace_unique»: l1f4.sql
 * gave schools A and B their codes in ONE update, and both rows read the same snapshot, so both could pick one code.
 * selftest.kode_sekolah (fable01.sql) gives one school per call; the second call sees the first school's code.
 *
 * The clash is FORCED, not waited for: both schools are given the SAME seed, so both candidate streams start with one
 * identical code. The old one-statement shape then raises 23505 (the cause, shown on every run); the helper gives two
 * distinct codes. The plant removes the helper's exclusion of codes already taken, and must go red.
 *
 * Everything runs inside one transaction that is rolled back.
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";

const FN = "selftest.kode_sekolah(uuid,text)";
const PENGECUALIAN = "where not exists (select 1 from public.institutions t where upper(t.namespace) = q.x)";

function lari(plant: boolean): string {
  const tanam = plant
    ? `do $p$ declare v text := pg_get_functiondef('${FN}'::regprocedure);
       begin
         if position('${PENGECUALIAN.replace(/'/g, "''")}' in v) = 0 then raise exception 'PLANT_MISSED in ${FN}'; end if;
         execute replace(v, '${PENGECUALIAN.replace(/'/g, "''")}', 'where true');
       end $p$;`
    : "";
  const sql = `begin;
${tanam}
create temp table t1_hasil (lama text, a text, b text) on commit drop;
do $t1$
declare v_a uuid; v_b uuid; v_lama text := 'ok'; v_ka text; v_kb text;
begin
  insert into public.institutions (name, slug, is_synthetic, is_active)
  values ('Sekolah T1 A', 'sekolah-t1-a-' || md5(random()::text), true, true) returning id into v_a;
  insert into public.institutions (name, slug, is_synthetic, is_active)
  values ('Sekolah T1 B', 'sekolah-t1-b-' || md5(random()::text), true, true) returning id into v_b;
  -- the old shape, both schools in one update, with one seed for both: the cause
  begin
    update public.institutions i set namespace = (select x from generate_series(1, 500) g,
                                                   lateral (select upper(substr(md5('t1-sama' || g), 1, 3)) x) q
                                                  where x ~ '^[A-Z]{3}$' and not exists (select 1 from public.institutions t where upper(t.namespace) = q.x) limit 1)
     where i.id in (v_a, v_b) and i.namespace is null;
  exception when others then v_lama := sqlstate;
  end;
  update public.institutions set namespace = null where id in (v_a, v_b);
  -- the helper, one school per call, the same seed for both
  begin
    v_ka := selftest.kode_sekolah(v_a, 't1-sama');
    v_kb := selftest.kode_sekolah(v_b, 't1-sama');
  exception when others then v_kb := 'ERR:' || sqlstate;
  end;
  insert into t1_hasil values (v_lama, v_ka, v_kb);
end $t1$;
select lama || '|' || coalesce(a, '') || '|' || coalesce(b, '') from t1_hasil;
rollback;`;
  const r = spawnSync("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-qAt", process.env.SUPABASE_DB_URL!], { encoding: "utf8", input: sql });
  if (r.status !== 0) return `PSQL:${(r.stderr || "").trim().split("\n").pop()}`;
  return r.stdout.trim().split("\n").pop() ?? "";
}

export const t1DbTests: SelfTest[] = [
  {
    id: "T1-D01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const [lama, a, b] = lari(false).split("|");
      c.expect(lama === "23505", `the old one-statement shape, with one seed for both schools, answered ${lama}, not 23505: the forced clash did not happen, so this test would prove nothing`);
      c.expect(/^[A-Z]{3}$/.test(a ?? "") && /^[A-Z]{3}$/.test(b ?? ""), `the helper's codes are not three letters A-Z: ${a}, ${b}`);
      c.expect(a !== b, `the helper gave both schools one code (${a}) from one seed`);
      const [, pa, pb] = lari(true).split("|");
      c.expect(pb === "ERR:23505" || (pa !== undefined && pa === pb),
        `with the helper's exclusion of codes already taken removed (the plant), the second school got ${pb}, not the clash: the plant was not seen`);
      return c.verdict("selftest.kode_sekolah gives two schools with one seed two distinct codes A-Z, in one rolled-back transaction, " +
        "while the old one-statement shape with that seed raises 23505; the plant that removes its exclusion is seen");
    },
  },
];
