// The walk's gate (Bob 6 Dec 22:57Z, the owner's three gaps; and 23:00Z: inside scripts/dev/siap.sh, automated, never a
// manual step). The walks call it themselves:
//   gerbang()        before a step runs: `siap.sh --tanpa-pulih --app` with SIAP_APP_DIR (the product's worktree),
//                    SIAP_SHA (AUDIT_SHA, the commit under test) and SIAP_KELUAR (the evidence folder): disk, runtime,
//                    images, stack, the app on the port is the stamped product, the evidence folder is writable
//   periksaMigrasi() after each world load (which resets the database to the product's migrations): the same siap.sh
//                    with SIAP_APP_DIR: INFRA migrations unless the latest applied migration is the product's latest file
// Each ends in siap's own READY or one named INFRA cause; on INFRA the walk exits 3 with no step run.
// The siap.sh used is AUDIT_SIAP when set (the audit tooling's checkout), else the product worktree's own.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

function siap(appDir, args, env) {
  const skrip = process.env.AUDIT_SIAP ?? join(appDir, "scripts", "dev", "siap.sh");
  if (!existsSync(skrip)) throw new Error(`INFRA gate: no siap.sh at ${skrip}`);
  try {
    return execFileSync("bash", [skrip, ...args], { encoding: "utf8", env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    const out = String(e.stdout ?? "") + String(e.stderr ?? "");
    const baris = out.split("\n").filter(Boolean);
    throw new Error(baris.find((l) => l.startsWith("INFRA")) ?? `INFRA gate: siap.sh exited ${e.status}: ${baris.slice(-2).join(" | ")}`);
  }
}

/**
 * The remote branch's head, read with git ls-remote (Bob 7 Dec 05:35Z, against walking a head that a newer one has replaced).
 * AUDIT_BRANCH names the branch under test; unset, nothing is checked and null is returned. A read that fails is recorded
 * with sha null (the verdict is then STALE: a head that cannot be read cannot be confirmed).
 */
export function kepalaRemote(appDir) {
  const cabang = (process.env.AUDIT_BRANCH ?? "").trim();
  if (!cabang) return null;
  const waktu = new Date().toISOString();
  try {
    const o = execFileSync("git", ["-C", appDir, "ls-remote", "origin", `refs/heads/${cabang}`], { encoding: "utf8", timeout: 30000, stdio: ["ignore", "pipe", "pipe"] }).trim();
    return { cabang, sha: o.split(/\s+/)[0] || null, waktu, ...(o ? {} : { galat: "the branch is not on the remote" }) };
  } catch (e) { return { cabang, sha: null, waktu, galat: String(e.message).split("\n")[0].slice(0, 120) }; }
}

/** Before a step runs. Returns what it read; throws Error("INFRA <cause>: …") otherwise. */
export function gerbang({ appDir, out }) {
  const sha = (process.env.AUDIT_SHA ?? "").trim();
  const keluaran = siap(appDir, ["--tanpa-pulih", "--app"], { SIAP_APP_DIR: appDir, SIAP_SHA: sha, SIAP_KELUAR: out });
  return { sha, migrasi: null, appDir, kepalaAwal: kepalaRemote(appDir), siap: keluaran.trim().split("\n").filter((l) => /ok|READY/.test(l)) };
}

/** After each world load: INFRA migrations unless the database carries the product's latest migration. */
export function periksaMigrasi(appDir) {
  const keluaran = siap(appDir, ["--tanpa-pulih", "--app"], { SIAP_APP_DIR: appDir, SIAP_SHA: (process.env.AUDIT_SHA ?? "").trim() });
  return (keluaran.match(/migrations ok \((\d+)\)/) ?? [null, null])[1];
}
