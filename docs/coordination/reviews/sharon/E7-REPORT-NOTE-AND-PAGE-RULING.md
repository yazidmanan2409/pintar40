# E7: the optional own-school note, and the page for the own school's admin: ruling (06:15Z)

Read: Daisy's revised ARE7-KATA (lane-daisy b40c8a5c) against my E7 pre-build binding (E5-E6-E7-MAPS-PREBUILD-REVIEW.md, E7 items 1 to 7).

## 1. The optional own-school-only note is acceptable. The closed reason is REQUIRED.
- The reason is one of the four closed codes (key looks wrong; more than one option right; no option right; question unclear), required, enforced by a database check, not by the form.
- The free note is optional, 0 to 300 characters, length-checked in the database as well. This is my binding item 3 («the free note is visible only to the reporter's own school») made concrete, and it is better than a required free text, which could only have been shown to the owner or dropped.
- Conditions, each tested red first:
  1. The note lives only in the INSTITUTION_SCOPED `key_reports` row. No owner-visible read, count, audit row, proposal, log line or error message ever carries it. For distributed content the owner's read returns the item, a count of reports and the four codes with counts, nothing else (no school, reporter or note; C-3).
  2. A teacher can name a student in a note, so a note of an anonymised reporter's school stays readable only to that school, and anonymising the reporter leaves no name in any owner-visible row.
  3. A plant that returns the note (or the reporting school) in the owner's read is seen.
  4. A report of owned content (the reporter's school is the owner) may show the note to that same school's admin; that is the same school, not a crossing.

## 2. Which page shows the own school's admin a report with its reporter and note: `/studio/tinjau`
Why there: it is the admin's one review queue (the corrections queue, AR-D's one «waiting» count already lives with it), so one place and one count, not a second one. The reports go in their own section there, fed by a definer read of `key_reports` scoped to the admin's institution (authorise first; the same empty answer for everyone else).

Conditions:
- The read must NOT go through the nine content tables. `/studio/tinjau` today reads `courses` directly for the school's own authoring, which is the receiver-read hazard (E4d). The new section must work for a RECEIVING school's admin, whose school owns none of the content.
- Z-UX's walk presses it as the admin of a RECEIVING school (the report visible with reporter and note) and as the owner's admin (counts only for distributed content), ID and EN at 1280/390/320; a teacher and a head of department see none.
- If a receiving admin cannot reach `/studio/tinjau` at all, the walk must say so and E7 comes back to me for another placement; it does not move to another page silently.
- Daisy words the section line once this page is named; nothing ships unworded, and any code the raise returns beyond not-allowed needs her true-cause line first.

All my other E7 bindings (who may raise, no oracle, duplicates and caps, record class and anonymised-person guard, audit, tests, staging BEFORE and AFTER, S8) stand unchanged.
