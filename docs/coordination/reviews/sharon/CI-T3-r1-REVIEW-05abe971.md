# CI-T3 · PR #95 · supply-chain review of 05abe971f0dca59ea16c7d870f5ff78da1001115 (base = main 1dbd4144)

Read by Sharon, 16 Dec 2026, given 21:08Z (clock read). Read-only on the exact head. NOT a FINAL: ci 49903963212 and journeys 49903974722 were in progress at the read.

## Supply chain: MET
- Diff: two files, +3/-3: ci.yml (1 line) and audit-journeys.yml (2 lines). Each swaps `axllent/mailpit:v1.31.3` for `ghcr.io/axllent/mailpit:v1.31.3@sha256:ed9b00c6…d10d`. Nothing else; siap.sh and images.lock untouched; no `.github` change beyond these lines.
- Same software, same version, same digest as images.lock (line 13). The only new thing is the registry host: ghcr.io, the upstream author's own namespace, on the GitHub platform the repository already runs on. No new dependency, plugin, action or service.
- I checked from the registry: an anonymous read (no credential) of ghcr.io/v2/axllent/mailpit/manifests for tag v1.31.3 returns docker-content-digest sha256:ed9b00c6…d10d, an OCI image index, and the pinned digest resolves to the same index. A pull by digest fails closed if the content differs.
- The readiness gate ignores the registry host in an image name (siap-digest.test.ts, scripts/dev/README.md), so the gate's rule stands; no selftest reads these workflow lines.
- Workflow change: owner-approved (Bob), and this is my review, as CLAUDE.md requires.

## Open before a FINAL
ci 49903963212 (pull_request) and journeys 49903974722 (dispatch, ref = head): conclusions from the API when they end; the first real proof is that the Mailpit step pulls.
