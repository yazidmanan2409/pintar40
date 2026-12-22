-- Ruling 79 audit, session-ended walk (Z-UX): the professional-learning participant of fiksasi/s3b-pd (apply that first)
-- finishes the Pemetaan Awal through the product, so the Uji Penguasaan can be started.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare t jsonb := dunia.ambil('s3b.pd.penugasan')::jsonb;
begin
  perform dunia.jaga();
  perform dunia.duduk('s3b.kaprodi', (t ->> 'pre_assignment')::uuid);
  perform dunia.simpan('keluar.pd', jsonb_build_object('uji', t ->> 'post_assignment', 'tugas', t ->> 'learning_assignment')::text);
end $$;
