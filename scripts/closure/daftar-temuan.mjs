#!/usr/bin/env node
/**
 * The consolidated issue list, drawn from the closure register: every file that holds ids of its own (MATRIX.md,
 * VERIFICATION-SHEET.md, DESIGN-CHECK.md and LEDGER-TABLE.md), with
 * DISPOSITIONS.md and RECORD.md) through the closure checker's own reader. No sentence in the list is written by hand,
 * and nothing is filled in by guessing: a missing severity reads NOT GRADED, a missing reference or disposition NONE.
 *
 *   node scripts/closure/daftar-temuan.mjs [--dir docs/closure-4.1] [--out <file>] [--private <file>]
 *   exit 0 written · 1 refused · 2 could not read
 *
 * It refuses when a row was not understood, when an id has two different statuses, when an id that the register's history
 * held is gone, and when the rows in the register are not the rows printed plus the rows left out by a named rule.
 * The reviewer's grade (GRADES.md) comes first; a held grade prints «grade held». Else severity is the word MATERIAL, SHOULD or CONVENIENCE as the audit table or the row itself carries it, with which of
 * the two it was. The evidence reference is the record line's or the row's «Evidence» cell, or
 * else the paths and test ids the row quotes about what was found; the authority a requirement comes from is not one.
 *
 * HELD MATTERS: --private takes a table «| Id | What | Status | Severity | Disposition | Evidence | Affected |» kept outside the
 * repository. It fills the rows of the same ids; it adds none, so both lists have the same total.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { DISPOSISI, ID, baca, DITAHAN, PERNYATAAN, bacaDampak, dampakSah, daftarPerlu, dibawaOleh, hilang, kumpul, muat, periksa, periksaAsal, opsiAsing, OPSI_REKAM, periksaDaftarId, periksaDasar, statusDalam, statusId, tanpaCoret } from "./periksa-catatan.mjs";

const KETERANGAN = ["What a person misses today", "Breach of Version 1 (line · page)", "Requirement as approved", "Requirement (as approved)", "Requirement", "Item", "Ruling, as relayed", "Said", "What was said", "Checked", "Finding"];
const TEMUAN = ["What main shows", "Evidence shows", "What the evidence shows", "Checked by me", "First seen (journey record, branch `lane-daisy-fgh-prep`)", "Finding", "What a person misses today", "Note"];
/** a row that records a held matter in neutral words */
const KELOMPOK = ["NONE", "correct in 4.1 · INCOMPLETE", "correct in 4.1", "proof owed in 4.1", "owner’s decision awaited", "before the first real school", "before AI is switched on", "before sign-in links are switched on",
  "after 4.1", "after 4.1 · INCOMPLETE", "exception accepted", "exception accepted · INCOMPLETE", "no fault found", "statement corrected", "OTHER WORDS"];
const URUT_STATUS = ["FAIL", "UNVERIFIED", "EXCEPTION PROPOSED", "EXCEPTION ACCEPTED", "NOT APPLICABLE", "VERIFIED PASS", "NO STATUS"];
/** material first; a row nobody has graded may be material, so it stands before the lesser grades */
const URUT_BERAT = ["MATERIAL", "NOT GRADED", "SHOULD", "CONVENIENCE"];
const TAK_ADA = "NOT GRADED";

const isi = (x) => { const t = tanpaCoret(x ?? "").replace(/\s+/g, " ").trim(); return t === "—" ? "" : t; };
const kelompok = (d) => !d ? "NONE" : DISPOSISI.find(([, re]) => re.test(d))?.[0]
  ?? (KELOMPOK.find((k) => k.endsWith("· INCOMPLETE") && d.startsWith(k.split(" · ")[0])) ?? "OTHER WORDS");

