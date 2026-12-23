// Planted faults for daftar-temuan.mjs, the consolidated issue list. Run: node --test scripts/closure/
import { test } from "node:test";
import assert from "node:assert/strict";
import { susun } from "./daftar-temuan.mjs";
import { barisId, DITAHAN } from "./periksa-catatan.mjs";

const tabel = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");
const KEPALA = ["Id", "What a person misses today", "Reviewer’s grade (Sharon)", "Status"];
const dunia = (ubah = () => {}) => {
  const d = {
    matrix: [["C-01", "a button lies; seen, `audit/x/01.png`", "MATERIAL", "FAIL"], ["C-02", "a further correction, held", "", "FAIL"], ["C-03", "words", "SHOULD", "UNVERIFIED"]],
    lain: [["TP-01", "a requirement", "UNVERIFIED"]],
    sheet: [["A01", "a check", "UNVERIFIED"]],
    disposisi: [["C-01", "correct in 4.1 (Second Eye, package 1)"], ["C-02", "proof owed in 4.1 (Sharon)"], ["C-03", "owner’s decision awaited"]],
    dahulu: ["C-01", "C-02", "C-03", "TP-01", "A01"],
    pribadi: undefined, tambahan: "",
  };
  ubah(d);
  const ids = d.ids ?? [...d.matrix, ...d.lain, ...d.sheet].map((r) => r[0]).concat([...(d.ledger ?? "").matchAll(/^\| (L-\d+|P-API-\d+|P-\d+-\d+|T-[A-Z0-9-]+) \|/gm)].map((m) => m[1]).filter((id) => !d.matrix.some((r) => r[0] === id)), [...d.tambahan.matchAll(/^\| ([A-Z][A-Za-z0-9]*-?\d+) \|/gm)].map((m) => m[1]));
  const w = {
    matrix: `${tabel(KEPALA, d.matrix)}\n\n${tabel(["Id", "Requirement as approved", "Status"], d.lain)}${d.tambahan}`,
    sheet: tabel(["Id", "Checked", "Status"], d.sheet),
    disposisi: tabel(["Id", "Disposition"], d.disposisi),
    record: d.rekam ?? "", desain: d.desain, ledger: d.ledger, nilai: d.nilai, pribadi: d.pribadi, dahulu: d.dahulu, commit: "abc1234", lebihRingan: d.lebihRingan, };
  w.daftarId = [...new Set(ids)].map((x) => (x.includes(" · ") ? x : barisId(x, { sheet: w.sheet, matrix: w.matrix, garis: w.ledger }))).join("\n");
  return susun(w);
};
const salah = (ubah) => dunia(ubah).refusals.map((r) => `${r.kind} ${r.id}`);

test("control: the list adds up, FAIL and material first, and nothing is filled in by guessing", () => {
  const h = dunia();
  assert.deepEqual(h.refusals, []);
  assert.equal(h.total, h.printed + h.leftOut);
  assert.deepEqual([h.total, h.printed, h.leftOut], [5, 3, 2]);
  assert.match(h.teks, /made from `abc1234`/);
  assert.match(h.teks, /NOT GRADED \| proof owed in 4\.1 \(Sharon\) \| NONE/);
  assert.match(h.teks, /\| C-01 \|[^\n]*\| FAIL \| NOT GRADED \| correct in 4\.1 \(Second Eye, package 1\) \| `audit\/x\/01\.png` \|/);
  assert.ok(h.teks.indexOf("| C-02 |") < h.teks.indexOf("| C-03 |"));
  assert.match(h.teks, /no severity: 3 · no evidence reference: 2 · no disposition: 0/);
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
  const h = dunia((d) => { d.lain.push(["TP-09", "done (owner, 23 Nov: «not needed»)", "NOT APPLICABLE"]); d.tambahan = "\n\n| Id | Finding | Covered by | Status |\n|---|---|---|---|\n| DC-01 | x | TP-09 | NOT APPLICABLE |"; });
  assert.deepEqual(h.refusals, []);
  assert.deepEqual(salah((d) => { d.disposisi.push(["C-88", "—"]); }), ["disposition-unknown C-88"]);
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
  const isi = (id) => tabel(["Id", "What", "Status", "Severity", "Disposition", "Evidence", "Affected"], [[id, "private words", "FAIL", "MATERIAL", "correct in 4.1 (Sharon, held)", "kept privately", "—"]]);
  const h = dunia((d) => { d.pribadi = isi("C-02"); });
  assert.deepEqual(h.refusals, []);
  assert.match(h.teks, /private words/);
  assert.match(h.teks, /held rows filled from the private file: 1/);
  assert.equal(h.printed, 3);
  assert.doesNotMatch(dunia().teks, /private words/);
  assert.deepEqual(salah((d) => { d.pribadi = isi("C-77"); }), ["private-unknown C-77", "private-missing C-02"]);
  assert.match(dunia((d) => { d.pribadi = isi("C-01"); }).teks, /private entries for rows not marked held: C-01/);
  assert.deepEqual(salah((d) => { d.pribadi = isi("C-02").replace("| FAIL |", "| UNVERIFIED |"); }), ["private-status C-02", "private-missing C-02"]);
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
  assert.doesNotMatch(bagian.slice(0, bagian.indexOf("## Left out")), /\| SC-03 \|/);
  assert.equal(h.teks.split("| SC-01 |").length, 2);
  for (const nama of ["—", ""]) assert.deepEqual(buat([["SC-01", "a fence", "NOT ESTABLISHED", "UNVERIFIED", nama]]).refusals.map((r) => `${r.kind} ${r.id}`), ["unproven-nobody SC-01"]);
});

