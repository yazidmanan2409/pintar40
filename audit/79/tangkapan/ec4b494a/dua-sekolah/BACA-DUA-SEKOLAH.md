# Two-school world (Bob, 05:07Z) and E3a item (5) check: built and proven on main ec4b494a (not an acceptance run)

World (product calls; audit/dunia/fiksasi/dua-sekolah.sql + dua-sekolah-koreksi.sql; dunia.bab gains "tanpa_kelas"):
- The product cannot let a school distribute to another school (grant_release_distribution: only a PLATFORM_CANONICAL release is distributable,
  OD-4). So PINTAR Kurikulum Nasional authors/reviews/publishes one chapter and grants it to SMP Sintetis Rajawali (A) and SMP Sintetis Merpati (B).
- Each school: admin, head of department, teacher, two learners; its own pass mark (set_school_pass_mark); assign_release to 8A and 8B; 8A's
  learner sits (STARTED), 8B nobody (NOT STARTED). The correction (ajukan by kanon.admin, tegaskan by kanon.kaprodi) leaves both 8A on R1 and
  moves both 8B to R2 (read from the DB, not asserted by the fixture).
Finding (for E3a and later cross-school batches): the «Koreksi» section is drawn only for CAN_ASSIGN_LEARNING in the course's OWN institution
(the canonical tenant), and the canonical tenant cannot read the schools' assignments, so on distributed content NO persona is offered it
(sonde/: owner, both admins, both heads, a learner, both courses of the line: 0 forms). Item (5) is therefore a must-not walk.
Check ar-e3a-ds.mjs: plant «bocor» (the other school's class with a readiness line written into the page) turns all 12 judged checks red;
PRE green. Heads of department land on the role chooser «/» (stated limit). Ready to run on the frozen E3a sha.
