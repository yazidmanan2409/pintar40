# H · Checklist: accessibility, widths and how a screen is reviewed

**Owner: Daisy.** This page is the checklist a screen passes before it is called ready. The sources govern:
- the standard: `docs/coordination/ux/sistem-desain/project/06-accessibility.md`;
- the doctrine: `docs/coordination/design/PINTAR-DESIGN-SKILL-SPEC.md` §12, §13, §15 and §17;
- the review practice: the batch records.

## 1 · Words before code

- [ ] **The batch's `*-KATA.md` fixes every new string, ID and EN, before it is built.**
- [ ] **Nothing on the forbidden list** (`kata-terlarang.json`, CI's `selftest/kata-terlarang.json`) and nothing against the [glossary](H-KOSAKATA.md).
- [ ] **The word check** gives 0 differences: `python3 -I docs/coordination/ux/completion-4.1/alat/periksa-kata.py <hle.ts> <expected.json>`.
- [ ] **A new key for one of the three outcomes** joins that rule's scope in `kata-terlarang.json` in the same change.

## 2 · Widths and layout

- [ ] **Captures at 1280, 390 and 320** for any screen that changes the learner bar or a result page.
- [ ] **0px horizontal overflow** at every width. Text enlarges to 200% without loss.
- [ ] **A figure stays whole** («6 dari 6 soal»): a line may break at «·», never inside a count.
- [ ] **A status note never shares a row with buttons.** It takes its own full-width row.
- [ ] **Two sentences of different weight aren't glued together.** A retake line, for example, gets the gap between blocks.

## 3 · Accessibility (WCAG 2.2 AA plus PINTAR's own)

- [ ] **Everything works from the keyboard,** in reading order. Focus is always visible (the 2px ring).
- [ ] **When a screen changes underneath the person,** focus moves to its heading or to the error summary.
- [ ] **Targets are at least 44px.** 24px is the floor no exception goes below.
- [ ] **Contrast:** text 4.5:1 or better; outlines, focus rings and meaningful marks 3:1 or better. Nothing is carried by colour alone.
- [ ] **Screen reader:**
  - results and quiet notices are `role="status"`;
  - failures are `role="alert"`;
  - icons are hidden, and icon-only controls have a name;
  - `lang` is right.
- [ ] **«above», «below» and «di atas» are never a state,** because they mean nothing to a screen reader.
- [ ] **Under `prefers-reduced-motion` nothing moves.** Nothing flashes.
- [ ] **No layout shift.** Plain markup works before the scripts load.
- [ ] **On a slow network:**
  - every act is acknowledged at once;
  - over 3 seconds, say the network is slow;
  - a failure keeps the input;
  - nothing is called saved until the server says so.

## 4 · States

- [ ] **Each state has its own words.** No state borrows another's.
- [ ] **A locked state** (held, past the deadline, ended) disables every control, shows no answer hint, and offers one way out.
- [ ] **A state with no action says so,** and says why.
- [ ] **No verdict word beside an excluded or undecided result.**

## 5 · The two readings (every capture set)

1. **Against the words:** the KATA record, the glossary, kata-terlarang.
2. **As someone seeing PINTAR for the first time:**
   - a teacher between lessons, a parent on a phone, a ten-year-old;
   - where would they hesitate, and what would they misread;
   - does the screen contradict itself?

A screen can pass the first reading and fail the second; the second is just as real. A second reader (a sub-agent) may do either reading. Its findings are checked against the images, and the verdict stays the reviewer's.

## 6 · Verdicts

- **PASS, or open items with their words,** recorded in the batch's KATA record. Each has the sha of the capture and of the code.
- **A screen passes only on captures of the code being accepted.** An acceptance-cycle target never suppresses a finding.
- **A point too small to hold the pass** is carried to a named later batch, with its words. Use «later» only when it doesn't harm a first impression.

## 7 · Lessons from AR-C and AR-D (7 Dec 2026)

- [ ] **The acceptance names the sha it measured.** APPROVED (Daisy and Z-UX, 7 Dec):
  - an acceptance is valid only for the sha walked, and the walk's remote head must be the same at its start and end;
  - Z-UX's walk prints STALE when the head moved (`2486fdff`);
  - **OBSERVATION:** an earlier M4 approval had to be withheld because its walk was on `8bd4ca79`, not on the candidate head.
- [ ] **The word check runs on the frozen head,** and the verdict names that head (`alat/periksa-kata.py`; header of the script).
- [ ] **The world must hold the case.** OBSERVATION (M4): a walk whose world held one assessment per class passed a card that failed with four. Ask for a world with at least two of whatever the screen counts.
- [ ] **A focus ring is checked on a row inside a clipping container,** not only on a standalone link.
  - OBSERVATION (`608d9389`): `.pin-list` has `overflow: hidden`, so a row's default outline was cut to a hairline.
  - The rule built: `.pin-row:focus-visible { outline: var(--border-focus) solid var(--pintar-primary); outline-offset: -2px; }`.
- [ ] **An anchor is checked at 320,** where the header wraps. OBSERVATION: `#berjalan` landed 11 px under an 83 px header until a ≤360 px `scroll-margin-top` was added.
- [ ] **How to read captures.** OBSERVATION:
  - a full-page capture shows the sticky header mid-image, which is the capture, not a defect;
  - a very tall capture is unreadable as a thumbnail, so judge from the walk's measured numbers and say so in the verdict.
- [ ] **A target heading shows its ring only on keyboard arrival** (`:focus-visible`), never after a click or tap. PROPOSAL accepted by Daisy; built in AR-H (C9).
