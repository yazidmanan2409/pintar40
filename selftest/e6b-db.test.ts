/**
 * E6b (L-152): the locks of the last-administrator rule are proved by removal on two REAL connections, where E6 could not (E6-PATHS-RECORD §3 F-1 and F-2).
 *
 *   E6B-C01  (F-2) minta_akun's own lock: two administrators of a school close their own accounts at once. Unplanted, the second connection WAITS (an
 *            ungranted advisory lock read in pg_locks, no sleep); with the `kunci_admin_sekolah` call taken out of minta_akun it does not wait and is answered
 *            «accepted» while the first has not committed, which is how a school ends with no usable administrator. Nothing is committed by the race.
 *   E6B-C02  (F-1) «Akhiri tugas»; E6B-C03 (F-1) «Ubah peran»: the guard's school locks, proved for the path that is held, in E6's own shape, by something else.
 *            akhiri_tugas_staf and ubah_peran lock the person THEY END (`persons ... for update`), and the first connection's revocation takes a key-share on
 *            its own actor's person row through role_assignments_revoked_by_fkey: when the loser ends the winner's actor the two collide whatever the guard does
 *            (E6-PATHS-RECORD §5). So three states are run, five times each, for each path:
 *              unplanted                                  green: the loser waits and is refused ROLE_LAST_SCHOOL_ADMIN once the first commits
 *              the path's target-person lock out ONLY     green: the loser still waits (read in pg_locks) and is refused, now held by the GUARD's own
 *                                                         school lock: this is the proof that the guard's locks carry the path by themselves
 *              the target-person lock AND both school locks of peran_terakhir_kode out   red: the loser does not wait, is accepted, and the school would end
 *                                                         with no usable administrator
 *            Not run: the shape «two third-party actors end the two administrators» (E6-PATHS-RECORD §6): it cannot lose the race, see there.
 *
 * Discipline, as E6-C01: the plant is a COMMITTED create or replace (two connections need it), restored in `finally`, the four definitions compared at the start
 * and at the end, the test refusing any database but the local one. No sleep decides anything: the first connection is held until the second is seen to wait
 * (an ungranted lock of its backend in pg_locks) or to answer; a deadline only fails a run that did neither. What the race writes is rolled back, except the
 * temporary second administrator's appointment (committed, as B0-C01 does) and the first connection's revocation of it (committed in the colliding states, as
 * B0-C01's): each temporary role is ended again in `finally`.
 */
import { spawn, spawnSync, type ChildProcessWithoutNullStreams } from "node:child_process";
import { join } from "node:path";
import { Checks, type SelfTest, type Verdict } from "./lib";

const EMAIL = { sys: "sysadmin@synthetic.pintar.test", admin: "alpha-admin@synthetic.pintar.test", guru: "alpha-guru@synthetic.pintar.test",
  hod: "alpha-hod@synthetic.pintar.test", dean: "alpha-dean@synthetic.pintar.test" } as const;
const ALASAN = "uji E6b: alasan yang cukup panjang";
const ULANGAN = 5;
const SEKOLAH = "PR160:ROLE_LAST_SCHOOL_ADMIN";

const MINTA = "public.minta_akun(text,boolean)";
const TERAKHIR = "public.peran_terakhir_kode(uuid,boolean)";
const AKHIRI = "public.akhiri_tugas_staf(uuid,uuid,text,text,date)";
const UBAH = "public.ubah_peran(uuid,uuid,jsonb,uuid[],text,text,boolean,boolean)";

function db(): string { return process.env.SUPABASE_DB_URL!; }
function psql(sql: string): { ok: boolean; out: string; err: string } {
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-qAt", "-c", sql, db()], { encoding: "utf8" });
  const err = (r.stderr || "").trim().split("\n").find((l) => /ERROR/.test(l)) ?? (r.stderr || "").trim().split("\n").pop() ?? "";
  return { ok: r.status === 0, out: (r.stdout || "").trim(), err };
}
const definisi = (fn: string) => psql(`select pg_get_functiondef('${fn}'::regprocedure)`).out;
function pasang(def: string): boolean {
  return spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-c", def, db()], { encoding: "utf8" }).status === 0;
}

