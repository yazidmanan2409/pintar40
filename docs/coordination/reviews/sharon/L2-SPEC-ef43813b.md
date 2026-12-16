# L2 · spec for the builder (read before S2a merges) · main ef43813b · Sharon

Given 23:30Z, 16 Dec 2026 (clock read). Basis: L2-ANALYSIS-ef43813b.md (corrected: its [tugas] finding is withdrawn). No migration, no words, no screens; red first for every test.

## What changes
1. **src/lib/assessment-engine/index.ts, `call()` (line ~65): the thrown message is CLOSED.** Keep the database's message only when it IS one of the contract tokens the app reads: PINTAR_DIHENTIKAN, PINTAR_PEMELIHARAAN, or a message containing PASSED_IN_FORCE (then the message becomes exactly PASSED_IN_FORCE). Otherwise the message is `<fn> failed`. Code and detail stay as now. One list of tokens, in one exported constant, beside the contract it serves (pemeliharaan-kontrak.ts is the reader; keep one authority: the list lives in ONE of the two files and the other imports it).
2. **src/app/belajar/actions.ts lines ~211 and ~214:** read the code, the detail or the closed message (the tokens), as now but through the shared constant; no other prose is read.
3. **mulaiAsesmen:** validate `penugasan` before the call (uuid shape AND one of the caller's own assignments, as tugasSaya does); a value that fails goes back to `kembali` without a call and without a throw.
4. **selftest/l1-log.test.ts:** the allow-list `PENGECUALIAN` becomes EMPTY ({}), the equality test is restated to expect {}, the engine-line presence check is removed (the line no longer throws a message); L1-N01 stays red if the engine line returns.

## Tests (ids for the builder to choose; each red first)
- **executed, call():** a stub client returns an error whose message, details and hint carry a canary and a typed-looking string, code XX000: the thrown error's message contains no canary and reads «<fn> failed»; its code and detail are intact. With message PINTAR_DIHENTIKAN (code PT503) and PINTAR_PEMELIHARAAN: the message arrives and galatPemeliharaan answers EMERGENCY / PLANNED. With a message containing PASSED_IN_FORCE: the message is exactly PASSED_IN_FORCE.
- **executed, mulaiAsesmen:** a canary as penugasan: no RPC call, no thrown error, no log line carrying it, a redirect to kembali; the same with a valid own assignment still calls start once.
- **static:** L1-N01's allow-list is {}; every page under src/app/belajar/[tugas]/ that calls an engine function with the segment calls tugasSaya first (a guard on the guard: today true by reading; make it a test).
- **plants:** the message put back in call(); the allow-list entry put back; the token list read from prose by a regex in a new file; the validation removed from mulaiAsesmen; each red.
- The restated tests (old, new, why) in the PR text. aturan.test.ts:204 names the engine's `if (error) throw new EngineError` shape: restate only if the shape changes; say so.

## Evidence (§4, my six conditions)
Static steps by name with the head, the static gate line, preflight:rpc, empty diffs (supabase, .github, src/lib/supabase, preflight.sh, ci.yml), the executed tests above, the complete pull_request ci on the exact sha, journeys dispatched from the branch. No S8 (no migration). Daisy and Z-UX not needed (no visible text); a Z-UX not-found check on the start button is optional.
