# Data model: tables and their foreign keys

**Generated, not drawn.** From `supabase/migrations/` on main `407c5eed`: **336 migration files, the latest `20270201100000_a_head_of_department_reports_a_wrong_key_within_their_own_department.sql`**. Generated 14 Dec 2026 by Pete with the script at the end of this page. **Orientation only: the migrations are the schema.** TO VERIFY: Second Eye (the method below is a static reading of the SQL, not a database).

## What this is, and what it is not

- It lists the **153 tables** created in `public` by the migrations and not later dropped, and **291 foreign-key relationships** between them (declared in `create table` or added with `alter table`), plus references to other schemas (the platform's `auth` schema: 6).
- **It misses** anything the SQL builds dynamically (inside `DO` blocks or `execute`), columns, views, functions, policies, grants and triggers. A table's rules live in its migration and in the grants and registry (E · Security §4).
- **To check it,** compare with `select table_name from information_schema.tables where table_schema='public'` on a migrated local database; any difference means the static reading missed something.
- The domain model and invariants it implements are specified in `docs/rebuild/02` and `03`; the reasons for its shape are in [DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md).

## The 35 most connected tables

Arrows point from the table that holds the key to the table it references. This is the connective core; the full list follows.

```mermaid
flowchart LR
  academic_periods --> institutions
  accounts --> persons
  ai_permintaan --> courses
  ai_permintaan --> institutions
  ai_permintaan --> lessons
  ai_permintaan --> persons
  assessment_assignments --> academic_periods
  assessment_assignments --> assessment_definitions
  assessment_assignments --> institutions
  assessment_assignments --> learning_assignments
  assessment_assignments --> org_nodes
  assessment_assignments --> persons
  assessment_assignments --> school_pass_marks
  assessment_definitions --> courses
  assessment_definitions --> institutions
  assessment_definitions --> modules
  assessment_definitions --> persons
  assessment_result_bases --> assessment_results
  assessment_result_bases --> assessment_sessions
  assessment_result_bases --> institutions
  assessment_result_bases --> key_corrections
  assessment_results --> assessment_sessions
  assessment_results --> institutions
  assessment_results --> persons
  assessment_sessions --> academic_periods
  assessment_sessions --> assessment_assignments
  assessment_sessions --> assessment_definitions
  assessment_sessions --> attempt_requests
  assessment_sessions --> enrollments
  assessment_sessions --> institutions
  assessment_sessions --> learning_assignments
  assessment_sessions --> org_nodes
  assessment_sessions --> persons
  assessment_sessions --> plp_releases
  attempt_requests --> assessment_assignments
  attempt_requests --> assessment_sessions
  attempt_requests --> institutions
  attempt_requests --> persons
  briefings --> generated_reports
  briefings --> institutions
  briefings --> metric_catalogue
  briefings --> org_nodes
  briefings --> persons
  briefings --> report_templates
  certificate_reviews --> assessment_results
  certificate_reviews --> assessment_sessions
  certificate_reviews --> certificates
  certificate_reviews --> institutions
  certificate_reviews --> key_corrections
  certificate_reviews --> persons
  certificate_templates --> courses
  certificate_templates --> institutions
  certificate_templates --> modules
  certificate_templates --> persons
  certificates --> assessment_sessions
  certificates --> institutions
  certificates --> persons
  courses --> institutions
  courses --> persons
  enrollments --> academic_periods
  enrollments --> institutions
  enrollments --> org_nodes
  enrollments --> persons
  feedback_cycles --> academic_periods
  feedback_cycles --> feedback_question_sets
  feedback_cycles --> institutions
  feedback_cycles --> org_nodes
  feedback_cycles --> persons
  feedback_question_sets --> persons
  generated_reports --> institutions
  generated_reports --> metric_catalogue
  generated_reports --> persons
  generated_reports --> report_templates
  items --> institutions
  items --> lessons
  items --> persons
  key_corrections --> courses
  key_corrections --> institutions
  key_corrections --> items
  key_corrections --> persons
  key_corrections --> plp_releases
  learning_assignment_release_moves --> institutions
  learning_assignment_release_moves --> learning_assignments
  learning_assignment_release_moves --> persons
  learning_assignment_release_moves --> plp_releases
  learning_assignments --> academic_periods
  learning_assignments --> courses
  learning_assignments --> institutions
  learning_assignments --> org_nodes
  learning_assignments --> persons
  learning_assignments --> plp_releases
  lesson_progress --> institutions
  lesson_progress --> lessons
  lesson_progress --> persons
  lesson_progress --> plp_releases
  lesson_review_requests --> institutions
  lesson_review_requests --> learning_assignments
  lesson_review_requests --> org_nodes
  lesson_review_requests --> persons
  lessons --> institutions
  lessons --> modules
  metric_catalogue --> persons
  modules --> courses
  modules --> institutions
  org_nodes --> academic_periods
  org_nodes --> institutions
  plp_releases --> courses
  plp_releases --> institutions
  plp_releases --> persons
  presented_items --> assessment_sessions
  presented_items --> institutions
  presented_items --> items
  report_templates --> institutions
  report_templates --> persons
  school_pass_marks --> courses
  school_pass_marks --> institutions
  school_pass_marks --> persons
  transfers --> academic_periods
  transfers --> enrollments
  transfers --> institutions
  transfers --> org_nodes
  transfers --> persons
```

## All tables

`Introduced in` is the first migration (timestamp) that creates the table. `Refers to` lists the tables it holds keys to; `Referenced by` counts the tables that hold keys to it.

| Table | Introduced in | Refers to | Referenced by |
|---|---|---|---|
| `academic_periods` | 20260912004244 | institutions | 8 |
| `account_activation_grants` | 20261005120000 | institutions, persons | 0 |
| `account_requests` | 20270113130000 | persons | 0 |
| `account_setup` | 20261021100000 | accounts | 0 |
| `accountability_events` | 20270116100000 | — | 0 |
| `accountability_store` | 20270116100000 | — | 0 |
| `accountability_write_failures` | 20270116100000 | — | 0 |
| `accounts` | 20260912004321 | persons, auth.users | 4 |
| `ai_asal_soal` | 20270122110000 | ai_percobaan, ai_permintaan, items, persons | 0 |
| `ai_hak_sekolah` | 20270122100000 | ai_opsi, institutions | 0 |
| `ai_opsi` | 20270122100000 | — | 2 |
| `ai_penerimaan` | 20270122110000 | items, persons | 0 |
| `ai_percobaan` | 20270122100000 | ai_opsi, ai_permintaan | 1 |
| `ai_permintaan` | 20270122100000 | courses, institutions, lessons, persons | 2 |
| `ai_plafon_platform` | 20270122100000 | — | 0 |
| `assessment_assignment_status_transitions` | 20260912201500 | — | 0 |
| `assessment_assignments` | 20260912201500 | academic_periods, assessment_definitions, institutions, learning_assignments, org_nodes, persons, school_pass_marks | 2 |
| `assessment_definition_bounds` | 20260915150000 | — | 0 |
| `assessment_definitions` | 20260912114854 | courses, institutions, modules, persons | 3 |
| `assessment_result_bases` | 20270115110000 | assessment_results, assessment_sessions, institutions, key_corrections | 0 |
| `assessment_results` | 20260912140823 | assessment_sessions, institutions, persons, scoring_policy | 2 |
| `assessment_sessions` | 20260912133821 | academic_periods, assessment_assignments, assessment_definitions, attempt_requests, enrollments, institutions, learning_assignments, org_nodes, person_suspensions, persons, plp_releases, scoring_policy | 13 |
| `assistance_grants` | 20260913093000 | assessment_sessions, presented_items | 0 |
| `assistance_levels` | 20260913093000 | — | 0 |
| `attempt_requests` | 20270114100000 | assessment_assignments, assessment_sessions, institutions, persons | 1 |
| `audit_log` | 20260912004158 | evaluation_sessions, persons | 0 |
| `briefing_transitions` | 20260918180000 | — | 0 |
| `briefings` | 20260918180000 | generated_reports, institutions, metric_catalogue, org_nodes, persons, report_templates | 0 |
| `broadcast_notices` | 20261120100000 | maintenance_windows, persons | 0 |
| `card_conversions` | 20261217100000 | accounts, institutions, persons | 0 |
| `card_reissues` | 20261116100000 | accounts, institutions, persons | 0 |
| `card_signin_cooldowns` | 20261019100000 | — | 0 |
| `catatan_peninjau` | 20270121110000 | institutions, items, persons | 0 |
| `certificate_identity_snapshots` | 20260914103000 | institutions, persons | 1 |
| `certificate_number_counters` | 20261201100000 | persons | 0 |
| `certificate_reviews` | 20270115110000 | assessment_results, assessment_sessions, certificates, institutions, key_corrections, persons | 0 |
| `certificate_templates` | 20260915160000 | courses, institutions, modules, persons | 0 |
| `certificates` | 20260914103000 | assessment_sessions, certificate_identity_snapshots, institutions, persons | 1 |
| `classes` | 20260912004244 | org_nodes | 0 |
| `client_rpc_registry` | 20260913140000 | — | 0 |
| `coaching_findings` | 20260912200500 | courses, institutions, persons | 0 |
| `content_check_runs` | 20270131120000 | courses | 0 |
| `content_review_outcomes` | 20261214100000 | courses, institutions, persons | 0 |
| `content_status_transitions` | 20260912114854 | — | 0 |
| `course_revision_notes` | 20261106100000 | courses, institutions, persons | 0 |
| `courses` | 20260912112712 | institutions, persons | 14 |
| `device_contexts` | 20261117100000 | auth.users | 0 |
| `device_sessions` | 20261117100000 | institutions, auth.users | 0 |
| `doctrine_lexicon` | 20260912200500 | — | 0 |
| `email_code_requests` | 20261114100000 | — | 0 |
| `email_corrections` | 20261203100000 | accounts, institutions, persons | 0 |
| `email_send_limits` | 20261026100000 | — | 0 |
| `email_send_log` | 20261026100000 | — | 0 |
| `enrollments` | 20260912004321 | academic_periods, institutions, org_nodes, persons | 3 |
| `evaluation_evaluators` | 20260917110000 | persons | 0 |
| `evaluation_personas` | 20260917110000 | institutions, persons | 1 |
| `evaluation_sessions` | 20260917110000 | evaluation_personas, persons, auth.users | 1 |
| `evidence_class_overrides` | 20260912194513 | assessment_sessions, institutions, persons | 0 |
| `exam_cooling_policies` | 20260912202500 | institutions, persons | 0 |
| `exposed_content_marks` | 20261228100000 | — | 0 |
| `feature_flags` | 20260912004550 | institutions | 0 |
| `feedback_cycle_transitions` | 20260930100000 | — | 0 |
| `feedback_cycles` | 20260930100000 | academic_periods, feedback_question_sets, feedback_thresholds, institutions, org_nodes, persons | 3 |
| `feedback_opportunities` | 20260930100000 | feedback_cycles, persons | 0 |
| `feedback_question_options` | 20260930100000 | feedback_questions | 0 |
| `feedback_question_sets` | 20260930100000 | persons | 3 |
| `feedback_questions` | 20260930100000 | feedback_question_sets | 1 |
| `feedback_responses` | 20260930100000 | feedback_cycles, institutions | 0 |
| `feedback_results` | 20260930100000 | feedback_cycles, feedback_question_sets, feedback_thresholds, institutions | 0 |
| `feedback_thresholds` | 20260930100000 | persons | 2 |
| `generated_reports` | 20260918120000 | institutions, metric_catalogue, persons, report_templates | 1 |
| `identity_attempts` | 20261021100000 | — | 0 |
| `import_jobs` | 20260926110000 | institutions, persons | 2 |
| `import_nama_benar` | 20270128130000 | import_rows, persons | 0 |
| `import_pasangan` | 20270128120000 | import_jobs, persons | 0 |
| `import_rows` | 20260926110000 | import_jobs, persons | 1 |
| `ingest_batches` | 20260912201500 | courses, institutions, persons | 0 |
| `ingest_status_transitions` | 20260912201500 | — | 0 |
| `institutional_identities` | 20260926100000 | institutions, persons | 0 |
| `institutions` | 20260912004244 | — | 73 |
| `integrity_signals` | 20260912194342 | assessment_sessions, institutions | 0 |
| `item_draft_edits` | 20270115100000 | institutions, persons | 0 |
| `item_options` | 20260912112712 | institutions, items, key_corrections, misconception_taxonomy | 0 |
| `item_type_learner_support` | 20260913090000 | item_type_registry | 0 |
| `item_type_registry` | 20260912112712 | — | 2 |
| `items` | 20260912112712 | institutions, item_type_registry, lessons, persons, source_versions | 10 |
| `key_correction_notices` | 20270115110000 | institutions, key_corrections | 0 |
| `key_corrections` | 20270115110000 | courses, institutions, items, persons, plp_releases | 5 |
| `key_report_raises` | 20270131180000 | institutions, key_reports, persons | 0 |
| `key_reports` | 20270131180000 | institutions, items, key_corrections | 1 |
| `learner_readable_fields` | 20260912200500 | — | 0 |
| `learning_assignment_release_moves` | 20260912201500 | institutions, learning_assignments, persons, plp_releases | 0 |
| `learning_assignment_status_transitions` | 20260912201500 | — | 0 |
| `learning_assignments` | 20260912201500 | academic_periods, courses, institutions, org_nodes, persons, plp_releases | 4 |
| `learning_objectives` | 20260912112712 | institutions, lessons | 0 |
| `lesson_progress` | 20260913093000 | institutions, lessons, persons, plp_releases | 0 |
| `lesson_review_items` | 20261107100000 | institutions, lesson_review_requests, lessons | 0 |
| `lesson_review_requests` | 20261107100000 | institutions, learning_assignments, org_nodes, persons | 1 |
| `lessons` | 20260912112712 | institutions, modules, source_versions | 5 |
| `maintenance_windows` | 20261120100000 | persons | 1 |
| `management_decisions` | 20260924110000 | institutions, org_nodes, persons | 0 |
| `mcq_quality_findings` | 20260912200500 | courses, institutions, items, persons | 0 |
| `memberships` | 20260912004321 | academic_periods, enrollments, org_nodes | 0 |
| `metric_calculator_scope` | 20260923110000 | — | 0 |
| `metric_catalogue` | 20260918100000 | persons | 6 |
| `metric_definitions` | 20260918100000 | metric_catalogue | 0 |
| `metric_sources` | 20260918110000 | metric_catalogue | 0 |
| `misconception_taxonomy` | 20260912112712 | institutions | 1 |
| `mode_policy` | 20260914093000 | — | 0 |
| `modules` | 20260912112712 | courses, institutions | 3 |
| `orang_lampiran` | 20270117130000 | — | 0 |
| `org_nodes` | 20260912004244 | academic_periods, institutions | 12 |
| `password_recovery_grants` | 20261115100000 | auth.users | 0 |
| `password_write_permits` | 20261112100000 | auth.users | 0 |
| `pengerjaan_izin_lanjut` | 20270121240000 | assessment_sessions, persons | 0 |
| `person_kind_records` | 20270128110000 | institutions, persons | 0 |
| `person_nis` | 20270128120000 | institutions, persons | 0 |
| `person_pins` | 20261021100000 | persons | 0 |
| `person_pins_retired` | 20261021100000 | persons | 0 |
| `person_suspensions` | 20270113130000 | persons | 1 |
| `person_tour_state` | 20260922090000 | persons, tour_registry | 0 |
| `person_usernames` | 20261021100000 | persons | 0 |
| `persons` | 20260912004321 | — | 75 |
| `platform_bootstrap` | 20261004100000 | persons | 0 |
| `platform_config` | 20260912004550 | — | 0 |
| `platform_environment` | 20260912004158 | — | 0 |
| `plp_releases` | 20260912114854 | courses, institutions, persons | 6 |
| `portable_visibility` | 20260912004527 | institutions, persons | 0 |
| `presented_item_views` | 20260913090000 | assessment_sessions, institutions, presented_items | 0 |
| `presented_items` | 20260912133821 | assessment_sessions, institutions, items | 3 |
| `public_surface_registry` | 20260914110000 | — | 0 |
| `question_health` | 20260912200213 | institutions, items, persons | 0 |
| `question_health_thresholds` | 20260918150000 | metric_catalogue | 0 |
| `question_health_transitions` | 20260912200213 | — | 0 |
| `quick_assessment_selections` | 20261104100000 | assessment_definitions, institutions, items | 0 |
| `readiness_tiers` | 20260918100000 | metric_catalogue | 0 |
| `record_class_registry` | 20260912004527 | — | 0 |
| `recovery_ladder` | 20261021100000 | — | 0 |
| `release_distributions` | 20260915110000 | institutions, persons, plp_releases | 0 |
| `report_template_metrics` | 20260918120000 | report_templates | 0 |
| `report_template_provisioning` | 20261011100000 | — | 0 |
| `report_templates` | 20260918120000 | institutions, persons | 3 |
| `responses` | 20260912140823 | assessment_sessions, institutions, presented_items | 0 |
| `result_views` | 20261227100000 | assessment_sessions | 0 |
| `role_assignments` | 20260912004431 | institutions, org_nodes, persons | 0 |
| `school_pass_marks` | 20261102100000 | courses, institutions, persons | 1 |
| `scoring_policy` | 20260914091500 | persons | 2 |
| `session_status_transitions` | 20260912133821 | — | 0 |
| `source_versions` | 20260912112712 | institutions, sources | 2 |
| `sources` | 20260912112712 | institutions | 1 |
| `support_reports` | 20261119100000 | institutions, persons | 0 |
| `tour_registry` | 20260922090000 | — | 1 |
| `transfers` | 20260912004527 | academic_periods, enrollments, institutions, org_nodes, persons | 0 |

## The script

Run from the repository root with Python 3 (it reads the migration files only). It is reproduced here so the page can be regenerated; it is not part of the product. It was run on 14 Dec 2026 against main `407c5eed`.

```python
import re,glob,os,collections,sys
files=sorted(glob.glob('supabase/migrations/*.sql'))
tables={}; edges=set(); dropped=set(); external=collections.Counter()
Q=r'"?([a-z_0-9]+)"?'
cre=re.compile(r'create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?'+Q+r'\s*\(',re.I)
drop=re.compile(r'drop\s+table\s+(?:if\s+exists\s+)?(?:public\.)?'+Q+r'\s*(?:cascade|restrict)?\s*;',re.I)
ref=re.compile(r'references\s+(?:"?([a-z_0-9]+)"?\.)?'+Q,re.I)
alt=re.compile(r'alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?(?:public\.)?'+Q+r'\s+([^;]*?);',re.I|re.S)
for f in files:
    t=re.sub(r'--[^\n]*','',open(f,errors='ignore').read())
    base=os.path.basename(f)
    for m in cre.finditer(t):
        name=m.group(1); i=m.end(); d=1
        while i<len(t) and d:
            d+=(t[i]=='(')-(t[i]==')'); i+=1
        tables.setdefault(name,base[:14]); dropped.discard(name)
        for r in ref.finditer(t[m.end():i]):
            sch,tg=r.group(1),r.group(2)
            (edges.add((name,tg)) if sch in (None,'public') else external.update([(name,sch+'.'+tg)]))
    for m in alt.finditer(t):
        for r in ref.finditer(m.group(2)):
            sch,tg=r.group(1),r.group(2)
            (edges.add((m.group(1),tg)) if sch in (None,'public') else external.update([(m.group(1),sch+'.'+tg)]))
    for m in drop.finditer(t): dropped.add(m.group(1))
live={k for k in tables if k not in dropped}
edges={(a,b) for a,b in edges if a in live and b in live and a!=b}
outd=collections.Counter(a for a,b in edges); ind=collections.Counter(b for a,b in edges)
latest=os.path.basename(files[-1])
deg={k:outd[k]+ind[k] for k in live}
core=sorted(live,key=lambda k:-deg[k])[:35]
cs=set(core)
L=[]
L.append("# Data model: tables and their foreign keys\n")
L.append("**Generated, not drawn.** From `supabase/migrations/` on main `407c5eed`: **%d migration files, the latest `%s`**. Generated 14 Dec 2026 by Pete with the script at the end of this page. **Orientation only: the migrations are the schema.** TO VERIFY: Second Eye (the method below is a static reading of the SQL, not a database)."%(len(files),latest))
L.append("\n## What this is, and what it is not\n")
L.append("- It lists the **%d tables** created in `public` by the migrations and not later dropped, and **%d foreign-key relationships** between them (declared in `create table` or added with `alter table`), plus references to other schemas (the platform's `auth` schema: %d)."%(len(live),len(edges),sum(external.values())))
L.append("- **It misses** anything the SQL builds dynamically (inside `DO` blocks or `execute`), columns, views, functions, policies, grants and triggers. A table's rules live in its migration and in the grants and registry (E · Security §4).")
L.append("- **To check it,** compare with `select table_name from information_schema.tables where table_schema='public'` on a migrated local database; any difference means the static reading missed something.")
L.append("- The domain model and invariants it implements are specified in `docs/rebuild/02` and `03`; the reasons for its shape are in [DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md).\n")
L.append("## The 35 most connected tables\n")
L.append("Arrows point from the table that holds the key to the table it references. This is the connective core; the full list follows.\n")
L.append("```mermaid\nflowchart LR")
for a,b in sorted(edges):
    if a in cs and b in cs: L.append("  %s --> %s"%(a,b))
L.append("```\n")
L.append("## All tables\n")
L.append("`Introduced in` is the first migration (timestamp) that creates the table. `Refers to` lists the tables it holds keys to; `Referenced by` counts the tables that hold keys to it.\n")
L.append("| Table | Introduced in | Refers to | Referenced by |\n|---|---|---|---|")
for k in sorted(live):
    refs=sorted(b for a,b in edges if a==k)
    ext=sorted(x for (a,x) in external if a==k)
    r=', '.join(refs+ext) if (refs or ext) else '—'
    L.append("| `%s` | %s | %s | %d |"%(k,tables[k],r,ind[k]))
L.append("\n## The script\n")
L.append("Run from the repository root with Python 3 (it reads the migration files only). It is reproduced here so the page can be regenerated; it is not part of the product. It was run on 14 Dec 2026 against main `407c5eed`.\n")
L.append("```python\n"+open(__file__).read()+"```")
open('docs/knowledge-base/DATA-MODEL.md','w').write('\n'.join(L)+'\n')
print(len(live),len(edges),sum(external.values()),latest)
```
