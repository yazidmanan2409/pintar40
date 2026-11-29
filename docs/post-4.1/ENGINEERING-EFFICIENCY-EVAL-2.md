# Engineering efficiency, round 2: seven candidates plus the plugin-free alternative (Bob, 30 Nov 2026)

**Brief:** the owner's AI Engineering Efficiency Assessment of 30 Nov.

**Read-only throughout:**
- nothing was installed, configured or run, and there was no live experiment and no spend;
- the repositories were shallow-cloned into the scratchpad, read, then deleted;
- there were no PINTAR changes, and AR-A was not disturbed.

**Labels:**
- **[V]** verified in the source or the official docs;
- **[DEV]** a developer's claim;
- **[COM]** a community report;
- **[ASM]** an engineering assumption.

Popularity was not counted as evidence.

**How it was researched:** three parallel read-only subagents, then consolidated by Bob, who checked their claims against PINTAR's repository.

## 0 · Corrections before anything else

1. **PINTAR did not adopt `addyosmani/agent-skills`.**
   - On 25 Nov it adopted Claude Code's **native Agent Skills** feature, with **seven in-house skills** in `.claude/skills/` and a `CLAUDE.md` index (PR #34, `2c96bdd2`).
   - `addyosmani/agent-skills` is a separate third-party collection, assessed below as candidate E2.
2. **One subagent reported "no root CLAUDE.md in PINTAR". That is wrong.**
   - It read Bob's working branch, not main.
   - Main has `CLAUDE.md` (52 lines, 680 words) and the seven skills (about 2,500 words, loaded on demand) [V].
   - So subagents and sessions started on main inherit the rules index [V, per the docs: non-fork subagents inherit the CLAUDE.md hierarchy].
3. **This assessment produced its own measured data point** for the subagent question in §3:
   - the three research subagents used **116,594 + 155,282 + 134,449 = 406,325 tokens**, 105 to 181 s each [V, from the harness usage report];
   - the coordinator's context received three summaries of about 1,000 to 1,500 words.

   That is the trade in one picture: **the coordinator's context stays small, and the total spent is large.**

## 1 · Comparison matrix

Columns:
- **Useful:** practical usefulness to PINTAR.
- **Tokens / Time:** potential savings.
- **Quality:** impact on engineering quality.
- **Security:** security risk.
- **Complexity:** implementation complexity.
- **Overhead:** operational overhead.
- **Evidence:** evidence confidence.

