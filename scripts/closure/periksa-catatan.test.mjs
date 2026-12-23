// Planted faults for periksa-catatan.mjs: a complete record passes, and each single fault is refused by its own kind.
// Run: node --test scripts/closure/
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { crc32, deflateSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { bacaNilaiAsli, CABANG_PENELAAH, periksa, BUTIR, gambar, barisId } from "./periksa-catatan.mjs";

/** a real picture: width by height grey, one pixel darker unless `satu` */
function buatPng(lebar, tinggi, satu = false) {
  const potong = (jenis, isi) => { const b = Buffer.concat([Buffer.from(jenis), isi]), k = Buffer.alloc(4), c = Buffer.alloc(4); k.writeUInt32BE(isi.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([k, b, c]); };
  const kepala = Buffer.alloc(13); kepala.writeUInt32BE(lebar, 0); kepala.writeUInt32BE(tinggi, 4); kepala[8] = 8;
  const baris = Buffer.alloc((lebar + 1) * tinggi, 200);
  for (let y = 0; y < tinggi; y++) baris[y * (lebar + 1)] = 0;
  if (!satu) baris[1] = 10;
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), potong("IHDR", kepala), potong("IDAT", deflateSync(baris)), potong("IEND", Buffer.alloc(0))]);
}
const PNG = buatPng(300, 200);
const SHA = "a".repeat(40), LAMA = "b".repeat(40);
const tabel = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");
const KEPALA = ["Reference", "Authority", "Expected behaviour", "Implementation", "Verification method", "Observed result", "Evidence", "Candidate SHA", "Independent reviewer", "Disposition", "Built by", "Not looked at", "Affected"];
const catat = (id) => [id, "owner", "x", "file", "walk", "seen", id === "C-01" ? "capture `audit/aaaaaaa/c01/record.png`" : "capture `audit/aaaaaaa/sheet/record.png`", SHA.slice(0, 9), "Sharon (23 Dec)", "VERIFIED PASS", "Second Eye", "Firefox", "—"];

/** a complete world; `ubah` edits the plain row arrays before they are written out */
function dunia(ubah = () => {}) {
  const d = {
    sheet: BUTIR.map((id) => [id, "x", "walk", "R2", "—", "VERIFIED PASS"]),
    record: [...BUTIR, "C-01"].map(catat),
    matrix: [["C-01", "a correction", "VERIFIED PASS"]],
    sumber: [["a source.md", "10", "a reader", "22 Dec"]],
    rulings: ["| # | Date | Ruling |", "|---|---|---|", "| 1 | 1 Nov | one |", "| 2 | 2 Nov | two |", "| 2a | 2 Nov | two, part a |"],
    a04: [["1", "5", "rows C-01"], ["2", "6", "nothing of the product: how the work is run"], ["2a", "7", "after 4.1: later"]],
    a03: [["1 Dec", "100", "an approval", "C-01"], ["2 Dec", "200", "pace", "how the work is run"]],
    tes: ["X1-T01"],
    berkas: ["audit/aaaaaaa/c01/record.png", "audit/aaaaaaa/sheet/record.png"],
    disposisi: [["C-01", "exception accepted (owner, 22 Dec) «accepted»"]],
    temuan: ["| L-1 | a finding |", "| L-2 (J1-1) | another |", "### L-3 · a third, written as a heading", "| P-151-1 (a reviewer) | a fourth |"],
    garis: [["L-1", "Held by a test", "a test"], ["L-2", "Held by a test", "a test"], ["L-3", "Held by a test", "a test"], ["P-151-1", "Held by a test", "a test"]],
  };
  ubah(d);
  // the list of every id the record has held: the world's own, unless a case says otherwise
  const semua = d.ids === undefined ? [...d.sheet, ...d.matrix, ...(d.garis ?? [])].map((r) => r[0]).filter((x) => !x.startsWith("~~")) : d.ids;
  const w = {
    sheet: tabel(["Id", "Checked", "Method", "Run", "Reuse", "Status"], d.sheet),
    record: tabel(KEPALA, d.record),
    matrix: tabel(["Id", "What a person misses", "Status"], d.matrix) + (d.tambahan ?? "") + (d.sumber ? "\n\n" + tabel(["Source", "Lines", "Read in full by", "Date"], d.sumber) : "")
      + (d.a04 ? "\n\n" + tabel(["Ruling", "Line", "Where it is held"], d.a04) : "") + (d.a03 ? "\n\n" + tabel(["Date", "Plan of record lines", "Approval, in short", "Held by"], d.a03) : ""),
    rulings: d.rulings.join("\n"),
    tes: new Set(d.tes),
    berkas: d.berkas,
    adaBerkas: (p) => d.berkas.includes(p),
    ledger: d.temuan.join("\n"),
    disposisi: d.disposisi ? tabel(["Id", "Disposition"], d.disposisi) : "",
    garis: d.garis ? tabel(["Finding", "Where it stands", "What holds it, or the decision"], d.garis) : "",
  };
  // each id with its status as the world says it, unless a case writes a line of its own
  w.daftarId = semua && semua.map((x) => (x.includes(" · ") ? x : barisId(x, w))).join("\n");
  // nothing lighter than the last agreed reading, unless a case says what that reading held
  w.ringan = d.ringan === null ? undefined : tabel(["Id", "From", "To", "Who decided", "Date", "Why"], d.ringan ?? []);
  w.sepakat = d.sepakat === null ? null : { sheet: w.sheet, matrix: w.matrix, nilai: d.nilaiDulu ?? "", disposisi: w.disposisi, ...d.sepakat };
  w.nilai = d.nilai ?? "";
  // the reviewer’s own file says what the record says, unless a case says otherwise
  w.asli = d.asli === undefined ? w.nilai : d.asli;
  // the one file of the owner’s words, as agreed: what the world itself quotes, unless a case says otherwise
  w.kata = d.kata === null ? undefined : KATA_(d.kata ?? [...[w.matrix, w.sheet, w.disposisi, w.record].join("\n").matchAll(/\bowner\b[^«»;\n]{0,80}?(\d{1,2} [A-Z][a-z]{2})[^«»;\n]{0,80}?«([^»]+)»/gi)].map((m) => [m[1], m[2]]));
  if (w.sepakat && d.sepakat?.kata === undefined) w.sepakat.kata = w.kata;
  return w;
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
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "B03")[8] = "—"; })), ["met-no-reader", "no-verdict"]);
});
test("a record with no evidence", () => {
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "B03")[6] = ""; })), ["met-no-proof", "no-evidence"]);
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
test("an accepted exception is not held by some other quoted words", () => {
  const coba = (teks) => jenis(dunia((d) => {
    baris(d.matrix, "C-01")[2] = `EXCEPTION ACCEPTED ${teks}`;
    baris(d.record, "C-01")[9] = "EXCEPTION ACCEPTED";
  }));
  // C-95 and AD1-14 as they stood on 22 Dec: an owner is named and something is quoted, but not the decision
  assert.deepEqual(coba("The plan gives the words: «Dilanjutkan di perangkat lain» (`THE-PLAN.md:1381`); after 4.1 (owner, 22 Dec 22:20Z, as relayed)"), ["exception-no-owner"]);
  assert.deepEqual(coba("the line was put «for review on A3’s page»; after 4.1 (owner, 22 Dec 22:20Z, as relayed)"), ["exception-no-owner"]);
  assert.deepEqual(coba("(owner: «accepted», no date)"), ["exception-no-owner", "owner-words"]);
  assert.deepEqual(coba("(owner, 22 Dec: ~~«accepted»~~)"), ["exception-no-owner"]);
  assert.deepEqual(coba("(owner, 22 Dec: ~~«accepted for ~5 schools»~~)"), ["exception-no-owner"], "a struck decision that holds a ~");
  assert.deepEqual(coba("(owner, 22 Dec, after 22:22Z, question 10: «accepted»)"), []);
});
test("evidence from another sha, with no reuse id", () => {
  assert.deepEqual(jenis(dunia((d) => { baris(d.record, "E01")[7] = LAMA; })), ["stale-met"]);
});
test("evidence from another sha is covered only while the reuse condition holds", () => {
  const w = dunia((d) => { const r = baris(d.record, "E01"); r[7] = LAMA; r[6] = "capture `audit/aaaaaaa/sheet/record.png` (E4)"; });
  assert.deepEqual(jenis(w, (id) => id === "E4"), []);
  assert.deepEqual(jenis(w, () => false), ["stale-met"]);
});
test("an expectation list is not reusable evidence", () => {
  const w = dunia((d) => { const r = baris(d.record, "B01"); r[7] = LAMA; r[6] = "values in `audit/aaaaaaa/sheet/record.png` (E1)"; });
  assert.deepEqual(jenis(w, () => true), ["stale-met"]);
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
  const jalan = (w, buang, lain = []) => {
    const dir = mkdtempSync(join(tmpdir(), "catat-"));
    for (const [k, v] of Object.entries({ "VERIFICATION-SHEET.md": w?.sheet, "RECORD.md": w?.record, "MATRIX.md": w?.matrix, "LEDGER-TABLE.md": w?.garis, "DESIGN-CHECK.md": w?.desain ?? (w ? "none" : undefined), "ledger.md": w?.ledger, "rulings.md": w?.rulings, "DISPOSITIONS.md": w?.disposisi, "IDS.txt": w?.daftarId, "R.md": w ? "none" : undefined, "OWNER-WORDS.md": w?.kata, "manifest.json": w?.tes && JSON.stringify({ tests: [...w.tes].map((id) => ({ id })) }) })) if (v !== undefined) writeFileSync(join(dir, k), v);
    for (const b of w?.berkas ?? []) { mkdirSync(join(dir, b, ".."), { recursive: true }); writeFileSync(join(dir, b), PNG); }
    for (const x of [["init", "-q"], ["add", "-A"], ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "t", "--allow-empty"]]) execFileSync("git", ["-C", dir, ...x]);
    if (w) { sepakati(dir, w); penelaah(dir); for (const x of [["add", "-A"], ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "t"]]) execFileSync("git", ["-C", dir, ...x]); }
    if (buang) rmSync(join(dir, buang));
    try { execFileSync("node", [cli, "--sha", SHA, "--dir", dir, "--ledger", join(dir, "ledger.md"), "--rulings", join(dir, "rulings.md"), "--manifest", join(dir, "manifest.json"), "--captures", dir, ...lain], { stdio: "pipe" }); return 0; } catch (e) { return e.status; }
  };
  assert.equal(jalan(dunia()), 0);
  assert.equal(jalan(dunia((d) => { baris(d.matrix, "C-01")[2] = "UNVERIFIED"; })), 1);
  // the reuse condition is asked of git, and what git cannot answer (this sha does not exist) does not hold
  assert.equal(jalan(dunia((d) => { const r = baris(d.record, "E01"); r[7] = LAMA; r[6] = "capture `audit/aaaaaaa/sheet/record.png` (E4)"; })), 1);
  assert.equal(jalan(null), 2);
  assert.equal(jalan({ sheet: "no table here", record: "", matrix: "", garis: "", ledger: "", rulings: "", tes: new Set() }), 2);
  // a data file that is not there is never a clean run, in either mode
  for (const n of ["GRADES.md", "IDS.txt", "DISPOSITIONS.md", "MATRIX.md", "RECORD.md", "LEDGER-TABLE.md", "DESIGN-CHECK.md", "VERIFICATION-SHEET.md"])
    assert.equal(jalan(dunia(), n, ["--claims"]), 2, n);
  assert.equal(jalan(dunia(), "LIGHTER.md", ["--claims"]), 1, "LIGHTER.md");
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

