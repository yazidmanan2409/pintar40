# Proposed environment change: add ghcr.io and pkg-containers.githubusercontent.com (2026-12-07 ~09:05Z)

Owner-requested review (owner 08:57Z, via Bob 08:59Z). The proposal is to add two exact hosts to the «Default» cloud environment (personal; all of the owner's sessions): `ghcr.io` and `pkg-containers.githubusercontent.com` (ghcr's blob host). Nothing else changes:
- network access stays limited;
- the existing hosts, package-manager and MCP settings are unchanged;
- no secret, no variable, no setup script.

The reason given: fresh sessions have no cached images; Docker Hub returns 429; public.ecr.aws reports «data limit exceeded»; and the proxy refuses ghcr's blob host. So the local stack cannot start.

## What I checked (main 49399e9d)
- `scripts/dev/images.lock` pins six images by sha256 digest: supabase/postgres, gotrue, storage-api, postgrest, kong and mailpit.
- `siap.sh` `tarik()` pulls `<repo>@<digest>` and retags. `punya_digest()` accepts an image only if one of its RepoDigests ends in `@<digest>`, whatever the registry. A pull **by digest** is content-verified by the runtime, so the registry it comes from cannot change the bytes. For siap's own pulls, the claim «a registry change cannot change what runs» holds.
- **Two gaps between the proposal and that claim:**
  1. **siap does not pull from ghcr today.** `<repo>@<digest>` with no registry resolves to Docker Hub. The two hosts help only the Supabase CLI's own fallback pulls (siap's and kelas.sh's error patterns name «failed to pull docker image from all registries» and ghcr), and those pull **by tag**, not by digest.
  2. **siap never checks which image the running stack containers use.** If the CLI pulls a tag from ghcr instead of using the digest-pinned local image, the stack runs an image the lock never pinned, and nothing says so.

## Verdict: MET, with conditions
The hosts are acceptable:
- They are two exact names, read-only in practice (anonymous pulls, no credential stored).
- The images are from the same publishers.
- The exposure added is small next to the registries already reachable.

The conditions are on the code path that uses them, not on the hosts:
- **C1 (the change as proposed):** only those two exact hosts. No wildcard, no ghcr credential, no variable, no setup script. Network stays limited.
- **C2 (siap):** any pull siap makes from ghcr uses the lock's digest (`ghcr.io/<repo>@sha256:…`), never a tag.
  - A digest that ghcr does not serve fails closed as `INFRA image`, with no tag fallback.
  - Any change to `images.lock` (repository or digest) is a supply-chain change that I review.
- **C3 (what runs):** after `supabase start`, the image of each running stack container is checked against the lock's digests, with a log line per container.
  - This is needed because the CLI's own fallback pulls by tag from ghcr.
  - Alternatively, show once, from a siap or preflight log, that the CLI uses siap's digest-pinned local images and pulls nothing itself.
  - Until C3 holds, local db results stay the runner's word, as they are today. CI remains the authority.
- **Observation:** «Default» applies to every session of the owner's, whatever the repository. A per-repository environment would be the narrower place for a need only this repository has. That is the owner's choice; I raise it, I do not condition on it.

Bob may submit the proposal now on C1. C2 and C3 are for whoever next changes siap.sh, and I review them there.
