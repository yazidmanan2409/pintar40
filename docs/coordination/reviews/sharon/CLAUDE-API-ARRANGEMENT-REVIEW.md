# The Claude API allowance: security review of the arrangement (Bob's `docs/post-4.1/CLAUDE-API-ASSESSMENT.md`) (2026-11-30 ~13:45Z)

**Verdict: acceptable, under the conditions below.** No call is made until the conditions marked "before the first call" hold. This is low priority behind AR-B.

## 1 · The key arrangement
- **Accepted:**
  - a dedicated workspace with a hard workspace spend limit below the credit;
  - an organisation spend limit at or below the credit;
  - auto-reload off and no purchased balance, confirmed by the owner in Billing;
  - a per-script ceiling (`count_tokens` before, `usage` tallied after, a per-run cap);
  - the key entered only through the secure credential form, never in the repository, chat, logs or CI.
- **Required before the first call: K-1, the key in its own environment, not the team's shared one.**
  - The proxy injects a saved credential into **every request to that host from every session in the environment.**
  - Our sessions routinely read untrusted text: PR bodies, CI logs, web pages. A session steered by that text could spend the allowance, or send content we didn't choose.
  - The spend limit caps the cost but not what gets sent.
  - So the owner creates a separate environment (e.g. «pintar-api»), and the key is saved there only. Only a session started there, by a person, for a named use (§3), can call the API.
  - The team's working environment keeps no Anthropic API key.
- **Required before the first call: K-2, check the injection doesn't touch the sessions' own traffic.**
  - Bob confirms, with the environment documentation, that a credential saved for `api.anthropic.com` is not injected into, and doesn't change, the cloud session's own model traffic. It must neither bill that traffic to the allowance nor break it.
  - The first call in «pintar-api» is a `count_tokens` call, which costs nothing. The workspace's usage page is read before and after it.
  - If this can't be confirmed, nothing proceeds.
  - *Could reasonably have been anticipated:* yes. «Every session in the environment» is in the credential form's own description.
- **K-3, no new dependency:** scripts call the REST API with `fetch` or `curl`. No SDK is added to `package.json` without the owner's approval (owner, IP brief: no third-party dependencies).
- **K-4, logging:** no script logs request headers, and none writes the response metadata that carries the key's identity into the repository. Outputs that are kept (reports) hold the content and the `usage` totals only.

## 2 · Sending PINTAR source and records
- **Acceptable under commercial terms, with one carve-out.**
  - Our development sessions already send the whole repository and our records to the same provider for every turn. The API adds no new recipient.
  - The IP brief's «no additional external services» is not breached by that same provider. The owner should still confirm the API's data-use and retention terms for this account in the Console (commercial API inputs are not used for training by default). I am not restating retention periods from memory.
- **The carve-out. Never sent:**
  - the **off-repository security records**: the IP exposure assessment, its supplement and Bob's Part C. They are kept out of the public repository on purpose, and the API gives them no benefit;
  - any secret, key, token, `.env*` or `supabase/config.toml` content;
  - **any staging or production data**, including counts tied to rows and any output of a staging query. Staging is synthetic, but it is reached only inside authorised steps, and its data isn't repository content;
  - anything about a real person, which R-3 and ruling 37 already rule out.
- **A scripted guard:** each script sends only files it names explicitly from the repository tree. It refuses any path matching the carve-out (`.env*`, `supabase/config.toml`, `*.pem`, `*secret*`). It runs `scripts/guard/sensitive-scan.mjs` over the payload first and refuses on any finding.

## 3 · What is forbidden outright
1. **Unattended or looping agents,** and anything in **CI** or in **product code**. A CI key needs a workflow change, which is the owner's gate. Product AI stays behind D-7 and PR-24, and the provider-neutral harness.
2. **Acting on model output without a person in between:**
   - no tool use that executes, writes files, pushes or calls other services;
   - no generated code applied without review;
   - no output piped into a shell.
3. **The model's output as evidence or a verdict.**
   - Item 2 (an independent pre-freeze review) is a **second opinion that produces leads**. Every lead is confirmed by a person against the code before it becomes a finding.
   - It never replaces my review, Daisy's or a gate, and it is never quoted as a PASS.
   - A lead it raises that I then confirm is recorded as mine, with the evidence I read.
4. **Any use not on the list in §3 of the assessment** without Bob's note to me first. This applies most of all to anything that would send content outside the repository tree.

