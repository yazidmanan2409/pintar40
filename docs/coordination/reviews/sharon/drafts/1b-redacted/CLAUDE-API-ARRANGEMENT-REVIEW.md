# The Claude API arrangement review: public summary (Sharon)

**The full review is restricted.** It analyses the isolation of AI sessions (P-API-1). Detail: restricted, maintained by Sharon.

- **What was reviewed (24–30 Nov):** a proposed runner that would call the Claude API from a dedicated cloud environment, for pilots costing under $2. It covered the key-detection rule (PR 38, `kunci-anthropic`, merged) and the runner scripts (PR 39).
- **What was found:** the cloud environment could not technically isolate an API key from the team's AI sessions. A financial cap and a short expiry do not substitute for that.
- **Owner decision, 30 Nov: option D.** No live API calls, no credential installed, and spend $0. The credit lapses unused.
  - In the owner's words: «The financial cap and short expiry are not substitutes for technical isolation.»
- **Standing recommendation:** any API key created for the pilot is disabled in the Console. That is the owner's to act on.
- **Closed,** unless the owner reopens it. The follow-up on team-session tool scope is ledger item P-API-1, after 4.1.
