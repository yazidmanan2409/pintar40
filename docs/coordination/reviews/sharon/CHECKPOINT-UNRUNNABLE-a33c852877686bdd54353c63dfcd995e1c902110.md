<!-- Public copy of CHECKPOINT-UNRUNNABLE-a33c852877686bdd54353c63dfcd995e1c902110.md at d0174ee5, with 2 passage(s) redacted (step 1b, KB1B-SHARON-LIST.md). The original is kept on claude/gracious-lamport-0m1qjr. -->
# Staging checkpoint · making the acting workflow unrunnable before the merge · `a33c852877686bdd54353c63dfcd995e1c902110`

Sharon, 13 Nov 2026 (06:10 UTC). Read-only.

**Confirmed: Bob's assessment is right, and I see no way that needs no change to `a33c8528`.**
- I read the repository's workflow list (Actions API, 55 workflows). `staging-checkpoint-41.yml` is **not indexed**, so
  it cannot be disabled until it is on `main`.
- *(Redacted from the public copy: CI secret names and workflow protection. Detail: restricted, maintained by Sharon.)*
- **The method stands:**
  - the owner disables the workflow in Actions immediately after the merge, ideally while `staging.yml` is still
    running (the workflow refuses to start during that time);
  - Bob verifies `state: disabled_manually` in the workflow list before anything else;
  - *(Redacted from the public copy: workflow dispatch rights. Detail: restricted, maintained by Sharon.)*
