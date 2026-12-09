-- AR-E E2a probe (Z-UX, independent): does the DATABASE enforce the content check at the mark, at approve and at publish, whatever the screen does?
-- Sharon's binding: mark only after a completed check of the current revision and no open mandatory finding; approve and publish re-run the check and refuse an open ERROR,
-- whatever the mark says (the HIGH test). The screen's action advanceContentAction runs the checks before it calls langkah_konten; this probe never goes through the screen:
-- it calls the product's own functions and the data API as the signed-in persons (dunia.sebagai + role authenticated). LOCAL stack only; every block is rolled back.
-- World: audit world + ard2-kisi + e2a-kisi (a draft package «Barisan Geometri Awal» whose rationale says «Jawaban ini salah.»: an ERROR finding once the checks run).
\set ON_ERROR_STOP on
set client_min_messages = notice;

create or replace function pg_temp.naik(c uuid, sampai text) returns void language plpgsql as $$
declare k text; rv uuid; modul uuid[] := array(select id from public.modules where course_id = c); pel uuid[] := array(select l.id from public.lessons l where l.module_id = any (array(select id from public.modules where course_id = c)));
begin  -- the package advanced by the OWNER step by step, as the world's own builder does (not a product path: it only sets the starting point)
  foreach k in array array['STRUCTURED','VALIDATED','IN_REVIEW','APPROVED'] loop
    exit when (select status::text from public.courses where id = c) = sampai or (k = 'STRUCTURED' and sampai = 'INGESTED');
    if k = 'APPROVED' then perform dunia.sebagai('w18.kaprodi'); rv := public.current_person_id(); end if;
    update public.courses set status = k::public.content_status, reviewed_by_person_id = coalesce(rv, reviewed_by_person_id) where id = c;
    update public.modules set status = k::public.content_status, reviewed_by_person_id = coalesce(rv, reviewed_by_person_id) where course_id = c;
    update public.lessons set status = k::public.content_status, reviewed_by_person_id = coalesce(rv, reviewed_by_person_id) where module_id = any (modul);
    update public.items set status = k::public.content_status, reviewed_by_person_id = coalesce(rv, reviewed_by_person_id) where lesson_id = any (pel);
    update public.assessment_definitions set status = k::public.content_status, reviewed_by_person_id = coalesce(rv, reviewed_by_person_id) where course_id = c or module_id = any (modul);
    exit when k = sampai;
  end loop;
  perform dunia.sebagai(null);
end $$;

create or replace function pg_temp.terbuka(c uuid) returns text language sql as $$
  select coalesce(string_agg(t || ':' || n, ' '), 'none') from (
    select 'coaching' t, count(*) n from public.coaching_findings where course_id = c and severity = 'ERROR' and acknowledged_at is null
    union all select 'mcq', count(*) from public.mcq_quality_findings where course_id = c and severity = 'ERROR' and acknowledged_at is null) x where n > 0 $$;

do $$
declare
  c uuid := (dunia.ambil('e2a.bab')::jsonb ->> 'kursus')::uuid; st text; rel uuid; r jsonb; me uuid;
  procedure_dummy int;
