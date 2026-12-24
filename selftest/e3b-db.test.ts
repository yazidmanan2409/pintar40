/**
 * E3b · PIN recovery never opens a suspended or closed account, and says so exactly as a wrong PIN does (check only; L-76, Sharon
 * 09:14Z). No product change: this pins recovery_attempt's «and not orang_ditangguhkan» (migration 20270116130000) through the
 * route's own function, recovery_by_pin.
 *
 *   E3B-D01  through recovery_by_pin, rolled back: a SUSPENDED person (an open person_suspensions row, ADMINISTRATIVE, and their
 *            Auth users banned by akun_kunci) and a CLOSED person (the open CLOSED_AT_REQUEST row an anonymisation keeps), each
 *            given their RIGHT PIN, get outcome WRONG with no notice, no owner and no recovery grant, and their ladder counts one
 *            failure: the same answer as a wrong PIN for a live person and a well-formed PINTAR ID nobody holds. The control: the
 *            live person's right PIN is OK with a grant. Plant: the condition dropped, the suspended person's right PIN opens.
 *
 * The suspension and closure rows are written directly (as the harness's other fixtures do): the rule under test is the
 * recovery's, which reads only whether such a row stands (orang_ditangguhkan).
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";

const ATURAN = "v_ok := v_ok and not public.orang_ditangguhkan(v_person);";

function lari(plant: boolean): Record<string, unknown> | string {
  const tanam = plant
    ? `do $p$ declare v text := pg_get_functiondef('public.recovery_attempt(text,text)'::regprocedure);
       begin
         if position('${ATURAN}' in v) = 0 then raise exception 'PLANT_MISSED in recovery_attempt'; end if;
         execute replace(v, '${ATURAN}', '-- planted: the suspension condition dropped');
       end $p$;`
    : "";
  const sql = `begin;
${tanam}
create function pg_temp.coba(p_id text, p_pin text) returns text language sql as $f$
  select r.outcome || '/' || coalesce(r.wait_seconds::text, '-') || '/' || coalesce(r.notice, '-') || '/' || (r.owner_auth_user is not null)::text
    from public.recovery_by_pin(p_id, p_pin, encode(extensions.gen_random_bytes(32), 'hex')) r
$f$;
create temp table e3b_hasil (v jsonb) on commit drop;
do $e3b$
declare v jsonb := '{}'::jsonb; r record; v_tiada text := 'ZZZZ' || 'ZZZ9';
  p_hidup uuid; u_hidup uuid; id_hidup text;
  p_henti uuid; u_henti uuid; id_henti text;
  p_tutup uuid; u_tutup uuid; id_tutup text;
begin
  perform selftest.as_owner();
  -- three staff with a finished set-up, an EMAIL account and a known PIN: live, suspended, closed
  select a.person_id, a.auth_user_id, p.pintar_id into p_hidup, u_hidup, id_hidup from public.accounts a
    join auth.users u on u.id = a.auth_user_id join public.persons p on p.id = a.person_id where u.email = 'alpha-admin@synthetic.pintar.test';
  select a.person_id, a.auth_user_id, p.pintar_id into p_henti, u_henti, id_henti from public.accounts a
    join auth.users u on u.id = a.auth_user_id join public.persons p on p.id = a.person_id where u.email = 'alpha-guru@synthetic.pintar.test';
  select a.person_id, a.auth_user_id, p.pintar_id into p_tutup, u_tutup, id_tutup from public.accounts a
    join auth.users u on u.id = a.auth_user_id join public.persons p on p.id = a.person_id where u.email = 'alpha-hod@synthetic.pintar.test';
  if id_hidup is null or id_henti is null or id_tutup is null then raise exception 'E3B fixture: a staff member has no PINTAR ID'; end if;
  insert into public.person_pins (person_id, pin_hash)
    select x, extensions.crypt('2817', extensions.gen_salt('bf', 4)) from unnest(array[p_hidup, p_henti, p_tutup]) x
    on conflict (person_id) do update set pin_hash = excluded.pin_hash, reset_required = false;
  update public.account_setup s set state = 'COMPLETE', completed_at = coalesce(s.completed_at, now())
    from public.accounts a where a.id = s.account_id and a.person_id in (p_hidup, p_henti, p_tutup);
  delete from public.recovery_ladder where typed_id in (id_hidup, id_henti, id_tutup, v_tiada);
  delete from public.person_suspensions where person_id in (p_hidup, p_henti, p_tutup);
  -- suspended: the record, and the account locked as the product locks it
  insert into public.person_suspensions (person_id, category, started_by) values (p_henti, 'ADMINISTRATIVE', p_hidup);
  perform public.akun_kunci(p_henti, true);
  -- closed: the open closure an anonymisation keeps
  insert into public.person_suspensions (person_id, category, started_by) values (p_tutup, 'CLOSED_AT_REQUEST', p_hidup);

  v := jsonb_build_object(
    'henti', pg_temp.coba(id_henti, '2817'),
    'tutup', pg_temp.coba(id_tutup, '2817'),
    'salah', pg_temp.coba(id_hidup, '1357'),
    'tiada', pg_temp.coba(v_tiada, '2817'));
  v := v || jsonb_build_object(
    'tangga', (select jsonb_object_agg(case typed_id when id_henti then 'henti' when id_tutup then 'tutup' when id_hidup then 'salah' else 'tiada' end,
                                       level || '/' || failures)
                 from public.recovery_ladder where typed_id in (id_henti, id_tutup, id_hidup, v_tiada)),
    'hibah', (select count(*) from public.password_recovery_grants g where g.auth_user_id in (u_henti, u_tutup) and g.via = 'PIN'));
  -- the control, after the wrong PIN above: the live person's right PIN opens
  v := v || jsonb_build_object('benar', pg_temp.coba(id_hidup, '2817'));
  v := v || jsonb_build_object('hibah_benar', (select count(*) from public.password_recovery_grants g where g.auth_user_id = u_hidup and g.via = 'PIN'));
  insert into e3b_hasil values (v);
end $e3b$;
select v::text from e3b_hasil;
rollback;`;
  const r = spawnSync("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-qAt", process.env.SUPABASE_DB_URL!], { encoding: "utf8", input: sql });
  if (r.status !== 0) return `PSQL:${(r.stderr || "").trim().split("\n").pop()}`;
  try { return JSON.parse(r.stdout.trim().split("\n").pop() ?? "") as Record<string, unknown>; } catch { return `UNREADABLE:${r.stdout.slice(0, 200)}`; }
}

export const e3bDbTests: SelfTest[] = [
  {
    id: "E3B-D01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const v = lari(false);
      if (typeof v === "string") { c.expect(false, `the world did not run: ${v}`); return c.verdict(""); }
      const salah = "WRONG/-/-/false";
      c.expect(v.salah === salah && v.tiada === salah, `the reference answers are not WRONG with nothing else: wrong PIN ${v.salah}, unknown ID ${v.tiada}`);
      c.expect(v.henti === salah, `a suspended person's right PIN answered ${v.henti}, not exactly a wrong PIN's ${salah}`);
      c.expect(v.tutup === salah, `a closed person's right PIN answered ${v.tutup}, not exactly a wrong PIN's ${salah}`);
      const tangga = (v.tangga ?? {}) as Record<string, string>;
      c.expect(tangga.henti === "0/1" && tangga.tutup === "0/1" && tangga.salah === "0/1" && tangga.tiada === "0/1",
        `each attempt does not count one failure on its ladder alike: ${JSON.stringify(tangga)}`);
      c.expect(Number(v.hibah) === 0, `a recovery grant was issued to a suspended or closed account: ${v.hibah}`);
      c.expect(v.benar === "OK/-/PULIH_PIN/true" && Number(v.hibah_benar) === 1, `the control (a live person's right PIN) did not open: ${v.benar}, grants ${v.hibah_benar}`);
      const p = lari(true);
      c.expect(typeof p !== "string" && p.henti !== salah,
        `with the suspension condition dropped (the plant) the suspended person's right PIN still answered ${typeof p === "string" ? p : p.henti}: the plant was not seen`);
      return c.verdict("through recovery_by_pin, a suspended and a closed person's right PIN each answer exactly as a wrong PIN and an unknown ID do " +
        "(WRONG, no notice, no owner, no grant, one failure on the ladder) while a live person's right PIN opens; the plant that drops the condition is seen");
    },
  },
];
