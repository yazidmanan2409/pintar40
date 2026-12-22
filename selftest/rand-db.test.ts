/**
 * AR-79 · F1 · THE RANDOMISATION PROOFS, the database half (F1-F4-PROOFS-PLAN.md, with Sharon's RAND-POS-SEED additions). Test-only: nothing
 * under supabase/ or src/ changes. The behaviour is on main today; each id states a property of it, so a regression is a red test, and each
 * carries PLANTS (a faulty variant of one function, installed in the rolled-back world) that must turn it red, so a proof that cannot fail is
 * not a proof. The world is c1w.test.ts's: the seeded learning-cycle school, real sittings, every scenario one transaction, rolled back.
 *
 *   RAND-POS   a click on a displayed position through record_answer records the option SHOWN at that position, for every question and every
 *              position of a 40-question paper (34 single choice, 6 multiple choice, five options each); a vacuity guard and a count guard
 *   RAND-SEED  no learner and no staff role can read a sitting's shuffle seed, by a table read or through a function
 *   RAND-GOLD  seeded_index and option_display_order are pinned to literals produced once from the function: a changed hash is a decision
 *   RAND-F1    the order of the paper and of every question's options is the same on a second read, after a pause, on a second sign-in
 *   RAND-F2    the order is independent per learner and per sitting (four sittings, a retake each); with forced seeds it follows the seed
 *   RAND-F3    a key correction confirmed under a shuffled paper rescoring depends on the labels chosen, not on where the options were drawn
 *   RAND-F4A   a release that is not sealed-and-published cannot be sat (a learning assignment and a quick test); one writer of a sitting
 *   RAND-F4C   once a sitting is open nothing changes the order shown or the label a click records (sealed course, quick test)
 *
 * Where main differs from the draft plan (F1-STEP0-DECISIONS.md §2): three salts in seeded_index; the release gate is in start_learning_session
 * (two arms), not open_assessment_session; a withdrawal is only possible on a SUPERSEDED release; a plant that adds a constant to the sort key
 * reorders nothing, so RAND-F1's plant uses a read-time input; the shared fixture has two-option questions, so the paper is built here.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, paksa, q, ajukan, simpanKoreksi, tegaskan, item } from "./c1w.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
/** A faulty variant of one function: its text with one piece replaced (the plant is refused if the piece is not there). */
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
type Tanam = { fn: string; dari: string; jadi: string };

const BANYAK_TUNGGAL = 34;
const BANYAK_GANDA = 6;
const BANYAK_OPSI = 5;

// ------------------------------------------------------------------ the world's own helpers (created in the scenario, in pg_temp)
/** A paper through the real upload path: single and multiple-choice questions of five options, and the pre-test the post-test needs. */
const PAKET = `
create function pg_temp.rand_paket(p_title text, p_single int, p_multi int, p_opsi int)
returns jsonb language sql immutable as $f$
  select jsonb_build_object('courses', jsonb_build_array(jsonb_build_object(
    'title', p_title, 'subject', 'Matematika', 'stage', 'SD', 'grade_label', 'Kelas 5',
    'modules', jsonb_build_array(jsonb_build_object('title', 'Bab satu', 'lessons', jsonb_build_array(
      jsonb_build_object('title', 'Pelajaran satu', 'body_markdown', 'Isi pelajaran untuk murid kelas lima.',
        'items',
          coalesce((select jsonb_agg(jsonb_build_object(
              '_row', jsonb_build_object('sheet', 'Soal', 'row', k + 1),
              'stem', format('Soal akhir nomor %s tentang pecahan?', k), 'use', 'POST_TEST',
              'item_type', case when k > p_single then 'MCQ_MULTI' else 'MCQ_SINGLE' end,
              'parallel_group', 'B' || k,
              'options', (select jsonb_agg(jsonb_build_object('label', chr(64 + j), 'body', format('Teks pilihan %s untuk soal %s', chr(64 + j), k),
                                 'is_correct', case when k > p_single then j <= 2 else j = 1 end, 'rationale', 'Alasan.') order by j)
                            from generate_series(1, p_opsi) j)))
             from generate_series(1, p_single + p_multi) k), '[]'::jsonb)
          || coalesce((select jsonb_agg(jsonb_build_object(
              '_row', jsonb_build_object('sheet', 'Soal', 'row', 200 + k), 'stem', format('Soal awal nomor %s tentang pecahan?', k),
              'use', 'PRE_TEST', 'parallel_group', 'A' || k,
              'options', jsonb_build_array(jsonb_build_object('label', 'A', 'body', 'Tepat', 'is_correct', true, 'rationale', 'x'),
                                           jsonb_build_object('label', 'B', 'body', 'Lain', 'is_correct', false, 'rationale', 'y'))))
             from generate_series(1, 3) k), '[]'::jsonb)
          || coalesce((select jsonb_agg(jsonb_build_object('stem', format('Soal latihan nomor %s tentang pecahan?', k), 'difficulty', '0.3',
              'options', (select jsonb_agg(jsonb_build_object('label', chr(64 + j), 'body', format('Latihan %s pilihan %s', k, chr(64 + j)), 'is_correct', j = 1, 'rationale', 'Alasan.') order by j)
                            from generate_series(1, p_opsi) j)))
             from generate_series(1, 6) k), '[]'::jsonb)
      )))))))
$f$`;

/** A learner starts the post-test (the pre-test finished first); the sitting's id is kept under c1.<p_kunci>. */
const MULAI = `
create function pg_temp.rand_mulai(p_murid text, p_kunci text)
returns void language plpgsql as $f$
declare v_s uuid; v_aa uuid := current_setting('c1.rp_post')::uuid;
begin
  perform selftest.as_user_uid(current_setting('c1.u_' || p_murid)::uuid);
  perform selftest.pre_finished_for(v_aa);
  v_s := public.start_learning_session(v_aa);
  perform selftest.as_owner();
  perform set_config('c1.' || p_kunci, v_s::text, true);
end $f$`;

/**
 * RAND-POS's probe. The paper as the learner reads it (session_paper); then, for every question and every displayed position, a click through
 * record_answer (a fresh client sequence each time), the stored label read as the owner, and the text of that label compared with the text the
 * learner was shown at that position. Multiple choice: each single position and one fixed pair (positions 2 and 4).
 */
const POS = `
create function pg_temp.rand_pos(p_s uuid, p_murid uuid)
returns jsonb language plpgsql as $f$
declare
  v_paper jsonb; k jsonb; e jsonb; v_seq int := 1000; v_pi uuid; v_item uuid; v_type text; v_opsi jsonb; v_n int; p int;
  v_stored jsonb; v_teks text; v_dicek int := 0; v_harap int := 0; v_pasang int := 0; v_buruk jsonb := '[]'::jsonb; v_kembar int := 0;
  v_acak int := 0; v_tunggal int := 0; v_lab text[]; v_urut text[]; v_baca text[]; v_set text[]; v_pi1 uuid; v_nol text; v_lebih text;
begin
  perform selftest.as_user_uid(p_murid);
  select jsonb_agg(jsonb_build_object('pi', t.presented_item_id, 'q', t.posisi, 'm', t.muatan) order by t.posisi) into v_paper
    from public.session_paper(p_s) t;
  perform selftest.as_owner();
  for k in select * from jsonb_array_elements(v_paper) loop
    v_pi := (k ->> 'pi')::uuid; v_opsi := k -> 'm' -> 'opsi'; v_type := k -> 'm' ->> 'item_type'; v_n := jsonb_array_length(v_opsi);
    select x.item_id into v_item from public.presented_items x where x.id = v_pi;
    v_harap := v_harap + v_n;
    if (select count(distinct o ->> 'teks') from jsonb_array_elements(v_opsi) o) <> v_n then v_kembar := v_kembar + 1; end if;
    if v_type = 'MCQ_SINGLE' then
      v_tunggal := v_tunggal + 1;
      if v_pi1 is null then v_pi1 := v_pi; end if;
      select array_agg(d.label order by d.display_position) into v_lab from public.option_display_order(p_s, v_item) d;
      select array_agg(l order by l collate "C") into v_urut from unnest(v_lab) l;
      if v_lab <> v_urut then v_acak := v_acak + 1; end if;
    end if;
    for e in select * from jsonb_array_elements(v_opsi) loop
      p := (e ->> 'posisi')::int; v_seq := v_seq + 1;
      perform selftest.as_user_uid(p_murid);
      perform public.record_answer(v_pi, v_seq, jsonb_build_object('posisi', case when v_type = 'MCQ_MULTI' then jsonb_build_array(p) else to_jsonb(p) end));
      perform selftest.as_owner();
      select r.value -> 'pilihan' into v_stored from public.responses r where r.presented_item_id = v_pi and r.client_seq = v_seq;
      select o.body into v_teks from public.item_options o
       where o.item_id = v_item and o.label = case when v_type = 'MCQ_MULTI' then v_stored ->> 0 else v_stored #>> '{}' end;
      v_dicek := v_dicek + 1;
      if v_teks is distinct from (e ->> 'teks') or (v_type = 'MCQ_MULTI' and jsonb_array_length(v_stored) <> 1) then
        v_buruk := v_buruk || jsonb_build_object('soal', (k ->> 'q')::int, 'posisi', p::text, 'jenis', v_type);
      end if;
    end loop;
    if v_type = 'MCQ_MULTI' then
      v_seq := v_seq + 1;
      perform selftest.as_user_uid(p_murid);
      perform public.record_answer(v_pi, v_seq, jsonb_build_object('posisi', jsonb_build_array(2, 4)));
      perform selftest.as_owner();
      select r.value -> 'pilihan' into v_stored from public.responses r where r.presented_item_id = v_pi and r.client_seq = v_seq;
      select array_agg(o.body order by o.body) into v_baca from public.item_options o
       where o.item_id = v_item and o.label in (select jsonb_array_elements_text(v_stored));
      select array_agg(x ->> 'teks' order by x ->> 'teks') into v_set from jsonb_array_elements(v_opsi) x where (x ->> 'posisi')::int in (2, 4);
      v_pasang := v_pasang + 1;
      if v_baca is distinct from v_set then v_buruk := v_buruk || jsonb_build_object('soal', (k ->> 'q')::int, 'posisi', '2+4', 'jenis', v_type); end if;
    end if;
  end loop;
  -- a position that does not exist is refused: none, and one past the last
  begin
    perform selftest.as_user_uid(p_murid);
    perform public.record_answer(v_pi1, v_seq + 1, jsonb_build_object('posisi', 0));
    v_nol := 'ACCEPTED';
  exception when others then v_nol := sqlerrm; end;
  begin
    perform selftest.as_user_uid(p_murid);
    perform public.record_answer(v_pi1, v_seq + 2, jsonb_build_object('posisi', 6));
    v_lebih := 'ACCEPTED';
  exception when others then v_lebih := sqlerrm; end;
  perform selftest.as_owner();
  return jsonb_build_object('soal', jsonb_array_length(v_paper), 'dicek', v_dicek, 'harap', v_harap, 'pasang', v_pasang, 'buruk', v_buruk,
    'kembar', v_kembar, 'acak', v_acak, 'tunggal', v_tunggal, 'nol', v_nol, 'lebih', v_lebih);
end $f$`;


