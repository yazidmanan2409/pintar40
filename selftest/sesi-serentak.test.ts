/**
 * Which answer is final when two requests meet, and whom the database answers, on real connections (acceptance C08 and
 * the refusals). The assessment page reads before it sends a held answer; what the database itself decides is proven
 * here. Committed on new learners' own Pemetaan Awal sittings, which are removed afterwards.
 *
 *   SESI-C01  (a) a second session takes the sitting over while the first sends a later number: the first is refused, the
 *             second's answer is final; (b) two sends of one number for one question: the first recorded stays, the other
 *             is refused PR001 with that number
 *   SESI-D01  another signed-in learner, and somebody signed out, are refused the sitting's paper and answers, sending,
 *             handing in and its state
 *
 * NOT COVERED: a send delayed in transit across two changes of session. Only the database could refuse it, and no change
 * to the database is part of this work (a stated limit).
 */
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const db = () => process.env.SUPABASE_DB_URL!;
const ARG = ["-X", "-v", "ON_ERROR_STOP=1", "-qAt"];

function sekarang(sql: string): { ok: boolean; out: string } {
  const r = spawnSync("psql", [...ARG, "-c", sql, db()], { encoding: "utf8" });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.status === 0 ? "" : (r.stderr ?? "")}`.trim() };
}

/** Its own connection; the result is what it printed, errors with their SQLSTATE and DETAIL. */
function bersamaan(sql: string): Promise<{ ok: boolean; out: string }> {
  return new Promise((selesai) => {
    const p = spawn("psql", [...ARG, "-v", "VERBOSITY=verbose", "-c", sql, db()], { stdio: ["ignore", "pipe", "pipe"] });
    let buf = "";
    p.stdout.setEncoding("utf8");
    p.stderr.setEncoding("utf8");
    p.stdout.on("data", (d: string) => (buf += d));
    p.stderr.on("data", (d: string) => (buf += d));
    p.on("close", (kode) => selesai({ ok: kode === 0, out: buf.trim() }));
  });
}

/** Whether the connection marked `tanda` is holding its transaction. The marker leads the query: the activity view cuts a long one. */
async function tidur(tanda: string): Promise<boolean> {
  for (let i = 0; i < 200; i++) {
    const n = sekarang(`select count(*) from pg_stat_activity where wait_event = 'PgSleep' and query like '%${tanda}%' and pid <> pg_backend_pid()`);
    if (n.ok && n.out !== "0") return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

/** Loads the fixture helpers once; a short tag that keeps this run's learners apart from any other. */
function siapkan(c: Checks, repoRoot: string): string | null {
  for (const f of ["fable01.sql", "fable03.sql", "fable04.sql", "fable06.sql", "fable09.sql"]) {
    const r = spawnSync("psql", [...ARG, "-1", "-f", join(repoRoot, "selftest", "db", f), db()], { encoding: "utf8" });
    if (!c.expect(r.status === 0, `selftest/db/${f} could not be loaded: ${(r.stderr ?? "").trim().split("\n")[0]}`)) return null;
  }
  return randomUUID().slice(0, 8);
}

/** A new learner in the fixture's class with a Pemetaan Awal sitting started on session `sesi`, committed. */
function buatSesi(c: Checks, tag: string, sesi: string): { s: string; u: string } | null {
  const siap = sekarang(`
    begin;
    select selftest.as_owner();
    do $p$
    declare f record; v_k uuid; v_u uuid; v_p uuid; v_e uuid;
    begin
      select * into f from selftest.cycle_fixture();
      select la.node_id into v_k from public.learning_assignments la where la.id = f.la;
      v_u := selftest.f06p10_person('serentak-${tag}');
      select a.person_id into v_p from public.accounts a where a.auth_user_id = v_u;
      insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
      select v_p, e.institution_id, e.academic_period_id, e.programme_id, 'ACTIVE'
        from public.memberships mm join public.enrollments e on e.id = mm.enrollment_id
       where mm.node_id = v_k and mm.valid_to is null limit 1
      returning id into v_e;
      insert into public.memberships (enrollment_id, node_id, academic_period_id)
      select v_e, v_k, e.academic_period_id from public.enrollments e where e.id = v_e;
      perform set_config('request.jwt.claims', json_build_object('sub', v_u, 'role', 'authenticated', 'session_id', '${sesi}')::text, true);
      perform set_config('request.jwt.claim.sub', v_u::text, true);
      set local role authenticated;
      perform public.start_learning_session(f.aa_pre);
      reset role;
    end $p$;
    commit;
    select s.id || ' ' || a.auth_user_id
      from public.accounts a join public.assessment_sessions s on s.person_id = a.person_id
      join auth.users u on u.id = a.auth_user_id
     where u.email = 'serentak-${tag}@bootstrap.pintar.test';`);
  const [s, u] = (siap.out.split("\n").pop() ?? "").split(" ");
  if (!c.expect(siap.ok && /^[0-9a-f-]{36}$/.test(s ?? "") && /^[0-9a-f-]{36}$/.test(u ?? ""), `the sitting could not be made: ${siap.out.slice(0, 300)}`)) return null;
  return { s, u };
}

/** Removes the one sitting and the learner's place in the class; the fixture itself is left as it was. */
function hapusSesi(c: Checks, s: string, u: string) {
  const bersih = sekarang(`
    begin;
    set local session_replication_role = replica;
    delete from public.responses r using public.presented_items p where r.presented_item_id = p.id and p.session_id = '${s}';
    delete from public.presented_item_views where session_id = '${s}';
    delete from public.presented_items where session_id = '${s}';
    delete from public.assessment_sessions where id = '${s}';
    delete from public.memberships m using public.enrollments e, public.accounts a where m.enrollment_id = e.id and e.person_id = a.person_id and a.auth_user_id = '${u}';
    delete from public.enrollments e using public.accounts a where e.person_id = a.person_id and a.auth_user_id = '${u}';
    commit;`);
  c.expect(bersih.ok, `the sitting could not be removed: ${bersih.out.slice(0, 200)}`);
}

/** The claims PostgREST sets for a signed-in caller, then that role. */
const masuk = (u: string, sesi: string) => `select set_config('request.jwt.claims', json_build_object('sub', '${u}', 'role', 'authenticated', 'session_id', '${sesi}')::text, true), `
  + `set_config('request.jwt.claim.sub', '${u}', true); set local role authenticated;`;

export const sesiSerentakTests: SelfTest[] = [
  {
    id: "SESI-C01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const sesiA = randomUUID(), sesiB = randomUUID();
      const punya = buatSesi(c, dunia, sesiA);
      if (!punya) return c.verdict("");
      const { s, u } = punya;

      // single-choice questions only: which one stands second differs from sitting to sitting
      const soal = (n: number) => `(select p.id from public.presented_items p join public.items i on i.id = p.item_id
        where p.session_id = '${s}' and i.item_type = 'MCQ_SINGLE' order by p.position offset ${n - 1} limit 1)`;
      // the answer is built as the owner and handed to the learner's call, as the page hands its own
      const siapJawab = (n: number, benar: boolean) =>
        `select set_config('t.jawab', selftest.f09_answer(${soal(n)}, ${benar})::text, true), set_config('t.soal', ${soal(n)}::text, true);`;
      const catat = (seq: number) => `select outcome from public.record_answer(current_setting('t.soal')::uuid, ${seq}, current_setting('t.jawab')::jsonb);`;
      const kirim = (sesi: string, n: number, seq: number, benar: boolean) => `${siapJawab(n, benar)} ${masuk(u, sesi)} ${catat(seq)} reset role;`;
      // «number:right?» of the answer that counts for question n; an answer is stored as the option's letter, not its place
      const akhir = (n: number) => sekarang(`select r.client_seq || ':' || coalesce((select o.is_correct from public.item_options o
          join public.presented_items q on q.item_id = o.item_id where q.id = r.presented_item_id and o.label = r.value->>'pilihan'), false)
        from public.session_final_responses('${s}') fr join public.responses r on r.presented_item_id = fr.presented_item_id and r.value = fr.value and r.is_final
        where fr.presented_item_id = ${soal(n)} order by r.generasi desc, r.client_seq desc limit 1`).out;
      const nomor = (n: number) => sekarang(`select coalesce(string_agg(client_seq::text, ',' order by client_seq), '') from public.responses where presented_item_id = ${soal(n)}`).out;

      try {
        const satu = sekarang(`begin; ${kirim(sesiA, 1, 1, true)} commit;`);
        c.expect(satu.ok && /RECORDED/.test(satu.out), `the first session's first answer: ${satu.out}`);

        // (a) the takeover holds its transaction open with the second session's answer in it
        const ambil = bersamaan(`/* sesi-c01-a */ begin; ${siapJawab(1, false)} ${masuk(u, sesiB)} select public.lanjutkan_di_sini('${s}'); ${catat(2)}
          select pg_sleep(2); commit;`);
        c.expect(await tidur("sesi-c01-a"), "(a) the takeover was never observed holding its transaction");
        const lama = await bersamaan(`begin; ${kirim(sesiA, 1, 3, true)} commit;`);
        const baru = await ambil;
        c.expect(baru.ok, `(a) the takeover failed: ${baru.out}`);
        c.expect(!lama.ok && /SITTING_NOT_CONTROLLER/.test(lama.out), `(a) the superseded session's send was not refused: ${lama.out.slice(0, 200)}`);
        c.expect(nomor(1) === "1,2" && akhir(1) === "2:false", `(a) numbers ${nomor(1)}, final ${akhir(1)} (expected the second session's, 2:false)`);

        // (b) one number, two sends of different answers, the first still uncommitted
        const dulu = bersamaan(`/* sesi-c01-b */ begin; ${kirim(sesiB, 2, 1, true)} select pg_sleep(2); commit;`);
        c.expect(await tidur("sesi-c01-b"), "(b) the first send was never observed holding its transaction");
        const kemudian = await bersamaan(`begin; ${kirim(sesiB, 2, 1, false)} commit;`);
        const pertama = await dulu;
        c.expect(pertama.ok, `(b) the first send failed: ${pertama.out}`);
        c.expect(!kemudian.ok && /PR001/.test(kemudian.out), `(b) the second send of the same number was not refused PR001: ${kemudian.out.slice(0, 200)}`);
        c.expect(nomor(2) === "1" && akhir(2) === "1:true", `(b) numbers ${nomor(2)}, final ${akhir(2)} (expected 1:true)`);
      } finally {
        hapusSesi(c, s, u);
      }
      return c.verdict("executes on real connections: a takeover beside the superseded session's send (refused SITTING_NOT_CONTROLLER, the takeover's answer final), and two sends of one number (the first stays, the second PR001); not covered: a send delayed in transit across two changes of session");
    },
  },
  {
    id: "SESI-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const dunia = siapkan(c, repoRoot);
      if (!dunia) return c.verdict("");
      const punyaA = buatSesi(c, dunia, randomUUID());
      const punyaB = punyaA && buatSesi(c, `${dunia}-b`, randomUUID());
      try {
        if (!punyaA || !punyaB) return c.verdict("");
        const { s } = punyaA;
        const butir = sekarang(`select id from public.presented_items where session_id = '${s}' order by position limit 1`).out;
        const jawab = sekarang(`select selftest.f09_answer('${butir}', true)::text`).out;
        const sidik = () => sekarang(`select s.status || '|' || (select count(*) from public.responses r join public.presented_items p on p.id = r.presented_item_id where p.session_id = s.id)
          || '|' || (select count(*) from public.assessment_results x where x.session_id = s.id) from public.assessment_sessions s where s.id = '${s}'`).out;
        const sebelum = sidik();
        const kasus: [string, string][] = [
          ["reading the paper", `select count(*) from public.session_paper('${s}')`],
          ["reading the answers", `select count(*) from public.session_answers('${s}')`],
          ["reading the answer rows", `select count(*) from public.responses r join public.presented_items p on p.id = r.presented_item_id where p.session_id = '${s}'`],
          ["sending an answer", `select outcome from public.record_answer('${butir}', 1, $q$${jawab}$q$::jsonb)`],
          ["handing in", `select public.finish_my_session('${s}', '{}'::jsonb)`],
          ["asking how the sitting stands", `select public.pengerjaan_saya('${s}')`],
        ];
        const pemanggil: [string, string][] = [
          ["another signed-in learner", masuk(punyaB.u, randomUUID())],
          ["somebody signed out", `select set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('request.jwt.claim.sub', '', true); set local role anon;`],
        ];
        for (const [siapa, sebagai] of pemanggil) {
          for (const [apa, sql] of kasus) {
            const h = sekarang(`begin; ${sebagai} ${sql}; rollback;`);
            // a refusal, or no row at all
            c.expect(!h.ok || h.out.split("\n").pop() === "0", `${apa} is not refused to ${siapa}: ${h.out.slice(0, 200)}`);
          }
        }
        c.expect(sidik() === sebelum, `the sitting changed: ${sebelum} → ${sidik()}`);
      } finally {
        for (const p of [punyaA, punyaB]) if (p) hapusSesi(c, p.s, p.u);
      }
      return c.verdict("executes as another signed-in learner and as somebody signed out against a sitting: the paper, the answers and their rows, sending, handing in and how it stands are refused, and nothing changes");
    },
  },
];
