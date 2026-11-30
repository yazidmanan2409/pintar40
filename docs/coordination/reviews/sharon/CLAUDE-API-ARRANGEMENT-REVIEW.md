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
