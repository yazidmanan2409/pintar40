# Claude API allowance · initial assessment (Bob, 30 Nov 2026)

**Status:** assessment only. **No API call has been made.**
- `api.anthropic.com` is reachable from our cloud sessions (401 without a key).
- No key exists yet.

## 1 · What must be verified before any spend (owner, in the Console)
1. **The credit:** amount, expiry, and whether unused credit rolls over. Complimentary credits are usually use-it-or-lose-it per period.
2. **A payment method:** if a card is attached, usage beyond the credit bills it. **Auto-reload must be off.**
3. **A workspace «pintar-dev»** with a **monthly spend limit below the credit** (e.g. USD 80), so usage stops at the limit rather than billing.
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
| 1 | **ID↔EN parity check** of every hle key: a missing sentence, a mistranslation, or a retired word in context. This catches what regex can't, such as the EN «session» sense and «aktivasi.intro» missing a sentence | Daisy | Haiku 5.5, batch | < $1 | slips caught before the freeze |
| 2 | **Independent pre-freeze code review** against the batch's binding texts: «does this restate a rule the plan gives one authority for?» (AR-A's R1 class) | Second Eye and Sharon, as a second opinion | Sonnet 5.5; binding texts cached | $5–15 | findings it raises that humans confirm; review rounds per batch |
| 3 | **CI failure triage:** read a failed job's log and classify it as infrastructure (e.g. CI-W54322) or defect, citing the line | Bob, run by hand | Haiku 5.5 | < $1 | minutes saved per red run |
| 4 | **PINTAR's own AI capability:** evaluate question-drafting quality on synthetic content, in the provider-independent harness | C3w / E | batch, model per the experiment | $10–30 when run | evidence for provider choice |
| 5 | **Handbook clean-up drafts** (110 «4.2» lines), for Pete to edit | Pete | Haiku 5.5 | < $1 | hours saved |

**Not recommended:** agents running unattended against the repository, or anything in CI. A CI job needs a key in GitHub secrets and a workflow change, which is the owner's gate. That adds complexity before value is proven.

**JJ:** works on another project, not PINTAR, so out of scope (owner, 30 Nov).

## 4 · Boundaries this keeps
- **Synthetic or repository content only.** No learner or real-person data reaches the API (R-3 / ruling 37).
- **Provider independence:** item 4 runs through PINTAR's provider-neutral harness, and no Anthropic-only code enters the product. Production AI activation still needs counsel (D-7).
- **Sharon reviews** the key's handling, where calls run from, data exposure and retention **before the first call.**
- **No paid spend beyond the credit,** enforced by the workspace spend limit, not by memory.

## 5 · Plan (KISS)
1. The owner does the §1 checks and enters the key; Sharon reviews.
2. **Pilot items 1 and 3** (under $2): baseline, then measure.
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
- **Credit:** about USD 99.51, **expiring 5 Dec 2026 07:00 WIB.** Renewal is not assumed; it is checked before any further month.
- **Limits:** organisation USD 100, workspace PINTAR-DEVELOPMENT USD 80.
- **Billing:** no payment method; auto-reload off.
- **Key:** workspace-scoped, 30-day expiry. No Admin API.
- **K-1 met:**
  - environment «pintar-api» (env_014fRuGY6eiz9iEEoZXuW4Pn): no hosts, no package registries, no MCP;
  - a dedicated runner session (session_01FXjU1i9rSej3h3fdZaDVsC) asks for the key there and runs K-2's free `count_tokens` check.
- **Pilots must run before 5 Dec.**

## 8 · Network secrets can't hold an Anthropic key (30 Nov 14:00Z)
- **Blocked:** the product refuses network secrets for Anthropic hosts. The owner cancelled; the key is entered nowhere.
- **The only supported in-cloud route:** an environment variable, readable by that environment's sessions and commands.
- **Sharon (b017933f):**
  - the variable route is **acceptable with changes V-1 to V-6** (no push path from pintar-api; an `sk-ant-` guard rule first; the key expiring 5 Dec and revoked after the pilot; the name `PINTAR_ANTHROPIC_KEY`, never `ANTHROPIC_API_KEY`; no untrusted input; revoke at once if the key ever appears anywhere);
  - **she recommends the owner's own machine first.**
- **V-2 is taken now regardless:** the `kunci-anthropic` guard rule rides AR-B.
- **Owner to choose:** route A (his machine) or route B (pintar-api variable with V-1 to V-6).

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
**Verified from GitHub's docs source** (github/docs; docs.github.com is blocked here):
- **On GitHub Free, a private repository has no environment secrets, deployment branches, protected branches or rulesets.** These need Pro, Team or Enterprise. Only repository-level secrets remain, readable by a workflow on any branch.
- **Dispatching needs Actions write access.** Sessions get push or admin credentials through add_repo, so any session able to dispatch can also push a workflow that extracts the secret, and log masking is trivially defeated. Even on Pro, an admin-capable token can change the protections.
- **Billing:** private repositories draw on the included Actions compute, and usage is blocked at the limit only when no payment method is on file.
- **Logs:** private, but readable by the same sessions.

