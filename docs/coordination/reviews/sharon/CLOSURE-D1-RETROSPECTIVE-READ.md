# Closure 4.1 · D1: reviewer's read of the retrospective

**Read:** `docs/closure-4.1/RETROSPECTIVE.md` at `9301b9660` (`claude/closure-4.1-record`), 22 Dec, 12:55Z. A read of the document and of the safeguards its VERIFIED rows name. No test was run for this read, except where a line says so.

## Public detail
No row was read as giving restricted technical detail. The sentence «Six matters are held with the reviewer» must change: see the last section.

## Rows marked VERIFIED
The draft's own rule: a safeguard that is implemented **and** has been seen to fail when what it guards is broken.

| Row | Verdict | Why |
|---|---|---|
| 1 | OUTSTANDING | S2 refuses a red merge; the lesson (run the checks on a documents change) is a rule only |
| 12 | OUTSTANDING | S6 covers withheld figures, one rule of the kind the row describes |
| 17 | OUTSTANDING | S8 (`S3A-U15`) has a fixed list of the classes S3a removed; a later removal is not caught |
| 18 | ~~VERIFIED, narrowed~~ NOT VERIFIED BY ME | say «on the pages these two tests open»: `S3A-U13` opens three teacher pages and, on two, holds only its own sentences |
| 21 | OUTSTANDING | same fixed list as row 17: a row replaced later is not caught |
| 33 | ~~VERIFIED if the row names the setting~~ NOT VERIFIED BY ME | S1 refuses only the settings in its list |
| 58 | OUTSTANDING | S1 refuses a missing setting; nothing refuses a known red accepted as normal |
| 60 | ~~VERIFIED~~ NOT VERIFIED BY ME | I have not seen it fail |
| 64 | ~~VERIFIED~~ NOT VERIFIED BY ME | the upgrade-path step compares every applied migration byte for byte |
| 65 | ~~VERIFIED, narrowed~~ NOT VERIFIED BY ME | state what the test checks: a new function removes the default public grant |
| L2 (section 6) | OUTSTANDING | the lesson is wider than what `F06-S01` checks |

**Withdrawn 22 Dec, 19:45Z.** I had seen none of rows 18, 33, 60, 64 and 65 fail: I read the test or the CI step and relied on the draft's own «seen to fail» notes. Row 33 rests on a fault only the builder made. Each counts again only when I have seen it fail, on a run that happens anyway.

## Causes
- Rows 22 and 27: write «unexplained», not «genuine». A failure nobody has explained has no known cause, and «timing race» is a guess until reproduced.
- No other cause was read as softer than its evidence.

## K01: the whole available development history
**Not verified.** What was read is stated honestly, but it is not the whole. Not read: the CI runs that concluded failure (324) or cancelled (402) as a list (counts from the API, 12:55Z); commits on branches outside `main` (~~3,873, of which 489 are worded as repairs~~, see the second read); any diff; about 480 of the 683 repair commits beyond their subject; pull request comments. Either read the failed runs and the branches, or restate the item as the merged history and say what is outside it.

## Matters left out for the reviewer
Four may be told, in these words and no further:
1. «A speed change weakened how an ended sign-in was refused on one path; a staging walk caught it and it was reversed the same day, with a test added.» OUTSTANDING unless a record shows the test failing.
2. «Test-only material was found on a hosted development project and removed; the seeds now refuse unless a local-only marker is set.»
3. «A promotion carried a workflow that was not cleared to run; it was disabled by hand after the merge.» The workflow reads disabled, with no run (12:55Z). Rule only: OUTSTANDING.
4. «Several hosted settings were assumed and found wrong one at a time.»

Two stay held.

## Second read: K01 at `4d6e0bbcb` (22 Dec)

**My count was wrong.** It was taken in a shallow checkout, which holds only part of the history. On a complete copy of all 236 branches, commits outside `main` number 4,498 (4,470 without merges). The record keeper's 4,497 agrees; one commit has been added since.

**Repair-worded commits.** The number depends on the words and on how they are matched, so the record should print the command beside it. I did not reproduce 625 exactly. The nearest is 632, from subjects with a word that begins with one of the fourteen words, merges left out, on a full bare clone:

`git log --branches ^main --no-merges --format=%s | grep -icE "\b(revert|fix|repair|correct|wrong|broke|regression|missed|forgot|restore|undo|red|fail|defect)"`

If another command gives 625 on a full clone, 625 stands with that command beside it.

**K01: met**, with section 1 keeping its «Not read» paragraph. The whole span and each kind of source has been read at a stated depth. What stays unread (diffs, most commit bodies, review texts, most job logs) is said there. I checked the totals of failed runs, cancelled runs and comments; I did not re-read what the record keeper read.

**Rows 70 to 75:** nothing in them that may not be public. One change elsewhere in the table was given to the coordinator.
