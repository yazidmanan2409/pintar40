/**
 * E5 · L-38 transfer: one rule for a closed source, and the receiving school is told only that the transfer cannot be carried out (migration 20270131170000).
 *
 * transfer_execute refused a closed source enrolment with PR040 / TRANSFER_SOURCE_CLOSED to whoever pressed, and either school may press, so the RECEIVING school
 * learned that the sender's enrolment had closed and why. The rule is now transfer_source_usable's alone (internal), asked by transfer_execute and by the codes-only
 * read transfer_actions; WHO is told the cause is decided in the database from the caller's own authority.
 *
 * One world over the C1W harness (two schools: the cycle school and `lain`'s), rolled back. A learner enrolled at the sending school; an AUTHORIZED transfer to the
 * other school written by the harness's hand (a reason text of the SENDING school on it); then the source enrolment closes.
 *
 *   E5-D01  an open source: both sides read TRANSFER_EXECUTABLE; closed: the sending school's admin reads TRANSFER_SOURCE_CLOSED, the receiving school's admin
 *           reads ONLY TRANSFER_NOT_EXECUTABLE, a caller who holds authority at both (Admin platform) the sender's view; a teacher, a learner and a missing transfer
 *           read the same empty answer; the answer is exactly one code (no reason, date, count or name); a PENDING source is usable (the helper's rule, not a copy)
 *   E5-D02  the press: the sending side gets PR040 / TRANSFER_SOURCE_CLOSED with the message as before; the receiving side gets PR040 / TRANSFER_NOT_EXECUTABLE and
 *           its RAW message, detail and hint carry none of the sender's facts; nothing is written either way
 *   E5-D03  grants (aclexplode), registry row, signature; plants: a second copy of the rule in the read that disagrees, the side taken from the wrong test, the
 *           sender's reason carried in the receiver's answer, a raw message with the sender's fact: each seen
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, paksa } from "./c1w.test";
import { psql } from "./bob26.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const AKSI = "public.transfer_actions(uuid)";
const JALAN = "public.transfer_execute(uuid)";
type Tanam = { fn: string; dari: string; jadi: string };
const ALASAN_PENGIRIM = "Alasan sekolah asal E5 tidak boleh sampai ke sekolah tujuan";

const aksi = (k: string, siapa: string | null, t: string) => langkah(k, siapa, `select coalesce(public.transfer_actions(${t})::text, 'null')`);
/** the press, its raw answer: sqlstate | detail | message | hint (or «dijalankan») */
const tekan = (k: string, siapa: string | null, t: string) => langkah(k, siapa, `select pg_temp.e5_coba(${t})`);

function dunia(tanaman: Tanam[]): string[] {
  return [
    lakukan(null, `create function pg_temp.e5_coba(p uuid) returns text language plpgsql as $f$
      declare s text; d text; m text; h text;
      begin
        perform public.transfer_execute(p);
        return 'dijalankan';
      exception when others then
        get stacked diagnostics s = returned_sqlstate, d = pg_exception_detail, m = message_text, h = pg_exception_hint;
        return s || '|' || coalesce(d, '') || '|' || coalesce(m, '') || '|' || coalesce(h, '');
      end $f$`),
    `perform pg_temp.c1_murid('m1');`,
    // the transfer: from m1's enrolment at the cycle school to the other school, AUTHORIZED (the harness's hand), with the SENDING school's reason on it
    paksa(`insert into public.transfers (id, person_id, from_enrollment_id, from_institution_id, to_institution_id, to_academic_period_id, status, record_classes, consent, reason, created_at)
        select gen_random_uuid(), e.person_id, e.id, e.institution_id, ${G("lain_inst")}, (select p.id from public.academic_periods p where p.institution_id = ${G("lain_inst")} order by p.starts_on desc limit 1),
               'AUTHORIZED', '{}', '{}'::jsonb, ${lit(ALASAN_PENGIRIM)}, now()
          from public.enrollments e where e.person_id = ${G("p_m1")} and e.status = 'ACTIVE' limit 1`),
    `perform set_config('c1.t', (select t.id::text from public.transfers t where t.person_id = ${G("p_m1")} order by t.created_at desc limit 1), true);`,
    `perform set_config('c1.en', (select t.from_enrollment_id::text from public.transfers t where t.id = ${G("t")}), true);`,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    // the source is open: both sides may execute
    aksi("o_pengirim", "admin", G("t")), aksi("o_penerima", "lain", G("t")),
    // a PENDING source is usable too (the helper's rule: PENDING or ACTIVE), the plant that copies the rule as «ACTIVE» is told apart here
    paksa(`update public.enrollments set status = 'PENDING' where id = current_setting('c1.en')::uuid`),
    aksi("p_penerima", "lain", G("t")),
    // the source closes
    paksa(`update public.enrollments set status = 'ENDED', end_reason = 'COMPLETED', valid_to = now() where id = current_setting('c1.en')::uuid`),
    aksi("t_pengirim", "admin", G("t")), aksi("t_penerima", "lain", G("t")), aksi("t_sys", "sys", G("t")),
    aksi("t_guru", "guru", G("t")), aksi("t_murid", "m1", G("t")), aksi("t_hilang", "admin", `gen_random_uuid()`), aksi("t_tanpa", null, G("t")),
    // the press, the raw answer, each side
    tekan("x_pengirim", "admin", G("t")), tekan("x_penerima", "lain", G("t")), tekan("x_sys", "sys", G("t")),
    langkah("x_tulis", null, `select (select status::text from public.transfers where id = ${G("t")}) || '|' || (select count(*) from public.enrollments e where e.person_id = ${G("p_m1")} and e.institution_id = ${G("lain_inst")})`),
  ];
}