export function susun({ matrix, sheet, disposisi, record, desain, ledger, nilai, pribadi, dahulu, commit, daftarId, tes, adaBerkas, sha, lebihRingan = [], kataBaru = [] }) {
  const refusals = [];
  const tolak = (kind, id, why) => refusals.push({ kind, id, why });
  const garis = { dilihat: 0, dibaca: 0, dikenali: 0 };
  const M = baca("MATRIX.md", matrix, tolak, garis), S = baca("VERIFICATION-SHEET.md", sheet, tolak, garis);
  const G = baca("GRADES.md", nilai ?? "", tolak, garis);
  const D = baca("DISPOSITIONS.md", disposisi ?? "", tolak, garis), R = baca("RECORD.md", record ?? "", tolak, garis);
  if (garis.dilihat !== garis.dibaca + garis.dikenali) tolak("lines-differ", "lines", "lines seen are not the rows read plus the lines recognised");

  // one entry per id of the register, from every row that carries it
  const baris = new Map();
  for (const t of [...M, ...S]) if (t.jenis === "baris") for (const r of t.rows) {
    const id = r.sel[0], x = baris.get(id) ?? { id, statuses: new Set(), apa: "", berat: "", bukti: "", rujuk: new Set(), teks: "" };
    const sel = (n) => isi(r.sel[t.head.indexOf(n)]);
    for (const n of ["Status", "Disposition", "Owner, 22 Dec (as relayed)"]) if (t.head.includes(n)) statusDalam(r.sel[t.head.indexOf(n)] ?? "").forEach((s) => x.statuses.add(s));
    x.apa ||= KETERANGAN.map(sel).find(Boolean) ?? sel(t.head[1]);
    x.bukti ||= sel("Evidence");
    x.pembaca ||= sel("Read by");
    for (const n of TEMUAN) if (t.head.includes(n))
      for (const m of sel(n).matchAll(/`([^`]+)`/g)) if (/\/|\.(ts|tsx|mjs|md|sql|png|css|txt|json)\b|^[A-Z][A-Z0-9]*-[A-Z]?\d+[a-z]?$/.test(m[1])) x.rujuk.add(`\`${m[1]}\``);
    x.teks += tanpaCoret(r.teks);
    baris.set(id, x);
  }
  for (const t of R) for (const r of t.rows) { const x = baris.get(r.sel[0]); if (x) x.catatan ||= isi(r.sel[t.head.indexOf("Evidence")]); }
  for (const x of baris.values()) if (x.statuses.size > 1) tolak("two-statuses", x.id, `this id has two different statuses: ${[...x.statuses].join(", ")}`);

  // nothing leaves the register: an id its history held must still be there, live or struck
  for (const id of hilang(dahulu, baris, `${matrix}\n${sheet}`)) tolak("removed", id, "a row the register held is gone");

  const dispo = new Map();
  for (const t of D) for (const r of t.rows) dispo.set(r.sel[0], [dispo.get(r.sel[0]), isi(r.sel[1])].filter(Boolean).join(" · "));

  // nothing stays outside the register, and a row carried by another says which
  periksaAsal({ matriks: M, M: kumpul(M), S: kumpul(S), desain, ledgerTabel: ledger, tolak });
  const dibawa = new Set(M.filter((t) => t.head?.includes("Covered by")).flatMap((t) => t.rows.filter((r) => isi(r.sel[t.head.indexOf("Covered by")])).map((r) => r.sel[0])));
  // the ledger's findings are ids of the register too: one with no row of its own is left out by the rule its standing names
  const bukuBesar = new Map(), tabelBuku = (ledger ?? "").split("\n").filter((l) => /^\| (L-\d+|P-API-\d+|P-\d+-\d+|T-[A-Z0-9-]+) \|/.test(l));
  for (const l of tabelBuku) { const c = l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim()); bukuBesar.set(c[0], isi(c[1])); }
  const hanyaBuku = [...bukuBesar.keys()].filter((id) => !baris.has(id));
  // the same two rules as the checker, from the same place: no id vanishes, no status closes a row without its basis
  periksaDaftarId(daftarId, statusId(kumpul(S), kumpul(M), ledger), tolak);
  const rekaman = new Map(R.flatMap((t) => t.rows.map((r) => [r.sel[0], { teks: tanpaCoret(r.teks), pembangun: r.sel[t.head.indexOf("Built by")], pembaca: r.sel[t.head.indexOf("Independent reviewer")] }])));
  periksaDasar([...baris.values()].map((x) => ({ id: x.id, statuses: x.statuses, teks: `${x.teks} ${rekaman.get(x.id)?.teks ?? ""}`, pembangun: rekaman.get(x.id)?.pembangun, pembaca: rekaman.get(x.id)?.pembaca })),
    { dibawa: dibawaOleh(M), tes, adaBerkas, sha: "", tolak, ralat: (id) => PERNYATAAN.includes(id) || dispo.get(id)?.startsWith("statement corrected") });
  for (const [id] of dispo) if (!baris.has(id)) tolak("disposition-unknown", id, "a disposition for no row in the register");
  for (const t of R) for (const r of t.rows) if (!baris.has(r.sel[0])) tolak("record-unknown", r.sel[0], "a record line for no row in the register");

  // the reviewer's grades: one for a row at most, each a word of the rule, «held», or «no grade»
  const derajat = new Map();
  for (const t of G) for (const r of t.rows) {
    const [id, g] = [r.sel[0], isi(r.sel[1])];
    if (derajat.has(id)) tolak("grade-twice", id, "a second grade for one row");
    if (!baris.has(id)) tolak("grade-unknown", id, "a grade for no row in the register");
    if (!["MATERIAL", "SHOULD", "CONVENIENCE", "held", "no grade"].includes(g)) tolak("grade-unread", id, "a grade that is not a word of the rule");
    derajat.set(id, g);
  }

  const isu = daftarPerlu(M, kumpul(M), kumpul(S));
  // a row somebody gave a disposition is an issue too: a part of it accepted must not drop out of the list
  for (const [id, d] of dispo) if (d && baris.has(id)) isu.add(id);
  for (const x of baris.values()) if (DITAHAN.test(x.teks)) { isu.add(x.id); x.ditahan = true; }
  // an untrue statement since corrected stays printed, whatever its status becomes
  for (const x of baris.values()) if (PERNYATAAN.includes(x.id) || dispo.get(x.id)?.startsWith("statement corrected")) { x.ralat = true; isu.add(x.id); }
  // an approved requirement the register has not established is not «no fault»: it is printed, with who is to prove it
  for (const x of baris.values()) if (x.statuses.has("UNVERIFIED") && x.statuses.size === 1 && x.teks.includes("NOT ESTABLISHED")) {
    const d = dispo.get(x.id) ?? "";
    x.oleh = /^proof owed in 4\.1 \(([^,)]+)/.exec(d)?.[1] ?? (d || x.pembaca || "");
    if (!x.oleh) tolak("unproven-nobody", x.id, "a requirement not yet proven, with nobody named to prove it");
    x.belum = true; isu.add(x.id);
  }

  const dicetak = [], ditinggal = new Map(), daftarTinggal = [];
  for (const x of baris.values()) {
    x.status = URUT_STATUS.find((s) => x.statuses.has(s)) ?? "NO STATUS";
    if (!isu.has(x.id)) {
      const aturan = dibawa.has(x.id) ? "carried by another row" : x.id.startsWith("DB-") ? "database acceptance evidence row" : x.status === "NOT APPLICABLE" ? "not applicable"
        : x.status === "VERIFIED PASS" ? "verified pass, no fault recorded" : `no fault recorded (${x.status})`;
      ditinggal.set(aturan, (ditinggal.get(aturan) ?? 0) + 1);
      daftarTinggal.push([x.id, x.status, aturan]);
      continue;
    }
    const g = derajat.get(x.id);
    x.berat = !g ? TAK_ADA : g === "held" ? "grade held" : g === "no grade" ? "no grade, no fault or finding" : `${g} (reviewer)`;
    x.bukti = x.catatan || x.bukti || [...x.rujuk].join(", ");
    x.disposisi = dispo.get(x.id) ?? "";
    dicetak.push(x);
  }

  // the private file fills rows that are there; it cannot add one, or say another status
  const diisi = [], luarTahan = [], dampakPribadi = new Map();
  if (pribadi !== undefined) {
    const t = pribadi.split("\n").filter((l) => l.startsWith("|")).map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim()));
    const isian = t.slice(2);
    if (t[0]?.join("|") !== "Id|What|Status|Severity|Disposition|Evidence|Affected") tolak("private-table", "private", "the private file has not the seven columns");
    else if (!isian.length) tolak("private-empty", "private", "the private file holds headings and no entry");
    else for (const [id, apa, status, berat, d, bukti, dampak] of isian.filter((c) => { if (c.length !== 7) tolak("private-row", c[0] ?? "private", "a private entry that has not seven cells"); return c.length === 7; })) {
      const x = dicetak.find((y) => y.id === id);
      if (!ID.test(id ?? "") || !baris.has(id)) tolak("private-unknown", id, "a private entry whose id is not in the register");
      else if (!x) tolak("private-unknown", id, "a private entry for a row the list leaves out");
      else if (isi(status) && isi(status) !== x.status) tolak("private-status", id, "the private file gives another status than the register");
      else {
        x.apa = isi(apa) || x.apa; x.berat = isi(berat) || x.berat; x.disposisi = isi(d) || x.disposisi; x.bukti = isi(bukti) || x.bukti;
        dampakPribadi.set(id, dampak);
        (x.ditahan ? diisi : luarTahan).push(id);
      }
    }
  }

  if (pribadi !== undefined) for (const x of dicetak) if (x.ditahan && !diisi.includes(x.id)) tolak("private-missing", x.id, "a held row with no private entry");
  // a held row said to be met is read in full here, the one place its content is
  if (pribadi !== undefined) for (const x of dicetak) if (x.ditahan && x.status === "VERIFIED PASS" && !dampakSah(dampakPribadi.get(x.id), rekaman.get(x.id)?.pembangun, { tes, adaBerkas, sha: sha ?? "" }))
    tolak("private-affected", x.id, "a held row said to be met with no full «Affected» entry in the private file");

  for (const id of hanyaBuku) {
    const kata = bukuBesar.get(id);
    const aturan = /^(Held by|Closed by reading|Withdrawn|No change|A question|Right by reading|Cannot be told)/.test(kata)
      ? `ledger, ${kata.replace(/ \(.*\)/, "").toLowerCase()}` : "ledger, carried by another row";
    ditinggal.set(aturan, (ditinggal.get(aturan) ?? 0) + 1);
    daftarTinggal.push([id, kata, aturan]);
  }

  const total = baris.size + hanyaBuku.length, printed = dicetak.length, leftOut = [...ditinggal.values()].reduce((a, b) => a + b, 0);
  if (total !== printed + leftOut) tolak("count", "rows", "the rows in the register are not the rows printed plus the rows left out");
  for (const x of dicetak) x.kelompok = kelompok(x.disposisi);
  dicetak.sort((a, b) => URUT_STATUS.indexOf(a.status) - URUT_STATUS.indexOf(b.status) || URUT_BERAT.indexOf(a.berat.replace(/ \(.*\)$/, "")) - URUT_BERAT.indexOf(b.berat.replace(/ \(.*\)$/, "")));
  const sel = (s) => s.replace(/(?<!\\)\|/g, "\\|");
  const tanpaEntri = dicetak.filter((x) => x.ditahan && !diisi.includes(x.id)).map((x) => x.id);
  const teks = [
    "# PINTAR 4.1 · issue list, generated from the closure register",
    "",
    `Record keeper’s count, not checked. Generated by \`scripts/closure/daftar-temuan.mjs\`, made from \`${commit}\`.${pribadi === undefined ? "" : " CONTAINS PRIVATE ENTRIES: not for the repository."}`,
    "",
    "## Made lighter since the last list",
    "",
    ...(lebihRingan.length ? ["| Id | From | To | Who decided | Date | Why |", "|---|---|---|---|---|---|", ...lebihRingan.map((u) => `| ${[u.id, u.from, u.to, u.oleh, u.tanggal, u.sebab].map(sel).join(" | ")} |`)] : ["Nothing since the last agreed reading."]),
    "",
    "## New owner words used",
    "",
    ...(kataBaru.length ? ["| Date | Words |", "|---|---|", ...kataBaru.map((x) => { const i = x.indexOf("|"); return `| ${x.slice(0, i)} | ${sel(x.slice(i + 1))} |`; })] : ["None since the last agreed reading."]),
    "",
    "A capture is counted as a picture of this version; that its named reader opened it, and what it shows, this list does not claim.",
    "",
    `- rows in the register: ${total} = printed ${printed} + left out ${leftOut}`,
    ...[...ditinggal].map(([k, n]) => `  - left out, ${k}: ${n}`),
    `- by status, printed: ${URUT_STATUS.map((s) => [s, dicetak.filter((x) => x.status === s).length]).filter(([, n]) => n).map(([s, n]) => `${s} ${n}`).join(" · ")}`,
    `- no severity: ${dicetak.filter((x) => x.berat === TAK_ADA).length} · no evidence reference: ${dicetak.filter((x) => !x.bukti).length} · no disposition: ${dicetak.filter((x) => x.kelompok === "NONE").length}`,
    `- grade held: ${dicetak.filter((x) => x.berat === "grade held").length}`,
    `- held rows filled from the private file: ${diisi.length}`,
    `- held rows without a private entry: ${tanpaEntri.join(", ") || "none"}`,
    ...(luarTahan.length ? [`- private entries for rows not marked held: ${luarTahan.join(", ")}`] : []),
    ...KELOMPOK.flatMap((k) => {
      const xs = dicetak.filter((x) => x.kelompok === k && !x.belum && !x.ralat);
      return xs.length ? ["", `## ${k} (${xs.length})`, "", "| Id | What it is | Status | Severity | Disposition | Evidence |", "|---|---|---|---|---|---|",
        ...xs.map((x) => `| ${x.id} | ${sel(x.apa)} | ${x.status} | ${sel(x.berat)} | ${sel(x.disposisi || "NONE")} | ${sel(x.bukti || "NONE")} |`)] : [];
    }),
    ...bagianBelum(dicetak.filter((x) => x.belum && !x.ralat), sel),
    ...bagianRalat(dicetak.filter((x) => x.ralat), sel),
    ...bagianDampak(R),
    ...(daftarTinggal.length ? ["", `## Left out (${daftarTinggal.length})`, "", "| Id | Status | Why it is left out |", "|---|---|---|", ...daftarTinggal.map(([id, st, why]) => `| ${id} | ${sel(st)} | ${why} |`)] : []),
    "",
  ].join("\n");
  return { refusals, teks, baris: dicetak, total, printed, leftOut, ungraded: dicetak.filter((x) => x.berat === TAK_ADA).map((x) => x.id), tanpaBukti: dicetak.filter((x) => !x.bukti).map((x) => x.id) };
}

