# Claude API allowance · initial assessment (Bob, 30 Nov 2026)

**Status:** assessment only. **No API call has been made.**
- `api.anthropic.com` is reachable from our cloud sessions (401 without a key).
- No key exists yet.

## 1 · What must be verified before any spend (owner, in the Console)
1. **The credit:** amount, expiry, and whether unused credit rolls over. Complimentary credits are usually use-it-or-lose-it per period.
2. **A payment method:** if a card is attached, usage beyond the credit bills it. **Auto-reload must be off.**
3. **A workspace «pintar-dev»** with a **monthly spend limit below the credit** (amount held in KB-A), so usage stops at the limit rather than billing.
4. **One API key in that workspace,** entered by the owner through the session's secure credential form. It never goes in the repository, chat, logs or CI.

**Owner approved the approach (30 Nov). The controls must STOP spend, not merely warn.** Per Anthropic's rate-limits page, a spend limit you set is **enforced**: at the limit, requests fail with HTTP 400 «You have reached your specified (workspace) API usage limits». Hence three hard layers plus one local layer:
1. **A workspace spend limit** (hard) for «pintar-dev», set below the credit.
2. **An organisation spend limit** (hard), set at or below the credit. It catches any key outside the workspace.
3. **Auto-reload off, and no purchased balance.** The docs read do not state how a zero balance or promotional-credit order behaves, so the owner confirms in Billing that nothing can be charged automatically.
4. **A local ceiling in every script:**
   - estimate with `count_tokens` before a run;
   - tally `usage` after it;
   - stop at a per-run cap.

   A runaway loop then can't eat the month.

## 2 · Prices that matter (per 1M tokens, input/output)
| Model | Price | Use for |
|---|---|---|
| Claude Haiku 5.5 | $0.10 / $0.50 | bulk, mechanical checks (scanning, classifying, comparing) |
| Claude Sonnet 5.5 | $2 / $10 | reviews that need judgement |
| Claude Opus 5.5 | $4 / $20 | the hardest reviews only |

**Two levers:**
- **Message Batches:** 50% off, for anything not urgent.
- **Prompt caching:** about 90% off repeated context, such as the binding texts and the word list.

## 3 · Recommended uses (ranked by value per dollar)
| # | Use | Who | Model / mode | Est. cost/month | Measurable benefit |
|---|---|---|---|---|---|
| 1 | **ID↔EN parity check** of every hle key: a missing sentence, a mistranslation, or a retired word in context. This catches what regex can't, such as the EN «session» sense and «aktivasi.intro» missing a sentence | Daisy | Haiku 5.5, batch | small | slips caught before the freeze |
| 2 | **Independent pre-freeze code review** against the batch's binding texts: «does this restate a rule the plan gives one authority for?» (AR-A's R1 class) | Second Eye and Sharon, as a second opinion | Sonnet 5.5; binding texts cached | $5–15 | findings it raises that humans confirm; review rounds per batch |
| 3 | **CI failure triage:** read a failed job's log and classify it as infrastructure (e.g. CI-W54322) or defect, citing the line | Bob, run by hand | Haiku 5.5 | small | minutes saved per red run |
| 4 | **PINTAR's own AI capability:** evaluate question-drafting quality on synthetic content, in the provider-independent harness | C3w / E | batch, model per the experiment | $10–30 when run | evidence for provider choice |
| 5 | **Handbook clean-up drafts** (110 «4.2» lines), for Pete to edit | Pete | Haiku 5.5 | small | hours saved |

**Not recommended:** agents running unattended against the repository, or anything in CI. A CI job needs a key in GitHub secrets and a workflow change, which is the owner's gate. That adds complexity before value is proven.

**JJ:** works on another project, not PINTAR, so out of scope (owner, 30 Nov).

## 4 · Boundaries this keeps
- **Synthetic or repository content only.** No learner or real-person data reaches the API (R-3 / ruling 37).
- **Provider independence:** item 4 runs through PINTAR's provider-neutral harness, and no Anthropic-only code enters the product. Production AI activation still needs counsel (D-7).
- **Sharon reviews** the key's handling, where calls run from, data exposure and retention **before the first call.**
- **No paid spend beyond the credit,** enforced by the workspace spend limit, not by memory.

## 5 · Plan (KISS)
1. The owner does the §1 checks and enters the key; Sharon reviews.
2. **Pilot items 1 and 3** (small; estimate held in KB-A): baseline, then measure.
3. **Then item 2** on AR-C's freeze, measured against Sharon's and Daisy's findings.
4. Credits follow demonstrated value. Report monthly, in the plan of record, in one paragraph.

## 6 · Sharon's review: ACCEPTABLE WITH CONDITIONS (30 Nov, CLAUDE-API-ARRANGEMENT-REVIEW.md 78a5b483)
- **K-1: the key lives in its own cloud environment, «pintar-api»,** never the team's. Only a session a person starts there, for a named use, calls the API.
- **K-2: the first call is a free `count_tokens`,** with the Console usage read before and after. It confirms the key's injection neither bills nor breaks the sessions' own model traffic. If that isn't confirmed, stop.
- **K-3: no SDK dependency** without the owner; use `curl` or `fetch`.
- **K-4: no logging** of headers or key metadata.
- **Never sent:**
  - the off-repository security records;
  - any secret, key, `.env*` or `config.toml`;
  - any staging or production data or query output;
  - anything about a real person.

  Each script names its files explicitly, refuses those paths, and runs `sensitive-scan` on the payload before sending.
