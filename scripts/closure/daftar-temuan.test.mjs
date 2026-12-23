// Planted faults for daftar-temuan.mjs, the consolidated issue list. Run: node --test scripts/closure/
import { test } from "node:test";
import assert from "node:assert/strict";
import { banding, susun } from "./daftar-temuan.mjs";

const tabel = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");
const KEPALA = ["Id", "What a person misses today", "Reviewer’s grade (Sharon)", "Status"];
const dunia = (ubah = () => {}) => {
  const d = {
    matrix: [["C-01", "a button lies; seen, `audit/x/01.png`", "MATERIAL", "FAIL"], ["C-02", "a further correction, held", "", "FAIL"], ["C-03", "words", "SHOULD", "UNVERIFIED"]],
    lain: [["TP-01", "a requirement", "UNVERIFIED"]],
    sheet: [["A01", "a check", "UNVERIFIED"]],
    disposisi: [["C-01", "correct in 4.1 (Second Eye, package 1)"], ["C-03", "—"]],
    dahulu: ["C-01", "C-02", "C-03", "TP-01", "A01"],
    pribadi: undefined, tambahan: "",
  };
  ubah(d);
  return susun({
    matrix: `${tabel(KEPALA, d.matrix)}\n\n${tabel(["Id", "Requirement as approved", "Status"], d.lain)}${d.tambahan}`,
    sheet: tabel(["Id", "Checked", "Status"], d.sheet),
    disposisi: tabel(["Id", "Disposition"], d.disposisi),
    record: "", desain: d.desain, ledger: d.ledger, nilai: d.nilai, pribadi: d.pribadi, dahulu: d.dahulu, commit: "abc1234",
  });
};
const salah = (ubah) => dunia(ubah).refusals.map((r) => `${r.kind} ${r.id}`);

test("control: the list adds up, FAIL and material first, and nothing is filled in by guessing", () => {
  const h = dunia();
  assert.deepEqual(h.refusals, []);
  assert.equal(h.total, h.printed + h.leftOut);
  assert.deepEqual([h.total, h.printed, h.leftOut], [5, 3, 2]);
  assert.match(h.teks, /made from `abc1234`/);
  assert.match(h.teks, /NOT GRADED \| NONE \| NONE/);
  assert.match(h.teks, /\| C-01 \|[^\n]*\| FAIL \| MATERIAL \(audit table\) \| correct in 4\.1 \(Second Eye, package 1\) \| `audit\/x\/01\.png` \|/);
  assert.ok(h.teks.indexOf("| C-02 |") < h.teks.indexOf("| C-03 |"));
  assert.match(h.teks, /no severity: 1 · no evidence reference: 2 · no disposition: 2/);
  assert.match(h.teks, /held rows without a private entry: C-02/);
});
test("planted: a row removed from the register is refused", () => {
  assert.deepEqual(salah((d) => { d.matrix = d.matrix.filter((r) => r[0] !== "C-03"); d.disposisi.pop(); }), ["removed C-03"]);
});
test("planted: a row under a heading the reader does not know is refused", () => {
  assert.ok(salah((d) => { d.tambahan = "\n\n| Ref | Something new |\n|---|---|\n| C-09 | x |"; }).some((x) => x.startsWith("line ")));
});
test("planted: one id with two different statuses is refused", () => {
  assert.deepEqual(salah((d) => { d.lain.push(["C-01", "again", "UNVERIFIED"]); }), ["two-statuses C-01"]);
});
test("planted: a row covered by a row that is not there, and a design finding with no row", () => {
  const dc = (c) => (d) => { d.tambahan = `\n\n| Id | Finding | Covered by | Status |\n|---|---|---|---|\n| DC-01 | x | ${c} | NOT APPLICABLE |`; };
  assert.deepEqual(salah(dc("C-99")), ["carried-nowhere DC-01"]);
  const h = dunia(dc("C-01"));
  assert.deepEqual(h.refusals, []);
  assert.match(h.teks, /left out, carried by another row: 1/);
  assert.deepEqual(salah((d) => { d.desain = "| Id | Finding |\n|---|---|\n| DC-02 | y |"; }), ["design-missing DC-02"]);
});
const buku = (rows) => tabel(["Finding", "Where it stands", "What holds it, or the decision"], rows);
test("every id of the ledger is a row of the register, counted, and left out only by a named rule", () => {
  const h = dunia((d) => { d.ledger = buku([["L-1", "Held by a test", "`x`"], ["L-2", "Withdrawn", "—"], ["L-3", "Open: not built", "C-01"]]); });
  assert.deepEqual(h.refusals, []);
  assert.deepEqual([h.total, h.printed, h.leftOut], [8, 3, 5]);
  for (const k of ["ledger, held by a test", "ledger, withdrawn", "ledger, carried by another row"]) assert.match(h.teks, new RegExp(`left out, ${k}: 1`), k);
  assert.deepEqual(salah((d) => { d.ledger = buku([["L-3", "Open: not built", "nothing"]]); }), ["ledger-uncarried L-3"]);
});
test("a row may be covered by one that is closed, and a disposition for no row is refused", () => {
  const h = dunia((d) => { d.lain.push(["TP-09", "done", "NOT APPLICABLE"]); d.tambahan = "\n\n| Id | Finding | Covered by | Status |\n|---|---|---|---|\n| DC-01 | x | TP-09 | NOT APPLICABLE |"; });
  assert.deepEqual(h.refusals, []);
  assert.deepEqual(salah((d) => { d.disposisi.push(["C-88", "—"]); }), ["disposition-unknown C-88"]);
});
test("a severity written in the row is taken with its source", () => {
  const h = dunia((d) => { d.matrix[1][1] = "a further correction, held; MATERIAL"; });
  assert.match(h.teks, /\| C-02 \|[^\n]*\| MATERIAL \(row text\) \|/);
  assert.match(h.teks, /\| C-01 \|[^\n]*\| MATERIAL \(audit table\) \|/);
});
const nilai = (rows) => `The rule, above the grades.\n\n${tabel(["Id", "Grade"], rows)}`;
test("the reviewer's grade comes first; a held grade prints as held whatever the row says", () => {
  const h = dunia((d) => { d.matrix[1][1] = "a further correction, held; MATERIAL"; d.nilai = nilai([["C-01", "SHOULD"], ["C-02", "held"], ["C-03", "no grade"]]); });
  assert.deepEqual(h.refusals, []);
  assert.match(h.teks, /\| C-01 \|[^\n]*\| SHOULD \(reviewer\) \|/);
  assert.match(h.teks, /\| C-02 \|[^\n]*\| grade held \|/);
  assert.match(h.teks, /grade held: 1/);
  assert.match(h.teks, /\| C-03 \|[^\n]*\| no grade, no fault or finding \|/);
});
test("planted: a grade for no row, two grades for one, or a word that is not a grade", () => {
  assert.deepEqual(salah((d) => { d.nilai = nilai([["C-77", "SHOULD"]]); }), ["grade-unknown C-77"]);
  assert.deepEqual(salah((d) => { d.nilai = nilai([["C-01", "SHOULD"], ["C-01", "MATERIAL"]]); }), ["grade-twice C-01"]);
  assert.deepEqual(salah((d) => { d.nilai = nilai([["C-01", "serious"]]); }), ["grade-unread C-01"]);
});
test("a private entry fills its held row in the same total, and one without a row is refused", () => {
  const isi = (id) => tabel(["Id", "What", "Status", "Severity", "Disposition", "Evidence"], [[id, "private words", "FAIL", "MATERIAL", "correct in 4.1 (Sharon, held)", "kept privately"]]);
  const h = dunia((d) => { d.pribadi = isi("C-02"); });
  assert.deepEqual(h.refusals, []);
  assert.match(h.teks, /private words/);
  assert.match(h.teks, /held rows filled from the private file: 1/);
  assert.equal(h.printed, 3);
  assert.doesNotMatch(dunia().teks, /private words/);
  assert.deepEqual(salah((d) => { d.pribadi = isi("C-77"); }), ["private-unknown C-77"]);
  assert.match(dunia((d) => { d.pribadi = isi("C-01"); }).teks, /private entries for rows not marked held: C-01/);
  assert.deepEqual(salah((d) => { d.pribadi = isi("C-02").replace("| FAIL |", "| UNVERIFIED |"); }), ["private-status C-02"]);
});

