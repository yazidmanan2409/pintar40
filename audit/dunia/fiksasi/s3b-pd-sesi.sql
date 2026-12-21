-- Ruling 79's audit world, fixture S3b-pd-sesi: the PD participant of s3b-pd SITS the chapter's Pemetaan Awal and then its Uji Penguasaan,
-- through the product's own functions as the participant themself (dunia.duduk: start_learning_session, record_answer, finish_my_session).
-- Two of the four Uji Penguasaan questions are answered wrongly (50 % against the pass mark of 60 %), and the chapter's attempt limit is 1: the participant has used the one attempt. No state is written past the product. Applied after s3b-pd. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare a jsonb := dunia.ambil('s3b.pd.penugasan')::jsonb;
begin
  if dunia.ambil('s3b.pd.sesi') is not null then raise notice 'already loaded, nothing done'; return; end if;
  perform dunia.duduk('s3b.kaprodi', (a ->> 'pre_assignment')::uuid);
  perform dunia.simpan('s3b.pd.sesi', dunia.duduk('s3b.kaprodi', (a ->> 'post_assignment')::uuid, array['Beda pola 7, 12, 17, 22 adalah?', 'Suku berikutnya dari 5, 9, 13 adalah?'])::text);
end $$;
