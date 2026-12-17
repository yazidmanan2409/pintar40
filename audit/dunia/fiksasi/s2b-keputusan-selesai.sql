-- S2b preparation (Z-UX): fixture S2B-keputusan-selesai, applied AFTER ard-integritas and ard-keputusan (muat.sh --fiksasi in that order), never part of the shared world.
--   ard-keputusan leaves ONE management decision (an integrity referral) awaiting SMP Cendekia's head of school (smp.kepala). Here the head of school takes it and decides it,
--   through the product's own function, as the actor: AWAITING_REVIEW -> UNDER_REVIEW -> DECIDED (NO_FURTHER_ACTION). It serves the S2b walks that need a DECIDED decision
--   (a decided card carries no controls; a press on a decided decision is refused: Sharon's S2B-F3, three refusals byte-identical). Apply it only for those rows: after it the card is gone from «menunggu».
--   Every act through the product's own function; NOTHING IS WRITTEN PAST A GUARD. Key: s2b.keputusan_selesai (the decision id).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare d uuid; k text;
begin
  perform dunia.jaga();
  if dunia.ambil('ard.keputusan') is null then raise exception 'S2B-keputusan-selesai: apply ard-integritas then ard-keputusan first'; end if;
  d := dunia.ambil('ard.keputusan')::uuid;
  perform dunia.sebagai('smp.kepala');
  perform public.advance_management_decision(d, 'UNDER_REVIEW', null, null);
  perform public.advance_management_decision(d, 'DECIDED', 'NO_FURTHER_ACTION', 'Sintetis: diputuskan untuk uji S2b.');
  perform dunia.sebagai(null);
  select m.state into k from public.management_decisions m where m.id = d;
  if k <> 'DECIDED' then raise exception 'S2B-keputusan-selesai: the decision is %, not DECIDED', k; end if;
  perform dunia.simpan('s2b.keputusan_selesai', d::text);
  raise notice 'dunia: S2B-keputusan-selesai (the head of school decided the integrity referral: NO_FURTHER_ACTION)';
end $$;
