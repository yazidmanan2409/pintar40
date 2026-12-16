/**
 * AR-79 · M1 · PIN RECOVERY SAYS THE SAME THING WHETHER OR NOT AN ID IS HELD (Sharon, M1-PREREVIEW-5576e3e6 and M1-LUPA-PIN-KEYS-ANSWER: the three red-first items; M1 changes
 * no recovery logic and no wording, so these pin what must stay equal before any hunk is touched).
 *
 *   M1-L01  against the database, rolled back, through recovery_attempt: a HELD id (a live person, wrong PINs) and an UNHELD well-formed id walk the same ladder, step by step,
 *           to the same outcome at every step (WRONG, WRONG, LOCKED, WRONG, WRONG, LOCKED, WRONG, WRONG, SUSPENDED, then SUSPENDED); plant: a body that names the unheld id apart is red.
 *   M1-L02  rendered, PesanPemulihanPin draws Sharon's line (lupa.pin.reset_sekolah, data-l76) under the lock and the stop, PIN_TERKUNCI and PIN_DITANGGUHKAN, in both languages,
 *           once, whatever the wait flag; plants: a render without the line, one that draws it twice, one that draws it only for the stop, are each red.
 *   M1-L03  no sentence of lupa.pin.* (both languages) says an id exists, is held, is unknown or is not registered (the answer of the lock and the stop is the ID's, not an account's);
 *           plants: a sentence that does is red.
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";

// ── M1-L01
const PLANT_DARI = "outcome := 'WRONG'; wait_seconds := null; person_id := null; return next; return;\n  end if;\n\n  if r.level < 2";
const PLANT_KE = "outcome := case when v_person is null then 'TAK-DIKENAL' else 'WRONG' end; wait_seconds := null; person_id := null; return next; return;\n  end if;\n\n  if r.level < 2";

function lariLadder(tanam: boolean): { held: string; unheld: string } | string {
  const tanamSql = tanam
    ? `do $p$ declare v text := pg_get_functiondef('public.recovery_attempt(text,text)'::regprocedure);
       begin
         if position(${lit(PLANT_DARI)} in v) = 0 then raise exception 'PLANT_MISSED in recovery_attempt'; end if;
         execute replace(v, ${lit(PLANT_DARI)}, ${lit(PLANT_KE)});
       end $p$;`
    : "";
  const sql = `begin;
${tanamSql}
create temp table m1_hasil (k text, v text) on commit drop;
do $m1$
declare id_hidup text; p_hidup uuid; v_tiada text := 'ZZZZ' || 'ZZZ7'; r record; s text := ''; u text := ''; n int;
begin
  perform selftest.as_owner();
  select a.person_id, p.pintar_id into p_hidup, id_hidup from public.accounts a join auth.users x on x.id = a.auth_user_id join public.persons p on p.id = a.person_id
    where x.email = 'alpha-admin@synthetic.pintar.test';
  if id_hidup is null then raise exception 'M1 fixture: the seeded person has no PINTAR ID'; end if;
  insert into public.person_pins (person_id, pin_hash) values (p_hidup, extensions.crypt('2817', extensions.gen_salt('bf', 4)))
    on conflict (person_id) do update set pin_hash = excluded.pin_hash, reset_required = false;
  delete from public.recovery_ladder where typed_id in (id_hidup, v_tiada);
  for n in 1..11 loop
    select outcome into r from public.recovery_attempt(id_hidup, '0000'); s := s || r.outcome || ',';
    select outcome into r from public.recovery_attempt(v_tiada, '0000'); u := u || r.outcome || ',';
    -- a lock is let to pass (the same move for both), so the next wrong PIN is taken
    update public.recovery_ladder set locked_until = now() - interval '1 second' where typed_id in (id_hidup, v_tiada) and locked_until is not null;
  end loop;
  insert into m1_hasil values ('held', s), ('unheld', u);
end $m1$;
select (select v from m1_hasil where k = 'held') || '|' || (select v from m1_hasil where k = 'unheld');
rollback;`;
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-At", "-c", sql, process.env.SUPABASE_DB_URL!], { encoding: "utf8" });
  if (r.status !== 0) return `psql: ${(r.stderr || "").trim().split("\n").slice(-2).join(" ")}`;
  const linje = r.stdout.trim().split("\n").filter((x) => x.includes("|")).pop() ?? "";
  const [held, unheld] = linje.split("|");
  return { held: held ?? "", unheld: unheld ?? "" };
}
const lit = (s: string) => `'${s.replace(/'/g, "''")}'`;

// ── M1-L02
export interface Garis { teks: string; tanda: number }
export function periksaGarisL76(html: string): string[] {
  const salah: string[] = [];
  const n = (html.match(/data-l76=""/g) ?? []).length;
  if (n !== 1) salah.push(`Sharon's line is drawn ${n} time(s), not once`);
  return salah;
}
function render(root: string, props: Record<string, unknown>): { ok: boolean; html: string; err: string } {
  const skrip = `const { createElement: h } = await import("react");const { renderToStaticMarkup } = await import("react-dom/server");`
    + `const m = await import("file://" + process.cwd() + "/src/components/aktifkan/LupaPassword.tsx");process.stdout.write(renderToStaticMarkup(h(m.PesanPemulihanPin, JSON.parse(process.env.PROPS))));`;
  const a = spawnSync(process.execPath, ["--import", "tsx", "-e", `(async () => {${skrip}})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
    { cwd: root, encoding: "utf8", env: { ...process.env, PROPS: JSON.stringify(props) } });
  return { ok: a.status === 0, html: a.stdout, err: (a.stderr || "").split("\n").slice(0, 2).join(" ") };
}

// ── M1-L03
const KATA_ADA = /tidak (ditemukan|terdaftar|dikenal)|belum terdaftar|(ID|PINTAR ID) (ini )?(tidak )?(ada|dikenal|terdaftar|dimiliki)|bukan (milik|ID)|not (found|registered|recogni[sz]ed)|does not exist|doesn't exist|unknown (ID|account)|no (such )?(account|ID)|is held|isn't held|not held/i;
const KUNCI_LUPA = ["lupa.pin.judul", "lupa.pin.lede", "lupa.pin.salah", "lupa.pin.terkunci", "lupa.pin.sering", "lupa.pin.reset_sekolah", "lupa.pin.ditangguhkan", "lupa.pin.berakhir"] as const;
export function periksaKataLupa(teks: Record<string, string>): string[] {
  return Object.entries(teks).filter(([, v]) => KATA_ADA.test(v)).map(([k, v]) => `${k}: «${v.slice(0, 60)}» says an id exists, is held or is unknown`);
}

export const m1LupaTests: SelfTest[] = [
  {
    id: "M1-L01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const biasa = lariLadder(false);
      if (!c.expect(typeof biasa !== "string", `the ladder run failed: ${typeof biasa === "string" ? biasa : ""}`)) return c.verdict("");
      const b = biasa as { held: string; unheld: string };
      const harap = "WRONG,WRONG,LOCKED,WRONG,WRONG,LOCKED,WRONG,WRONG,SUSPENDED,SUSPENDED,SUSPENDED,";
      c.expect(b.held === b.unheld, `a held and an unheld id differ at some step: held ${b.held} / unheld ${b.unheld}`);
      c.expect(b.held === harap, `the ladder's steps are not the ones pinned (${b.held})`);
      const tanam = lariLadder(true);
      if (c.expect(typeof tanam !== "string", `the plant run failed: ${typeof tanam === "string" ? tanam : ""}`)) {
        const p = tanam as { held: string; unheld: string };
        c.expect(p.held !== p.unheld, "plant not caught: an unheld id answered apart from a held one and the walk did not see it");
      }
      return c.verdict(`through recovery_attempt, rolled back, a held id (a live person, wrong PINs) and an unheld well-formed id walk the same eleven steps to the same outcomes (${harap}), and a body that names the unheld id apart makes them differ and is seen`);
    },
  },
  {
    id: "M1-L02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const locale of ["id", "en"] as const) {
        for (const [kunci, tunggu] of [["lupa.pin.terkunci", true], ["lupa.pin.ditangguhkan", false]] as const) {
          const r = render(repoRoot, { locale, teks: t(kunci as HleEvent, "public", { locale }), tunggu });
          if (!c.expect(r.ok, `PesanPemulihanPin could not be rendered: ${r.err}`)) continue;
          const salah = periksaGarisL76(r.html);
          c.expect(salah.length === 0, `(${locale}) ${kunci}: ${salah.join("; ")}`);
          c.expect(r.html.includes(t("lupa.pin.reset_sekolah", "public", { locale }).replace(/'/g, "&#x27;")), `(${locale}) ${kunci}: the text of Sharon's line is not on the page`);
        }
      }
      c.expect(periksaGarisL76("<p>refused</p>").length > 0, "plant not caught: a render without the line");
      c.expect(periksaGarisL76('<p data-l76="">a</p><p data-l76="">a</p>').length > 0, "plant not caught: a render that draws the line twice");
      c.expect(periksaGarisL76('<p>stop</p>').length > 0, "plant not caught: a stop without the line");
      return c.verdict("rendered in both languages, PesanPemulihanPin draws Sharon's line (lupa.pin.reset_sekolah, data-l76) exactly once under PIN_TERKUNCI (with and without the wait flag) and PIN_DITANGGUHKAN, with its text; three plants (no line, the line twice, a stop without the line) are each seen");
    },
  },
  {
    id: "M1-L03",
    requires: [],
    run: async () => {
      const c = new Checks();
      const teks: Record<string, string> = {};
      for (const k of KUNCI_LUPA) for (const locale of ["id", "en"] as const) teks[`${k}/${locale}`] = t(k as HleEvent, "public", { locale });
      const nyata = periksaKataLupa(teks);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(Object.keys(teks).length === KUNCI_LUPA.length * 2, "a lupa.pin sentence is missing from the lookup");
      for (const [kata, contoh] of [["an id that is not registered", "PINTAR ID ini tidak terdaftar."], ["an id that does not exist", "That PINTAR ID does not exist."], ["a held id", "This id is held by a person."], ["no such account", "There is no account for it."]] as const)
        c.expect(periksaKataLupa({ x: contoh }).length > 0, `plant not caught: ${kata}`);
      return c.verdict("none of the eight lupa.pin sentences that a refusal, the lock, the stop or the way on can show (both languages) says that an id exists, is held, is unknown or is not registered; four plants (not registered, does not exist, is held, no such account) are each seen");
    },
  },
];
