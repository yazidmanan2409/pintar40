-- AR-79 · AR-D · «Menunggu Anda» (C-4; findings L-45, L-58, L-69): ONE count of every decision a person owns.
--
-- THE FAULT, three times over: each page counted its own subset and said «nothing waits» while something waited for that
-- very person (a continue request above no line of the teacher's; a retake request outside the approver's «Keputusan»;
-- a key correction outside the Studio's empty line). A teacher, an approver or a second person who believes «nothing
-- waits» leaves a learner or a colleague blocked.
--
-- THE CURE: menunggu_saya() is the one reading. It is keyed on the caller (no person parameter, no school parameter)
-- and returns, for each kind of decision the caller owns that has anything waiting, one row (jenis, n, tertua,
-- lingkup). COUNTS ONLY: no name, no reason, no id. `tertua` orders the rows (the longest wait first) and is never shown.
-- `lingkup` is the caller's own school when everything counted is in one school (the school's name: a school the caller
-- holds the authority in, since every kind below is counted on the caller's own authority), otherwise null.
--
-- EACH KIND IS COUNTED ON THE PREDICATE THAT AUTHORISES ITS ACT, so a count can never exceed what the person may act on
-- (Sharon's D-1 to D-3, ARD-DESIGN.md §8). The act's own helper is called, never a role guess and never a second rule:
--   lepas       a sitting held by a suspension that was lifted: the class's teacher resumes or ends it
--               (pengerjaan_ditahan_periksa: CAN_MANAGE_SITTINGS over the place; refused while the learner's account is
--               suspended). Exactly the rows daftar_pengerjaan lists as FROZEN with murid_aktif: that read's latest
--               sitting per learner and assessment, its professional-learning exclusion, its place scope (D-1).
--   lanjut      a continue request on an open Uji Penguasaan (izinkan_lanjut: CAN_MANAGE_SITTINGS over the place), while
--               the teacher has not allowed it: exactly daftar_pengerjaan's OPEN rows with lanjut_diminta_pada and no
--               permission in force (D-1).
--   ulang       a pending request for another attempt (putuskan_percobaan: boleh_putuskan_percobaan, never the
--               requester, never the learner; and, since 322, never one whose learner has a pass in force: it has
--               lapsed and left percobaan_antrean, L-166). The teacher's own request is the teacher's no decision.
--   keputusan   a management decision not yet decided (advance_management_decision: management_scope_over_node), except
--               an integrity case the caller referred themselves (CR-76: the referrer waits). This is also Pim-A's fix.
--   koreksi     a pending answer-key correction (tegaskan_koreksi_kunci: koreksi_penegas, never its proposer, and only
--               while its proposer is still allowed to propose it).
--   integritas  an integrity observation with no review yet (record_integrity_review: boleh_atas_sesi with
--               CAN_REVIEW_INTEGRITY; a professional-learning one only for the platform admin). Count only, never why (L-134).
-- The working context (the session's school) is NOT read here: no function but konteks_* reads it (F22 pins it: the
-- working context narrows presentation and never authority, D-127 §1). Every predicate carries the caller's own
-- authority, which is the narrower and the safer scope.
--
-- THE PLANTS' MARKERS (/* ard:… */) stand on the line or the span each plant widens (selftest/ard-menunggu-db.test.ts).
-- ADR-0021: authenticated only. ONE registry row.

create or replace function public.menunggu_saya()
returns table (jenis text, n integer, tertua timestamptz, lingkup text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id();
begin
  if v_me is null then return; end if;
  return query
  with w as (
    -- lepas: a held sitting (daftar_pengerjaan's FROZEN) its teacher may resume or end
    select 'lepas'::text as k, s.frozen_at as sejak, s.institution_id as sekolah
      from public.assessment_sessions s
     where s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED')
       and s.frozen_at is not null and s.unfrozen_at is null
       /* ard:lepas-ditangguhkan */ and not public.orang_ditangguhkan(s.person_id)
       /* ard:lepas-profesional */ and not public.session_is_professional(s.id)
       /* ard:lepas-tempat */ and public.boleh_atas_sesi(s.id, 'CAN_MANAGE_SITTINGS')
       and not exists (select 1 from public.assessment_sessions x
                        where x.person_id = s.person_id and x.assessment_assignment_id = s.assessment_assignment_id
                          and coalesce(x.class_node_id, x.cohort_node_id) = coalesce(s.class_node_id, s.cohort_node_id)
                          and x.id <> s.id
                          and (x.created_at, x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED'), x.attempt_request_id is not null, x.id)
                            > (s.created_at, true, s.attempt_request_id is not null, s.id))
    union all
    -- lanjut: a continue request on an open Uji Penguasaan the teacher has not allowed (daftar_pengerjaan's OPEN)
    select 'lanjut', s.lanjut_diminta_pada, s.institution_id
      from public.assessment_sessions s
     where s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and s.mode = 'POST_TEST' and s.lanjut_diminta_pada is not null
       and not (s.frozen_at is not null and s.unfrozen_at is null)
       and not public.pengerjaan_dilindungi(s.id)
       and not coalesce(public.pengerjaan_tenggat_efektif(s.id) <= now(), false)
       /* ard:lanjut-izin */
       and (select z.dipakai_pada is null and z.berlaku_sampai > now()
              from public.pengerjaan_izin_lanjut z where z.session_id = s.id and z.person_id = s.person_id
             order by z.dibuat_pada desc, z.id desc limit 1) is not true
       /* ard:/lanjut-izin */
       and not public.session_is_professional(s.id)
       /* ard:lanjut-tempat */ and public.boleh_atas_sesi(s.id, 'CAN_MANAGE_SITTINGS')
       and not exists (select 1 from public.assessment_sessions x
                        where x.person_id = s.person_id and x.assessment_assignment_id = s.assessment_assignment_id
                          and coalesce(x.class_node_id, x.cohort_node_id) = coalesce(s.class_node_id, s.cohort_node_id)
                          and x.id <> s.id
                          and (x.created_at, x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED'), x.attempt_request_id is not null, x.id)
                            > (s.created_at, true, s.attempt_request_id is not null, s.id))
    union all
    -- ulang: a pending request for another attempt the caller may decide (percobaan_antrean's own filter, and putuskan_percobaan's refusals)
    select 'ulang', r.requested_at, r.institution_id
      from public.attempt_requests r
     where r.status = 'PENDING'
       and public.boleh_putuskan_percobaan(r.session_id)
       /* ard:ulang-peminta */ and r.requested_by_person_id <> v_me
       and r.person_id <> v_me
       /* ard:ulang-lulus */
       and not public.lulus_berlaku(r.person_id, (select aa.learning_assignment_id from public.assessment_assignments aa where aa.id = r.assessment_assignment_id))
       /* ard:/ulang-lulus */
    union all
    -- keputusan: a management decision still waiting, except the integrity case the caller referred (CR-76)
    select 'keputusan', m.raised_at, m.institution_id
      from public.management_decisions m
     where m.state <> 'DECIDED'
       /* ard:keputusan-tempat */ and public.management_scope_over_node(m.scope_node_id)
       /* ard:keputusan-rujukan */
       and not (m.family = 'INTEGRITY_REFERRAL' and m.raised_by_person_id = v_me)
       /* ard:/keputusan-rujukan */
    union all
    -- koreksi: a pending answer-key correction the caller may confirm: never their own proposal
    select 'koreksi', c.proposed_at, c.institution_id
      from public.key_corrections c
     where c.status = 'PENDING' and public.koreksi_penegas(v_me, c.institution_id)
       /* ard:koreksi-pengusul */ and c.proposed_by_person_id <> v_me
       and public.koreksi_pemilik(c.proposed_by_person_id, c.institution_id)
    union all
    -- integritas: an observation with no review yet, over a place the caller may review (a count; never why)
    select 'integritas', g.observed_at, g.institution_id
      from public.integrity_signals g
     where not public.integrity_signal_decided(g.id)
       /* ard:integritas-kemampuan */ and public.boleh_atas_sesi(g.session_id, 'CAN_REVIEW_INTEGRITY')
       and (not public.session_is_professional(g.session_id) or public.is_system_admin())
  )
  select w.k, count(*)::integer, min(w.sejak),
         case when count(distinct w.sekolah) = 1
              then (select i.name from public.institutions i where i.id = (array_agg(w.sekolah))[1]) end
    from w
   group by w.k
   order by min(w.sejak), w.k;
end $$;
comment on function public.menunggu_saya() is
  'AR-D (C-4): the decisions the CALLER owns that wait, one row per kind with anything waiting: (jenis, n, tertua, lingkup). '
  'Counts only (no name, no reason, no id). Each kind is counted on the predicate that authorises its act, so a count never '
  'exceeds what the caller may act on. No parameter.';
revoke all on function public.menunggu_saya() from public, anon, authenticated, service_role;
grant execute on function public.menunggu_saya() to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note) values
  ('menunggu_saya', 'STAFF',
   'AR-D (C-4): what waits for the caller to decide, one row per kind (lepas, lanjut, ulang, keputusan, koreksi, integritas): '
   'jenis, n, tertua, lingkup; counts only. Each kind on its act''s own predicate: boleh_atas_sesi with CAN_MANAGE_SITTINGS '
   '(lepas, lanjut) or CAN_REVIEW_INTEGRITY (integritas), boleh_putuskan_percobaan (ulang), management_scope_over_node '
   '(keputusan), koreksi_penegas (koreksi); never the '
   'caller''s own request, proposal or referral. A stable read: it declares no single capability, since each kind has its own.')
on conflict (function_name) do update set exposure = excluded.exposure, note = excluded.note;

-- 319-S1 (Sharon, Low): migration 319 revoked berlaku_murid_kelas from public and anon only, so Supabase's default
-- execute for service_role stayed. It fails closed (the function reads the caller's own authority), but the rule is
-- explicit lockdown, as 322 did for minta_percobaan and putuskan_percobaan: authenticated alone.
revoke all on function public.berlaku_murid_kelas(uuid, uuid) from public, anon, service_role;
grant execute on function public.berlaku_murid_kelas(uuid, uuid) to authenticated;

do $$
begin
  if (select count(*) from public.client_rpc_registry where function_name = 'menunggu_saya') <> 1 then
    raise exception 'AR-D: menunggu_saya is not registered once';
  end if;
  if has_function_privilege('anon', 'public.menunggu_saya()', 'execute')
     or has_function_privilege('service_role', 'public.menunggu_saya()', 'execute')
     or not has_function_privilege('authenticated', 'public.menunggu_saya()', 'execute') then
    raise exception 'AR-D: menunggu_saya is not executable by authenticated alone';
  end if;
  if has_function_privilege('anon', 'public.berlaku_murid_kelas(uuid, uuid)', 'execute')
     or has_function_privilege('service_role', 'public.berlaku_murid_kelas(uuid, uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.berlaku_murid_kelas(uuid, uuid)', 'execute') then
    raise exception 'AR-D 319-S1: berlaku_murid_kelas is not executable by authenticated alone';
  end if;
end $$;
