/**
 * CI-T2 · THE STACK'S HOST PORTS (owner approval 16 Dec; Chief Architect's order; Sharon reviews). Three narrow parts, each a test of
 * the source that carries it. NEITHER the diagnostic NOR the protection is a proven root-cause correction of CI-W54322.
 *
 *   CIT2-D01  DIAGNOSTIC: when a stack start fails, .github/actions/local-stack/action.yml says what holds ports 54320-54329
 *             (listening AND connected sockets with the owning process where visible, the reserved-ports value read back,
 *             the containers), at the first failure and again after the retry fails; it names only those ports and prints no
 *             environment, no secret, no process list; every line is best effort and cannot fail the step.
 *
 *   CIT2-P01  PREVENTIVE: the reservation of ports 54320-54329 is APPENDED to what the runner already reserves (never replaced), is
 *             read back, and fails the step on a miss (.github/actions/local-stack/reserve-ports.sh); the same lines are the FIRST
 *             step of every job, in every workflow, that starts a stack (the local-stack action or `supabase start`), and no
 *             workflow or action still carries the replacing form; the local-stack action calls the script as well.
 *
 *   CIT2-T01  TIMES: with SELFTEST_TIMING_FILE set, selftest/run.ts writes one JSON line per test (id, runner, status, ms), one per
 *             section (db, build, static, app, total) and one header; unset, it writes nothing; a write that fails is dropped and is
 *             never a failure; the result each test adds is unchanged; the CI selftest job sets the file and uploads it whatever the
 *             result, and uploads that file alone.
 */
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { baris, catat, type CatatanWaktu } from "./waktu";

const ACTION = ".github/actions/local-stack/action.yml";
const SKRIP = ".github/actions/local-stack/reserve-ports.sh";

