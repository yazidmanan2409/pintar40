-- ---------------------------------------------------------------------------------------------------------------
-- AR-79 · AR-B L-126 (HIGH-adjacent, readiness PR-24; Sharon's pre-review B4 and her pre-build answer 6,
-- ARB-PREBUILD.md 05:51Z): EVERY AI REFUSAL RECORDS ITS CODE, IN THE SAME TRANSACTION AS THE REFUSAL.
-- Red first: L126-D01..D05 and L126-S01 (selftest/arb-l126.test.ts).
--
--   * The closed list on ai_permintaan.hasil: DRAFTED, and the terminal codes ALLOWANCE_EXHAUSTED, PLATFORM_CEILING,
--     NOT_ENTITLED (replacing REFUSED_ENTITLEMENT, never written; step 0 below), REFUSED_PERSONAL_DATA, PROVIDER_FAILED,
--     PROVIDER_UNAVAILABLE, TEXT_CHANGED, TIMED_OUT, INVALID_OUTPUT. No free text anywhere.
--   * selesai_at, and the terminal CHECK: (selesai_at is null) = (hasil is null). A refused row keeps no request
--     content: tujuan is null exactly on a non-DRAFTED terminal row (a second CHECK), and becomes nullable for it.
--   * ai_akhiri: the one place a request ends (hasil, selesai_at, and tujuan cleared unless DRAFTED).
--   * A refusal ANSWERS and records, it never raises after the row exists (a raise rolls the record back):
--       ai_cadangkan returns jsonb {ok, percobaan} or {ok: false, kode} (the screen code, unchanged), through
--       ai_cadangkan_tolak; ai_minta_draf writes a NOT_ENTITLED row where it answered with none (ai_minta_tolak);
--       ai_catat_tolak records the route's own terminal codes (provider unavailable, text changed, timed out, a
--       failure with no usage), the service role's alone.
--   * No row only for pure input-shape errors, before any row or call: the idempotency key, the lengths, the lesson
--     missing or not the package's, the objectives absent or not the lesson's, and the source-rights box unticked.
--   * The retry (Sharon, red first): ai_gagal ends the request PROVIDER_FAILED only at its third attempt, so
--     MAKS_PERCOBAAN is reachable; each retry is a new reservation under the three locks. INVALID_OUTPUT ends at once.
--   * The replay (Sharon's walk, confirmed by L126-D04): a refused request's key answers its refusal, never ok.
--   * The screen codes (galat.ai_*) are unchanged: ai_kode_layar maps a recorded code to its screen code.
-- Every function is restated in full from its live definition; grants as before (revoked and granted again).
-- ---------------------------------------------------------------------------------------------------------------

-- step 0 (Sharon): no row carries REFUSED_ENTITLEMENT (it was never written). A hit stops here, for the owner.
do $$
begin
  if exists (select 1 from public.ai_permintaan where hasil = 'REFUSED_ENTITLEMENT') then
    raise exception 'L-126 step 0: % request(s) carry REFUSED_ENTITLEMENT; stop and report to the owner',
      (select count(*) from public.ai_permintaan where hasil = 'REFUSED_ENTITLEMENT');
  end if;
end $$;

alter table public.ai_permintaan add column selesai_at timestamptz;
alter table public.ai_permintaan alter column tujuan drop not null;
-- rows ended before this migration: their end is their creation (the only time recorded); a refused one keeps no tujuan
update public.ai_permintaan set selesai_at = dibuat_at where hasil is not null and selesai_at is null;
update public.ai_permintaan set tujuan = null where hasil is not null and hasil <> 'DRAFTED' and tujuan is not null;
alter table public.ai_permintaan drop constraint ai_permintaan_hasil_check;
alter table public.ai_permintaan add constraint ai_permintaan_hasil_check check (hasil in ('DRAFTED',
  'ALLOWANCE_EXHAUSTED', 'PLATFORM_CEILING', 'NOT_ENTITLED', 'REFUSED_PERSONAL_DATA', 'PROVIDER_FAILED',
  'PROVIDER_UNAVAILABLE', 'TEXT_CHANGED', 'TIMED_OUT', 'INVALID_OUTPUT'));
alter table public.ai_permintaan add constraint ai_permintaan_akhir_punya_hasil check ((selesai_at is null) = (hasil is null));
alter table public.ai_permintaan add constraint ai_permintaan_tolak_tanpa_isi
  check ((tujuan is null) = (hasil is not null and hasil <> 'DRAFTED'));

-- ---------------------------------------------------------------------------------------------------------- the ender
create function public.ai_akhiri(p_permintaan uuid, p_hasil text)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare n integer;
begin
  update public.ai_permintaan
     set hasil = p_hasil, selesai_at = now(), tujuan = case when p_hasil = 'DRAFTED' then tujuan end
   where id = p_permintaan and hasil is null;
  get diagnostics n = row_count;
  return n = 1;
end $$;
revoke all on function public.ai_akhiri(uuid, text) from public, anon, authenticated, service_role;

-- the screen code of a recorded outcome (the galat.ai_* keys, unchanged)
create function public.ai_kode_layar(p_hasil text)
returns text language sql immutable set search_path = public, pg_temp as $$
  select case p_hasil
    when 'REFUSED_PERSONAL_DATA' then 'AI_DATA_PRIBADI'
    when 'ALLOWANCE_EXHAUSTED'   then 'AI_JATAH_HABIS'
    when 'PLATFORM_CEILING'      then 'AI_PLAFON'
    when 'NOT_ENTITLED'          then 'AI_TIDAK_TERSEDIA'
    when 'PROVIDER_UNAVAILABLE'  then 'AI_TIDAK_TERSEDIA'
    when 'TEXT_CHANGED'          then 'AI_TEKS_BERUBAH'
    when 'INVALID_OUTPUT'        then 'AI_KELUARAN_TIDAK_SAH'
    else 'AI_GAGAL' end
$$;
revoke all on function public.ai_kode_layar(text) from public, anon, authenticated;

-- a refusal at the reservation: recorded, then answered (never raised)
create function public.ai_cadangkan_tolak(p_permintaan uuid, p_hasil text, p_kode text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform public.ai_akhiri(p_permintaan, p_hasil);
  return jsonb_build_object('ok', false, 'kode', p_kode, 'permintaan', p_permintaan);
end $$;
revoke all on function public.ai_cadangkan_tolak(uuid, text, text) from public, anon, authenticated, service_role;

-- a not-entitled refusal at the request: the row the refusal never wrote before, ended as it is written, no content
-- D-1: no person and no school as an argument: the school is the package's, the requester the session's
create function public.ai_minta_tolak(p_course uuid, p_sumber text, p_lesson uuid, p_jumlah integer, p_kunci text, p_teks text, p_kode text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid; v_sekolah uuid := (select c.institution_id from public.courses c where c.id = p_course);
        v_pemohon uuid := public.current_person_id();
begin
  insert into public.ai_permintaan (sekolah, pemohon, course_id, sumber_jenis, lesson_id, excerpt_sha256, tujuan, jumlah,
                                    kunci_idempoten, hak_sumber_dikonfirmasi_at, diperiksa_at, hasil, selesai_at, panjang_karakter)
  values (v_sekolah, v_pemohon, p_course, p_sumber, p_lesson, null, null, p_jumlah, p_kunci, now(), null,
          'NOT_ENTITLED', now(), length(p_teks))
  on conflict (pemohon, kunci_idempoten) do nothing
  returning id into v_id;
  if v_id is not null then
    perform public.audit_write('ai.draft_requested', 'ai_permintaan', v_id::text, v_sekolah,
      jsonb_build_object('course', p_course, 'hasil', 'NOT_ENTITLED'));
  end if;
  return jsonb_build_object('ok', false, 'kode', p_kode, 'permintaan', v_id);
end $$;
revoke all on function public.ai_minta_tolak(uuid, text, uuid, integer, text, text, text) from public, anon, authenticated, service_role;

-- the route's own terminal codes, recorded by the service role (D-1: a request id and a code from the closed list)
create function public.ai_catat_tolak(p_permintaan uuid, p_kode text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_kode is null or p_kode not in ('PROVIDER_UNAVAILABLE', 'TEXT_CHANGED', 'TIMED_OUT', 'PROVIDER_FAILED') then
    raise exception using errcode = '22023', message = 'the route records PROVIDER_UNAVAILABLE, TEXT_CHANGED, TIMED_OUT or PROVIDER_FAILED';
  end if;
  return jsonb_build_object('ok', public.ai_akhiri(p_permintaan, p_kode), 'hasil', p_kode);
end $$;
revoke all on function public.ai_catat_tolak(uuid, text) from public, anon, authenticated;
grant execute on function public.ai_catat_tolak(uuid, text) to service_role;

-- -------------------------------------------------------------------------------------------- the reservation
drop function public.ai_cadangkan(uuid);
CREATE OR REPLACE FUNCTION public.ai_cadangkan(p_permintaan uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  m public.ai_permintaan%rowtype;
  h public.ai_hak_sekolah%rowtype;
  o public.ai_opsi%rowtype;
  pl public.ai_plafon_platform%rowtype;
  v_terburuk bigint;
  v_sekolah_pakai bigint; v_pendidik_pakai bigint; v_opsi_pakai bigint; v_platform_pakai bigint;
  v_id uuid;
begin
  select * into m from public.ai_permintaan where id = p_permintaan;
  if not found or m.hasil is not null then perform public.ai_tolak('AI_PERCOBAAN_TIDAK_TERBUKA'); end if;
  if m.hak_sumber_dikonfirmasi_at is null then perform public.ai_tolak('AI_HAK_SUMBER'); end if;
  if m.diperiksa_at is null then perform public.ai_tolak('AI_BELUM_DIPERIKSA'); end if;
  select * into h from public.ai_hak_sekolah where sekolah = m.sekolah for update;
  if not found or not h.aktif then return public.ai_cadangkan_tolak(m.id, 'NOT_ENTITLED', 'AI_TIDAK_TERSEDIA'); end if;
  if now() < h.mulai or (h.berakhir is not null and now() >= h.berakhir) then return public.ai_cadangkan_tolak(m.id, 'NOT_ENTITLED', 'AI_HAK_BERAKHIR'); end if;
  select * into o from public.ai_opsi where id = h.opsi for update;
  if o.status <> 'QUALIFIED' or not o.henti_keras_terverifikasi then return public.ai_cadangkan_tolak(m.id, 'NOT_ENTITLED', 'AI_TIDAK_TERSEDIA'); end if;
  select * into pl from public.ai_plafon_platform where id for update;
  if not found then return public.ai_cadangkan_tolak(m.id, 'NOT_ENTITLED', 'AI_TIDAK_TERSEDIA'); end if;
  if pl.berhenti then return public.ai_cadangkan_tolak(m.id, 'PLATFORM_CEILING', 'AI_PLAFON'); end if;
  -- D11: at most 2 retries, so 3 attempts in all (§9.4)
  if (select count(*) from public.ai_percobaan a where a.permintaan = m.id) >= 3 then return public.ai_cadangkan_tolak(m.id, 'PROVIDER_FAILED', 'AI_GAGAL'); end if;
  -- F-1: the input is bounded by the excerpt's own length (ceil(length × k)) plus the prompt's fixed part
  if m.panjang_karakter is null then perform public.ai_tolak('AI_BELUM_DIPERIKSA'); end if;
  v_terburuk := o.maks_token_keluar::bigint * (o.harga_dasar ->> 'keluar')::bigint
              + (ceil(m.panjang_karakter * public.ai_token_per_karakter())::bigint + o.batas_token_prompt::bigint)
                * (o.harga_dasar ->> 'masuk')::bigint;
  -- held (RESERVED, UNRECONCILED) at the reserved amount, settled at the settled amount; read under the three locks
  select coalesce(sum(a.jml) filter (where m2.sekolah = m.sekolah), 0),
         coalesce(sum(a.jml) filter (where m2.sekolah = m.sekolah and m2.pemohon = m.pemohon), 0),
         coalesce(sum(a.jml) filter (where a.opsi = o.id), 0),
         coalesce(sum(a.jml), 0)
    into v_sekolah_pakai, v_pendidik_pakai, v_opsi_pakai, v_platform_pakai
    from (select p.permintaan, p.opsi, case when p.keadaan = 'SETTLED' then p.diselesaikan else p.dicadangkan end as jml
            from public.ai_percobaan p where p.keadaan in ('RESERVED', 'UNRECONCILED', 'SETTLED')) a
    join public.ai_permintaan m2 on m2.id = a.permintaan;
  if v_terburuk + v_sekolah_pakai > h.jatah then return public.ai_cadangkan_tolak(m.id, 'ALLOWANCE_EXHAUSTED', 'AI_JATAH_HABIS'); end if;
  if h.batas_per_pendidik is not null and v_terburuk + v_pendidik_pakai > h.batas_per_pendidik then return public.ai_cadangkan_tolak(m.id, 'ALLOWANCE_EXHAUSTED', 'AI_JATAH_HABIS'); end if;
  if v_terburuk + v_opsi_pakai > o.plafon_biaya then return public.ai_cadangkan_tolak(m.id, 'PLATFORM_CEILING', 'AI_PLAFON'); end if;
  if v_terburuk + v_platform_pakai > pl.plafon then return public.ai_cadangkan_tolak(m.id, 'PLATFORM_CEILING', 'AI_PLAFON'); end if;
  insert into public.ai_percobaan (permintaan, opsi, model_ident, harga_dasar, dicadangkan, keadaan)
  values (m.id, o.id, o.model_ident, o.harga_dasar, v_terburuk, 'RESERVED')
  returning id into v_id;
  return jsonb_build_object('ok', true, 'percobaan', v_id);
end $function$;
revoke all on function public.ai_cadangkan(uuid) from public, anon, authenticated;
grant execute on function public.ai_cadangkan(uuid) to service_role;

-- -------------------------------------------------------------------------------------------- a failed attempt
CREATE OR REPLACE FUNCTION public.ai_gagal(p_percobaan uuid, p_penggunaan jsonb, p_hasil text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  a public.ai_percobaan%rowtype;
  v_sekolah uuid;
  v_biaya bigint;
  n integer;
begin
  if not public.ai_penggunaan_sah(p_penggunaan) then perform public.ai_tolak('AI_PENGGUNAAN_TIDAK_SAH'); end if;
  if p_hasil is null or p_hasil not in ('PROVIDER_FAILED', 'INVALID_OUTPUT') then
    raise exception using errcode = '22023', message = 'a failed attempt''s outcome is PROVIDER_FAILED or INVALID_OUTPUT';
  end if;
  select p.* into a from public.ai_percobaan p where p.id = p_percobaan;
  if not found or a.keadaan <> 'RESERVED' or a.dikirim_at is null then perform public.ai_tolak('AI_PERCOBAAN_TIDAK_TERBUKA'); end if;
  select m.sekolah into v_sekolah from public.ai_permintaan m where m.id = a.permintaan;
  -- L-126 (Sharon: the retry, red first): a provider failure ends the request only at its last attempt (D11: three),
  -- so the route's bounded retry stays possible; an invalid output is not retried and ends it at once
  if p_hasil = 'INVALID_OUTPUT' or (select count(*) from public.ai_percobaan x where x.permintaan = a.permintaan) >= 3 then
    perform public.ai_akhiri(a.permintaan, p_hasil);
  end if;
  -- written before the three locks, so the audit row's own reads come first (A2A-L01)
  perform public.audit_write('ai.attempt_failed', 'ai_percobaan', p_percobaan::text, v_sekolah,
    jsonb_build_object('hasil', p_hasil, 'biaya_mikro', (p_penggunaan ->> 'biaya_mikro')::bigint));
  perform 1 from public.ai_hak_sekolah where sekolah = v_sekolah for update;
  perform 1 from public.ai_opsi where id = a.opsi for update;
  perform 1 from public.ai_plafon_platform where id for update;
  v_biaya := (p_penggunaan ->> 'biaya_mikro')::bigint;
  update public.ai_percobaan set keadaan = 'SETTLED', diselesaikan = v_biaya, berakhir_at = now(),
         token_masuk = (p_penggunaan ->> 'token_masuk')::bigint, token_keluar = (p_penggunaan ->> 'token_keluar')::bigint,
         id_penyedia = p_penggunaan ->> 'id_penyedia'
   where id = p_percobaan and keadaan = 'RESERVED' and dikirim_at is not null;
  get diagnostics n = row_count;
  if n <> 1 then perform public.ai_tolak('AI_PERCOBAAN_TIDAK_TERBUKA'); end if;
  if v_biaya > a.dicadangkan then
    update public.ai_plafon_platform set berhenti = true, berhenti_pada = coalesce(berhenti_pada, now()) where id;
  end if;
  return jsonb_build_object('ok', true, 'keadaan', 'SETTLED', 'hasil', p_hasil,
    'berakhir', (select m.hasil is not null from public.ai_permintaan m where m.id = a.permintaan));
end $function$;
revoke all on function public.ai_gagal(uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.ai_gagal(uuid, jsonb, text) to service_role;

-- ------------------------------------------------------------------------------------------------ the drafts
CREATE OR REPLACE FUNCTION public.ai_tulis_draf(p_percobaan uuid, p_soal jsonb, p_penggunaan jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  a public.ai_percobaan%rowtype;
  m public.ai_permintaan%rowtype;
  c public.courses%rowtype;
  x jsonb;
  st public.content_status;
  v_obj uuid[];
  v_item uuid;
  v_items uuid[] := '{}';
  v_biaya bigint;
  v_n integer;
begin
  if not public.ai_penggunaan_sah(p_penggunaan) then perform public.ai_tolak('AI_PENGGUNAAN_TIDAK_SAH'); end if;
  select p.* into a from public.ai_percobaan p where p.id = p_percobaan;
  if not found or a.keadaan <> 'RESERVED' or a.dikirim_at is null then perform public.ai_tolak('AI_PERCOBAAN_TIDAK_TERBUKA'); end if;
  select r.* into m from public.ai_permintaan r where r.id = a.permintaan;
  -- Sharon's addition 2: the closed shape, the single key and the count, before anything is locked
  if not public.ai_soal_tertutup(p_soal, m.jumlah) then perform public.ai_tolak('AI_KELUARAN_TIDAK_SAH'); end if;
  -- Sharon's addition 1, under the package's row lock: still a draft, not sealed, and the requester still authors there
  select k.* into c from public.courses k where k.id = m.course_id for update;
  -- the package was checked while the call ran: that state's own sentence (Daisy, C3W-1-WORDS-TAMBAHAN §5)
  if c.id is not null and c.discarded_at is null and c.status = 'VALIDATED' then perform public.ai_tolak('AI_PAKET_LOLOS_PERIKSA'); end if;
  if c.id is null or c.discarded_at is not null or public.content_is_sealed(c.id)
     or c.status not in ('INGESTED', 'STRUCTURED', 'VALIDATION_FAILED') then
    perform public.ai_tolak('AI_DRAF_TIDAK_TERBUKA');
  end if;
  if not exists (
       select 1 from public.role_assignments ra
        where ra.person_id = m.pemohon and ra.revoked_at is null
          and now() >= ra.valid_from and now() < ra.valid_until
          and 'CAN_DRAFT' = any (public.role_capabilities(ra.role))
          and (ra.role = 'SYSTEM_ADMIN'
               or exists (select 1 from public.org_nodes n where n.id = ra.scope_node_id and n.institution_id = c.institution_id)))
     or (exists (select 1 from public.institutions i where i.id = c.institution_id and i.tenant_kind = 'PLATFORM_CANONICAL')
         and not exists (select 1 from public.role_assignments ra where ra.person_id = m.pemohon and ra.revoked_at is null
                          and ra.role = 'SYSTEM_ADMIN' and now() >= ra.valid_from and now() < ra.valid_until)) then
    perform public.ai_tolak('AI_TIDAK_BOLEH_MENULIS');
  end if;
  if not exists (select 1 from public.lessons l join public.modules md on md.id = l.module_id
                  where l.id = m.lesson_id and md.course_id = c.id) then
    perform public.ai_tolak('AI_DRAF_TIDAK_TERBUKA');
  end if;
  for x in select value from jsonb_array_elements(p_soal) loop
    if jsonb_array_length(public.soal_draf_masalah(c.id, c.institution_id, 'MCQ_SINGLE', x)) > 0 then
      perform public.ai_tolak('AI_KELUARAN_TIDAK_SAH');
    end if;
  end loop;
  -- the drafts, through the editor's own helpers, authored by the requester
  select coalesce(array_agg(lo.id order by lo.code), '{}') into v_obj from public.learning_objectives lo where lo.lesson_id = m.lesson_id;
  for x in select value from jsonb_array_elements(p_soal) loop
    insert into public.items (lesson_id, institution_id, item_type, bank_type, stem, stimulus, objective_ids, cycle_role, author_person_id)
    values (m.lesson_id, c.institution_id, 'MCQ_SINGLE', 'PRACTICE', btrim(x ->> 'stem'), null, v_obj, null, m.pemohon)
    returning id into v_item;
    perform public.soal_tulis_pilihan(v_item, c.institution_id, x);
    foreach st in array public.draf_jalur_status(c.status) loop
      update public.items set status = st where id = v_item;
    end loop;
    update public.items set edited_at = now(), edited_by_person_id = m.pemohon, revision = 1 where id = v_item;
    insert into public.item_draft_edits (institution_id, course_id, item_id, action, revision_from, revision_to, changed, by_person_id)
    values (c.institution_id, c.id, v_item, 'ITEM_ADDED', null, 1, jsonb_build_object('added', true, 'ai', true), m.pemohon);
    -- Sharon's addition 3: the hash of the item as stored, after the write
    insert into public.ai_asal_soal (item_id, permintaan, percobaan, model_ident, id_penyedia, versi_prompt, excerpt_sha256, pemohon, isi_sha256)
    values (v_item, m.id, a.id, a.model_ident, p_penggunaan ->> 'id_penyedia', 'c3w-1.1', m.excerpt_sha256, m.pemohon,
            public.ai_isi_soal_sha256(v_item));
    v_items := v_items || v_item;
  end loop;
  perform public.ai_akhiri(m.id, 'DRAFTED');
  -- written before the three locks, so the audit row's own reads come first (A2A-L01)
  perform public.audit_write('ai.drafts_written', 'ai_percobaan', p_percobaan::text, c.institution_id,
    jsonb_build_object('course', c.id, 'lesson', m.lesson_id, 'jumlah', cardinality(v_items)));
  -- D-4: school, option, platform, then the settle at the reported usage (ai_selesaikan's guarded update, inline, so
  -- the three rows are taken once and in order)
  perform 1 from public.ai_hak_sekolah where sekolah = m.sekolah for update;
  perform 1 from public.ai_opsi where id = a.opsi for update;
  perform 1 from public.ai_plafon_platform where id for update;
  v_biaya := (p_penggunaan ->> 'biaya_mikro')::bigint;
  update public.ai_percobaan set keadaan = 'SETTLED', diselesaikan = v_biaya, berakhir_at = now(),
         token_masuk = (p_penggunaan ->> 'token_masuk')::bigint, token_keluar = (p_penggunaan ->> 'token_keluar')::bigint,
         id_penyedia = p_penggunaan ->> 'id_penyedia'
   where id = p_percobaan and keadaan = 'RESERVED' and dikirim_at is not null;
  get diagnostics v_n = row_count;
  if v_n <> 1 then perform public.ai_tolak('AI_PERCOBAAN_TIDAK_TERBUKA'); end if;
  -- §4.3: a cost above its reservation stops the platform
  if v_biaya > a.dicadangkan then
    update public.ai_plafon_platform set berhenti = true, berhenti_pada = coalesce(berhenti_pada, now()) where id;
  end if;
  return jsonb_build_object('ok', true, 'items', to_jsonb(v_items));
end $function$;
revoke all on function public.ai_tulis_draf(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.ai_tulis_draf(uuid, jsonb, jsonb) to service_role;

-- ----------------------------------------------------------------------------------------------- the request
CREATE OR REPLACE FUNCTION public.ai_minta_draf(p_course uuid, p_lesson uuid, p_teks text, p_tujuan text, p_jumlah integer, p_kunci_idempoten text, p_hak_sumber boolean, p_sumber text DEFAULT 'TEMPEL'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_me uuid := public.current_person_id();
  c public.courses;
  h public.ai_hak_sekolah;
  o public.ai_opsi;
  m public.ai_permintaan;
  v_periksa jsonb;
  v_id uuid;
begin
  if v_me is null then perform public.soal_tolak('DRAFT_NOT_ALLOWED'); end if;
  if coalesce(p_kunci_idempoten, '') !~ '^[A-Za-z0-9_-]{1,80}$' then
    raise exception using errcode = '22023', message = 'the idempotency key is 1 to 80 letters, digits, - or _';
  end if;
  -- Bob's ruling (21 Nov): every request names its target lesson; the source is only its kind
  if p_lesson is null then perform public.ai_tolak('AI_TANPA_PELAJARAN'); end if;
  if coalesce(p_sumber, '') not in ('PELAJARAN', 'TEMPEL') then
    raise exception using errcode = '22023', message = 'the source is PELAJARAN or TEMPEL';
  end if;
  -- D11: the same key answers the first outcome, and makes no new request
  select * into m from public.ai_permintaan where pemohon = v_me and kunci_idempoten = p_kunci_idempoten;
  if found then
    -- L-126 (Sharon's replay walk): a refused request's key answers that refusal's own screen code, never ok
    return case when m.hasil is null or m.hasil = 'DRAFTED'
                then jsonb_build_object('ok', true, 'permintaan', m.id, 'ulang', true, 'sidik', m.excerpt_sha256, 'hasil', m.hasil)
                else jsonb_build_object('ok', false, 'kode', public.ai_kode_layar(m.hasil), 'permintaan', m.id, 'ulang', true) end;
  end if;
  -- the draft, and the right to author in it (draf_kunci's checks, without its row lock: nothing here writes a question)
  select * into c from public.courses where id = p_course;
  if c.id is null or c.discarded_at is not null then perform public.soal_tolak('DRAFT_UNKNOWN'); end if;
  if not public.draf_boleh_tulis(c.institution_id) then perform public.soal_tolak('DRAFT_NOT_ALLOWED'); end if;
  if public.content_is_sealed(c.id) then perform public.soal_tolak('DRAFT_SEALED'); end if;
  -- Bob's decision 3: a package already checked is not drafted into in 4.1; Daisy's own code, before anything is sent
  if c.status = 'VALIDATED' then perform public.ai_tolak('AI_PAKET_LOLOS_PERIKSA'); end if;
  if c.status not in ('INGESTED', 'STRUCTURED', 'VALIDATION_FAILED') then perform public.soal_tolak('DRAFT_SUBMITTED'); end if;
  if not exists (select 1 from public.lessons l join public.modules md on md.id = l.module_id
                                           where l.id = p_lesson and md.course_id = c.id) then
    perform public.soal_tolak('DRAFT_UNKNOWN');
  end if;
  if length(coalesce(btrim(p_tujuan), '')) not between 1 and 500 or coalesce(p_jumlah, 0) not between 1 and 10
     or length(coalesce(p_teks, '')) not between 1 and 20000 then
    raise exception using errcode = '22023', message = 'an objective of 1 to 500 characters, 1 to 10 questions, and an excerpt of 1 to 20000 characters';
  end if;
  -- C-1 (Daisy, C3W-D4): the drafts go into the target lesson, so their objectives are its own. A target with none is
  -- refused by name; an objective that is not one of its statements (a stale form, another lesson's) is refused too
  if not exists (select 1 from public.learning_objectives lo where lo.lesson_id = p_lesson) then
    return jsonb_build_object('ok', false, 'kode', 'AI_TANPA_TUJUAN');
  end if;
  if exists (select 1 from unnest(string_to_array(p_tujuan, E'\n')) t(baris)
              where btrim(t.baris) <> ''
                and not exists (select 1 from public.learning_objectives lo
                                 where lo.lesson_id = p_lesson and btrim(lo.statement) = btrim(t.baris))) then
    return jsonb_build_object('ok', false, 'kode', 'AI_TUJUAN_LAIN');
  end if;
  -- D10
  if p_hak_sumber is not true then return jsonb_build_object('ok', false, 'kode', 'AI_HAK_SUMBER'); end if;
  -- S-6: the school's entitlement (checked again under the reservation's locks)
  select * into h from public.ai_hak_sekolah where sekolah = c.institution_id;
  if not found or not h.aktif then return public.ai_minta_tolak(c.id, p_sumber, p_lesson, p_jumlah, p_kunci_idempoten, p_teks, 'AI_TIDAK_TERSEDIA'); end if;
  select * into o from public.ai_opsi where id = h.opsi;
  if o.status <> 'QUALIFIED' or not o.henti_keras_terverifikasi then return public.ai_minta_tolak(c.id, p_sumber, p_lesson, p_jumlah, p_kunci_idempoten, p_teks, 'AI_TIDAK_TERSEDIA'); end if;
  if now() < h.mulai or (h.berakhir is not null and now() >= h.berakhir) then return public.ai_minta_tolak(c.id, p_sumber, p_lesson, p_jumlah, p_kunci_idempoten, p_teks, 'AI_HAK_BERAKHIR'); end if;
  -- R-3 (control 2), on the final excerpt, before anything is reserved
  v_periksa := public.c3w_periksa_bahan(p_teks);
  if (v_periksa ->> 'boleh')::boolean is not true then
    insert into public.ai_permintaan (sekolah, pemohon, course_id, sumber_jenis, lesson_id, excerpt_sha256, tujuan, jumlah,
                                      kunci_idempoten, hak_sumber_dikonfirmasi_at, diperiksa_at, hasil, selesai_at, panjang_karakter)
    -- L-126: a refused request keeps no request content (tujuan) and is ended as it is written
    values (c.institution_id, v_me, c.id, p_sumber, p_lesson, null,
            null, p_jumlah, p_kunci_idempoten, now(), now(), 'REFUSED_PERSONAL_DATA', now(), length(p_teks))
    on conflict (pemohon, kunci_idempoten) do nothing
    returning id into v_id;
    perform public.audit_write('ai.draft_requested', 'ai_permintaan', v_id::text, c.institution_id,
      jsonb_build_object('course', c.id, 'hasil', 'REFUSED_PERSONAL_DATA', 'kelas', v_periksa -> 'kelas'));
    return jsonb_build_object('ok', false, 'kode', 'AI_DATA_PRIBADI', 'permintaan', v_id,
                              'kelas', v_periksa -> 'kelas', 'rentang', v_periksa -> 'rentang');
  end if;
  insert into public.ai_permintaan (sekolah, pemohon, course_id, sumber_jenis, lesson_id, excerpt_sha256, tujuan, jumlah,
                                    kunci_idempoten, hak_sumber_dikonfirmasi_at, diperiksa_at, panjang_karakter)
  values (c.institution_id, v_me, c.id, p_sumber, p_lesson,
          encode(extensions.digest(p_teks, 'sha256'), 'hex'), btrim(p_tujuan), p_jumlah, p_kunci_idempoten, now(), now(), length(p_teks))
  on conflict (pemohon, kunci_idempoten) do nothing
  returning id into v_id;
  if v_id is null then
    select id into v_id from public.ai_permintaan where pemohon = v_me and kunci_idempoten = p_kunci_idempoten;
    return jsonb_build_object('ok', true, 'permintaan', v_id, 'ulang', true,
                              'sidik', (select r.excerpt_sha256 from public.ai_permintaan r where r.id = v_id));
  end if;
  perform public.audit_write('ai.draft_requested', 'ai_permintaan', v_id::text, c.institution_id,
    jsonb_build_object('course', c.id, 'jumlah', p_jumlah));
  -- F-2: the hash of the text this check passed; the route sends only a text with this hash
  return jsonb_build_object('ok', true, 'permintaan', v_id, 'sidik', encode(extensions.digest(p_teks, 'sha256'), 'hex'));
end $function$;
revoke all on function public.ai_minta_draf(uuid, uuid, text, text, integer, text, boolean, text) from public, anon, authenticated;
grant execute on function public.ai_minta_draf(uuid, uuid, text, text, integer, text, boolean, text) to authenticated;

-- ------------------------------------------------------------------------------------------------ the checks
do $$
declare d text;
begin
  d := pg_get_functiondef('public.ai_cadangkan(uuid)'::regprocedure);
  if d ~ 'ai_tolak\(''AI_(JATAH_HABIS|PLAFON|TIDAK_TERSEDIA|HAK_BERAKHIR|GAGAL)''\)' then
    raise exception 'L-126: ai_cadangkan still raises a terminal code after the request exists';
  end if;
  if position('NOT_ENTITLED' in pg_get_functiondef('public.ai_minta_tolak(uuid,text,uuid,integer,text,text,text)'::regprocedure)) = 0 then
    raise exception 'L-126: the not-entitled refusal records nothing';
  end if;
  if has_function_privilege('authenticated', 'public.ai_catat_tolak(uuid,text)', 'execute')
     or has_function_privilege('authenticated', 'public.ai_cadangkan(uuid)', 'execute') then
    raise exception 'L-126 (D-1): a service function is reachable by authenticated';
  end if;
end $$;