// every ruling and approval has a requirement row, and a row that says met names its proof (the Chief Architect, 22 Dec)
const tolakan = (w) => periksa({ ...w, sha: SHA, reuse: () => false }).refusals;
const dari = (w, kind) => tolakan(w).filter((r) => r.kind === kind).map((r) => r.id);

test("planted: the row a ruling names is taken out: refused by name", () => {
  const w = dunia((d) => { d.matrix = d.matrix.filter((r) => r[0] !== "C-01"); d.matrix.push(["C-02", "another", "VERIFIED PASS"]); });
  assert.deepEqual(dari(w, "ruling-no-row"), ["ruling 1"]);
  assert.deepEqual(dari(w, "approval-no-row"), ["approval 1 Dec, 100"]);
});
test("a ruling with no line at all is refused by name", () => {
  assert.deepEqual(dari(dunia((d) => { d.a04 = d.a04.filter((r) => r[0] !== "2a"); }), "ruling-no-line"), ["ruling 2a"]);
});
test("a ruling line whose words are not a known disposition is refused", () => {
  for (const x of ["", "—", "somewhere", "rows", "rows C-01, C-99", "rows C-01 to C-02", "rows ZZ-"])
    assert.deepEqual(dari(dunia((d) => { d.a04[0][2] = x; }), "ruling-no-row"), ["ruling 1"], x);
});
test("a ruling line may name a family, a range, a unit, or add words after a semicolon", () => {
  for (const x of ["rows C- (the plan it approves)", "rows C-01 to C-01", "rows C-01; the order is how the work is run", "C-01", "rows C-01 (D-1)", "verification sheet, section J"])
    assert.deepEqual(dari(dunia((d) => { d.a04[0][2] = x; }), "ruling-no-row"), [], x);
});
test("the table of rulings, or of approvals, taken away is refused", () => {
  assert.ok(jenis(dunia((d) => { d.a04 = null; })).includes("ruling-table"));
  assert.ok(jenis(dunia((d) => { d.a03 = null; })).includes("ruling-table"));
});
test("planted: a row that says met and names no test or capture is refused by name", () => {
  const w = dunia((d) => { baris(d.record, "C-01")[6] = "seen by a person"; });
  assert.deepEqual(dari(w, "met-no-proof"), ["C-01"]);
});
test("a named test that does not exist is no proof; one that exists is", () => {
  const dengan = (t) => dunia((d) => { baris(d.record, "C-01")[6] = "—"; baris(d.matrix, "C-01")[1] = `a correction, test \`${t}\``; });
  assert.deepEqual(dari(dengan("X1-T99"), "met-no-proof"), ["C-01"]);
  assert.deepEqual(dari(dengan("X1-T01"), "met-no-proof"), []);
});
test("a row that does not say met needs no proof yet", () => {
  assert.deepEqual(dari(dunia((d) => { baris(d.matrix, "C-01")[2] = "UNVERIFIED"; baris(d.record, "C-01")[6] = ""; }), "met-no-proof"), []);
});

// Sharon's four ways past the rule, 22 Dec, each planted before the correction
test("planted: a met row whose only proof is struck through is refused", () => {
  for (const [teks, bukti] of [["a correction, ~~test `X1-T01`~~", "—"], ["a correction", "~~capture `audit/aaaaaaa/c01/record.png`~~"]])
    assert.deepEqual(dari(dunia((d) => { baris(d.matrix, "C-01")[1] = teks; baris(d.record, "C-01")[6] = bukti; }), "met-no-proof"), ["C-01"], teks + bukti);
});
test("planted: a capture path with no file behind it is no proof", () => {
  assert.deepEqual(dari(dunia((d) => { d.berkas = ["audit/aaaaaaa/sheet/record.png"]; }), "met-no-proof"), ["C-01"]);
});
test("planted: a second line for one ruling is refused, so it cannot hide a bad first one", () => {
  const w = dunia((d) => { d.a04[0][2] = "somewhere"; d.a04.push(["1", "9", "rows C-01"]); });
  assert.deepEqual(dari(w, "ruling-twice"), ["ruling 1"]);
});
test("planted: a ruling whose number is written in bold is still asked for", () => {
  assert.deepEqual(dari(dunia((d) => { d.rulings.push("| **999** | 3 Nov | bold |"); }), "ruling-no-line"), ["ruling 999"]);
});

// Sharon's second round, 22 Dec: the checker accepts only a line it has fully understood
const kena = (ubahDunia, kind) => dari(dunia(ubahDunia), kind);
const teks = (w, kunci, f) => ({ ...w, [kunci]: f(w[kunci]) });
const garis = (w) => dari(w, "line").map((x) => x.replace(/^\S+ /, ""));