// ------------------------------------------------------------------ RAND-SEED's helpers
/** One probe as an identity (a person with a sign-in, or anon), run inside a sub-transaction that is rolled back; the answer or the refusal is kept as text. */
const PANGGIL = `
create function pg_temp.rand_panggil(p_uid uuid, p_anon boolean, p_sql text)
returns text language plpgsql as $f$
declare v_out text; v_val text;
begin
  begin
    if p_anon then perform selftest.as_anon(); elsif p_uid is not null then perform selftest.as_user_uid(p_uid); else perform selftest.as_owner(); end if;
    execute p_sql into v_val;
    v_out := 'ok:' || coalesce(v_val, '');
    raise exception 'RAND_UNDO';
  exception when others then
    if sqlerrm <> 'RAND_UNDO' then v_out := sqlstate || ':' || sqlerrm; end if;
  end;
  perform selftest.as_owner();
  return v_out;
end $f$`;

/** (a) the catalog: who holds a privilege on the column, and which relations carry it */
const SEED_A = `
create function pg_temp.rand_seed_a() returns jsonb language sql as $f$
  select jsonb_build_object(
    'baris', (select count(*) from information_schema.column_privileges where column_name = 'shuffle_seed' and grantee in ('anon', 'authenticated', 'PUBLIC')),
    'anon', has_column_privilege('anon', 'public.assessment_sessions', 'shuffle_seed', 'select'),
    'auth', has_column_privilege('authenticated', 'public.assessment_sessions', 'shuffle_seed', 'select'),
    'relasi', (select coalesce(jsonb_agg(n.nspname || '.' || c.relname order by n.nspname, c.relname), '[]'::jsonb)
                 from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
                where a.attname = 'shuffle_seed' and not a.attisdropped and a.attnum > 0 and c.relkind in ('r', 'v', 'm', 'f', 'p')))
$f$`;

/** the functions that name the sitting row and serialise a bare row whole, and are not the sitting's row: each named with its reason */
const DINAMAI: Record<string, string> = {
  jawaban_untuk_pemeriksaan: "serialises v_kasus, the list of integrity signals, for the audit row; not the sitting",
  penghentian_dampak: "serialises p_kelas, an array of class ids, for a maintenance window; not the sitting",
};

/** (c) the function surface, by the catalog, over every function an app role can execute (anon, authenticated, or PUBLIC through either) */
const SEED_C = `
create function pg_temp.rand_seed_c() returns jsonb language sql as $f$
  with f as (
    select p.oid, n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as nama, p.proname, p.prosrc, p.prorettype, p.proargnames
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname not in ('pg_catalog', 'information_schema', 'selftest') and n.nspname !~ '^pg_(temp|toast)'
       and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')))
  select jsonb_build_object(
    'n', (select count(*) from f),
    'nama', (select coalesce(jsonb_agg(f.nama order by f.nama), '[]'::jsonb) from f
              where f.prosrc ~* 'shuffle_seed' or 'shuffle_seed' = any (coalesce(f.proargnames, '{}'::text[]))),
    'baris', (select coalesce(jsonb_agg(f.nama order by f.nama), '[]'::jsonb) from f
               where f.prorettype in ('public.assessment_sessions'::regtype, (select t.typarray from pg_type t where t.oid = 'public.assessment_sessions'::regtype))),
    'utuh', (select coalesce(jsonb_agg(f.nama order by f.nama), '[]'::jsonb) from f
              where f.prosrc ~* 'assessment_sessions' and f.prosrc ~* '(to_jsonb|to_json|row_to_json)\\(\\s*[a-z_][a-z_0-9]*\\s*\\)'
                and f.proname <> all (array[${Object.keys(DINAMAI).map(lit).join(", ")}])),
    'dalam_ada', (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace
                    and p.proname in ('assemble_session', 'enforce_session_provenance', 'option_display_order', 'seeded_index')),
    'dalam', (select coalesce(jsonb_agg(p.proname order by p.proname), '[]'::jsonb) from pg_proc p where p.pronamespace = 'public'::regnamespace
               and p.proname in ('assemble_session', 'enforce_session_provenance', 'option_display_order', 'seeded_index')
               and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')
                    or exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where x.grantee = 0 and x.privilege_type = 'EXECUTE'))))
$f$`;

/** (b) a direct read of the column, and a select of every column, as each identity: refused with 42501, the value in neither the answer nor the message */
const SEED_B = `
create function pg_temp.rand_seed_b(p_s uuid, p_siapa jsonb) returns jsonb language plpgsql as $f$
declare w jsonb; out jsonb := '[]'::jsonb; a boolean; u uuid;
begin
  for w in select * from jsonb_array_elements(p_siapa) loop
    a := (w ->> 'nama') = 'anon'; u := nullif(w ->> 'uid', '')::uuid;
    out := out || jsonb_build_object('nama', w ->> 'nama',
      'kolom', pg_temp.rand_panggil(u, a, format('select shuffle_seed::text from public.assessment_sessions where id = %L', p_s)),
      'semua', pg_temp.rand_panggil(u, a, 'select count(*)::text from (select * from public.assessment_sessions) x'));
  end loop;
  return out;
end $f$`;

/**
 * (d) the canary. Every function in public that an authenticated person can execute and whose signature takes a sitting, a presented item, a
 * class or an assignment is called, as each identity, with the fixture's ids; the answer or the refusal is searched, as text, for the seed's
 * decimal and hexadecimal forms. A function whose arguments it cannot supply is LISTED, with the argument, never silently skipped.
 */
const SEED_D = `
create function pg_temp.rand_seed_d(p_kanari bigint, p_siapa jsonb, p_rs text) returns jsonb language plpgsql as $f$
declare
  f record; w jsonb; i int; v_n int; v_nama text; v_tipe oid; v_mode text; v_argn int; v_pakai text[]; v_hilang text[]; v_pos int;
  v_id text; v_sql text; v_res text; v_dec text := p_kanari::text; v_hex text := to_hex(p_kanari);
  v_bocor jsonb := '[]'::jsonb; v_tak jsonb := '[]'::jsonb; v_fn int := 0; v_panggil int := 0; v_in int; v_def int;
  v_rs text := p_rs; v_pi text; v_item text;
begin
  select x.id, x.item_id into v_pi, v_item from public.presented_items x where x.session_id = v_rs::uuid order by x.position limit 1;
  for f in select p.oid, p.proname, p.proargnames, p.proargmodes, p.proallargtypes, p.proargtypes, p.pronargs, p.pronargdefaults, pg_get_function_identity_arguments(p.oid) ia
             from pg_proc p
            where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and has_function_privilege('authenticated', p.oid, 'execute')
              and coalesce(array_to_string(p.proargnames, ','), '') ~* 'session|sesi|presented|class|kelas|assign|penugasan|p_aa|p_la'
            order by p.proname, p.oid loop
    v_pakai := '{}'; v_hilang := '{}'; v_in := 0;
    v_n := coalesce(array_length(f.proallargtypes, 1), f.pronargs);
    select count(*) into v_argn from generate_series(1, v_n) g where coalesce(f.proargmodes[g], 'i') in ('i', 'b', 'v');
    v_def := f.pronargdefaults;
    for i in 1..v_n loop
      v_mode := coalesce(f.proargmodes[i], 'i');
      continue when v_mode not in ('i', 'b', 'v');
      v_in := v_in + 1;
      v_nama := f.proargnames[i];
      v_tipe := coalesce(f.proallargtypes[i], f.proargtypes[i - 1]);
      v_id := case
        when v_nama is null or v_tipe <> 'uuid'::regtype then null
        when v_nama ~* 'presented' then v_pi
        when v_nama ~* 'session|sesi' then v_rs
        when v_nama ~* 'kelas|class' then current_setting('c1.kelas')
        when v_nama ~* 'assessment|aa' then current_setting('c1.rp_post')
        when v_nama ~* 'assign|penugasan|^p_la' then current_setting('c1.rp_la')
        when v_nama ~* 'item' then v_item
        else null end;
      if v_id is not null then v_pakai := v_pakai || format('%I => %L::uuid', v_nama, v_id);
      elsif v_nama is not null and v_tipe = 'text'::regtype then v_pakai := v_pakai || format('%I => %L::text', v_nama, 'rand');
      elsif v_nama is not null and v_tipe in ('integer'::regtype, 'smallint'::regtype, 'bigint'::regtype) then v_pakai := v_pakai || format('%I => 1::%s', v_nama, format_type(v_tipe, null));
      elsif v_nama is not null and v_tipe = 'boolean'::regtype then v_pakai := v_pakai || format('%I => false', v_nama);
      elsif v_nama is not null and v_tipe = 'jsonb'::regtype then v_pakai := v_pakai || format('%I => %L::jsonb', v_nama, '{}');
      elsif v_nama is not null and v_tipe = 'timestamp with time zone'::regtype then v_pakai := v_pakai || format('%I => now()', v_nama);
      elsif v_in > v_argn - v_def then null;
      else v_hilang := v_hilang || (coalesce(v_nama, '$' || v_in) || ' ' || format_type(v_tipe, null)); end if;
    end loop;
    if cardinality(v_hilang) > 0 then
      v_tak := v_tak || to_jsonb(f.proname || '(' || f.ia || '): needs ' || array_to_string(v_hilang, ', '));
      continue;
    end if;
    v_sql := format('select coalesce(string_agg(x::text, %L), %L) from public.%I(%s) x', '|', '', f.proname, array_to_string(v_pakai, ', '));
    v_fn := v_fn + 1;
    for w in select * from jsonb_array_elements(p_siapa) loop
      v_res := pg_temp.rand_panggil(nullif(w ->> 'uid', '')::uuid, (w ->> 'nama') = 'anon', v_sql);
      v_panggil := v_panggil + 1;
      if position(v_dec in v_res) > 0 or position(v_hex in lower(v_res)) > 0 then
        v_bocor := v_bocor || jsonb_build_object('fungsi', f.proname, 'siapa', w ->> 'nama', 'di', case when v_res like 'ok:%' then 'the answer' else 'the refusal' end);
      end if;
    end loop;
  end loop;
  return jsonb_build_object('fungsi', v_fn, 'panggilan', v_panggil, 'bocor', v_bocor, 'tak', v_tak);
end $f$`;


