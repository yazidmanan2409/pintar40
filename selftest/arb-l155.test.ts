/**
 * AR-79 · AR-B L-154 / L-155 (Sharon's pre-review B7 and J12-L155-STAFF-CARD.md; her pre-build answer 7): STAFF-NESS IS
 * RECORDED ON THE SERVER, AND A CLASS CARD IS ONLY FOR A PERSON NOT RECORDED AS STAFF AND WHO NEVER HELD A STAFF ROLE,
 * unless an audited reclassification to learner says otherwise. One helper (boleh_kartu_kelas) decides it for the offer,
 * the DB boundary (accounts_card_is_learners, CARD_FOR_STAFF kept), activation, placement and every count.
 *
 * RED FIRST on 8fea36d3 (L-126 done, before L-155's fix). One rolled-back C1w transaction, as the school's admin:
 *
 *   L155-D01  the intake records staff-ness: «Ini daftar guru atau staf» reaches import_open (p_staf), the people it
 *             makes are recorded STAFF with the school, who and when, and audited; the preview reads the choice
 *             (staf true), never «Murid» by role
 *   L155-D02  a person recorded as staff, with no role: Aktivasi offers no card (boleh_kartu false); activation as a
 *             card is refused 42501 CARD_FOR_STAFF, and a card account written directly is refused by the trigger;
 *             activation by EMAIL is allowed (Sharon: email before a role)
 *   L155-D03  a lapsed role (expired; revoked) is still refused a card, and still not a learner without a class
 *   L155-D04  the counts and the acts read the same helper: murid_tanpa_kelas leaves out the staff and the lapsed;
 *             tempatkan_murid refuses placing either as a learner (PLACE_STAFF)
 *   L155-D05  the reclassification: an admin with CAN_PROVISION_PEOPLE reclassifies a staff-recorded person to learner
 *             with a reason, audited; then a card is offered; with no reason, or by a teacher, it is refused; a live
 *             staff role still refuses a card whatever the record says (CR-91)
 *   L155-D06  the plant: the helper reverted to `not memegang_peran_staf` lets the staff entry's card through: caught
 *   L155-D07  what Aktivasi and readiness read for staff: staf_menunggu_peran(school) lists each staff person with no live
 *             role, as TANPA_PERAN (recorded staff, never a role) or BERAKHIR with the role's end; never a learner, never a
 *             person holding a live role; refused to a teacher
 *   L155-D08  (Sharon C155-1) «never held a role» means a STAFF role: boleh_kartu_kelas and memegang_peran_staf read
 *             role_assignments with role <> 'STUDENT'; and no STUDENT assignment can exist at all (role_assignments_role_check
 *             refuses one, in replica mode too), so a learner can never carry a revoked STUDENT row; the count is 0
 *   L155-D09  (Sharon C155-2) an anonymised person is given nothing new: person_kind_records.person_id is DIJAGA with its
 *             guard trigger; reklasifikasi_orang on an anonymised person, and on an unknown id, is refused PERSON_UNKNOWN
 *   L155-S01  static: no card-context function calls memegang_peran_staf; each reads boleh_kartu_kelas (staf_menunggu_peran
 *             asks the live-role question itself and the card question through the helper)
 */
import { Checks, type SelfTest } from "./lib";
import { G, S, jalankan, langkah } from "./c1w.test";

