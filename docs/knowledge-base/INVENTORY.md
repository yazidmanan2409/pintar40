# Knowledge base inventory (1 Dec 2026, read-only sweep of headers; Bob, with a sub-agent)

**Main is 9f85c1cf.** `claude/bob-41-master-plan` is a docs-only line, about 684 commits behind main: read it for governance, never for code.

## 1 · Authority that exists ONLY on branches (the main continuity gap)

- **`claude/bob-41-master-plan`:**
  - ACTIVE-GOVERNANCE; OWNER-RULINGS-4.1 (1–117); THE-PLAN and its addendum;
  - AUDIT-79 PLAN-OF-RECORD, LEDGER (L-1…L-165), COMMON-CAUSES and AR79-PLAN;
  - PRODUCTION-READINESS-REGISTER; SYSTEM-INTEGRITY-4.1; STANDING-PRINCIPLE-ONE-SYSTEM;
  - MASTER-SEQUENCE-4.1-TO-5.0 and the consolidated roadmap REV3; DECISIONS-TO-TRACK (open owner decisions);
  - D2-CERTIFICATE-CONDITIONS-SPEC; verify-58 V1–V7; the production-upgrade rehearsal (production is at migration 111);
  - CLAUDE-API-ASSESSMENT; the E-* and C3W provider assessments; H0-LOG; the efficiency evaluations; BOB-RESUME.
- **`claude/roadmap-45-50`:** PINTAR-ROADMAP.md, the 11 Nov roadmap. **Historical evidence since 1 Dec;** the authoritative roadmap is Revision 3.3 (see I · Roadmap).
- **`ux-1/daisy-experience`:** the word lists (TINJAUAN-AR79-PLAN §2, *-KATA.md, kata-terlarang source) and all of Daisy's reviews.
- **`claude/gracious-lamport-0m1qjr`:** Sharon's 145 review records, which bind merges. Some are restricted by her rule.
- **`claude/audit-79-world`:** journey captures and audit evidence.
- **`ar79/ar-c`:** ARC-BUILD.md, AR-C's build record.

## 2 · Authoritative on main (by domain)

- **A · Product:**
  - `docs/product/PINTAR-3.0-PHILOSOPHY.md` (binding);
  - `docs/product/SPEC - Siklus Belajar Dr. Gladys.md` (its pedagogy is current; its technical detail is historical);
  - `docs/rebuild/15-FABLE-5.1-START-HERE.md`;
  - `docs/coordination/content/EDUCATOR-LEARNING-CONTENT-STANDARD.md`.
- **B · Governance (historical layers):** `docs/coordination/DECISIONS.md` (D-nnn); `docs/recovery/*` (the 4.0 charter); `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md` and `EXECUTION-PLAN.md`.
- **C · Architecture:**
  - `docs/rebuild/00–16` (frozen baseline: 02 domain, 03 invariants, 04 state machines, 05 authorization, 07 assessment, 16 verification);
  - `docs/adr/0001–0025` (current);
  - `docs/coordination/auth/IDENTITY-4.0.md`;
  - `docs/deployment/STAGING.md`;
  - `docs/handoff/codex-2026-10-09/*` (stale: 8 Oct).
- **D · Functional:**
  - `docs/completion-4.1/SCOPE-REGISTER.md` (§4–6 superseded);
  - `docs/completion-4.0/acceptance/{ACCOUNT-LIFECYCLE,ACTION-CONSEQUENCE,REPORTING-ACCEPTANCE}*.md`;
  - ADR-0017 and ADR-0024; the pass-mark design docs.
- **E · Security** (located, not read): `docs/rebuild/05`; `docs/audit/L3-*` and FABLE-04; `SYSTEM-INTEGRITY-MATRIX.md`; `docs/recovery/BACKUP-*`; `.claude/skills/pintar-security-boundaries`.
- **F · Development:**
  - `scripts/dev/README.md` (the dev loop);
  - `CLAUDE.md` and `.claude/skills/pintar-verification`;
  - `docs/ENGINEERING-LESSONS.md`;
  - ADR-0014 and ADR-0021;
  - about 57 workflows (`ci.yml`, `staging*`, `deploy-*`, the backup and restore drills, `production-watch`).
