/**
 * The readiness gate checks WHAT RUNS, and pulls only by digest (Sharon, ENV-GHCR-HOSTS.md: C2 and C3 of the registry
 * change, and her rulings on the gap-2 items, item 2: «C3 must catch it … the PR shows a test where an unpinned
 * container makes C3 fail»), red first. Everything below executes the real scripts/dev/siap.sh, sourced for its
 * functions only (SIAP_FUNGSI_SAJA=1), against a stub `docker` on the PATH that reports the containers and the
 * repository digests a case names. Nothing needs a database, a docker daemon or the network.
 *
 *   SIP-01  every running stack container is on the lock's digest for its repository: «digests ok», exit 0, one line
 *           each: and a container whose image name carries a registry host (ghcr.io/…) is still judged by its digest
 *   SIP-02  a container whose image carries ANOTHER digest than the lock's (a retag of foreign bytes) is FOREIGN: INFRA
 *           image, exit 3, the container named
 *   SIP-03  an UNPINNED container, one whose repository is not in images.lock at all (supabase/mailpit:v1.30.2, which a
 *           start path that does not exclude Mailpit runs), is FOREIGN: INFRA image, exit 3, named, with the reason
 *   SIP-04  C2: dipin refuses every pull reference that is not <repo>@sha256:<64 hex> (a tag, a short digest), accepts
 *           one that is, with or without a registry host in front
 *   SIP-05  no stack container at all is INFRA stack, never «ok»; and the gate's own flow runs the digest check after
 *           the stack check and before the port check
 *   SIP-06  plants, each must turn the check it belongs to red: the foreign check turned into a pass (SIP-02, SIP-03),
 *           the pin guard turned into a pass (SIP-04), the flow without the digest check (SIP-05)
 */
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

type Cont = { name: string; image: string; digests: string[] };

/** The lock's lines: [image reference, digest]. */
function lock(repoRoot: string): Array<[string, string]> {
  return readFileSync(join(repoRoot, "scripts", "dev", "images.lock"), "utf8").split("\n")
    .filter((l) => l.trim() !== "" && !l.startsWith("#")).map((l) => l.trim().split(/\s+/).slice(0, 2) as [string, string]);
}
const repoDe = (ref: string) => ref.replace(/:[^:/]*$/, "");

/** One container per lock line, each on exactly the lock's digest (Mailpit is CI's separate sink, named `mailpit`). */
function patuh(repoRoot: string): Cont[] {
  return lock(repoRoot).map(([ref, dg]) => {
    const repo = repoDe(ref);
    return { name: repo === "axllent/mailpit" ? "mailpit" : `supabase_${repo.split("/").pop()}_pintar40`, image: ref, digests: [`${repo}@${dg}`] };
  });
}

// `docker ps`, `docker inspect -f '{{.Image}}' <name>` and `docker image inspect <id> --format …`, as siap.sh asks them
const STUB = `#!/usr/bin/env bash
case "$1" in
  ps) cat "$STUB_DIR/containers.txt" ;;
  inspect) echo "id:$4" ;;
  image) n="\${3#id:}"; cat "$STUB_DIR/digests/$n" 2>/dev/null ;;
  *) exit 0 ;;
esac
`;

/** A repo-like folder holding the real gate (with a plant, if given) and a stub docker reporting these containers. */
function rig(root: string, repoRoot: string, conts: Cont[], plant?: [string, string]) {
  const r = join(root, "repo");
  mkdirSync(join(r, "scripts", "dev"), { recursive: true });
  let siap = readFileSync(join(repoRoot, "scripts", "dev", "siap.sh"), "utf8");
  if (plant) {
    if (!siap.includes(plant[0])) throw new Error(`the plant could not be made in siap.sh: «${plant[0].slice(0, 70)}» not found`);
    siap = siap.split(plant[0]).join(plant[1]);
  }
  writeFileSync(join(r, "scripts", "dev", "siap.sh"), siap);
  for (const f of ["tapis.sh", "images.lock"]) copyFileSync(join(repoRoot, "scripts", "dev", f), join(r, "scripts", "dev", f));
  const bin = join(root, "bin"); mkdirSync(bin);
  writeFileSync(join(bin, "docker"), STUB); chmodSync(join(bin, "docker"), 0o755);
  const fx = join(root, "fx"); mkdirSync(join(fx, "digests"), { recursive: true });
  writeFileSync(join(fx, "containers.txt"), conts.map((c) => `${c.name} ${c.image}`).join("\n") + (conts.length ? "\n" : ""));
  for (const c of conts) writeFileSync(join(fx, "digests", c.name), c.digests.join("\n") + "\n");
  return { repo: r, bin, fx };
}