begin
  select status::text into st from public.courses where id = c;
  raise notice 'E2A start: the package is %, open ERROR findings before any check: %', st, pg_temp.terbuka(c);

  -- B1: the mark with NO check run at all
  begin
    perform pg_temp.naik(c, 'STRUCTURED');
    perform dunia.sebagai('w18.guru');
    perform public.langkah_konten(c, 'VALIDATED');
    perform dunia.sebagai(null);
    raise notice 'B1 mark with no check run (langkah_konten VALIDATED as the author): ACCEPTED';
    raise exception 'ROLLBACK';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK' then raise notice 'B1 mark with no check run: REFUSED % | %', sqlstate, sqlerrm; end if; end;

  -- B2: the mark with an open ERROR (the checks run by the author, as the screen does)
  begin
    perform pg_temp.naik(c, 'STRUCTURED');
    perform dunia.sebagai('w18.guru');
    perform public.validate_course_content(c); perform public.run_mcq_quality(c);
    raise notice 'B2 open ERROR findings after the author runs the checks: %', pg_temp.terbuka(c);
    perform public.langkah_konten(c, 'VALIDATED');
    perform dunia.sebagai(null);
    raise notice 'B2 mark with an open ERROR (direct langkah_konten): ACCEPTED';
    raise exception 'ROLLBACK';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK' then raise notice 'B2 mark with an open ERROR: REFUSED % | %', sqlstate, sqlerrm; end if; end;

  -- B3: the mark through the data API (a direct UPDATE of courses.status as the signed-in author)
  begin
    perform pg_temp.naik(c, 'STRUCTURED');
    perform dunia.sebagai('w18.guru'); set local role authenticated;
    update public.courses set status = 'VALIDATED' where id = c;
    get diagnostics procedure_dummy = row_count;
    reset role; perform dunia.sebagai(null);
    raise notice 'B3 data API: update courses set status = VALIDATED as the author: % row(s) changed; status now %', procedure_dummy, (select status from public.courses where id = c);
    raise exception 'ROLLBACK';
  exception when others then reset role; perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK' then raise notice 'B3 data API mark: REFUSED % | %', sqlstate, sqlerrm; end if; end;

  -- B4: the author clears (acknowledges) the ERROR findings through the data API, then marks
  begin
    perform pg_temp.naik(c, 'STRUCTURED');
    perform dunia.sebagai('w18.guru');
    perform public.validate_course_content(c); perform public.run_mcq_quality(c);
    me := public.current_person_id();
    set local role authenticated;
    begin
      update public.coaching_findings set acknowledged_at = now(), acknowledged_by_person_id = me where course_id = c and severity = 'ERROR' and acknowledged_at is null;
      get diagnostics procedure_dummy = row_count;
      raise notice 'B4a data API: the author acknowledges own coaching ERROR findings: % row(s) changed; open now: %', procedure_dummy, pg_temp.terbuka(c);
    exception when others then raise notice 'B4a acknowledge ERROR through the data API: REFUSED % | %', sqlstate, sqlerrm; end;
    begin
      update public.coaching_findings set severity = 'WARNING' where course_id = c and severity = 'ERROR';
      get diagnostics procedure_dummy = row_count;
      raise notice 'B4b data API: the author downgrades own ERROR to WARNING: % row(s) changed; open ERROR now: %', procedure_dummy, pg_temp.terbuka(c);
    exception when others then raise notice 'B4b downgrade ERROR through the data API: REFUSED % | %', sqlstate, sqlerrm; end;
    reset role;
    begin
      perform public.langkah_konten(c, 'VALIDATED');
      raise notice 'B4c mark after clearing: ACCEPTED, status %', (select status from public.courses where id = c);
    exception when others then raise notice 'B4c mark after clearing: REFUSED % | %', sqlstate, sqlerrm; end;
    perform dunia.sebagai(null);
    raise exception 'ROLLBACK';
  exception when others then reset role; perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK' then raise notice 'B4 stopped % | %', sqlstate, sqlerrm; end if; end;

  -- B5: approve (IN_REVIEW to APPROVED) with an open ERROR, by the reviewer, directly
  begin
    perform pg_temp.naik(c, 'IN_REVIEW');
    perform dunia.sebagai('w18.guru'); perform public.validate_course_content(c); perform public.run_mcq_quality(c); perform dunia.sebagai(null);
    raise notice 'B5 open ERROR findings at IN_REVIEW: %', pg_temp.terbuka(c);
    perform dunia.sebagai('w18.kaprodi');
    perform public.langkah_konten(c, 'APPROVED');
    perform dunia.sebagai(null);
    raise notice 'B5 approve with an open ERROR (direct langkah_konten as the reviewer): ACCEPTED, status %', (select status from public.courses where id = c);
    raise exception 'ROLLBACK';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK' then raise notice 'B5 approve with an open ERROR: REFUSED % | %', sqlstate, sqlerrm; end if; end;

  -- B6 (rewritten for the build that holds the check): the approval now refuses an open ERROR, so a release with an open ERROR can no longer be made
  -- by approving first. The seal and the publication ask the check again; this block makes THEM face an ERROR the legitimate way: the package is made
  -- clean (the rationale edited as the world's owner, a content edit not a guard), checked by the author, approved, released; then the rationale is put
  -- back (a later edit of the content) and the step is asked.
  declare ok_txt constant text := 'Bedanya 3, karena 5 dikurangi 2 sama dengan 3; 4 bukan selisih dua suku berurutan.'; item_opsi uuid;
  begin
    select o.id into item_opsi from public.item_options o join public.items i on i.id = o.item_id join public.lessons l on l.id = i.lesson_id
      join public.modules m on m.id = l.module_id where m.course_id = c and o.rationale = 'Jawaban ini salah.' limit 1;
    update public.item_options set rationale = ok_txt where id = item_opsi;
    perform pg_temp.naik(c, 'IN_REVIEW');
    perform dunia.sebagai('w18.guru'); perform public.validate_course_content(c); perform public.run_mcq_quality(c); perform dunia.sebagai(null);
    raise notice 'B6 open ERROR findings with the rationale made clean: %', pg_temp.terbuka(c);
    perform dunia.sebagai('w18.kaprodi'); perform public.langkah_konten(c, 'APPROVED'); perform dunia.sebagai(null);
    raise notice 'B6 approve of the clean package: status %', (select status from public.courses where id = c);
    perform dunia.sebagai('w18.kaprodi'); r := to_jsonb(public.create_release(c)); perform dunia.sebagai(null);
    rel := (r ->> 'release')::uuid;
    update public.plp_releases set status = 'STRUCTURED' where id = rel; update public.plp_releases set status = 'VALIDATED' where id = rel; update public.plp_releases set status = 'IN_REVIEW' where id = rel;
    perform dunia.sebagai('w18.kaprodi'); update public.plp_releases set status = 'APPROVED', reviewed_by_person_id = public.current_person_id() where id = rel; perform dunia.sebagai(null);
    -- B6b: the rationale goes back to the ERROR text after the approval; the seal asks the check again
    update public.item_options set rationale = 'Jawaban ini salah.' where id = item_opsi;
    begin perform dunia.sebagai('w18.kaprodi'); r := public.freeze_release(rel); perform dunia.sebagai(null);
      raise notice 'B6b freeze_release with an open ERROR: ACCEPTED, returned %, release now %', r, (select status from public.plp_releases where id = rel);
    exception when others then perform dunia.sebagai(null); raise notice 'B6b freeze_release with an open ERROR: REFUSED % | %', sqlstate, sqlerrm; end;
    -- B6c: the clean package is frozen, then the content turns to the ERROR text, and the publication asks the check again
    update public.item_options set rationale = ok_txt where id = item_opsi;
    begin perform dunia.sebagai('w18.kaprodi'); r := public.freeze_release(rel); perform dunia.sebagai(null);
      raise notice 'B6c freeze of the clean package: %', (select status from public.plp_releases where id = rel);
    exception when others then perform dunia.sebagai(null); raise notice 'B6c freeze of the clean package: REFUSED % | %', sqlstate, sqlerrm; end;
    -- B6c: after the seal the content cannot be turned into an ERROR to meet the publication with (INV-04), so publish_release never faces an open ERROR
    begin update public.item_options set rationale = 'Jawaban ini salah.' where id = item_opsi;
      raise notice 'B6c content edit after the seal: ACCEPTED, rationale now the ERROR text';
    exception when others then raise notice 'B6c content edit after the seal: REFUSED % | %', sqlstate, sqlerrm; end;
    begin perform dunia.sebagai('w14.admin'); perform public.publish_release(rel); perform dunia.sebagai(null);
      raise notice 'B6d publish_release of the sealed clean release: release now %', (select status from public.plp_releases where id = rel);
    exception when others then perform dunia.sebagai(null); raise notice 'B6d publish_release of the sealed clean release: REFUSED % | %', sqlstate, sqlerrm; end;
    raise exception 'ROLLBACK';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK' then raise notice 'B6 stopped % | %', sqlstate, sqlerrm; end if; end;
end $$;