const SEKOLAH = G("inst");
const ORANG = (nama: string) => `(select p.id from public.persons p where p.display_name = '${nama} ' || ${TAGH})`;
// STATED at AR-B L-151: fixture names carry no digit (a digit in a name is now flagged at intake, nama_perlu_periksa),
// so the run's tag is spelled in letters and the staff label is «Elsatu»
const TAGH = `translate(${S("tag")}, '0123456789', 'abcdefghij')`;
const STAF_A = "Staf A Elsatu", STAF_B = "Staf B Elsatu";
const boleh = (k: string, nama: string) => langkah(k, "admin", `select coalesce((select w.boleh_kartu::text from public.persons_awaiting_account() w where w.person_id = ${ORANG(nama)}), 'tidak ada')`);
const kartu = (k: string, nama: string, no: string) => langkah(k, "admin", `select count(*)::text from public.authorize_account_activation(${ORANG(nama)}, 'CLASSROOM_CARD', 'card-${no}@cards.synthetic.pintar.test', '${no}')`);
/** a fixture person of this school, no account, written as the seed would */
const orang = (nama: string) => `perform set_config('app.seed_intent', 'synthetic', true);
  insert into public.persons (display_name) values ('${nama} ' || ${TAGH});
  perform public.issue_institutional_id(${ORANG(nama)}, ${SEKOLAH});
  perform set_config('app.seed_intent', '', true);`;
const NODE_AKAR = `(select o.id from public.org_nodes o where o.institution_id = ${SEKOLAH} and o.kind = 'INSTITUTION')`;

