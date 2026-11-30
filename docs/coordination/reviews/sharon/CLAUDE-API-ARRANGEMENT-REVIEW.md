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
