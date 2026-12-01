# Knowledge base, domain H (design and human experience): inventory

Daisy, 1 Dec 2026, for Bob, under the owner's knowledge-base directive. This is a draft: it goes to Bob after the AR-C row 3 verdict.

A read-only sub-agent did the sweep at main `9f85c1cf` and ux-1 `9b49d379`. I checked its key claims myself:
- `main` and `ux-1/daisy-experience` share no history (no merge base);
- `docs/knowledge-base/` doesn't exist yet;
- `selftest/kata-terlarang.json` isn't on main;
- «Belum dapat ditentukan» appears 0 times in main's `hle.ts`.

## 1. The authoritative documents for H

**Almost every binding H rule lives only on `ux-1/daisy-experience`.** An engineer reading main today wouldn't find them.

| Topic | Authoritative record | Where | State |
|---|---|---|---|
| Binding word list (ID and EN, verdict pairs, words never shown in the UI) | `docs/coordination/ux/roadmap/TINJAUAN-AR79-PLAN.md` §2 | ux-1 only | current |
| AR-C words, including the three outcomes and «expired» | `docs/coordination/ux/completion-4.1/ARC-KATA.md` | ux-1 only | current (a working record) |
| Earlier batches' words | `ARA-KATA.md`, `ARB-KATA.md`, `CI1B-KATA.md`, `roadmap/CI1-KATA.md`, `CI2-KATA.md`, D2R, Z-V2, C3W, A2 | ux-1 only | closed but still cited |
| Forbidden words, checked mechanically | `completion-4.1/kata-terlarang.json` v3.2, with its reasons in `KATA-TERLARANG-CATATAN.md` | ux-1; an exact copy is in `selftest/` on `ar79/ar-c` | current. The CATATAN title still says v1 |
| Shared phrases (as of, as issued, correction, refusal) | `completion-4.1/KOSAKATA-RIWAYAT-DAN-PENOLAKAN.md` | ux-1 only | current |
| «kamu» for SD learners, one register per page | `completion-4.1/KEPUTUSAN-KAMU-SD.md` | ux-1 only | decided, not yet built (AR-G) |
| Recovery screens (one screen, one sentence, one next step) | `completion-4.1/A3-KODE-PEMULIHAN.md` | ux-1 only | current |
| Journeys | `roadmap/AUDIT-79-SKRIP-PERJALANAN.md`, and the J1–J7 cards in `sistem-desain/` | ux-1 only | current |
| Design system (tokens v3, layout, motion, accessibility WCAG 2.2 AA, 44px targets) | `docs/coordination/ux/sistem-desain/` | ux-1 only. The implementation (`globals.css`, `experience.css`, `selftest/fixtures/design-tokens-v3.json`, `audit/a11y.mjs`) is on main | current |
| Design doctrine (terminology, states, responsive, a11y, checklist) | `docs/coordination/design/PINTAR-DESIGN-SKILL-SPEC.md` | main | current, «specification only» |
| Word skill for builders | `.claude/skills/pintar-words/SKILL.md` | main | current; it points to the ux-1 files |
| Design reflection (R-1 to R-3) | `roadmap/REFLEKSI-DESAIN-2026-11.md` | ux-1 only | owner-approved |
| String table | `src/lib/hle.ts` | main (ux-1 holds an October snapshot) | current on main |
| **Superseded, needing a note** | `docs/product/PINTAR-DESIGN-LANGUAGE.md` (2.0; calls itself «canonical»); `TERMINOLOGY-V1-FREEZE-PACKAGE.md` (replaced in part by TINJAUAN §2); ux-1's October copies of `hle.ts`, `globals.css` and `experience.css` | main / ux-1 | stale |
| Working logs, not authoritative | `LANJUT-DAISY.md`, `TERIMA.md`, `alat/` | ux-1 | logs and tools |

## 2. The gaps (what an incoming team would need and wouldn't find)

1. **One current glossary.** Today it's split across TINJAUAN §2, KOSAKATA, KEPUTUSAN-KAMU-SD, kata-terlarang and about 15 per-batch files, plus the older Terminology v1.
2. **The three-outcome rule as a standalone rule.** It exists only inside KATA-TERLARANG-CATATAN §v3.
3. **An accessibility and responsive checklist.** 1280/390/320, role=status, reduced motion, 44px targets, and locked states disabling every control are spread across the SKILL-SPEC, sistem-desain/06 and batch evidence.
4. **A human-experience principles page.** This means honest uncertainty, the next action, recovery, and age-appropriate language, as rules with examples. Today they're principles in a proposal (TINJAUAN-ACTIVE-GOVERNANCE) and verdicts scattered across batches.
5. **A map of journeys and recovery**, linking J1–J12 to their states and recovery screens.
6. **The capture and review procedure:** words before code, the word check, captures at three widths, two readings (the word list, then a first-time user), and a second reader allowed.
7. **The «First Experience» vision isn't in any document.** It lives only in messages.
8. **A design-system pointer on main.** Main's only design-language page is the stale 2.0 one.

## 3. What I'd write and own, small and as an index first

- **`docs/knowledge-base/H-PENGALAMAN.md`:** the H section of the index. One line per topic, pointing to the authoritative record, with its state and branch. KISS: no rewrites.
- **Move to main, through the normal route** (Bob decides how; I don't touch main):
  - `kata-terlarang.json` and its CATATAN;
  - TINJAUAN §2;
  - KOSAKATA;
  - KEPUTUSAN-KAMU-SD;
  - A3-KODE-PEMULIHAN;
  - the sistem-desain source.
  - Since the branches share no history, these would go across as files, not a merge.
- **Three short pages I'd write, each a page or two, linking to their sources:**
  - **H-KOSAKATA:** the current glossary, a consolidated view with the per-batch files as history;
  - **H-PRINSIP:** the three outcomes, honest uncertainty, the next action, recovery, «kamu/Anda», and the First Experience as the test;
  - **H-PERIKSA:** the a11y and responsive checklist, plus the review procedure.
- **Superseded notes:** one line at the top of `PINTAR-DESIGN-LANGUAGE.md` and of Terminology v1, pointing to the current record.
- **Not before AR-C's acceptance;** it mustn't disrupt AR-C.
