# KB-E: what the public history holds. A report to the owner (Sharon, 2026-12-01 ~12:15Z)

**Removing a file from a branch does not undo past exposure. Nothing here is treated as fixed by removal.**

## Method
- **A read-only sub-agent**, under the 4dc55930 permission, fetched all 75 branches: 4,899 commits, about 50.8k objects.
- **It scanned every unique text blob reachable from any branch, deleted files included,** for:
  - credentials;
  - personal data (emails, phone numbers);
  - the open-finding IDs.
- It also ran the repository's own scanner, `node scripts/guard/sensitive-scan.mjs --history`.
- **It printed no secret value.** Any value was shown as its first 6 characters only.
- **I verified the personal-data and key rows myself on `origin/main`.**
- **Not covered:**
  - PR refs, forks, PR and issue comments, and Actions logs and artifacts;
  - binary blobs (images, PDF, xlsx) and blobs over 20 MB;
  - home addresses;
  - a generic high-entropy search.

## Results
1. **Credentials: none live, anywhere in history.**
   - No `service_role` key, no real `sk-`/`sk-ant-`/`sk-proj-` key, no GitHub token, AWS key, private key, database password, Vercel token or Supabase access token.
   - The only `.env` ever added is `.env.example`, with the local default.
   - **The production anon key** is in `.github/workflows/deploy-vercel-production.yml` on every branch, labelled «public by construction». It is public by design, so **low**.
   - Synthetic test keys and the local mail sink's password are **info** only.
2. **Personal data: one real item.**
   - **The owner's personal email address** is in three files on main and 57 branches: `.github/staging-human-request.txt`, `.github/workflows/staging-human-setup.yml` and `docs/recovery/JOURNEY-LOG.md`. It is also the author email on about 74 commits, 43 of them on main.
   - **Medium.** It is the owner's own address. It can be replaced at the branch tips by a role address. The commit metadata can't be removed without rewriting history, which is the owner's decision alone, and which I don't recommend for this.
   - **No phone numbers** (one match was a colour formula). The other emails are team role accounts or synthetic test domains.
   - ~~**The repository's own scanner did not flag this address**, so its email rule has a gap. Fixing that is a scanner change, to be reviewed.~~ *(Corrected ~15:20Z, read by me. The `surel-pribadi` rule **does** match the address. It is **allowed by a fingerprint entry** in `scripts/guard/allowlist.json` (Batch 0, «removal awaits the owner»), and that entry allows it **in any file**. So the gap is the allow-list's breadth, not the rule. Commit metadata is outside the scanner by design. See `SCANNER-EMAIL-RULE-SPEC.md`.)*
3. **Finding detail in public history** (the known items; the IDs only here):
   - **P-API-1 and PRQ-4 (open):** in public history on bob-41 and in the kb-to-main history before 434da7a2. Also in `docs/completion-4.1/batches/d2r/D2R-FOR-OWNER.md` and `docs/roadmap/4.5-OF-SUP/RECONCILIATION.md`, which **were not in my 1a redaction list**. They are to be checked in the next consolidation PR.
   - **L-78 (fixed by CI-2):** on 18 branches including main, in tests, a migration, the security-boundaries skill and `docs/post-4.1/ci-1/*`, plus my own `AUDIT79-L78.md` on this branch. It is fixed, so the residual risk is **low**.
   - **L-112 (fixed by AR-B, closed on staging):** my own `AUDIT79-L112.md` on this branch. It is fixed, and it needs physical access. **Low.**
   - **The repository's scanner (`--history`)** reports 126 disallowed items. 124 are answer-key material already treated as public (D-145(b)). The other 2 are synthetic-looking emails in `website/pintar-site/`.

## What I recommend, for the owner's decision
- **(i) Replace the personal email at the three branch tips** with a role address, by new commits. Don't rewrite history.
- **(ii) Close the scanner's personal-email gap.** A rule change, built and reviewed as usual.
- **(iii) Check D2R-FOR-OWNER.md and RECONCILIATION.md** for P-API-1 / PRQ-4 detail in the next consolidation PR.
- **(iv) Move the open-finding detail** into the restricted repository (KB-A) once it exists.
- **(v) Rewriting history is not recommended.** Nothing found is a live credential, and the exposed items are either fixed or are configuration facts that need write access to exploit.

## (iii) checked (~12:05Z)
- I read `D2R-FOR-OWNER.md:71` and `RECONCILIATION.md:51` at PR #41's head, 1f8f004b.
  - Line 71 is a bare «PRQ-4» in a list of open items.
  - Line 51 names PRQ-4 and its owner, with the settings page returning 404.
- **Both are class-level labels.** Neither holds the four items, a secret's location, the branch restriction or the automation identity. **Nothing to redact in #41.** Item (iii) is closed.
