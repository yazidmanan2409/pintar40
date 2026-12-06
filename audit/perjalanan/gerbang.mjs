// The walk's own gate (Bob 6 Dec 22:57Z, the owner's three gaps; scripts/dev/siap.sh already gates disk, runtime, images,
// stack health and port). Before a walk starts, three more conditions, each failing as ONE named INFRA cause, with no step
// run and no evidence written:
//   INFRA (migrations)  the local database's latest applied migration equals the product's latest migration file
//                       (a walk that loads the world itself checks it after each load: periksaMigrasi)
//   INFRA (app)         the app answering on APP_URL is the product under test: the process serving the port runs from
//                       APP_DIR, and that build was stamped with AUDIT_SHA (audit/perjalanan/bangun-app.sh writes
//                       .next/AUDIT_SHA after a build; a build without the stamp, or older than the stamp, is refused)
//   INFRA (output)      the evidence folder exists or can be made, and is writable
// AUDIT_SHA names the product commit under test (the full sha); APP_DIR is the product's worktree (default: this checkout).
import { execFileSync } from "node:child_process";
import { accessSync, constants, mkdirSync, readFileSync, readdirSync, readlinkSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DB = process.env.SUPABASE_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

function gagal(sebab, rincian) {
  const e = new Error(`INFRA (${sebab}): ${rincian}`);
  e.infra = sebab;
  throw e;
}

/** The pid listening on a TCP port, read from /proc (no ss/lsof needed): the socket's inode, then the process holding it. */
function pemegangPort(port) {
  const hex = port.toString(16).toUpperCase().padStart(4, "0");
  const inode = new Set();
  for (const f of ["/proc/net/tcp", "/proc/net/tcp6"]) {
    let isi = "";
    try { isi = readFileSync(f, "utf8"); } catch { continue; }
    for (const baris of isi.split("\n").slice(1)) {
      const k = baris.trim().split(/\s+/);
      if (k.length > 9 && k[1].endsWith(`:${hex}`) && k[3] === "0A") inode.add(k[9]);
    }
  }
  if (!inode.size) return null;
  for (const pid of readdirSync("/proc").filter((d) => /^\d+$/.test(d))) {
    let fds = [];
    try { fds = readdirSync(`/proc/${pid}/fd`); } catch { continue; }
    for (const fd of fds) {
      let l = "";
      try { l = readlinkSync(`/proc/${pid}/fd/${fd}`); } catch { continue; }
      const m = l.match(/^socket:\[(\d+)\]$/);
      if (m && inode.has(m[1])) return pid;
    }
  }
  return null;
}

/** INFRA (migrations) unless the local database's latest applied migration equals the product's latest file. */
export function periksaMigrasi(appDir) {
  const berkas = readdirSync(join(appDir, "supabase", "migrations")).filter((f) => /^\d+_.*\.sql$/.test(f)).sort();
  const terakhirBerkas = berkas.length ? berkas[berkas.length - 1].split("_")[0] : null;
  let terakhirDb = null;
  try {
    terakhirDb = execFileSync("psql", [DB, "-X", "-qAt", "-c", "select max(version) from supabase_migrations.schema_migrations"], { encoding: "utf8" }).trim() || null;
  } catch (e) { gagal("migrations", `the local database could not be read: ${String(e.message).split("\n")[0]}`); }
  if (!terakhirBerkas || terakhirDb !== terakhirBerkas) {
    gagal("migrations", `the database's latest applied migration is ${terakhirDb ?? "none"}, the product's latest file is ${terakhirBerkas ?? "none"} (${appDir})`);
  }

  return terakhirDb;
}

/** Throws INFRA (<cause>) on the first unmet condition; returns what it read when all three hold. */
export function gerbang({ appDir, appUrl, out, migrasi = true }) {
  const sha = (process.env.AUDIT_SHA ?? "").trim();
  if (!/^[0-9a-f]{40}$/.test(sha)) gagal("app", "AUDIT_SHA must name the product commit under test (the full 40-character sha)");

  const terakhirDb = migrasi ? periksaMigrasi(appDir) : null;

  // 2. the app serving the port is this product, built from AUDIT_SHA
  const port = new URL(appUrl).port || "80";
  const pid = pemegangPort(Number(port));
  if (!pid) gagal("app", `nothing is listening on port ${port}`);
  let cwd = null;
  try { cwd = readlinkSync(`/proc/${pid}/cwd`); } catch { cwd = null; }
  if (cwd !== appDir) gagal("app", `the process on port ${port} (pid ${pid}) runs from ${cwd ?? "an unreadable folder"}, not ${appDir}`);
  const cap = join(appDir, ".next", "AUDIT_SHA");
  let dicap = null;
  try { dicap = readFileSync(cap, "utf8").trim(); } catch { dicap = null; }
  if (dicap !== sha) gagal("app", `the build in ${appDir} is stamped ${dicap ?? "with nothing"} (.next/AUDIT_SHA), not ${sha}; build it with audit/perjalanan/bangun-app.sh`);
  const head = execFileSync("git", ["-C", appDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (head !== sha) gagal("app", `${appDir} is checked out at ${head}, not ${sha}`);
  try {
    if (statSync(join(appDir, ".next", "BUILD_ID")).mtimeMs > statSync(cap).mtimeMs + 1000) gagal("app", "the build is newer than its stamp: rebuild with audit/perjalanan/bangun-app.sh");
  } catch (e) { if (e.infra) throw e; gagal("app", `no build in ${appDir}/.next`); }

  // 3. the evidence folder
  try {
    mkdirSync(out, { recursive: true });
    accessSync(out, constants.W_OK);
    const coba = join(out, `.gerbang-${process.pid}`);
    writeFileSync(coba, "ok"); rmSync(coba);
  } catch (e) { gagal("output", `the evidence folder ${out} is not writable: ${String(e.message).split("\n")[0]}`); }

  return { sha, migrasi: terakhirDb, pid, appDir, out };
}
