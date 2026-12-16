# S1-r1 @ fd1260d2055859ab15b4c5067d74bb2caf0d4844 (PR #93, ar79/s1-studio): FINAL

Given 16 Dec 12:46Z. **FINAL on this sha**, with the named gap and the carried items below, and with Daisy's final as Bob's own merge condition (her pre-check of exactly this string, SAMA 11 of 11, is Bob's relay of 12:44Z; I did not read her file for it). Supersedes S1-r1-FINAL-bff1dcf4.md (the head moved by one commit; everything is re-read on this sha). Freshness: head fd1260d2 and base = main c09c6eb9, mergeable clean, 63 files, read from the API at 12:38Z, 12:44Z and 12:45Z; the plan of record's S1 entries read before. A head or base move lapses this FINAL; Bob merges sha-pinned after a fresh check.

## What the head is
bff1dcf4 plus ONE commit of three files (recomputed by me: `git diff bff1dcf4..fd1260d2 --stat`): `src/lib/hle.ts` +1 -1 (the EN text of `studio.kunci.dampak.bila` only; the ID text byte-identical), `selftest/s1-kata.test.ts` (S1-K01 at eleven keys, with a plant), `selftest/manifest.json` +1 -1. No other reader of the old EN string exists in selftest, audit, scripts, src or the knowledge base. So my content review (S1-r1-REVIEW-a921bc1a.md and the delta read of bff1dcf4, in S1-r1-FINAL-bff1dcf4.md) carries by that file list.

## Evidence, read from the API on this sha
- **ci:** pull_request run 49789404623, run_attempt 1: conclusion **success**, completed 12:38:45Z; 19 of 19 jobs success; «selftest contract (strict, local stack)» 12:07:03Z to 12:38:38Z; verdict success 12:38:44Z. Selftest log last line: «1854 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN»; all 16 S1 ids PASS (S1-K01, K02, L01, A01, R01, F01, F02, T01, T02, I01, C01, A02, N01, F03, F05, M01).
- **Journeys:** workflow_dispatch run 49790201357 on ref ar79/s1-studio, head_sha fd1260d2: **success**, completed 12:26:11Z; RELEASE_SHA fd1260d2055859ab15b4c5067d74bb2caf0d4844 in the logs of both jobs; A «18/18 PASS», B TALLY {"PASS":86}.
- **Manifest:** main's 1838 entries unchanged + 16 new ids, no duplicate id (checked on bff1dcf4; the one-line change here is the S1-K01 text).
- **No migration, grant, policy, definer read or sign-in rule:** `git diff origin/main...pr93 -- supabase .github src/lib/supabase scripts` empty; `scripts/dev/preflight.sh` and `.github/workflows/ci.yml` identical to main. So **no S8**; the §4 equivalence I confirmed applies.
- **My six conditions (§4 as amended), in the PR body at this head:** (1) static checks by step name PASS, head fd1260d2 (read 11:31Z); (2) the static gate «756 passed, 0 failed, 414 skipped, 15 justified» (the 414 ran strict in the ci above: «0 skipped»); (3) preflight:rpc exit 0 (11:37Z); (4) the empty diff, identical preflight.sh and ci.yml; (5) S1-A02 and S1-N01 PASS in ci; (6) the complete ci run above.
- **Z-UX's walk** (claude/audit-79-world): bff1dcf4 walk (audit/79/tangkapan/bff1dcf4/s1-walk/VERDICT.md): R1 NOT reproduced (line, mark, focus and restored text on the 1st, 2nd and 3rd identical refusal on four forms at 1280, 390, 320, ID and EN); the close-report form says ONE line, aria-invalid and focus on the fieldset (R2 fixed); L-84 one status node; L-125 unticked and said; the shared-device sequence green at 390 (sign-out, cookies removed, a direct sign-in; nothing of the first account in the page text or source, no `pintar:isian:` entry after the second account's first Studio page); plants red first. And the one-line walk on THIS sha (8ebac636, Run validity ACCEPTED): the impact line EN and ID at counts 1, 3, 4 and 12 on the kunci page and the request panel, 3 widths, 15 assertions green, head SAME at start and end.
- **Daisy:** her pre-check of this candidate SAMA 11/11 (Bob); her final is Bob's condition.

## Named gap (not a pass)
**«Pindahkan» (the release move) and its blank-reason refusal were NOT walked in a browser:** no loaded world has a movable release, and Z-UX's harness could not press the one enabled form. Evidence instead: S1-A02 runs the real move action with every refusal code the form can say and a canary; S1-F02 shows its reason has no pre-check; S1-F01 its closed field name (`release`); S1-F03 renders the same TeksStudio and PilihStudio components Z-UX walked on four other forms. I accept it as a named gap on that evidence. Carried as the FIRST item of S2a's walk, with a synthetic movable-release fixture on the evidence branch.

## Carried, recorded here, none in S1
1. The first press of a KonfirmasiBahaya form with required fields calls the browser's validation, so a refusal there (library withdrawal «Tarik dari peredaran») is the browser's bubble, not PINTAR's announced line: pre-existing; S2a's shared layer stops it for a noValidate form.
2. Without script, the second refusal of the same form was not repeated on bff1dcf4 (only the first, on a921bc1a: line and mark drawn); the real-component test (a DOM library would be a NEW dependency: my review first, none assumed) is decided with S2a's shared wrapper.
3. The log inventory: 22 sites outside Studio log `.message` (aktivasi first, then konfigurasi, mengajar, lapor, lib): one unit, the same helper, one app-wide static test.
4. Carry item 19: on a real database failure of the report close, `galat.action_failed` says «sampaikan kode rujukan» and draws no reference code (pre-existing).
5. Z-UX's two red rows per language in fz-kunci and the «Ubah» locator are his criteria, not Studio defects.
6. The recovery, KB-A, policy 7 and S2a step-0 items are separate records.

## Merge conditions
Bob merges sha-pinned to fd1260d2 after a fresh check that the head and main (c09c6eb9) have not moved, and on Daisy's final. Main's push ci on the merge commit is read by me from the API and closes S1 (no S8); the carried items stay open as listed. Production is the owner's.

## Closure (16 Dec 13:55Z): S1 is CLOSED, no S8
Bob merged PR #93 pinned to fd1260d2 as 1dbd41446fda5f3ae06c3835bcdf9bf6755ad1aa (merged_at 12:53:39Z; fd1260d2 is an ancestor of main, checked). Main's push ci on that commit: run 49801264461, attempt 1, head_sha 1dbd4144, conclusion **success**, completed 13:43:31Z, 19 of 19 jobs success, selftest 13:12:22Z to 13:43:25Z, verdict success 13:43:30Z; read by me from the API at 13:55Z. No migration, so no staging step. The named gap and the carried items above stay open as listed.
