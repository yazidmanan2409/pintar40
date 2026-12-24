/**
 * THE PRE-RUN CHECK (Sharon, PRERUN-CHECK-ACCEPTANCE.md, F1 to F8; the owner: it «must demonstrate that it detects
 * actual infrastructure failures»). One check, asked by every entry point that reads the database, BEFORE the first row.
 * It reads only: no repair, no reset, no retry. A refusal is VOID (exit 3): no PASS or FAIL row, never green, never red.
 * There is no switch that skips it. What it cannot read, it refuses: an unknown is never a pass.
 *
 *   F1 nothing answers as the database        F5 a needed variable is unset, or Auth, REST or the mail sink is down
 *   F2 not the repository's migrations        F6 something else holds the database's port
 *   F3 not as `supabase db reset` left it     F7 the check could not run, or could not read an answer
 *   F4 a process or session left behind       F8 another run holds this database
 *
 * F3 compares transaction ids: every row, function, trigger, policy or relation written after the reset is newer than
 * the reset's own last seed row (supabase_migrations.seed_files; a clone: pintar_dev.golden). A function restored to
 * its own words is newer too. NOT DETECTED: rows that were only deleted, sequences that advanced, and cluster settings
 * of roles. A NARROWED run (--only or a pattern) looks at F3 too and prints what it finds by name, but does not refuse
 * for it, because two CI red cases write to the database and then run their test; and it says that it is not
 * acceptance evidence for a head (the Chief Architect and Sharon, 22 Dec). Every other fault refuses every run.
 *
 * F8 is an advisory lock on the database, held by one idle session until the runner's process ends (it writes
 * nothing). A database reset ends that session, so the lock covers one runner's run. A caller that starts runners of
 * its own (redcase-local, preflight) only asks that the lock is free: it must not refuse its own children.
 *
 *   node scripts/dev/periksa-awal.mjs --perlu=db[,network,mailsink,app] [--db-url=URL] [--akan-reset]
 */