/** One psql connection kept open: statements are written to it and its answers read as lines (stderr lines carry «ERR»). */
class Sesi {
  private p: ChildProcessWithoutNullStreams;
  baris: string[] = [];
  private sisa = "";
  constructor() {
    this.p = spawn("psql", ["-qAt", "-v", "ON_ERROR_STOP=0", db()], { stdio: ["pipe", "pipe", "pipe"] });
    this.p.stdout.setEncoding("utf8"); this.p.stderr.setEncoding("utf8");
    const masuk = (d: string) => { this.sisa += d; const b = this.sisa.split("\n"); this.sisa = b.pop() ?? ""; this.baris.push(...b.filter((x) => x.length)); };
    this.p.stdout.on("data", masuk);
    this.p.stderr.on("data", (d: string) => masuk(d.split("\n").map((x) => (x ? `ERR\t${x}` : x)).join("\n")));
  }
  kirim(sql: string) { this.p.stdin.write(sql.endsWith("\n") ? sql : `${sql}\n`); }
  ada(awalan: string): string | undefined { return this.baris.find((x) => x.startsWith(awalan)); }
  async keluar() { try { this.p.stdin.end(); } catch { /* closed */ } await new Promise<void>((ok) => { this.p.on("close", () => ok()); setTimeout(ok, 3000); }); }
}
const tunggu = async (kondisi: () => boolean, ms: number) => { const t0 = Date.now(); while (!kondisi() && Date.now() - t0 < ms) await new Promise((ok) => setTimeout(ok, 20)); return kondisi(); };

type Dunia = { inst: string; a: string; g: string; ra_a: string; sidikA: string };
function dunia(repoRoot: string): Dunia | string {
  spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-1", "-f", join(repoRoot, "selftest", "db", "fable01.sql"), db()], { encoding: "utf8" });
  const orang = (e: string) => `(select ac.person_id from public.accounts ac join auth.users u on u.id = ac.auth_user_id where u.email = '${e}')`;
  const r = psql(`select jsonb_build_object('inst', ra.institution_id, 'a', ra.person_id, 'ra_a', ra.id, 'g', ${orang(EMAIL.guru)},
      'lain', (select count(*) from public.role_assignments x where x.role = 'INSTITUTION_ADMIN' and x.institution_id = ra.institution_id and x.revoked_at is null
                  and now() < x.valid_until and x.person_id <> ra.person_id),
      'sidik', public.staf_sidik(ra.person_id, ra.institution_id))::text
    from public.role_assignments ra where ra.person_id = ${orang(EMAIL.admin)} and ra.role = 'INSTITUTION_ADMIN' and ra.revoked_at is null and ra.scope_node_id = ra.institution_id`);
  if (!r.ok || !r.out) return `the synthetic world could not be read: ${r.err || "no Alpha administrator"}`;
  const v = JSON.parse(r.out) as { inst: string; a: string; ra_a: string; g: string; lain: number; sidik: string };
  if (!v.inst || !v.g || Number(v.lain) !== 0) return `the synthetic world is not as seeded: ${v.lain} other Alpha administrator(s)`;
  return { inst: v.inst, a: v.a, g: v.g, ra_a: v.ra_a, sidikA: v.sidik };
}

/** The second school administrator, appointed and committed by the platform admin. */
function tunjuk(d: Dunia, sementara: string[], orang: string = d.g): string {
  const r = psql(`begin; select selftest.as_user('${EMAIL.sys}'); select 'ID=' || public.grant_role('${orang}', 'INSTITUTION_ADMIN', '${d.inst}', now() + interval '30 days'); commit;`);
  const ra = /ID=([0-9a-f-]{36})/.exec(r.out)?.[1] ?? "";
  if (ra) sementara.push(ra);
  return ra;
}
const usable = (d: Dunia) => `select count(*) from public.admin_dapat_dipakai('INSTITUTION_ADMIN', '${d.inst}')`;