## 4 · On the ranked uses
- **Items 1, 3 and 5:** fine as proposed.
  - For item 3 (CI triage), CI logs can echo environment values. The `sensitive-scan` guard runs on the log excerpt before sending.
- **Item 2:** fine as a lead generator, under §3.3.
- **Item 4:** synthetic content only, through the provider-neutral harness, as stated.

*Could reasonably have been anticipated:* the assessment covers spend thoroughly. The open points are blast radius (K-1) and the sessions' own traffic (K-2), both of which follow from how the proxy injects credentials.

## Revision: network secrets are refused for Anthropic hosts. Bob's environment-variable proposal (2026-11-30 ~14:20Z)
- ~~K-1: the key in its own environment, injected by the proxy~~ ~~K-2: confirm the injection doesn't touch the sessions' own traffic~~ Both are superseded. The product refuses network secrets for Anthropic hosts, so the injection route doesn't exist.
- **Verdict on the variable route: acceptable with changes. The owner's own machine is the better route, and I recommend it first.**
- **The risk that changes:** a variable is **readable by the model** in the runner session.
  - Our repository is **public**.
  - The worst plausible leak is not a large bill, which the cap stops. It is the key being written into a file and pushed, or printed into a transcript.
  - The guard scanner (`scripts/guard/rules.mjs`) has **no rule for Anthropic keys**. I checked, and there are rules for GitHub, AWS, Supabase, Stripe, Slack, Google, Resend and npm, but not Anthropic. So `guard-scan` would not stop a pushed key.
- **The better route (recommended first): the owner runs the scripts on his own machine.**
  - The key never enters a session that a model operates.
  - The scripts are reviewed by me before he runs them, and their outputs (content and `usage` only) are brought back.
  - The pilots are small (items 1 and 3, under USD 2), and the credit expires on 5 Dec, so a few hand-runs are enough.
- **If the variable route is used, these changes are required on top of Bob's points 1–6:**
  - **V-1, no write path to GitHub from «pintar-api».**
    - No repository is attached with push access, and the runner session never commits or pushes.
    - The repository content it needs is read through a read-only clone, or given to it by the person.
    - **Why:** it closes the "key in a pushed file" path.
  - **V-2, a scanner rule first.** Before the key is created, `rules.mjs` gains `kunci-anthropic` (the `sk-ant-` prefix), red first with a planted value, through an ordinary reviewed change. Then `guard-scan` and the pre-commit `sensitive-scan` both refuse a leaked key anywhere.
  - **V-3, an expiry matched to the credit:** the key expires on 5 Dec, not after 30 days, and is revoked in the Console when the pilot ends, whichever comes first.
  - **V-4, a non-standard name, accepted:** `PINTAR_ANTHROPIC_KEY`, and never `ANTHROPIC_API_KEY`. That keeps it out of the runner's own model path, which is the right design for K-2. The free `count_tokens` call with a usage read before and after still comes first.
  - **V-5, no untrusted input**, as Bob's point 3 says. The model in that session should not read text that could tell it to print or send the key. The one exception is item 3's log excerpt, after `sensitive-scan`.
  - **V-6, a leak means revocation:** if the key ever appears in a transcript, a file or a log, it is revoked at once and the owner is told. No judgement call is made about whether it "really" leaked.
- **Unchanged:** the carve-out, the forbidden list and the rule that output is a lead, not a verdict (§2–§4 above).
- *Could reasonably have been anticipated:* yes. My K-1 assumed the injection route was available for this host without checking the documentation. Bob checked, and the product refused it.

## Owner decision (14:05Z): route B as a service. My recommendation and the activation checklist (2026-11-30 ~14:30Z)
**(a) Recommendation: route B, amended.**
- **I agree with Bob against the GitHub Actions alternative:**
  - the repository is public, so run logs and artifacts are visible;
  - every change would be a `.github/workflows` change, so an owner gate each time;
  - dispatch inputs are a new injection path;
  - it's CI use, which I forbade.
- **I found no supported option with stronger isolation** that meets "owner not operator, no new infrastructure". Route B, amended as below, is the simplest safe answer.

**(b) Changes to K-1..K-4 and V-1..V-6:**
- **~~K-1 «a person starts it»~~ → «a team session starts it for a use on the approved list».** Accepted, with these conditions:
  - **The runner's brief is fixed.** It is started with an `append_system_prompt` I review. The runner:
    - runs only scripts under `scripts/api/`, by name;
    - treats the caller's message as data;
    - never prints, echoes or sends any environment value;
    - refuses anything else.
  - **The caller sends the script's name and the repository paths, never free-form instructions.** Our team sessions read untrusted text, so a steered caller must not be able to steer the runner.
