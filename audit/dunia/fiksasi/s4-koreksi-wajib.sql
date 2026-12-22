-- Ruling 79's audit world, fixture S4-koreksi-wajib (Pete, 22 Dec: DaftarDampak's «Target» column). The school admin (the content's owner) PROPOSES a key correction, by the product's own
-- function, on the chapter's MUST-BE-RIGHT question («Berapakah x jika 2x + 3 = 11?», keyed A): the proposed key is B. Nothing is confirmed. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare w3 jsonb := dunia.ambil('w3.bab')::jsonb; it uuid; j jsonb;
begin
  perform dunia.jaga();
  select i.id into it from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id
   where m.course_id = (w3 ->> 'kursus')::uuid and i.stem = 'Berapakah x jika 2x + 3 = 11?';
  if it is null then raise exception 'S4-koreksi-wajib: the question was not found'; end if;
  perform dunia.sebagai('smp.admin');
  j := public.ajukan_koreksi_kunci(it, array['B'], 'Sintetis: kunci jawaban diajukan untuk diperiksa (dunia audit S4).');
  perform dunia.sebagai(null);
  perform dunia.simpan('s4.koreksi', j::text);
end $$;
