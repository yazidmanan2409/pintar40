# Closure 4.1 · C-74 remainder: privacy conditions, given before it is built

22 Dec. The owner approved, for development and testing only and subject to these conditions: the other school's name on a transfer that has finished, and on a request the receiving school itself made; the name only, never why the source closed. Read at `main` `9f9431310`.

**May a receiving administrator see the sending school's name before that school has agreed? No.** It would tell them where a child is enrolled, for a child who may never have asked to move.

| | Condition |
|---|---|
| C1 | The receiving school sees the sending school's name only if the sending school made the request, or agreed to it, or the transfer was carried out. In every other state it does not: its own request waiting, refused, or withdrawn before agreement |
| C2 | The sending school sees the receiving school's name on each of its own rows: it chose that school, or the request is addressed to it |
| C3 | After a refusal or a withdrawal, C1 decides. A school already told the name keeps seeing it; one never told does not learn it |
| C4 | Who: an administrator, with a role in force now, of a school that is a party to that row; the platform operator as today. No teacher, head, dean, third school or anonymous caller. Nothing changes for the learner |
| C5 | How long: as long as the row is shown. Read when the page is read; no copy is stored. How long transfer rows are kept is the owner's open decision and is not changed here |
| C6 | When the name may not be shown, the row says so in words (for example, that it is shown once that school agrees). Not «—», and not an instruction to ask a school the page does not name. The words are the words lead's |
| C7 | One database read gives the transfer and the other school's name, nothing else: no code, no reason, nothing about the child. It decides from the caller's own authority, has a fixed search path, and anonymous cannot run it. The read rule on the schools table is not widened |
| C8 | Tests, each red first: every state in C1, both directions; a third school's administrator, a teacher of a party school, an ended role and an anonymous caller get nothing; the read returns those two columns only. With the agreement condition removed, a test must fail |

It is a database change: a push of it to `main` reaches staging by itself, so it stays off `main` until the owner approves staging.