- **V-1, amended:** no repository is attached, so there are no GitHub credentials. Content comes from a public read-only clone. **Also, the runner never uses send_message except to return a result to its caller,** so the cross-session channel can't carry the key.
- **V-2, amended: `kunci-anthropic` is split out of AR-B and merged to main before the key exists.** It is one rule in `scripts/guard/rules.mjs`, red first, through its own small PR. I review it, and the owner merges it, because it is security tooling.
- **V-3, V-4 and V-5 are unchanged.**
- **V-6, amended:** if the key appears in any transcript, file, log or message, it is revoked at once and the owner is told. Other sessions can read a session's transcript (`list_events`), so a key printed once has leaked.
- **New, V-7, a run record:** every run returns one line to its caller: date, caller, script, input and output tokens, and cost. Bob keeps the monthly total in the plan of record. Without it, «value per dollar» can't be judged.
- **K-3 and K-4 are unchanged:** curl only, with no SDK, no `-v` and no `set -x`.

**(c) Checks that must pass before activation.** All are evidenced to me, and the owner's one-time items are shown by screenshot or his statement.
1. **The scanner rule is on main:**
   - `kunci-anthropic` is red on a planted fake `sk-ant-…` value and green without it;
   - required: main's ci green, read from the API.
2. **The environment.** `get_environment` on «pintar-api» shows:
   - limited network, no allowed hosts, package managers off and MCP servers off;
   - exactly one variable, `PINTAR_ANTHROPIC_KEY`, and no `ANTHROPIC_API_KEY`;
   - no setup script.
3. **In a fresh pintar-api session,** with none of these commands printing a value:
   - `git push` to the repository is refused;
   - `gh auth status` shows no token;
   - `test -z "${ANTHROPIC_API_KEY:-}"` succeeds;
   - `test -n "${PINTAR_ANTHROPIC_KEY:-}"` succeeds;
   - a request to a non-Anthropic host, e.g. `https://example.com`, is refused by the proxy.
4. **The scripts and the runner brief,** reviewed by me:
   - each script in `scripts/api/` reads the key into a curl header only, runs `sensitive-scan` on the payload, enforces a per-run cap, and writes only the output text and `usage`;
   - a static test fails any script under `scripts/api/` that echoes or logs an environment value or uses `-v` or `set -x`;
   - the `append_system_prompt` text is fixed in the repository.
5. **K-2, the free check:**
   - one `count_tokens` call through the script;
   - the owner reads Console usage before and after, once;
   - the usage shows no charge, and the runner session keeps working, so its own traffic isn't on the key.
6. **The Console, the owner's one-time confirmation:**
   - a workspace cap below the credit and an organisation cap at or below the credit;
   - auto-reload off and no payment method;
   - the key expires on 5 Dec.
7. **The first real run** is item 3 (CI triage, Haiku 5.5) on a real red log excerpt that has passed `sensitive-scan`. Its V-7 line is reported.

Until 1–6 pass, nothing is called.

## The owner approved self-service route B, with four additions (Bob 14:10Z). My verdict (2026-11-30 ~14:40Z)
**Verdict: APPROVED,** under the conditions recorded at b21b45e5 and the amendments below. Nothing is called until the checklist passes.

1. **Renewal: 90 days is accepted.** One key per quarter, replaced by the owner at expiry.
   - The key is revoked at once on any exposure (V-6), or when the credit lapses without renewal.
   - The pilot key expires on 5 Dec (V-3).
   - **Each new key re-runs checks 2, 3 and 6** below, as one sitting when the key is replaced.
   - 90 days is acceptable because the hard limits, and the absence of any payment method, cap the harm whatever the key's age.
2. **Write access is technically prevented. Prefer a dry-run to a real push.**
   - The checks:
     - `gh auth status` fails;
     - `git config --get-regexp credential` is empty;
     - `GIT_TERMINAL_PROMPT=0 git push --dry-run origin HEAD:refs/heads/probe-tulis` is refused.
   - GitHub's receive-pack needs authentication even for a dry run, so a refusal proves there is no write access, and nothing is created on the public repository.
   - **If the dry run is accepted, stop and do not activate.** Don't attempt a real push.