| Candidate | Useful | Tokens | Time | Quality | Security | Complexity | Overhead | Evidence | **Classification** |
|---|---|---|---|---|---|---|---|---|---|
| **A · claude-mem** (thedotmack, v17.1.0, Apache-2.0) | Low | **Unmeasured, possibly negative.** Every tool event costs a Haiku summarisation call on the plan [V]; there is no published net saving, and its own README says so [V] | Unknown | Risk: lossy LLM summaries with no staleness or precedence logic; a "My Rules" file imports into the global CLAUDE.md beside owner rulings [V] | **High.** 10 hooks on every session and subagent, verification sessions included [V]; all tool output goes to the summariser [V]; PostHog telemetry and auto-update on by default [V]; no encryption at rest [V] | High: Node, Bun, uv, Chroma, a worker daemon | High | Low: no independent evidence | **Reject** |
| **B · Find Skills** (vercel-labs/skills v1.9.1, MIT) | None | None | None | Risk: unreviewed third-party prompts; its "quality check" is install counts and stars [V] | **High.** It steers towards `npx skills add -g -y` (global, no confirmation) [V]; telemetry on by default [V]; Snyk "ToxicSkills" found malicious skills on skills.sh [COM] | Low to install, high to govern | Medium | Medium | **Reject** |
| **C · AnyDoc** (most likely firecrawl/anydoc v0.2.5, MIT; about 85% confidence, since the name is ambiguous) | Low: about 4% of `docs/` is pdf, xlsx or docx, and 96% is already Markdown or images [V, file count] | Small and occasional [ASM]; zero for Markdown [V] | Small | Unknown: PDFs are "out of scope" in its own benchmark [V]; accuracy figures are the vendor's LLM-judged scores [DEV] | Low by default (the Rust core is local, with no telemetry [V]). **The hosted-OCR option sends the whole document to Firecrawl** [V] and must be forbidden | Medium | Low | Low: 4 months old, pre-1.0, no independent PDF test | **Defer** |
| **D · claude-code-setup** (Anthropic official plugin, v1.0.0, Apache-2.0; community projects share the name) | Low | None | None | Its recommendations for PINTAR would be mostly hooks, MCP servers, plugins and a Supabase server with direct database writes [V for its tables, ASM for its output], all of which ENG-GUARD-01 or the release rules forbid | Low (read-only skill [DEV]; it does web searches [V]) | Running it means installing a plugin, which is forbidden | Low | Medium: the best provenance of the set | **Defer** (its Markdown can be read by hand if ever wanted) |
| **E1 · Native Agent Skills (PINTAR's own)** | High | On-demand loading: about 680 words always loaded, plus about 2,500 when needed [V] | Unmeasured | Rules stay at their authority; enforcement does not depend on a skill [V] | Low: Markdown only, guarded by ENG-GUARD-01 and guard-scan [V] | Done | Low | **Early observations only** (§2) | **Already adopted** |
| **E2 · addyosmani/agent-skills** (v0.6.18, MIT) | Low | — | — | **Conflicts:** feature flags, and "deploy to production with the flag OFF" [V], against PINTAR's no-"for later"-code rule and owner-gated releases; its TDD is weaker than PINTAR's red-first [V] | Medium: a plugin, hooks and executables in skill folders [V], all forbidden by ENG-GUARD-01 | Medium | Medium | Medium | **Reject** as adopted. Its accessibility checklist could be read as reference material, if Sharon wishes |
| **F · Caveman** (v5.0.0, Apache-2.0) | Low | **Its own benchmark: 3% median output saving over a plain «Answer concisely.»** (n=10, one run, output only) [V], while adding about 1,160 input tokens per session [DEV, «not measured yet»] | Negligible | **Risk:** its rule «errors quoted exact, shortest decisive line only» trims verification output [V], against «verification evidence is never lossy»; dropped articles add ambiguity [ASM] | Medium: SessionStart, **SubagentStart** (into every subagent, verification included) and other hooks [V]; the CLI telemetry is opt-out [V]; its cloud routing must never be used | Medium | Medium | Medium: its own data argues against it | **Reject.** Use the plain instruction (G) |
| **§3 · Native coordinator and fresh subagents** | Medium, for bounded work | **Raises the total** [V]: each fresh subagent builds its own cache, and Anthropic reports about 4× (agent) to 15× (multi-agent) a chat's tokens [V]. Measured here: about 406k tokens for three research tasks [V]. It protects the coordinator's context; it does not cut the total | Saves elapsed time through parallel work [V here: 3 tasks in about 3 min] | Helps with breadth (sweeps, research); **hurts independence and continuity** where the coordinator writes the reviewer's brief [ASM]; there is a risk of confident, incomplete summaries [ASM] | Low: permissions, hooks and CLAUDE.md apply in subagents [V] | Native | Medium (briefs) | Medium | **Recommend controlled evaluation, as a complement only.** PINTAR already does this for research; it never replaces Sharon's or Daisy's independent sessions |
| **G · Plugin-free alternative** (one standing instruction plus native features) | **High** | Likely the largest per unit of effort [ASM]: Caveman's own control arm shows a plain «Answer concisely.» captures nearly all the gain [V]. Skills on demand, `/compact <instructions>` and prompt caching are already native [V] | Modest [ASM] | **Neutral to positive.** PINTAR's wording forbids dropping evidence or qualifications | Lowest: no new code, network or hooks | One line in `CLAUDE.md`, a guidance path needing Sharon's review | None | Medium (official docs, and the competitors' own control arms) | **Recommend controlled evaluation** |

## 2 · Our Agent Skills (E1): implementation, safeguards and early observations

**What is in place:**
- `CLAUDE.md` holds the «Never», «Always» and «Enforcement» lists and the skills table.
- Seven skills, each naming its authority, which governs where they differ.
- `ENG-GUARD-01` allows no hooks, MCP servers or plugins, keeps skill folders to Markdown only, and checks the index matches the skills.
- `guard-scan` runs under the required verdict and fails closed.

All of this is on main and green at `a72203d8` [V].

**The measurement programme:** ENGINEERING-EFFICIENCY-EVAL §3. It runs to 10 Dec and measures four things:
- tokens on comparable tasks;
- session recovery;
- governance errors per change;
- rework.

