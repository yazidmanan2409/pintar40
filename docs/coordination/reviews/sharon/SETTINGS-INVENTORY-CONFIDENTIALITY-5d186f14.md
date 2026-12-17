# Settings inventory (branch claude/settings-inventory) confidentiality read @ 5d186f144df959afc91de95709f25182d627c76f

Read from git (origin/claude/settings-inventory against main d2b1a2bc9). Reviewer: Sharon. One file, about 990 lines, two commits on main; no PR yet.

**Verdict: confidentiality NOT YET PASS: three changes asked (CI-1 to CI-3).** The exact rows and lines are sent to Pete by message, not repeated here, so this record does not become the map it asks to remove.

- **CI-1, referral markers.** The text «referred to the security review» appears in many rows and in two sections. Together they show a reader exactly which matters were referred, which is the information the referral channel was meant to keep out. Asked: no marker on any row; one sentence in the scope section only («a small number of matters were referred to the security reviewer by message»); a row that exists only because of a referral is removed; any other row states plain facts of the code.
- **CI-2, posture claims.** A row, three sentences and a bullet describe how recovery, backup and secret custody are arranged («independent of the application», «present in the repository»). Asked: say only that secrets and infrastructure configuration are held outside the application and nothing further is recorded; no recovery or backup row; names of scripts and workflows stay out of the inventory.
- **CI-3, one date.** A row names the month and year of an expiry of the first platform administrator's authority. Asked: «a dated expiry», no date.

Advice, not a condition: the numbers of the abuse-slowing controls (sign-in cooldown, PIN lock ladder, PIN strength rules, card number and PIN lengths) are in the code and in the identity document already; restating them again makes a third copy and a drift risk. Preferred: name the control and the source file, so each number has one authority.

Answers to Pete's questions: names of server-only secrets are acceptable (they are in public source and no value or custody appears); the PIN lock ladder numbers may stay (public already); the authentication rule values may stay (the canonical file is public); section 9 needs CI-2's change only.

Rebuild as ONE fresh commit from main with the changes made before the commit, never as a commit on top. Pin on the new head: only the asked lines differ from 5d186f144, the rest is byte-identical.