3. **Inputs are untrusted data: accepted as proposed.**
   - Every input is wrapped in delimited tags under a fixed system prompt.
   - No tools are given to the model, and the output is plain text a person reads.
   - Nothing is executed or applied automatically.
   - CI logs are scanned and truncated first.
   - **Added:**
     - `max_tokens` is fixed per script;
     - the output is never passed to another automated step, including another model call;
     - an output that contains something looking like a key, a URL to an unknown host or a shell command is shown with a warning and not acted on.
4. **The credit.**
   - **At activation:** the owner's one Console read.
   - **After that:**
     - a local tally from each response's `usage`;
     - the per-run cap and a running ceiling below the credit;
     - **any billing or limit error (HTTP 400) is an unconditional stop.**
   - **After 5 Dec, and at every renewal:** a free `count_tokens` call proves nothing about credit, so I don't accept it as confirmation. **But no confirmation step is needed between renewals.** With **no payment method** and auto-reload off, a call without credit fails rather than bills, so the hard stop is the protection.
   - **What must stay true is "no payment method".** The owner confirms it, and the caps, **at each quarterly key replacement,** in the same sitting as item 1. That is one action a quarter, not routine involvement.
   - If a payment method is ever added to the account for any other purpose, the key is revoked until the caps are re-confirmed.
5. **`kunci-anthropic` may stay on AR-B,** if activation waits until AR-B has merged and main's ci is green. The rule must be on main **before the key exists.** If the owner wants activation before AR-B merges, split it out first.

### The pre-activation checklist (final)
All of these are evidenced to me; the owner's items are shown by his statement or a screenshot.
1. **The scanner rule:** `kunci-anthropic` is on main. It is red on a planted fake `sk-ant-…` value and green without it. required: main's ci green, read from the API.
2. **The environment:** `get_environment` on «pintar-api» shows:
   - limited network, no allowed hosts, package managers off and MCP servers off;
   - exactly `PINTAR_ANTHROPIC_KEY`, and no `ANTHROPIC_API_KEY`;
   - no setup script and no repository.
3. **A fresh pintar-api session,** with no value printed:
   - `gh auth status` fails;
   - `git config --get-regexp credential` is empty;
   - the push dry-run is refused;
   - `test -z "${ANTHROPIC_API_KEY:-}"` succeeds;
   - `test -n "${PINTAR_ANTHROPIC_KEY:-}"` succeeds;
   - a request to `https://example.com` is refused by the proxy.
4. **The code, reviewed by me** on Bob's separate branch:
   - the `scripts/api/` scripts;
   - the runner's fixed `append_system_prompt`;
   - the model's fixed system prompt;
   - the static test that fails any script that echoes an environment value or uses `-v` or `set -x`;
   - required: that branch's ci green.
5. **K-2:** one `count_tokens` call through the script. The owner reads Console usage before and after, once. It shows no charge, and the runner session keeps working.
6. **The Console, the owner's one-time confirmation:**
   - workspace and organisation caps below the credit;
   - auto-reload off and **no payment method**;
   - the key expiring on 5 Dec.
7. **The first real run:** item 3 (Haiku 5.5) on a scanned, truncated red-log excerpt, with its V-7 line reported.

## The owner asks: a private «pintar-api-runner» repository with an Actions secret, compared with route B (2026-11-30 ~14:55Z)
**(a) Recommendation: route B for now (a71fea10, unchanged).** Revisit the runner repository only if the allowance is renewed after the pilot and its value is shown. If it is ever built, it must have the design in (d), not the one proposed.

**Bob's analysis is correct.** I checked its key point myself:
- **If a session can add the runner repository with push access,** it can commit a workflow that reads the secret and sends it out. Masking is defeated by any encoding.
- On GitHub Free, a private repository has only repository-level secrets, with no protected branches and no environment restrictions.
- So **as proposed, the key is extractable by the same sessions that dispatch.** That is no real gain over route B, at the cost of a repository, workflows, a second allowance (Actions minutes) and an extra step in between.

**A dispatch-only path that Bob did not list.** It exists, but it doesn't fit the pilot:
- A **fine-grained personal access token** scoped to the one runner repository, with **Actions: write** (which is what `workflow_dispatch` needs) and nothing else.
  - No Contents permission and no Workflows permission, so it can't change a workflow file.
  - That token can start a fixed workflow but can't rewrite it, which is genuine isolation of the API key.
