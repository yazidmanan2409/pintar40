# E2a probe, red first on main 130766d5 (not an acceptance run)

Probe: audit/79/e2a-sonde/e2a-sonde.sql (run and judged by e2a-sonde.sh), world: audit world + ard2-kisi + e2a-kisi (a draft package whose rationale says «Jawaban ini salah.»: an ERROR finding once the checks run).
It never goes through the screen: it calls the product's own functions and the data API as the signed-in persons (author w18.guru, reviewer w18.kaprodi, admin w14.admin). Local stack only; every block is rolled back.
Result on main: 5 RED, 4 green.
RED (the database does not enforce the content check):
- E2A-1: mark VALIDATED with NO check run at all: ACCEPTED (direct langkah_konten as the author)
- E2A-2: mark VALIDATED with an open ERROR finding: ACCEPTED
- E2A-3: the data API: `update courses set status = 'VALIDATED'` as the author changes 1 row (a fourth path, no RPC)
- E2A-4: mark after the author's attempt to clear the finding: ACCEPTED (the attempt itself changed 0 rows, see below)
- E2A-5: approve (IN_REVIEW to APPROVED) with an open ERROR: ACCEPTED (the HIGH test for approve; the screen's action refuses, the database does not)
GREEN, must stay:
- E2A-6/7: the author cannot acknowledge or downgrade their own ERROR finding through the data API (0 rows: the update policy needs CAN_REVIEW). So E2b (an author clearing their own finding) is not reachable for an author who lacks CAN_REVIEW; a person holding both capabilities is not in the world.
- E2A-8: freeze_release refuses an open ERROR (RELEASE_NOT_READY, READINESS_TEXT_ERROR): the release side holds; E2A-9: publish_release is refused (the release is not FROZEN).
So Sharon's HIGH contingency is met at the MARK and at APPROVE (both skip the re-check at the database), and on the fourth path (a direct UPDATE of courses.status). Publish is protected through freeze's readiness gate.
After E2a these must read REFUSED (or change nothing); the walk of the Studio approval screen's refusal screens follows on the frozen sha, with Daisy's words.