type Run = { code: number; out: string; last: string };
/** Source the gate for its functions only, then run `call` in that shell. */
function runGate(root: string, rg: { repo: string; bin: string; fx: string }, call: string): Run {
  const r = spawnSync("bash", ["-c", `r="$1"; shift; SIAP_FUNGSI_SAJA=1 source "$r/scripts/dev/siap.sh"; ${call}`, "siap-digest", rg.repo], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${rg.bin}:${process.env.PATH}`, STUB_DIR: rg.fx, SIAP_LOG_DIR: join(root, "log"), SIAP_JEJAK_DIR: join(root, "jejak"), HOME: root },
  });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
  const lines = out.split("\n").filter((l) => l.trim() !== "");
  return { code: r.status ?? -1, out, last: lines[lines.length - 1] ?? "" };
}

const withRoot = async <T>(f: (root: string) => Promise<T> | T): Promise<T> => {
  const root = mkdtempSync(join(tmpdir(), "pintar-sip-"));
  try { return await f(root); } finally { rmSync(root, { recursive: true, force: true }); }
};

const UNOS = "sha256:" + "1".repeat(64), DUA = "sha256:" + "2".repeat(64);

/** What a clean gate says for these containers; null when it does, else what is wrong. */
function cekOk(run: Run, n: number): string | null {
  const salah: string[] = [];
  if (run.code !== 0) salah.push(`exit ${run.code}, expected 0`);
  if (!new RegExp(`^siap: digests ok \\(${n} running stack containers on the lock's digests\\)$`, "m").test(run.out)) salah.push(`no «digests ok (${n} running stack containers …)» line`);
  if ((run.out.match(/^siap: digest \S+ ok /gm) ?? []).length !== n) salah.push(`not one «digest <name> ok» line per container (${n})`);
  if (/FOREIGN|^INFRA/m.test(run.out)) salah.push("a FOREIGN or INFRA line was printed");
  return salah.length ? salah.join("; ") : null;
}

/** What a gate that meets a container off the lock says; null when it says it, else what is wrong. */
function cekForeign(run: Run, name: string, why: RegExp): string | null {
  const salah: string[] = [];
  if (run.code !== 3) salah.push(`exit ${run.code}, expected 3`);
  if (!new RegExp(`^siap: digest ${name} FOREIGN `, "m").test(run.out)) salah.push(`no «digest ${name} FOREIGN» line`);
  if (!why.test(run.out)) salah.push(`the FOREIGN line does not say why (${why})`);
  if (!new RegExp(`^INFRA image: running stack container\\(s\\) not on the lock's digests:.* ${name}\\b`, "m").test(run.out)) salah.push(`the last word is not «INFRA image: … ${name}»`);
  if (/^siap: digests ok/m.test(run.out)) salah.push("«digests ok» was printed with a container off the lock");
  return salah.length ? salah.join("; ") : null;
}

function cekPin(refs: { refused: string[]; accepted: string[] }, run: (ref: string) => Run): string | null {
  const salah: string[] = [];
  for (const ref of refs.refused) {
    const r = run(ref);
    if (r.code !== 3 || !/^INFRA image: refused a pull not pinned by digest/m.test(r.out)) salah.push(`«${ref}» was not refused (exit ${r.code}, «${r.last}»)`);
  }
  for (const ref of refs.accepted) {
    const r = run(ref);
    if (r.code !== 0 || r.out.trim() !== "") salah.push(`«${ref}» was refused or said something (exit ${r.code}, «${r.last}»)`);
  }
  return salah.length ? salah.join("; ") : null;
}

const MAIL_TAG = "axllent/mailpit:v1.31.3";
const PIN_REFS = {
  refused: [MAIL_TAG, `axllent/mailpit@sha256:abc`, `axllent/mailpit@sha256:${"g".repeat(64)}`, `ghcr.io/axllent/mailpit:latest`],
  accepted: [`axllent/mailpit@${UNOS}`, `ghcr.io/axllent/mailpit@${DUA}`],
};

export const siapDigestTests: SelfTest[] = [
  {
    id: "SIP-01",
    run: async (ctx) => withRoot((root) => {
      const c = new Checks();
      const conts = patuh(ctx.repoRoot);
      // the CLI may pull a lock image from another registry: its name then carries the host, its digest is the lock's
      const gotrue = conts.find((x) => x.image.startsWith("supabase/gotrue"));
      if (gotrue) gotrue.image = `ghcr.io/${gotrue.image}`;
      const run = runGate(root, rig(root, ctx.repoRoot, conts), "cek_digest_jalan");
      const salah = cekOk(run, conts.length);
      c.expect(salah === null, `every container on the lock's digest: ${salah}`);
      c.expect(!!gotrue && /^siap: digest supabase_gotrue_pintar40 ok /m.test(run.out), "the container whose image name carries ghcr.io was not judged by its digest");
      return c.verdict(`${conts.length} running stack containers, each on the lock's digest for its repository (one carrying a registry host in its name): «digests ok», exit 0, a line each`);
    }),
  },
  {
    id: "SIP-02",
    run: async (ctx) => withRoot((root) => {
      const c = new Checks();
      const conts = patuh(ctx.repoRoot);
      const kong = conts.find((x) => x.image.startsWith("kong"))!;
      kong.digests = [`kong@${UNOS}`];   // another digest than the lock's, under the lock's tag
      const run = runGate(root, rig(root, ctx.repoRoot, conts), "cek_digest_jalan");
      const salah = cekForeign(run, kong.name, /the lock pins sha256:/);
      c.expect(salah === null, `a container on a foreign digest: ${salah}`);
      c.expect(conts.filter((x) => x !== kong).every((x) => new RegExp(`^siap: digest ${x.name} ok `, "m").test(run.out)), "the other containers were not reported ok");
      return c.verdict("a container carrying another digest than the lock's (a retag of foreign bytes) is FOREIGN: INFRA image, exit 3, named; the others stay ok");
    }),
  },
  {
    id: "SIP-03",
    run: async (ctx) => withRoot((root) => {
      const c = new Checks();
      const conts = patuh(ctx.repoRoot);
      // the CLI's own Mailpit, which a stack start that does not exclude `mailpit` runs; it is not in images.lock
      conts.push({ name: "supabase_inbucket_pintar40", image: "supabase/mailpit:v1.30.2", digests: [`supabase/mailpit@${DUA}`] });
      const run = runGate(root, rig(root, ctx.repoRoot, conts), "cek_digest_jalan");
      const salah = cekForeign(run, "supabase_inbucket_pintar40", /supabase\/mailpit is not in images\.lock/);
      c.expect(salah === null, `an unpinned container: ${salah}`);
      return c.verdict("an unpinned container (supabase/mailpit:v1.30.2, a repository the lock does not hold) makes C3 red: FOREIGN with its reason, INFRA image, exit 3, named");
    }),
  },
  {
    id: "SIP-04",
    run: async (ctx) => withRoot((root) => {
      const c = new Checks();
      const rg = rig(root, ctx.repoRoot, patuh(ctx.repoRoot));
      const salah = cekPin(PIN_REFS, (ref) => runGate(root, rg, `dipin "${ref}"`));
      c.expect(salah === null, `the pin guard: ${salah}`);
      return c.verdict(`dipin refuses ${PIN_REFS.refused.length} references that are not <repo>@sha256:<64 hex> (a tag, a short digest, a non-hex digest) with exit 3, and accepts ${PIN_REFS.accepted.length} that are, with or without a registry host`);
    }),
  },
  {
    id: "SIP-05",
    run: async (ctx) => withRoot((root) => {
      const c = new Checks();
      const run = runGate(root, rig(root, ctx.repoRoot, []), "cek_digest_jalan");
      c.expect(run.code === 3 && /^INFRA stack: no running stack container to check$/m.test(run.out) && !/digests ok/.test(run.out),
        `no container at all: exit ${run.code}, last «${run.last}»`);
      const text = readFileSync(join(ctx.repoRoot, "scripts", "dev", "siap.sh"), "utf8");
      c.expect(/^cek_disk; cek_runtime; cek_images; cek_stack; cek_digest_jalan; cek_port$/m.test(text),
        "the gate's flow does not run cek_digest_jalan after cek_stack and before cek_port");
      return c.verdict("a stack with no container is INFRA stack, never «ok»; and the gate runs the digest check after the stack check and before the port check");
    }),
  },
  {
    id: "SIP-06",
    run: async (ctx) => {
      const c = new Checks();
      const plants: Array<{ nama: string; plant: [string, string]; kes: (root: string, rg: ReturnType<typeof rig>) => string | null; conts?: (x: Cont[]) => Cont[] }> = [
        {
          nama: "the foreign check turned into a pass (an off-lock container no longer collected)", plant: ['bad="$bad $name"', ":"],
          conts: (x) => { x.push({ name: "supabase_inbucket_pintar40", image: "supabase/mailpit:v1.30.2", digests: [`supabase/mailpit@${DUA}`] }); return x; },
          kes: (root, rg) => cekForeign(runGate(root, rg, "cek_digest_jalan"), "supabase_inbucket_pintar40", /supabase\/mailpit is not in images\.lock/),
        },
        {
          nama: "a foreign digest taken as ok", plant: ['echo "$ids" | grep -q "@$dg\\$"', "true"],
          conts: (x) => { x.find((y) => y.image.startsWith("kong"))!.digests = [`kong@${UNOS}`]; return x; },
          kes: (root, rg) => cekForeign(runGate(root, rg, "cek_digest_jalan"), "supabase_kong_pintar40", /the lock pins sha256:/),
        },
        {
          nama: "the pin guard turned into a pass", plant: ['[[ "$1" =~ @sha256:[0-9a-f]{64}$ ]] ||', "true ||"],
          kes: (root, rg) => cekPin(PIN_REFS, (ref) => runGate(root, rg, `dipin "${ref}"`)),
        },
        {
          nama: "the flow without the digest check", plant: ["cek_stack; cek_digest_jalan; cek_port", "cek_stack; cek_port"],
          kes: (root) => /^cek_disk; cek_runtime; cek_images; cek_stack; cek_digest_jalan; cek_port$/m.test(readFileSync(join(root, "repo", "scripts", "dev", "siap.sh"), "utf8")) ? null : "the flow does not run the digest check",
        },
      ];
      for (const p of plants) {
        await withRoot((root) => {
          try {
            const rg = rig(root, ctx.repoRoot, (p.conts ?? ((x: Cont[]) => x))(patuh(ctx.repoRoot)), p.plant);
            c.expect(p.kes(root, rg) !== null, `the plant «${p.nama}» passes its check (it proves nothing)`);
          } catch (e) {
            c.expect(false, `the plant «${p.nama}» could not run: ${(e as Error).message}`);
          }
        });
      }
      return c.verdict(`${plants.length} plants, each caught: an off-lock container not collected, a foreign digest taken as ok, the pin guard turned off, the flow without the digest check`);
    },
  },
];