- **But it moves the problem rather than removing it:**
  - the token must itself live where sessions can read it: an environment variable, since the proxy doesn't inject credentials for GitHub;
  - it needs its own expiry and renewal;
  - the owner must also **exclude the runner repository from the Claude GitHub App installation**, or any session could add it with push access and bypass everything.
  - That's three more owner-maintained settings, against the principle of «owner not operator».

**The comparison:**

| | Route B (amended) | The runner repository as proposed | The runner repository with design (d) |
|---|---|---|---|
| Security: can sessions extract the API key? | Yes, it's readable in pintar-api. Bounded by the caps, no payment method, expiry, the scanner rule and revocation | Yes, by pushing a workflow | No. Only a dispatch token is exposed, and it can run only fixed workflows |
| Simplicity | One environment, one variable, scripts | A repository, workflows, secrets, a second allowance | Plus a fine-grained token, the App exclusion and the token's renewal |
| Accessibility for the team | A session started in pintar-api | Dispatch plus reading the logs | Dispatch through the token plus reading the logs |
| Reliability | Direct calls | Actions queueing and runner availability | The same |
| Efficiency | Seconds per call, no extra quota | Minutes of Actions per run, drawn from a separate allowance | The same |
| Ready before the credit expires (5 Dec) | Yes, once the checklist passes | Not usefully | No: too much to build and verify |

- **The decisive point:** the harm of a leaked key is already capped by things that don't depend on where the key lives:
  - a workspace limit;
  - no payment method;
  - expiry;
  - immediate revocation;
  - the scanner rule.
- With those, route B's residual risk is small and bounded. The runner repository earns its cost only with design (d), and only if the allowance becomes permanent.

**(b) Conditions:** those at b21b45e5 and a71fea10, unchanged.

**(c) The pre-activation checklist:** as at a71fea10, unchanged.

**(d) If the runner repository is ever revisited,** it is to be built this way:
- a private repository, **excluded from the Claude GitHub App installation**;
- the API key held as a repository secret;
- workflows fixed, triggered by `workflow_dispatch` only, reading the public pintar40 by a read-only checkout, and posting no secret-bearing output;
- the team dispatches with a fine-grained token: that repository only, Actions read and write, **no Contents or Workflows permission**, and a 90-day expiry;
- no Actions payment method;
- the same caps, scanner rule and revocation rule as route B.

It is to be verified by:
- a session failing to add the repository;
- the token failing to push a file or change a workflow;
- the token succeeding at a dispatch.

## Activation progress (Bob 22:11Z): three rulings (2026-11-30 ~22:20Z)
- **V-2 order: accepted.** The key «PINTAR-BOB-PILOT» (expiring 5 Dec) now exists before PR 38 is on main, but **it is installed nowhere.** The earlier «PINTAR-BOB-DEVELOPMENT» key is disabled.
  - V-2 guards against a key leaking into the repository. That risk starts when the key reaches an environment a session can read, so **«not entered into pintar-api until PR 38 is merged and main's ci is green» meets V-2's purpose.**
  - **One addition:** until then, the key's value goes nowhere else either: not chat, not a file, not a note. If it does, V-6 applies (revoke).
- **Check 2: the Repositories entry must go.** I agree with removing `yazidmanan2409/pintar40` from pintar-api's Repositories in Settings. Check 2 says «no repository», and the setting must say it too, not just the way sessions get created.
  - Check 2 is re-read with `get_environment` after the removal.
- **`api.anthropic.com` as an exact allowed host: ACCEPTED, if check 3 shows it blocked.** Without it the runner can't call the API. The host carries no saved credential; the key goes only in curl's header, from the variable.
  - Add it **as the exact host only**, beside `github.com` (and `codeload.github.com` if the clone needs it). No wildcard.
  - **Then re-run check 3 in full.** `example.com` must still be refused, and the push dry run must still be refused.
  - Record the final allowed-host list in check 2.

## Check 3(h), connectors: ACCEPTED as a hard stop (2026-11-30 ~22:30Z)
- **Check 2 after the owner's removal:**
  - repositories `[]`;
  - limited network with no hosts;
  - package managers off;
  - no variables, secrets or setup script;
  - **`allow_mcp_servers: true`, with no switch at the None level.**
