# E4a: words for Studio's button on the shared «may do / why not» read (Daisy, 7 Dec 2026)

**For:** Second Eye (build), Bob copied. **Status:** words complete. **New text: none.**

**Facts (read on main, `src/lib/hle.ts`, `galat-kontrak.ts`, AUDIT-79-COMMON-CAUSES §3b):** Studio has one of the 9 buttons: `studio/paket/[course]/page.tsx:742`, «Pindahkan» (`move_learning_assignment_release`). Its two refusal codes are `RELEASE_MOVE_STARTED` and `RELEASE_MOVE_NO_CYCLE_DEFINITION`, and both already have a true-cause line:

| Code | Key (exists, unchanged) |
|---|---|
| RELEASE_MOVE_STARTED | `studio.terbitan.kode.release_move_started` |
| RELEASE_MOVE_NO_CYCLE_DEFINITION | `studio.terbitan.kode.release_move_no_cycle_definition` |

**Rules for the build:**
1. **The line that explains a disabled button is the same key the press-time refusal shows.** One code, one line, wherever it is drawn (E3's read and the RPC refusal agree; Sol's qualification stands: the database still decides at press time).
2. A disabled «Pindahkan» always has its line visible beside it, not only in a tooltip. Started assignment: the line sits with that assignment's row. Target without the tests: it sits under the target choice.
3. No generic line («Anda tidak dapat…») when the code is known. A code E3's read returns that has no line here is a gap: send it to me and I word it before it ships.
4. Nothing else on the page changes in words. Existing keys `studio.paket.pindah.*` stay.

**Check:** `periksa-kata` with `alat/are4a-harapan.json` is SAMA 2 on main already; it pins the two strings against drift. It is not a red-first unit: a build that rewords either string turns it BEDA.
**Walk (Z-UX):** a started assignment and a target with no Initial Mapping or Mastery Check, each at 1280, 390, 320, ID and EN: the button disabled, the right line visible; pressing is not possible. Press-time (a stale page): the same line, named.

## E4a rebuild on 0d974233: the target refusals (10 Dec)

The rebuilt move refuses a target that is not published (PR060 / `RELEASE_MOVE_TARGET_NOT_PUBLISHED`), not in the line, or no longer distributed to the school. The screen never offers such a target, so a person meets the refusal only on a page that went stale (a release unpublished, or a distribution withdrawn, after the page loaded). Today all three fall to `ACTION_FAILED`: «Ada kendala di PINTAR…», which names a fault of PINTAR that did not happen. One neutral line, true for all three and naming no owner fact:

| Key | ID | EN |
|---|---|---|
| `studio.terbitan.kode.release_move_target_unavailable` | Terbitan tujuan ini sudah tidak dapat dipilih untuk kelas ini. Muat ulang halaman untuk melihat pilihan yang ada sekarang. | This release can no longer be chosen for this class. Reload the page to see the choices available now. |

The three refusals need ONE detail code the screen maps (`RELEASE_MOVE_TARGET_UNAVAILABLE`, added to `KODE_PINDAH`); `NOT_PUBLISHED` alone would leave the other two on the false line. `alat/are4a-harapan.json` carries it (BELUM 1 on 0d974233).
