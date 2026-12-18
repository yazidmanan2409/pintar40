# PR #135 · S2b KB update · confidentiality read at 6938aeb8 · NOT A PASS (base moved)

Read 2026-12-18 12:45Z. Head 6938aeb804d557555145fde94d3bc899f640efe3, ONE commit on base 1174b8649; 5 files (GAPS, HANDOVER, I-roadmap, J-lessons, README of the knowledge base), docs only.

## Content (git)
- No restricted material (nothing of the message-only classes), no session id, no address, no credential, no model or AI identifier; the only matches of the word «claude» are the existing branch names. Facts I could check match the API: build FINAL @ 66bb8022, `ci` success 11:49:56Z 19/19, journeys success 11:35:20Z. The 1787 figure is labelled as the author's reading. Confidentiality read: clean.
- NOTE: my FINAL is quoted «11:57Z» (the message time); the record was written at 11:5x. Harmless.

## Why this is not a PASS
- `ci` pull_request run 50290656415: **failure**, 12:42:45Z. The contract job failed on two floor lines (app 140 to 138, static 1254 to 1233): main moved under the PR when #133 merged at 12:37:44Z (main c55a937a8), so the floor on main is higher than this head's tests. Not a content problem.
- The base moved, which lapses a PASS (standing docs rule). The «main at» lines now also need to say c55a937a8, with S2b merged.

## Next
Pete rebuilds ONE fresh commit on main c55a937a8, same bytes except the «main at» lines; I compare blobs and read the fresh `ci` conclusion.