type Hasil = { menunggu: boolean; jenis: string; hasil: string; sisa: string; ket: string };
/**
 * One race. The first connection does its act and HOLDS. The second, started while it holds, does its act inside a block that reports what it was answered;
 * the run reads, in pg_locks, whether the second connection comes to wait, and ends the first (`akhir`). The second is always rolled back.
 */
async function balapan(d: Dunia, menang: { email: string; sql: string }, kalah: { email: string; sql: string }, akhir: "commit" | "rollback"): Promise<Hasil> {
  const s1 = new Sesi(); const s2 = new Sesi();
  try {
    s1.kirim(`begin;`); s1.kirim(`select selftest.as_user('${menang.email}');`);
    s1.kirim(`select 'A1' || chr(9) || 'ok' from (${menang.sql}) x;`);
    if (!(await tunggu(() => !!s1.ada("A1\t") || !!s1.ada("ERR"), 20000)) || !s1.ada("A1\t")) return { menunggu: false, jenis: "", hasil: "", sisa: "", ket: `the first connection said ${s1.ada("ERR") ?? "nothing"}` };
    s2.kirim(`begin;`); s2.kirim(`select selftest.as_user('${kalah.email}');`); s2.kirim(`select 'B0' || chr(9) || pg_backend_pid();`);
    if (!(await tunggu(() => !!s2.ada("B0\t"), 20000))) return { menunggu: false, jenis: "", hasil: "", sisa: "", ket: "the second connection did not start" };
    const pid = (s2.ada("B0\t") ?? "").split("\t")[1];
    s2.kirim(`do $r$ declare v_o text; v_s text; v_d text; v_m text;
      begin
        begin ${kalah.sql.replace(/^select /, "perform ")}; v_o := 'accepted';
        exception when others then get stacked diagnostics v_s = returned_sqlstate, v_d = pg_exception_detail, v_m = message_text;
          v_o := v_s || ':' || coalesce(nullif(v_d, ''), left(v_m, 60)); end;
        perform set_config('e6b.hasil', v_o, true);
      end $r$;`);
    s2.kirim(`reset role; select 'B1' || chr(9) || current_setting('e6b.hasil') || '|' || (${usable(d)});`);
    // wait until the second connection is seen to WAIT (an ungranted lock of its backend) or has answered; the deadline only fails a run that did neither
    let jenis = ""; let menunggu = false; const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      if (s2.ada("B1\t")) break;
      jenis = psql(`select coalesce(string_agg(distinct l.locktype, ','), '') from pg_locks l where l.pid = ${pid} and not l.granted`).out;
      if (jenis) { menunggu = true; break; }
      await new Promise((ok) => setTimeout(ok, 15));
    }
    s1.kirim(akhir === "commit" ? `commit;` : `rollback;`);
    const ok = await tunggu(() => !!s2.ada("B1\t"), 20000);
    const b1 = (s2.ada("B1\t") ?? "").split("\t")[1] ?? "";
    const [hasil, sisa] = b1.split("|");
    s2.kirim(`rollback;`);
    if (process.env.E6B_DEBUG) process.stderr.write(`E6B run: waited=${menunggu} on «${jenis}» answered «${hasil}» usable=${sisa} ${ok ? "" : "(no answer)"}\n`);
    return { menunggu, jenis, hasil: hasil ?? "", sisa: sisa ?? "", ket: ok ? "" : "the second connection never answered" };
  } finally { await s1.keluar(); await s2.keluar(); }
}

