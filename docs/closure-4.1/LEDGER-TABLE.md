# Every finding of the audit ledger, one line each

For the closure record (`MATRIX.md`). Source: `docs/post-4.1/AUDIT-79-LEDGER.md`, all 909 lines read by Pete on 22 Dec. The ledger holds 170 ids: L-01 to L-165 without L-161, which it never uses (164), and six others.

**Where a line stands is not a verdict.** «Held» means a test or capture was named for it by reading (PT-01): nothing was run or walked, and no fix was undone to see a test fail. The statuses are those of the rows in `MATRIX.md`.

| Where it stands | Findings |
|---|---|
| Held by a test or capture (a reading) | 72 |
| Open: nothing showed it closed | 21 |
| Approved, in S4, not built | 14 |
| Exception accepted: after 4.1 | 12 |
| Right by reading, nothing holds it | 10 |
| Open: not built as approved | 10 |
| Cannot be told by reading | 6 |
| Placed in 4.5 | 6 |
| Closed by reading | 4 |
| Withdrawn | 3 |
| Open: a retired word still shown | 2 |
| A question, not a defect | 2 |
| Placed after 4.1 | 2 |
| Open: seen or not shown fixed | 1 |
| Exception accepted | 1 |
| Half in S4, half an accepted exception | 1 |
| Held in part; one part in S4 | 1 |
| No change | 1 |
| ~~Open: never decided~~ Decided 22 Dec: not yet built | 1 |
| **Total** | **170** |

