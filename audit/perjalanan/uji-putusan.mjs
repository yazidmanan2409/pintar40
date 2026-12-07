// Red-first proof of the two walk guards (Bob 7 Dec 09:17Z): (a) the exit code agrees with the printed verdict, 4 for VOID
// and STALE; (b) a walk with AUDIT_SHA set and AUDIT_BRANCH unset is never ACCEPTED.
//   node audit/perjalanan/uji-putusan.mjs [path/to/paket.mjs]      (default: ./paket.mjs beside this file)
// It writes three synthetic evidence folders (no product, no database, no browser) and asks paket.mjs for the verdict:
//   VOID        one step STOPPED, no red assertion           → the verdict VOID, the exit 4
//   STALE       the remote head read at the start is not the AUDIT_SHA asked for → STALE, the exit 4
//   TANPA-CABANG AUDIT_SHA set, AUDIT_BRANCH unset, every assertion green → not ACCEPTED, the exit 4
//   KONTROL     the head asked for, confirmed at start and end (a real branch, read by the guard) → ACCEPTED, exit 0
// A paket.mjs without kodeKeluar is judged by the walks' OLD tail, `process.exit(red ? 1 : 0)`: that is the red.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const jalur = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "paket.mjs"));
const paket = await import(pathToFileURL(jalur).href);
const keluar = (sah, merah) => (paket.kodeKeluar ? paket.kodeKeluar(sah) : merah ? 1 : 0);
// a real branch and its real remote head, so the STALE case and the control go through the guard's own remote read
const CABANG = process.env.UJI_CABANG ?? "claude/audit-79-world";
const AKAR = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const SHA = execFileSync("git", ["ls-remote", "origin", `refs/heads/${CABANG}`], { cwd: AKAR, encoding: "utf8" }).split(/\s/)[0];
const LAIN = "b".repeat(40);
if (!/^[0-9a-f]{40}$/.test(SHA)) { console.error(`uji-putusan: cannot read the head of ${CABANG}`); process.exit(3); }

function folder({ berhenti = 0, hijau = 1 }) {
  const out = mkdtempSync(join(tmpdir(), "uji-putusan-"));
  const d = join(out, "uji", "standar-id-1280"); mkdirSync(d, { recursive: true });
  writeFileSync(join(d, "langkah.json"), JSON.stringify({ langkah: [
    ...Array.from({ length: hijau }, (_, i) => ({ id: `S${i}`, hasil: "SAMPAI" })),
    ...Array.from({ length: berhenti }, (_, i) => ({ id: `X${i}`, hasil: "BERHENTI" })) ] }));
  writeFileSync(join(d, "uji.jsonl"), Array.from({ length: hijau }, (_, i) => JSON.stringify({ id: `A${i}`, hasil: "HIJAU" })).join("\n") + "\n");
  return out;
}
function kasus(nama, env, args, harap) {
  const lama = { ...process.env };
  delete process.env.AUDIT_BRANCH; delete process.env.AUDIT_SHA; Object.assign(process.env, env);
  const sah = paket.tulisPaket({ nama: `uji ${nama}`, mulai: new Date().toISOString(), jsonl: "uji.jsonl", ...args });
  const kode = keluar(sah, 0);
  process.env = lama;
  const ok = harap(sah, kode);
  console.log(`${ok ? "HIJAU" : "MERAH"}  ${nama.padEnd(13)} verdict «${sah}» exit ${kode}`);
  return ok;
}
const hasil = [
  kasus("VOID", { AUDIT_SHA: SHA }, { out: folder({ berhenti: 1 }) }, (s, k) => /^VOID/.test(s) && k === 4),
  kasus("STALE", { AUDIT_SHA: LAIN, AUDIT_BRANCH: CABANG },
    { out: folder({}), gerbang: { appDir: AKAR, kepalaAwal: { cabang: CABANG, sha: SHA, waktu: "t0" } } },
    (s, k) => /^STALE/.test(s) && k === 4),
  kasus("TANPA-CABANG", { AUDIT_SHA: SHA }, { out: folder({}) }, (s, k) => s !== "ACCEPTED" && k === 4),
  // the control: the head asked for, confirmed on its branch at start and end, every assertion green: ACCEPTED, exit 0
  kasus("KONTROL", { AUDIT_SHA: SHA, AUDIT_BRANCH: CABANG },
    { out: folder({}), gerbang: { appDir: AKAR, kepalaAwal: { cabang: CABANG, sha: SHA, waktu: "t0" } } },
    (s, k) => s === "ACCEPTED" && k === 0),
];
const merah = hasil.filter((x) => !x).length;
console.log(`uji-putusan (${jalur}): ${merah} red of ${hasil.length} (the control must stay green on both)`);
process.exit(merah ? 1 : 0);
