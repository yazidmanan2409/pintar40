// The evidence package by default (Bob 6 Dec 22:57Z): every visual or interaction walk writes ONE run folder whose BACA.txt
// lists, generated in the same run: the product commit and the script commit, the screens per step and width, the
// visible text per surface (langkah.json's data), the viewport dimensions, the step results, and the run's validity
// (ACCEPTED, FAILED or VOID, with the reason). Nobody should have to ask for missing evidence afterwards.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { kepalaRemote } from "./gerbang.mjs";

const VIEWPORT = { 1280: "1280x900", 390: "390x844", 320: "320x640" };   // as lib.mjs opens them

function jalanKaki(dir, hasil = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) jalanKaki(p, hasil); else hasil.push(p);
  }
  return hasil;
}

/**
 * Writes <out>/BACA.txt for the run. `nama` names the walk, `mulai` its start (ISO), `gerbang` the gate's reading,
 * `jsonl` the assertion file name each walk writes (e.g. "ar-c-l166.jsonl"), `infra` an infrastructure cause if the
 * run stopped for one, `batas` what the walk deliberately does not assert (printed as «Stated limit»). Old line follows:
 * run stopped for one. Returns the validity.
 */
export function tulisPaket({ out, nama, mulai, selesai = null, gerbang = null, jsonl, infra = null, batas = null }) {
  const semua = existsSync(out) ? jalanKaki(out) : [];
  const langkah = semua.filter((p) => p.endsWith("langkah.json"));
  const layar = semua.filter((p) => p.endsWith(".png"));
  const putusan = semua.filter((p) => p.endsWith(jsonl));
  let berhenti = 0, sampai = 0, merah = 0, hijau = 0, kata = 0;
  const lebar = new Set();
  for (const f of langkah) {
    const c = JSON.parse(readFileSync(f, "utf8"));
    const m = f.match(/-(\d+)\/langkah\.json$/); if (m) lebar.add(m[1]);
    for (const l of c.langkah ?? []) {
      if (l.hasil === "SAMPAI") sampai++; else berhenti++;
      kata += Object.keys(l.data ?? {}).filter((k) => k.startsWith("words")).length;
    }
  }
  for (const f of putusan) for (const baris of readFileSync(f, "utf8").split("\n").filter(Boolean)) {
    if (JSON.parse(baris).hasil === "HIJAU") hijau++; else merah++;
  }
  // the remote head before and after the walk (Bob 05:35Z): a head that is not the sha asked for, or that moved during the
  // walk, makes an otherwise ACCEPTED verdict STALE: the walk's result belongs to a head that is no longer the branch's
  const awal = gerbang?.kepalaAwal ?? null, akhir = awal ? kepalaRemote(gerbang?.appDir ?? ".") : null;
  const diminta = (process.env.AUDIT_SHA ?? "").trim();
  const alasanBasi = !awal ? null
    : !awal.sha ? `the remote head of ${awal.cabang} could not be read at the start (${awal.galat ?? "?"})`
    : !akhir?.sha ? `the remote head of ${awal.cabang} could not be read at the end (${akhir?.galat ?? "?"})`
    : awal.sha !== diminta ? `the head of ${awal.cabang} is ${awal.sha.slice(0, 8)}, not the ${diminta.slice(0, 8)} asked for`
    : akhir.sha !== awal.sha ? `the head of ${awal.cabang} moved during the walk, ${awal.sha.slice(0, 8)} to ${akhir.sha.slice(0, 8)}` : null;
  const sah0 = infra ? `VOID (${infra})` : berhenti > 0 ? `VOID (${berhenti} step(s) stopped: the capture is incomplete)`
    : merah > 0 ? `FAILED (${merah} assertion(s) MERAH)` : hijau > 0 ? "ACCEPTED" : "VOID (no assertion recorded)";
  // Bob 7 Dec 09:17Z, ruling (b): a walk of a NAMED sha with no branch to confirm it against is never ACCEPTED
  const tanpaCabang = !awal && diminta !== "" && (process.env.AUDIT_BRANCH ?? "").trim() === ""
    ? "AUDIT_SHA is set but AUDIT_BRANCH is not, so the head was not confirmed: set AUDIT_BRANCH and walk again" : null;
  const sah = sah0 === "ACCEPTED" && (alasanBasi || tanpaCabang) ? `STALE (${alasanBasi ?? tanpaCabang}): ask which head to walk` : sah0;
  const teks = [
    `EVIDENCE PACKAGE · ${nama}`,
    `Run validity: ${sah}`,
    `Product commit: ${gerbang?.sha ?? process.env.AUDIT_SHA ?? "(not named)"}${gerbang ? ` (siap.sh --app READY: ${(gerbang.siap ?? []).join("; ")}; last migration after load ${gerbang.migrasi ?? "-"})` : ""}`,
    `Script commit: ${process.env.AUDIT_SCRIPT_SHA ?? "(not named: set AUDIT_SCRIPT_SHA to the audit tooling commit the walk ran from)"}`,
    `Run: ${mulai} to ${selesai ?? new Date().toISOString()}. Chromium, ${process.env.AUDIT_BAHASA === "en" ? "EN" : "ID"}.`,
    `Viewports: ${[...lebar].sort((a, b) => b - a).map((w) => VIEWPORT[w] ?? `${w}x?`).join(", ") || "(none)"}`,
    `Remote head: ${awal ? `${awal.cabang}: ${awal.sha ?? "unreadable"} at the start (${awal.waktu}), ${akhir?.sha ?? "unreadable"} at the end (${akhir?.waktu}); asked ${diminta || "(not named)"}: ${alasanBasi ? "STALE" : "SAME"}` : "not checked (AUDIT_BRANCH not set)"}`,
        `Steps: ${sampai} REACHED, ${berhenti} STOPPED. Assertions: ${hijau} HIJAU, ${merah} MERAH (${putusan.length} file(s) ${jsonl}).`,
    `Visible text: ${kata} words_* record(s) in langkah.json. Screens: ${layar.length} PNG(s).`,
    ...(batas ? [`Stated limit: ${batas}`] : []),
    "Files:",
    ...[...putusan, ...langkah, ...layar].map((p) => `  ${relative(out, p)}`),
    "",
  ].join("\n");
  writeFileSync(join(out, "BACA.txt"), teks);
  return sah;
}

/**
 * The walk's exit code, from its printed verdict (Bob 7 Dec 09:17Z, ruling (a)): 0 ACCEPTED, 1 FAILED, 4 VOID or STALE
 * (3 stays the gate's INFRA). So a script reading the exit code cannot mistake a void or stale run for an accepted one.
 */
export function kodeKeluar(sah) {
  if (sah === "ACCEPTED") return 0;
  if (/^FAILED\b/.test(sah)) return 1;
  return 4;
}
