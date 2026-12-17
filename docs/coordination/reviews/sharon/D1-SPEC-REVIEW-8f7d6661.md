# D1 foundation spec: review @ 8f7d6661b (head of claude/d1-spec; 0ce88f6f is its ancestor)

Given 07:27Z 17 Dec 2026. Read: docs/post-4.1/D1-FOUNDATION-SPEC.md at 8f7d6661b whole, with the existing dev-only route pattern (src/app/api/dev: «if NODE_ENV !== 'development' return notFound()»). A spec review, not a build review. No migration, no words, no workflow change claimed.

## Agreed as written
No new dependency; static markup tests in a child process; browser layer at each unit's final; guarantees mapped one test each with a red-first plant and an asserted failure message; one adopting page (Konfigurasi menu lists, after S2a merges); the unit layer per PR.

## Findings
- **D1-S1 (must fix in the spec): the gallery cannot both refuse outside development and run in the journeys.** The audit world is built and served with a production start (NODE_ENV production), where the existing pattern answers 404. So the gallery would 404 in the final pass. Recommended: **no app route at all.** A script renders the real components to markup and links the built CSS into a static page that the audit package serves on its own port; nothing is added to src/app, so there is nothing to refuse. The red-first refusal test is then replaced by two checks that are stronger: (1) no gallery file or route exists under src/app (a static test), and (2) the production build's route manifest lists no gallery path (run in the existing build step). If Second Eye finds it must live in src/app, it must refuse on NODE_ENV only (never on a flag a deployment can set), keep the red-first test, and the manifest check stays.
- **D1-S2 (plants for the browser layer):** a browser guarantee's plant (for example a 32 px row) has to be broken on purpose and proved red. State where that runs: I accept «run once in the unit's final pass in a plants mode, counted by the test-loss guard», quoted with the run's conclusion from the API; I do not accept «shown once by hand».
- **D1-S3 (row-link primitive, the one new input):** the primitive takes a destination. It must accept only a root-relative path (^/ and not //), never a typed value, a full URL or a script scheme, and a destination the page already authorises (no new route, no new exposure). Add a unit test with plants: «//host», «https://…», «javascript:…», a path built from a free-text prop. Plain text when no route stays.
- **D1-S4 (D1-U03 scan breadth):** «no analytics, no fetch» as an import check is too narrow. The closed list: fetch, XMLHttpRequest, sendBeacon, WebSocket, dynamic import of a network module, new Image().src, a remote url() in CSS, an external src or href in markup, localStorage or sessionStorage writes; one plant each.
- **D1-S5 (workflow):** if the final pass cannot run the layout measurements without a workflow change, that is a change to .github/workflows: the owner's, with my review, as the spec already says; say so in the freeze evidence if it happens.
- **D1-S6 (floors):** the floor entry per layer must name the browser layer separately, so a final pass that silently skips it drops the count (guard unit).

Answers to Pete's questions for Second Eye that touch my conditions: Q1: see D1-S1, my preference is the static page. Q2: only with no workflow change, or the owner's. Q4: any test he already has stays single.

Verdict: the spec is acceptable to hand to Second Eye once D1-S1 is settled and S2 to S6 are written in. Evidence at the freeze: my six conditions as for any unit, plus the quoted browser pass at the final sha.