| Finding | Where it stands | What holds it, or the decision | Ledger line |
|---|---|---|---|
| L-01 | Held by a test or capture (a reading) | `h1-tautan:51 H1-L01` | 40 |
| L-02 | Held by a test or capture (a reading) | `arb-masuk:237 L115-S01` | 41 |
| L-03 | Cannot be told by reading | the look named in «The other 131 ledger findings» | 42 |
| L-04 | Held by a test or capture (a reading) | `h1-posisi:80 H1-L04` | 43 |
| L-05 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 44 |
| L-06 | Open: not built as approved | C-78 | 45 |
| L-07 | Right by reading, nothing holds it | the capture cited predates the build; look at «Laporkan masalah» at 320 | 46 |
| L-08 | Cannot be told by reading | the look named in «The other 131 ledger findings» | 47 |
| L-09 | A question, not a defect | an H1 build record not on main; the answer is not written out | 48 |
| L-10 | A question, not a defect | an H1 build record not on main; the answer is not written out | 49 |
| L-11 | Cannot be told by reading | the look named in «The other 131 ledger findings» | 50 |
| L-12 | Cannot be told by reading | the look named in «The other 131 ledger findings» | 51 |
| L-13 | Open: nothing showed it closed | C-23 | 52 |
| L-14 | Right by reading, nothing holds it | the chapter left out of the count; the wording itself is ruled (C-79) | 53 |
| L-15 | Exception accepted: after 4.1 | owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» (S4-10) | 54 |
| L-16 | Held by a test or capture (a reading) | `ara:132 ARA-A01` | 55 |
| L-17 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 56 |
| L-18 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 57 |
| L-19 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 58 |
| L-20 | Open: not built as approved | C-80 | 59 |
| L-21 | Held by a test or capture (a reading) | `arc-kata:94 ARC-K01` | 60 |
| L-22 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 61 |
| L-23 | Held by a test or capture (a reading) | `arc-kata:94 ARC-K01` | 62 |
| L-24 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 63 |
| L-25 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 64 |
| L-26 | Placed in 4.5 | owner’s ruling 72; the ledger marks it phase-bound | 65 |
| L-27 | Placed in 4.5 | owner’s ruling 72; the ledger marks it phase-bound | 66 |
| L-28 | Placed in 4.5 | owner’s ruling 72; the ledger marks it phase-bound | 67 |
| L-29 | Placed in 4.5 | owner’s ruling 72; the ledger marks it phase-bound | 68 |
| L-30 | Placed in 4.5 | owner’s ruling 72; the ledger marks it phase-bound | 69 |
| L-31 | Held by a test or capture (a reading) | `d2r:462 D2R-L01` | 137 |
| L-32 | Half in S4, half an accepted exception | the words in S4-05; the link: owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» | 138 |
| L-33 | Open: a retired word still shown | C-56 | 139 |
| L-34 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 148 |
| L-35 | Placed in 4.5 | the reviewer, 24 Nov (ledger); it fails closed. Its causes L-38 and L-94 stay in 4.1 (C-74, C-28) | 154 |
| L-36 | Open: nothing showed it closed | C-24 | 160 |
| L-37 | Held by a test or capture (a reading) | `z-ux:194 Z-K04-01` | 161 |
| L-38 | Open: not built as approved | C-74 | 164 |
| L-39 | Right by reading, nothing holds it | the test holds the shared row, not that the Konfigurasi menu keeps using it | 172 |
| L-40 | Open: not built as approved | C-75 | 173 |
| L-41 | Held by a test or capture (a reading) | `h1-keluar:32 H1-K03` | 174 |
| L-42 | Held by a test or capture (a reading) | `capture 49201880 s4led-ledger 05` | 175 |
| L-43 | Open: not built as approved | C-81 | 181 |
| L-44 | Held by a test or capture (a reading) | `ara:117 ARA-A01` | 189 |
| L-45 | Held by a test or capture (a reading) | `ard-menunggu-app:205 ARD-A04` | 190 |
| L-46 | Held by a test or capture (a reading) | `arc-c3:188 ARC-C302` | 191 |
| L-47 | Right by reading, nothing holds it | the test holds the words and the formatter, not that the home passes them | 192 |
| L-48 | Held by a test or capture (a reading) | `arc-kata:190 ARC-K02` | 193 |
| L-49 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 194 |
| L-50 | Held by a test or capture (a reading) | `h1-hasil:31 H1-L50` | 195 |
| L-51 | Held by a test or capture (a reading) | `h1-posisi:106 H1-L51` | 196 |
| L-52 | Cannot be told by reading | the look named in «The other 131 ledger findings» | 197 |
| L-53 | Right by reading, nothing holds it | the border is held, the «ID / EN» half is not | 198 |
| L-54 | Held by a test or capture (a reading) | `arc-c2:82 ARC-C201` | 206 |
| L-55 | Held by a test or capture (a reading) | `arc-c2:246 ARC-C204` | 207 |
| L-56 | Held by a test or capture (a reading) | `arc-c3:174 ARC-C302` | 208 |
| L-57 | Held by a test or capture (a reading) | `arc-c2:151 ARC-C202` | 209 |
| L-58 | Held by a test or capture (a reading) | `ard-menunggu-app:213 ARD-A04` | 210 |
| L-59 | Held by a test or capture (a reading) | ARC-C503; the drop of «Sudah kuat» is ruled (C-82) | 211 |
| L-60 | Exception accepted | C-25; owner, 22 Dec: «accept the first as an exception» | 212 |
| L-61 | Held by a test or capture (a reading) | `arc-kata:190 ARC-K02` | 213 |
| L-62 | No change | the words owner proposed no change (ledger) | 214 |
| L-63 | Held by a test or capture (a reading) | `arc-c4:194 ARC-C404` | 222 |
| L-64 | Held by a test or capture (a reading) | `arc-c3:181 ARC-C302` | 223 |
| L-65 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 224 |
| L-66 | Held by a test or capture (a reading) | `ara:453 ARA-A01` | 230 |
| L-67 | Held by a test or capture (a reading) | `ci1:149 CI1-S02` | 238 |
| L-68 | Held by a test or capture (a reading) | `ara:48 ARA-K01` | 245 |
| L-69 | Held by a test or capture (a reading) | `ard-menunggu-app:217 ARD-A04` | 246 |
| L-70 | Held by a test or capture (a reading) | `ara:54 ARA-K01` | 247 |
| L-71 | Held by a test or capture (a reading) | `e7-app:53 E7-A01` | 248 |
| L-72 | Exception accepted: after 4.1 | owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» (S4-10) | 249 |
| L-73 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 250 |
| L-74 | Open: a retired word still shown | C-56 | 251 |
| L-75 | Closed by reading | withdrawn as designed after CI-2 (ledger line 321); the neutral line stands | 259 |
| L-76 | Held by a test or capture (a reading) | `arb-masuk:105 L76-S01` | 260 |
| L-77 | Held by a test or capture (a reading) | `m1-form:68 M1-F01` | 261 |
| L-78 | Held by a test or capture (a reading) | `ci2:791 CI2-Z01` | 267 |
| L-79 | Open: nothing showed it closed | C-26 | 275 |
| L-80 | Withdrawn | an artefact of the test world (ledger line 374) | 276 |
| L-81 | Open: nothing showed it closed | C-27 | 277 |
| L-82 | Held by a test or capture (a reading) | `ara:43 ARA-K01` | 278 |
| L-83 | Held by a test or capture (a reading) | `ard-menunggu-app:280 ARD-A07 (source)` | 294 |
| L-84 | Held by a test or capture (a reading) | `s1-terima:31 S1-A01` | 295 |
| L-85 | Exception accepted: after 4.1 | owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» (S4-10) | 296 |
| L-86 | Held by a test or capture (a reading) | `ara:87 ARA-A01` | 305 |
| L-87 | Held by a test or capture (a reading) | `h1-posisi:57 H1-L87` | 306 |
| L-88 | Held in part; one part in S4 | L-88a S2A-S01; L-88c M1-F01; L-88b S4-04 (not built) | 314 |
| L-89 | Open: not built as approved | C-76 | 315 |
| L-90 | Held by a test or capture (a reading) | `s2a-struktur:32 S2A-S01` | 316 |
| L-91 | Held by a test or capture (a reading) | S2A-S01 (Option A: the name field selects its text; reads the source) | 317 |
| L-92 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 318 |
| L-93 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 319 |
| L-94 | Open: nothing showed it closed | C-28 | 329 |
| L-95 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 330 |
| L-96 | Open: nothing showed it closed | C-29 | 331 |
| L-97 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 332 |
| L-98 | Approved, in S4, not built | S4-07 (spec §I2) | 333 |
| L-99 | Held by a test or capture (a reading) | `arb-l99:25 L99-S01` | 334 |
| L-100 | Approved, in S4, not built | S4-05 (spec §G, the approved fixes) | 335 |
| L-101 | Open: nothing showed it closed | C-30 | 336 |
| L-102 | Open: nothing showed it closed | C-31 | 353 |
| L-103 | Held by a test or capture (a reading) | `ara:149 ARA-A01` | 354 |
| L-104 | Closed by reading | «Audit 79 findings»: found closed; nothing run | 371 |
| L-105 | Held by a test or capture (a reading) | `ci1b:205 CI1B-A01` | 393 |
| L-106 | Held by a test or capture (a reading) | `ara:316 ARA-A01` | 399 |
| L-107 | Closed by reading | «Audit 79 findings»: found closed; nothing run | 400 |
| L-108 | Held by a test or capture (a reading) | `ara:87 ARA-A01` | 401 |
| L-109 | Held by a test or capture (a reading) | `ara:87 ARA-A01` | 402 |
| L-110 | Open: seen or not shown fixed | C-51, H1-01 | 403 |
| L-111 | Cannot be told by reading | the look named in «The other 131 ledger findings» | 404 |
| L-112 | Held by a test or capture (a reading) | `arb:57 ARB-L112-S01` | 415 |
| L-113 | Held by a test or capture (a reading) | `arb-masuk:293 L113-A01` | 416 |
| L-114 | Held by a test or capture (a reading) | `arb:57 ARB-L112-S01 (source)` | 428 |
| L-115 | Open: not built as approved | C-83 | 429 |
| L-116 | Held by a test or capture (a reading) | `arb-masuk:242 L116-S01` | 430 |
| L-117 | Held by a test or capture (a reading) | `arb-masuk:176 L117-S01 (source)` | 431 |
| L-118 | Held by a test or capture (a reading) | `arc-c4:258 ARC-C407` | 445 |
| L-119 | Held by a test or capture (a reading) | `arc-c4:227 ARC-C406` | 446 |
| L-120 | Held by a test or capture (a reading) | `f1-bentuk:189 F1-B02` | 447 |
| L-121 | Open: not built as approved | C-84 | 448 |
| L-122 | Open: nothing showed it closed | C-32 | 449 |
| L-123 | Open: nothing showed it closed | C-33 | 450 |
| L-124 | Closed by reading | test E2A; nothing run | 465 |
| L-125 | Held by a test or capture (a reading) | `s1-hak:37 S1-R01` | 466 |
| L-126 | Held by a test or capture (a reading) | `arb-l126:147 L126-D01` | 467 |
| L-127 | Held by a test or capture (a reading) | `arb-l127:183 L127-D02` | 495 |
| L-128 | Open: nothing showed it closed | C-34 | 496 |
| L-129 | Open: nothing showed it closed | C-35 | 497 |
| L-130 | Right by reading, nothing holds it | nothing asserts the shared form’s own setting that stops the browser’s bubble | 498 |
| L-131 | Held by a test or capture (a reading) | `arb-l142-layar:142 L142-S04 (source)` | 499 |
| L-132 | Open: not built as approved | C-85 | 500 |
| L-133 | Open: nothing showed it closed | C-36 | 501 |
| L-134 | Held by a test or capture (a reading) | `arb-l134-layar:36 L134-S01` | 535 |
| L-135 | Right by reading, nothing holds it | the cited test says it does not check hard-coded words | 550 |
| L-136 | Right by reading, nothing holds it | as L-135 | 551 |
| L-137 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 552 |
| L-138 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 553 |
| L-139 | Exception accepted: after 4.1 | owner, 22 Dec (S4 spec §I): «Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.» | 554 |
| L-140 | Right by reading, nothing holds it | as L-135 | 555 |
| L-141 | Open: nothing showed it closed | C-37 | 573 |
| L-142 | Held by a test or capture (a reading) | `arb-l142:129 L142-S01 (source)` | 588 |
| L-143 | Open: nothing showed it closed | C-38 | 608 |
| L-144 | Open: nothing showed it closed | C-39 | 621 |
| L-145 | Open: nothing showed it closed | C-40 | 673 |
| L-146 | Exception accepted: after 4.1 | owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» (S4-10) | 674 |
| L-147 | Held by a test or capture (a reading) | `arb-masuk:69 L147-S01` | 675 |
| L-148 | Open: nothing showed it closed | C-41 | 691 |
| L-149 | Withdrawn | not a finding, settled by a walk (ledger line 753) | 692 |
| L-150 | Right by reading, nothing holds it | as L-130 | 693 |
| L-151 | Held by a test or capture (a reading) | `arb-l151:158 L151-D03` | 694 |
| L-152 | Open: not built as approved | C-77 | 716 |
| L-153 | Approved, in S4, not built | S4-08 (spec §I1) | 717 |
| L-154 | Held by a test or capture (a reading) | `arb-l155-layar:91 L155-S04 (source)` | 757 |
| L-155 | Held by a test or capture (a reading) | `arb-l155:157 L155-D02` | 771 |
| L-156 | Open: nothing showed it closed | C-24 | 799 |
| L-157 | Open: nothing showed it closed | C-42 | 800 |
| L-158 | Open: nothing showed it closed | C-43 | 835 |
| L-159 | Exception accepted: after 4.1 | owner, 22 Dec: «defer the small-phone tour card until after 4.1» | 836 |
| L-160 | Held by a test or capture (a reading) | `arb-masuk:271 L160-S01 (source)` | 837 |
| L-162 | Withdrawn | an artefact of the test world (ledger line 883) | 877 |
| L-163 | Held by a test or capture (a reading) | ARC-C411, ARC-C412 | 885 |
| L-164 | Held by a test or capture (a reading) | ARC-C304, ARC-C305, ARC-C309 (the screen half; the database’s grace stays by design) | 892 |
| L-165 | Held by a test or capture (a reading) | ARC-C313 | 903 |
| P-142-1 | Held by a test or capture (a reading) | P142-S01, P142-A01 | 855 |
| P-142-2 | Placed after 4.1 | Low; the ledger’s placement, 30 Nov (no owner decision quoted) | 857 |
| P-151-1 | Held by a test or capture (a reading) | W1-R01 | 854 |
| P-API-1 | ~~Placed after 4.1~~ Placed before the first real school (owner, 23 Dec) | the reviewer’s item; detail held in a restricted location | 862 |
| T-F22-K06 | Held by a test or capture (a reading) | ARC-T01 | 871 |
| T-LOCAL-ZERO | Decided 22 Dec: not yet built | ~~Open: never decided. «To decide (Bob, after AR-C)»: no decision found. By reading, a local run with 0 passed and only justified skips still ends GREEN (`selftest/run.ts:1838`; on a whole run `selftest/floor.ts:28` passes a runner whose tests were all skipped)~~ **Decided (the Chief Architect, 22 Dec, late; theirs since AR-C):** a run in which no test passed is never green: it says «NOTHING RUN» and ends as a failure, targeted or whole, local or CI; a run with justified skips says how many were not run beside its result. Before 4.1 closes, its own small commit with the workflow floors (Second Eye builds, the reviewer reviews), red first with the ledger’s case. Row TL-01 | 865 |

## The re-reading’s «not claimed closed», by id

`MATRIX.md` gave this group as a count, 36, with no list behind it. By id it is **37**: L-01 to L-160 (160), less the 28 «nothing showed closed», less the 65, 10, 13 and 7 of the re-reading. Which one the count missed cannot be told (PT-10). L-91 is among them; nothing named it until this table.

| Where it stands | Count | Findings |
|---|---|---|
| Approved, in S4, not built | 14 | L-17, L-18, L-19, L-22, L-24, L-25, L-34, L-49, L-65, L-92, L-93, L-98, L-100, L-153 |
| Exception accepted: after 4.1 | 11 | L-05, L-15, L-72, L-73, L-85, L-95, L-97, L-137, L-138, L-139, L-146 |
| Placed in 4.5 | 6 | L-26, L-27, L-28, L-29, L-30, L-35 |
| Withdrawn | 2 | L-80, L-149 |
| Half in S4, half an accepted exception | 1 | L-32 |
| No change | 1 | L-62 |
| Held in part; one part in S4 | 1 | L-88 |
| Held by a test or capture (a reading) | 1 | L-91 |