test("planted: a record that says FAIL or UNVERIFIED for a row with no sheet line is read", () => {
  for (const s of ["FAIL", "UNVERIFIED"]) {
    const ubahDunia = (d) => { baris(d.record, "C-01")[9] = s; };
    assert.deepEqual(kena(ubahDunia, "not-final"), ["C-01"], s);
    assert.deepEqual(kena(ubahDunia, "disagree"), ["C-01"], s);
  }
});
test("planted: an id with a letter after its number is read", () => {
  assert.deepEqual(kena((d) => { d.matrix.push(["S3a-06b", "a lettered row", "UNVERIFIED"]); }, "not-final"), ["S3a-06b"]);
});
test("planted: an id it cannot read, in a table with a status column, is refused", () => {
  for (const id of ["**C-02**", "C 02", "c-02", ""])
    assert.deepEqual(garis(dunia((d) => { d.matrix.push([id, "x", "UNVERIFIED"]); })), ["an id it cannot read"], id);
});
test("planted: a second record line for one id is refused, and does not hide the first", () => {
  const w = dunia((d) => { d.record.splice(d.record.findIndex((r) => r[0] === "C-01"), 0, [...catat("C-01").slice(0, 9), "FAIL", ...catat("C-01").slice(10)]); });
  assert.deepEqual(dari(w, "record-twice"), ["C-01"]);
  assert.deepEqual(dari(w, "not-final"), ["C-01"]);
});
test("planted: a capture is an image under audit/, and nowhere else", () => {
  for (const b of ["audit/../package.json", "audit/x/walk.mjs", "audit/x/data.json", "audit/x/../../src/page.md", "audit/aaaaaaa/record.md"]) {
    const w = dunia((d) => { d.berkas = [b, "audit/aaaaaaa/sheet/record.png"]; baris(d.record, "C-01")[6] = `capture \`${b}\``; });
    assert.deepEqual(dari(w, "met-no-proof"), ["C-01"], b);
  }
  for (const b of ["audit/aaaaaaa/01.png", "audit/aaaaaaa/02.PNG"])
    assert.deepEqual(kena((d) => { d.berkas = [b, "audit/aaaaaaa/sheet/record.png"]; baris(d.record, "C-01")[6] = `capture \`${b}\``; }, "met-no-proof"), [], b);
});
test("planted: a row after a blank line is refused, in the matrix and in the record", () => {
  for (const kunci of ["matrix", "record", "sheet"])
    assert.deepEqual(garis(teks(dunia(), kunci, (t) => `${t}\n\n| C-09 | lost | FAIL |`)), ["outside a table"], kunci);
});
test("planted: a table with no leading pipes, or in a code block, is refused", () => {
  assert.deepEqual(garis(teks(dunia(), "matrix", (t) => `${t}\n\nC-09 | lost | FAIL`)), ["outside a table"]);
  assert.deepEqual(garis(teks(dunia(), "matrix", (t) => `${t}\n\n\`\`\`\n| C-09 | lost | FAIL |\n\`\`\``)), ["inside a code block"]);
});
test("planted: a second table of sources, rulings or approvals is refused", () => {
  for (const [head, row] of [[["Source", "Lines", "Read in full by", "Date"], ["b.md", "1", "—", "—"]], [["Ruling", "Line", "Where it is held"], ["1", "9", "somewhere"]],
    [["Date", "Plan of record lines", "Approval, in short", "Held by"], ["3 Dec", "300", "x", "somewhere"]]])
    assert.deepEqual([...new Set(garis(teks(dunia(), "matrix", (t) => `${t}\n\n${tabel(head, [row])}`)))], ["a second table of its kind"], head[0]);
});
test("planted: a table it does not know, a short row, a second separator and an id in an explanation table are refused", () => {
  const dengan = (tambah) => garis(teks(dunia(), "matrix", (t) => `${t}\n\n${tambah}`));
  assert.deepEqual([...new Set(dengan(tabel(["Id", "Note"], [["C-09", "x"]])))], ["a table it does not know"]);
  assert.deepEqual(dengan("| Id | What a person misses | Status |\n|---|---|---|\n| C-09 | FAIL |"), ["its cells do not match the heading"]);
  assert.deepEqual(dengan("| Id | What a person misses | Status |\n|---|---|---|\n|---|---|---|"), ["a second separator"]);
  assert.deepEqual(dengan(tabel(["Outcome", "Count"], [["C-09", "1"]])), ["a row with an id in an explanation table"]);
});
test("planted: a struck row that still carries a status, and words around VERIFIED PASS, are refused", () => {
  assert.deepEqual(garis(dunia((d) => { d.matrix.push(["~~C-09~~", "gone", "FAIL"]); })), ["a struck row with a live status"]);
  assert.deepEqual(garis(dunia((d) => { d.matrix.push(["~~C-09~~", "gone", "—"]); })), []);
  for (const s of ["not VERIFIED PASS", "VERIFIED PASS pending"])
    assert.deepEqual(garis(dunia((d) => { d.matrix.push(["C-09", "x", s]); })), ["VERIFIED PASS with other words"], s);
});
test("planted: a second line for one finding is refused", () => {
  assert.deepEqual(kena((d) => { d.garis.unshift(["L-1", "", ""]); }, "ledger-twice"), ["L-1"]);
});
test("every table line is counted: seen equals read plus recognised, or it is refused", () => {
  const n = (w) => periksa({ ...w, sha: SHA, reuse: () => false }).garis;
  const a = n(dunia());
  assert.equal(a.dilihat, a.dibaca + a.dikenali);
  const w = teks(dunia(), "matrix", (t) => `${t}\n\n| C-09 | lost | FAIL |`);
  assert.equal(n(w).dilihat, n(w).dibaca + n(w).dikenali + 1);
  assert.deepEqual(dari(w, "lines-differ"), ["lines"]);
});

// the reviewer's third round (23 Dec): four ways the record passed without being read
test("planted: a directive item that says met, with no test and no capture, is refused", () => {
  assert.deepEqual(dari(dunia((d) => { baris(d.record, "A01")[6] = "walked"; }), "met-no-proof"), ["A01"]);
});
test("planted: table lines inside a comment, or a ~~~ block, are not read", () => {
  const ada = (matrix) => jenis({ ...dunia(), matrix });
  const m = dunia().matrix, tambah = "\n\n| Id | What | Status |\n|---|---|---|\n| C-02 | x | VERIFIED PASS |\n";
  for (const [a, b] of [["<!--", "-->"], ["~~~", "~~~"], ["````\n```", "```\n````"]])
    assert.ok(ada(`${m}\n\n${a}${tambah}\n${b}`).includes("line"), a);
  assert.ok(ada(`${m}\n\n<!-- never closed`).includes("line"));
  assert.ok(ada(m.replace("a correction", "a correction <!-- hidden -->")).includes("line"), "a comment in a row");
  assert.deepEqual(ada(`${m}\n\n<!-- a note -->\nwritten as \`<!--\` in code`), []);
  const w = dunia(), g = w.garis.split("\n");
  g.splice(2, 0, "<!--"); g.splice(4, 0, "-->");
  assert.ok(jenis({ ...w, garis: g.join("\n") }).includes("ledger-missing"), "a ledger line inside a comment");
});
test("a line that only says its status is held elsewhere is given to a person to read", () => {
  const w = dunia((d) => { d.a04[0][2] = "Status is held in the restricted repository"; d.a03[1][3] = "Status is held in the restricted repository"; });
  assert.deepEqual(periksa({ ...w, sha: SHA, reuse: () => false }).dibacaOrang, ["ruling 1", "approval 2 Dec, 200"]);
});
test("planted: a ruling line that cannot be read is refused", () => {
  for (const x of ["| 999 (new) | 3 Nov | x |", "| 999. | 3 Nov | x |", "| R999 | 3 Nov | x |", "  | 999 | 3 Nov | x |", "> | 999 | 3 Nov | x |",
    "\n| 999 (new) | 3 Nov | x |", "999 | 3 Nov | x", "\n| Ref | Ruling |\n|---|---|\n| 999 | x |"])
    assert.ok(jenis(dunia((d) => { d.rulings.push(x); })).includes("ruling-line"), x);
});