let hasil: Record<string, string> | null | undefined;
function skenario(c: Checks, repoRoot: string): Record<string, string> | null {
  if (hasil !== undefined) return hasil;
  const L: string[] = [
    // the cycle school reserves no ID namespace in the seed; this transaction gives it one (undone with it)
    `set local session_replication_role = replica;
     update public.institutions set namespace = 'L55' where id = ${SEKOLAH} and namespace is null;
     set local session_replication_role = origin;`,
    // D01: the intake, as the school's admin, with the staff tick
    langkah("d01_buka", "admin", `select set_config('c1.job', public.import_open(${SEKOLAH}, jsonb_build_array(
        jsonb_build_object('display_name', '${STAF_A} ' || ${TAGH}), jsonb_build_object('display_name', '${STAF_B} ' || ${TAGH})), true)::text, true)`),
    langkah("d01_preview", "admin", `select coalesce(public.import_preview(${G("job")}) ->> 'staf', 'tidak ada')`),
    langkah("d01_jalan", "admin", `select (public.import_validate(${G("job")}) is not null)::text || '|' || (public.import_confirm(${G("job")}) is not null)::text || '|' || (public.import_advance(${G("job")}, 10) ->> 'state')`),
    langkah("d01_catat", null, `select count(*) filter (where (to_jsonb(r) ->> 'kind') = 'STAFF' and (to_jsonb(r) ->> 'institution_id')::uuid = ${SEKOLAH}
          and (to_jsonb(r) ->> 'recorded_by') is not null and (to_jsonb(r) ->> 'recorded_at') is not null)::text
       from public.person_kind_records r where r.person_id in (${ORANG(STAF_A)}, ${ORANG(STAF_B)})`),
    langkah("d01_audit", null, `select count(*)::text from public.audit_log l where l.action = 'person.kind_recorded' and l.target_id in (${ORANG(STAF_A)}::text, ${ORANG(STAF_B)}::text)`),
    // D02: recorded as staff, no role
    boleh("d02_boleh", STAF_A), kartu("d02_kartu", STAF_A, "9155000001"),
    langkah("d02_akun", null, `insert into public.accounts (auth_user_id, person_id, kind) values (gen_random_uuid(), ${ORANG(STAF_A)}, 'CLASSROOM_CARD') returning kind::text`),
    langkah("d02_email", "admin", `select count(*)::text from public.authorize_account_activation(${ORANG(STAF_B)}, 'EMAIL', 'staf-b-l155-' || ${TAGH} || '@local.invalid', null)`),
    // D03: a lapsed role (expired; revoked), set by the owner as a seed would
    orang("Guru Lalu L155"), orang("Guru Berhenti L155"),
    `set local session_replication_role = replica;
     insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until)
       values (${ORANG("Guru Lalu L155")}, 'EDUCATOR', ${G("kelas")}, ${SEKOLAH}, now() - interval '2 days', now() - interval '1 day');
     insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_until, revoked_at, revoked_reason)
       values (${ORANG("Guru Berhenti L155")}, 'EDUCATOR', ${G("kelas")}, ${SEKOLAH}, now() + interval '1 year', now(), 'Tidak lagi mengajar');
     set local session_replication_role = origin;`,
    boleh("d03_lalu_boleh", "Guru Lalu L155"), kartu("d03_lalu_kartu", "Guru Lalu L155", "9155000003"),
    boleh("d03_henti_boleh", "Guru Berhenti L155"), kartu("d03_henti_kartu", "Guru Berhenti L155", "9155000004"),
    // D04: the counts and the act
    langkah("d04_tanpa_kelas", "admin", `select count(*)::text from public.murid_tanpa_kelas(${SEKOLAH}) m
        where m.person_id in (${ORANG(STAF_A)}, ${ORANG(STAF_B)}, ${ORANG("Guru Lalu L155")}, ${ORANG("Guru Berhenti L155")})`),
    langkah("d04_tempat_staf", "admin", `select public.tempatkan_murid(${ORANG(STAF_A)}, ${G("kelas")})::text`),
    langkah("d04_tempat_lalu", "admin", `select public.tempatkan_murid(${ORANG("Guru Lalu L155")}, ${G("kelas")})::text`),
    // D05: the reclassification
    langkah("d05_tanpa_alasan", "admin", `select public.reklasifikasi_orang(${ORANG(STAF_B)}, 'LEARNER', '')::text`),
    langkah("d05_guru", "guru", `select public.reklasifikasi_orang(${ORANG(STAF_B)}, 'LEARNER', 'Ternyata murid kelas 7')::text`),
    langkah("d05_ya", "admin", `select public.reklasifikasi_orang(${ORANG(STAF_B)}, 'LEARNER', 'Ternyata murid kelas 7')::text`),
    boleh("d05_boleh", STAF_B),
    langkah("d05_audit", null, `select count(*)::text from public.audit_log l where l.action = 'person.kind_reclassified' and l.target_id = ${ORANG(STAF_B)}::text`),
    orang("Guru Aktif L155"),
    `set local session_replication_role = replica;
     insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_until) values (${ORANG("Guru Aktif L155")}, 'EDUCATOR', ${G("kelas")}, ${SEKOLAH}, now() + interval '1 year');
     set local session_replication_role = origin;`,
    langkah("d05_aktif_rek", "admin", `select public.reklasifikasi_orang(${ORANG("Guru Aktif L155")}, 'LEARNER', 'Salah catat')::text`),
    kartu("d05_aktif_kartu", "Guru Aktif L155", "9155000005"),
    // D07: what Aktivasi and readiness read (before the plant)
    langkah("d07_daftar", "admin", `select coalesce(string_agg(case w.person_id when ${ORANG(STAF_A)} then 'A' when ${ORANG("Guru Lalu L155")} then 'LALU' when ${ORANG("Guru Berhenti L155")} then 'HENTI'
        when ${ORANG("Guru Aktif L155")} then 'AKTIF' when ${ORANG(STAF_B)} then 'B' else 'lain' end || ':' || w.keadaan || ':' || (w.berakhir is not null)::text, ',' order by 1), '')
        from public.staf_menunggu_peran(${SEKOLAH}) w where w.person_id in (${ORANG(STAF_A)}, ${ORANG(STAF_B)}, ${ORANG("Guru Lalu L155")}, ${ORANG("Guru Berhenti L155")}, ${ORANG("Guru Aktif L155")})`),
    langkah("d07_guru", "guru", `select count(*)::text from public.staf_menunggu_peran(${SEKOLAH})`),
    // D08: a STAFF role, never a STUDENT row
    langkah("d08_murid", null, `select count(*)::text from public.role_assignments ra where ra.role = 'STUDENT'`),
    `begin set local session_replication_role = replica;
       insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_until, revoked_at, revoked_reason)
         values (${ORANG(STAF_A)}, 'STUDENT', ${G("kelas")}, ${SEKOLAH}, now() + interval '1 year', now(), 'L155-D08');
       v := v || jsonb_build_object('d08_tulis', 'ok:written');
     exception when others then v := v || jsonb_build_object('d08_tulis', sqlstate || ':' || sqlerrm); end;
     set local session_replication_role = origin;`,
    langkah("d08_saring", null, `select string_agg(p.proname || '=' || (position('ra.role <> ''STUDENT''' in p.prosrc) > 0)::text, ',' order by p.proname)
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('boleh_kartu_kelas', 'memegang_peran_staf')`),
    // D09: an anonymised person, and an unknown id
    orang("Anon L155"),
    `update public.persons set anonymized_at = now() where id = ${ORANG("Anon L155")};`,
    langkah("d09_anonim", "admin", `select public.reklasifikasi_orang((select p.id from public.persons p where p.display_name = 'Anon L155 ' || ${TAGH}), 'LEARNER', 'Ternyata murid kelas 7')::text`),
    langkah("d09_asing", "admin", `select public.reklasifikasi_orang(gen_random_uuid(), 'LEARNER', 'Ternyata murid kelas 7')::text`),
    langkah("d09_daftar", null, `select coalesce((select o.kelas from public.orang_lampiran o where o.tabel = 'person_kind_records' and o.kolom = 'person_id'), 'tidak ada')
        || '|' || exists (select 1 from pg_trigger t where t.tgname = '_l1f4_person_kind_records_person_id')::text`),
    // D06: the plant, inside the same transaction
    `begin execute $p$create or replace function public.boleh_kartu_kelas(p_person uuid) returns boolean language sql stable security definer
        set search_path = public, pg_temp as 'select not public.memegang_peran_staf(p_person)'$p$;
       v := v || jsonb_build_object('d06_tanam', 'true');
     exception when others then v := v || jsonb_build_object('d06_tanam', 'ERR:' || sqlerrm); end;`,
    boleh("d06_boleh", STAF_A),
    // S01: the catalogue
    langkah("s01_lama", null, `select coalesce(string_agg(p.proname, ',' order by p.proname), '') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname not in ('memegang_peran_staf', 'boleh_kartu_kelas', 'staf_menunggu_peran') and p.prosrc like '%memegang_peran_staf(%'`),
    // RESTATED IN THE FIX: staf_menunggu_peran asks the live-role question itself (who holds no live role) and the card
    // question through boleh_kartu_kelas; it offers no card. It is the one reader besides the helper
    langkah("s01_staf", null, `select (position('boleh_kartu_kelas(' in p.prosrc) > 0)::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'staf_menunggu_peran'`),
    langkah("s01_baru", null, `select coalesce(string_agg(p.proname, ',' order by p.proname), '') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosrc like '%boleh_kartu_kelas(%' and p.proname <> 'boleh_kartu_kelas'`),
  ];
  hasil = jalankan(c, repoRoot, L);
  return hasil;
}
const tolak = (x: string | undefined, kode: string) => (x ?? "").includes(kode) && !(x ?? "").startsWith("ok:");
const PENGGUNA = ["accounts_card_is_learners", "authorize_account_activation", "authorize_card_reissue", "daftarkan_kembali", "kartu_bukan_staf",
  "kelas_dikecualikan_kartu", "kelas_menunggu_akun_anggota", "murid_keluar", "murid_tanpa_kelas", "persons_awaiting_account", "persons_awaiting_account_page", "tempatkan_murid"];

