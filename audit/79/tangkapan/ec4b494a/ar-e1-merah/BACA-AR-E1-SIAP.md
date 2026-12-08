# AR-E E1 check re-run red on today's main ec4b494a (readiness for the walk, not an acceptance run)

ar-e1.mjs, ID, 1280: FAILED, 4 MERAH, the same four as on 18e238b9 and for the same product reason (E1-kartu, E1-lanjut, E1-hasil,
E1b-beranda). Must-nots green (E1-tidak-lulus, E1-tidak-dalam-batas); no sideways scroll. The check is ready for the frozen sha.

Stated limit, unchanged and now explained: the BELUM_CAPAI arm cannot be reached by product calls. A chapter's verdict comes from its
post_in_force sitting (POST_TEST); assessment_sessions.bersertifikasi is copied from mode_policy.certifies at start and POST_TEST certifies,
so a not-passed chapter is always BELUM. BELUM_CAPAI needs a policy change (out of scope); it is the builder's unit test (ARE1-IMPACT §6).