// a unit is reported only through its run: it takes every marked row itself; the file holds only what is left out
const unit = (teks, ubah = () => {}) => periksa({ ...dunia((d) => { d.matrix[0][1] = "approved for correction in S4"; ubah(d); }), unit: teks, sha: SHA, reuse: () => false }).unit;
const salah = (teks, ubah) => unit(teks, ubah).refusals.map((r) => `${r.kind} ${r.id}`);
test("unit control: every marked row is taken, and what was not looked at is said", () => {
  const u = unit("# nothing is left out\n");
  assert.deepEqual(u.refusals, []);
  assert.deepEqual([u.ids, u.belumDilihat], [1, ["C-01: Firefox"]]);
});
test("planted: a unit row with no named proof", () => {
  assert.deepEqual(salah("", (d) => { baris(d.record, "C-01")[6] = "walked"; }), ["unit-no-proof C-01"]);
});
test("planted: a unit row whose reader is its builder, or is nobody the record knows", () => {
  for (const [dibuat, dibaca] of [["Sharon", "Sharon"], ["Second Eye and Sharon", "Sharon (walk)"], ["—", "Sharon"], ["Second Eye", "a reviewer"], ["Second Eye", "—"]])
    assert.deepEqual(salah("", (d) => { const r = baris(d.record, "C-01"); r[10] = dibuat; r[8] = dibaca; }), ["unit-reader C-01"], `${dibuat} / ${dibaca}`);
});
test("planted: a unit row with no «not looked at» entry", () => {
  for (const x of ["", "—", "~~Firefox~~"]) assert.deepEqual(salah("", (d) => { baris(d.record, "C-01")[11] = x; }), ["unit-not-looked C-01"], x);
});
test("planted: a row of the corrections table is taken with no list to name it", () => {
  const w = dunia();
  const m = `${w.matrix}\n\n| Id | What a person misses today | Status |\n|---|---|---|\n| C-03 | x | UNVERIFIED |`;
  const r = periksa({ ...w, matrix: m, unit: "", sha: SHA, reuse: () => false }).unit;
  assert.ok(r.refusals.some((x) => `${x.kind} ${x.id}` === "unit-no-proof C-03"));
});
test("a row is left out only by name, with a known reason and whose decision it is", () => {
  const tanda = (d) => { d.matrix.push(["C-02", "correct in 4.1", "FAIL"]); };
  assert.deepEqual(salah("not-here C-02 · another unit · Chief Architect\n", tanda), []);
  for (const x of ["not-here C-02 · not now · Chief Architect", "not-here C-02 · another unit", "not-here C-02 another unit", "C-02"])
    assert.ok(salah(`${x}\n`, tanda).includes("unit-line line 1"), x);
  assert.deepEqual(salah("not-here C-77 · another unit · Chief Architect\n"), ["unit-no-row C-77"]);
  // only reasons somebody with the right to decide can give: a plan's placement is not one of them
  assert.deepEqual(salah("not-here C-02 · before the first real school · Chief Architect\n", tanda), []);
  assert.ok(salah("not-here C-02 · placed in 4.5 · the ledger\n", tanda).includes("unit-line line 1"));
});

// no finding stays outside the register: the design check's rows and the ledger's open and deferred findings
const asal = (ubah, desain) => periksa({ ...dunia(ubah), desain, sha: SHA, reuse: () => false }).refusals
  .filter((r) => /^(design|carried|ledger-un)/.test(r.kind)).map((r) => `${r.kind} ${r.id}`);
const rancang = "| Id | Line · page | Finding | Class |\n|---|---|---|---|\n| DC-01 | A2 | x | NOT A BREACH |";
test("a disposition for a verification-sheet row is not for no row", () => {
  const r = periksa({ ...dunia((d) => { d.disposisi.push(["A01", "owner’s decision awaited"]); }), sha: SHA, reuse: () => false }).refusals.filter((x) => x.kind === "disposition-unknown");
  assert.deepEqual(r, []);
});
test("an id the ledger writes with two numbers is read as a row", () => {
  assert.ok(!jenis(dunia((d) => { d.matrix.push(["P-142-2", "a finding", "FAIL"], ["P-API-1", "another", "FAIL"]); })).includes("line"));
});
test("planted: a design-check row with no register row", () => {
  assert.deepEqual(asal(() => {}, rancang), ["design-missing DC-01"]);
});
test("planted: a row carried by a row that is not there", () => {
  const w = dunia();
  const tambah = (c) => ({ ...w, matrix: `${w.matrix}\n\n| Id | Finding | Covered by | Status |\n|---|---|---|---|\n| DC-01 | x | ${c} | NOT APPLICABLE |` });
  const r = (c) => periksa({ ...tambah(c), sha: SHA, reuse: () => false }).refusals.filter((x) => x.kind === "carried-nowhere").map((x) => x.id);
  assert.deepEqual(r("C-99"), ["DC-01"]);
  assert.deepEqual(r("—"), []);
});
test("planted: an open or deferred ledger finding that no register row carries, or a standing nobody knows", () => {
  const baris1 = (d, x) => { d.garis[0] = ["L-1", x, "nothing names a row"]; };
  for (const x of ["Open: nothing showed it closed", "Placed in 4.5", "Exception accepted: after 4.1", "Decided 22 Dec: not yet built"])
    assert.deepEqual(asal((d) => baris1(d, x)), ["ledger-uncarried L-1"], x);
  assert.deepEqual(asal((d) => baris1(d, "Parked")), ["ledger-unknown L-1"]);
  for (const x of ["Closed by reading", "Withdrawn", "Right by reading, nothing holds it"]) assert.deepEqual(asal((d) => baris1(d, x)), [], x);
  assert.deepEqual(asal((d) => { d.garis[0] = ["L-1", "Open: x", "C-01"]; d.matrix[0][2] = "FAIL"; }), []);
  assert.deepEqual(asal((d) => { baris1(d, "Open: x"); d.matrix[0][1] = "covers L-1"; d.matrix[0][2] = "FAIL"; }), []);
});

// every identified issue has one disposition, and «after 4.1» or an exception only with the owner's words
const isu = (sel, status = "FAIL") => periksa({ ...dunia((d) => { baris(d.matrix, "C-01")[2] = status; d.disposisi = sel.map((x) => ["C-01", x]); }), sha: SHA, reuse: () => false })
  .refusals.filter((r) => r.kind.startsWith("disposition")).map((r) => `${r.kind} ${r.id}`);
test("control: each of the eight dispositions is accepted", () => {
  for (const x of ["correct in 4.1 (Second Eye, package 2)", "proof owed in 4.1 (Z-UX)", "owner’s decision awaited", "before the first real school", "before AI is switched on",
    "after 4.1 (owner, 22 Dec) «defer it»", "exception accepted (owner, 22 Dec) «accepted»", "no fault found (Z-UX, walk of 22 Dec)", "~~owner’s decision awaited~~ proof owed in 4.1 (Sharon)"])
    assert.deepEqual(isu([x]), [], x);
});
test("a bare «correct in 4.1» is read only for a row the reviewer cleared without a name", () => {
  const r = (id) => periksa({ ...dunia((d) => { d.matrix.push([id, "held", "FAIL"]); d.disposisi = [[id, "correct in 4.1"]]; }), sha: SHA, reuse: () => false })
    .refusals.filter((y) => y.kind === "disposition-unread" && y.id === id).length;
  assert.equal(r("C-103"), 0);
  assert.equal(r("C-02"), 1);
});
test("a row that repeats another's fault takes its form, and closes only when it does", () => {
  for (const x of ["correct in 4.1 (with S4-04, S4-05, Second Eye, S4 pages)", "correct in 4.1 (with A01, Builder Two, package 2)", "correct in 4.1 (Chief Architect: each unit read by a non-builder)"]) assert.deepEqual(isu([x]), [], x);
  assert.deepEqual(isu(["correct in 4.1 · with A01"]), ["disposition-unread C-01"]);
  const r = (x, ubah = () => {}) => periksa({ ...dunia((d) => { d.disposisi = [["C-01", x]]; ubah(d); }), sha: SHA, reuse: () => false }).refusals.filter((y) => y.kind.startsWith("with-")).map((y) => `${y.kind} ${y.id}`);
  const dengan = "correct in 4.1 (with C-02, Sharon, package 1)";
  assert.deepEqual(r(dengan), ["with-unknown C-01"]);
  assert.deepEqual(r(dengan, (d) => { d.matrix.push(["C-02", "the partner", "FAIL"]); }), ["with-open C-01"]);
  assert.deepEqual(r(dengan, (d) => { d.matrix.push(["C-02", "the partner", "VERIFIED PASS"]); }), []);
  // several partners, and the unfinished form: every one of them holds the row open
  assert.deepEqual(r("correct in 4.1 · with C-02, C-03 · builder not yet named", (d) => { d.matrix.push(["C-02", "a", "VERIFIED PASS"], ["C-03", "b", "FAIL"]); }), ["with-open C-01"]);
});
test("planted: an issue with no disposition, or with two", () => {
  assert.deepEqual(isu([]), ["disposition-none C-01"]);
  assert.deepEqual(isu(["—"]), ["disposition-none C-01"]);
  assert.deepEqual(isu(["before the first real school", "before AI is switched on"]), ["disposition-two C-01"]);
  for (const x of ["before the first real school · before AI is switched on", "correct in 4.1", "correct in 4.1 (someone, package 1)", "later"])
    assert.deepEqual(isu([x]), ["disposition-unread C-01"], x);
});
test("planted: «after 4.1» or an exception without the owner’s words", () => {
  for (const x of ["after 4.1", "after 4.1 (owner, 22 Dec)", "after 4.1 (Bob, 22 Dec) «later»", "exception accepted (owner) «yes»", "exception accepted (owner, 22 Dec) ~~«yes»~~"])
    assert.deepEqual(isu([x]), ["disposition-no-owner C-01"], x);
});
test("planted: the rows that need one: every row of a corrections table, design findings, faults and exceptions", () => {
  const w = dunia();
  const m = `${w.matrix}\n\n| Id | What a person misses today | Status |\n|---|---|---|\n| C-03 | x | UNVERIFIED |\n\n| Id | Breach | Status |\n|---|---|---|\n| DC-04 | y | UNVERIFIED |\n| TP-01 | z | FAIL |\n| TP-02 | a requirement | UNVERIFIED |`;
  const r = periksa({ ...w, matrix: m, sha: SHA, reuse: () => false }).refusals.filter((x) => x.kind.startsWith("disposition")).map((x) => x.id);
  assert.deepEqual(r, ["C-03", "DC-04", "TP-01"]);
  assert.ok(periksa({ ...w, disposisi: "", sha: SHA, reuse: () => false }).refusals.some((x) => x.kind === "disposition-table"), "no table at all");
});