const uji = (id: string, f: (h: Record<string, string>, c: Checks) => string): SelfTest => ({
  id, requires: ["db"],
  run: async ({ repoRoot }) => { const c = new Checks(); const h = skenario(c, repoRoot); if (h === null) { c.expect(false, "the scenario did not run (see the first L155 case)"); return c.verdict(""); } return c.verdict(f(h, c)); },
});

export const arbL155Tests: SelfTest[] = [
  uji("L155-D01", (h, c) => {
    c.expect(h.d01_preview === "ok:true", `the preview reads the staff choice: ${h.d01_preview} (staf true)`);
    c.expect(h.d01_jalan === "ok:true|true|COMPLETED", `the intake ran: ${h.d01_jalan}`);
    c.expect(h.d01_catat === "ok:2", `the two people recorded STAFF with the school, who and when: ${h.d01_catat} (2)`);
    c.expect(h.d01_audit === "ok:2", `each recording audited (person.kind_recorded): ${h.d01_audit} (2)`);
    return "the staff tick reaches import_open; the people the intake makes are recorded STAFF with the school, who and when, each audited, and the preview reads the choice";
  }),
  uji("L155-D02", (h, c) => {
    c.expect(h.d02_boleh === "ok:false", `Aktivasi for a staff entry with no role: boleh_kartu ${h.d02_boleh} (false)`);
    c.expect(tolak(h.d02_kartu, "CARD_FOR_STAFF"), `activating a card for them: ${h.d02_kartu} (42501 CARD_FOR_STAFF)`);
    c.expect(tolak(h.d02_akun, "CARD_FOR_STAFF"), `a card account written directly: ${h.d02_akun} (the trigger, CARD_FOR_STAFF)`);
    c.expect(h.d02_email === "ok:1", `activating by email before a role: ${h.d02_email} (allowed)`);
    return "a person recorded as staff with no role is offered no card, refused one at activation and at the account itself (CARD_FOR_STAFF), and may activate by email";
  }),
  uji("L155-D03", (h, c) => {
    for (const [b, k, siapa] of [["d03_lalu_boleh", "d03_lalu_kartu", "the expired Guru"], ["d03_henti_boleh", "d03_henti_kartu", "the revoked Guru"]]) {
      c.expect(h[b] === "ok:false", `${siapa}: boleh_kartu ${h[b]} (false)`);
      c.expect(tolak(h[k], "CARD_FOR_STAFF"), `${siapa}: a card ${h[k]} (CARD_FOR_STAFF)`);
    }
    return "a lapsed staff role (expired, revoked) never makes a person card-eligible";
  }),
  uji("L155-D04", (h, c) => {
    c.expect(h.d04_tanpa_kelas === "ok:0", `murid_tanpa_kelas counts the staff and the lapsed: ${h.d04_tanpa_kelas} (0)`);
    c.expect(tolak(h.d04_tempat_staf, "PLACE_STAFF") && tolak(h.d04_tempat_lalu, "PLACE_STAFF"), `placing them as learners: ${h.d04_tempat_staf}; ${h.d04_tempat_lalu} (PLACE_STAFF)`);
    return "murid_tanpa_kelas leaves out the staff and the lapsed, and tempatkan_murid refuses to place either as a learner";
  }),
  uji("L155-D05", (h, c) => {
    c.expect(!(h.d05_tanpa_alasan ?? "").startsWith("ok:") && !(h.d05_guru ?? "").startsWith("ok:"), `reclassifying with no reason, or as a teacher: ${h.d05_tanpa_alasan}; ${h.d05_guru} (refused)`);
    c.expect((h.d05_ya ?? "").startsWith("ok:") && h.d05_boleh === "ok:true" && h.d05_audit === "ok:1", `the admin's reclassification with a reason: ${h.d05_ya}; boleh_kartu ${h.d05_boleh}; audited ${h.d05_audit}`);
    c.expect(tolak(h.d05_aktif_kartu, "CARD_FOR_STAFF"), `a reclassified person with a live staff role: a card ${h.d05_aktif_kartu} (CARD_FOR_STAFF, CR-91)`);
    return "an audited reclassification to learner, with a reason, by an admin, is the one way back to a card; never by a teacher, never without a reason, never over a live staff role";
  }),
  uji("L155-D06", (h, c) => {
    c.expect(h.d06_tanam === "true", `the plant did not apply: ${h.d06_tanam}`);
    // the plant is caught only if the staff entry was refused before it (D02) and offered a card under it
    c.expect(h.d02_boleh === "ok:false" && h.d06_boleh === "ok:true", `the plant (the helper reverted to not memegang_peran_staf) was not caught: before ${h.d02_boleh}, under the plant ${h.d06_boleh} (false, then true)`);
    return "the plant (boleh_kartu_kelas reverted to `not memegang_peran_staf`) turns the staff entry card-eligible: caught";
  }),
  uji("L155-D07", (h, c) => {
    // RESTATED IN THE FIX: the red case ordered string_agg «by 1», a constant, so the order was the planner's; sorted here
    const daftar = (h.d07_daftar ?? "").startsWith("ok:") ? "ok:" + h.d07_daftar.slice(3).split(",").sort().join(",") : h.d07_daftar;
    c.expect(daftar === "ok:A:TANPA_PERAN:false,HENTI:BERAKHIR:true,LALU:BERAKHIR:true",
      `staf_menunggu_peran (person:state:has an end): ${daftar} (A:TANPA_PERAN:false, HENTI:BERAKHIR:true, LALU:BERAKHIR:true; never B, reclassified a learner, nor AKTIF, holding a live role)`);
    c.expect(!(h.d07_guru ?? "").startsWith("ok:"), `a teacher reading it: ${h.d07_guru} (refused)`);
    return "staf_menunggu_peran lists the school's staff with no live role: a recorded staff entry with none as TANPA_PERAN, a lapsed one as BERAKHIR with its end; never a reclassified learner or a live role; an admin's read, refused to a teacher";
  }),
  uji("L155-D08", (h, c) => {
    c.expect(h.d08_murid === "ok:0", `STUDENT assignments in role_assignments: ${h.d08_murid} (0)`);
    c.expect((h.d08_tulis ?? "").startsWith("23514:"), `a revoked STUDENT assignment written in replica mode: ${h.d08_tulis} (refused 23514, role_assignments_role_check)`);
    c.expect(h.d08_saring === "ok:boleh_kartu_kelas=true,memegang_peran_staf=true", `the helpers read role <> 'STUDENT': ${h.d08_saring}`);
    return "«never held a role» is a STAFF role: both helpers read role <> 'STUDENT', and role_assignments refuses a STUDENT row outright, so no learner carries one";
  }),
  uji("L155-D09", (h, c) => {
    c.expect(tolak(h.d09_anonim, "PERSON_UNKNOWN"), `reclassifying an anonymised person: ${h.d09_anonim} (PERSON_UNKNOWN)`);
    c.expect(tolak(h.d09_asing, "PERSON_UNKNOWN"), `reclassifying an unknown id: ${h.d09_asing} (PERSON_UNKNOWN, the same refusal)`);
    c.expect(h.d09_daftar === "ok:DIJAGA|true", `person_kind_records.person_id in orang_lampiran: ${h.d09_daftar} (DIJAGA|true, with its guard trigger)`);
    return "an anonymised person is given nothing new: person_kind_records.person_id is guarded, and reklasifikasi_orang refuses an anonymised person exactly as an unknown id (PERSON_UNKNOWN)";
  }),
  uji("L155-S01", (h, c) => {
    c.expect(h.s01_lama === "ok:", `functions still reading memegang_peran_staf: ${h.s01_lama} (none)`);
    c.expect(h.s01_staf === "ok:true", `staf_menunggu_peran reads the card helper: ${h.s01_staf}`);
    const baru = (h.s01_baru ?? "").replace(/^ok:/, "").split(",");
    const kurang = PENGGUNA.filter((f) => !baru.includes(f));
    c.expect(kurang.length === 0, `card-context functions not on boleh_kartu_kelas: ${kurang.join(", ")}`);
    return "reads the catalogue: no function but the helper itself reads memegang_peran_staf, and every one of the twelve card-context functions reads boleh_kartu_kelas";
  }),
];