async function uji(c: Checks, repoRoot: string, tubuh: (d: Dunia, sementara: string[], asli: Record<string, string>) => Promise<string>): Promise<Verdict> {
  if (!/@(127\.0\.0\.1|localhost)[:/]/.test(db())) { c.expect(false, "the plant is committed, so it runs only against the local stack (127.0.0.1 or localhost)"); return c.verdict(""); }
  const d = dunia(repoRoot);
  if (typeof d === "string") { c.expect(false, d); return c.verdict(""); }
  const asli: Record<string, string> = { [MINTA]: definisi(MINTA), [TERAKHIR]: definisi(TERAKHIR), [AKHIRI]: definisi(AKHIRI), [UBAH]: definisi(UBAH) };
  for (const [fn, def] of Object.entries(asli)) c.expect(def.length > 0, `${fn} could not be read`);
  c.expect(/kunci_admin_sekolah/.test(asli[MINTA]) && /kunci_admin_sekolah/.test(asli[TERAKHIR]) && /institutions i where i\.id = r\.institution_id for update/.test(asli[TERAKHIR])
    && /from public\.persons where id = p_person for update/.test(asli[AKHIRI]) && /from public\.persons where id = p_person for update/.test(asli[UBAH]),
    "at the start a lock is already missing from minta_akun, peran_terakhir_kode, akhiri_tugas_staf or ubah_peran (a plant left behind?)");
  if (Object.values(asli).some((x) => !x)) return c.verdict("");
  const sementara: string[] = [];
  let teks = "";
  try { teks = await tubuh(d, sementara, asli); } finally {
    for (const [fn, def] of Object.entries(asli)) {
      if (definisi(fn) !== def) { c.expect(false, `${fn} differed from its definition at the start (it is put back now)`); pasang(def); }
    }
    for (const ra of sementara) psql(`begin; select selftest.as_user('${EMAIL.sys}'); select public.revoke_role('${ra}', '${ALASAN}') from public.role_assignments x where x.id = '${ra}' and x.revoked_at is null; commit;`);
  }
  const akhir = psql(`select (select count(*) from public.role_assignments x where x.id = '${d.ra_a}' and x.revoked_at is null) || ',' || (${usable(d)})`).out;
  c.expect(akhir === "1,1", `after the races the seeded administrator reads ${akhir}; expected the one standing and the school's one usable administrator`);
  return c.verdict(teks);
}

const orangDari = (email: string) => psql(`select ac.person_id from public.accounts ac join auth.users u on u.id = ac.auth_user_id where u.email = '${email}'`).out;

/** Plants: text removed from a function's own definition, a line at a time; a line not found fails the plant. */
const tanpa = (def: string, ...res: RegExp[]): string | null => {
  let jadi = def;
  for (const re of res) { const lalu = jadi; jadi = jadi.replace(re, ""); if (jadi === lalu) return null; }
  return jadi;
};
const KUNCI_MINTA = /\n\s*perform public\.kunci_admin_sekolah\(v_sekolah\);/;
const KUNCI_SEKOLAH_ADV = /\n\s*if p_kunci then perform public\.kunci_admin_sekolah\(array\[r\.institution_id\]\); end if;/;
const KUNCI_SEKOLAH_BARIS = /\n\s*if p_kunci then perform 1 from public\.institutions i where i\.id = r\.institution_id for update; end if;/;
const KUNCI_ORANG_AKHIRI = /\n\s*perform 1 from public\.persons where id = p_person for update;/;
const KUNCI_ORANG_UBAH = /\n\s*if p_terapkan then perform 1 from public\.persons where id = p_person for update; end if;/;

