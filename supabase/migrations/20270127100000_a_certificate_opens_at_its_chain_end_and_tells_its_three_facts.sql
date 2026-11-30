-- AR-A (audit 79: L-106, the three facts, L-70; Sharon ARA-PREBUILD, FIT TO BUILD with conditions C1–C4, C3c).
-- A CERTIFICATE OPENS AT ITS CHAIN'S END, AND TELLS ITS HOLDER THE THREE FACTS IN COUNTS.
--
-- C1. A certificate has at most one live successor, so the chain's end is never a guess. ALREADY HELD: the step-0 count
--     (read-only, 29 Nov: 0 forked parents on staging, 0 successors of 66 certificates, and locally) agrees with
--     certificates_one_sealed_replacement (20270113110000), the same partial unique index on supersedes_certificate_id
--     where status <> 'ELIGIBLE'. No index is added here; ARA-A01 asserts that one and that it refuses a second.
--
-- C2/C3. my_certificate gets an ADDED argument and stays one read, one authority (no overload is left: the one-argument
--     function is dropped, and a caller that passes only p_session reads the default). Its eleven OUT columns are unchanged.
--       p_certificate null  the chain's current end, from the session's root through each live successor in turn. An
--                           ELIGIBLE replacement is never returned: while it is being prepared the end is the certificate it
--                           will replace, and a root that is ELIGIBLE is itself the end (DISIAPKAN).
--       p_certificate set   that certificate, only if it is one of this session's own and not an ELIGIBLE replacement
--                           (the replaced certificate's own page). Another session's id gives no row.
--     session_is_mine first, as before: another person's session is refused. At most one row, deterministically (C1).
--
-- Ruling 96 (the three facts), Sharon §3 (a)–(c), Daisy ARA-KATA §3/§12/§13. hasil_koreksi_saya's CERTIFYING branch adds:
--       asli         the sealed original result's counts, {benar, total} (fact 1, «{b_asli} dari {t_asli} soal»)
--       lulus        whether the result in force passes: sertifikat_hasil_lulus, the one certifying rule (fact 2)
--                    while the sitting's evidence is OFFICIAL; otherwise null (no verdict, no reason; ruling 112)
--       dikonfirmasi the session's latest certificate review was decided CONFIRMED and sertifikat_dipersoalkan does not
--                    question the certificate in force (fact 3)
--     Counts and booleans only (D2-R, R-h): no mastery, no mark, no reason, no question, no key. Same read, same guard
--     (session_is_mine); the non-certifying branch is unchanged, byte for byte.
--
-- L-70. sertifikat_koreksi_pratinjau (the staff's reissue preview, CAN_PUBLISH in the certificate's school) adds
--     dihitung_ulang: null when the result in force is the sealed original; otherwise {asli, baru} as mastery (the staff's
--     existing percent form, config.tinjau_sertifikat.baris) and keadaan: DITINJAU while sertifikat_dipersoalkan says so,
--     DIKONFIRMASI when the session's latest review was decided CONFIRMED, otherwise null (the panel then states no state).
--
-- verify_certificate is unchanged. No anon function is added. Grants: as before, authenticated and service_role.

-- ═══════════════════════════════════════════════════════════ C2, C3
drop function public.my_certificate(uuid);
create function public.my_certificate(p_session uuid, p_certificate uuid default null)
returns table (certificate_id uuid, certificate_number text, verification_token text, status public.certificate_status,
               issued_at_iso text, predikat text, name_as_issued text, institution_as_issued text,
               course_subject_as_issued text, course_title_as_issued text, language_as_issued text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  if not public.session_is_mine(p_session) then
    raise exception 'this session belongs to someone else';
  end if;
  if p_certificate is null then
    with recursive rantai as (
      select c.id, 0 as d from public.certificates c
       where c.session_id = p_session and c.supersedes_certificate_id is null
      union all
      select n.id, r.d + 1 from rantai r
        join public.certificates n on n.supersedes_certificate_id = r.id and n.status <> 'ELIGIBLE' and n.session_id = p_session
       where r.d < 1000
    )
    select r.id into v_id from rantai r order by r.d desc limit 1;
  else
    select c.id into v_id from public.certificates c
     where c.id = p_certificate and c.session_id = p_session
       and (c.supersedes_certificate_id is null or c.status <> 'ELIGIBLE');
  end if;
  if v_id is null then return; end if;
  -- a certificate issued before the seal (20261201100000) carries none: what it was read under before, the school's
  -- name and its own release's course, in Bahasa Indonesia
  return query
    select c.id, c.certificate_number, c.verification_token, c.status, c.issued_at_iso,
           c.canonical_payload -> 'result' ->> 'predikat', s.name_as_issued,
           coalesce(c.institution_as_issued, i.name),
           coalesce(c.course_subject_as_issued, co.subject),
           coalesce(c.course_title_as_issued, co.title),
           coalesce(c.language_as_issued, 'id')
      from public.certificates c
      join public.certificate_identity_snapshots s on s.id = c.snapshot_id
      join public.institutions i on i.id = c.institution_id
      join public.assessment_sessions ss on ss.id = c.session_id
      left join public.plp_releases r on r.id = ss.plp_release_id
      left join public.courses co on co.id = r.course_id
     where c.id = v_id;
end $$;
revoke all on function public.my_certificate(uuid, uuid) from public, anon;
grant execute on function public.my_certificate(uuid, uuid) to authenticated, service_role;

-- ═══════════════════════════════════════════════════════════ the three facts, counts only
create or replace function public.hasil_koreksi_saya(p_session uuid)
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_asli public.assessment_results; v_kini public.assessment_results; s public.assessment_sessions; v_k public.key_corrections;
begin
  if not public.session_is_mine(p_session) then perform public.koreksi_tolak('RESULT_NOT_VISIBLE'); end if;
  select * into s from public.assessment_sessions where id = p_session;
  select * into v_asli from public.assessment_results where session_id = p_session and supersedes_result_id is null;
  select * into v_kini from public.assessment_results where id = public.hasil_murid_id(p_session);
  select k.* into v_k from public.assessment_result_bases b join public.key_corrections k on k.id = b.key_correction_id where b.result_id = v_kini.id;
  -- D2-R (R-h, Sharon §7.2): on a certifying result, only that the result changed and the counts; never which question
  -- changed, or the key (the correction's reason can name both; staff read it).
  -- AR-A (ruling 96): and the three facts, in counts and booleans: the sealed original's count, whether the result in force
  -- passes, and whether the school's latest review of the session's certificate confirmed it
  if s.bersertifikasi then
    return jsonb_build_object('dikoreksi', v_k.id is not null, 'pada', v_kini.computed_at,
      'benar', (v_kini.delta_inputs ->> 'correct')::integer, 'total', (v_kini.delta_inputs ->> 'item_total')::integer,
      'asli', case when v_asli.id is not null then jsonb_build_object(
                'benar', (v_asli.delta_inputs ->> 'correct')::integer, 'total', (v_asli.delta_inputs ->> 'item_total')::integer) end,
      -- Sharon ARA-VERIFY-9e4c2f7d R1: the one certifying rule (CI-1's helper: the captured purpose, OFFICIAL evidence, the
      -- gate, the mark), never restated here, so fact 2 can never contradict the certificate's own standing.
      -- Sharon a223bb3c (owner ruling 112): and only while the sitting's evidence is OFFICIAL. Once an integrity override
      -- lowers it, no verdict (null), and never why: «Belum lulus» beside a passing count is untrue as a score and would
      -- tell the learner of the integrity action (L-134)
      'lulus', case when public.effective_evidence_class(p_session) = 'OFFICIAL' then public.sertifikat_hasil_lulus(p_session) end,
      -- R2: confirmed only while the one helper does not question the certificate in force, as the school's panel reads it
      'dikonfirmasi', coalesce((select v.decision = 'CONFIRMED' from public.certificate_reviews v
                                 where v.session_id = p_session order by v.opened_at desc, v.id desc limit 1), false)
                      and not coalesce(public.sertifikat_dipersoalkan(public.sertifikat_sesi_kini(p_session)), false));
  end if;
  return jsonb_build_object(
    'dikoreksi', v_k.id is not null, 'alasan', v_k.reason, 'pada', v_kini.computed_at,
    'asli', case when v_asli.id is not null then jsonb_build_object('penguasaan', v_asli.mastery,
              'lulus', case when s.mode = 'POST_TEST' and s.pass_mark is not null then v_asli.safety_gate_passed and v_asli.mastery >= s.pass_mark end) end,
    'terkini', case when v_kini.id is not null then jsonb_build_object('penguasaan', v_kini.mastery,
              'lulus', case when s.mode = 'POST_TEST' and s.pass_mark is not null then v_kini.safety_gate_passed and v_kini.mastery >= s.pass_mark end) end,
    'sertifikat_ditinjau', coalesce(public.sertifikat_ditinjau(public.sertifikat_sesi_kini(p_session)), false));
end $$;
-- ADR-0021: restated in the migration that replaces it (grants as before: the learner's own read)
revoke all on function public.hasil_koreksi_saya(uuid) from public, anon;
grant execute on function public.hasil_koreksi_saya(uuid) to authenticated, service_role;

-- ═══════════════════════════════════════════════════════════ L-70, the staff's preview
create or replace function public.sertifikat_koreksi_pratinjau(p_certificate uuid)
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_c public.certificates; v_nama text; k record; v_asli public.assessment_results; v_kini public.assessment_results;
begin
  select * into v_c from public.certificates where id = p_certificate;
  if v_c.id is null or public.current_person_id() is null or not public.can_in_institution('CAN_PUBLISH', v_c.institution_id) then
    perform public.sertifikat_koreksi_tolak('CERT_NOT_ALLOWED');
  end if;
  select s.name_as_issued into v_nama from public.certificate_identity_snapshots s where s.id = v_c.snapshot_id;
  select * into k from public.sertifikat_koreksi_kini(p_certificate);
  select * into v_asli from public.assessment_results where session_id = v_c.session_id and supersedes_result_id is null;
  select * into v_kini from public.assessment_results where id = public.hasil_murid_id(v_c.session_id);
  return jsonb_build_object(
    'status', v_c.status, 'nomor', v_c.certificate_number,
    'nama_tercetak', v_nama, 'nama_kini', k.nama,
    'sekolah_tercetak', v_c.institution_as_issued, 'sekolah_kini', k.sekolah,
    'kursus_tercetak', v_c.course_title_as_issued, 'kursus_kini', k.kursus,
    'berubah', v_nama is distinct from k.nama or v_c.institution_as_issued is distinct from k.sekolah
               or v_c.course_title_as_issued is distinct from k.kursus or v_c.course_subject_as_issued is distinct from k.mapel,
    'pengganti', (select jsonb_build_object('id', n.id, 'nomor', n.certificate_number, 'status', n.status)
                    from public.certificates n where n.supersedes_certificate_id = v_c.id and n.status <> 'ELIGIBLE'),
    -- AR-A (L-70): a reissue never recalculates; when the result in force is not the sealed original, the panel says so
    'dihitung_ulang', case when v_asli.id is not null and v_kini.id is not null and v_kini.id <> v_asli.id then jsonb_build_object(
        'asli', v_asli.mastery, 'baru', v_kini.mastery,
        -- under review while the one helper questions it; confirmed only when the session's latest review was decided so
        'keadaan', case when public.sertifikat_dipersoalkan(v_c.id) then 'DITINJAU'
                        when coalesce((select v.decision = 'CONFIRMED' from public.certificate_reviews v where v.session_id = v_c.session_id
                                        order by v.opened_at desc, v.id desc limit 1), false) then 'DIKONFIRMASI' end) end);
end $$;
-- ADR-0021: restated in the migration that replaces it, grants exactly as 20270113110000 set them (the staff's preview,
-- its own check inside; read by the signed-in panel only, so no service_role: Sharon ARA-VERIFY-9e4c2f7d)
revoke all on function public.sertifikat_koreksi_pratinjau(uuid) from public, anon, service_role;
grant execute on function public.sertifikat_koreksi_pratinjau(uuid) to authenticated;

-- ═══════════════════════════════════════════════════════════ verification (F01-S01): the migration proves its own shape
do $$
begin
  if (select count(*) from pg_proc where proname = 'my_certificate' and pronamespace = 'public'::regnamespace) <> 1
     or to_regprocedure('public.my_certificate(uuid,uuid)') is null then
    raise exception 'AR-A: my_certificate is not one function of (uuid, uuid)';
  end if;
  if has_function_privilege('anon', 'public.my_certificate(uuid,uuid)', 'execute')
     or has_function_privilege('anon', 'public.hasil_koreksi_saya(uuid)', 'execute')
     or has_function_privilege('anon', 'public.sertifikat_koreksi_pratinjau(uuid)', 'execute') then
    raise exception 'AR-A: an anon role can execute a certificate read';
  end if;
  if not has_function_privilege('authenticated', 'public.my_certificate(uuid,uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.hasil_koreksi_saya(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.sertifikat_koreksi_pratinjau(uuid)', 'execute') then
    raise exception 'AR-A: a signed-in reader lost a certificate read';
  end if;
  if not exists (select 1 from pg_indexes where indexname = 'certificates_one_sealed_replacement') then
    raise exception 'AR-A: the chain end relies on certificates_one_sealed_replacement, which is gone (C1)';
  end if;
  if exists (select 1 from public.certificates c where c.supersedes_certificate_id is not null and c.status <> 'ELIGIBLE'
             group by c.supersedes_certificate_id having count(*) > 1) then
    raise exception 'AR-A: a certificate has two live successors (C1)';
  end if;
end $$;
