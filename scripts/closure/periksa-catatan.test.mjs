// Planted faults for periksa-catatan.mjs: a complete record passes, and each single fault is refused by its own kind.
// Run: node --test scripts/closure/
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { periksa, BUTIR } from "./periksa-catatan.mjs";

const SHA = "a".repeat(40), LAMA = "b".repeat(40);
const tabel = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");
const KEPALA = ["Reference", "Authority", "Expected behaviour", "Implementation", "Verification method", "Observed result", "Evidence", "Candidate SHA", "Independent reviewer", "Disposition"];
const catat = (id) => [id, "owner", "x", "file", "walk", "seen", "capture 1", SHA.slice(0, 9), "a reviewer", "VERIFIED PASS"];

/** a complete world; `ubah` edits the plain row arrays before they are written out */
function dunia(ubah = () => {}) {
  const d = {
    sheet: BUTIR.map((id) => [id, "x", "walk", "R2", "—", "VERIFIED PASS"]),
    record: [...BUTIR, "C-01"].map(catat),
    matrix: [["C-01", "a correction", "VERIFIED PASS"]],
    sumber: [["a source.md", "10", "a reader", "22 Dec"]],
    temuan: ["| L-1 | a finding |", "| L-2 (J1-1) | another |", "### L-3 · a third, written as a heading", "| P-151-1 (a reviewer) | a fourth |"],
    garis: [["L-1", "held", "a test"], ["L-2", "held", "a test"], ["L-3", "held", "a test"], ["P-151-1", "held", "a test"]],
  };
  ubah(d);
  return {
    sheet: tabel(["Id", "Checked", "Method", "Run", "Reuse", "Status"], d.sheet),
    record: tabel(KEPALA, d.record),
    matrix: tabel(["Id", "What a person misses", "Status"], d.matrix) + (d.sumber ? "\n\n" + tabel(["Source", "Lines", "Read in full by", "Date"], d.sumber) : ""),
    ledger: d.temuan.join("\n"),
    garis: d.garis ? tabel(["Finding", "Where it stands", "What holds it, or the decision"], d.garis) : "",
  };
}
const baris = (rows, id) => rows.find((r) => r[0] === id);
const jenis = (w, reuse = () => false) => [...new Set(periksa({ ...w, sha: SHA, reuse }).refusals.map((r) => r.kind))].sort();