/** the diagnostic's problems in an action's text; empty when it is as ruled */
export function periksaDiagnosis(action: string): string[] {
  const salah: string[] = [];
  const mulai = action.indexOf("porta() {");
  const akhir = mulai >= 0 ? action.indexOf("\n        }\n", mulai) : -1;
  const badan = mulai >= 0 && akhir > mulai ? action.slice(mulai, akhir) : "";
  if (!badan) return ["the action has no porta() diagnostic"];
  if (!/ss -tanpe /.test(badan)) salah.push("the diagnostic does not list listening AND connected sockets with their process (ss -tanpe)");
  if (!/sport ge :54320 and sport le :54329/.test(badan) || !/dport ge :54320 and dport le :54329/.test(badan)) salah.push("the diagnostic does not name exactly ports 54320-54329 as source and destination");
  if (!/sysctl -n net\.ipv4\.ip_local_reserved_ports/.test(badan)) salah.push("the reserved-ports value is not read back in the diagnostic");
  if (!/docker ps -a --format/.test(badan)) salah.push("the diagnostic does not list the containers");
  for (const linha of badan.split("\n").filter((l) => /^\s+\(/.test(l))) {
    if (!/\|\| true\)?\s*$/.test(linha)) salah.push(`a diagnostic line can fail the step: ${linha.trim().slice(0, 80)}`);
  }
  if (/\b(printenv|env\b|set -x|ps aux|ps -ef|cat \/proc|secrets\.|\$\{\{|SERVICE_ROLE|ANON_KEY|PASSWORD|TOKEN)/.test(badan.replace(/ip_local/g, ""))) {
    salah.push("the diagnostic can print an environment, a secret or the process list");
  }
  const sesudah = action.slice(akhir);
  const dipanggil = (sesudah.match(/\bporta\b/g) ?? []).length;
  if (dipanggil < 2) salah.push(`porta is called ${dipanggil} time(s) after its definition: at the first failure and after the retry fails are both owed`);
  if (!/\|\| \{ echo "::warning::the retry failed too[^}]*porta; exit 1; \}/.test(sesudah)) salah.push("the retry's failure does not say the ports and still fail the step");
  return salah;
}

/** the code lines (no comment, no blank, no shebang) of the script */
export const barisKode = (teks: string) => teks.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

/** the problems of the script itself */
export function periksaSkrip(skrip: string): string[] {
  const salah: string[] = [];
  if (!/cur="\$\(sysctl -n net\.ipv4\.ip_local_reserved_ports\)"/.test(skrip)) salah.push("the script does not read the setting it finds");
  if (!/sudo sysctl -q -w "net\.ipv4\.ip_local_reserved_ports=\$\{cur:\+\$cur,\}54320-54329"/.test(skrip)) salah.push("the script does not APPEND the stack's range to the setting it found");
  if (/ip_local_reserved_ports=54320-54329/.test(skrip)) salah.push("the script carries the replacing form");
  if (!/now="\$\(sysctl -n net\.ipv4\.ip_local_reserved_ports\)"/.test(skrip)) salah.push("the script does not read the setting back");
  if (!/seq 54320 54329/.test(skrip) || !/exit 1/.test(skrip)) salah.push("the script does not check each of the ten ports and fail on a miss");
  if (!/set -euo pipefail/.test(skrip)) salah.push("the script can continue after a failed command");
  return salah;
}

type Pekerjaan = { berkas: string; nama: string; teks: string };
/** every job of a workflow file, as text */
export function pekerjaanDari(berkas: string, teks: string): Pekerjaan[] {
  const dalam = teks.split(/^jobs:\s*$/m)[1] ?? "";
  const bagian = dalam.split(/^  ([A-Za-z0-9_-]+):\s*$/m);
  const out: Pekerjaan[] = [];
  for (let i = 1; i < bagian.length; i += 2) out.push({ berkas, nama: bagian[i]!, teks: bagian[i + 1] ?? "" });
  return out;
}
const memulaiStack = (j: Pekerjaan) => /uses: \.\/\.github\/actions\/local-stack|^\s+(?:npx --no-install )?supabase start\b/m.test(j.teks);

/** the job's first step, as text: from `steps:` to the next step at the same indent */
export function langkahPertama(j: Pekerjaan): string {
  const a = j.teks.search(/^    steps:\s*$/m);
  if (a < 0) return "";
  const sisa = j.teks.slice(a).split("\n").slice(1);
  const out: string[] = [];
  for (const l of sisa) {
    if (out.length > 0 && /^      - /.test(l)) break;
    out.push(l);
  }
  return out.join("\n");
}

/** the problems of the workflows and the action against the script */
export function periksaPekerjaan(daftar: Pekerjaan[], skrip: string, action: string): string[] {
  const salah: string[] = [];
  const kode = barisKode(skrip).filter((l) => l !== "");
  let n = 0;
  for (const j of daftar.filter(memulaiStack)) {
    n++;
    const pertama = langkahPertama(j);
    const barisPertama = barisKode(pertama);
    const tanpaNama = barisPertama.filter((l) => !l.startsWith("- name:") && l !== "run: |");
    if (!/^\s+- name: Reserve the stack's host ports first/m.test(pertama)) salah.push(`${j.berkas} · ${j.nama}: the first step is not the port reservation`);
    else if (tanpaNama.join("\n") !== kode.join("\n")) salah.push(`${j.berkas} · ${j.nama}: the reservation's lines differ from reserve-ports.sh`);
  }
  if (n < 10) salah.push(`only ${n} stack-starting job(s) found; ten are known`);
  for (const j of daftar) if (/ip_local_reserved_ports=54320-54329/.test(j.teks)) salah.push(`${j.berkas} · ${j.nama}: still carries the replacing form`);
  if (/ip_local_reserved_ports=54320-54329/.test(action)) salah.push("the local-stack action still carries the replacing form");
  if (!/bash "\$GITHUB_ACTION_PATH\/reserve-ports\.sh"/.test(action)) salah.push("the local-stack action does not run reserve-ports.sh");
  return salah;
}

/** the problems of run.ts's wiring and of the CI job, as text */
export function periksaWaktu(runTs: string, ci: string): string[] {
  const salah: string[] = [];
  if (!/const WAKTU = process\.env\.SELFTEST_TIMING_FILE \|\| undefined;/.test(runTs)) salah.push("run.ts does not read SELFTEST_TIMING_FILE");
  if (!/catat\(WAKTU, \{ kind: "test", id: test\.id, runner, status: v\.ok \? "PASS" : "FAIL", ms: sejak\(t0\) \}\);/.test(runTs)) salah.push("run.ts does not time each test");
  for (const n of ["db", "build", "static", "app", "total"]) {
    if (!new RegExp(`catat\\(WAKTU, \\{ kind: "section", name: "${n}", ms: sejak\\(`).test(runTs)) salah.push(`run.ts does not time the ${n} section`);
  }
  if (!/catat\(WAKTU, \{ kind: "run", contract:/.test(runTs)) salah.push("run.ts writes no header line");
  if (!/\n    out\.push\(\{ id: test\.id, runner, status: v\.ok \? "PASS" : "FAIL", detail: v\.detail \}\);\n/.test(runTs)) salah.push("the result each test adds is no longer exactly what it was");
  const job = ci.slice(ci.indexOf("  selftest:"), ci.indexOf("  verdict:"));
  if (!/SELFTEST_TIMING_FILE: \$\{\{ runner\.temp \}\}\/selftest-timing\.jsonl/.test(job)) salah.push("the CI selftest job does not set the timing file");
  const up = /- name: "The run's times[^\n]*\n\s+if: always\(\)\n\s+uses: actions\/upload-artifact@[0-9a-f]{40} # v4[^\n]*\n\s+with:\n\s+name: selftest-timing\n\s+path: \$\{\{ runner\.temp \}\}\/selftest-timing\.jsonl\n/.exec(job);
  if (!up) salah.push("the CI selftest job does not upload the timing file alone, whatever the result");
  return salah;
}

/** the helper's behaviour, run: returns problems */
export function periksaPembantu(): string[] {
  const salah: string[] = [];
  const dir = mkdtempSync(join(tmpdir(), "waktu-"));
  try {
    const f = join(dir, "t.jsonl");
    const rek: CatatanWaktu[] = [
      { kind: "run", contract: "x", started_at: "2026-12-16T00:00:00.000Z" },
      { kind: "test", id: "A-01", runner: "static", status: "PASS", ms: 3 },
      { kind: "section", name: "static", ms: 10 },
    ];
    for (const r of rek) catat(f, r);
    const isi = existsSync(f) ? readFileSync(f, "utf8").trim().split("\n") : [];
    if (isi.length !== 3) salah.push(`the file holds ${isi.length} line(s), not 3`);
    else {
      isi.forEach((l, i) => { if (l !== baris(rek[i]!)) salah.push(`line ${i + 1} is not the record's JSON`); });
      const t = JSON.parse(isi[1]!) as Record<string, unknown>;
      if (Object.keys(t).sort().join() !== "id,kind,ms,runner,status") salah.push("a test line does not carry exactly id, kind, ms, runner, status");
    }
    catat(undefined, rek[1]!);
    catat(join(dir, "no", "such", "dir", "t.jsonl"), rek[1]!);
    if (existsSync(join(dir, "no"))) salah.push("a write to a missing folder created it");
  } catch (e) {
    salah.push(`the helper threw: ${(e as Error).message}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return salah;
}

export const ciT2Tests: SelfTest[] = [
  {
    id: "CIT2-D01",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      const action = readFileSync(join(ctx.repoRoot, ACTION), "utf8");
      const nyata = periksaDiagnosis(action);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["listeners only", "ss -tanpe ", "ss -ltnp "],
        ["a wider port filter", "sport ge :54320 and sport le :54329", "sport ge :1024"],
        ["no read-back of the setting", 'echo "net.ipv4.ip_local_reserved_ports = $(sysctl -n net.ipv4.ip_local_reserved_ports)") || true', 'echo "set") || true'],
        ["an environment dump", '(docker ps -a --format', '(printenv; docker ps -a --format'],
        ["a line that can fail the step", "(docker ps -a --format '{{.Names}} {{.Status}} {{.Ports}}') || true", "(docker ps -a --format '{{.Names}} {{.Status}} {{.Ports}}')"],
        ["the retry's failure is silent", "{ echo \"::warning::the retry failed too; the ports as found\"; porta; exit 1; }", "{ exit 1; }"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!action.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaDiagnosis(action.split(dari).join(ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads .github/actions/local-stack/action.yml: when a stack start fails the step prints, for ports 54320-54329 only, the listening and the connected sockets with their owning process (ss -tanpe), the reserved-ports value read back and the containers, at the first failure and again when the retry fails; each line ends in || true so it cannot fail the step, and the text contains no environment dump, secret or process list; six plants (listeners only, a wider port filter, no read-back, an environment dump, a line that can fail the step, a silent final failure) are each red");
    },
  },
  {
    id: "CIT2-P01",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      const skrip = readFileSync(join(ctx.repoRoot, SKRIP), "utf8");
      const action = readFileSync(join(ctx.repoRoot, ACTION), "utf8");
      const dir = join(ctx.repoRoot, ".github", "workflows");
      const daftar = readdirSync(dir).filter((f) => f.endsWith(".yml")).flatMap((f) => pekerjaanDari(f, readFileSync(join(dir, f), "utf8")));
      const s1 = periksaSkrip(skrip);
      c.expect(s1.length === 0, s1.join("; "));
      const s2 = periksaPekerjaan(daftar, skrip, action);
      c.expect(s2.length === 0, s2.join("; "));
      if (s1.length > 0 || s2.length > 0) return c.verdict("");
      const rusakSkrip: Array<[string, string, string]> = [
        ["the setting is replaced", '"net.ipv4.ip_local_reserved_ports=${cur:+$cur,}54320-54329"', "net.ipv4.ip_local_reserved_ports=54320-54329"],
        ["no read-back", 'now="$(sysctl -n net.ipv4.ip_local_reserved_ports)"', 'now="54320-54329"'],
        ["a miss does not fail", "exit 1; }", "true; }"],
      ];
      for (const [kata, dari, ke] of rusakSkrip) {
        if (!skrip.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaSkrip(skrip.split(dari).join(ke)).length > 0, `plant not caught: ${kata}`);
      }
      const sasaran = daftar.find((j) => j.berkas === "ci.yml" && j.nama === "selftest")!;
      const ganti = (fn: (j: Pekerjaan) => Pekerjaan) => daftar.map((j) => (j === sasaran ? fn(j) : j));
      const rusakJob: Array<[string, Pekerjaan[]]> = [
        ["the reservation is not the first step", ganti((j) => ({ ...j, teks: j.teks.replace(/(    steps:\n)((?:.*\n)*?)(      - uses: actions\/checkout@[0-9a-f]{40}[^\n]*\n)/, "$1$3$2") }))],
        ["a job's lines differ from the script", ganti((j) => ({ ...j, teks: j.teks.replace("54320-54329", "54320-54328") }))],
        ["the replacing form is back in a job", ganti((j) => ({ ...j, teks: j.teks + "\n          sudo sysctl -q -w net.ipv4.ip_local_reserved_ports=54320-54329\n" }))],
        ["a stack job without the step", ganti((j) => ({ ...j, teks: j.teks.replace(/      - name: Reserve the stack's host ports first[\s\S]*?\n          done\n/, "") }))],
      ];
      for (const [kata, lain] of rusakJob) c.expect(periksaPekerjaan(lain, skrip, action).length > 0, `plant not caught: ${kata}`);
      c.expect(periksaPekerjaan(daftar, skrip, action.replace('bash "$GITHUB_ACTION_PATH/reserve-ports.sh"', "true")).length > 0, "plant not caught: the action does not run the script");
      return c.verdict("reads .github/actions/local-stack/reserve-ports.sh and every workflow job that starts a stack: the script appends 54320-54329 to the setting it finds (never replaces), reads it back and fails on a miss; the same lines are the first step of every stack-starting job in every workflow file, in the same words as the script, and no workflow or action still carries the replacing form; the local-stack action runs the script; seven plants (replaced, no read-back, a miss that does not fail, not the first step, lines that differ, the replacing form back, a job without the step, the action without the script) are each red");
    },
  },
  {
    id: "CIT2-T01",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      const runTs = readFileSync(join(ctx.repoRoot, "selftest", "run.ts"), "utf8");
      const ci = readFileSync(join(ctx.repoRoot, ".github", "workflows", "ci.yml"), "utf8");
      const a = periksaWaktu(runTs, ci);
      c.expect(a.length === 0, a.join("; "));
      const b = periksaPembantu();
      c.expect(b.length === 0, b.join("; "));
      if (a.length > 0 || b.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, "run" | "ci"]> = [
        ["a test is not timed", 'catat(WAKTU, { kind: "test", id: test.id, runner, status: v.ok ? "PASS" : "FAIL", ms: sejak(t0) });', "", "run"],
        ["the file is read from nowhere", "const WAKTU = process.env.SELFTEST_TIMING_FILE || undefined;", "const WAKTU = undefined;", "run"],
        ["the section total is missing", 'catat(WAKTU, { kind: "section", name: "total"', 'catat(WAKTU, { kind: "section", name: "totalx"', "run"],
        ["the result a test adds changes", '\n    out.push({ id: test.id, runner, status: v.ok ? "PASS" : "FAIL", detail: v.detail });\n', '\n    out.push({ id: test.id, runner, status: "PASS", detail: v.detail });\n', "run"],
        ["the CI job does not set the file", "SELFTEST_TIMING_FILE: ${{ runner.temp }}/selftest-timing.jsonl", "SELFTEST_X: 1", "ci"],
        ["the upload only on success", "        if: always()\n        uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02 # v4.6.2\n        with:\n          name: selftest-timing", "        uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02 # v4.6.2\n        with:\n          name: selftest-timing", "ci"],
        ["the upload takes more than the file", "path: ${{ runner.temp }}/selftest-timing.jsonl\n          if-no-files-found", "path: ${{ runner.temp }}\n          if-no-files-found", "ci"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "run" ? runTs : ci;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const lain = sumber.split(dari).join(ke);
        c.expect((mana === "run" ? periksaWaktu(lain, ci) : periksaWaktu(runTs, lain)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads selftest/run.ts and the CI selftest job, and runs the helper in selftest/waktu.ts: with SELFTEST_TIMING_FILE set, one JSON line is written per test (exactly id, kind, ms, runner, status), per section (db, build, static, app, total) and one header; unset, nothing is written; a write to a missing folder is dropped without error and without creating it; the result line each test adds is byte for byte what it was; the CI selftest job sets the file and uploads that file alone, whatever the result; seven plants (a test not timed, the file read from nowhere, no total, the result changed, the CI file not set, an upload only on success, an upload of more than the file) are each red");
    },
  },
];
