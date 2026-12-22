# Signed-out learner, held answers: the existing criteria

For the Chief Architect, 22 December 2026. Read on `origin/main` @ `49201880c`. The list holds existing criteria only. It adds none, proposes no work, and records no finding: what happens to the answers is being walked by Z-UX.

The owner, 22 December (as relayed): loss of assessment answers, «if confirmed, would require assessment against the existing 4.1 acceptance criteria»; «PINTAR must never imply that an answer has been saved when it has not».

`PLAN` = `docs/completion-4.1/THE-PLAN.md`. `DEC` = `docs/coordination/DECISIONS.md`. `A3W` = `docs/coordination/ux/completion-4.1/A3-KODE-PEMULIHAN.md`.

## 1. Two kinds of answer

The criteria treat them differently, so the walk has to say which kind each answer was.

- **Accepted:** the server has acknowledged it («Tersimpan»).
- **Held:** taken on the device, not yet acknowledged.

## 2. Accepted answers

| Criterion | Where |
|---|---|
| «Accepted answers are never lost and never rewritten by a recovery.» | `PLAN:1363` |
| Acceptance criterion 3: «No accepted answer is lost in any recovery path.» | `PLAN:1453` |
| Accept when: «accepted answers are never lost» | `WHOLE-PLATFORM-ASSESSMENT-2026-11-10.md:201` |
| A recovery adds no time and changes no answer; accepted evidence from an earlier generation is never discarded (D7, D8) | `PLAN:1328-1335` |
| 4.1 delivers «assessment continuity and controlled recovery» (O41-9) | `OWNER-DECISIONS-2026-11-11.md:13` |
| Suspended learner: preserve acknowledged answers and remaining time (O41-17). Applies where suspension is what ended the session | `OWNER-DECISIONS-2026-11-11.md:26` |
| An abandoned sitting ends at its deadline, «scored on the answers successfully recorded» (O41-20) | `OWNER-DECISIONS-2026-11-11.md:91` |

## 3. Held answers, their resend, and what the learner is told

| Criterion | Where |
|---|---|
| **D-096(a), owner, 3 Oct, item 17:** on recovery, held answers are sent at once; «Tersimpan» only after the server's acknowledgement; if the resend fails the answer is kept and recovery continues; the resend never waits for «Kumpulkan» | `DEC:104`; cited at `src/app/belajar/_components/ItemPlayer.tsx:366-372` and `:567-569` |
| R1 I-R1: an assessment never becomes final while evidence the learner has taken is unresolved; a finish is refused (`PR006`) while the server lacks an answer the device's manifest names | `supabase/migrations/20261005100000_an_answer_is_never_lost_to_a_finish.sql:18-20`, `:31-33`; player: `ItemPlayer.tsx:406-412` |
| D9: after a recovery, the new controller's manifest is judged against every held answer; an entry the server does not hold is refused `PR006` (A3-P17) | `PLAN:1337-1340`; `docs/completion-4.1/batches/A3-PEMULIHAN.md:111` |
| The old session's panel: answers from here are not saved, «Tersimpan» answers remain, and a pending answer is **named** as not saved | `PLAN:1379`; `A3W:16`; `ItemPlayer.tsx:676-678`; words `src/lib/hle.ts:4631` |
| The refusal line: «Jawaban yang sudah «Tersimpan» sebelumnya tetap ada», said to be true for another device, the same device after signing in again, and a request with no session | `A3W:58-68` |
| A person must understand an unsuccessful operation, its consequences and the recovery (ruling 81 item 7, the Z plan) | `OWNER-RULINGS-4.1.md:247` |

**Option A** at `ItemPlayer.tsx:563` is the owner's ruling of **2 Oct**, not 3 Oct (`docs/recovery/JOURNEY-LOG.md:99`): the offline probe runs only while the page believes it is offline. D-096 (3 Oct) then says what its first success does.

## 4. Who may write, and late answers

| Criterion | Where |
|---|---|
| D-2, owner: signing in again, on the same device too, is a new writer and needs a recovery; automatic for low-stakes work, teacher-authorised for Uji Penguasaan | `PLAN:1350-1356`, `:1796`; D7 `PLAN:1319-1329`; learner's confirmation `A3W:27-30` |
| Only the controlling session writes; any other is refused `SITTING_NOT_CONTROLLER` | `supabase/migrations/20270121220000_a_sitting_has_one_writer.sql:131-142` |
| Late answers: after the deadline they count only inside the late-sync window; later ones are recorded as not scorable | `20261005100000…sql`, `record_answer` (deadline and grace branches, lines 136-145) |
| The late-sync window exists only for a sitting with its own deadline; a window-timed sitting has none | `PLAN:796-801` |
| An expired sitting is not scored while its late-sync window is open, unless the finishing learner's manifest is verified (`PR007`) | `20270121230000_every_sitting_writer_takes_its_row.sql:136-148` |
| Out of scope for emergency protection: «offline recovery beyond what the late-sync grace already allows» | `PLAN:1252-1253` |

## Not criteria for this case

- D-031's «no answer lost or duplicated» is a load-test pass criterion.
- D-100(b) «answers are kept as usual» is about planned maintenance.

## Addendum, 22 December: the Chief Architect's measurement and the proposed small fix

Facts: Z-UX, `claude/audit-79-world` @ `b2ccc5661`, `audit/79/tangkapan/0e62d00b/c4f-keluar-sampai-akhir/`. No spec exists; nothing is built before the owner rules.

**Measurement: agreed, with one difference.**

- Agreed met: accepted answers are never lost; held answers are sent on return in the same browser.
- Agreed not met: what the learner is told. The owner's sentence of 22 December is the plainest ground.
- Agreed: scoring a timed-out sitting on the answers recorded is O41-20.
- Difference: R1's I-R1 (`20261005100000…:18-20`) says an assessment may never become final while evidence the learner has taken is unresolved. Both loss cases end that way. The mechanism built under it checks the finishing device's own manifest. The loss should be put to the owner as a stated limit of I-R1, not as covered by it.
- Scope of two citations: ruling 81 item 7 is a refinement of the Z plan; the panel at `PLAN:1379` is shown on `SITTING_NOT_CONTROLLER`, which an ended session never reaches.

**Does telling the page its session has ended reveal anything? No, under these conditions.** The same browser already learns it at its next page load (`src/proxy.ts:169-173`; `masuk.sesi_berakhir`, `src/lib/hle.ts:7372`, shown by `src/app/masuk/page.tsx:98`).

1. One wording and one behaviour for every cause. No cause or reason reaches the browser.
2. It answers only for the caller's own session. No new public surface.
3. It acts only on the server's positive answer that there is no session. A request that fails stays «offline», so a learner who is really offline can go on answering.
4. It promises neither that signing in will succeed (a suspended person gets the ordinary refusal, ruling 17) nor that the answers will be sent (a teacher's permit and the time limit can prevent it).
5. The held answers stay on the device (D-096).