/** every question of a sitting, in the order it stands on the paper, with the option labels in the order the learner is shown them */
const URUTAN = `
create function pg_temp.rand_urutan(p_s uuid) returns jsonb language sql as $f$
  select coalesce(jsonb_agg(jsonb_build_object('q', x.position, 'item', x.item_id, 'opsi', (select string_agg(d.label, ',' order by d.display_position) from public.option_display_order(p_s, x.item_id) d)) order by x.position), '[]'::jsonb)
    from public.presented_items x where x.session_id = p_s
$f$`;
/** the same, keyed by the question and not by its place on this sitting's paper, so two sittings of one paper can be compared question by question */
const OPSI = `
create function pg_temp.rand_opsi(p_s uuid) returns jsonb language sql as $f$
  select coalesce(jsonb_agg(jsonb_build_object('item', x.item_id, 'opsi', (select string_agg(d.label, ',' order by d.display_position) from public.option_display_order(p_s, x.item_id) d)) order by x.item_id), '[]'::jsonb)
    from public.presented_items x where x.session_id = p_s
$f$`;


/** a learner answers every question BY LABEL (A for a single-choice question, A and B for a multiple-choice one), whatever positions the shuffle gave them, and hands the sitting in */
const JAWAB = `
create function pg_temp.rand_jawab(p_s uuid, p_murid uuid) returns void language plpgsql as $f$
declare r record; v_seq int := 2000; v_pos int[];
begin
  for r in select x.id as pi, x.item_id, i.item_type from public.presented_items x join public.items i on i.id = x.item_id where x.session_id = p_s order by x.position loop
    perform selftest.as_owner();
    if r.item_type = 'MCQ_MULTI' then
      select array_agg(d.display_position order by d.display_position) into v_pos from public.option_display_order(p_s, r.item_id) d where d.label in ('A', 'B');
    else
      select array_agg(d.display_position) into v_pos from public.option_display_order(p_s, r.item_id) d where d.label = 'A';
    end if;
    v_seq := v_seq + 1;
    perform selftest.as_user_uid(p_murid);
    perform public.record_answer(r.pi, v_seq, jsonb_build_object('posisi', case when r.item_type = 'MCQ_MULTI' then to_jsonb(v_pos) else to_jsonb(v_pos[1]) end));
  end loop;
  perform public.finish_my_session(p_s);
  perform selftest.as_owner();
end $f$`;


/** an attempt that is NOT undone: a refusal leaves nothing, a success stays so the state it changed can be read */
const COBA = `
create function pg_temp.rand_coba(p_uid uuid, p_sql text) returns text language plpgsql as $f$
declare v text;
begin
  begin
    if p_uid is not null then perform selftest.as_user_uid(p_uid); else perform selftest.as_owner(); end if;
    execute p_sql;
    v := 'ok';
  exception when others then v := sqlstate || ':' || left(sqlerrm, 160); end;
  perform selftest.as_owner();
  return v;
end $f$`;


/** the draw restated from the spec the engine's comment gives (the mix by band, then the rest, each by seeded_index(seed, 'item', question)), compared with what was drawn */
const TARIKAN = `
create function pg_temp.rand_tarikan(p_s uuid, p_seed bigint) returns boolean language plpgsql as $f$
declare v_s public.assessment_sessions; v_d public.assessment_definitions; v_chosen uuid[] := '{}'; v_got int; v_band text; v_want int; r record; v_groups uuid[] := '{}';
begin
  select * into v_s from public.assessment_sessions where id = p_s;
  select * into v_d from public.assessment_definitions where id = v_s.assessment_definition_id;
  create temp table rand_pool on commit drop as
    select c.item_id, i.parallel_group, public.difficulty_band(i.predicted_difficulty) as band, public.seeded_index(p_seed, 'item', c.item_id::text) as ord
      from public.drawable_items_for_definition(v_s.assessment_definition_id, v_s.person_id, v_s.cohort_node_id, v_s.learning_assignment_id) c join public.items i on i.id = c.item_id;
  for v_band, v_want in select key, value::integer from jsonb_each_text(coalesce(v_d.difficulty_mix, '{}'::jsonb)) order by key collate "C" loop
    v_got := 0;
    for r in select * from rand_pool p where p.band = v_band order by p.ord loop
      exit when v_got >= v_want;
      continue when r.item_id = any (v_chosen) or (r.parallel_group is not null and r.parallel_group = any (v_groups));
      v_chosen := v_chosen || r.item_id; if r.parallel_group is not null then v_groups := v_groups || r.parallel_group; end if; v_got := v_got + 1;
    end loop;
  end loop;
  for r in select * from rand_pool p order by p.ord loop
    exit when coalesce(array_length(v_chosen, 1), 0) >= v_d.item_count;
    continue when r.item_id = any (v_chosen) or (r.parallel_group is not null and r.parallel_group = any (v_groups));
    v_chosen := v_chosen || r.item_id; if r.parallel_group is not null then v_groups := v_groups || r.parallel_group; end if;
  end loop;
  drop table rand_pool;
  return (select array_agg(x order by x) from unnest(v_chosen) x) is not distinct from (select array_agg(y.item_id order by y.item_id) from public.presented_items y where y.session_id = p_s);
end $f$`;

