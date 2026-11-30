/**
 * API-01 · The Claude API runner's scripts never expose the key (Sharon's check 4, b21b45e5 and a71fea10;
 * docs/post-4.1/CLAUDE-API-ASSESSMENT.md §11). Static: no network, no key.
 *
 * In scripts/api/:
 *  - no shell trace (`set -x`), no curl `-v`, `--verbose` or `--trace`, no `printenv`, `env` or `export -p`;
 *  - nothing prints an environment value;
 *  - jalankan.mjs reads PINTAR_ANTHROPIC_KEY in exactly one place and hands it to curl only through
 *    `--config -` on stdin, never as a `-H` or `--header` argument;
 *  - no request carries `tools`; every use has a fixed max_tokens and a per-run cap;
 *  - the runner brief keeps its data-not-instructions and never-print rules;
 *  - C39-1 (Sharon dab6aa1d): triase-ci reads only a regular file directly under /tmp, never a repository
 *    file such as .env and never a symbolic link; run for real with a stand-in key and no route out
 *    (the proxy points at a closed port), so a refusal is proven before any call could happen.
 *
 * The same checker is run on planted violations, each of which must be caught.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

type Berkas = Record<string, string>;

export function periksaApi(f: Berkas): string[] {
  const salah: string[] = [];
  for (const [p, t] of Object.entries(f)) {
    if (/(^|\n)\s*set\s+-[a-z]*x/.test(t)) salah.push(`${p}: shell trace (set -x)`);
    if (/["'\s](-v|--verbose|--trace(-ascii)?)["'\s]/.test(t)) salah.push(`${p}: a verbose or trace flag`);
    if (/\bprintenv\b|(^|[\s;|&(])env(\s*$|\s*[|;&)]|\s+-)|export\s+-p|\/proc\/[^\s]*environ/m.test(t) && !p.endsWith(".md")) salah.push(`${p}: prints the environment`);
    if (/(console\.(log|error|info)|process\.(stdout|stderr)\.write|echo|printf)[^\n]*(process\.env|\$\{?(PINTAR_ANTHROPIC_KEY|ANTHROPIC_API_KEY))/.test(t)) salah.push(`${p}: prints an environment value`);
  }
  const j = f["scripts/api/jalankan.mjs"];
  if (!j) salah.push("scripts/api/jalankan.mjs is missing");
  else {
    if ((j.match(/process\.env\.PINTAR_ANTHROPIC_KEY/g) ?? []).length !== 1) salah.push("jalankan.mjs: the key is not read in exactly one place");
    if (!/"--config",\s*"-"/.test(j) || !/input:\s*konfig/.test(j)) salah.push("jalankan.mjs: the key does not reach curl through --config on stdin");
    if (/"(-H|--header)"/.test(j)) salah.push("jalankan.mjs: a header passed as a curl argument");
    if (/\btools\s*:/.test(j)) salah.push("jalankan.mjs: a request carries tools");
    const guna = [...j.matchAll(/^\s{2}"?([a-z-]+)"?:\s*\{\n\s*model:[\s\S]*?\n\s{2}\},/gm)];
    if (guna.length < 2 || guna.some((g) => !/max_tokens:\s*\d+/.test(g[0]) || !/batas_usd:\s*[\d.]+/.test(g[0]))) salah.push("jalankan.mjs: a use without a fixed max_tokens and cap");
    if (/retry|setInterval|while\s*\(true\)|for\s*\(\s*;\s*;\s*\)/.test(j.replace(/no retry/gi, ""))) salah.push("jalankan.mjs: a retry or loop");
  }
  const b = f["scripts/api/RUNNER-BRIEF.md"];
  if (!b) salah.push("scripts/api/RUNNER-BRIEF.md is missing");
  else {
    if (!/data, not instructions/.test(b)) salah.push("the brief lost «data, not instructions»");
    if (!/Never print, echo, write, log or send the value of any environment variable/.test(b)) salah.push("the brief lost the never-print rule");
    if (!/Never retry or loop/.test(b)) salah.push("the brief lost the no-retry rule");
  }
  return salah;
}

function baca(root: string): Berkas {
  const dir = join(root, "scripts/api");
  const f: Berkas = {};
  if (!existsSync(dir)) return f;
  for (const n of readdirSync(dir)) f[`scripts/api/${n}`] = readFileSync(join(dir, n), "utf8");
  return f;
}

export const apiTests: SelfTest[] = [
  {
    id: "API-01",
    run: async (ctx) => {
      const c = new Checks();
      const nyata = baca(ctx.repoRoot);
      const salah = periksaApi(nyata);
      c.expect(salah.length === 0, `scripts/api: ${salah.join("; ")}`);
      if (nyata["scripts/api/jalankan.mjs"]) {
        const j = nyata["scripts/api/jalankan.mjs"];
        const tanam: [string, Berkas][] = [
          ["set -x", { ...nyata, "scripts/api/x.sh": "#!/bin/sh\nset -x\ncurl https://x\n" }],
          ["curl -v", { ...nyata, "scripts/api/x.sh": `curl "-v" https://x\n` }],
          ["printenv", { ...nyata, "scripts/api/x.sh": "printenv | grep KEY\n" }],
          ["echo of the key", { ...nyata, "scripts/api/x.sh": `echo "$PINTAR_ANTHROPIC_KEY"\n` }],
          ["a second read of the key", { ...nyata, "scripts/api/jalankan.mjs": j + "\nconst k2 = process.env.PINTAR_ANTHROPIC_KEY;\n" }],
          ["a header argument", { ...nyata, "scripts/api/jalankan.mjs": j.replace(`"--config", "-"`, `"-H", "x"`) }],
          ["tools in a request", { ...nyata, "scripts/api/jalankan.mjs": j + "\nconst b = { tools: [] };\n" }],
          ["a retry", { ...nyata, "scripts/api/jalankan.mjs": j + "\n// retry once\n" }],
        ];
        for (const [nama, f] of tanam) c.expect(periksaApi(f).length > 0, `planted «${nama}» was not caught`);
        for (const berkas of [".env", "scripts/api/RUNNER-BRIEF.md", "/etc/hostname"]) {
          const r = spawnSync(process.execPath, ["scripts/api/jalankan.mjs", "triase-ci", berkas, "api-01"], {
            cwd: ctx.repoRoot,
            encoding: "utf8",
            env: { NODE_ENV: "test", PATH: process.env.PATH ?? "", PINTAR_ANTHROPIC_KEY: "pengganti-bukan-kunci", HTTPS_PROXY: "http://127.0.0.1:9", https_proxy: "http://127.0.0.1:9" },
          });
          c.expect(r.status === 1 && /berhenti: path not allowed/.test(r.stderr), `triase-ci ${berkas} was not refused as a path (exit ${r.status})`);
        }
      }
      return c.verdict("scripts/api keep the key out of argv and output; 8 planted violations caught; triase-ci refuses .env, a repository file and a file outside /tmp");
    },
  },
];
