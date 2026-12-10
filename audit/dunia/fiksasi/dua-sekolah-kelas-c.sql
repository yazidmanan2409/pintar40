-- Ruling 79's audit world, fixture DUA-SEKOLAH-KELAS-C: applied AFTER dua-sekolah and dua-sekolah-koreksi. In each school a new class 8C (nobody has
-- started it) is assigned by the school's admin through assign_release (which takes only the NEWEST published release, R2: R1 is superseded and refused),
-- and the WORLD BUILDER then sets that assignment's release back to R1. A not-started class on an older release cannot arise through the product after
-- the key correction (the correction moves it), so this one row is arranged here, as the harness of the E4a tests does for its class B: each school then
-- has a NOT-STARTED class on a release that a corrected release R2 follows, and its admin can move it (E4a). 8A (started, on R1) and 8B (R2) are untouched.
-- Keys: ds.{a,b}.kelas8c, ds.{a,b}.tugas8c (learning_assignment, as assign_release returns it).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare c jsonb; s text; inst uuid; k3 uuid; r jsonb; la uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('ds.r2') is null then raise exception 'DUA-SEKOLAH-KELAS-C: dua-sekolah-koreksi is not loaded (apply both first)'; end if;
  c := dunia.ambil('ds.bab')::jsonb;
  foreach s in array array['a', 'b'] loop
    inst := dunia.ambil('ds.' || s || '.sekolah')::uuid;
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (inst, dunia.ambil('ds.' || s || '.ang')::uuid, 'CLASS', '8C', dunia.ambil('ds.' || s || '.ta')::uuid) returning id into k3;
    insert into public.classes (node_id, subject, status) values (k3, 'Matematika', 'ACTIVE');
    perform dunia.simpan('ds.' || s || '.kelas8c', k3::text);
    perform dunia.sebagai('ds.' || s || '.admin');
    r := public.assign_release((dunia.ambil('ds.r2'))::uuid, k3, now() - interval '1 day', now() + interval '180 days');
    perform dunia.sebagai(null);
    la := (r ->> 'learning_assignment')::uuid;
    alter table public.learning_assignments disable trigger learning_assignments_release_pin;
    update public.learning_assignments set plp_release_id = (c ->> 'rilis')::uuid where id = la and plp_release_id = dunia.ambil('ds.r2')::uuid;
    alter table public.learning_assignments enable trigger learning_assignments_release_pin;
    if not found then raise exception 'DUA-SEKOLAH-KELAS-C: the class 8C assignment could not be set back to R1'; end if;
    perform dunia.simpan('ds.' || s || '.tugas8c', r::text);
  end loop;
  raise notice 'dunia: DUA-SEKOLAH-KELAS-C: a not-started class 8C on the original release in each school';
end $$;