test("planted: a hand-written list that leaves rows out, or a count that differs, is refused", () => {
  const h = dunia();
  assert.deepEqual(banding(h, "C-01, C-02 and C-03. 2 FAIL."), []);
  assert.deepEqual(banding(h, "C-01 and C-03. 2 rows fail."), ["left out: C-02"]);
  assert.deepEqual(banding(h, "C-01, C-02, C-03; 22 fail"), ["count: the report says 22 fail, the register 2"]);
  assert.deepEqual(banding(h, "C-01, C-02, C-03, C-99"), ["not in the list: C-99"]);
});

test("an approved requirement not yet established is printed in its own part, and needs somebody to prove it", () => {
  const H = ["Id", "Requirement as approved", "What main shows", "Status", "Read by"];
  const buat = (baris, dispo = []) => dunia((d) => { d.tambahan = `\n\n${tabel(H, baris)}`; d.disposisi.push(...dispo); d.dahulu.push(...baris.map((r) => r[0])); });
  const h = buat([["SC-01", "a fence", "NOT ESTABLISHED: no test", "UNVERIFIED", "Sharon"], ["SC-02", "owed on the final version", "NOT ESTABLISHED", "UNVERIFIED", "—"],
    ["SC-03", "read since", "~~NOT ESTABLISHED~~ present", "UNVERIFIED", "—"]], [["SC-02", "proof owed in 4.1 (Z-UX, a walk)"]]);
  assert.deepEqual(h.refusals, []);
  const bagian = h.teks.slice(h.teks.indexOf("## Approved requirements not yet proven (2)"));
  assert.match(bagian, /\| SC-01 \|[^\n]*\| Sharon \|/);
  assert.match(bagian, /\| SC-02 \|[^\n]*\| Z-UX \|[^\n]*owed on the final version \|/);
  assert.doesNotMatch(h.teks, /\| SC-03 \|/);
  assert.equal(h.teks.split("| SC-01 |").length, 2);
  for (const nama of ["—", ""]) assert.deepEqual(buat([["SC-01", "a fence", "NOT ESTABLISHED", "UNVERIFIED", nama]]).refusals.map((r) => `${r.kind} ${r.id}`), ["unproven-nobody SC-01"]);
});
