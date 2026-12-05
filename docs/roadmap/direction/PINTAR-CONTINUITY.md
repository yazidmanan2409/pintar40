# PINTAR Continuity: proposed direction

**Date:** 5 December 2026 (WIB)  
**Status:** owner direction, following an independent review with Sol. **A proposal for planning, not an approved requirement.**
- No change to 4.1, no immediate implementation and no development expenditure is authorised.
- It is presented at the 4.5 planning gate.
- Changes to established assessment policy or authentication boundaries need separate consideration and approval.

**Starting point:** Bob's read-only assessment of 5 Dec, below. Today PINTAR has:
- takeover started from the receiving device only;
- assessment recovery under A3, staging 290;
- no handover, QR code or manual code.

**PINTAR should be continuous, not device-bound. The user changes devices. Their work continues.**

## 1. Three complementary capabilities, one platform capability

- **Continuation and takeover:** resume saved work from another authenticated device.
- **Handover:** deliberately transfer an active activity from the originating device to another device.
- **Recovery:** continue after an interruption, session expiry or device failure, under the applicable safeguards.

Retain the existing assessment recovery architecture (A3) and build on it.

## 2. Ordinary continuity

- **No extra authentication.** When the same user is already securely authenticated on both devices, ordinary continuation needs no further sign-in just because the device changed.
- **«Lanjutkan pekerjaan».** The preferred experience shows relevant recent work. Example: «Operasi Bilangan Pecahan · Content Studio · Kelas V · Terakhir disimpan hari ini, 14.35. Lanjutkan →». No QR code or manual code is needed to resume one's own saved work.
- **Deliberate handover of one activity:**
  - desktop → mobile: a QR code or a short manual code;
  - mobile → desktop: a manual code, with QR where practical;
  - desktop → desktop and mobile → mobile: equivalent mechanisms.

  Do not assume a desktop has a camera.
- **What handover carries.** It transfers application context, never credentials or access rights. Authentication, permissions, session security and sensitive-action verification still apply.

## 3. Preserve the user's work

Consider a unified approach to:
- reliable automatic saving;
- clear saved and unsaved indicators;
- recoverable drafts;
- lesson and reading progress;
- video and audio playback position;
- Studio content drafts and Report Studio compositions;
- relevant navigation and application context;
- conflict detection when editing from several devices;
- honest confirmation of what was preserved.

**Never represent unsaved work as transferred.**

## 4. Activity-appropriate safeguards

| Activity | Proposed behaviour |
|---|---|
| Reading lessons | Resume freely under current permissions |
| Watching materials | Resume from the preserved playback position |
| Viewing reports | Restore relevant context under current permissions |
| Editing content | Preserve drafts; prevent conflicting writes |
| Designing reports | Preserve the saved composition |
| Non-certifying assessments | Keep the existing one-writer and recovery rules |
| Certifying assessments | Keep teacher-authorised recovery and integrity safeguards |
| Financial activities | Transaction-specific safeguards in 5.5 |

**No universal automatic lock** of the originating device. Behaviour follows the security context (shared or personal computer) and the activity.

## 5. Security without unnecessary friction

- **Unchanged:** teacher approval for certifying-assessment recovery stays mandatory.
- **Removed friction:**
  - no repeated manual refreshing to learn whether approval arrived;
  - teachers are informed of pending requests;
  - learners automatically receive the updated continuation state;
  - originating devices are told promptly and truthfully when writing authority changes.
- **Accountability:** recorded reasons and audit evidence remain intact.

## 6. Proposed increments (planning only)

| Version | Direction |
|---|---|
| 4.1 | Preserve accepted functionality and assessment recovery |
| 4.5 A | Reusable saved-work continuation, progress preservation, application context restoration |
| 4.5 B | Deliberate handover, device-transfer mechanisms, recovery experience refinements |
| 5.0 | Reuse in Content Studio, Report Studio and PINTAR Karya |
| 5.5 | Continuity with commercial and financial safeguards |
| 6.0 | Explore contextual assistance for resuming unfinished work |

## 7. Principles and roles

**Principles:**
- KISS; reuse existing capabilities;
- one authoritative interpretation of each state;
- institutional and confidentiality boundaries preserved;
- no unnecessary authentication, infrastructure or behavioural tracking;
- consistent, device-appropriate experiences;
- evidence-driven, with complete human journey verification.

**Roles:**
- **Daisy and Pete:** fit continuity into the design grammar and the First Experience philosophy.
- **Sharon:** independently assesses security, session ownership, privacy and assessment integrity.
- **Second Eye:** proposes the simplest reusable implementation.
- **Bob:** reconciles with D-125, O41-9 and the roadmap, avoiding duplicate requirements.

**Expected at the 4.5 gate:**
1. capabilities to retain and reuse;
2. genuinely missing capabilities;
3. the shared architecture;
4. journeys and security boundaries;
5. increments;
6. dependencies, risks and acceptance criteria;
7. simplifications.

## 8. Bob's preliminary notes for that gate (5 Dec; not decisions)

**Reconciliation:**
- **D-125 (7 Oct; Dr Gladys's request):** this direction absorbs D-125's ordinary handoff, so it is not kept as a separate requirement. D-125 asked for automatic locking of device A; §4 here replaces that with context-dependent behaviour.
- **O41-9:** Exam Mode and device binding stay deferred (4.2, now within 4.5) and separate. Continuity must never weaken them.
- **Roadmap:** a new 4.5 item, subject to the owner's rule to protect 4.5 from scope expansion.

**Assumptions to test:**
1. **Is deliberate handover (4.5 B) needed once «Lanjutkan pekerjaan» exists?**
   - With both devices already signed in, the receiving device can show "the activity you just had open elsewhere" without any code.
   - A QR or manual code mainly helps a receiving device that is not signed in, and then it would carry authentication, which §2 excludes.
   - Recommendation to examine: build 4.5 A first, and let observed use decide whether 4.5 B adds enough to justify new mechanisms.
2. **Playback position on the server is new per-person data.** Keep only the latest position per item, overwritten, with no history, so it cannot become behavioural tracking. Sharon to assess.
3. **Waiting without refreshing need not mean new infrastructure.**
   - Modest polling while the waiting screen is open is likely enough, with a check when the page regains focus.
   - The teacher's notice can reuse the planned «Yang menunggu» summary (AR-D's menunggu_saya, kind C).
   - The 4.1 decision "no push is added" was a build choice, not assessment policy.
4. **The largest remaining friction is a policy question, not a mechanism.** Under D-2, an Uji Penguasaan needs the teacher even when the learner signs in again on the same device. Any change to that needs separate owner approval. It is listed for the gate, not proposed here.
5. **One shared "saved / not yet saved" indicator** across the player, Studio and Report Studio is the simplest guard against over-claiming preservation, and the main reusable piece.