/** «not looked at» may stand in a record line's «Affected», and is printed */
function bagianDampak(R) {
  const xs = R.flatMap((t) => t.rows.map((r) => [r.sel[0], bacaDampak(r.sel[t.head.indexOf("Affected")])?.judul.filter(([, x]) => /not looked at/i.test(x)).map(([j]) => j) ?? []])).filter(([, j]) => j.length);
  return xs.length ? ["", "## Affected, not looked at", "", "| Id | Headings |", "|---|---|", ...xs.map(([id, j]) => `| ${id} | ${j.join(", ")} |`)] : [];
}

function bagianRalat(xs, sel) {
  return xs.length ? ["", `## Past statements corrected (${xs.length})`, "", "| Id | What was said | Status | Severity | Disposition |", "|---|---|---|---|---|",
    ...xs.map((x) => `| ${x.id} | ${sel(x.apa)} | ${x.status} | ${sel(x.berat)} | ${sel(x.disposisi || "NONE")} |`)] : [];
}

function bagianBelum(xs, sel) {
  return xs.length ? ["", `## Approved requirements not yet proven (${xs.length})`, "", "| Id | What it is | Who proves it | Disposition | Severity | Note |", "|---|---|---|---|---|---|",
    ...xs.map((x) => `| ${x.id} | ${sel(x.apa)} | ${sel(x.oleh || "NOBODY")} | ${sel(x.disposisi || "NONE")} | ${sel(x.berat)} | ${/owed on the final version/i.test(x.teks) ? "owed on the final version" : "—"} |`)] : [];
}