// the reviewer's demonstration, 23 Dec: a deleted row and an older build's capture passed
test("planted: a row the register's history held and that is gone is refused", () => {
  const w = dunia();
  const r = (dahulu) => periksa({ ...w, dahulu, sha: SHA, reuse: () => false }).refusals.filter((x) => x.kind === "removed").map((x) => x.id);
  assert.deepEqual(r(["C-01", "A01", "S2b-03"]), ["S2b-03"]);
  assert.deepEqual(periksa({ ...dunia((d) => { d.matrix.push(["~~S2b-03~~", "moved", "—"]); }), dahulu: ["S2b-03"], sha: SHA, reuse: () => false }).refusals.filter((x) => x.kind === "removed"), []);
});
test("planted: a capture taken at another commit proves nothing", () => {
  for (const b of ["audit/79/tangkapan/bbbbbbb/x.png", "audit/x/01.png", "audit/aaaaaaaab/x.png"])
    assert.deepEqual(dari(dunia((d) => { d.berkas = [b, "audit/aaaaaaa/sheet/record.png"]; baris(d.record, "C-01")[6] = `capture \`${b}\``; }), "met-no-proof"), ["C-01"], b);
});

const KATA_ = (rows) => tabel(["Date", "Words"], rows);
const semuaId = () => [...BUTIR, "C-01", "L-1", "L-2", "L-3", "P-151-1"];
const apa = (ubah) => periksa({ ...dunia(ubah), sha: SHA, reuse: () => false }).refusals.map((r) => `${r.kind} ${r.id}`);
const tambahBaris = (d, id, status) => { d.matrix.push([id, "x", status]); d.disposisi.push([id, "correct in 4.1 (Sharon, package 1)"]); };

test("planted: no id may vanish, struck or deleted, with no history to lean on", () => {
  const dua = (d) => { d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", "FAIL"); };
  assert.ok(!apa(dua).some((x) => x.startsWith("vanished") || x.startsWith("unlisted")));
  assert.ok(apa((d) => { dua(d); d.matrix.pop(); d.matrix.push(["~~C-71~~", "~~x~~", "~~FAIL~~"]); d.disposisi.pop(); }).includes("vanished C-71"), "every cell struck");
  assert.ok(apa((d) => { dua(d); d.matrix.pop(); d.disposisi.pop(); }).includes("vanished C-71"), "row deleted");
  assert.ok(apa((d) => { d.ids = semuaId(); tambahBaris(d, "C-72", "FAIL"); }).includes("unlisted C-72"), "a new id not added");
  assert.ok(apa((d) => { d.ids = [...semuaId(), "C-01"]; }).includes("listed-twice C-01"));
  assert.ok(apa((d) => { d.ids = null; }).some((x) => x.startsWith("id-list ")));
});
test("planted: a status that closes a row needs its basis", () => {
  const na = (teks, ubah = () => {}) => apa((d) => { baris(d.matrix, "C-01")[1] = teks; baris(d.matrix, "C-01")[2] = "NOT APPLICABLE"; baris(d.record, "C-01")[9] = "NOT APPLICABLE"; baris(d.record, "C-01")[6] = "read"; ubah(d); });
  assert.ok(na("superseded by a later text").includes("closed-no-basis C-01"));
  assert.ok(!na("superseded (owner, 23 Nov: «not the acceptance point»)").includes("closed-no-basis C-01"));
  assert.ok(!na("held by test `X1-T01`").includes("closed-no-basis C-01"));
  assert.ok(!na("counted elsewhere", (d) => { d.matrix = d.matrix.filter((r) => r[0] !== "C-01"); d.matrix.push(["C-02", "a", "FAIL"]); d.tambahan = "\n\n" + tabel(["Id", "Finding", "Covered by", "Status"], [["C-01", "x", "C-02", "NOT APPLICABLE"]]); d.ids = [...semuaId(), "C-02"]; }).includes("closed-no-basis C-01"));
  for (const r of ["Sharon", "Second Eye (23 Dec)", "—", "somebody (23 Dec)"])
    assert.ok(apa((d) => { baris(d.record, "C-01")[8] = r; }).includes("met-no-reader C-01"), r);
  assert.ok(apa((d) => { baris(d.record, "C-01")[10] = "—"; }).includes("met-no-reader C-01"), "nobody said to have built it");
});
test("planted: a capture that is empty, or not an image, or of another version, is refused", () => {
  const dir = mkdtempSync(join(tmpdir(), "gambar-"));
  const f = (n, isi) => { writeFileSync(join(dir, n), isi); return join(dir, n); };
  assert.equal(gambar(f("a.png", PNG)), true);
  assert.equal(gambar(f("kosong.png", "")), false);
  assert.equal(gambar(f("teks.png", "seen")), false);
  assert.equal(gambar(f("b.md", "seen")), false);
  assert.equal(gambar(join(dir, "tak-ada.png")), false);
  // a good test beside a bad capture does not carry the bad capture through
  for (const jalur of ["audit/aaaaaaa/kosong.png", "audit/bbbbbbb/c01/record.png"])
    assert.ok(apa((d) => { baris(d.record, "C-01")[6] = `test \`X1-T01\` and \`${jalur}\``; d.berkas.push("audit/bbbbbbb/c01/record.png"); }).includes("capture-refused C-01"), jalur);
});
test("«claims» keeps what is false or unsupported apart from what is still owed", () => {
  const hutang = (ubah) => periksa({ ...dunia(ubah), sha: SHA, reuse: () => false }).refusals.filter((r) => !r.utang).map((r) => `${r.kind} ${r.id}`);
  const belum = (d) => { baris(d.matrix, "C-01")[2] = "UNVERIFIED"; d.record = d.record.filter((r) => r[0] !== "C-01"); d.sumber = [["a source.md", "10", "—", "—"]]; d.disposisi = []; };
  assert.deepEqual(hutang(belum), []);
  assert.ok(periksa({ ...dunia(belum), sha: SHA, reuse: () => false }).refusals.length > 0);
  assert.deepEqual(hutang((d) => { belum(d); baris(d.sheet, "B01")[5] = "NOT APPLICABLE"; baris(d.record, "B01")[9] = "NOT APPLICABLE"; baris(d.record, "B01")[6] = "read"; }), ["closed-no-basis B01"]);
  assert.deepEqual(hutang((d) => { belum(d); baris(d.record, "E01")[7] = LAMA; }), ["stale-met E01"]);
});

test("planted: a status changed by hand is named at once, and leaving FAIL needs a reader who did not make the change", () => {
  const dunia2 = (status, baris71) => (d) => { d.ids = [...semuaId(), baris71]; tambahBaris(d, "C-71", status); };
  const kena = (u) => apa(u).filter((x) => /^(status-differs|change-unread|id-line) /.test(x));
  assert.deepEqual(kena(dunia2("FAIL", "C-71 · FAIL")), []);
  for (const s of ["UNVERIFIED", "VERIFIED PASS", "NOT APPLICABLE", "~~FAIL~~ UNVERIFIED"]) assert.deepEqual(kena(dunia2(s, "C-71 · FAIL")), ["status-differs C-71"], s);
  assert.deepEqual(kena(dunia2("FAIL", "C-71 · UNVERIFIED")), ["status-differs C-71"], "and the other way");
  assert.deepEqual(kena(dunia2("UNVERIFIED", "C-71 · ~~FAIL~~ UNVERIFIED · by Pete · read Bob (23 Dec) · not seen again")), []);
  for (const x of ["", " · by Pete · read Pete (23 Dec) · x", " · by Pete · read Bob · x", " · by Pete · read Bob (23 Dec)", " · read Bob (23 Dec) · x", " · by Pete, Bob · read Bob (23 Dec) · x"])
    assert.deepEqual(kena(dunia2("UNVERIFIED", `C-71 · ~~FAIL~~ UNVERIFIED${x}`)), ["change-unread C-71"], x);
  assert.deepEqual(kena(dunia2("UNVERIFIED", "C-71 · ")), ["id-line C-71"]);
  // both files edited and the old status dropped: caught where the history of the list is there
  const w = dunia(dunia2("UNVERIFIED", "C-71 · UNVERIFIED"));
  assert.deepEqual(periksa({ ...w, pernahGagal: new Set(["C-71"]), sha: SHA, reuse: () => false }).refusals.filter((r) => r.kind === "change-unread").map((r) => r.id), ["C-71"]);
  assert.ok(apa((d) => { d.ids = [...semuaId().filter((x) => x !== "L-1"), "L-1 · Open"]; }).includes("status-differs L-1"));
});
/** the reviewer’s branch at this commit, and a record that names their file there */
function penelaah(dir) {
  const sha = execFileSync("git", ["-C", dir, "rev-parse", "HEAD"]).toString().trim();
  execFileSync("git", ["-C", dir, "update-ref", "refs/remotes/origin/claude/gracious-lamport-0m1qjr", sha]);
  writeFileSync(join(dir, "GRADES.md"), `Reviewer’s own file: \`${sha}:R.md\`\n`);
}
const sepakati = (dir, w) => writeFileSync(join(dir, "LIGHTER.md"), `Last agreed commit: \`${execFileSync("git", ["-C", dir, "rev-parse", "HEAD"]).toString().trim()}\`\n\n${w.ringan}\n`);
test("the list is not written while «claims» refuses", () => {
  const cli = fileURLToPath(new URL("./daftar-temuan.mjs", import.meta.url));
  const jalan = (w, reviewer = []) => {
    const dir = mkdtempSync(join(tmpdir(), "daftar-")), di = mkdtempSync(join(tmpdir(), "hasil-"));
    for (const [k, v] of Object.entries({ "VERIFICATION-SHEET.md": w.sheet, "RECORD.md": w.record, "MATRIX.md": w.matrix, "LEDGER-TABLE.md": w.garis, "DESIGN-CHECK.md": "none", "R.md": tabel(["Id", "Grade"], reviewer), "OWNER-WORDS.md": w.kata, "IDS.txt": w.daftarId, "ledger.md": w.ledger, "rulings.md": w.rulings, "DISPOSITIONS.md": w.disposisi, "manifest.json": JSON.stringify({ tests: [...w.tes].map((id) => ({ id })) }) })) writeFileSync(join(dir, k), v);
    for (const b of w.berkas) { mkdirSync(join(dir, b, ".."), { recursive: true }); writeFileSync(join(dir, b), PNG); }
    const simpan = () => { for (const x of [["add", "-A"], ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "t"]]) execFileSync("git", ["-C", dir, ...x]); };
    execFileSync("git", ["-C", dir, "init", "-q"]);
    simpan();
    sepakati(dir, w);
    penelaah(dir);
    simpan();
    const keluar = join(di, "daftar.md");
    let kode = 0;
    try { execFileSync("node", [cli, "--sha", SHA, "--dir", dir, "--ledger", join(dir, "ledger.md"), "--rulings", join(dir, "rulings.md"), "--manifest", join(dir, "manifest.json"), "--captures", dir, "--out", keluar], { stdio: "pipe" }); } catch (e) { kode = e.status; }
    return [kode, existsSync(keluar)];
  };
  assert.deepEqual(jalan(dunia()), [0, true]);
  // the reviewer's own file says otherwise than the record: either way, no list
  assert.deepEqual(jalan(dunia(), [["C-01", "MATERIAL"]]), [1, false]);
  // a claim only the checker's own rules see: «met» with no proof
  assert.deepEqual(jalan(dunia((d) => { baris(d.record, "B03")[6] = "seen"; })), [1, false]);
});

