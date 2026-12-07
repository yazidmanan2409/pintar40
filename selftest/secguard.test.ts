/**
 * THE PUBLIC-REPOSITORY GUARD (Batch 0, B0-C; D-143: the repository is public by the owner's choice).
 *
 *  SEC-G01  scripts/guard/sensitive-scan.mjs, executed on planted text: every class it exists for is refused (red)
 *           and every public-on-purpose shape is let through (green). Planted values are BUILT at run time from
 *           pieces, so this file holds no secret shape of its own and the tree scan does not flag it.
 *           Red: a private-key header; GitHub, AWS, Supabase, Stripe, Slack, Google, Resend, Anthropic and npm tokens; a JWT
 *           granting service_role from a real project; a database URL with a password on a real host; a secret
 *           assigned in an env file; a credential inside a synthetic fixture directory (never allowed by path); a
 *           personal address; a plausible NIK; an undeclared answer-key package, including one under audit/fixtures
 *           (two real chapters sat there, B0-C finding). F-4 (D-145(b)), keyed CONTENT in any text file, class
 *           kunci-jawaban: (a) three or more "is_correct": true markers in a .ts, .py, .sql, .md or .json file that is
 *           not a package, (b) a generator's keyed option tuple (an option, True, then a reason opening «Benar» or «Tepat»),
 *           (c) a misconception CSV whose header has both `code` and `questions` (its distractor map gives the key by
 *           elimination). Green: the
 *           Supabase local stack's demo JWT, synthetic and reserved domains, organisational role addresses, stand-in
 *           tokens, a localhost database URL, a declared synthetic package, code that merely mentions is_correct
 *           (twice in one file, as src/ and selftest/ do), the same keyed content in a file declared «sintetis», and
 *           a CSV with a `code` column and no `questions`. No finding carries the value: only a 12-hex fingerprint.
 *  SEC-G02  the repository as committed: `--tree` finds nothing not allowed; every .paket.json and .xlsx tracked is
 *           declared in scripts/guard/allowlist.json (and every declaration names a tracked file); since F-4 none is
 *           declared nyata-F4 (real keys) and no real keyed file is found;
 *           every registered fingerprint carries a reason; the pre-commit hook runs the scanner on staged files and
 *           npm's prepare script installs it.
 *  SEC-G03  (AR-C row 0; Bob 22:01Z, Sharon 22:14Z) the local gate made mechanical: .githooks/pre-commit runs the
 *           sensitive-scan FIRST, and its refusal stops the commit before anything else; then eslint over the staged
 *           code files only (read from the index with -z / xargs -0, deletions excluded; nothing when no code file is
 *           staged; warnings do not block); and if eslint cannot run it refuses with a named line, never silently.
 *           Proved by running the hook as it is on disk in a throwaway worktree: a clean file passes; a planted
 *           explicit any is refused by eslint; a planted key-shaped value is still refused by the scan, and eslint is
 *           never reached; with no node_modules a staged code file is refused («eslint not available: run npm ci»);
 *           with no code file staged nothing needs eslint. `--no-verify` can still skip a local hook: ci stays the
 *           authority, the hook is the early warning.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Checks, type SelfTest } from "./lib";

type Temuan = { aturan: string; kelas: string; path: string; sidik: string };
type Modul = {
  pindaiBerkas: (path: string, buf: Buffer, izin: unknown) => Temuan[];
  putuskan: (t: Temuan[], izin: unknown) => { ditolak: Temuan[]; diizinkan: number; f4: string[] };
  pindaiRepo: (root: string, mode: string) => { ditolak: Temuan[]; diizinkan: number; f4: string[] };
  muatIzin: () => Izin;
};
type Izin = { nilai_sidik: { sidik: string; alasan?: string; jalur?: string[] }[]; berkas_kerja_terdaftar: { path: string; jenis: string; alasan?: string }[] };

/** Deterministic filler of a given alphabet, so a planted value looks like the real thing without being one. */
function isi(n: number, abjad = "Ab3Cd5Ef7Gh9Jk2Lm4Np6Qr8St"): string {
  let s = "", x = 7;
  for (let i = 0; i < n; i++) { x = (x * 31 + 11) % 9973; s += abjad[x % abjad.length]; }
  return s;
}
const b64u = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const jwt = (p: object) => `${b64u({ alg: "HS256", typ: "JWT" })}.${b64u(p)}.${isi(43)}`;
const at = "@";
/** F-4: a correct-answer marker, built so this file never holds one literally (the tree scan reads it too). */
const tanda = () => ['"is', '_correct": ', "true"].join("");
/** n options of an item as a package carries them: the first correct. */
const opsiBerkunci = (n: number) => `[${Array.from({ length: n }, (_, i) => (i === 0 ? `{${tanda()}}` : `{${tanda().replace("true", "false")}}`)).join(", ")}]`;
/** n items as a package or a pasted item list carries them, one correct option each. */
const soalBerkunci = (n: number) => `[${Array.from({ length: n }, (_, i) => `{"stem": "Soal ${i + 1}", "options": ${opsiBerkunci(4)}}`).join(",\n")}]`;