test("control: a complete record is not refused", () => {
  assert.deepEqual(jenis(dunia()), []);
});
test("a directive item missing from the sheet", () => {
  assert.ok(jenis(dunia((d) => { d.sheet = d.sheet.filter((r) => r[0] !== "F07"); })).includes("sheet-missing"));
});
test("a row with no status from the list", () => {
  assert.ok(jenis(dunia((d) => { baris(d.matrix, "C-01")[2] = "correct in 4.1"; })).includes("no-status"));
});
test("a struck status does not count", () => {
  assert.ok(jenis(dunia((d) => { baris(d.matrix, "C-01")[2] = "~~VERIFIED PASS~~"; })).includes("no-status"));
});
test("a row that is not final", () => {
  for (const s of ["UNVERIFIED", "FAIL", "EXCEPTION PROPOSED"])
    assert.ok(jenis(dunia((d) => { baris(d.matrix, "C-01")[2] = s; })).includes("not-final"), s);
});
test("a row with no record", () => {
  assert.ok(jenis(dunia((d) => { d.record = d.record.filter((r) => r[0] !== "C-01"); })).includes("no-record"));
});
test("a record with no reviewer", () => {
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "B03")[8] = "—"; })), ["no-verdict"]);
});
test("a record with no evidence", () => {
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "B03")[6] = ""; })), ["no-evidence"]);
});
test("a record with no sha", () => {
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "B03")[7] = "—"; })), ["no-sha"]);
});
test("an accepted exception that quotes no owner decision", () => {
  const w = dunia((d) => {
    baris(d.matrix, "C-01")[2] = "EXCEPTION ACCEPTED (owner, 22 Dec)";
    baris(d.record, "C-01")[9] = "EXCEPTION ACCEPTED";
  });
  assert.deepEqual(jenis(w), ["exception-no-owner"]);
  const q = dunia((d) => {
    baris(d.matrix, "C-01")[2] = "EXCEPTION ACCEPTED (owner, 22 Dec: «accepted»)";
    baris(d.record, "C-01")[9] = "EXCEPTION ACCEPTED";
  });
  assert.deepEqual(jenis(q), []);
});
test("evidence from another sha, with no reuse id", () => {
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "E01")[7] = LAMA; })), ["stale-evidence"]);
});
test("evidence from another sha is covered only while the reuse condition holds", () => {
  const w = dunia((d) => { const r = baris(d.record, "E01"); r[7] = LAMA; r[6] = "capture 1 (E4)"; });
  assert.deepEqual(jenis(w, (id) => id === "E4"), []);
  assert.deepEqual(jenis(w, () => false), ["stale-evidence"]);
});
test("an expectation list is not reusable evidence", () => {
  const w = dunia((d) => { const r = baris(d.record, "B01"); r[7] = LAMA; r[6] = "values (E1)"; });
  assert.deepEqual(jenis(w, () => true), ["stale-evidence"]);
});
test("the sheet and the record disagree", () => {
  assert.ok(jenis(dunia((d) => { baris(d.record, "A01")[9] = "NOT APPLICABLE"; })).includes("disagree"));
});
test("the dashboard counts per area", () => {
  const { counts } = periksa({ ...dunia((d) => { baris(d.sheet, "B01")[5] = "FAIL"; baris(d.sheet, "B02")[5] = "UNVERIFIED"; }), sha: SHA, reuse: () => false });
  assert.deepEqual([counts.B["VERIFIED PASS"], counts.B.FAIL, counts.B.UNVERIFIED], [14, 1, 1]);
});
test("the command: 0 complete, 1 refused, 2 cannot read", () => {
  const cli = fileURLToPath(new URL("./periksa-catatan.mjs", import.meta.url));
  const jalan = (w) => {
    const dir = mkdtempSync(join(tmpdir(), "catat-"));
    for (const [k, v] of Object.entries({ "VERIFICATION-SHEET.md": w?.sheet, "RECORD.md": w?.record, "MATRIX.md": w?.matrix, "LEDGER-TABLE.md": w?.garis, "ledger.md": w?.ledger })) if (v !== undefined) writeFileSync(join(dir, k), v);
    try { execFileSync("node", [cli, "--sha", SHA, "--dir", dir, "--ledger", join(dir, "ledger.md")], { stdio: "pipe" }); return 0; } catch (e) { return e.status; }
  };
  assert.equal(jalan(dunia()), 0);
  assert.equal(jalan(dunia((d) => { baris(d.matrix, "C-01")[2] = "UNVERIFIED"; })), 1);
  // the reuse condition is asked of git, and what git cannot answer (this sha does not exist) does not hold
  assert.equal(jalan(dunia((d) => { const r = baris(d.record, "E01"); r[7] = LAMA; r[6] = "capture 1 (E4)"; })), 1);
  assert.equal(jalan(null), 2);
  assert.equal(jalan({ sheet: "no table here", record: "", matrix: "", garis: "", ledger: "" }), 2);
});
test("a database change numbered ten or above is read", () => {
  assert.ok(jenis(dunia((d) => { d.matrix.push(["DB-10-B", "a tenth change", "UNVERIFIED"]); })).includes("not-final"));
});
test("a source nobody has read in full", () => {
  assert.deepEqual(jenis(dunia((d) => { d.sumber.push(["another.md", "20", "—", "—"]); })), ["source-open"]);
  assert.deepEqual(jenis(dunia((d) => { d.sumber[0][3] = ""; })), ["source-open"]);
});
test("a struck reader does not count", () => {
  assert.deepEqual(jenis(dunia((d) => { d.sumber[0][2] = "~~a reader~~"; })), ["source-open"]);
});
test("a matrix with no table of sources", () => {
  assert.deepEqual(jenis(dunia((d) => { d.sumber = null; })), ["source-table"]);
});
test("a record listed as no requirement source needs no reader; any other wording is still open", () => {
  assert.deepEqual(jenis(dunia((d) => { d.sumber.push(["a note.md", "20", "«not a requirement source»", "—"]); })), []);
  assert.deepEqual(jenis(dunia((d) => { d.sumber.push(["another.md", "20", "~~«not a requirement source»~~ —", "—"]); })), ["source-open"]);
  assert.deepEqual(jenis(dunia((d) => { d.sumber.push(["another.md", "20", "not read", "—"]); })), ["source-open"]);
});
test("a ledger finding with no line of its own is refused, whichever way the ledger writes it", () => {
  assert.deepEqual(jenis(dunia((d) => { d.temuan.push("### P-API-1"); })), ["ledger-missing"], "a heading that is the id alone");
  for (const id of ["L-1", "L-2", "L-3", "P-151-1"])
    assert.deepEqual(jenis(dunia((d) => { d.garis = d.garis.filter((r) => r[0] !== id); })), ["ledger-missing"], id);
});
test("a ledger line that says nothing is refused; a struck entry says nothing", () => {
  assert.deepEqual(jenis(dunia((d) => { d.garis[0][1] = ""; })), ["ledger-empty"]);
  assert.deepEqual(jenis(dunia((d) => { d.garis[0][2] = "~~a test~~ —"; })), ["ledger-empty"]);
});
test("no table of ledger findings, or no ledger, is refused", () => {
  assert.deepEqual(jenis(dunia((d) => { d.garis = null; })), ["ledger-table"]);
  assert.deepEqual(jenis(dunia((d) => { d.temuan = []; })), ["ledger-table"]);
});
