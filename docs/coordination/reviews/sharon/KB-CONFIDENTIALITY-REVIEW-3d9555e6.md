# Knowledge-base PR (claude/kb-update-14dec-kb 3d9555e6; five docs-only commits from main 407c5eed; 24 files under docs/knowledge-base/) · confidentiality review

Read-only, on the diff against main (1069 added lines), as a public page set. Neutral wording: what to trim is named by page and section, not restated.

## Scanned and clean
Email addresses; tokens and keys (JWT prefix, key names, secret assignments); session and scheduler identifiers; hosting, database and deployment URLs and project references; model and AI product names; IP addresses other than the local loopback; national-identity-shaped numbers. The only credential-shaped line is the local stack's default connection string (`127.0.0.1`, the stack's own default), and the pepper is referred to by name, never given. Commit messages carry no trailers. Only `docs/knowledge-base/` files change. No real-person data beyond a role title (see 4).

## Conditions before the PR opens
1. **OPERATIONS-AND-RECOVERY §3–§5 and PROPOSALS-OPERATIONS O-3** gather in one page how production is watched and backed up, what is not watched, and the state of the recovery objective. Each fact is already in the readiness register, but the aggregation is the useful thing for someone looking for the quiet way in. Keep a pointer to the register for state; move the analysis of what is not detected, the exact list of what the watch checks, and the recovery verdict to the restricted knowledge base (KB-A) when it exists, or leave them out until then. This is the one substantive condition; owner's call if they prefer to keep the page as is.
2. **E-security, the least-privilege line (14 Dec):** state the principle without naming the roles that hold the wider access today (a public line should not describe a live gap that is closed on staging and not yet on production).
3. **HANDOVER and GAPS** name production's migration level and that it is untouched: acceptable (already in the register); keep «TO VERIFY» until Bob reads it.
4. **A named person's title** («Dr Gladys's role») appears in GAPS. The name is already on main in an audit script; confirm with the owner that it is wanted in a public knowledge page, or say «the founder».
5. Pete's own page header says detail that would help an attacker is kept for KB-A: this review applies that rule; nothing else in the set is a problem.

## Verdict
CONFIDENTIALITY: PASS once 1 and 2 are done (or the owner decides otherwise in writing for 1); 3 and 4 are one-line checks. No finding is a secret, a credential or personal data.
