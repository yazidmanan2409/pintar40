# S3b delta read · ar79/s3b-belajar @ 007a835b3 (from b51d46611)

21 Dec 2026, git only, nothing run. Main a10b84ae9, 0 behind; no guarded path. CI run 50921527687 still in progress at 23:11Z: no conclusion quoted. **Not a PASS and not a FINAL: the blocker's fix is not in this head.**

## What changed
- The browser proof of condition 3 moved from the app test (S3B-U07b, removed) to a journey step, `audit/b5-ujung.mjs` B5-W1b. It asserts all that U07b asserted, and more: a refused revoke twice at the same address, and a second revoke in the same tab. Journeys are dispatched on the unit branch, so the step runs at the freeze.
- Print: the condition's mark and the tally's bar declare `print-color-adjust: exact` (S3B-U04p, a stylesheet source check; the printed page itself is Z-UX's to see).
- `src/app/konfigurasi/sertifikat/page.tsx` has no `key` on either `SimpanIsian` mount yet.

## My kept-entry ruling was not enough (my miss)
~~A `key` that includes the result of the press.~~ Two identical refusals in a row have the same result and the same address, so that key does not change, the component does not run again, and (by reading) the second typed reason is left in the tab and not put back. B5-W1b asserts the first half, so a result-based key would stay red there.
**Fix, same scope (the two certificate mounts only):** a key that is fresh on every server render, distinct per mount (for example one `randomUUID()` per render, `cabut-…` and `ganti-…`). The mount reads the entry once and removes it, so a render with no press behind it restores nothing. By reading, not walked.

## For the freeze
1. **The restore on a second refusal is not asserted.** The absence checks pass if the value is simply lost. Add to B5-W1b: the replacement refused a second time with different short text brings that second text back. This is condition 2 (the typed value kept on a refusal), so it is in this unit.
2. **Red first needs a run.** The commit says «committed RED»; I have no run that shows B5-W1b failing. A journeys dispatch on a head without the fix gives it.
3. NOTE: the guard now sits in the journeys, not in the required check.
4. LATER (Low, Second Eye, with the other kept-entry item): the other callers of `SimpanIsian` share the repeated-refusal behaviour, by the same reading. No survey before closure.