import { spawn, spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { connect } from "node:net";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const KUNCI = 7411202612; // the advisory lock's key, one per database

/** the variables each facility needs: unset counts as the facility being down (named, never a value) */
const VARIABEL = {
  db: ["SUPABASE_DB_URL"],
  network: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"],
  mailsink: ["PINTAR_SMTP_HOST", "PINTAR_SMTP_PORT", "PINTAR_SMTP_USER", "PINTAR_SMTP_PASSWORD"],
  app: ["CARD_PEPPER", "CARD_EMAIL_DOMAIN", "CERT_SECRET_KEY_V1"],
};

const tersambung = (host, port) => new Promise((ya) => {
  const s = connect({ host, port });
  const akhir = (v) => { s.destroy(); ya(v); };
  s.setTimeout(3000, () => akhir(false));
  s.once("connect", () => akhir(true));
  s.once("error", () => akhir(false));
});

const tanya = (url, sql) => {
  const r = spawnSync("psql", ["-XqAt", "-v", "ON_ERROR_STOP=1", "-c", sql, url], {
    encoding: "utf8", timeout: 60_000,
    env: { ...process.env, PGCONNECT_TIMEOUT: "5", PGOPTIONS: "-c statement_timeout=20000 -c lock_timeout=5000" },
  });
  if (r.error) return { galat: r.error.code === "ENOENT" ? "psql is not installed or not on PATH" : `psql: ${r.error.message}` };
  if (r.status !== 0) return { galat: (r.stderr || `psql exit ${r.status}`).trim().split("\n")[0].slice(0, 200) };
  return { baris: r.stdout.split("\n").filter(Boolean) };
};

/** F8: take the lock and keep the session that holds it. Resolves "dipegang", "sibuk" or an error's text. */
function kunci(url) {
  return new Promise((ya) => {
    const p = spawn("psql", ["-XqAt", url], { stdio: ["pipe", "pipe", "pipe"], env: { ...process.env, PGCONNECT_TIMEOUT: "5" } });
    let galat = "";
    const waktu = setTimeout(() => { p.kill(); ya({ hasil: "the lock's session did not answer within 15 s" }); }, 15_000);
    const selesai = (v) => { clearTimeout(waktu); ya(v); };
    p.on("error", (e) => selesai({ hasil: e.message }));
    p.stderr.on("data", (d) => { galat += d; });
    p.on("exit", () => selesai({ hasil: galat.trim().split("\n")[0] || "the lock's session ended" }));
    p.stdout.once("data", (d) => {
      const dapat = String(d).trim() === "t";
      if (!dapat) p.kill();
      else { p.unref(); p.stdin.unref(); p.stdout.unref(); p.stderr.unref(); }
      selesai({ hasil: dapat ? "dipegang" : "sibuk", proses: p });
    });
    p.stdin.write(`select pg_try_advisory_lock(${KUNCI});\n`);
  });
}

const SEGAR_SQL = (tanda) => `
with t as (select min(age(xmin)) a from ${tanda}),
baru as (
  select n.nspname || '.' || c.relname as apa,
         (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I where age(xmin) < %s', n.nspname, c.relname, (select a from t)), false, true, '')))[1]::text::bigint as n
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where c.relkind = 'r' and (n.nspname = 'public' or (n.nspname = 'auth' and c.relname in ('users', 'identities', 'sessions')))
  union all
  select 'function ' || p.oid::regprocedure::text, 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname in ('public', 'selftest') and age(p.xmin) < (select a from t)
  union all
  select 'trigger ' || g.tgname, 1 from pg_trigger g join pg_class c on c.oid = g.tgrelid join pg_namespace n on n.oid = c.relnamespace
   where not g.tgisinternal and n.nspname = 'public' and age(g.xmin) < (select a from t)
  union all
  select 'policy ' || y.polname, 1 from pg_policy y join pg_class c on c.oid = y.polrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and age(y.xmin) < (select a from t)
  union all
  select 'relation ' || c.relname, 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and age(c.xmin) < (select a from t)
)
select apa || '|' || n from baru where n > 0 order by apa`;

/**
 * `perlu`: the facilities the selected tests need ("db", "network", "mailsink", "app"). `sempit`: a narrowed run.
 * `akanReset`: the caller resets the database itself before it reads it, so F2 and F3 are not asked. `pegang`: keep
 * the F8 lock while this process lives. Returns the faults (none: the run may start) and what to say.
 */
export async function periksaAwal({ perlu, env = process.env, dbUrl = env.SUPABASE_DB_URL, appPort = 3999, sempit = false, akanReset = false, pegang = true }) {
  const salah = [];
  const catatan = [];
  const tolak = (kode, baris, obat) => salah.push({ kode, baris, obat });
  if (sempit) catatan.push("a targeted run is never acceptance evidence for a head");
  const butuh = new Set(perlu);
  if (butuh.has("app") || butuh.has("mailsink")) butuh.add("db");
  if (butuh.size === 0) return { salah, catatan: ["this selection reads no database: none was checked"] };

  // F5: a variable that is not set
  for (const [fasilitas, nama] of Object.entries(VARIABEL)) {
    if (!butuh.has(fasilitas)) continue;
    for (const v of nama) {
      if (v === "SUPABASE_DB_URL" ? !dbUrl : !env[v]) tolak("F5", `${v} is not set, and the selected tests need it (${fasilitas})`, `set ${v}`);
    }
  }

  // F5: Auth, REST, the mail sink
  const url = env.NEXT_PUBLIC_SUPABASE_URL, anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (butuh.has("network") && url && anon) {
    for (const [nama, jalur] of [["Auth", "/auth/v1/health"], ["REST", "/rest/v1/"]]) {
      const ok = await fetch(`${url}${jalur}`, { headers: { apikey: anon }, signal: AbortSignal.timeout(8000) }).then((r) => r.ok, () => false);
      if (!ok) tolak("F5", `${nama} does not answer at ${url}${jalur}`, "start the stack: supabase start");
    }
  }
  if (butuh.has("mailsink")) {
    const api = await fetch("http://127.0.0.1:54324/api/v1/info", { signal: AbortSignal.timeout(3000) }).then((r) => r.ok, () => false);
    const smtp = await tersambung("127.0.0.1", 54325);
    if (!api || !smtp) tolak("F5", `the mail sink does not answer (API :54324 ${api ? "ok" : "no"}, SMTP :54325 ${smtp ? "ok" : "no"})`, "start mailpit on 54324 and 54325");
  }

  // F4: a server left on the app port
  if (butuh.has("app") && await tersambung("127.0.0.1", appPort)) {
    tolak("F4", `something already listens on the app port ${appPort}: a server left from an earlier run would answer the app tests`, `stop it (ss -ltnp 'sport = :${appPort}' names it)`);
  }

  if (!butuh.has("db") || !dbUrl) return { salah, catatan };

  // F1, F6, F7: does anything answer, and as a database
  let host, port;
  try { ({ hostname: host, port } = new URL(dbUrl)); } catch { tolak("F7", "the database URL cannot be read", "check SUPABASE_DB_URL"); return { salah, catatan }; }
  const tahu = spawnSync("psql", ["--version"], { stdio: "ignore" });
  if (tahu.status !== 0) { tolak("F7", "psql is not installed or not on PATH: the database cannot be read", "install psql"); return { salah, catatan }; }
  const hidup = tanya(dbUrl, "select 1");
  if (hidup.galat) {
    if (await tersambung(host, Number(port || 5432))) {
      tolak("F6", `something answers on ${host}:${port} but not as this database (${hidup.galat}): another process holds the port, or the database is still starting`, `ss -ltnp 'sport = :${port}' names the holder`);
    } else {
      tolak("F1", `nothing answers on ${host}:${port}: the database is not running (${hidup.galat})`, "start the stack: supabase start (is Docker running?)");
    }
    return { salah, catatan };
  }

  // F8: one run at a time on one database. Without `pegang` the session ends at once, and its lock with it
  let k;
  if (pegang) k = await kunci(dbUrl);
  else {
    const r = tanya(dbUrl, `select pg_try_advisory_lock(${KUNCI})`);
    k = { hasil: r.galat ?? (r.baris[0] === "t" ? "bebas" : "sibuk") };
  }
  if (k.hasil === "sibuk") {
    // the other run's own work would read as the faults below, so only this is said
    tolak("F8", "another run holds this database", "run one after the other, or give each its own clone: npm run db:clone");
    return { salah, catatan };
  }
  if (k.hasil !== "dipegang" && k.hasil !== "bebas") tolak("F7", `the run's lock could not be taken: ${k.hasil}`, "see the database's log");

  // F4: a session holding locks or an open transaction
  const sesi = tanya(dbUrl, `select pid || '|' || state || '|' || coalesce(round(extract(epoch from now() - xact_start))::text, '?') from pg_stat_activity
    where datname = current_database() and pid <> pg_backend_pid()
      and ((state like 'idle in transaction%' and xact_start < now() - interval '3 seconds')
        or (backend_type = 'client backend' and xact_start < now() - interval '10 seconds'))`);
  if (sesi.galat) tolak("F7", `the sessions could not be read: ${sesi.galat}`, "see the database's log");
  for (const b of sesi.baris ?? []) {
    const [pid, keadaan, detik] = b.split("|");
    tolak("F4", `database session ${pid} is left ${keadaan}, its transaction ${detik} s old`, `end its process, or: select pg_terminate_backend(${pid})`);
  }

  if (akanReset) catatan.push("this step resets the database itself: its state before the reset is not asked");
  // F2: the repository's migrations, exactly
  const terap = akanReset ? { baris: null } : tanya(dbUrl, "select version from supabase_migrations.schema_migrations order by version");
  if (terap.galat) tolak("F7", `the migration history could not be read: ${terap.galat}`, "end a session that holds it, or: supabase db reset --local");
  else if (terap.baris) {
    const berkas = readdirSync(join(repo, "supabase", "migrations")).map((n) => /^(\d+)_.*\.sql$/.exec(n)?.[1]).filter(Boolean);
    const ada = new Set(terap.baris), mau = new Set(berkas);
    const kurang = berkas.filter((v) => !ada.has(v)), lebih = terap.baris.filter((v) => !mau.has(v));
    if (kurang.length || lebih.length) {
      tolak("F2", `the database is not at the repository's migrations: ${kurang.length} not applied${kurang.length ? ` (${kurang.slice(0, 3).join(", ")})` : ""}, ${lebih.length} not in the repository${lebih.length ? ` (${lebih.slice(0, 3).join(", ")})` : ""}`, "supabase db reset --local");
    }
  }

  // F3: nothing written since the reset
  if (!akanReset) {
    const tanda = tanya(dbUrl, "select case when to_regclass('supabase_migrations.seed_files') is not null and exists (select 1 from supabase_migrations.seed_files) then 'supabase_migrations.seed_files' when to_regclass('pintar_dev.golden') is not null then 'pintar_dev.golden' else '' end");
    if (tanda.galat || !tanda.baris?.[0]) tolak("F3", `whether this database is as reset cannot be told (${tanda.galat ?? "no seed record and no golden stamp"})`, "supabase db reset --local, or npm run db:clone");
    else {
      const baru = tanya(dbUrl, SEGAR_SQL(tanda.baris[0]));
      if (baru.galat) tolak("F7", `what was written since the reset could not be read: ${baru.galat}`, "see the database's log");
      else if (baru.baris.length) {
        // the product's own things first, so that the first names are the ones that matter
        const sebut = baru.baris.map((b) => { const [apa, n] = b.split("|"); return apa.startsWith("function ") || n === "1" ? apa : `${apa} (${n} rows)`; })
          .sort((x, y) => Number(x.includes(" selftest.") || x.startsWith("selftest.")) - Number(y.includes(" selftest.") || y.startsWith("selftest.")));
        const daftar = `${sebut.length} thing(s) written since, such as ${sebut.slice(0, 8).join(", ")}${sebut.length > 8 ? `, and ${sebut.length - 8} more` : ""}`;
        if (sempit) catatan.push(`the database is not as reset: ${daftar}; not refused, because this is a targeted run`);
        else tolak("F3", `the database is not as reset: ${daftar}`, "supabase db reset --local");
      }
    }
  }
  if (salah.length && k.hasil === "dipegang") k.proses.stdin.end();
  return { salah, catatan };
}

/** The lines a refused start says: what, and its remedy. No PASS or FAIL row. */
export function kalimatVoid(salah) {
  return [
    `PRE-RUN CHECK: VOID, ${salah.length} fault(s). Nothing was run: this is neither a pass nor a failure of any test.`,
    ...salah.map((s) => `  VOID ${s.kode}  ${s.baris}\n           remedy: ${s.obat}`),
  ];
}

// no top-level await: selftest/run.ts loads this file as CommonJS, which cannot wait for a module that awaits
async function perintah() {
  const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
  const { salah, catatan } = await periksaAwal({
    perlu: (arg("perlu") ?? "db").split(",").filter(Boolean),
    dbUrl: arg("db-url") ?? process.env.SUPABASE_DB_URL,
    appPort: Number(process.env.SELFTEST_APP_PORT ?? 3999),
    akanReset: process.argv.includes("--akan-reset"),
    pegang: false,
  });
  for (const c of catatan) process.stdout.write(`pre-run check: ${c}\n`);
  if (salah.length) { process.stderr.write(`${kalimatVoid(salah).join("\n")}\n`); process.exit(3); }
  process.stdout.write("pre-run check: ok\n");
  process.exit(0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) void perintah();