- **G · Release:** `.claude/skills/pintar-release-governance`; `docs/completion-4.1/checkpoint/PROMOTION-PRECONDITIONS.md`.
- **H · Experience** (corrected per Daisy's inventory, `KB-H-INVENTARIS.md`, ux-1/daisy-experience 5d810fb6):
  - **The current binding rules are NOT on main yet.** They are on `ux-1/daisy-experience` and move to main in step 1b:
    - the binding word list (TINJAUAN-AR79-PLAN §2);
    - the forbidden-word list v3.2 and its notes;
    - the shared phrases (KOSAKATA);
    - the «kamu» decision;
    - the recovery-screen rule;
    - the design-system source.
  - On main, the implementation: `src/lib/hle.ts` (the copy table), `src/lib/kata-halaman.ts`, `globals.css`, the a11y checks, and the pintar-words skill.
  - **Partly out of date (historical; one-line notes to follow):** `docs/product/PINTAR-DESIGN-LANGUAGE.md` 2.0 (which calls itself canonical) and `TERMINOLOGY-V1-FREEZE-PACKAGE.md`.
- **J · Lessons:** `docs/ENGINEERING-LESSONS.md`; `docs/completion-4.0/retrospektif/*`.

## 3 · Gaps (no authoritative doc exists)

1. ~~**No current architecture overview.**~~ *Closed: [ARCHITECTURE-OVERVIEW.md](ARCHITECTURE-OVERVIEW.md), with Second Eye's «facts people get wrong».* The nearest is the 8 Oct codex handoff, which is 141 migrations behind (177 on 8 Oct; 318 on main at `98601a9a`, measured by Second Eye and Bob).
2. **Developer setup runbook from zero: [DEV-SETUP.md](DEV-SETUP.md)** (the audit builder), **partly test-driven on 1 Dec.** The test-drive's findings are folded in, and steps not yet run are marked «not run here». F · Development §2 is its summary, and carries a warning until it is amended. **Open until the full re-run from zero is green with a real passed count.** (Second Eye and the audit builder.) *7 Dec: §9a (the release crawl by hand) is carried onto main. The re-run from zero is by a fresh session with no prior context, after #54 (`npm run preflight`) merges.*
3. ~~**No single statement of educational policy on evidence sufficiency and uncertainty.**~~ *Closed: [EDUCATIONAL-EVIDENCE-POLICY.md](EDUCATIONAL-EVIDENCE-POLICY.md).* It is scattered across the D2 spec, ADR-0006/7/9 and rebuild/06.
4. ~~**No map of scheduled jobs and external services.**~~ *Closed: [JOBS-AND-SERVICES.md](JOBS-AND-SERVICES.md).*
5. ~~**No doc for CI-W54322** or the other known infra faults and their handling.~~ *Closed: F · Development §3 (Second Eye). CI-W54322 itself stays OPEN as a fault.*
6. ~~**No map of which branch holds which authority.**~~ *Closed: README §4.* This index's §4 is the first.
7. ~~**No single current-state handover.**~~ *Closed: [HANDOVER.md](HANDOVER.md).* BOB-RESUME (branch) and the plan of record partly serve.

## 4 · Conflicts: each now has one named authority (1 Dec)

Recorded here from existing approved decisions; no new decision is made.

| Subject | **Authoritative now** | Historical (kept, not followed) |
|---|---|---|
| **Planning chain** | The authoritative roadmap, Revision 3.3, with later rulings (I · Roadmap); `MASTER-SEQUENCE-4.1-TO-5.0.md` for the order; for current execution, `AUDIT-79-AR79-PLAN.md` and the plan of record | `SCOPE-REGISTER.md` §4–6 (superseded), `EXECUTION-PLAN.md`, `THE-PLAN.md` and its addendum, the `PLAN-*` files |
| **Decision registers** | `ACTIVE-GOVERNANCE.md` (ruling 117), plus each ruling's text in `OWNER-RULINGS-4.1.md` | `docs/coordination/DECISIONS.md` (D-nnn), the M/T rulings, the 4.0 owner rulings (B · Governance §3) |
| **Readiness measures** | `PRODUCTION-READINESS-REGISTER.md` | `docs/coordination/RELEASE-CHECKLIST.md` and the Release-Checklist .docx/.pdf versions (retired, D-084); `docs/recovery/RECOVERY-BOARD.md` (the 4.0 operational board; since 4.1 the plan of record is the working record) |
| **Roadmaps** | Revision 3.3 (owner, 1 Dec) | the 11 Nov `PINTAR-ROADMAP.md` |
| **Resume and handover** | **[HANDOVER.md](HANDOVER.md)** | `docs/coordination/handover/BOB-RESUME.md` and `docs/post-4.1/BOB-RESUME.md` (pause records; now marked historical) |