export const e6bTests: SelfTest[] = [
  {
    id: "E6B-C01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      return uji(c, repoRoot, async (d, sementara, asli) => {
        // the second administrator is appointed once (nothing in this race ends it): it closes first and holds; the first administrator closes second;
        // nothing is committed by either
        if (!c.expect(!!tunjuk(d, sementara), "the second school administrator could not be appointed")) return "";
        const ngerjakan = async () =>
          balapan(d, { email: EMAIL.guru, sql: `select public.minta_akun('CLOSE', true)` }, { email: EMAIL.admin, sql: `select public.minta_akun('CLOSE', true)` }, "rollback");
        for (let i = 1; i <= ULANGAN; i++) {
          const h = await ngerjakan();
          if (h) {
            c.expect(h.ket === "", `unplanted run ${i}: ${h.ket}`);
            c.expect(h.menunggu && /advisory/.test(h.jenis), `unplanted run ${i}: the second closure did not wait on the school's advisory lock (read in pg_locks: «${h.jenis}»)`);
            c.expect(h.hasil === "accepted", `unplanted run ${i}: after the first rolled back the second was answered ${h.hasil}; expected accepted (the first administrator stood)`);
          }
        }
        const dengan = tanpa(asli[MINTA], KUNCI_MINTA);
        if (!c.expect(dengan !== null, "the plant could not be made: the kunci_admin_sekolah call was not found in minta_akun")) return "";
        try {
          if (!c.expect(pasang(dengan!), "the plant could not be applied")) return "";
          for (let i = 1; i <= ULANGAN; i++) {
            const h = await ngerjakan();
            if (h) {
              c.expect(h.ket === "", `planted run ${i}: ${h.ket}`);
              c.expect(!h.menunggu && h.hasil === "accepted", `planted run ${i}: with the lock taken out the second closure ${h.menunggu ? `still waited («${h.jenis}»)` : "did not wait"} and was answered ${h.hasil}; expected no wait and «accepted»`);
              // the school's other administrator is closing too: both decided on a count that still held the other
              c.expect(h.sisa === "1", `planted run ${i}: the second closure's own transaction counted ${h.sisa} usable administrator(s); expected 1 (the first, not yet committed)`);
            }
          }
        } finally { pasang(asli[MINTA]); }
        c.expect(definisi(MINTA) === asli[MINTA], "minta_akun was not restored to its own definition after the plant");
        for (let i = 1; i <= ULANGAN; i++) {
          const h = await ngerjakan();
          if (h) c.expect(h.menunggu && /advisory/.test(h.jenis) && h.hasil === "accepted", `restored run ${i}: the second closure did not wait on the advisory lock again («${h.jenis}», ${h.hasil})`);
        }
        return `two school administrators closing their own accounts at once: unplanted the second connection waits on the school's advisory lock (read in pg_locks, ${ULANGAN} of ${ULANGAN}); with the kunci_admin_sekolah call taken out of minta_akun it does not wait and is answered accepted while the first has not committed (${ULANGAN} of ${ULANGAN}); minta_akun is restored exactly and waits again (${ULANGAN} of ${ULANGAN}); nothing is committed by the race`;
      });
    },
  },
  ...([
    { id: "E6B-C02", nama: "«Akhiri tugas»", fn: AKHIRI, orang: KUNCI_ORANG_AKHIRI, sql: (d: Dunia) => `select public.akhiri_tugas_staf('${d.a}', '${d.inst}', 'RESIGNATION', '${ALASAN}', null)` },
    { id: "E6B-C03", nama: "«Ubah peran»", fn: UBAH, orang: KUNCI_ORANG_UBAH, sql: (d: Dunia) => `select public.ubah_peran('${d.a}', '${d.inst}', '[]'::jsonb, array['${d.ra_a}'::uuid], '${ALASAN}', '${d.sidikA}', true, true)` },
  ] as const).map((p): SelfTest => ({
    id: p.id,
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      return uji(c, repoRoot, async (d, sementara, asli) => {
        /** The administrator revokes the second administrator's role and holds; the second administrator ends the first with the path under test. */
        const ngerjakan = async (nama: string) => {
          const g = tunjuk(d, sementara);
          if (!c.expect(!!g, `${nama}: the second school administrator could not be appointed`)) return null;
          return balapan(d, { email: EMAIL.admin, sql: `select public.revoke_role('${g}', '${ALASAN}')` }, { email: EMAIL.guru, sql: p.sql(d) }, "commit");
        };
        const lari = async (nama: string, tanamanFn: string | null, tanamanTerakhir: string | null, harap: "tahan" | "kalah") => {
          try {
            if (tanamanFn !== null && !c.expect(pasang(tanamanFn), `${nama}: the plant could not be applied to ${p.nama}`)) return;
            if (tanamanTerakhir !== null && !c.expect(pasang(tanamanTerakhir), `${nama}: the plant could not be applied to peran_terakhir_kode`)) return;
            for (let i = 1; i <= ULANGAN; i++) {
              const h = await ngerjakan(`${nama}, run ${i}`);
              if (!h) continue;
              c.expect(h.ket === "", `${nama}, run ${i}: ${h.ket}`);
              if (harap === "tahan") {
                c.expect(h.menunggu && h.hasil === SEKOLAH, `${nama}, run ${i}: the loser ${h.menunggu ? "waited" : "did not wait"} and was answered ${h.hasil}; expected a wait and ${SEKOLAH}`);
              } else {
                c.expect(!h.menunggu && h.hasil === "accepted", `${nama}, run ${i}: the loser ${h.menunggu ? `waited («${h.jenis}»)` : "did not wait"} and was answered ${h.hasil}; expected no wait and «accepted» (the race lost)`);
              }
            }
          } finally { for (const [fn, def] of Object.entries(asli)) if (definisi(fn) !== def) pasang(def); }
          for (const [fn, def] of Object.entries(asli)) c.expect(definisi(fn) === def, `${nama}: ${fn} was not restored to its own definition`);
        };
        // 1. unplanted: green
        await lari("unplanted", null, null, "tahan");
        // 2. the target-person lock of the path taken out ONLY: still green, now held by the guard's school locks alone (read: the wait is an advisory lock)
        const hanyaOrang = tanpa(asli[p.fn], p.orang);
        if (!c.expect(hanyaOrang !== null, `the plant could not be made: the target-person lock was not found in ${p.nama}`)) return "";
        await lari("target-person lock out", hanyaOrang, null, "tahan");
        // 2b. the same state: what the loser waits on is the guard's advisory lock (the school's), not a row lock
        {
          try {
            pasang(hanyaOrang!);
            const g = tunjuk(d, sementara);
            const h = g ? await balapan(d, { email: EMAIL.admin, sql: `select public.revoke_role('${g}', '${ALASAN}')` }, { email: EMAIL.guru, sql: p.sql(d) }, "commit") : null;
            c.expect(!!h && h.menunggu && /advisory/.test(h.jenis), `with only the target-person lock out the loser waits on «${h?.jenis}»; expected the school's advisory lock`);
          } finally { pasang(asli[p.fn]); }
        }
        // 3. the target-person lock AND both school locks out: red
        const sekolahOut = tanpa(asli[TERAKHIR], KUNCI_SEKOLAH_ADV, KUNCI_SEKOLAH_BARIS);
        if (!c.expect(sekolahOut !== null, "the plant could not be made: a school lock was not found in peran_terakhir_kode")) return "";
        await lari("target-person lock and both school locks out", hanyaOrang, sekolahOut, "kalah");
        return `${p.nama}, the first administrator revoking the second administrator's role while the second ends the first (five runs of each state): unplanted the loser waits and is refused ${SEKOLAH}; `
          + `with only ${p.nama}'s own lock on the person it ends taken out the loser still waits, now on the school's advisory lock, and is refused (the guard's locks hold the path alone); with that lock and both school locks of peran_terakhir_kode taken out `
          + `the loser does not wait and is accepted (the race lost); each function is restored exactly and compared at the start and the end`;
      });
    },
  })),
  // F-1, Sharon's refinement (E6-PATHS-RECORD §6): FOUR administrators and two DISJOINT acts, so that neither the target-person lock nor the revoked_by foreign key
  // can serialise them (different targets, different actors): only the guard's school locks can. Two connections, nothing committed by the race.
  ...([
    { id: "E6B-C04", nama: "«Akhiri tugas»", fn: AKHIRI, orang: KUNCI_ORANG_AKHIRI, sql: (d: Dunia, t: string) => `select public.akhiri_tugas_staf('${t}', '${d.inst}', 'RESIGNATION', '${ALASAN}', null)` },
    { id: "E6B-C05", nama: "«Ubah peran»", fn: UBAH, orang: KUNCI_ORANG_UBAH, sql: (d: Dunia, t: string, ra: string, sidik: string) => `select public.ubah_peran('${t}', '${d.inst}', '[]'::jsonb, array['${ra}'::uuid], '${ALASAN}', '${sidik}', true, true)` },
  ] as const).map((p): SelfTest => ({
    id: p.id,
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      return uji(c, repoRoot, async (d, sementara, asli) => {
        const h = orangDari(EMAIL.hod); const de = orangDari(EMAIL.dean);
        if (!c.expect(!!h && !!de, "the two other synthetic personas could not be read")) return "";
        const raG = tunjuk(d, sementara); const raH = tunjuk(d, sementara, h); const raD = tunjuk(d, sementara, de);
        if (!c.expect(!!raG && !!raH && !!raD, "the three other school administrators could not be appointed")) return "";
        const sidikG = psql(`select public.staf_sidik('${d.g}', '${d.inst}')`).out; const sidikD = psql(`select public.staf_sidik('${de}', '${d.inst}')`).out;
        if (!c.expect(!!sidikG && !!sidikD, "the two seals could not be read")) return "";
        // the administrator ends G and holds; H ends D at the same time: different actors and different targets
        const lari = async (nama: string, tanamanFn: string | null, tanamanTerakhir: string | null, harap: "tunggu" | "lolos") => {
          try {
            if (tanamanFn !== null && !c.expect(pasang(tanamanFn), `${nama}: the plant could not be applied to ${p.nama}`)) return;
            if (tanamanTerakhir !== null && !c.expect(pasang(tanamanTerakhir), `${nama}: the plant could not be applied to peran_terakhir_kode`)) return;
            for (let i = 1; i <= ULANGAN; i++) {
              const r = await balapan(d, { email: EMAIL.admin, sql: p.sql(d, d.g, raG, sidikG) }, { email: EMAIL.hod, sql: p.sql(d, de, raD, sidikD) }, "rollback");
              c.expect(r.ket === "", `${nama}, run ${i}: ${r.ket}`);
              if (harap === "tunggu") c.expect(r.menunggu && /advisory/.test(r.jenis) && r.hasil === "accepted", `${nama}, run ${i}: the second act ${r.menunggu ? `waited on «${r.jenis}»` : "did not wait"} and was answered ${r.hasil}; expected a wait on the school's advisory lock and «accepted» once the first rolled back`);
              else c.expect(!r.menunggu && r.hasil === "accepted", `${nama}, run ${i}: the second act ${r.menunggu ? `waited («${r.jenis}»)` : "did not wait"} and was answered ${r.hasil}; expected no wait`);
            }
          } finally { for (const [fn, def] of Object.entries(asli)) if (definisi(fn) !== def) pasang(def); }
          for (const [fn, def] of Object.entries(asli)) c.expect(definisi(fn) === def, `${nama}: ${fn} was not restored to its own definition`);
        };
        await lari("unplanted", null, null, "tunggu");
        const sekolahOut = tanpa(asli[TERAKHIR], KUNCI_SEKOLAH_ADV, KUNCI_SEKOLAH_BARIS);
        if (!c.expect(sekolahOut !== null, "the plant could not be made: a school lock was not found in peran_terakhir_kode")) return "";
        await lari("both school locks out", null, sekolahOut, "lolos");
        return `${p.nama}, four school administrators, two disjoint acts (one administrator ends the second while the third ends the fourth; five runs of each state): unplanted the second act waits on the school's advisory lock (read in pg_locks) and is accepted once the first rolled back; `
          + `with both school locks of peran_terakhir_kode taken out it does not wait: nothing else serialises two acts with different actors and different targets; each function is restored exactly and compared at the start and the end; nothing is committed by the race`;
      });
    },
  })),
];
