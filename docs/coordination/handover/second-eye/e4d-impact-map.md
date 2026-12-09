# E4d impact map: every school-staff read of content tables, and what a RECEIVING school gets

Read from origin/main (4dc70b3c), by code and by the live SELECT policies (pg_policies on the local stack, read-only). A reading is a hypothesis until walked: Z-UX probes the "empty" rows below.

## The rule underneath (one authority)
Every content table is read by the SAME policy: `can_in_institution('CAN_DRAFT', institution_id)`, where institution_id is the OWNER's.
courses, modules, lessons, items, item_options, learning_objectives, plp_releases, assessment_definitions, misconception_taxonomy.
(course_revision_notes: CAN_DRAFT or CAN_ASSIGN_LEARNING of the owner. content_review_outcomes: CAN_DRAFT or CAN_REVIEW of the owner. assessment_definition_bounds: any signed-in person, no content in it. release_distributions: any member of the consuming school.)
So a school that only RECEIVES a release reads ZERO rows of it directly. Everything below follows from that.

## A. Mengajar (teacher screens, src/lib/pengajar.ts and src/app/mengajar)
| Read | Screen / action | Distributed content | Verdict |
|---|---|---|---|
| terbitan(): plp_releases + course:courses(title, subject), institution = the school | Langkah, class page, Siapkan | school's own: read. Distributed: NOT in this read; added from rpc distributed_releases (title, version) | has its narrow read |
| garisSekolah(): courses of the school (line roots) | Siapkan | own school only (teachers hold CAN_DRAFT in their own school); distributed courses never in it | correct as is (own lines only) |
| penugasan / penugasanKelas: learning_assignments + course:courses(title) | class page, Uji Cepat, Siapkan | embedded title is null for distributed; filled from distributed_releases, then judul_materi_kelas | has its narrow read |
| isiTerbitan(): modules, lessons, assessment_definitions | Siapkan (what the release carries) | `asal = PINTAR` goes to distributed_release_outline and distributed_release_instruments | has its narrow read |
| instrumen(): assessment_definitions | Siapkan | same, via distributed_release_instruments | has its narrow read |
| **bab(courseId): modules of a course** | **Uji Cepat chapter picker** (`ajar.bab` over the class's ACTIVE assignments' courses) | **EMPTY for distributed: the picker lists no chapter, so the page has nothing to test** | **NEEDS a narrow read: this is E4d, class_chapters(p_class)** |
| soalUjiCepat(): rpc quick_assessment_choices(p_node, p_module) | Uji Cepat questions | a rpc (definer), but it is asked a module id the page could not list, so unreachable today | check after E4d: that it answers for a distributed module |
| bahanUlang(): courses title, modules + lessons(...) | Ulang (re-teach material) | own: read. PINTAR: falls back to distributed_release_outline (M6) | has its narrow read (walk it) |
| **satuHal(): courses(subject, stage, grade_label) for every course in play** | **Mengajar home «one thing»** | **rows absent for distributed courses, so `sidik()` is null: a distributed release is never suggested, and a class on distributed content never matches** | **comes up EMPTY, a gap (hypothesis; Z-UX to walk): needs subject/stage/grade through a narrow read, or an explicit decision that distributed content is not suggested** |
| ringkasKelas(): classes.subject, memberships | Mengajar home | not content tables | not affected |
| batasUjiCepat(): assessment_definition_bounds | Uji Cepat | any signed-in person | not affected |

## B. Studio, the non-owner parts (src/app/studio)
| Read | Screen | Distributed content | Verdict |
|---|---|---|---|
| kanonik/page.tsx: plp_releases PUBLISHED where institution in the reader's library ids; courses of those | Pustaka (the library admin) | the library OWNS them | owner part, fine |
| kanonik/page.tsx «Koreksi» (E4a rebuild) | receiver's corrections | no direct read: release_move_options (definer, authorises first) | built, narrow |
| paket/[course]/page.tsx: courses, plp_releases, notes, outcomes, lessons, items, objectives | package page | a receiver opening a distributed course gets nothing (every read is the owner's CAN_DRAFT) | owner screen; no receiver link should lead there (Z-UX probe: any link from a received release to /studio/paket/<course>) |
| pratinjau/[pelajaran]: lessons, learning_objectives | lesson preview | same: empty for a receiver | owner screen; same probe |
| page.tsx (Studio home), unggah, definisi, tinjau, bank, soal-actions, actions.ts:514 | own-school lists and actions | filtered to the reader's own school ids | owner screens |
| lib/soal-tinjauan.ts (modules, lessons, items, item_options, misconception_taxonomy) | package page's question review | only through paket/[course] | owner screen |

## C. Konfigurasi and Pimpinan
No `.from()` read of any content table in either (grep of src). Their numbers come from metric_evaluate and other definer reads. Nothing to sweep, but any content title they show must come through distributed_releases or judul_materi_kelas, as in A.

## D. What this means for E4d
- ONE confirmed gap on the Uji Cepat path: `bab()`. class_chapters(p_class), on E4a's pattern (authorise first: CAN_ASSIGN_LEARNING in the class's institution; the SAME empty answer for everyone else), returning only module id, ordinal, title for the class's ACTIVE assignments' releases.
- ONE probable gap outside Sharon's addendum: `satuHal()` (A, bold). I would rather she sees it now than after a walk finds it.
- Two things to probe, not to build: soalUjiCepat for a distributed module, and the owner-only studio links (B).
- Words: no new user-facing text is expected (a chapter has its own title).