**Early observations: not results.** There has been about one working day since adoption, because of the weekend pause.
- **Pointers used:** briefs on 30 Nov cited skills and rules by name in place of restating them, for example «pintar-release-governance, pintar-verification», «CLAUDE.md «Always»» and «COMMON-CAUSES §9» [V, Bob's messages].
- **Rules applied without restating them:**
  - a code-read-only branch was sent back to be walked twice, the «belum» state and the sealed title [V];
  - the guidance-path rule caught Z-UX's workflow change before it ran [V].
- **A governance slip of the kind the skills target, caught by review rather than by a skill:** Sharon's pre-build premise («nothing constrains forked chains») missed an existing index (`certificates_one_sealed_replacement`). Second Eye's walk caught it. Logged as one instance against `pintar-impact`.
- **Not yet measured:** tokens and resume cost. The L-160 baseline (127,871 / 129,194 tokens) is still the only token baseline.

**Overlap:**
- B and D push the opposite way: more plugins and hooks.
- E2 duplicates parts of it, and conflicts with it.
- G complements it: one line in the same `CLAUDE.md`.

## 3 · The simplest combination likely to give the greatest measurable benefit

1. **Keep E1 as it is**, and let its measurement run to 10 Dec undisturbed.
2. **Add the plugin-free standing instruction (G) to `CLAUDE.md`**, as one line under «Always»: «Be concise. Preserve all material information, evidence, qualifications and technical accuracy. Remove unnecessary prose, repetition and irrelevant context.»
   - It needs Sharon's review (a guidance path) and the owner's approval.
   - Timing: either on 10 Dec, so it doesn't confound E1's measurement, or now as a separately measured arm, which is the owner's choice.
3. **Use fresh subagents only for bounded, read-only breadth work** (research, sweeps, inventories), with a written brief and returned evidence references. Never for independent verification.
4. **Measure with the native `/usage` and `/context`**, recorded per task in the existing §3 log.
5. **A no-tool observation to test** [ASM, from the Claude Code costs documentation]: waking idle long-context sessions is a named cost driver. PINTAR's relay pattern (Bob forwarding A's message to B) wakes two sessions per exchange. Batching relays, and giving specialists direct lines where governance allows, may save more than any plugin. It belongs in the benchmark as arm H.

**No plugin is recommended.**

## 4 · Benchmark plan (for G, the §3 subagent pattern and H; nothing runs without owner approval)

- **Baseline:** the current workflow (E1, no conciseness line), on the current model.
- **Arms:**
  - **G:** baseline plus the instruction;
  - **S:** a bounded task delegated to a fresh subagent against the coordinator doing it inline;
  - **H:** batched relays against one message per event.
- **Tasks**, one representative of each:
  1. implement a small, closed AR finding again in a throwaway worktree;
  2. debug a recorded CI red (the A1-S08 race, from its log);
  3. verify a frozen candidate (reproduce one plant red, then green);
  4. write a closure-record entry;
  5. recover context after a resume (time and calls to the first useful action).
- **Runs:** at least 3 per arm per task, the same model and effort, fresh worktrees, and synthetic data only.
- **Measures:**
  - input, output and cache-read/write tokens (`/usage` plus the session usage records);
  - subagent tokens, separately;
  - elapsed time;
  - correctness (the task's own tests);
  - verification quality, judged **blind** by Sharon (security) and Daisy (words) on whether material evidence and qualifications are preserved;
  - rework count;
  - governance compliance (any «Never» breach fails the run);
  - cost, as a share of plan usage.
- **Rules:**
  - report the median and range;
  - no conclusion from a single run;
  - an arm that loses any material evidence fails, whatever its saving;
  - unmeasurable items are stated, not estimated.
- **Limitations to state up front:**
  - n is small;
  - plan usage is not billed per token, so cost is relative;
  - model updates during the window would confound results.

## 5 · Security and governance

- **Sharon's review is required** for the candidates recommended for evaluation:
  - **G**, one `CLAUDE.md` line, a guidance path;
  - **the §3 subagent pattern**, which brings no new code or network but does change how verification independence is protected.
- **A, B, E2 and F are rejected on security and governance grounds**, before any token argument:
  - hooks into verification sessions;
  - default telemetry;
  - auto-install;
  - lossy evidence handling;
  - rules competing with owner rulings.
- **C and D are deferred:** they are not needed, and both would need installation to run.
- **Every safeguard stays in force.** Nothing here was installed or changed.

## Sources

- github.com/thedotmack/claude-mem (9e8f6f8);
- github.com/JuliusBrussee/caveman (a8c62ab: HONEST-NUMBERS.md, SECURITY.md);
- github.com/vercel-labs/skills (e7fd0e9);
- github.com/addyosmani/agent-skills (e997ac5);
- github.com/anthropics/claude-plugins-official (claude-code-setup);
- github.com/firecrawl/anydoc and pypi.org/project/firecrawl-anydoc (0.2.5);
- code.claude.com/docs: sub-agents, costs, prompt-caching, context-window;
- anthropic.com/engineering/multi-agent-research-system;
- Snyk ToxicSkills [COM];
- wavect.io and file2markdown.ai reviews of AnyDoc [COM].

The JetBrains study cited by Caveman could not be opened from this session; it is unverified.