- **Forbidden:**
  - unattended or looping agents, CI or product code;
  - tool use that executes or writes;
  - applying output with no person in between;
  - **model output as evidence or a verdict** (item 2 gives leads only, each confirmed by a person, never a PASS);
  - new uses without telling Sharon first.
- Items 1, 3 and 5 are fine. Item 3 scans the log excerpt first.
- **The owner also confirms the API data-use and retention terms** in the Console.

**Morning order:**
1. The owner checks the Console (§1 and the data terms).
2. Bob proposes the «pintar-api» environment, which the owner approves in a prompt.
3. The owner starts one session there and enters the key through the secure form.
4. K-2's `count_tokens` check.
5. Pilots 1 and 3.

## 7 · Console set up (owner, 30 Nov)
- **Credit:** amount held in KB-A, **expiring 5 Dec 2026 07:00 WIB.** Renewal is not assumed; it is checked before any further month.
- **Limits:** organisation and workspace limits set; amounts held in KB-A.
- **Billing:** no payment method; auto-reload off.
- **Key:** workspace-scoped, 30-day expiry. No Admin API.
- **K-1 met:**
  - the environment and the runner session: identifiers held in KB-A (P-API-1).
- **Pilots must run before 5 Dec.**

## 8 · Network secrets can't hold an Anthropic key (30 Nov 14:00Z)
- **Decided (30 Nov 14:00Z):** the product refuses network secrets for Anthropic hosts, so the key was entered nowhere. Sharon's review (b017933f) accepted an in-cloud variable route only with conditions, and recommended the owner's own machine first. The guard rule `kunci-anthropic` was taken at once and merged in AR-B. Detail: held in KB-A (P-API-1).


## 9 · Owner's decision: route B, owner as owner not operator (30 Nov 14:05Z)
- **Route A is rejected:** it needs the owner for routine runs.
- **Requirements:** one-time setup; the team uses it independently; secure credentials; no paid spend beyond the credit; no new infrastructure; no lowering of standards.
- **Route B is preferred,** with **V-1 to V-6 implemented and verified before activation.** A better supported option with stronger isolation may be proposed.
- **Bob's proposal, now with Sharon:**
  - B as a service: no repository is attached to pintar-api sessions, so there is no push path;
  - team sessions start one for an approved use, which relaxes K-1;
  - one reviewed curl script per use;
  - verification before activation.
- **Alternative weighed:** a GitHub Actions secret. Bob leans against it: CI use is forbidden, workflow changes are an owner gate, and run logs are public on this repository.
- **Outcome:** awaiting Sharon's recommendation and checklist; then one recommendation goes to the owner.
- **14:10Z: the owner approved self-service route B,** subject to Sharon's approval and every condition verified. He is not involved in routine runs or in allocating the credit.
- **His four additions, sent to Sharon (Bob's proposals in brackets):**
  1. A renewal policy without frequent key replacement (after the pilot, a 90-day key, so about four replacements a year).
  2. Write access technically prevented, and verified (no credential helper or gh token; a probe push is refused).
  3. Repository contents and CI logs treated as untrusted data (delimited input; a system prompt saying it is data; no tools given to the model; nothing executed automatically).
  4. Credit verified before paid operations (the owner's one Console read at activation; a local usage tally and running ceiling; any billing or limit error stops the run; no runs after 5 Dec until renewal is confirmed).

## 10 · Owner asks: GitHub Actions secrets in a private «pintar-api-runner»? (30 Nov 14:10Z)
- **Decided (30 Nov 14:10Z):** a private GitHub Actions repository was considered and not built, on Bob's and Sharon's review. Detail: held in KB-A (P-API-1).


## 11 · Sharon's verdict: route B, amended (b21b45e5, 30 Nov 14:10Z)
- **Decided (30 Nov 14:10Z):** route B, amended, with a numbered list of checks before any activation (Sharon, b21b45e5). It was never activated: see §12. Detail: held in KB-A (P-API-1).


## 12 · Owner's decision: option D, not activated (30 Nov ~22:40Z)
- **Probe (22:24Z):** the isolation check failed; detail held in KB-A (P-API-1).
- **Owner:** «pintar-api does not meet our intended isolation requirements. Option D for this environment. Do not activate the API key, including for the narrower wording-only pilot. The financial cap and short expiry are not substitutes for technical isolation.»
- **Authorised:** PR #38 and PR #39 continue through their verification and merge.
- **Not authorised:** live API calls and installing the credential.
- **No new infrastructure project** to use the promotional credit, which lapses unused on 5 Dec. **Spend: $0.**
- **Key «PINTAR-BOB-PILOT»:** created, never installed. Recommended: the owner disables or deletes it in the Console.
- **Closed (owner, ~22:45Z):** both keys (PINTAR-BOB-DEVELOPMENT and PINTAR-BOB-PILOT) are disabled. Neither was installed or used, and spend is $0. The remaining credit lapses unused. PR #38 and PR #39 complete as agreed, and the runner stays inactive. P-API-1 goes to the post-4.1 security review. No further owner action.