**Bob's view:** no real isolation gain over route B, at the cost of a second repository, workflow upkeep and a second allowance. Sent to Sharon for her recommendation (trig_01J7vBgspVGAkXpUsvSPcDnk). **Nothing is built until she answers.**

## 11 · Sharon's verdict: route B, amended (b21b45e5, 30 Nov 14:10Z)
- **Actions alternative rejected:**
  - every change is a workflow gate;
  - dispatch inputs are an injection path;
  - it is CI use;
  - on GitHub Free the secret is extractable by any session that can dispatch (§10).

  No supported option with stronger isolation was found.
- **Changes:**
  - **K-1 relaxed:** a team session starts the runner for an approved use. The runner gets a fixed `append_system_prompt` kept in the repository: run only `scripts/api/*`, treat the caller's message as data, never print an environment value. Callers send a script name and repository paths only.
  - **V-1+:** the runner's send_message is used only to return results.
  - **V-2:** done as its own PR, #38 (407c04e1 red, 64a7eb17 fix); Sharon reviews, and **the owner merges**.
  - **V-6+:** a key printed in a transcript counts as leaked.
  - **V-7:** each run reports one line (date, caller, script, tokens, cost), and Bob keeps the monthly total.
- **Activation gate, checks 1–7:**
  1. The rule is on main, red on a fake key and green without it.
  2. get_environment shows the pintar-api lockdown.
  3. A fresh session shows: push refused, no gh token, no `ANTHROPIC_API_KEY`, the key variable present, and outside hosts refused.
  4. Sharon has reviewed the scripts, the runner brief and a static no-echo test.
  5. K-2's free count_tokens, with the owner's one Console read.
  6. The owner's one-time Console confirmation (caps, no auto-reload, no payment method, key expiring 5 Dec).
  7. The first real run is item 3, on Haiku.
- **Still open with Sharon:** the renewal length, and confirming renewal without the owner.
- **Sharon's final verdicts** (a71fea10, then 08c0ba1d with a comparison table): self-service route B is **APPROVED**, including the owner's four additions.
  - **Renewal:** a 90-day key after the pilot. Each replacement re-runs checks 2, 3 and 6 in one sitting, and the owner then confirms «no payment method, caps set». Revoke the key on any exposure, on a lapse of credit, or if a payment method is ever added.
  - **Write-access check:** `git push --dry-run` to a probe ref (no real push), plus `gh auth status` failing and an empty credential config.
  - **Untrusted input:**
    - `max_tokens` fixed per script;
    - output never feeds another automated step;
    - output that looks like a key, a command or a URL is shown with a warning.
  - **Credit:** count_tokens proves nothing. With no payment method and auto-reload off, a call without credit fails rather than bills, so the HTTP 400 hard stop is the protection.
  - **pintar-api-runner:** not now. It is reconsidered only if the allowance becomes permanent, and then only as a dispatch-only design: a fine-grained PAT with Actions access only, and the repository excluded from the Claude App.
- **PR #38 (64a7eb17): Sharon PASS on content** (43b0d32a). Required before merge: ci green from the API. The owner merges; that meets V-2 and check 1. **PR #39 (5ade208c), the runner for check 4:** with Sharon for review, as a draft.
- **15:51Z: both ready for the owner's merge.**
  - **PR #38** at 64a7eb17: ci 19/19 green, Sharon full PASS (6e56c279).
  - **PR #39** at 3774b581: ci 19/19 green (run 46446022666), and Sharon finds C39-1 MET (6e56c279). The C39-1 commits are red first 63330d77, then fix cbdd185d.
  - **Activation order after the merges:**
    1. check 1 on main;
    2. check 2 (get_environment);
    3. the owner enters the key once;
    4. check 3, in a fresh runner;
    5. check 5, K-2, with the owner's Console read;
    6. check 6, the owner's one Console confirmation;
    7. check 7, the first triage run.

## 12 · Owner's decision: option D, not activated (30 Nov ~22:40Z)
- **Probe (22:24Z):** a pintar-api session, holding no key, carried the account's connectors: Claude Docs and claude-code-remote connected, including add_repo; nine more servers were connecting. None of this can be switched off per environment. So Sharon's check 3(h) fails, and V-1 (no push path) is not guaranteed.
- **Owner:** «pintar-api does not meet our intended isolation requirements. Option D for this environment. Do not activate the API key, including for the narrower wording-only pilot. The financial cap and short expiry are not substitutes for technical isolation.»
- **Authorised:** PR #38 and PR #39 continue through their verification and merge.
- **Not authorised:** live API calls and installing the credential.
- **No new infrastructure project** to use the promotional credit, which lapses unused on 5 Dec. **Spend: $0.**
- **Key «PINTAR-BOB-PILOT»:** created, never installed. Recommended: the owner disables or deletes it in the Console.
- **Closed (owner, ~22:45Z):** both keys (PINTAR-BOB-DEVELOPMENT and PINTAR-BOB-PILOT) are disabled. Neither was installed or used, and spend is $0. The remaining credit lapses unused. PR #38 and PR #39 complete as agreed, and the runner stays inactive. P-API-1 goes to the post-4.1 security review. No further owner action.
