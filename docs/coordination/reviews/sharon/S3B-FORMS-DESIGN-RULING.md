# S3b row 9 · the two certificate forms on the shared form wrapper · design ruling: YES, with conditions

Reading of main (FormAksi, SimpanIsian, FormCabut, FormTerbitUlang, the route /api/sertifikat/ganti); nothing run. 21 Dec.

Proposal (a): FormAksi also takes a URL action with method post, used only by FormTerbitUlang; both forms' refusals come back by field name («alasan»).

Conditions:
1. The shared-layer extension: the URL variant stays a NATIVE form post (no client fetch); the route's own same-origin check (`asalSendiri`) is untouched and is the defence of that post (a server action has the framework's own; a plain post has only this one): U07 plants a post with a foreign origin and expects the refusal. The URL prop is a relative `/api/…` constant, never an arbitrary address; a test lists the users of the URL variant: exactly FormTerbitUlang.
2. The redirect carries the CODE and the field NAME from a closed map (code to field; today only «alasan»), never a request value; the certificate id stays the validated UUID it is now.
3. The typed reason (up to 500 characters) is kept by SimpanIsian in the tab's sessionStorage for one press (removed when read; owner-checked; emptied on another owner's entry). It never reaches a URL, log or another reader. NEW retention to close: after a SUCCESSFUL press the entry must not stay; the page mounts SimpanIsian for each form id whenever it draws the panel, or the success path clears it; U07 asserts that after a success the key is gone.
4. The wrapper's `noValidate` moves length checks (10 to 300; 500) from the browser to the server's by-field refusal: same words, same limits; the textarea's maxLength stays; authority stays with the database (`sertifikat_koreksi_siapkan` and the cancel RPC keep their own checks).
5. The two-step danger confirmation: the first press does not post and the second does (U07 asserts both); no new field; the reason never echoed to a log or another reader.

## Build read at 9d9183cb1 (git only; nothing run; not a FINAL)
The five conditions are met in the source: the URL variant is a native post (method post, no client fetch) with `/api/sertifikat/ganti`'s own origin check untouched; the redirect adds `bidang` only from a closed map (`CERT_REASON_REQUIRED`, `ALASAN_WAJIB` to «alasan»), and the page reads `bidang` only as «alasan» and only with a refusal, the refusal sentence coming from codes checked against closed lists (KODE_CABUT, KODE_GANTI); `SimpanIsian` is mounted for both forms whenever the panel is drawn, outside the ISSUED branch; readOnly while the confirmation is asked, no new field. S2A-B03's list entry for the page (`alasan`, `keputusan`) describes what the file draws (`keputusan` is a closed review code and is not restored): accepted, not struck. NOTE: no browser-level proof that the kept entry is gone after a success; one line in Z-UX's walk is enough.
