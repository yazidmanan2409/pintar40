# E4a: may a head of department move a class? Ruling (A), 04:58Z

**Ruling (A): the head of department MAY move a class, exactly as the capability matrix says. My walk condition «the head sees none» is withdrawn.**

Why. The condition (E3a item 5, carried into E4a) was an assumption from the screen, not an authorisation decision. I read it back from the database:
- `role_capabilities` in `foundation_base` gives CAN_ASSIGN_LEARNING to the head of department (and to the educator).
- `move_learning_assignment_release` authorises `can_in_institution('CAN_ASSIGN_LEARNING', a.institution_id)`; its registry row says «STAFF, audited release move; CAN_ASSIGN_LEARNING».
- `release_move_options` and `release_move_readiness` ask that same capability. A read that serves an act asks the same authority as the act (my E3a rule), so the form and the act agree.
- A page-only hide would contradict the database; a role exclusion would be a platform-wide change to who may move a class, which is the owner's scope question and was never asked for.

Amended walk condition (replaces the head-sees-none line; the rest of my four conditions stand):
- A head of department (with the page reached) sees the form exactly as the receiving admin does, for a class of its own school.
- Must-nots that stay and are walked or probed: a learner sees none; an admin or head of ANOTHER school gets the same empty answer from `release_move_options` and sees none; a person in the school with no CAN_ASSIGN_LEARNING sees none; no owner or other-school name appears for anyone; the receiver still reads zero rows of the owner's content tables.
- Database test: the head's answer equals the admin's answer for the same assignment (a head of the same school), and a head of another school gets the empty answer.