async function modul(root: string): Promise<Modul> {
  return import(pathToFileURL(join(root, "scripts/guard/sensitive-scan.mjs")).href) as Promise<Modul>;
}

export const secguardTests: SelfTest[] = [
  {
    id: "SEC-G04",
    run: async (ctx) => {
      // KB-E (ii), owner 1 Dec: a registered personal value is allowed only in the paths its entry names; GitHub's
      // own no-reply addresses are not personal. Sharon's R1–R5 (SCANNER-EMAIL-RULE-SPEC). Every address here is
      // built at run time from parts, so this file never holds a real one.
      const c = new Checks();
      const m = await modul(ctx.repoRoot);
      // The two functional files are taken from the owner's real entry, not written here: CI-W02 forbids code that CI runs from
      // naming a staging request file, and this test reads neither file, only its path. The entry's shape is checked below.
      const nyata = m.muatIzin().nilai_sidik.find((n) => n.sidik === "c36e91689fa2");
      const fungsi = [...(nyata?.jalur ?? [])];
      const pribadi = ["orang", "contoh", "uji"].join(".") + at + ["gm", "ail"].join("") + ".com";
      const { createHash } = await import("node:crypto");
      const sidikNya = createHash("sha256").update(pribadi).digest("hex").slice(0, 12);
      const dasar = { ...m.muatIzin(), nilai_sidik: [{ sidik: sidikNya, alasan: "SEC-G04 planted registered value", jalur: fungsi }] };
      const nilai = (path: string, teks: string) => m.putuskan(m.pindaiBerkas(path, Buffer.from(teks), dasar), dasar);
      // R1: outside its paths, the registered value is refused.
      const r1 = nilai("docs/recovery/JOURNEY-LOG.md", `teacher ${pribadi}\n`);
      c.expect(r1.ditolak.some((x) => x.aturan === "surel-pribadi"), "R1: a registered value outside its jalur was not refused");
      // R2: in each functional file, still allowed.
      for (const f of fungsi) {
        const r2 = nilai(f, `TEACHER_EMAIL: ${pribadi}\n`);
        c.expect(r2.ditolak.length === 0 && r2.diizinkan >= 1, `R2: the registered value in ${f} was not allowed`);
      }
      // R3: GitHub's own no-reply addresses are allowed; another github.com local part is still refused.
      const gh1 = "noreply" + at + "github.com";
      const gh2 = "12345+someone" + at + "users.noreply.github.com";
      const gh3 = "someone" + at + "github.com";
      c.expect(nilai("docs/x.md", `${gh1}\n`).ditolak.length === 0, "R3: GitHub's committer no-reply address was refused");
      c.expect(nilai("docs/x.md", `${gh2}\n`).ditolak.length === 0, "R3: a users.noreply.github.com address was refused");
      c.expect(nilai("docs/x.md", `${gh3}\n`).ditolak.some((x) => x.aturan === "surel-pribadi"), "R3: another github.com address was allowed");
      // R4: an unregistered personal webmail address is refused, as before.
      const lain = ["siapa", "saja"].join("") + at + ["ya", "hoo"].join("") + ".com";
      c.expect(nilai("docs/baru.md", `${lain}\n`).ditolak.some((x) => x.aturan === "surel-pribadi"), "R4: a personal webmail address was allowed");
      // R5: the audit view still counts the registered value: allowed in its path, refused elsewhere, never dropped.
      const dalam = m.putuskan(m.pindaiBerkas(fungsi[0], Buffer.from(`${pribadi}\n`), dasar), dasar);
      const luar = m.putuskan(m.pindaiBerkas("docs/lama.md", Buffer.from(`${pribadi}\n`), dasar), dasar);
      c.expect(dalam.diizinkan === 1 && luar.ditolak.length === 1, "R5: the registered value is not counted in both places");
      // The real entry: the owner's registered value is scoped to exactly the two functional files, the human-staging request
      // and the workflow that reads it: two distinct exact paths, no pattern, both under .github, one of them a workflow.
      const alur = ".github/workflows/staging-human-setup.yml"; // the request it reads is named after it
      const tepat = (j: string) => j.startsWith(".github/") && !/[*?[\]{}]/.test(j);
      c.expect(!!nyata && fungsi.length === 2 && new Set(fungsi).size === 2 && fungsi.every(tepat)
        && fungsi.includes(alur) && fungsi.includes(`.github/${alur.slice(".github/workflows/".length, -"-setup.yml".length)}-request.txt`),
        "allowlist entry c36e91689fa2 is not scoped to exactly the two functional files");
      return c.verdict("a registered personal value is allowed only in the paths its entry names (refused elsewhere, still counted); GitHub's no-reply addresses are allowed and no other github.com address; personal webmail still refused; the owner's entry is scoped to the two functional files");
    },
  },
  {
    id: "SEC-G01",
    run: async (ctx) => {
      const c = new Checks();
      const m = await modul(ctx.repoRoot);
      const izin = { ...m.muatIzin(), nilai_sidik: [] };
      const nilai = (path: string, teks: string) => m.putuskan(m.pindaiBerkas(path, Buffer.from(teks), izin), izin);

      const merah: [string, string, string, string][] = [
        ["kunci-privat", "kredensial", "deploy/id.pem", ["-----BEGIN", "RSA PRIVATE KEY-----"].join(" ") + "\n" + isi(64)],
        ["token-github", "kredensial", "scripts/x.mjs", `const t = "${"gh" + "p_" + isi(36)}";`],
        ["kunci-aws", "kredensial", "infra/x.json", `{"k": "${"AK" + "IA" + isi(16, "ABCDEFGHJKLMNPQRSTUVWXYZ234567")}"}`],
        ["kunci-supabase", "kredensial", "scripts/y.mjs", `KEY="${"sb_" + "secret_" + isi(32)}"`],
        ["kunci-stripe", "kredensial", "src/pay.ts", `const k = "${"sk_" + "live_" + isi(24)}";`],
        ["token-slack", "kredensial", "ops/notify.sh", `curl -H "Authorization: Bearer ${"xo" + "xb-" + isi(24)}"`],
        ["kunci-google", "kredensial", "src/maps.ts", `const g = "${"AI" + "za" + isi(35)}";`],
        ["kunci-resend", "kredensial", "src/mail.ts", `const r = "${"re" + "_" + isi(10) + "_" + isi(20)}";`],
        ["kunci-anthropic", "kredensial", "scripts/api/run.sh", `curl -H "x-api-key: ${"sk-" + "ant-" + "api03-" + isi(40)}"`],
        ["kunci-anthropic", "kredensial", "docs/notes.md", `admin key ${"sk-" + "ant-" + "admin01-" + isi(40)}`],
        ["token-npm", "kredensial", ".npmrc", `//registry.npmjs.org/:_authToken=${"np" + "m_" + isi(36)}`],
        ["jwt-layanan", "kredensial", "src/admin.ts", `const svc = "${jwt({ iss: "supabase", ref: "abcdefghijklmnopqrst", role: "service_role" })}";`],
        ["url-db-berkata-sandi", "kredensial", "scripts/db.sh", `psql "${"postgres" + "ql://postgres.abc:" + isi(20) + at + "aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres"}"`],
        ["rahasia-ditugaskan", "kredensial", ".env.production", `RESEND_API_KEY=${isi(28)}`],
        ["kunci-supabase", "kredensial", "selftest/fixtures/leak.ts", `x = "${"sb_" + "secret_" + isi(32)}"`],
        ["surel-pribadi", "data-pribadi", "docs/notes.md", `contact ${"siti.rahma" + at + "gmail.com"} for access`],
        ["nik", "data-pribadi", "docs/murid.csv", `nama,nik\nAni,${"3174" + "05" + "12" + "08" + "15" + "0001"}`],
        ["kunci-jawaban", "kunci-jawaban", "audit/fixtures/sd5-matematika-bab9.paket.json", `{${tanda()}}`],
        ["kunci-jawaban", "kunci-jawaban", "content/baru/Bab1.paket.json", `{${tanda()}}`],
        // F-4 (a): keyed items pasted into files that are not packages, wherever they sit (a fixture directory too)
        ["kunci-jawaban-penanda", "kunci-jawaban", "docs/notes/bab3-items.json", `{"items": ${soalBerkunci(3)}}`],
        ["kunci-jawaban-penanda", "kunci-jawaban", "src/lib/contoh-soal.ts", `export const SOAL = ${soalBerkunci(4)};`],
        ["kunci-jawaban-penanda", "kunci-jawaban", "supabase/seed/bab9.sql", `insert into t values ('${soalBerkunci(3)}'::jsonb);`],
        ["kunci-jawaban-penanda", "kunci-jawaban", "selftest/fixtures/bab9.md", "```json\n" + soalBerkunci(3) + "\n```"],
        // F-4 (b): a chapter generator's keyed option tuples
        ["kunci-jawaban-generator", "kunci-jawaban", "docs/onboarding/konten/sd5_matematika_bab10.py",
          ["OPSI = [", `    ("${isi(8)}", ${"Tr" + "ue"}, "${"Ben" + "ar"}. ${isi(20)}", ""),`, `    ("${isi(8)}", False, "${isi(20)}", "K-1"),`, "]"].join("\n")],
        ["kunci-jawaban-generator", "kunci-jawaban", "docs/onboarding/konten/sma11_geografi_bab9.py",
          `SOAL_1 = [\n    ("${isi(8)}", ${"Tr" + "ue"}, "${"Tep" + "at"}. ${isi(20)}", "", "k_1"),\n]`],
        ["kunci-jawaban-generator", "kunci-jawaban", "scripts/bab10.mjs", `const o = ["${isi(6)}", ${"tr" + "ue"}, '${"Ben" + "ar"}: ${isi(12)}'];`],
        // F-4 (c): a misconception CSV with its distractor map
        ["kunci-jawaban-miskonsepsi", "kunci-jawaban", "docs/onboarding/konten/SD5-Matematika-Bab10-miskonsepsi.csv",
          `${["co" + "de", "label", "description", "remediation", "ques" + "tions"].join(",")}\nK-1,${isi(6)},${isi(10)},${isi(10)},S1:C;S2:A`],
        ["kunci-jawaban-miskonsepsi", "kunci-jawaban", "data/m.csv", `\uFEFF"${"co" + "de"}";"${"ques" + "tions"}"\nK-2;S3:B`],
      ];
      for (const [aturan, kelas, path, teks] of merah) {
        const r = nilai(path, teks);
        const kena = r.ditolak.find((t) => t.aturan === aturan);
        c.expect(kena && kena.kelas === kelas, `planted ${aturan} in ${path} was not refused (${JSON.stringify(r.ditolak.map((t) => t.aturan))})`);
        c.expect(r.ditolak.every((t) => /^[0-9a-f]{12}$/.test(t.sidik) && !teks.includes(t.sidik) && !Object.values(t).some((v) => typeof v === "string" && v.length > 16 && teks.includes(v) && v !== path)),
          `a finding for ${aturan} carries more than a fingerprint`);
      }

      const hijau: [string, string, string][] = [
        ["the local stack's demo key", "supabase/config.ts", `const k = "${jwt({ iss: "supabase-demo", role: "service_role", exp: 1983812996 })}";`],
        ["a synthetic address", "src/x.ts", `const e = "${"guru" + at + "synthetic.pintar.test"}";`],
        ["a reserved domain", "docs/a.md", `${"someone" + at + "example.com"} and ${"x" + at + "masuk.pintar.invalid"}`],
        ["an organisational role address", "src/lib/hle.ts", `${"noreply" + at + "pintarselalu.com"} ${"info" + at + "pintarselalu.com"}`],
        ["a stand-in token", "selftest/x.test.ts", `const T = "${"sbp_" + "standin_token_never_printed_0123456789"}";`],
        ["a localhost database URL", ".github/workflows/x.yml", `DB: ${"postgres" + "ql://postgres:postgres" + at + "127.0.0.1:54322/postgres"}`],
        ["a secret read from the environment", ".env.example", `RESEND_API_KEY=\${RESEND_API_KEY}`],
        ["the Anthropic key variable read from the environment", "scripts/api/run.sh", `curl -H "x-api-key: \${PINTAR_ANTHROPIC_KEY}"`],
        ["a workflow secret reference", ".github/workflows/y.yml", "TOKEN: ${{ secrets.VERCEL_TOKEN }}"],
        ["a declared synthetic package", "audit/fixtures/pd-uji-bab1.paket.json", `{${tanda()}}`],
        // F-4: code that merely mentions is_correct, as src/, selftest/ and supabase/ do (at most twice per file)
        ["code that reads the field", "src/lib/nilai.ts", `const benar = opsi.filter((o) => o.is_correct);\nconst x = { ${tanda()} };`],
        ["a test that plants one option", "selftest/x.test.ts", `const o = JSON.parse('{${tanda()}, "label": "A"}');\nexpect(o.is_correct).toBe(true);\nconst p = '{${tanda()}}';`],
        ["a migration that names the column", "supabase/migrations/2026_x.sql", `select count(*) from item_options where is_correct; -- {${tanda()}}`],
        ["a declared synthetic corpus file", "docs/onboarding/konten-sintetis/SD5-Sintetis-Bab1.paket.json", `{"items": ${soalBerkunci(5)}}`],
        ["a CSV with a code column and no question map", "docs/kode.csv", `${"co" + "de"},label,remediation\nK-1,x,y`],
        ["a generator tuple that is not a key", "scripts/x.py", `ROW = ("a", ${"Tr" + "ue"}, "Benarkah ini", "Tepatnya")\nOK = ("b", False, "${"Ben" + "ar"}")`],
        ["a synthetic fixture's example name", "selftest/fixtures/nama.csv", `${"ani.putri" + at + "sekolah.sch.id"}`],
      ];
      for (const [apa, path, teks] of hijau) {
        const r = nilai(path, teks);
        c.expect(r.ditolak.length === 0, `${apa} (${path}) was refused: ${JSON.stringify(r.ditolak.map((t) => t.aturan))}`);
      }
      return c.verdict(`${merah.length} planted findings refused by fingerprint, ${hijau.length} public-on-purpose shapes allowed`);
    },
  },
  {
    id: "SEC-G02",
    run: async (ctx) => {
      const c = new Checks();
      const m = await modul(ctx.repoRoot);
      const r = m.pindaiRepo(ctx.repoRoot, "--tree");
      c.expect(r.ditolak.length === 0,
        `the committed tree holds ${r.ditolak.length} finding(s) not allowed: ${r.ditolak.slice(0, 8).map((t) => `${t.kelas} ${t.aturan} ${t.path} [${t.sidik}]`).join("; ")}`);

      const izin = m.muatIzin();
      const terlacak = execFileSync("git", ["ls-files", "*.paket.json", "*.xlsx"], { cwd: ctx.repoRoot, encoding: "utf8" }).split("\n").filter(Boolean);
      const terdaftar = new Set(izin.berkas_kerja_terdaftar.map((f) => f.path));
      const tanpa = terlacak.filter((p) => !terdaftar.has(p));
      c.expect(tanpa.length === 0, `keyed or workbook file(s) not declared in scripts/guard/allowlist.json: ${tanpa.join(", ")}`);
      // F-4: a declaration may name any file that carries keys on purpose (not only a package or workbook)
      const semua = new Set(execFileSync("git", ["ls-files"], { cwd: ctx.repoRoot, encoding: "utf8" }).split("\n").filter(Boolean));
      const hantu = [...terdaftar].filter((p) => !semua.has(p));
      c.expect(hantu.length === 0, `allowlist declares file(s) no longer tracked (remove the entry): ${hantu.join(", ")}`);
      c.expect(izin.berkas_kerja_terdaftar.every((f) => ["nyata-F4", "sintetis", "tanpa-kunci"].includes(f.jenis) && (f.alasan ?? "").length > 10),
        "every declared file names its kind (nyata-F4, sintetis, tanpa-kunci) and a reason");
      c.expect(izin.nilai_sidik.every((n) => /^[0-9a-f]{12}$/.test(n.sidik) && (n.alasan ?? "").length > 20), "every registered fingerprint carries a reason");

      const hook = join(ctx.repoRoot, ".githooks/pre-commit");
      c.expect(existsSync(hook) && (statSync(hook).mode & 0o111) !== 0 && /sensitive-scan\.mjs --staged/.test(readFileSync(hook, "utf8")),
        ".githooks/pre-commit is missing, not executable, or does not scan the staged files");
      const pkg = JSON.parse(readFileSync(join(ctx.repoRoot, "package.json"), "utf8"));
      c.expect(/core\.hooksPath \.githooks/.test(pkg.scripts?.prepare ?? ""), "npm's prepare script does not install the hook (core.hooksPath .githooks)");
      // F-4 (D-145(b)): the real keyed files left the tree; none may be declared, or found, again
      c.expect(r.f4.length === 0 && izin.berkas_kerja_terdaftar.every((f) => f.jenis !== "nyata-F4"),
        `real answer-key file(s) are in the tree again (F-4): ${r.f4.join(", ")}`);
      return c.verdict(`tree clean; ${terlacak.length} keyed/workbook files all declared, none of them real (F-4); hook installed by prepare`);
    },
  },
  {
    id: "SEC-G03",
    run: async (ctx) => {
      const c = new Checks();
      const hookPath = join(ctx.repoRoot, ".githooks/pre-commit");
      const hook = readFileSync(hookPath, "utf8");
      const kode = hook.split("\n").filter((l) => !/^\s*#/.test(l)).join("\n");
      const iScan = kode.indexOf("sensitive-scan.mjs --staged");
      const iLint = kode.search(/\beslint\b/);
      c.expect(iScan >= 0 && iLint > iScan, "the hook runs the sensitive-scan first and eslint after it");
      c.expect(!/^\s*exec\s+node\s+scripts\/guard\/sensitive-scan/m.test(kode), "the scan is not the hook's last word (exec would end the hook before eslint)");
      c.expect(/--cached/.test(kode) && /--diff-filter=ACMR/.test(kode) && /\s-z\b/.test(kode) && /xargs\s+-0/.test(kode),
        "eslint reads the staged names from the index (--cached --diff-filter=ACMR -z | xargs -0)");
      c.expect(/eslint not available: run npm ci/.test(kode), "the hook names the refusal when eslint cannot run");

      // the hook as it is on disk, run in a throwaway worktree of HEAD
      const tmp = mkdtempSync(join(tmpdir(), "sec-g03-"));
      const wt = join(tmp, "wt");
      const git = (args: string[], cwd = wt) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      try {
        git(["worktree", "add", "--detach", "--quiet", wt, "HEAD"], ctx.repoRoot);
        const kasus = (nama: string, berkas: Record<string, string>, denganModul: boolean) => {
          git(["reset", "--quiet", "--hard", "HEAD"]);
          git(["clean", "-fdq"]);
          copyFileSync(hookPath, join(wt, ".githooks/pre-commit"));
          rmSync(join(wt, "node_modules"), { force: true, recursive: false });
          if (denganModul) symlinkSync(join(ctx.repoRoot, "node_modules"), join(wt, "node_modules"), "dir");
          for (const [path, teks] of Object.entries(berkas)) {
            mkdirSync(join(wt, path, ".."), { recursive: true });
            writeFileSync(join(wt, path), teks);
            git(["add", "--", path]);
          }
          const r = spawnSync("sh", [".githooks/pre-commit"], { cwd: wt, encoding: "utf8", timeout: 120_000 });
          return { nama, status: r.status, keluaran: `${r.stdout ?? ""}${r.stderr ?? ""}` };
        };
        const bersih = kasus("a clean staged file", { "src/__secg03/bersih.ts": "export const satu = 1;\n" }, true);
        c.expect(bersih.status === 0, `${bersih.nama} was refused (${bersih.status}): ${bersih.keluaran.slice(0, 300)}`);

        const lint = kasus("a planted explicit any", { "src/__secg03/salah.ts": "export const x: any = 1;\n" }, true);
        c.expect(lint.status !== 0 && /no-explicit-any/.test(lint.keluaran), `${lint.nama} was not refused by eslint (${lint.status}): ${lint.keluaran.slice(0, 300)}`);

        const rahasia = `const k = "${"sk_" + "live_" + isi(24)}";\nexport default k;\n`;
        const scan = kasus("a planted key-shaped value beside a lint error",
          { "src/__secg03/kunci.ts": rahasia, "src/__secg03/salah.ts": "export const x: any = 1;\n" }, true);
        c.expect(scan.status !== 0 && /kunci-stripe/.test(scan.keluaran), `${scan.nama} was not refused by the scan (${scan.status}): ${scan.keluaran.slice(0, 300)}`);
        c.expect(!/no-explicit-any/.test(scan.keluaran), `${scan.nama}: eslint ran after the scan refused (the scan must stop the commit first)`);

        const tanpa = kasus("a staged code file with no node_modules", { "src/__secg03/bersih.ts": "export const satu = 1;\n" }, false);
        c.expect(tanpa.status !== 0 && /eslint not available: run npm ci/.test(tanpa.keluaran),
          `${tanpa.nama} was not refused by name (${tanpa.status}): ${tanpa.keluaran.slice(0, 300)}`);

        const dok = kasus("no code file staged, no node_modules", { "docs/__secg03.md": "Catatan.\n" }, false);
        c.expect(dok.status === 0, `${dok.nama} was refused (${dok.status}): ${dok.keluaran.slice(0, 300)}`);
      } finally {
        try { git(["worktree", "remove", "--force", wt], ctx.repoRoot); } catch { /* removed below */ }
        rmSync(tmp, { recursive: true, force: true });
        try { git(["worktree", "prune"], ctx.repoRoot); } catch { /* nothing to prune */ }
      }
      return c.verdict("the hook scans first and stops there on a finding; eslint then checks only the staged code files and fails closed by name; five cases run on the hook as it is on disk");
    },
  },
];