/** The world: the paper, its release, the class's assignment, two learners, the first one's sitting started (c1.rs). */
function dunia(tambah: string[] = [], sebelum: string[] = []): string[] {
  return [
    `perform selftest.as_owner();`,
    `execute ${q(PAKET)};`, `execute ${q(MULAI)};`, `execute ${q(POS)};`,
    `execute ${q(COBA)};`, `execute ${q(TARIKAN)};`, `execute ${q(JAWAB)};`, `execute ${q(URUTAN)};`, `execute ${q(OPSI)};`, `execute ${q(PANGGIL)};`, `execute ${q(SEED_A)};`, `execute ${q(SEED_B)};`, `execute ${q(SEED_C)};`, `execute ${q(SEED_D)};`,
    `declare r record; begin
       select * into r from selftest.f13_release(current_setting('c1.inst')::uuid, pg_temp.rand_paket('RAND ' || current_setting('c1.tag'), ${BANYAK_TUNGGAL}, ${BANYAK_GANDA}, ${BANYAK_OPSI}));
       perform selftest.pass_mark(current_setting('c1.inst')::uuid, r.course);
       perform set_config('c1.rp', r.course::text, true);
       perform set_config('c1.rp_rel', r.release::text, true);
     end;`,
    `perform pg_temp.c1_beri('rp');`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_murid('m2');`,
    ...sebelum,
    `perform pg_temp.rand_mulai('m1', 'rs');`,
    ...tambah,
  ];
}

const memo = new Map<string, Record<string, string> | null>();
function lari(c: Checks, repoRoot: string, kunci: string, badan: () => string[]): Record<string, string> | null {
  if (memo.has(kunci)) {
    if (memo.get(kunci) === null) c.expect(false, `the scenario «${kunci}» could not run (its first reader says why)`);
    return memo.get(kunci)!;
  }
  const m = jalankan(c, repoRoot, badan());
  memo.set(kunci, m);
  return m;
}
const json = (v: string | undefined): any => {
  try { return JSON.parse((v ?? "").replace(/^ok:/, "")); } catch { return undefined; }
};

// ------------------------------------------------------------------ RAND-POS
const SESI = G("rs");
const PROBE_POS = [langkah("pos", null, `select pg_temp.rand_pos(${SESI}, ${G("u_m1")})::text`)];
// RESTATED (the signature only). OLD: "public.record_answer(uuid,integer,jsonb,timestamp with time zone,public.receipt_mode)". WHY: the two arguments of 20270203100000
const RECORD_ANSWER = "public.record_answer(uuid,integer,jsonb,timestamp with time zone,public.receipt_mode,uuid,timestamp with time zone[])";
const SESSION_PAPER = "public.session_paper(uuid)";
const LOOKUP_TUNGGAL = "select d.label into v_label from public.option_display_order(v_session, v_item) d";
const LOOKUP_GANDA = "into v_labels\n      from public.option_display_order(v_session, v_item) d";

/** the plants: where the answer path or the paper stops agreeing with itself (the owner's P-POS-1, and P-POS-2 and P-POS-3 beside it) */
const PLANT_POS: Array<{ nama: string; tanam: Tanam }> = [
  { nama: "P-POS-1 the single-choice answer path maps the position through the UNSHUFFLED order (the owner's plant)",
    tanam: { fn: RECORD_ANSWER, dari: LOOKUP_TUNGGAL,
      jadi: `select d.label into v_label from (select o.label, (row_number() over (order by o.label collate "C"))::integer as display_position from public.item_options o where o.item_id = v_item) d` } },
  { nama: "P-POS-2 the multiple-choice answer path maps its positions through the unshuffled order",
    tanam: { fn: RECORD_ANSWER, dari: LOOKUP_GANDA,
      jadi: `into v_labels\n      from (select o.label, (row_number() over (order by o.label collate "C"))::integer as display_position from public.item_options o where o.item_id = v_item) d` } },
  { nama: "P-POS-3 the paper and the answer path disagree: the paper draws option A's text where option B sits, and the reverse",
    tanam: { fn: SESSION_PAPER, dari: "o.label = d.label",
      jadi: "o.label = case d.label when 'A' then 'B' when 'B' then 'A' else d.label end" } },
];

function bacaPos(c: Checks, m: Record<string, string> | null, siapa: string): any {
  const p = json(m?.pos);
  if (!c.expect(p !== undefined, `${siapa}: the probe returned nothing readable: ${m?.pos}`)) return null;
  return p;
}
/** what the unplanted code must satisfy, and what a plant must break */
function periksaPos(c: Checks, p: any, siapa: string): string[] {
  const salah: string[] = [];
  const harap = (BANYAK_TUNGGAL + BANYAK_GANDA) * BANYAK_OPSI;
  if (p.soal !== BANYAK_TUNGGAL + BANYAK_GANDA) salah.push(`the paper holds ${p.soal} questions, expected ${BANYAK_TUNGGAL + BANYAK_GANDA}`);
  if (p.kembar !== 0) salah.push(`${p.kembar} question(s) show two options with the same text, so a position could not tell them apart`);
  if (p.tunggal !== BANYAK_TUNGGAL) salah.push(`${p.tunggal} single-choice questions, expected ${BANYAK_TUNGGAL}`);
  if (p.acak < 20) salah.push(`not shuffled enough to prove anything: ${p.acak} of ${p.tunggal} single-choice questions are drawn out of label order, at least 20 are required`);
  if (p.dicek !== harap || p.harap !== harap) salah.push(`count guard: ${p.dicek} clicks were checked, ${p.harap} options were shown, ${harap} expected`);
  if (p.pasang !== BANYAK_GANDA) salah.push(`count guard: ${p.pasang} position pairs checked, ${BANYAK_GANDA} expected`);
  if (!/no option at display position/.test(p.nol)) salah.push(`position 0 was not refused as a missing option: ${p.nol}`);
  if (!/no option at display position/.test(p.lebih)) salah.push(`position 6 was not refused as a missing option: ${p.lebih}`);
  for (const b of p.buruk as Array<{ soal: number; posisi: string; jenis: string }>) salah.push(`question ${b.soal} (${b.jenis}) position ${b.posisi}: the stored option is not the one shown there`);
  return salah.map((s) => `${siapa}: ${s}`);
}


// ------------------------------------------------------------------ RAND-SEED
const KANARI = 7283910465827361;
const SIAPA_NAMA = ["m2", "m1", "guru", "kadep", "admin", "dekan", "sys", "pdpeserta", "pdkepala"] as const;
const SIAPA_LABEL: Record<string, string> = {
  m2: "an unrelated learner", m1: "the sitting's learner", guru: "a teacher", kadep: "a head of department", admin: "the school administrator",
  dekan: "the dean", sys: "the platform administrator", pdpeserta: "a professional-learning participant", pdkepala: "a professional-learning head", anon: "a signed-out caller",
};
const SIAPA = `jsonb_build_array(${SIAPA_NAMA.map((n) => `jsonb_build_object('nama', '${n}', 'uid', current_setting('c1.u_${n}'))`).join(", ")}, jsonb_build_object('nama', 'anon', 'uid', null))`;
/** the people: each a real person with a sign-in (selftest.f11_user), the professional-learning pair through the fixture that expresses entitlement as enrolment and membership */
const ORANG_SEED = [
  `perform pg_temp.c1_orang('dekan', 'DEAN', (select n.parent_id from public.org_nodes n where n.id = current_setting('c1.kelas_lama')::uuid));`,
  `perform pg_temp.c1_orang('pdpeserta', 'EDUCATOR', (select o.id from public.org_nodes o where o.institution_id = current_setting('c1.inst')::uuid and o.kind = 'INSTITUTION'));`,
  `declare r record; begin
     select * into r from selftest.wp6_pd(current_setting('c1.inst')::uuid, (select o.id from public.org_nodes o where o.institution_id = current_setting('c1.inst')::uuid and o.kind = 'FACULTY' order by o.created_at limit 1),
                                          current_setting('c1.p_pdpeserta')::uuid, current_setting('c1.u_admin')::uuid);
     perform set_config('c1.pdnode', r.node::text, true);
     perform set_config('c1.rs_pd', selftest.wp6_pd_session(current_setting('c1.rs')::uuid, current_setting('c1.p_pdpeserta')::uuid, r.enrolment, r.release)::text, true);
   end;`,
  `perform pg_temp.c1_orang('pdkepala', 'HEAD_OF_DEPARTMENT', current_setting('c1.pdnode')::uuid);`,
];
const PROBE_SEED = [
  paksa(`update public.assessment_sessions set shuffle_seed = ${KANARI} where id in (${SESI}, current_setting('c1.rs_pd')::uuid)`),
  langkah("sa", null, `select pg_temp.rand_seed_a()::text`),
  langkah("sb", null, `select pg_temp.rand_seed_b(${SESI}, ${SIAPA})::text`),
  langkah("sc", null, `select pg_temp.rand_seed_c()::text`),
  langkah("sd", null, `select pg_temp.rand_seed_d(${KANARI}, ${SIAPA}, current_setting('c1.rs'))::text`),
  langkah("sd_pd", null, `select pg_temp.rand_seed_d(${KANARI}, ${SIAPA}, current_setting('c1.rs_pd'))::text`),
  langkah("sb_pd", null, `select pg_temp.rand_seed_b(current_setting('c1.rs_pd')::uuid, ${SIAPA})::text`),
  langkah("sb_pd_baris", null, `select string_agg(w.nama || '=' || pg_temp.rand_panggil(w.uid::uuid, w.nama = 'anon', format('select count(*)::text from public.assessment_sessions where id = %L', current_setting('c1.rs_pd'))), ' ; ') from jsonb_to_recordset(${SIAPA}) as w(nama text, uid text)`),
];
const PLANT_SEED: Array<{ nama: string; ubah: string[]; merah: Array<"a" | "b" | "c" | "d"> }> = [
  { nama: "P-SEED-1 the seed column is granted to authenticated (the owner's plant)", merah: ["a", "b"],
    ubah: [lakukan(null, `grant select (shuffle_seed) on public.assessment_sessions to authenticated`)] },
  { nama: "P-SEED-2 an executable function returns the seed (session_state's stage is prefixed with it)", merah: ["c", "d"],
    ubah: [tanam("public.session_state(uuid)", "(select c.stage from public.presented_items p", "s.shuffle_seed::text || (select c.stage from public.presented_items p")] },
  { nama: "P-SEED-3 a view over the sitting table selects the seed and is granted to authenticated", merah: ["a"],
    ubah: [lakukan(null, `create view public.rand_tanam_v as select s.id, s.shuffle_seed from public.assessment_sessions s`), lakukan(null, `grant select on public.rand_tanam_v to authenticated`)] },
  { nama: "P-SEED-4 an executable function serialises the whole sitting row, without naming the seed", merah: ["c", "d"],
    ubah: [lakukan(null, `create function public.rand_tanam_f(p_session uuid) returns jsonb language sql security definer set search_path = public as $$ select to_jsonb(s) from public.assessment_sessions s where s.id = p_session $$`),
           lakukan(null, `grant execute on function public.rand_tanam_f(uuid) to authenticated`)] },
];

/** what the four parts find in one world (empty lists everywhere is the unplanted code) */
function periksaSeed(c: Checks, m: Record<string, string> | null, siapa: string): { a: string[]; b: string[]; c: string[]; d: string[]; info: string } | null {
  const a = json(m?.sa), b = json(m?.sb), cc = json(m?.sc), d = json(m?.sd);
  if (!c.expect(a !== undefined && b !== undefined && cc !== undefined && d !== undefined, `${siapa}: a probe returned nothing readable: ${[m?.sa, m?.sb, m?.sc, m?.sd].map((x) => String(x).slice(0, 120)).join(" / ")}`)) return null;
  const dec = String(KANARI), hex = KANARI.toString(16);
  const mengandung = (t: string) => t.includes(dec) || t.toLowerCase().includes(hex);
  const A: string[] = [], B: string[] = [], C: string[] = [], D: string[] = [];
  if (a.baris > 0) A.push(`${a.baris} row(s) of column_privileges give anon, authenticated or PUBLIC a privilege on shuffle_seed`);
  if (a.anon || a.auth) A.push(`has_column_privilege says anon=${a.anon} authenticated=${a.auth}`);
  if (JSON.stringify(a.relasi) !== JSON.stringify(["public.assessment_sessions"])) A.push(`the relations carrying the column are ${JSON.stringify(a.relasi)}, not only public.assessment_sessions`);
  if (b.length !== SIAPA_NAMA.length + 1) B.push(`${b.length} identities probed, expected ${SIAPA_NAMA.length + 1}`);
  for (const x of b as Array<{ nama: string; kolom: string; semua: string }>) {
    for (const [k, v] of [["the column", x.kolom], ["select *", x.semua]] as const) {
      if (!String(v).startsWith("42501:")) B.push(`${SIAPA_LABEL[x.nama]}: ${k} was not refused with 42501: ${String(v).slice(0, 80)}`);
      else if (mengandung(String(v))) B.push(`${SIAPA_LABEL[x.nama]}: the refusal of ${k} carries the value`);
    }
  }
  if (cc.nama.length) C.push(`executable functions name the column: ${cc.nama.join(", ")}`);
  if (cc.baris.length) C.push(`executable functions return the sitting row type: ${cc.baris.join(", ")}`);
  if (cc.utuh.length) C.push(`executable functions serialise a bare row beside the sitting table and are not named with a reason: ${cc.utuh.join(", ")}`);
  if (cc.dalam_ada !== 4) C.push(`${cc.dalam_ada} of the four internal functions found by name, expected 4`);
  if (cc.dalam.length) C.push(`internal functions an app role can execute: ${cc.dalam.join(", ")}`);
  const bpd = json(m?.sb_pd), dpd = json(m?.sd_pd);
  if (!bpd || !dpd) { c.expect(false, `${siapa}: the professional-learning probes returned nothing readable`); return null; }
  if (!/(^|; )sys=ok:1(\s|;|$)/.test(String(m?.sb_pd_baris).replace(/^ok:/, ""))) B.push(`the platform administrator does not read the professional-learning sitting's row (${String(m?.sb_pd_baris).slice(0, 80)}), so the proof of «the row without the seed» would show nothing`);
  for (const x of bpd as Array<{ nama: string; kolom: string; semua: string }>) if (!String(x.kolom).startsWith("42501:") || mengandung(String(x.kolom))) B.push(`a professional-learning sitting, ${SIAPA_LABEL[x.nama]}: the column was not refused with 42501 (${String(x.kolom).slice(0, 60)})`);
  for (const x of dpd.bocor as Array<{ fungsi: string; siapa: string; di: string }>) D.push(`${x.fungsi} leaks a professional-learning sitting's seed to ${SIAPA_LABEL[x.siapa] ?? x.siapa} in ${x.di}`);
  for (const x of d.bocor as Array<{ fungsi: string; siapa: string; di: string }>) D.push(`${x.fungsi} leaks the seed to ${SIAPA_LABEL[x.siapa] ?? x.siapa} in ${x.di}`);
  if (d.fungsi < 60) D.push(`only ${d.fungsi} functions were exercised; the set was 83 when this proof was written and may grow, never shrink below 60 unnoticed`);
  return { a: A, b: B, c: C, d: D, info: `the platform administrator reads the professional-learning sitting's row (${String(m?.sb_pd_baris).replace(/^ok:/, "").match(/sys=ok:(\d)/)?.[1] ?? "?"} row) and no seed; ${d.fungsi} functions exercised (${d.panggilan} calls as ${SIAPA_NAMA.length + 1} identities), ${d.tak.length} listed as not callable, ${cc.n} functions executable by an app role checked by the catalog rule` };
}


// ------------------------------------------------------------------ RAND-GOLD and RAND-F1
const OPTION_FN = "public.option_display_order(uuid,uuid)";
const BIBIT = "424242424242";
const BUTIR = "11111111-1111-4111-8111-111111111111";
/**
 * THE GOLDEN VECTOR. The option order is only as stable as seeded_index's hash: a server upgrade that changed it would silently reshuffle every open
 * sitting. These literals were produced once from the function on PostgreSQL 17.6 and reviewed before they were committed. «This order is part of what
 * a learner was shown; a change here is a decision, not a side effect.» The hash is hashtextextended, which PostgreSQL does NOT guarantee across
 * major versions or platforms: the pin, run again on the target before any major upgrade (the readiness register's gate), is the guard.
 */
const EMAS = {
  pilihan: { A: "-1127190832481836327", B: "-7201562534959402802", C: "762956107570687639", D: "-4658312624884698220", E: "3237381039622537689" },
  kertas: "-4446309741043659729",
  tarikan: "7558380621902929876",
  urutan: "B,D,A,C,E",
};
const PROBE_EMAS = [
  // a fixed question with five options, written as the harness's forced edit (no items row is needed: option_display_order reads the options and the sitting)
  ...["A", "B", "C", "D", "E"].map((l) => paksa(`insert into public.item_options (item_id, institution_id, label, body, rationale) values ('${BUTIR}', current_setting('c1.inst')::uuid, '${l}', 'Pilihan ${l}', 'Alasan ${l}.')`)),
  paksa(`update public.assessment_sessions set shuffle_seed = ${BIBIT} where id = ${SESI}`),
  ...["A", "B", "C", "D", "E"].map((l) => langkah(`e_${l}`, null, `select public.seeded_index(${BIBIT}::bigint, '${BUTIR}', '${l}')::text`)),
  langkah("e_kertas", null, `select public.seeded_index(${BIBIT}::bigint, 'paper', '${BUTIR}')::text`),
  langkah("e_tarikan", null, `select public.seeded_index(${BIBIT}::bigint, 'item', '${BUTIR}')::text`),
  langkah("e_urutan", null, `select string_agg(d.label, ',' order by d.display_position) from public.option_display_order(${SESI}, '${BUTIR}'::uuid) d`),
];


/** the other two salts are used when a sitting is ASSEMBLED, so their effect is read by assembling a sitting again under the pinned seed: the paper's order, and which questions are drawn */
const PROBE_RAKIT = [
  `declare r record; begin
     perform selftest.as_user_uid(${G("u_guru")});
     select * into r from public.launch_quick_assessment(${G("kelas")}, (select m.id from public.modules m where m.course_id = ${G("rp")} limit 1), 5, 15);
     perform selftest.as_owner();
     perform selftest.as_user_uid(${G("u_m2")});
     perform set_config('c1.rsq', public.start_learning_session(r.assessment_assignment_id)::text, true);
     perform selftest.as_owner();
   end;`,
  paksa(`update public.assessment_sessions set shuffle_seed = ${BIBIT} where id in (${SESI}, ${G("rsq")})`),
  paksa(`delete from public.presented_items where session_id in (${SESI}, ${G("rsq")})`),
  `perform public.assemble_session(${SESI}); perform public.assemble_session(${G("rsq")});`,
  // the paper's order is the order of seeded_index(seed, 'paper', question)
  langkah("r_kertas", null, `select ((select string_agg(x.item_id::text, ',' order by x.position) from public.presented_items x where x.session_id = ${SESI})
      = (select string_agg(x.item_id::text, ',' order by public.seeded_index(${BIBIT}::bigint, 'paper', x.item_id::text), x.item_id::text) from public.presented_items x where x.session_id = ${SESI}))::text`),
  // the draw: the questions drawn are those the engine's rule picks by seeded_index(seed, 'item', question), for the quick test (a pool larger than the paper) and for the post-test
  langkah("r_tarikan", null, `select pg_temp.rand_tarikan(${G("rsq")}, ${BIBIT}::bigint)::text`),
  langkah("r_tarikan2", null, `select pg_temp.rand_tarikan(${SESI}, ${BIBIT}::bigint)::text`),
];
function periksaRakit(m: Record<string, string>): string[] {
  const salah: string[] = [];
  if (m.r_kertas !== "ok:true") salah.push(`the order of an assembled paper is not the order of seeded_index(seed, 'paper', question): ${m.r_kertas}`);
  if (m.r_tarikan !== "ok:true" || m.r_tarikan2 !== "ok:true") salah.push(`the questions drawn are not those the rule picks by seeded_index(seed, 'item', question): ${m.r_tarikan} / ${m.r_tarikan2}`);
  return salah;
}

const KERTAS = (k: string) => langkah(k, "m1", `select (select jsonb_agg(jsonb_build_object('pi', t.presented_item_id, 'q', t.posisi, 'opsi', t.muatan -> 'opsi') order by t.posisi) from public.session_paper(${SESI}) t)::text`);
/** the sitting read as the learner (her paper) and as the owner (the labels), with time and a second sign-in between, and under the three policies */
const PROBE_F1 = [
  langkah("f1_baca1", null, `select pg_temp.rand_urutan(${SESI})::text`),
  KERTAS("f1_kertas1"),
  `perform pg_sleep(0.05);`,
  // «another device», «after a pause»: the person signs in again (a new identity switch) and has answered something in between
  `perform set_config('c1.pi1', (select x.id::text from public.presented_items x join public.items i on i.id = x.item_id where x.session_id = ${SESI} and i.item_type = 'MCQ_SINGLE' order by x.position limit 1), true);`,
  lakukan("m1", `select public.record_answer(${G("pi1")}, 5001, jsonb_build_object('posisi', 1))`),
  `perform pg_sleep(0.05);`,
  KERTAS("f1_kertas2"),
  `perform pg_sleep(0.05);`,
  KERTAS("f1_kertas3"),
  langkah("f1_baca3", null, `select pg_temp.rand_urutan(${SESI})::text`),
  // the policy decides: NONE and ITEMS leave the options in label order (the definition is changed by the harness's forced edit)
  paksa(`update public.assessment_definitions set shuffle_policy = 'NONE' where id = (select s.assessment_definition_id from public.assessment_sessions s where s.id = ${SESI})`),
  langkah("f1_none", null, `select pg_temp.rand_urutan(${SESI})::text`),
  paksa(`update public.assessment_definitions set shuffle_policy = 'ITEMS' where id = (select s.assessment_definition_id from public.assessment_sessions s where s.id = ${SESI})`),
  langkah("f1_items", null, `select pg_temp.rand_urutan(${SESI})::text`),
];

function acak(urutan: Array<{ opsi: string }>): number {
  return urutan.filter((u) => u.opsi !== u.opsi.split(",").sort().join(",")).length;
}
function periksaF1(m: Record<string, string>): string[] {
  const salah: string[] = [];
  const b1 = json(m.f1_baca1), b3 = json(m.f1_baca3), none = json(m.f1_none), items = json(m.f1_items);
  if (!b1 || !b3 || !none || !items) return [`the reads returned nothing readable: ${[m.f1_baca1, m.f1_baca3, m.f1_none, m.f1_items].map((x) => String(x).slice(0, 80)).join(" / ")}`];
  if (b1.length !== BANYAK_TUNGGAL + BANYAK_GANDA) salah.push(`the paper holds ${b1.length} questions`);
  if (acak(b1) < 20) salah.push(`not shuffled enough to prove anything: ${acak(b1)} of ${b1.length} questions are out of label order`);
  if (JSON.stringify(b1) !== JSON.stringify(b3)) salah.push(`the labels in order read again, after a pause with an answer given, differ from the first read (${b1.filter((u: any, i: number) => u.opsi !== b3[i].opsi).length} question(s) differ in their options)`);
  if (m.f1_kertas1 !== m.f1_kertas2) salah.push("the learner's own paper (the question order and the option texts by position) differs after a pause and a second sign-in");
  if (m.f1_kertas2 !== m.f1_kertas3) salah.push("the learner's own paper differs between two further reads");
  if (!/^ok:\[\{/.test(m.f1_kertas1)) salah.push(`the learner's paper could not be read: ${m.f1_kertas1?.slice(0, 80)}`);
  if (acak(none) !== 0) salah.push(`under NONE ${acak(none)} question(s) have options out of label order`);
  if (acak(items) !== 0) salah.push(`under ITEMS ${acak(items)} question(s) have options out of label order`);
  return salah;
}

function periksaEmas(m: Record<string, string>): string[] {
  const salah: string[] = [];
  for (const [l, v] of Object.entries(EMAS.pilihan)) if (m[`e_${l}`] !== `ok:${v}`) salah.push(`seeded_index(${BIBIT}, ${BUTIR}, '${l}') is ${m[`e_${l}`]}, pinned ${v}`);
  if (m.e_kertas !== `ok:${EMAS.kertas}`) salah.push(`the paper salt gives ${m.e_kertas}, pinned ${EMAS.kertas}`);
  if (m.e_tarikan !== `ok:${EMAS.tarikan}`) salah.push(`the draw salt gives ${m.e_tarikan}, pinned ${EMAS.tarikan}`);
  if (m.e_urutan !== `ok:${EMAS.urutan}`) salah.push(`option_display_order for the pinned question and seed is ${m.e_urutan}, pinned ${EMAS.urutan}`);
  return salah;
}

// ------------------------------------------------------------------ RAND-F2
const SESI_2 = G("rs2"), SESI_3 = G("rs3"), SESI_4 = G("rs4");
/** a learner answers one question, then hands the sitting in (a created sitting cannot be handed in unanswered) */
const AKHIRI = (murid: string, sesi: string): string[] => [
  `perform set_config('c1.pia', (select x.id::text from public.presented_items x join public.items i on i.id = x.item_id where x.session_id = ${sesi} and i.item_type = 'MCQ_SINGLE' order by x.position limit 1), true);`,
  lakukan(murid, `select public.record_answer(${G("pia")}, 7001, jsonb_build_object('posisi', 1))`),
  lakukan(murid, `select public.finish_my_session(${sesi})`),
];
const SIDIK = (k: string, sesi: string) => langkah(k, null, `select md5(pg_temp.rand_opsi(${sesi})::text)`);
/** four sittings through the real path (two learners, each with a first attempt and a retake), then the same paper under forced seeds */
const PROBE_F2 = [
  `perform pg_temp.rand_mulai('m2', 'rs2');`,
  ...AKHIRI("m1", SESI),
  `perform pg_temp.rand_mulai('m1', 'rs3');`,
  ...AKHIRI("m2", SESI_2),
  `perform pg_temp.rand_mulai('m2', 'rs4');`,
  langkah("f2_biji", null, `select string_agg(s.shuffle_seed::text, ',' order by s.id) from public.assessment_sessions s where s.id in (${SESI}, ${SESI_2}, ${SESI_3}, ${SESI_4})`),
  langkah("f2_orang", null, `select count(distinct s.person_id) || ',' || count(*) from public.assessment_sessions s where s.id in (${SESI}, ${SESI_2}, ${SESI_3}, ${SESI_4})`),
  SIDIK("f2_s1", SESI), SIDIK("f2_s2", SESI_2), SIDIK("f2_s3", SESI_3), SIDIK("f2_s4", SESI_4),
  // check B: with forced seeds the order follows the seed, whatever the sitting
  paksa(`update public.assessment_sessions set shuffle_seed = 111111111111 where id in (${SESI}, ${SESI_2})`),
  SIDIK("f2_b_sama1", SESI), SIDIK("f2_b_sama2", SESI_2),
  langkah("f2_b_beda_perm", null, `select count(distinct x ->> 'opsi')::text from jsonb_array_elements(pg_temp.rand_opsi(${SESI})) x`),
  paksa(`update public.assessment_sessions set shuffle_seed = 222222222222 where id = ${SESI}`),
  SIDIK("f2_b_beda", SESI),
];
function periksaF2(m: Record<string, string>): string[] {
  const salah: string[] = [];
  const biji = String(m.f2_biji).replace(/^ok:/, "").split(",");
  const [orang, baris] = String(m.f2_orang).replace(/^ok:/, "").split(",").map(Number);
  if (biji.length !== 4 || baris !== 4 || orang !== 2) return [`the four sittings were not made: ${m.f2_biji} / ${m.f2_orang}`];
  if (new Set(biji).size === 1) salah.push(`check A: the four sittings (two learners, a retake each) all drew the same seed ${biji[0]}`);
  const sidik = ["f2_s1", "f2_s2", "f2_s3", "f2_s4"].map((k) => m[k]);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (biji[i] !== biji[j] && sidik[i] === sidik[j]) salah.push(`check A: sittings ${i + 1} and ${j + 1} have different seeds but the same option orders`);
  if (m.f2_b_sama1 !== m.f2_b_sama2) salah.push("check B: the same forced seed gives two different option orders on the same paper");
  if (m.f2_b_sama1 === m.f2_b_beda) salah.push("check B: two different forced seeds give the same option orders");
  const perm = Number(String(m.f2_b_beda_perm).replace(/^ok:/, ""));
  if (!(perm >= 20)) salah.push(`check B: only ${perm} different arrangements of the five options among the 40 questions, so the arrangement does not depend on the question`);
  return salah;
}

// ------------------------------------------------------------------ RAND-F3
const SESI_B = G("rs2");
const SOAL_X = item("rp", "Soal akhir nomor 1 tentang");
const MASTERY = (sesi: string) => `select r.mastery::text from public.assessment_results r where r.id = public.hasil_terkini_id(${sesi})`;
/** two sittings of one paper under different forced seeds, both answering the same LABELS; a key correction is confirmed through the real path */
function probeF3(sebelumKoreksi: string[] = []): string[] {
  return [
    `perform pg_temp.rand_mulai('m2', 'rs2');`,
    paksa(`update public.assessment_sessions set shuffle_seed = 111111111111 where id = ${SESI}`),
    paksa(`update public.assessment_sessions set shuffle_seed = 987654321987 where id = ${SESI_B}`),
    langkah("f3_sidik1", null, `select md5(pg_temp.rand_opsi(${SESI})::text)`),
    langkah("f3_sidik2", null, `select md5(pg_temp.rand_opsi(${SESI_B})::text)`),
    `perform pg_temp.rand_jawab(${SESI}, ${G("u_m1")}); perform pg_temp.rand_jawab(${SESI_B}, ${G("u_m2")});`,
    langkah("f3_awal1", null, MASTERY(SESI)), langkah("f3_awal2", null, MASTERY(SESI_B)),
    ...sebelumKoreksi,
    // the question's key is A today; the correction names B (proposed by the school's administrator, confirmed by a head of department)
    langkah("f3_aju", "admin", `${ajukan(SOAL_X, "B")} is not null`),
    simpanKoreksi("k1", SOAL_X, "B"),
    langkah("f3_tegas", "kadep", tegaskan("k1")),
    langkah("f3_akhir1", null, MASTERY(SESI)), langkah("f3_akhir2", null, MASTERY(SESI_B)),
  ];
}
function periksaF3(m: Record<string, string>): string[] {
  const salah: string[] = [];
  const n = (k: string) => Number(String(m[k]).replace(/^ok:/, ""));
  if (m.f3_sidik1 === m.f3_sidik2) salah.push("the two sittings were shown the same option orders, so the proof would show nothing");
  const soal = BANYAK_TUNGGAL + BANYAK_GANDA;
  // by hand, from the labels: every question answered by its original key (A; A and B), so the result is 40 of 40; after the correction the one
  // question whose key became B is wrong for a learner who chose A, so 39 of 40, whatever positions the shuffle gave each sitting
  const awal = soal / soal, akhir = (soal - 1) / soal;
  if (!(n("f3_awal1") === awal && n("f3_awal2") === awal)) salah.push(`before the correction the results are ${m.f3_awal1} and ${m.f3_awal2}, by hand ${awal}`);
  if (!String(m.f3_tegas).startsWith("ok:")) salah.push(`the correction was not confirmed: ${String(m.f3_tegas).slice(0, 100)}`);
  if (n("f3_akhir1") !== n("f3_akhir2")) salah.push(`after the correction the two sittings disagree: ${m.f3_akhir1} and ${m.f3_akhir2}`);
  if (!(Math.abs(n("f3_akhir1") - akhir) < 1e-9 && Math.abs(n("f3_akhir2") - akhir) < 1e-9)) salah.push(`after the correction the results are ${m.f3_akhir1} and ${m.f3_akhir2}, by hand from the labels ${akhir}`);
  return salah;
}

// ------------------------------------------------------------------ RAND-F4A
const RELEASE_ID = G("rp_rel");
/** a second dollar-quote tag, for a statement carried inside a step that is itself quoted with the first */
const qq = (x: string) => "$i$" + x + "$i$";
const MULAI_LA = (murid: string) => `select pg_temp.rand_coba(${G(`u_${murid}`)}, ${qq(`select public.start_learning_session(${G("rp_post")})`)})`;
const MULAI_QA = (murid: string) => `select pg_temp.rand_coba(${G(`u_${murid}`)}, ${qq(`select public.start_learning_session(current_setting('c1.qa')::uuid)`)})`;
/** every state of a release in which no new sitting may begin; withdrawn is a superseded release whose publisher withdrew it (the table allows a withdrawal only on a SUPERSEDED release) */
const KEADAAN = ["INGESTED", "STRUCTURED", "VALIDATED", "VALIDATION_FAILED", "IN_REVIEW", "APPROVED", "FROZEN", "SUPERSEDED+withdrawn"] as const;
const PAKSA_KEADAAN = (k: string) => k === "SUPERSEDED+withdrawn"
  ? paksa(`update public.plp_releases set status = 'SUPERSEDED', withdrawn_at = now() where id = ${RELEASE_ID}`)
  : paksa(`update public.plp_releases set status = '${k}', withdrawn_at = null where id = ${RELEASE_ID}`);
const PULIHKAN = paksa(`update public.plp_releases set status = 'PUBLISHED', withdrawn_at = null where id = ${RELEASE_ID}`);
const HITUNG_MURID = `select count(*)::text from public.assessment_sessions s where s.person_id in (${G("p_m2")}, ${G("p_m3")}, ${G("p_m4")}, ${G("p_m5")}) and s.assessment_assignment_id in (${G("rp_post")}, current_setting('c1.qa')::uuid)`;

/** learners made ready while the release is published (the pre-test finished), a quick test launched by the teacher, then each state tried, then the controls */
const PROBE_F4A = [
  `perform pg_temp.c1_murid('m3'); perform pg_temp.c1_murid('m4'); perform pg_temp.c1_murid('m5');`,
  `perform selftest.as_user_uid(${G("u_m2")}); perform selftest.pre_finished_for(${G("rp_post")}); perform selftest.as_owner();`,
  `perform selftest.as_user_uid(${G("u_m4")}); perform selftest.pre_finished_for(${G("rp_post")}); perform selftest.as_owner();`,
  `declare r record; begin
     perform selftest.as_user_uid(${G("u_guru")});
     select * into r from public.launch_quick_assessment(${G("kelas")}, (select m.id from public.modules m where m.course_id = ${G("rp")} limit 1), 5, 15);
     perform selftest.as_owner();
     perform set_config('c1.qa', r.assessment_assignment_id::text, true);
   end;`,
  ...KEADAAN.flatMap((k, i) => [
    PAKSA_KEADAAN(k),
    langkah(`a_la_${i}`, null, MULAI_LA("m2")),
    langkah(`a_qa_${i}`, null, MULAI_QA("m3")),
  ]),
  langkah("a_sisa", null, HITUNG_MURID),
  // the controls: PUBLISHED, and SUPERSEDED not withdrawn, are admitted (a different learner for each, so one attempt does not refuse the next)
  PULIHKAN,
  langkah("a_ok_la", null, MULAI_LA("m2")), langkah("a_ok_qa", null, MULAI_QA("m3")),
  paksa(`update public.plp_releases set status = 'SUPERSEDED', withdrawn_at = null where id = ${RELEASE_ID}`),
  langkah("a_sup_la", null, MULAI_LA("m4")), langkah("a_sup_qa", null, MULAI_QA("m5")),
  langkah("a_total", null, HITUNG_MURID),
  // the one writer, by the catalog
  langkah("a_penulis", null, `select jsonb_build_object('app', (select count(*) from pg_proc p where p.proname = 'open_assessment_session' and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')
       or exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where x.grantee = 0 and x.privilege_type = 'EXECUTE'))),
     'ada', (select count(*) from pg_proc p where p.proname = 'open_assessment_session' and p.pronamespace = 'public'::regnamespace),
     'pemanggil', (select jsonb_agg(p.proname order by p.proname) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosrc ~* 'open_assessment_session' and p.proname <> 'open_assessment_session'))::text`),
];
const PEMANGGIL_DIHARAPKAN = ["assert_engine_takes_no_identity", "start_learning_session"];
function periksaF4A(m: Record<string, string>): string[] {
  const salah: string[] = [];
  const MENOLAK = /publish|RELEASE|cannot begin|cannot be used|cannot use/i;
  KEADAAN.forEach((k, i) => {
    for (const [arm, kunci] of [["a learning assignment", `a_la_${i}`], ["a quick test", `a_qa_${i}`]] as const) {
      const v = String(m[kunci]).replace(/^ok:/, "");
      if (v === "ok") salah.push(`${arm}: a sitting was started on a release that is ${k}`);
      else if (!MENOLAK.test(v)) salah.push(`${arm}: the release being ${k} was refused for another reason: ${v.slice(0, 90)}`);
    }
  });
  if (String(m.a_sisa).replace(/^ok:/, "") !== "0") salah.push(`${m.a_sisa} sitting row(s) exist after the refused starts, expected none`);
  for (const k of ["a_ok_la", "a_ok_qa", "a_sup_la", "a_sup_qa"]) if (String(m[k]).replace(/^ok:/, "") !== "ok") salah.push(`the control ${k} was refused: ${String(m[k]).slice(0, 110)}`);
  if (String(m.a_total).replace(/^ok:/, "") !== "4") salah.push(`${m.a_total} sitting rows after the four controls, expected 4`);
  const w = json(m.a_penulis);
  if (!w) salah.push(`the catalog read returned nothing: ${m.a_penulis}`);
  else {
    if (w.ada !== 1) salah.push(`open_assessment_session was found ${w.ada} times, expected once`);
    if (w.app !== 0) salah.push("open_assessment_session is executable by an app role");
    if (JSON.stringify(w.pemanggil) !== JSON.stringify(PEMANGGIL_DIHARAPKAN)) salah.push(`the functions that name open_assessment_session are ${JSON.stringify(w.pemanggil)}, expected ${JSON.stringify(PEMANGGIL_DIHARAPKAN)}: a new path to the one writer`);
  }
  return salah;
}

// ------------------------------------------------------------------ RAND-F4C
type Jenis = { kunci: string; label: string; sesi: string; murid: string; acakMin: number };
const JENIS_F4C: Jenis[] = [
  { kunci: "s", label: "a sealed course's assessment", sesi: SESI, murid: "m1", acakMin: 20 },
  { kunci: "q", label: "a quick test (its rules fixed once a sitting cites it)", sesi: G("rsq"), murid: "m2", acakMin: 3 },
];
const BIBIT_DEF = (j: Jenis) => `(select s.assessment_definition_id from public.assessment_sessions s where s.id = ${j.sesi})`;
const ITEM_F4C = (j: Jenis) => G(`f4c_it_${j.kunci}`);
/** the sitting as a person can read it, as one fingerprint: the paper's order, every question's option order, the label one click recorded and its text, and the shuffle setting */
const SIDIK_F4C = (j: Jenis) => `select md5(pg_temp.rand_urutan(${j.sesi})::text || '|' || coalesce((select r.value ->> 'pilihan' || '=' || coalesce((select o.body from public.item_options o where o.item_id = ${ITEM_F4C(j)} and o.label = r.value ->> 'pilihan'), '-')
    from public.responses r where r.presented_item_id = ${G(`f4c_pi_${j.kunci}`)} and r.client_seq = 9001), '-') || '|' || (select d.shuffle_policy from public.assessment_definitions d where d.id = ${BIBIT_DEF(j)}))`;
const COBAAN = (siapa: string | null, sql: string) => `select pg_temp.rand_coba(${siapa ? G(`u_${siapa}`) : "null"}, ${qq(sql)})`;
const USAHA = [
  { n: 1, nama: "a direct update of the shuffle setting", siapa: null as string | null, sql: (j: Jenis) => `update public.assessment_definitions set shuffle_policy = 'NONE' where id = ${BIBIT_DEF(j)}` },
  { n: 2, nama: "the same through save_assessment_definition", siapa: "admin", sql: (j: Jenis) => `select * from public.save_assessment_definition(${BIBIT_DEF(j)}, jsonb_build_object('shuffle_policy', 'NONE'))` },
  { n: 3, nama: "editing an option's label", siapa: null, sql: (j: Jenis) => `update public.item_options set label = 'Z' where item_id = ${ITEM_F4C(j)} and label = 'A'` },
  { n: 4, nama: "adding an option", siapa: null, sql: (j: Jenis) => `insert into public.item_options (item_id, institution_id, label, body, rationale) values (${ITEM_F4C(j)}, current_setting('c1.inst')::uuid, 'F', 'Pilihan F', 'Alasan F.')` },
  { n: 5, nama: "deleting an option", siapa: null, sql: (j: Jenis) => `delete from public.item_options where item_id = ${ITEM_F4C(j)} and label = 'E'` },
] as const;

function probeF4C(): string[] {
  const L: string[] = [
    `perform pg_temp.c1_murid('m3');`,
    `declare r record; begin
       perform selftest.as_user_uid(${G("u_guru")});
       select * into r from public.launch_quick_assessment(${G("kelas")}, (select m.id from public.modules m where m.course_id = ${G("rp")} limit 1), 5, 15);
       perform selftest.as_owner();
       perform set_config('c1.qa', r.assessment_assignment_id::text, true);
       perform set_config('c1.qd', r.assessment_definition_id::text, true);
       perform selftest.as_user_uid(${G("u_m2")});
       perform set_config('c1.rsq', public.start_learning_session(r.assessment_assignment_id)::text, true);
       perform selftest.as_owner();
     end;`,
  ];
  for (const j of JENIS_F4C) {
    L.push(
      `perform set_config('c1.f4c_pi_${j.kunci}', (select x.id::text from public.presented_items x join public.items i on i.id = x.item_id where x.session_id = ${j.sesi} and i.item_type = 'MCQ_SINGLE' order by x.position limit 1), true);`,
      `perform set_config('c1.f4c_it_${j.kunci}', (select x.item_id::text from public.presented_items x where x.id = ${G(`f4c_pi_${j.kunci}`)}), true);`,
      lakukan(j.murid, `select public.record_answer(${G(`f4c_pi_${j.kunci}`)}, 9001, jsonb_build_object('posisi', 1))`),
      langkah(`c_${j.kunci}_0`, null, `${SIDIK_F4C(j)}::text`),
      langkah(`c_${j.kunci}_acak`, null, `select (select count(*) from jsonb_array_elements(pg_temp.rand_urutan(${j.sesi})) x where x ->> 'opsi' <> (select string_agg(l, ',' order by l collate "C") from unnest(string_to_array(x ->> 'opsi', ',')) l))::text`),
      langkah(`c_${j.kunci}_kebijakan`, null, `select d.shuffle_policy || '|' || d.is_ad_hoc::text from public.assessment_definitions d where d.id = ${BIBIT_DEF(j)}`),
    );
    for (const u of USAHA) {
      L.push(langkah(`c_${j.kunci}_${u.n}_hasil`, null, COBAAN(u.siapa, u.sql(j))), langkah(`c_${j.kunci}_${u.n}`, null, `${SIDIK_F4C(j)}::text`));
    }
  }
  return L;
}
function periksaF4C(m: Record<string, string>): string[] {
  const salah: string[] = [];
  const v = (k: string) => String(m[k]).replace(/^ok:/, "");
  for (const j of JENIS_F4C) {
    if (!/^[0-9a-f]{32}$/.test(v(`c_${j.kunci}_0`))) { salah.push(`${j.label}: the first record could not be made: ${String(m[`c_${j.kunci}_0`]).slice(0, 100)}`); continue; }
    if (Number(v(`c_${j.kunci}_acak`)) < j.acakMin) salah.push(`${j.label}: not shuffled enough to prove anything (${v(`c_${j.kunci}_acak`)} questions out of label order, at least ${j.acakMin} required)`);
    if (!/^ITEMS_AND_OPTIONS\|/.test(v(`c_${j.kunci}_kebijakan`))) salah.push(`${j.label}: the definition's shuffle setting is ${v(`c_${j.kunci}_kebijakan`)}`);
    let sebelum = v(`c_${j.kunci}_0`);
    for (const u of USAHA) {
      const hasil = v(`c_${j.kunci}_${u.n}_hasil`), sesudah = v(`c_${j.kunci}_${u.n}`);
      if (hasil === "ok" && sesudah !== sebelum) salah.push(`${j.label}: ${u.nama} was accepted and changed what the learner was shown or what the click recorded`);
      sebelum = sesudah;
    }
    if (v(`c_${j.kunci}_5`) !== v(`c_${j.kunci}_0`)) salah.push(`${j.label}: after the five attempts the orders, the recorded label or the shuffle setting differ from the first record`);
  }
  return salah;
}

export const randTests: SelfTest[] = [
  {
    id: "RAND-F4C",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "f4c", () => dunia(probeF4C()));
      if (m) for (const x of periksaF4C(m)) c.expect(false, x);
      const plants = [
        { nama: "the sealed-course immutability triggers are dropped", ubah: [lakukan(null, `drop trigger assessment_definitions_taught_immutable on public.assessment_definitions`), lakukan(null, `drop trigger item_options_taught_immutable on public.item_options`)], cek: /a sealed course's assessment: .* was accepted/ },
        { nama: "the quick-test rule trigger is dropped", ubah: [lakukan(null, `drop trigger assessment_definitions_quick_rules_fixed on public.assessment_definitions`)], cek: /a quick test .*: .* was accepted/ },
      ];
      for (const x of plants) {
        const mp = lari(c, repoRoot, `f4c:${x.nama}`, () => dunia([...x.ubah, ...probeF4C()]));
        if (mp) c.expect(periksaF4C(mp).some((y) => x.cek.test(y)), `PLANT_MISSED: «${x.nama}» did not turn the matching case of RAND-F4C red: ${mp ? periksaF4C(mp).slice(0, 2).join(" | ") : ""}`);
      }
      return c.verdict("once a sitting is open, for a sealed course's assessment and for a quick test, a direct update of the shuffle setting, the same through save_assessment_definition, an edit of an option's label, an added option and a deleted option are each refused or leave the paper's order, every question's option order, the label one click recorded and its text exactly as first read; the two plants (the sealed-course triggers, the quick-test trigger dropped) turn the matching case red");
    },
  },
  {
    id: "RAND-F4A",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "f4a", () => dunia(PROBE_F4A));
      if (m) for (const x of periksaF4A(m)) c.expect(false, x);
      const plants = [
        { nama: "the learning-assignment arm admits any release", fn: "public.release_starts_new_sessions(uuid)", dari: "(r.status = 'PUBLISHED' or (r.status = 'SUPERSEDED' and r.withdrawn_at is null))", jadi: "true", cek: /a learning assignment: a sitting was started/ },
        { nama: "the quick-test arm admits any release", fn: "public.start_learning_session(uuid)", dari: "r.status in ('PUBLISHED', 'SUPERSEDED') and r.withdrawn_at is null", jadi: "true", cek: /a quick test: a sitting was started|a quick test: .* refused for another reason/ },
      ];
      for (const x of plants) {
        const mp = lari(c, repoRoot, `f4a:${x.nama}`, () => dunia([tanam(x.fn, x.dari, x.jadi), ...PROBE_F4A]));
        if (mp) c.expect(periksaF4A(mp).some((y) => x.cek.test(y)), `PLANT_MISSED: «${x.nama}» did not turn RAND-F4A red where it should`);
      }
      return c.verdict(`a sitting is refused, through start_learning_session, for a learning assignment and for a quick test, on a release that is ${KEADAAN.join(", ")}; no sitting row exists afterwards; a PUBLISHED and a SUPERSEDED release are admitted; open_assessment_session is executable by no app role and named only by ${PEMANGGIL_DIHARAPKAN.join(" and ")}; the two plants (each arm relaxed) turn it red`);
    },
  },
  {
    id: "RAND-F3",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "f3", () => dunia(probeF3()));
      if (m) for (const x of periksaF3(m)) c.expect(false, x);
      // the plant: the rescoring takes the key as a DISPLAY POSITION of the sitting (and maps it back to a letter), not as the label
      const mp = lari(c, repoRoot, "f3:tanam", () => dunia(probeF3([tanam("public.sesi_peta_kunci(uuid,jsonb)", "else public.soal_kunci(u.ujung) end",
        "else array(select chr(64 + d.display_position) from public.option_display_order(p_session, x.item_id) d where d.label = any (public.soal_kunci(u.ujung)) order by 1) end")])));
      if (mp) {
        const salah = periksaF3(mp);
        c.expect(salah.some((x) => /disagree|by hand/.test(x)), `PLANT_MISSED: a rescoring that reads the key through the display position did not turn RAND-F3 red`);
      }
      return c.verdict("two sittings of one paper under different seeds, both answering the same labels, are rescored by a confirmed key correction to the same result, which equals the result worked out by hand from the labels (39 of 40); the plant (the key read through the display position) turns it red");
    },
  },
  {
    id: "RAND-F2",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "f2", () => dunia(PROBE_F2));
      if (m) for (const x of periksaF2(m)) c.expect(false, x);
      const plants: Array<{ nama: string; sebelum: string[]; tambah: string[]; cek: RegExp }> = [
        { nama: "the seed default is a constant", sebelum: [lakukan(null, `alter table public.assessment_sessions alter column shuffle_seed set default 42`)], tambah: [], cek: /check A/ },
        { nama: "the question is left out of the option salt", sebelum: [], tambah: [tanam(OPTION_FN, "public.seeded_index(s.shuffle_seed, p_item::text, o.label)", "public.seeded_index(s.shuffle_seed, ''::text, o.label)")], cek: /check B: only/ },
      ];
      for (const x of plants) {
        const mp = lari(c, repoRoot, `f2:${x.nama}`, () => dunia([...x.tambah, ...PROBE_F2], x.sebelum));
        if (mp) c.expect(periksaF2(mp).some((y) => x.cek.test(y)), `PLANT_MISSED: «${x.nama}» did not turn RAND-F2 red where it should`);
      }
      return c.verdict("four sittings of two learners, each with a retake, drew different seeds and were shown different option orders; with a forced seed the order follows the seed (the same seed gives the same order on any sitting, two seeds give two orders) and differs from question to question; the two plants (a constant seed default, the question left out of the salt) each turn it red");
    },
  },
  {
    id: "RAND-GOLD",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "emas", () => dunia([...PROBE_EMAS, ...PROBE_RAKIT]));
      if (m) for (const x of [...periksaEmas(m), ...periksaRakit(m)]) c.expect(false, x);
      // each salt has its own plant: one character of it changed turns ITS vector red
      const plants: Array<{ nama: string; fn: string; dari: string; jadi: string; cek: (m: Record<string, string>) => string[] }> = [
        { nama: "the joiner of seeded_index", fn: "public.seeded_index(bigint,text,text)", dari: "p_salt || '|' || p_key", jadi: "p_salt || '!' || p_key", cek: periksaEmas },
        { nama: "the option salt (the question)", fn: OPTION_FN, dari: "public.seeded_index(s.shuffle_seed, p_item::text, o.label)", jadi: "public.seeded_index(s.shuffle_seed, p_item::text || 'x', o.label)", cek: periksaEmas },
        { nama: "the paper salt", fn: "public.assemble_session(uuid)", dari: "'paper'", jadi: "'papez'", cek: periksaRakit },
        { nama: "the draw salt", fn: "public.assemble_session(uuid)", dari: "seeded_index(v_seed, 'item'", jadi: "seeded_index(v_seed, 'itex'", cek: periksaRakit },
      ];
      for (const x of plants) {
        const mp = lari(c, repoRoot, `emas:${x.nama}`, () => dunia([tanam(x.fn, x.dari, x.jadi), ...PROBE_EMAS, ...PROBE_RAKIT]));
        if (mp) c.expect(x.cek(mp).length > 0, `PLANT_MISSED: changing ${x.nama} did not turn its vector red`);
      }
      return c.verdict(`seeded_index is pinned (PostgreSQL 17.6) for ${Object.keys(EMAS.pilihan).length} option ranks, the paper salt and the draw salt on a fixed seed and question; option_display_order for that question is ${EMAS.urutan}; an assembled paper follows the paper salt and the questions drawn follow the draw salt; four plants, one per salt and one for the joiner, each turn their vector red`);
    },
  },
  {
    id: "RAND-F1",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "f1", () => dunia(PROBE_F1));
      if (m) for (const x of periksaF1(m)) c.expect(false, x);
      // the plant: the option order takes a read-time input (chance, not a stored value); two reads then differ
      const mp = lari(c, repoRoot, "f1:tanam", () => dunia([tanam(OPTION_FN, "public.seeded_index(s.shuffle_seed, p_item::text, o.label)", "(random() * 1000000)::bigint"), ...PROBE_F1]));
      if (mp) c.expect(periksaF1(mp).some((x) => /differs/.test(x)), "PLANT_MISSED: an option order that depends on a read-time input did not turn RAND-F1 red");
      return c.verdict("the order of the 40 questions and of every question's options is the same on the first read, after a pause with an answer given and a second sign-in, and on a third read; the learner's own paper is the same twice; NONE and ITEMS leave the options in label order; the plant turns it red");
    },
  },
  {
    id: "RAND-SEED",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const mundur = () => [...ORANG_SEED, ...PROBE_SEED];
      const m = lari(c, repoRoot, "seed", () => dunia(mundur()));
      const r = m ? periksaSeed(c, m, "unplanted") : null;
      if (r) for (const k of ["a", "b", "c", "d"] as const) for (const x of r[k]) c.expect(false, `(${k}) ${x}`);
      for (const x of PLANT_SEED) {
        const mp = lari(c, repoRoot, `seed:${x.nama}`, () => dunia([...ORANG_SEED, ...x.ubah, ...PROBE_SEED]));
        const rp = mp ? periksaSeed(c, mp, x.nama) : null;
        if (!rp) continue;
        for (const k of x.merah) c.expect(rp[k].length > 0, `PLANT_MISSED: ${x.nama} did not turn part (${k}) red`);
      }
      return c.verdict(`${r?.info ?? "?"}; no learner and no staff role (nine people with sign-ins and a signed-out caller) reads the seed by a table read, a select of every column or a function; the four plants each turn their parts red`);
    },
  },
  {
    id: "RAND-POS",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "pos", () => dunia(PROBE_POS));
      const p = m ? bacaPos(c, m, "unplanted") : null;
      if (p) for (const s of periksaPos(c, p, "unplanted")) c.expect(false, s);
      for (const x of PLANT_POS) {
        const mp = lari(c, repoRoot, `pos:${x.nama}`, () => dunia([tanam(x.tanam.fn, x.tanam.dari, x.tanam.jadi), ...PROBE_POS]));
        const pp = mp ? bacaPos(c, mp, x.nama) : null;
        if (!pp) continue;
        const salah = periksaPos(c, pp, x.nama);
        c.expect(salah.length > 0, `PLANT_MISSED: ${x.nama} did not turn RAND-POS red`);
        c.expect(salah.some((s) => /question \d+ \(.*\) position/.test(s)), `${x.nama}: the red does not name a question and a position: ${salah.slice(0, 2).join(" | ")}`);
      }
      return c.verdict(`${p?.dicek ?? "?"} clicks on ${p?.soal ?? "?"} questions (${p?.acak ?? "?"} of ${p?.tunggal ?? "?"} single-choice questions out of label order): each stored option is the one shown at the clicked position; the three plants each turn it red and name the question and position`);
    },
  },
];
export type { Tanam };