test("planted: no id may vanish, struck or deleted, with no history; every one is printed or left out by name with its status", () => {
  const h = dunia();
  for (const id of ["C-01", "C-02", "C-03", "TP-01", "A01"]) assert.ok(h.teks.includes(`| ${id} |`), id);
  assert.match(h.teks, /## Left out \(2\)[\s\S]*\| TP-01 \| UNVERIFIED \|/);
  const tanpa = (d) => { d.ids = ["C-01", "C-02", "C-03", "TP-01", "A01"]; d.dahulu = []; d.matrix = d.matrix.filter((r) => r[0] !== "C-02"); d.disposisi.splice(1, 1); };
  assert.deepEqual(salah(tanpa), ["vanished C-02"]);
  assert.deepEqual(salah((d) => { d.ids = ["C-01", "C-02", "C-03", "A01"]; }), ["unlisted TP-01"]);
});
test("severity comes from the grades file only, never from a word in a row", () => {
  const h = dunia((d) => { d.matrix[1][1] = "this one is MATERIAL"; });
  assert.doesNotMatch(h.teks, /MATERIAL \(/);
  assert.match(h.teks, /\| C-01 \|[^\n]*\| NOT GRADED \|/);
});

test("with --private: a held row without its entry, a short row and a file of headings only are refused", () => {
  const isi = (rows) => tabel(["Id", "What", "Status", "Severity", "Disposition", "Evidence", "Affected"], rows);
  const penuh = ["C-02", "private words", "FAIL", "MATERIAL", "correct in 4.1 (Sharon, held)", "kept privately", "—"];
  const kena = (p) => salah((d) => { d.pribadi = p; });
  assert.deepEqual(kena(isi([penuh])), []);
  assert.ok(kena(isi([])).includes("private-empty private"));
  assert.ok(kena(isi([["C-01", "x", "FAIL", "", "", "", ""]])).includes("private-missing C-02"));
  assert.ok(kena(isi([penuh, penuh.slice(0, 6)])).includes("private-row C-02"));
  assert.deepEqual(salah(), []);
});
test("the list says at its top what was made lighter, by whom and why", () => {
  assert.match(dunia().teks, /## Made lighter since the last list\n\nNothing since the last agreed reading\./);
  const h = dunia((d) => { d.lebihRingan = [{ id: "C-02", from: "FAIL", to: "UNVERIFIED", oleh: "owner", tanggal: "23 Dec", sebab: "seen" }]; });
  assert.match(h.teks, /\| C-02 \| FAIL \| UNVERIFIED \| owner \| 23 Dec \| seen \|/);
  assert.ok(h.teks.indexOf("## Made lighter") < h.teks.indexOf("rows in the register"));
});
test("what a fix did not look at is printed", () => {
  const h = dunia((d) => { d.rekam = tabel(["Reference", "Evidence", "Candidate SHA", "Independent reviewer", "Disposition", "Affected"], [["C-01", "seen", "abc1234", "Bob", "FAIL", "shared rules: a; dependencies: not looked at; roles: b; features: c; database functions: not looked at; existing records: d; verification safeguards: e; repeated by: Bob (23 Dec); downstream: test `X`"]]); });
  assert.match(h.teks, /## Affected, not looked at\n[\s\S]*\| C-01 \| dependencies, database functions \|/);
  assert.doesNotMatch(dunia().teks, /## Affected, not looked at/);
});
test("untrue statements since corrected stay printed, under their own heading, with their grade and count", () => {
  const h = dunia((d) => { d.lain.push(["BB-02", "a claim; nothing left to do", "NOT APPLICABLE"]); d.dahulu.push("BB-02"); d.nilai = nilai([["BB-02", "MATERIAL"]]);
    d.disposisi.push(["BB-02", "statement corrected (Sharon, 22 Dec; where: MATRIX.md; told: the owner, 22 Dec; read by: Second Eye)"]); });
  const bagian = h.teks.slice(h.teks.indexOf("## Past statements corrected (1)"), h.teks.indexOf("## Left out"));
  assert.match(bagian, /\| BB-02 \|[^\n]*\| NOT APPLICABLE \| MATERIAL \(reviewer\) \|/);
  assert.equal(h.teks.split("| BB-02 |").length, 2);
});
test("«held» is one test for both programs: every wording, a database row too, asks for its private entry", () => {
  const kata = ["held item", "a further correction, held", "held with the reviewer", "held, with the reviewer", "proof incomplete; under review", "held in the restricted repository", "details with the reviewer"];
  for (const k of kata) {
    assert.ok(DITAHAN.test(k), k);
    const h = dunia((d) => { d.lain.push(["DB-1-B", k, "FAIL"]); d.dahulu.push("DB-1-B"); });
    assert.match(h.teks, /held rows without a private entry: [^\n]*DB-1-B/, k);
  }
});
test("with --private, a held row said to be met needs its full private «Affected»", () => {
  const penuh = ["shared rules", "dependencies", "roles", "features", "database functions", "existing records", "verification safeguards"].map((j) => `${j}: one found by: grep a`).join("; ") + "; repeated by: Bob (23 Dec); downstream: test `X`";
  const kena = (isi) => dunia((d) => {
    d.lain.push(["TP-09", "held item, x", "VERIFIED PASS"]); d.dahulu.push("TP-09");
    d.rekam = tabel(["Reference", "Evidence", "Candidate SHA", "Independent reviewer", "Disposition", "Built by"], [["TP-09", "test `X`", "abc1234", "Bob (23 Dec)", "VERIFIED PASS", "Pete"]]);
    d.pribadi = tabel(["Id", "What", "Status", "Severity", "Disposition", "Evidence", "Affected"], [["C-02", "p", "FAIL", "", "", "", ""], ["TP-09", "p", "VERIFIED PASS", "", "", "", isi]]);
  }).refusals.filter((r) => r.kind === "private-affected").map((r) => r.id);
  assert.deepEqual(kena(penuh), []);
  for (const x of ["", "entry held", penuh.replace("roles: one found by: grep a", "roles: not looked at"), penuh.replace("Bob (23 Dec)", "Pete (23 Dec)")]) assert.deepEqual(kena(x), ["TP-09"], x);
});
test("no row is printed without a disposition; a requirement not yet proven is owed by its prover", () => {
  const h = dunia((d) => { d.tambahan = `\n\n${tabel(["Id", "Requirement as approved", "What main shows", "Status", "Read by"], [["SC-01", "a fence", "NOT ESTABLISHED", "UNVERIFIED", "Sharon"]])}`; d.dahulu.push("SC-01"); });
  assert.deepEqual(h.refusals, []);
  assert.match(h.teks, /\| SC-01 \|[^\n]*\| proof owed in 4\.1 \(Sharon\) \|/);
  assert.deepEqual(dunia((d) => { d.disposisi.pop(); }).refusals.map((r) => `${r.kind} ${r.id}`), ["disposition-none C-03"]);
});
test("a row that is the same fault as another is listed once, under the row that carries it, and counted", () => {
  const sama = (ke) => dunia((d) => { d.matrix[2][1] = `the same as A01, carried by ${ke}`; });
  const h = sama("C-01");
  assert.deepEqual(h.refusals, []);
  assert.match(h.teks, /left out, the same fault as another row, listed under it: 1/);
  assert.match(h.teks, /\(also C-03\)/);
  assert.equal(h.total, h.printed + h.leftOut);
  assert.deepEqual(sama("C-77").refusals.map((r) => `${r.kind} ${r.id}`), ["same-open C-03"]);
});
