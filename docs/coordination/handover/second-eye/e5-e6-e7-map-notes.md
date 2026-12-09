# E5, E6, E7 impact-map notes (Second Eye, 9 Dec ~06:30Z; read from main 4dc70b3c; nothing built)

## E5 · L-38 transfer: ONE helper for the closed-source rule; the receiving school gets a boolean only
- transfer_execute (latest body 20270123150000) holds the rule INLINE: source enrolment not PENDING/ACTIVE -> PR040 / TRANSFER_SOURCE_CLOSED. The transfer row read (konfigurasi/page.tsx ~282/386, KOLOM_PINDAH) carries no closed-source fact; «Jalankan» is offered whenever status = AUTHORIZED (~1943); refusal only at press.
- Leak: hle galat.transfer_source_closed names why (rollover / sending school's enrolment) to whoever presses, and either school may (CAN_AUTHORIZE_TRANSFER on from OR to).
- Shape: internal helper transfer_source_usable(transfer) asked by transfer_execute (patched in place, same PR040) and by a codes-only read transfer_actions(transfer) (authorise first; same empty answer to others) giving the receiver a boolean only; row disables «Jalankan» with a cause line; receiver's press-time line neutral.
- Red first: receiver's row reads «tidak dapat dilaksanakan» and nothing else; a disagreeing second copy planted is seen; receiver's refusal text carries none of the sender's facts; sender keeps its true cause.
- Questions for Sharon: sender sees true cause or boolean for both; is the wire code acceptable to the receiver or a neutral code; transfers.reason shown to both schools; Daisy: one new neutral key.

## E6 · L-152 last admin: dynamic plant removing the lock
- Guard exists: role_assignments_guard -> peran_terakhir_kode(old.id, true) locks institutions (or platform_environment) FOR UPDATE; PR160 ROLE_LAST_SCHOOL_ADMIN / ROLE_LAST_PLATFORM_ADMIN; screen mapping walked (b0-layar 315/323). Race exists: b0.test B0-C01.
- Missing: a plant that removes the lock and turns B0-C01 red (covered only statically: B0-K01 192/194, a3.test).
- Shape: test-only unit: plant (strip `for update` from peran_terakhir_kode) over B0-C01, red; unplanted green; run the plant 3 times for flakiness before registering. Check other ending paths (suspension, anonymisation, account close; expiry cannot revoke by time comparison) against the trigger's cover.
- Questions: is one plant enough or each path raced; is the «true refusal» half met by B0.

## E7 · C-8 / L-71: teacher and head of department raise a wrong key to the admin; only the admin decides
- Today: ajukan_koreksi_kunci (20270115110000) is CAN_PUBLISH in the owning school only; link «Kunci jawaban keliru?» only on paket/[course]; teachers have no door and cannot read distributed items.
- Shape (hypothesis): key_reports table + definer laporkan_kunci_keliru(item, reason) authorising first; owner's codes-and-counts read laporan_kunci_masuk; «Ajukan koreksi» opens the existing flow prefilled; for distributed content the reporting school as a count only; reporter proposes no key and never sees it; audit rows.
- Red first: learner / other-class teacher / other-school admin get the same answer; accepted once per item; owner sees it; ajukan still refuses a teacher; plants: authorisation skipped, a read letting a non-owner see reports.
- Questions: who may raise; owner's visibility for distributed content; one per item per school or per reporter; does the raise need item content; Daisy's words.

Order of risk: E7 largest, E5 medium, E6 smallest. Full text was sent to Bob's session as trigger «E5 E6 E7 maps to Bob» (deleted at the pause, unfired).