const nilaiT = (g) => tabel(["Id", "Grade"], g);
test("planted: a row made lighter than the last agreed reading needs a line saying who decided, or it is refused", () => {
  const kena = (u) => apa(u).filter((x) => /^(made-lighter|agreed-unreadable) /.test(x));
  const dulu = dunia((d) => { d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", "FAIL"); }).sepakat;
  const kini = (status, ubah = () => {}) => (d) => { d.sepakat = dulu; d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", status); ubah(d); };
  assert.deepEqual(kena(kini("FAIL")), []);
  for (const s of ["UNVERIFIED", "NOT APPLICABLE (owner, 22 Dec: «Proceed as planned.»)"]) assert.deepEqual(kena(kini(s)), ["made-lighter C-71"], s);
  const baris = (from, to) => ["C-71", from, to, "owner", "23 Dec", "seen on the screen"];
  assert.deepEqual(kena(kini("UNVERIFIED", (d) => { d.ringan = [baris("FAIL", "UNVERIFIED")]; })), []);
  for (const salahBaris of [baris("FAIL", "NOT APPLICABLE"), ["C-71", "FAIL", "UNVERIFIED", "somebody", "23 Dec", "x"], ["C-71", "FAIL", "UNVERIFIED", "owner", "—", "x"], ["C-71", "FAIL", "UNVERIFIED", "owner", "23 Dec", "—"]])
    assert.deepEqual(kena(kini("UNVERIFIED", (d) => { d.ringan = [salahBaris]; })), ["made-lighter C-71"], salahBaris.join(" "));
  // a grade that went down, or went away
  const derajat = (dulu_, sekarang) => (d) => { d.sepakat = { ...dulu, nilai: nilaiT([["C-71", dulu_]]) }; d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", "FAIL"); d.nilai = sekarang ? nilaiT([["C-71", sekarang]]) : ""; };
  for (const g of ["CONVENIENCE", "held", null]) assert.deepEqual(kena(derajat("MATERIAL", g)), ["made-lighter C-71"], String(g));
  assert.deepEqual(kena(derajat("SHOULD", "MATERIAL")), []);
  // a disposition that leaves «correct in 4.1»
  assert.deepEqual(kena(kini("FAIL", (d) => { d.disposisi[d.disposisi.length - 1] = ["C-71", "before AI is switched on"]; })), ["made-lighter C-71"]);
  assert.deepEqual(kena(kini("FAIL", (d) => { d.disposisi[d.disposisi.length - 1] = ["C-71", "correct in 4.1 (Sharon, package 9)"]; })), []);
  assert.deepEqual(kena((d) => { d.sepakat = null; }), ["agreed-unreadable LIGHTER.md"]);
  assert.deepEqual(kena((d) => { d.ringan = null; }), ["agreed-unreadable LIGHTER.md"]);
});
test("a row the reviewer cleared without a name, and a condition that is not 4.1's, are dispositions", () => {
  assert.deepEqual(isu(["before sign-in links are switched on"]), []);
  const r = (id) => periksa({ ...dunia((d) => { d.matrix.push([id, "held", "FAIL"]); d.disposisi = [[id, "correct in 4.1"]]; }), sha: SHA, reuse: () => false }).refusals.filter((y) => y.kind === "disposition-unread").length;
  assert.equal(r("C-117"), 0);
});

test("planted: a MATERIAL row is not met until what it affects is traced and searched again by somebody else", () => {
  const JUDUL = ["shared rules", "dependencies", "roles", "features", "database functions", "existing records", "verification safeguards", "repeated by", "downstream"];
  const penuh = { "shared rules": "one helper found by: grep helper src", dependencies: "two pages found by: grep import src", roles: "teacher found by: grep role src", features: "report found by: walk of the menu", "database functions": "not affected because nothing calls it found by: grep rpc supabase", "existing records": "none written found by: query of the table", "verification safeguards": "one plant found by: grep plant selftest", "repeated by": "Bob (23 Dec)", downstream: "test `X1-T01`" };
  const sel = (ubah = {}) => JUDUL.map((j) => `${j}: ${{ ...penuh, ...ubah }[j]}`).join("; ");
  const kena = (isi, lain = () => {}) => apa((d) => { d.nilai = nilaiT([["C-01", "MATERIAL"]]); d.sepakat = { nilai: d.nilai }; baris(d.record, "C-01")[12] = isi; lain(d); }).filter((x) => x.startsWith("affected-missing "));
  assert.deepEqual(kena(sel()), []);
  for (const isi of ["—", "", "looked at everything"]) assert.deepEqual(kena(isi), ["affected-missing C-01"], isi);
  for (const j of JUDUL) assert.deepEqual(kena(sel({ [j]: "—" })), ["affected-missing C-01"], j);
  for (const x of ["Second Eye (23 Dec)", "Bob", "somebody (23 Dec)"]) assert.deepEqual(kena(sel({ "repeated by": x })), ["affected-missing C-01"], x);
  for (const x of ["walked", "test `X9-T99`", "`audit/bbbbbbb/c01/record.png`"]) assert.deepEqual(kena(sel({ downstream: x })), ["affected-missing C-01"], x);
  // a held row says only that its entry is held; no other row may say so
  // weak words are not an answer: not looked at, a bare «none», «ok» or «not affected», or no way to repeat the search
  for (const x of ["not looked at found by: grep a", "none found by: grep a", "ok found by: grep a", "not affected found by: grep a", "one helper", "one helper found by: —", "found by: grep a"])
    assert.deepEqual(kena(sel({ roles: x })), ["affected-missing C-01"], x);
  // a held row shows that two people who did not build it searched and saw, and nothing of what they found
  const tertahan = (isi) => kena(isi, (d) => { baris(d.matrix, "C-01")[1] = "held item, x"; });
  const held = "entry held; repeated by: Bob (23 Dec); downstream: seen by Z-UX (23 Dec)";
  assert.deepEqual(tertahan(held), []);
  for (const x of ["entry held", held.replace("Bob", "Second Eye"), held.replace("Z-UX", "Second Eye"), held.replace("Bob (23 Dec)", "Bob"), held.replace("seen by Z-UX (23 Dec)", "walked")])
    assert.deepEqual(tertahan(x), ["affected-missing C-01"], x);
  assert.deepEqual(kena(held), ["affected-missing C-01"], "only a held row may say so");
  // a row that is not MATERIAL, or not said to be met, needs none
  assert.deepEqual(apa((d) => { d.nilai = nilaiT([["C-01", "SHOULD"]]); d.sepakat = { nilai: d.nilai }; }).filter((x) => x.startsWith("affected")), []);
  assert.deepEqual(kena("—", (d) => { baris(d.matrix, "C-01")[2] = "FAIL"; baris(d.record, "C-01")[9] = "FAIL"; }), []);
});

test("planted: a past statement that was untrue closes only when its correction arrived and somebody else read it", () => {
  const bentuk = (ubah = {}) => { const x = { oleh: "Sharon", di: "MATRIX.md", kabar: "the owner, 22 Dec 20:53", baca: "Second Eye", ...ubah }; return `statement corrected (${x.oleh}, 22 Dec; where: ${x.di}; told: ${x.kabar}; read by: ${x.baca})`; };
  assert.deepEqual(isu([bentuk()]), []);
  assert.deepEqual(isu([bentuk({ baca: "—" })]), []);
  const dengan = (status, disposisi, teks = "a claim; nothing left to do") => apa((d) => { d.ids = [...semuaId(), "BB-02"]; d.matrix.push(["BB-02", teks, status]); d.disposisi.push(["BB-02", disposisi]); })
    .filter((x) => /^(statement-unread|closed-no-basis) /.test(x));
  assert.deepEqual(dengan("UNVERIFIED", bentuk({ baca: "—" })), []);
  assert.deepEqual(dengan("NOT APPLICABLE", bentuk()), []);
  assert.deepEqual(dengan("NOT APPLICABLE", bentuk(), "a claim; carried by: C-01"), []);
  for (const [x, teks] of [[bentuk({ baca: "—" })], [bentuk({ baca: "Sharon" })], [bentuk({ baca: "Bob" })], [bentuk({ baca: "somebody" })], [bentuk({ kabar: "—" })], ["correct in 4.1 (Sharon, x)"], [bentuk(), "a claim"], [bentuk(), "carried by: C-99"]])
    assert.deepEqual(dengan("NOT APPLICABLE", x, teks), ["statement-unread BB-02"], `${x} ${teks}`);
  assert.deepEqual(dengan("VERIFIED PASS", bentuk()).filter((x) => x.startsWith("statement")), ["statement-unread BB-02"], "never met");
});

test("planted: a picture is decoded whole, is big enough, and is not one colour", () => {
  const dir = mkdtempSync(join(tmpdir(), "rupa-"));
  const coba = (n, isi) => { writeFileSync(join(dir, n), isi); return gambar(join(dir, n)); };
  assert.equal(coba("a.png", PNG), true);
  assert.equal(coba("b.png", Buffer.from("89504e47", "hex")), false, "four bytes that begin like a picture");
  assert.equal(coba("c.png", PNG.subarray(0, PNG.length - 20)), false, "cut short");
  const rusak = Buffer.from(PNG); rusak[rusak.length - 20] ^= 1;
  assert.equal(coba("d.png", rusak), false, "a chunk that does not add up");
  assert.equal(coba("e.png", buatPng(299, 200)), false, "narrow");
  assert.equal(coba("f.png", buatPng(300, 199)), false, "low");
  assert.equal(coba("g.png", buatPng(300, 200, true)), false, "one colour");
  assert.equal(coba("h.jpg", Buffer.from("ffd8ffe000104a464946", "hex")), false, "not a picture this program can decode");
});
test("an option a program does not know is refused, not ignored", () => {
  for (const p of ["periksa-catatan.mjs", "daftar-temuan.mjs", "periksa-sha.mjs"]) {
    const cli = fileURLToPath(new URL(`./${p}`, import.meta.url));
    for (const x of [["--compare", "x.md"], ["--claim"], ["extra"]]) {
      let hasil = { status: 0, stderr: "" };
      try { execFileSync("node", [cli, "--sha", SHA, ...x], { stdio: "pipe" }); } catch (e) { hasil = e; }
      assert.equal(hasil.status, 2, `${p} ${x}`);
      assert.match(String(hasil.stderr), /option it does not know/, `${p} ${x}`);
    }
  }
});
test("planted: words given as the owner’s stand in the one file of them, with their date, or are refused", () => {
  const kena = (teks, kata, lain = () => {}) => apa((d) => { d.matrix.push(["C-71", teks, "FAIL"]); d.disposisi.push(["C-71", "correct in 4.1 (Sharon, x)"]); d.ids = [...semuaId(), "C-71"]; d.kata = kata; lain(d); }).filter((x) => x === "owner-words C-71");
  const ada = [["22 Dec", "accept it"]];
  assert.deepEqual(kena("a (owner, 22 Dec: «accept it»)", ada), []);
  for (const t of ["a (owner, 22 Dec: «accept it all»)", "a (owner, 21 Dec: «accept it»)", "the owner said «accept it»"])
    assert.deepEqual(kena(t, ada), ["owner-words C-71"], t);
  assert.deepEqual(kena("a (owner, 22 Dec: «accept it»)", []), ["owner-words C-71"]);
  assert.deepEqual(kena("a; words held (owner, 22 Dec)", []), []);
  assert.deepEqual(kena("shown on the screen; the word «tercapai» is retired", []), [], "not given as the owner’s");
  assert.deepEqual(kena("in `OWNER-RULINGS.md:1`, «tercapai» stands", []), [], "a file’s name is not the owner");
  assert.deepEqual(kena("a (owner, 22 Dec: «accept it»)", null), ["owner-words C-71"]);
  // a line somebody has just added to the file is not yet the owner’s: only the agreed commit’s file counts
  assert.deepEqual(kena("a (owner, 22 Dec: «accept it»)", ada, (d) => { d.sepakat = { kata: KATA_([]) }; }), ["owner-words C-71"]);
});
test("planted: an approved document’s words are checked in the document, at its line", () => {
  const na = (teks) => periksa({ ...dunia((d) => { baris(d.matrix, "C-01")[1] = teks; baris(d.matrix, "C-01")[2] = "NOT APPLICABLE"; baris(d.record, "C-01")[9] = "NOT APPLICABLE"; baris(d.record, "C-01")[6] = "read"; }), sha: SHA, reuse: () => false, dokumen: (f) => (f === "docs/x.md" ? "one\nthe card’s other kinds later\n" : null) })
    .refusals.filter((r) => r.id === "C-01" && ["closed-no-basis", "document-words"].includes(r.kind)).map((r) => r.kind);
  assert.deepEqual(na("approved document: `docs/x.md:2`, «other kinds later»; approved by the owner on 17 Dec"), []);
  for (const t of ["approved document: `docs/x.md:1`, «other kinds later»; approved by the owner on 17 Dec", "approved document: `docs/y.md:2`, «other kinds later»; approved by the owner on 17 Dec", "approved document: `docs/x.md:2`, «never written»; approved by the owner on 17 Dec"])
    assert.ok(na(t).includes("document-words"), t);
});
test("planted: every grade is the reviewer’s own, both ways, from a commit of their branch", () => {
  const g = (rows, asli) => apa((d) => { d.nilai = nilaiT(rows); d.sepakat = { nilai: "" }; d.asli = asli === null ? null : nilaiT(asli); }).filter((x) => /^grades-/.test(x));
  assert.deepEqual(g([["C-01", "SHOULD"]], [["C-01", "SHOULD"]]), []);
  assert.deepEqual(g([["C-01", "~~MATERIAL~~ SHOULD"]], [["C-01", "SHOULD"]]), []);
  assert.deepEqual(g([["C-01", "CONVENIENCE"]], [["C-01", "MATERIAL"]]), ["grades-differ C-01"], "a lower first grade");
  assert.deepEqual(g([], [["C-01", "MATERIAL"]]), ["grades-differ C-01"]);
  assert.deepEqual(g([["C-01", "SHOULD"]], []), ["grades-differ C-01"]);
  assert.deepEqual(g([], null), ["grades-unconfirmed GRADES.md"]);
  // a commit that is not on the reviewer’s branch is not the reviewer’s file
  const dir = mkdtempSync(join(tmpdir(), "nilai-")), git = (...a) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@t", ...a]).toString().trim();
  git("init", "-q"); writeFileSync(join(dir, "R.md"), "one\n"); git("add", "-A"); git("commit", "-qm", "t");
  const sha = git("rev-parse", "HEAD");
  assert.equal(bacaNilaiAsli(dir, `Reviewer’s own file: \`${sha}:R.md\``), null);
  git("update-ref", CABANG_PENELAAH, sha);
  assert.equal(bacaNilaiAsli(dir, `Reviewer’s own file: \`${sha}:R.md\``).trim(), "one");
});
test("planted: a disposition moved down the ladder needs the owner’s ruling, from the one file as agreed", () => {
  const dulu = (d_) => dunia((d) => { d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", "FAIL"); d.disposisi[d.disposisi.length - 1] = ["C-71", d_]; }).sepakat;
  const kena = (dari, ke, ringan, kata = [["23 Dec", "move it"]]) => apa((d) => { d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", "FAIL"); d.disposisi[d.disposisi.length - 1] = ["C-71", ke]; d.sepakat = { ...dulu(dari), kata: KATA_(kata) }; d.ringan = ringan; }).filter((x) => x === "made-lighter C-71");
  const R = "before the first real school", A = "after 4.1 (owner, 23 Dec) «move it»";
  const baris = (oleh, sebab) => [["C-71", "before the first real school", "after 4.1", oleh, "23 Dec", sebab]];
  assert.deepEqual(kena(R, R, []), []);
  assert.deepEqual(kena(R, "proof owed in 4.1 (Bob)", []), [], "upwards needs nothing");
  assert.deepEqual(kena(R, A, []), ["made-lighter C-71"]);
  assert.deepEqual(kena(R, A, baris("owner", "«move it»")), []);
  for (const [oleh, sebab] of [["Bob", "«move it»"], ["owner", "agreed"], ["owner", "«leave it»"]]) assert.deepEqual(kena(R, A, baris(oleh, sebab)), ["made-lighter C-71"], `${oleh} ${sebab}`);
  assert.deepEqual(kena(R, A, baris("owner", "«move it»"), []), ["made-lighter C-71"]);
  assert.deepEqual(kena("after 4.1 (owner, 23 Dec) «move it»", "—", []), ["made-lighter C-71"], "a disposition that goes away is the furthest step");
});
test("planted: «not a breach» closes on two readers, the rule quoted at its line, and never as met", () => {
  const sah = "not a breach (rule): «the card’s other kinds later» `docs/x.md:2`; read: Daisy (23 Dec), because the rule speaks of cards only; second: Sharon (23 Dec), because no role gains a thing by it; not looked at: the screen";
  const kena = (teks, berat = "MATERIAL") => periksa({ ...dunia((d) => { baris(d.matrix, "C-01")[1] = teks; baris(d.matrix, "C-01")[2] = "NOT APPLICABLE"; baris(d.record, "C-01")[9] = "NOT APPLICABLE"; baris(d.record, "C-01")[6] = "read"; d.nilai = nilaiT([["C-01", berat]]); d.sepakat = { nilai: "" }; }), sha: SHA, reuse: () => false, dokumen: (f) => (f === "docs/x.md" ? "one\nthe card’s other kinds later\n" : null) })
    .refusals.filter((r) => r.id === "C-01" && r.kind === "closed-no-basis").length;
  assert.equal(kena(sah), 0);
  assert.equal(kena(sah.replace("second: Sharon", "second: Bob"), "SHOULD"), 0);
  assert.equal(kena(sah.replace("second: Sharon", "second: Bob")), 1, "a MATERIAL row needs Sharon second");
  for (const x of [sah.replace("second: Sharon", "second: Daisy"), sah.replace("docs/x.md:2", "docs/x.md:1"), sah.replace("because no role gains a thing by it", "because agreed"), sah.replace("; not looked at: the screen", "")])
    assert.equal(kena(x), 1, x);
});
test("planted: two rows with one id say the same thing, or are refused", () => {
  const kena = (b) => apa((d) => { d.matrix.push(["C-71", "one thing", "FAIL"], ["C-71", b, "FAIL"]); d.disposisi.push(["C-71", "correct in 4.1 (Sharon, x)"]); d.ids = [...semuaId(), "C-71"]; }).filter((x) => x === "two-rows C-71");
  assert.deepEqual(kena("one thing"), []);
  assert.deepEqual(kena("another thing"), ["two-rows C-71"]);
});
test("planted: a move from UNVERIFIED to «not applicable» or an exception is lighter and needs its line", () => {
  const dulu = dunia((d) => { d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", "UNVERIFIED"); }).sepakat;
  const kena = (s, ringan = []) => apa((d) => { d.sepakat = dulu; d.ids = [...semuaId(), "C-71"]; tambahBaris(d, "C-71", s); d.ringan = ringan; }).filter((x) => x === "made-lighter C-71");
  assert.deepEqual(kena("NOT APPLICABLE"), ["made-lighter C-71"]);
  assert.deepEqual(kena("EXCEPTION PROPOSED"), ["made-lighter C-71"]);
  assert.deepEqual(kena("EXCEPTION ACCEPTED"), ["made-lighter C-71"]);
  assert.deepEqual(kena("NOT APPLICABLE", [["C-71", "UNVERIFIED", "NOT APPLICABLE", "Bob", "23 Dec", "read by two"]]), []);
  assert.deepEqual(kena("FAIL"), []);
});
test("planted: a semicolon does not let a quotation escape, and the design check is read too", () => {
  const kena = (teks) => apa((d) => { d.matrix.push(["C-71", teks, "FAIL"]); d.disposisi.push(["C-71", "correct in 4.1 (Sharon, x)"]); d.ids = [...semuaId(), "C-71"]; d.kata = []; }).filter((x) => x === "owner-words C-71");
  assert.deepEqual(kena("the owner said; «accept it»"), ["owner-words C-71"]);
  const w = dunia((d) => { d.kata = []; });
  w.desain = `${w.desain ?? ""}\n\nthe owner said «accept it»\n`;
  assert.ok(periksa({ ...w, sha: SHA, reuse: () => false }).refusals.some((r) => r.kind === "owner-words" && r.id.startsWith("DESIGN-CHECK.md")));
});
test("planted: two rows with one id agree in status", () => {
  const kena = (s) => apa((d) => { d.matrix.push(["C-71", "one thing", "FAIL"], ["C-71", "one thing", s]); d.disposisi.push(["C-71", "correct in 4.1 (Sharon, x)"]); d.ids = [...semuaId(), "C-71"]; }).filter((x) => x === "two-rows C-71");
  assert.deepEqual(kena("FAIL"), []);
  assert.deepEqual(kena("UNVERIFIED"), ["two-rows C-71"]);
});