/** the grades against the file the reviewer keeps on their own branch, at the commit GRADES.md names */
function bandingDerajat(nilai, dir) {
  const [, sha, jalur] = /Reviewer’s own file: `([0-9a-f]{7,40}):([^`]+)`/.exec(nilai) ?? [];
  if (!sha) return ["GRADES.md names no commit and path of the reviewer’s own file"];
  let asli;
  try { asli = execFileSync("git", ["-C", dir, "show", `${sha}:${jalur}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return [`the reviewer’s file cannot be read at ${sha}`]; }
  const peta = (teks) => new Map(teks.split("\n").map((l) => /^\| *([A-Za-z0-9-]+) *\|([^|]*)\|/.exec(l)).filter((m) => m && ID.test(m[1])).map((m) => [m[1], tanpaCoret(m[2]).trim()]));
  const a = peta(nilai), b = peta(asli);
  return [...new Set([...a.keys(), ...b.keys()])].filter((id) => a.get(id) !== b.get(id)).map((id) => `${id}: the record says ${a.get(id) ?? "nothing"}, the reviewer’s file ${b.get(id) ?? "nothing"}`);
}

function utama(argv) {
  const arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
  const dir = arg("--dir", "docs/closure-4.1"), keluar = arg("--out"), rahasia = arg("--private");
  const asing = opsiAsing(argv, [...OPSI_REKAM, "--out", "--private"], ["--ids"]);
  if (asing !== undefined) { console.error(`COULD NOT READ: an option it does not know, or without its value: ${asing}`); return 2; }
  let masuk;
  try {
    const git = (...a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", maxBuffer: 1 << 28 });
    const akar = realpathSync(git("rev-parse", "--show-toplevel").trim());
    const diDalam = (p) => { const d = join(realpathSync(dirname(resolve(p))), "x"); return d.startsWith(akar + sep); };
    if (rahasia && (diDalam(rahasia) || (keluar && diDalam(keluar)))) throw new Error("the private file and a list made with it stay outside the repository");
    if (git("status", "--porcelain", "--", ".").trim()) throw new Error("the register has changes that are not committed, so the list could not name its commit");
    masuk = muat(argv, akar);
    if (!masuk.dahulu) throw new Error("the history of the register cannot be read");
    masuk.pribadi = rahasia ? readFileSync(rahasia, "utf8") : undefined;
    masuk.commit = git("rev-parse", "HEAD").trim();
  } catch (e) { console.error(`COULD NOT READ: ${e.message}`); return 2; }
  // no list while the record claims something false: whoever makes the list need not know there is a second program
  const { refusals: semua, lebihRingan, kataBaru } = periksa(masuk);
  const klaim = semua.filter((r) => !r.utang);
  if (klaim.length) {
    console.error(`REFUSED: no list, the record claims something false or without support (${klaim.length})`);
    for (const r of klaim) console.error(`  ${r.kind}: ${r.id} · ${r.why}`);
    return 1;
  }
  // the list is drawn with the ledger table, as the checker names it «garis»
  const beda = bandingDerajat(masuk.nilai, dir);
  if (beda.length) {
    console.error(`REFUSED: no list, the grades are not the reviewer’s own (${beda.length})`);
    for (const x of beda) console.error(`  ${x}`);
    return 1;
  }
  const h = susun({ ...masuk, ledger: masuk.garis, lebihRingan, kataBaru });
  if (h.refusals.length) {
    console.error(`REFUSED: no list (${h.refusals.length} refusals)`);
    for (const r of h.refusals) console.error(`  ${r.kind}: ${r.id} · ${r.why}`);
    return 1;
  }
  if (keluar) writeFileSync(keluar, h.teks); else process.stdout.write(h.teks);
  if (argv.includes("--ids")) console.error(`UNGRADED ${h.ungraded.join(" ")}\nNO-EVIDENCE ${h.tanpaBukti.join(" ")}`);
  return 0;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exitCode = utama(process.argv.slice(2));