const memo = new Map<string, Record<string, string>>();
function lari(c: Checks, repoRoot: string, kunci: string, tanaman: Tanam[]): Record<string, string> | null {
  const ada = memo.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, dunia(tanaman));
  if (m) memo.set(kunci, m);
  return m;
}
const KATA_PENGIRIM = ["source", "closed", "kenaikan", "rollover", "left", "enrol", "pendaftaran", "sekolah asal", "sending", "TRANSFER_SOURCE_CLOSED", "2026", "2027", "ENDED", "COMPLETED", ALASAN_PENGIRIM];

export const e5DbTests: SelfTest[] = [
  {
    id: "E5-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      const satu = (k: string, kode: string) => c.expect(m[k] === `ok:["${kode}"]`, `${k}: expected exactly [«${kode}»], got ${m[k]}`);
      satu("o_pengirim", "TRANSFER_EXECUTABLE"); satu("o_penerima", "TRANSFER_EXECUTABLE"); satu("p_penerima", "TRANSFER_EXECUTABLE");
      satu("t_pengirim", "TRANSFER_SOURCE_CLOSED");
      satu("t_penerima", "TRANSFER_NOT_EXECUTABLE");
      satu("t_sys", "TRANSFER_SOURCE_CLOSED");
      for (const k of ["t_guru", "t_murid", "t_hilang", "t_tanpa"]) c.expect(m[k] === "ok:[]" || m[k]?.startsWith("ok:null"), `${k}: the same empty answer for a teacher, a learner, a missing transfer and a signed-out caller: ${m[k]}`);
      return c.verdict("the codes-only read says TRANSFER_EXECUTABLE to both sides while the source is usable (a PENDING one included), and, once it closes, the sending school's admin and Admin platform the true cause and the receiving school's admin only TRANSFER_NOT_EXECUTABLE, one code and nothing else; a teacher, a learner, a missing transfer and a signed-out caller get the same empty answer");
    },
  },
  {
    id: "E5-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      const [s, d, pesan] = (m.x_pengirim ?? "").replace(/^ok:/, "").split("|");
      c.expect(s === "PR040" && d === "TRANSFER_SOURCE_CLOSED" && /enrolment at the sending school has closed/.test(pesan ?? ""), `the sending side keeps its true cause, as before (20270123150000): ${m.x_pengirim}`);
      c.expect((m.x_sys ?? "").startsWith("ok:PR040|TRANSFER_SOURCE_CLOSED|"), `a caller with authority at both institutions gets the sender's view: ${m.x_sys}`);
      const [s2, d2, p2, h2] = (m.x_penerima ?? "").replace(/^ok:/, "").split("|");
      c.expect(s2 === "PR040" && d2 === "TRANSFER_NOT_EXECUTABLE", `the receiving side gets PR040 / TRANSFER_NOT_EXECUTABLE: ${m.x_penerima}`);
      const mentah = `${s2 ?? ""} ${d2 ?? ""} ${p2 ?? ""} ${h2 ?? ""}`.toLowerCase();
      for (const kata of KATA_PENGIRIM) c.expect(!mentah.includes(kata.toLowerCase()), `the receiver's RAW refusal (code, detail, message, hint) carries the sender's fact «${kata}»: ${m.x_penerima}`);
      c.expect(m.x_tulis === "ok:AUTHORIZED|0", `nothing is written by either refusal (the transfer stays AUTHORIZED, no enrolment at the receiving school): ${m.x_tulis}`);
      return c.verdict("the press tells the sending side its true cause as before, and the receiving side PR040 / TRANSFER_NOT_EXECUTABLE whose raw code, detail, message and hint carry none of the sender's facts (source, closed, promotion, left, enrolment, a date, the sender's reason); nothing is written; Admin platform gets the sender's view");
    },
  },
  {
    id: "E5-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      const tutup = (f: string, hanyaAuth: boolean) => psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.privilege_type = 'EXECUTE'
          and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role')) ${hanyaAuth ? "" : "or x.grantee = (select oid from pg_roles where rolname = 'authenticated')"})`).trim() === "0";
      c.expect(tutup(AKSI, true), "transfer_actions is reachable by anon, PUBLIC or service_role");
      c.expect(tutup("public.transfer_source_usable(uuid)", false), "transfer_source_usable is reachable by a client role");
      c.expect(psql(`select has_function_privilege('authenticated', '${AKSI}', 'execute')`).trim() === "t", "transfer_actions is not granted to authenticated");
      c.expect(psql(`select authorization_kind || '/' || authorization_requirement from public.client_rpc_registry where function_name = 'transfer_actions'`).trim() === "CAPABILITY/CAN_AUTHORIZE_TRANSFER", "transfer_actions is not registered with its capability");
      c.expect(psql(`select pg_get_function_arguments('${AKSI}'::regprocedure)`).trim() === "p_transfer uuid", "the read takes an argument beyond the transfer (a side must never be an argument)");
      c.expect(psql(`select count(*) from pg_proc where proname = 'transfer_execute' and pg_get_function_arguments(oid) = 'p_transfer uuid'`).trim() === "1" && psql(`select has_function_privilege('authenticated', '${JALAN}', 'execute')`).trim() === "t" && psql(`select has_function_privilege('anon', '${JALAN}', 'execute')`).trim() === "f",
        "transfer_execute's own grants moved");
      // plants
      const kopi = lari(c, repoRoot, "p_kopi", [{ fn: AKSI, dari: "if public.transfer_source_usable(t.id) then", jadi: "if exists (select 1 from public.enrollments e where e.id = t.from_enrollment_id and e.status = 'ACTIVE') then" }]);
      c.expect(kopi !== null && m.p_penerima === 'ok:["TRANSFER_EXECUTABLE"]' && kopi.p_penerima !== m.p_penerima, `plant: a second copy of the rule in the read that disagrees was not seen (a PENDING source read ${kopi?.p_penerima})`);
      const sisi = lari(c, repoRoot, "p_sisi", [{ fn: AKSI, dari: "if public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id) then return", jadi: "if true then return" }]);
      c.expect(sisi !== null && m.t_penerima === 'ok:["TRANSFER_NOT_EXECUTABLE"]' && sisi.t_penerima !== m.t_penerima, `plant: the receiving side told the sender's code was not seen (${sisi?.t_penerima})`);
      const sisiTekan = lari(c, repoRoot, "p_sisi_tekan", [{ fn: JALAN, dari: "if public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id) then", jadi: "if true then" }]);
      c.expect(sisiTekan !== null && sisiTekan.x_penerima !== m.x_penerima && /TRANSFER_SOURCE_CLOSED/.test(sisiTekan.x_penerima ?? ""), `plant: the press choosing the side wrongly was not seen (${sisiTekan?.x_penerima})`);
      const alasan = lari(c, repoRoot, "p_alasan", [{ fn: AKSI, dari: "return '[\"TRANSFER_NOT_EXECUTABLE\"]'::jsonb;", jadi: "return jsonb_build_array('TRANSFER_NOT_EXECUTABLE', t.reason);" }]);
      c.expect(alasan !== null && (alasan.t_penerima ?? "").includes(ALASAN_PENGIRIM) && !(m.t_penerima ?? "").includes(ALASAN_PENGIRIM), `plant: the sender's reason carried in the receiver's answer was not seen (${alasan?.t_penerima})`);
      const mentah = lari(c, repoRoot, "p_mentah", [{ fn: JALAN, dari: "message = 'this transfer cannot be carried out';", jadi: "message = 'the learner''s enrolment at the sending school has closed';" }]);
      c.expect(mentah !== null && /sending school has closed/.test(mentah.x_penerima ?? "") && !/sending school/.test(m.x_penerima ?? ""), `plant: a raw message with the sender's fact was not seen (${mentah?.x_penerima})`);
      return c.verdict("transfer_actions is closed to anon, PUBLIC and service_role, transfer_source_usable to every client role, transfer_actions registered with its capability and taking only the transfer, transfer_execute's grants unchanged; the plants (a second copy of the rule, the wrong side, the sender's reason in the answer, a raw message with the sender's fact) are each seen");
    },
  },
];
