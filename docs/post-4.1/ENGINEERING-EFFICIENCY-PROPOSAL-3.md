# Revised evaluation proposal: G, S and H (Bob, 30 Nov 2026)

**APPROVED WITH CONDITIONS (ruling 109, 30 Nov):**
- **H0:** approved now. Baseline counting on normal work.
- **H1:** 2 working days, **no earlier than 11 Dec**, after E1's measurement ends, and only with Sharon's clearance.
- **G:** the 2-run screening after 10 Dec, with Sharon's clearance.
- **S:** passive logging only, with no subagent run just to measure.
- **Conditions:**
  - direct lines never bypass governance authority, gates, independent verification or owner rulings;
  - immediate escalation stays for security, blockers, failed verification, stops and owner matters;
  - batching never delays dependent work;
  - **fewer wakes is not the same as fewer tokens**: H is adopted permanently only once a token benefit is measured;
  - records stay concise.

---

**Owner's decision of 30 Nov (ruling 108):**
- rejected: claude-mem, Find Skills, the third-party Agent Skills, Caveman;
- deferred: AnyDoc and Claude Code Setup;
- E1 is kept unchanged, and its measurement continues to 10 Dec;
- G, S and H are kept as candidates.

**The owner's constraints:**
- H is the priority;
- keep it simple and cheap: no excessive tokens spent on investigating tokens;
- don't confound E1's measurement;
- Sharon assesses independently;
- **nothing is implemented or run live until the owner approves.**

## 1 · H: what the existing arrangement already shows (desk analysis, at no cost)

Source: Bob's own outgoing and incoming messages, ~~30 Nov 22:00–23:40Z~~ **29 Nov 22:00–23:40 UTC (= 30 Nov 05:00–06:40 WIB)**, counted from this session's record. It is approximate. *(Corrected at the owner's point 7: the UTC times had been given the WIB date.)*

| Observation | Count |
|---|---|
| Messages Bob sent | ~36 |
| …of which **pure relays** (one specialist's words forwarded to another) | **~15** |
| Messages that woke Bob | ~25 |
| Sessions woken per relay | **2**: the sender's message wakes Bob, and Bob's forward wakes the recipient |
| Bursts | 11 messages in 22:30–22:41 UTC, 29 Nov |
| Rework from crossed messages | 3 (a freeze reported then retracted; gate states re-sent after they had opened; a retargeted dispatch) |

**Causes:**
1. **No direct lines.** Daisy said so herself («I don't have a direct line to her session»). The audit builder asked Bob to relay. No rule requires routing through Bob; the session ids were simply never shared.
2. **One event, one message.** Several small messages within minutes, each one waking a long-context session.
3. **Crossing.** A message written before the reply to the previous one arrived causes a correction message.

**Why it costs:** each wake re-reads a long session context [V: the Claude Code costs documentation names idle sessions woken with full context as a usage driver]. The token cost per wake was not measured. That is the screening's job.

## 2 · H: the proposed change

Two principles first (owner, 30 Nov), then three rules. There is no tool, no code and no configuration.

- **P1 · Send only what matters.** No message unless it gives new information, requires action, changes a decision or fulfils a governance requirement. No acknowledgements, no repeated instructions, no forwarding for its own sake.
- **P2 · State what the message assumes.** A message that tells someone to act names the state it assumes: the sha, the run id, or the gate. Before acting, the recipient checks that state is still current, which is one cheap read. If it isn't, the recipient acts on the current state and says so once.

  This addresses the 30 Nov crossings: an instruction arrived 21 minutes late, and a CI dispatch cancelled the run that instruction meant to protect.

The three rules:

1. **Direct lines for specialist-to-specialist exchanges.**
   - Each session gets the team directory (four session ids, recorded in `BOB-RESUME.md`).
   - Questions and answers between Second Eye, Sharon, Daisy and the audit builder go **directly**.
   - Each decision is written into its owner's record, as now.
   - **Bob is messaged only for:**
     - a ruling or escalation;
     - a gate: freeze, pre-build PASS, verification verdict, a CI conclusion;
     - an owner matter.
   - Bob reads the rest from the records at his regular check.
2. **Batch the non-urgent.** Routine messages are held and sent together at a natural gate, or at most every 30 minutes.
3. **Unchanged:** **urgent goes immediately**:
   - a red CI on a candidate;
   - a security or data concern;
   - a blocker;
   - anything for the owner;
   - any «stop».

**Preserved:**
- Independent verification is untouched. Sharon and Daisy still verify from their own sessions and their own reading of the API.
- Escalation is untouched (rule 3).
- Bob's oversight moves from forwarding to reading the records. Nothing is decided without a record.

## 3 · The screening: small, real work, almost no extra spend

**No synthetic benchmark.** The screening rides on normal AR-79 work, so the only extra cost is counting.

| Step | What | Cost |
|---|---|---|
| H0 · baseline | Counted from the existing list of scheduled messages: messages and wakes per session per working day, over 2 working days of AR-79 under the current way of working | ~0: one listing per day |
| H1 · screening | The same counts over 2 working days with H's three rules | ~0 |
| Read-out | Compare: wakes per session per day; relays per day; crossings and corrections; plus the guards | One page |

**Pass or fail guards. Any breach ends H at once:**
- an escalation reached the right session later than it would have before;
- a verification step was skipped or weakened;
- a decision was made without a record;
- an owner instruction was missed.

**Expand only if** wakes drop by about a third or more with all guards intact. Only then is it worth measuring tokens per wake, with `/usage` on one session for one day. Otherwise stop.

## 4 · G and S: kept, sequenced, kept cheap

- **G (the conciseness line in `CLAUDE.md`):** **after 10 Dec**. It changes a file E1 is measuring, so running it earlier would confound that measurement.
  - The screening is **one comparable task, twice, with and without the line**, using the L-160 task already used as E1's token baseline. That's about 130k tokens a run, about 260k in all.
  - It expands only if output drops clearly and Sharon and Daisy find no material loss.
- **S (bounded subagents):** **no separate experiment.** PINTAR already uses subagents for read-only breadth work.
  - The proposal is only to **log** each use: the task, the subagent's tokens from its usage report, and the elapsed time.
  - Cost: zero extra.
  - One measured point exists already: three research tasks used ~406k tokens and took ~3 minutes in parallel.

## 5 · Order and confounding

1. **Now to 10 Dec:** E1's measurement, undisturbed. H0 can be counted now at no cost; it doesn't touch E1.
2. **H1:** on approval. It doesn't change any skill or `CLAUDE.md`, only how messages travel.
   - Risk to E1: E1 measures tokens per comparable task, recovery and governance errors per change. H changes the number of wakes, not task content.
   - If the owner prefers zero risk, H1 waits until 11 Dec.
3. **G:** after 10 Dec, then 2 runs.
4. **S:** logging only, any time.

## 6 · Approval sought

- **(a)** Run H0 (counting only) now, and **H1 for 2 working days** either now or from 11 Dec, the owner's choice.
- **(b)** G's screening after 10 Dec: 2 runs, about 260k tokens.
- **(c)** S: logging only.

Sharon's independent assessment is requested on H's rules (escalation and verification are preserved) and on G's wording.