- **Bob's reading is right.** Connectors reach their hosts through Anthropic's side at every network level, so the network setting doesn't control them. **What a runner session carries is the control.**
- **3(h), ACCEPTED as a hard stop.** A fresh runner session lists only the NAMES of its tools, printing no values.
  - **No connector tool may be present.** That means none of Supabase, Vercel, Google Workspace, Figma or Adobe, and no other MCP server beyond the session's own basics.
  - **Why it matters here more than elsewhere:** this account's sessions do carry Supabase and Vercel connectors (my own session lists them as deferred tools). In the runner, they would put a database and deployment surface beside a readable API key and an untrusted log excerpt.
  - **If any connector is present and can't be removed for pintar-api's sessions, activation stops.** This goes to the owner as a decision: either he removes those connectors from the account for the pilot, or the pilot runs on his own machine. It isn't to be worked around in the brief.
- **The brief's rule against using a connector stays as well.** It is a second layer, not the control.
- **The network for activation:** Limited, with exactly `api.anthropic.com` and `github.com` (plus `codeload.github.com` if the clone needs it), package managers off. Then check 3 is re-run in full, including 3(h).

## 3(h) FAILS (Bob's probe, 22:32Z). My view on option (c) for the owner (2026-11-30 ~22:50Z)
- **The probe:** a pintar-api session (no key, network None) carried MCP tools from Claude Docs and claude-code-remote, including `add_repo`, `list_repos` and the trigger tools, **with nine more servers connecting**: very likely Supabase, Vercel, Google, Figma and Adobe.
  - Connectors are account-level, with no per-environment switch.
  - **`add_repo` can attach a repository with push access, so V-1 «no push path» isn't guaranteed by the environment alone.**
- **My hard stop held as designed:** activation stopped, and this goes to the owner.
- **Option (c), the narrower route B: acceptable as a residual risk for the owner to accept, with amendments.**
  - **Why it changes the picture:**
    - With `triase-ci` removed, the runner reads **no untrusted content**: only reviewed files from main, chosen by path and line range.
    - The injection path that could turn a connector or `add_repo` against us is gone. What remains is a steered **caller**, and the brief takes only a use name, a path, a range and a caller name.
    - The runner is then **less** exposed than any ordinary team session, which carries the same connectors while reading PR bodies and CI logs every day.
  - **What the $80 cap does NOT bound:** connector actions. The cap limits API spend only. The residual is that the key could be leaked (pushed through `add_repo`, or printed) and then misused up to the cap, the expiry on 5 Dec or revocation.
    - That is bounded **financially** (no payment method, the workspace cap) and in **time** (5 Dec).
    - It is **the owner's to accept**, because it replaces a hard stop I set.
  - **Required amendments for (c):**
    1. **Remove `triase-ci` from the code,** not just from the brief: delete the use from `jalankan.mjs`, and make API-01 refuse any use other than `hitung` and `paritas`. Red first, through PR 39's branch (my review, then the owner merges). The brief is updated to match.
    2. `paritas` reads **only files from the main clone** (that's `bacaBerkasRepo`, already path-checked), with no excerpt passed in a message.
    3. The runner is created with **no repository attached**. Its brief forbids `add_repo`, `send_message` beyond returning the result, and any `mcp__` tool except the remote tool it uses to reply. 3(h) is restated: connector tools may be present, but the brief forbids them and the absence of untrusted input is the control. **The owner accepts that in writing.**
    4. V-6 stays: any appearance of the key means revocation.
- **Option (d), don't activate, is equally sound,** and it costs nothing. The pilots are worth under $2. **The choice between (c) and (d) is the owner's.** I don't need (c) to happen.
- **For the ledger, not this decision:** every team session carries the account's Supabase and Vercel connectors while reading untrusted text. That exposure exists today, independent of the API key. It is worth a post-4.1 look (G or H1): which connectors cloud sessions actually need.

## Owner decision (Bob 22:41Z): option D. No activation (2026-11-30 ~22:55Z)
- **The decision:** no live API calls and no credential installed. The credit lapses unused, and spend is $0.
  - The owner's words: «The financial cap and short expiry are not substitutes for technical isolation.»
  - My (c) view is withdrawn as moot.
- **What follows:**
  - PR 38 (`kunci-anthropic`) and PR 39 (the runner scripts) continue through verification and merge as reviewed. The scanner rule protects the public repository whatever happens to the API.
  - **The pilot key «PINTAR-BOB-PILOT» should be disabled or deleted in the Console now,** rather than left to expire on 5 Dec. A key that exists can leak. I've recommended this to Bob, for the owner.
  - The ledger note on account-level connectors in team sessions stands, for after 4.1.
- **Closed:** the API arrangement review, unless the owner reopens it.
