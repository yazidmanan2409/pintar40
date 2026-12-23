#!/usr/bin/env node
/**
 * Refuses to call the closure record complete (retrospective measure O1), and counts the dashboard.
 * Reads VERIFICATION-SHEET.md (the directive's items), MATRIX.md (requirements and corrections) and RECORD.md (one
 * ten-field record per id). Writes nothing. What it cannot read, it refuses.
 * MATRIX.md also lists the approved sources; one not read in full by a named reader, with a date, refuses.
 * LEDGER-TABLE.md gives every finding of the audit ledger one line; a finding without one refuses.
 *
 *   node scripts/closure/periksa-catatan.mjs --sha <40-character candidate> [--claims | --closure] [--dir docs/closure-4.1] [--all]
 *   exit 0 complete · 1 refused · 2 could not read
 * TWO MODES. «--claims» refuses only what the record claims falsely or without support, so it is clean on a true record
 * and one new false claim is the only line. «--closure» (the default) refuses everything still owed as well.
 * NO ID MAY VANISH: IDS.txt lists every id the record has held; one that is no longer a row refuses, struck or deleted,
 * and so does a row the list does not name. A new id is added there; an id is never removed. This needs no git history.
 * NO STATUS CLOSES A ROW WITHOUT ITS BASIS: VERIFIED PASS needs its proof and, in its record line, a reader and the
 * date («Name (DD Mon)») who did not build it; EXCEPTION ACCEPTED the owner's words; NOT APPLICABLE a proof, the owner's
 * words, or the rows that carry it. A capture is an image under audit/, not empty, of --sha; whether it shows the right
 * screen stays a reader's work.
 * The history of the register (--history, default --dir) must be readable: an id it held and that is gone refuses.
 * A capture proves only when its path names the commit it was taken at, and that commit is --sha.
 *
 * DISPOSITIONS.md gives every identified issue (every row under «What a person misses today», every DC row, every row
 * that says FAIL or EXCEPTION ACCEPTED) exactly one of eight dispositions; «after 4.1» and an exception carry the owner's
 * words. The run prints how many stand under each, so the owner's list is drawn from the record.
 *
 * ONE UNIT IS REPORTED ONLY THROUGH ITS OWN RUN:  ... --unit <file> [--manifest <candidate's>] [--captures <candidate>]
 * The run takes every marked row itself (under «What a person misses today», every S4 and database row, every row that
 * says FAIL or whose words mark it for correction; accepted exceptions and «not applicable» aside). The file holds only
 * what is left out, one line each: «not-here <id> · <reason> · <whose decision>»; a reason it does not know refuses.
 * The run refuses a taken row whose record line has no named proof, no «Independent reviewer» the record knows who is
 * not among its «Built by», or nothing under «Not looked at», and it prints what was not looked at.
 *
 * NOTHING STAYS OUTSIDE THE REGISTER: every id of DESIGN-CHECK.md is a row; a row «Covered by» another names rows that
 * are identified issues; every open or deferred finding of the ledger table is carried by such a row. *
 * Every owner ruling has one line in the matrix's ruling table, and every listed approval one line in its table; a line
 * names rows that are there, or says one of the known other dispositions; a ruling has one line only. A requirement row
 * that says VERIFIED PASS names, in text that is not struck through, a test that selftest/manifest.json holds, or a
 * capture under audit/ whose file is in the checkout given by --captures (default: here).
 *
 * THE CHECKER ACCEPTS ONLY A LINE IT HAS FULLY UNDERSTOOD. Every table line of VERIFICATION-SHEET.md, MATRIX.md and
 * RECORD.md is read as a row, or recognised by name as a heading or an explanation table, or refused with its line
 * number; at the end it prints lines seen = rows read + lines recognised, and refuses when they differ. A new kind of
 * table is added here by name before it can be used.
 *
 * It checks that the record is filled in and consistent. It cannot tell whether what is written is true: not whether a
 * line's disposition is right, whether an approval is missing from the list, or whether a named proof proves the row.
 * A person reads for these at each run point: a ruling led to an unrelated row; «after 4.1, but …» or «replaced by
 * nothing …», because only the opening words of a line are read; a row whose text says no test covers it but names
 * other tests; a line that says only that its status is held in the restricted repository (the checker names them); what a quoted
 * decision says: «not accepted», or a proposal quoted beside a date, passes.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { crc32, inflateSync } from "node:zlib";

/** the directive's items, as approved (its commit 591bc3e6d) */
const PER_BAGIAN = { A: 11, B: 16, C: 20, D: 16, E: 20, F: 20, G: 16, H: 14, I: 11, J: 14, K: 13, L: 12 };
export const BUTIR = Object.entries(PER_BAGIAN).flatMap(([p, n]) => Array.from({ length: n }, (_, i) => p + String(i + 1).padStart(2, "0")));

/** worst first: an id with several status words counts as the worst of them */
const STATUS = ["FAIL", "UNVERIFIED", "EXCEPTION PROPOSED", "EXCEPTION ACCEPTED", "NOT APPLICABLE", "VERIFIED PASS"];
const BELUM_SELESAI = ["FAIL", "UNVERIFIED", "EXCEPTION PROPOSED"];
const KOLOM_STATUS = ["Status", "Disposition", "Owner, 22 Dec (as relayed)"];
export const ID = /^(?:[A-Z][A-Za-z0-9]{0,3}-\d{1,3}[a-z]?|DB-\d{1,2}-[BMUC]|P-(?:API|\d{1,3})-\d{1,3}|[A-L]\d\d)$/;

/** the tables that explain and hold no row, each by its whole heading */
const PENJELAS = new Set([
  "Run | What it is | Who | Order",
  "Id | What | Where | Holds while",
  "Promise | Finding | Whose reading",
  "Outcome | Count",
  "Row | Why",
  "Rule | Where it is | Failed check (W-05) | Refused because things changed (W-06)",
  "Where | It says | The figure does | Row",
  "Button | The read | If the read fails | Cause named at the press",
  "# | Capability (ruling) | State | Does a screen or document present it as available? (code read, main `35fac7b16`)",
  "Criterion (list · number) | Line | Carried by",
  "Section | Rows, or why it holds no requirement",
  "Page | Line | What it says | Outcome",
  "Item | Source line | Reason | Size | Owner",
  "Act | What the screen asks | The database’s refusal | Test",
]);

export const tanpaCoret = (s) => s.replace(/~~[\s\S]*?~~/g, " ");
export const statusDalam = (s) => STATUS.filter((w) => new RegExp(`(?<![A-Za-z])${w}(?![A-Za-z])`).test(tanpaCoret(s)));
const sel = (baris) => baris.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
const kosong = (s) => !tanpaCoret(s ?? "").replace(/[—\-\s]/g, "");

/** a text without what a reader of the page does not see as text: comments and fenced blocks */
const tampak = (teks) => teks.replace(/<!--[\s\S]*?(-->|$)/g, "").replace(/^\s*(`{3,}|~{3,})[\s\S]*?(^\s*\1[`~]*\s*$|(?![\s\S]))/gm, "");

/** the tables of the rulings file that hold no ruling, each by its whole heading */
const BUKAN_PUTUSAN = new Set(["Item | What is needed"]);

/** a line that begins like a row must be a ruling's row with a readable number, or belong to a known other table.
 *  A ruling's words may run over several lines and end with a pipe; those lines are left alone. */
function bacaPutusan(teks, tolak) {
  const l = teks.split("\n");
  const tolakGaris = (i, why) => tolak("ruling-line", `rulings:${i + 1} ${why}`, "a line of the rulings file that cannot be read");
  for (let i = 0; i < l.length; i++) {
    if (!/^[\s>]*\|/.test(l[i])) {
      // a row written without its first pipe
      if (/^[\s>]*[*R]*\d+[a-z]?[.)*]*(\s*\([^)]*\))?\s*\|/.test(l[i])) tolakGaris(i, "a row without its first pipe");
      continue;
    }
    if (/^\|[-| :]+\|\s*$/.test(l[i])) continue;
    if (/^\|[-| :]+\|\s*$/.test(l[i + 1] ?? "")) {
      const head = sel(l[i]);
      if (head[0] === "#" && head.includes("Ruling")) continue;
      if (!BUKAN_PUTUSAN.has(head.join(" | "))) tolakGaris(i, "a table it does not know");
      while (i + 1 < l.length && l[i + 1].startsWith("|")) i++;
      continue;
    }
    if (!/^\|[ *]*\d+[a-z]?[ *]*\|/.test(l[i])) tolakGaris(i, "a ruling number it cannot read");
  }
}

/** every markdown table as { head, rows } */
function tabel(teks) {
  const l = teks.split("\n"), out = [];
  for (let i = 0; i + 1 < l.length; i++) {
    if (!l[i].startsWith("|") || !/^\|[-| :]+\|\s*$/.test(l[i + 1])) continue;
    const t = { head: sel(l[i]), rows: [] };
    for (i += 2; i < l.length && l[i].startsWith("|"); i++) t.rows.push({ sel: sel(l[i]), teks: l[i] });
    out.push(t);
  }
  return out;
}

/** what kind of table a heading opens in this file, or null when the checker does not know it */
function jenisTabel(berkas, head) {
  const ada = (...n) => n.every((x) => head.includes(x));
  if (berkas === "LIGHTER.md") return head.join(" | ") === "Id | From | To | Who decided | Date | Why" ? "ringan" : null;
  if (berkas === "OWNER-WORDS.md") return head.join(" | ") === "Date | Words" ? "kata" : null;
  if (berkas === "GRADES.md") return head.join(" | ") === "Id | Grade" ? "nilai" : null;
  if (berkas === "DISPOSITIONS.md") return head.join(" | ") === "Id | Disposition" ? "disposisi" : null;
  if (berkas === "RECORD.md") return head[0] === "Reference" && ada("Evidence", "Candidate SHA", "Independent reviewer", "Disposition") ? "rekam" : null;
  if (berkas === "MATRIX.md") {
    if (head[0] === "Source" && ada("Read in full by", "Date")) return "sumber";
    if (head[0] === "Ruling" && ada("Where it is held")) return "putusan";
    if (head[0] === "Date" && ada("Held by")) return "persetujuan";
  }
  if (head.some((h) => KOLOM_STATUS.includes(h))) return "baris";
  return PENJELAS.has(head.join(" | ")) ? "penjelas" : null;
}
const SEKALI = ["sumber", "putusan", "persetujuan"];

/** why this row of a table of that kind is not understood, or "" when it is read or recognised */
function sebabBaris(jenis, head, c, baris) {
  if (c.length !== head.length || !baris.trimEnd().endsWith("|")) return "its cells do not match the heading";
  if (c.every((x) => /^:?-+:?$/.test(x))) return "a second separator";
  const id = c[0];
  if (jenis === "penjelas") return ID.test(id) ? "a row with an id in an explanation table" : "";
  if (jenis === "rekam" || jenis === "disposisi" || jenis === "nilai" || jenis === "ringan") return ID.test(id) ? "" : "an id it cannot read";
  if (jenis === "kata") return /^\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/.test(id) ? "" : "a date it cannot read";
  if (jenis === "putusan") return /^\**\d+[a-z]?\**$/.test(id) ? "" : "a ruling number it cannot read";
  if (jenis !== "baris") return kosong(id) ? "its first cell is empty" : "";
  const status = head.map((h, k) => (KOLOM_STATUS.includes(h) ? c[k] : null)).filter((x) => x !== null);
  if (/^~~[^~]+~~$/.test(id)) return status.some((x) => statusDalam(x).length) ? "a struck row with a live status" : "";
  if (!ID.test(id) && !(head[0] === "Unit" && !kosong(id))) return "an id it cannot read";
  if (status.some((x) => statusDalam(x).includes("VERIFIED PASS") && tanpaCoret(x).trim() !== "VERIFIED PASS")) return "VERIFIED PASS with other words";
  return "";
}

/** every table line of one file: read as a row, recognised, or refused with its line number */
export function baca(berkas, teks, tolak, garis) {
  const l = teks.split("\n"), tables = [], pernah = new Set();
  const tolakGaris = (i, why) => tolak("line", `${berkas}:${i + 1} ${why}`, "a line the checker has not understood");
  let pagar = "", komentar = false;
  /** follows the comment marks of one line, code spans aside; says whether the line is in, or holds, a comment */
  const kenaKomentar = (baris) => {
    const tanda = [...baris.replace(/`[^`]*`/g, "").matchAll(/<!--|-->/g)].map((m) => m[0]);
    const kena = komentar || tanda.length > 0;
    for (const t of tanda) komentar = t === "<!--";
    return kena;
  };
  for (let i = 0; i < l.length; i++) {
    const f = komentar ? null : /^\s*(`{3,}|~{3,})(.*)$/.exec(l[i]);
    if (f && !pagar) { pagar = f[1]; continue; }
    if (f && f[1][0] === pagar[0] && f[1].length >= pagar.length && !f[2].trim()) { pagar = ""; continue; }
    const awalPipa = /^[\s>]*\|/.test(l[i]);
    if (pagar) { if (awalPipa) { garis.dilihat++; tolakGaris(i, "inside a code block"); } continue; }
    const dalamKomentar = kenaKomentar(l[i]);
    if (!awalPipa && !l[i].replace(/`[^`]*`|\\\|/g, "").includes("|")) continue;
    if (dalamKomentar) { garis.dilihat++; tolakGaris(i, "in or holding a comment"); continue; }
    if (!(l[i].startsWith("|") && /^\|[-| :]+\|\s*$/.test(l[i + 1] ?? ""))) { garis.dilihat++; tolakGaris(i, "outside a table"); continue; }
    const head = sel(l[i]);
    let jenis = jenisTabel(berkas, head), sebab = jenis ? "" : "a table it does not know";
    if (SEKALI.includes(jenis)) { if (pernah.has(jenis)) sebab = "a second table of its kind"; pernah.add(jenis); }
    let j = i + 2;
    while (j < l.length && l[j].startsWith("|")) j++;
    garis.dilihat += j - i;
    if (sebab) { for (let k = i; k < j; k++) tolakGaris(k, sebab); i = j - 1; continue; }
    const t = { jenis, head, rows: [] };
    garis.dikenali += 2;
    for (let k = i + 2; k < j; k++) {
      const c = sel(l[k]), why = kenaKomentar(l[k]) ? "in or holding a comment" : sebabBaris(jenis, head, c, l[k]);
      if (why) tolakGaris(k, why);
      else if (jenis === "penjelas" || (jenis === "baris" && c[0].startsWith("~~"))) garis.dikenali++;
      else { garis.dibaca++; t.rows.push({ sel: c, teks: l[k] }); }
    }
    tables.push(t);
    i = j - 1;
  }
  if (pagar) tolak("line", `${berkas}:${l.length} a code block is not closed`, "a line the checker has not understood");
  if (komentar) tolak("line", `${berkas}:${l.length} a comment is not closed`, "a line the checker has not understood");
  return tables;
}

/** the owner, then the date of the decision, then its words, with no other quotation between */
const KUTIPAN = /\bowner\b[^«»]{0,60}\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b[^«»]{0,80}«[^»]+»/i;

/** id → { statuses, text } over every row table that carries that id */
export function kumpul(tables, tolak) {
  const ids = new Map();
  for (const t of tables) if (t.jenis === "baris") for (const r of t.rows) {
    const id = r.sel[0];
    const x = ids.get(id) ?? { statuses: new Set(), teks: "", sel: new Map() };
    const keadaanBaris = t.head.flatMap((h, k) => (KOLOM_STATUS.includes(h) ? statusDalam(r.sel[k] ?? "") : [])).sort().join();
    if (keadaanBaris && x.keadaan && x.keadaan !== keadaanBaris) tolak?.("two-rows", id, "two rows with one id have different statuses");
    x.keadaan ||= keadaanBaris;
    t.head.forEach((h, k) => {
      if (k === 0 || KOLOM_STATUS.includes(h)) return;
      const isi = tanpaCoret(r.sel[k] ?? "").trim();
      if (x.sel.has(h) && x.sel.get(h) !== isi) tolak?.("two-rows", id, `two rows with one id say different things under «${h}»`);
      x.sel.set(h, isi);
    });
    t.head.forEach((h, k) => { if (KOLOM_STATUS.includes(h)) statusDalam(r.sel[k] ?? "").forEach((s) => x.statuses.add(s)); });
    x.teks += r.teks;
    ids.set(id, x);
  }
  return ids;
}

/** reusable observed evidence, and the condition under which it still holds; expectations and plans are not evidence */
export const PAKAI_ULANG = ["E2", "E3", "E4"];

/** a finding's id where the ledger opens one: a table row, or a heading (struck or not) */
const TEMUAN = /(?:\| |^### (?:~~)?)(L-\d+|P-\d+-\d+|P-API-\d+|T-[A-Z0-9]+(?:-[A-Z0-9]+)*)(?: \([^|\n]*?\))?(?= \|| ·| \(|~~|$)/gm;
export const temuanLedger = (teks) => [...new Set([...teks.matchAll(TEMUAN)].map((m) => m[1]))];

/** what a ruling's or an approval's line may say instead of naming rows */
const TERTUTUP = "Status is held in the restricted repository";
const TANPA_BARIS = ["nothing of the product", "after 4.1", "how the work is run", "replaced ", TERTUTUP];

/** why the line's last cell does not lead to a requirement, or "" when it does; what it cannot read, it refuses */
function tanpaTuju(teks, M, S) {
  const t = tanpaCoret(teks ?? "").trim();
  if (TANPA_BARIS.some((a) => t.startsWith(a))) return "";
  const bagian = /^verification sheet, sections? ([A-L])(?: to ([A-L]))?$/.exec(t);
  if (bagian) return [...S.keys()].some((id) => id.startsWith(bagian[1])) ? "" : "no such section in the sheet";
  // words after a semicolon or in brackets explain; they name nothing
  const isi = t.replace(/\([^)]*\)/g, " ").split(";")[0].replace(/under «[^»]*»,|and the ledger table/g, " ").trim().replace(/^rows /, "");
  const nama = isi.split(/,| and (?!the unit rows)/).map((x) => x.replace(/ and the unit rows$/, "").trim()).filter(Boolean);
  if (!nama.length) return "it names no row";
  for (const n of nama) {
    const rentang = /^([A-Za-z0-9]+)-(\d+) to \1-(\d+)$/.exec(n), keluarga = /^(?:the )?([A-Za-z0-9]+)-(?: rows)?$|^the ([A-Za-z0-9]+) rows$/.exec(n);
    if (keluarga) {
      const awal = `${keluarga[1] ?? keluarga[2]}-`;
      if (![...M.keys()].some((id) => id.startsWith(awal))) return `no row begins ${awal}`;
    } else if (rentang) {
      const [, awal, a, b] = rentang;
      for (let i = Number(a); i <= Number(b); i++) {
        const id = `${awal}-${String(i).padStart(a.length, "0")}`;
        if (!M.has(id)) return `row ${id} is not in the matrix`;
      }
    } else if (!M.has(n)) return `row ${n} is not in the matrix`;
  }
  return "";
}

/** a test the manifest holds, or a capture under audit/ whose file is there; a word like «walked» is not a name, and
 *  struck text proves nothing (the caller takes it out) */
const diCommit = (jalur, sha) => jalur.split("/").some((x) => /^[0-9a-f]{7,40}$/.test(x) && sha.startsWith(x));
/** every capture a text cites, and whether it stands: an image under audit/, there, not empty, of this version */
const tangkapan = (teks, adaBerkas, sha) => [...teks.matchAll(/`(audit\/[^`]+?\.(?:png|jpe?g|webp|gif))(?::\d+(?:-\d+)?)?`/gi)]
  .map((m) => ({ jalur: m[1], sah: !m[1].includes("..") && diCommit(m[1], sha) && Boolean(adaBerkas?.(m[1])) }));
/** a PNG that decodes whole, at least 300 by 200, and not one single colour. No other kind of picture can be decoded
 *  here, so none proves. That a named reader opened it, and that it shows the right screen, no program can judge. */
export function gambar(berkas) {
  try {
    if (!/\.png$/i.test(berkas) || !statSync(berkas).isFile()) return false;
    const b = readFileSync(berkas);
    if (b.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return false;
    let i = 8, kepala, palet, selesai = false;
    const isi = [];
    while (i + 12 <= b.length && !selesai) {
      const n = b.readUInt32BE(i), jenis = b.toString("latin1", i + 4, i + 8);
      if (i + 12 + n > b.length || crc32(b.subarray(i + 4, i + 8 + n)) !== b.readUInt32BE(i + 8 + n)) return false;
      const data = b.subarray(i + 8, i + 8 + n);
      if (jenis === "IHDR") kepala = data;
      else if (jenis === "PLTE") palet = data;
      else if (jenis === "IDAT") isi.push(data);
      else if (jenis === "IEND") selesai = true;
      i += 12 + n;
    }
    if (!selesai || !kepala || !isi.length) return false;
    const lebar = kepala.readUInt32BE(0), tinggi = kepala.readUInt32BE(4), [dalam, warna, , , selang] = kepala.subarray(8);
    const saluran = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[warna];
    if (lebar < 300 || tinggi < 200 || lebar * tinggi > 1e8 || dalam !== 8 || !saluran || selang !== 0) return false;
    const mentah = inflateSync(Buffer.concat(isi)), lajur = lebar * saluran;
    if (mentah.length !== (lajur + 1) * tinggi) return false;
    let atas = Buffer.alloc(lajur), pertama, beda = false;
    for (let y = 0; y < tinggi; y++) {
      const saring = mentah[y * (lajur + 1)], baris = Buffer.from(mentah.subarray(y * (lajur + 1) + 1, (y + 1) * (lajur + 1)));
      if (saring > 4) return false;
      for (let x = 0; x < lajur; x++) {
        const kiri = x >= saluran ? baris[x - saluran] : 0, naik = atas[x], sudut = x >= saluran ? atas[x - saluran] : 0;
        const p = kiri + naik - sudut, pa = Math.abs(p - kiri), pb = Math.abs(p - naik), pc = Math.abs(p - sudut);
        baris[x] += [0, kiri, naik, (kiri + naik) >> 1, pa <= pb && pa <= pc ? kiri : pb <= pc ? naik : sudut][saring];
      }
      for (let x = 0; x < lajur && !beda; x += saluran) {
        const titik = warna === 3 ? palet?.toString("hex", baris[x] * 3, baris[x] * 3 + 3) : baris.toString("hex", x, x + saluran);
        pertama ??= titik;
        beda = titik !== pertama;
      }
      atas = baris;
    }
    return beda;
  } catch { return false; }
}
const adaBukti = (teks, tes, adaBerkas, sha) => tangkapan(teks, adaBerkas, sha).some((x) => x.sah)
  || [...teks.matchAll(/\btests? ((?:`[^`]+`(?:, | and )?)+)/g)]
    .some((m) => [...m[1].matchAll(/`([^`]+)`/g)].some((x) => !tes || tes.has(x[1])));

/** who may be named as a builder or a reader */
const NAMA = ["Bob", "Sharon", "Second Eye", "Builder Two", "Z-UX", "Daisy", "Pete"];
/** the names in a cell, brackets aside, or null when the cell holds anything else */
function namaDalam(sel) {
  const x = tanpaCoret(sel ?? "").replace(/\([^)]*\)/g, " ").split(/,| and |\//).map((n) => n.trim()).filter(Boolean);
  return x.length && x.every((n) => NAMA.includes(n)) ? x : null;
}
/** a matrix row the record marks for correction, and not already closed as an exception or as not applicable */
const DITANDAI = /correct in 4\.1|approved for correction|correction in S4|in S4\b|built in S4|to be corrected|approved: correct/i;

const WHO = `(?:${NAMA.join("|")})`, OWNER_WORDS = "\\(owner, \\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\) «[^»]+»";
/** the eight dispositions; a cell is exactly one of them */
export const DISPOSISI = [
  ["correct in 4.1", new RegExp(`^correct in 4\\.1 \\((?:with [A-Za-z0-9-]+, (?:[A-Z][A-Za-z0-9]*-[A-Za-z0-9-]+, )*)?(?:${WHO}, |Chief Architect: )[^()]+\\)$`)],
  ["proof owed in 4.1", new RegExp(`^proof owed in 4\\.1 \\(${WHO}(?:, [^()]+)?\\)$`)],
  ["owner’s decision awaited", /^owner[’']s decision awaited$/],
  ["before the first real school", /^before the first real school$/],
  ["before AI is switched on", /^before AI is switched on$/],
  ["before sign-in links are switched on", /^before sign-in links are switched on$/],
  ["after 4.1", new RegExp(`^after 4\\.1 ${OWNER_WORDS}$`)],
  ["exception accepted", new RegExp(`^exception accepted ${OWNER_WORDS}$`)],
  ["no fault found", new RegExp(`^no fault found \\(${WHO}, [^()]+\\)$`)],
  ["statement corrected", new RegExp(`^statement corrected \\(${WHO}, \\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec); where: [^;]+; told: [^;]+; read by: (?:—|${WHO}(?: \\([^()]*\\))?)\\)$`)],
];

/** why a marked row may be left out of a unit's run; any other reason refuses */
const ALASAN = ["another unit", "deferred by the owner", "before the first real school"];

function periksaUnit(daftar, { matriks, S, M, R, tes, adaBerkas, sha, tolak }) {
  const luar = new Map(), belumDilihat = [];
  daftar.split("\n").forEach((baris, i) => {
    const t = baris.replace(/#.*$/, "").trim();
    if (!t) return;
    const [, id, alasan, siapa] = /^not-here (\S+) · ([^·]+) · (\S[^·]*)$/.exec(t) ?? [];
    if (id && ID.test(id) && ALASAN.includes(alasan.trim()) && siapa) luar.set(id, `${alasan.trim()} (${siapa.trim()})`);
    else tolak("unit-line", `line ${i + 1}`, "a line of the unit file that cannot be read, or a reason it does not know");
  });
  for (const id of luar.keys()) if (!M.has(id) && !S.has(id)) tolak("unit-no-row", id, "left out, and no row in the sheet or the matrix");

  const wajib = new Set(matriks.filter((t) => t.head.includes("What a person misses today")).flatMap((t) => t.rows.map((x) => x.sel[0])));
  const ids = [...new Set([...M.keys(), ...S.keys()])].filter((id) => {
    const baris = [M.get(id), S.get(id)].filter(Boolean);
    if (luar.has(id) || baris.some((x) => x.statuses.has("EXCEPTION ACCEPTED") || x.statuses.has("NOT APPLICABLE"))) return false;
    return wajib.has(id) || /^(S4|DB)-/.test(id) || baris.some((x) => x.statuses.has("FAIL") || DITANDAI.test(tanpaCoret(x.teks)));
  });
  if (!ids.length) tolak("unit-empty", "list", "the run takes no row");
  for (const id of ids) {
    const r = R.get(id);
    if (!adaBukti(tanpaCoret(r?.evidence ?? ""), tes, adaBerkas, sha)) tolak("unit-no-proof", id, "its record line names no test or capture");
    const dibuat = namaDalam(r?.builder), dibaca = namaDalam(r?.reviewer);
    if (!dibuat || !dibaca || dibaca.some((n) => dibuat.includes(n))) tolak("unit-reader", id, "no named reader who is not its builder");
    if (kosong(r?.notLooked)) tolak("unit-not-looked", id, "no «not looked at» entry");
    else belumDilihat.push(`${id}: ${tanpaCoret(r.notLooked).trim()}`);
  }
  return { ids: ids.length, taken: ids, belumDilihat, leftOut: [...luar] };
}

/** the ledger table's own ids: a finding with no row of its own is still an id of the register */
export const idLedger = (tabelBuku) => (tabelBuku ?? "").split("\n").filter((l) => /^\| (L-\d+|P-API-\d+|P-\d+-\d+|T-[A-Z0-9-]+) \|/.test(l)).map((l) => l.split("|")[1].trim());

const BERTANGGAL = /\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/;

/** each id of the register with its status as the record says it; a ledger finding with no row, by its standing's class */
export function statusId(S, M, tabelBuku) {
  const kini = new Map();
  for (const id of new Set([...S.keys(), ...M.keys()])) {
    const ada = new Set([...(S.get(id)?.statuses ?? []), ...(M.get(id)?.statuses ?? [])]);
    kini.set(id, STATUS.find((w) => ada.has(w)) ?? "NO STATUS");
  }
  for (const l of (tabelBuku ?? "").split("\n")) {
    const [, id, kata] = /^\| (L-\d+|P-API-\d+|P-\d+-\d+|T-[A-Z0-9-]+) \|([^|]*)/.exec(l) ?? [];
    if (!id || kini.has(id)) continue;
    const t = tanpaCoret(kata).trim();
    kini.set(id, (PERLU_BARIS.exec(t) ?? TAK_PERLU.exec(t))?.[1] ?? (t || "NO STATUS"));
  }
  return kini;
}
/** the line the list of ids holds for one id, as the record stands */
export function barisId(id, { sheet, matrix, garis }) {
  const g = () => ({ dilihat: 0, dibaca: 0, dikenali: 0 });
  return `${id} · ${statusId(kumpul(baca("VERIFICATION-SHEET.md", sheet, () => {}, g())), kumpul(baca("MATRIX.md", matrix, () => {}, g())), garis).get(id) ?? "NO STATUS"}`;
}

/**
 * No id may vanish and no status may change unnamed: the committed list against the register as it stands. One line:
 * «id · status». A row that was FAIL, or open, and no longer is: «id · ~~before~~ now · by WHO · read WHO (DD Mon) · basis»,
 * the reader not the one who made the change.
 */
export function periksaDaftarId(daftarId, kini, tolak, pernahGagal) {
  const tertulis = (daftarId ?? "").split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("#"));
  if (!tertulis.length) return tolak("id-list", "IDS.txt", "the list of every id the record has held is missing");
  const sekali = new Set();
  for (const baris of tertulis) {
    const [id, keadaan = "", oleh = "", dibaca = "", ...dasar] = baris.split(/\s+·(?:\s+|$)/).map((x) => x.trim());
    if (sekali.has(id)) tolak("listed-twice", id, "an id listed twice");
    sekali.add(id);
    const kata = tanpaCoret(keadaan).trim();
    if (!kata) { tolak("id-line", id, "a line of the list of ids with no status"); continue; }
    if (!kini.has(id)) { tolak("vanished", id, "an id the record has held is no longer a row"); continue; }
    if (kini.get(id) !== kata) tolak("status-differs", id, `the record says ${kini.get(id)}, the list of ids ${kata}`);
    if (kata === "FAIL" || !(keadaan.includes("~~") || pernahGagal?.has(id))) continue;
    const dibuat = /^by (.+)$/.exec(oleh)?.[1], pembaca = /^read (.+)$/.exec(dibaca)?.[1];
    const a = namaDalam(dibuat), b = namaDalam(pembaca);
    if (!a || !b || !BERTANGGAL.test(pembaca) || b.some((n) => a.includes(n)) || kosong(dasar.join(" ")))
      tolak("change-unread", id, "it left FAIL or open with no basis read by somebody who did not make the change");
  }
  for (const id of kini.keys()) if (!sekali.has(id)) tolak("unlisted", id, "a row whose id is not in the list of ids; a new id is added there");
}

const TUTUP = ["VERIFIED PASS", "EXCEPTION ACCEPTED", "NOT APPLICABLE"];
/** rows another row carries: they are counted there */
export const dibawaOleh = (matriks) => new Set(matriks.filter((t) => t.head?.includes("Covered by")).flatMap((t) => t.rows.filter((r) => !kosong(r.sel[t.head.indexOf("Covered by")])).map((r) => r.sel[0])));

/** no status closes a row without its basis; `baris` is { id, statuses, teks (live), pembangun, pembaca } */
/** «not a breach» of a rule’s meaning, closed by two readers: the rule quoted at its line, two names with their reasons */
const BUKAN_LANGGAR = new RegExp(["not a breach \\(rule\\): «([^»]+)» `([^`]+?):(\\d+)`", "read: ([^();]+) \\(\\d{1,2} [A-Z][a-z]{2}\\), because ([^;|]+)", "second: ([^();]+) \\(\\d{1,2} [A-Z][a-z]{2}\\), because ([^;|]+)", "not looked at: ([^;|]+)"].join("; "));
function duaPembaca(teks, { pembangun, berat, dokumen }) {
  const [, ucapan, berkas, n, satu, sebab1, dua, sebab2, belum] = BUKAN_LANGGAR.exec(tanpaCoret(teks)) ?? [];
  if (!ucapan || !dokumen?.(berkas)?.split("\n")[Number(n) - 1]?.includes(ucapan)) return false;
  const a = namaDalam(satu), b = namaDalam(dua), dibuat = namaDalam(pembangun);
  if (!a || !b || !dibuat || a.some((x) => b.includes(x)) || [...a, ...b].some((x) => dibuat.includes(x))) return false;
  if (berat === "MATERIAL" && !b.includes("Sharon")) return false;
  return [sebab1, sebab2, belum].every((x) => !kosong(x)) && !/^\s*(agreed|agrees|same)\b/i.test(sebab2);
}
export function periksaDasar(baris, { dibawa, tes, adaBerkas, sha, tolak, ralat = () => false, dokumen, derajat = new Map() }) {
  for (const { id, statuses, teks, pembangun, pembaca } of baris) {
    if (!TUTUP.some((w) => statuses.has(w))) continue;
    if (statuses.has("VERIFIED PASS")) {
      const dibuat = namaDalam(pembangun), dibaca = namaDalam(pembaca);
      if (!dibuat || !dibaca || !BERTANGGAL.test(tanpaCoret(pembaca ?? "")) || dibaca.some((n) => dibuat.includes(n)))
        tolak("met-no-reader", id, "a row says met with no dated reader who did not build it");
    }
    if (statuses.has("EXCEPTION ACCEPTED") && !KUTIPAN.test(teks) && !new RegExp(DOKUMEN.source).test(teks)) tolak("exception-no-owner", id, "an accepted exception quotes no dated owner decision");
    if (statuses.has("NOT APPLICABLE") && !ralat(id) && !dibawa.has(id) && !KUTIPAN.test(teks) && !new RegExp(DOKUMEN.source).test(teks) && !adaBukti(teks, tes, adaBerkas, sha)
      && !duaPembaca(teks, { pembangun, berat: derajat.get(id), dokumen }))
      tolak("closed-no-basis", id, "«not applicable» with no proof, no owner’s words and no row that carries it");
  }
}

/** refusals that say something is still to be done; every other kind says something claimed is false or unsupported */
const UTANG = new Set(["not-final", "no-verdict", "no-sha", "no-record", "no-evidence", "stale-evidence", "source-open", "disposition-none", "disposition-unread"]);

/** what a ledger finding's standing asks of the register */
const PERLU_BARIS = /^(Open|Approved, in S4|Decided .*not yet built|Half in S4|Held in part|Exception accepted|Placed)/;
const TAK_PERLU = /^(Closed by reading|Withdrawn|No change|A question|Held by|Right by reading|Cannot be told)/;

/** no finding stays outside the register: design-check ids, rows carried by rows, open and deferred ledger findings */
export function periksaAsal({ matriks, M, S, desain, ledgerTabel, tolak }) {
  const isu = daftarPerlu(matriks, M, S);
  const dc = tabel(tampak(desain ?? "")).flatMap((t) => t.rows.map((r) => r.sel[0])).filter((id) => /^DC-\d+$/.test(id));
  for (const id of dc) if (!M.has(id)) tolak("design-missing", id, "a design-check finding has no row in the register");
  for (const t of matriks) if (t.head.includes("Covered by")) for (const r of t.rows) {
    const nama = tanpaCoret(r.sel[t.head.indexOf("Covered by")] ?? "").split(/[,;]/).map((x) => x.trim()).filter((x) => x && x !== "—");
    const ada = (n) => isu.has(n) || ["NOT APPLICABLE", "VERIFIED PASS"].some((w) => M.get(n)?.statuses.has(w));
    if (nama.some((n) => !ada(n))) tolak("carried-nowhere", r.sel[0], "covered by a row that is neither printed as an issue nor closed");
  }
  for (const r of tabel(tampak(ledgerTabel ?? "")).find((t) => t.head[0] === "Finding")?.rows ?? []) {
    const [id, di, oleh = ""] = r.sel, kata = tanpaCoret(di ?? "").trim();
    if (kosong(di)) continue; // refused already as a line that says nothing
    if (!PERLU_BARIS.test(kata)) { if (!TAK_PERLU.test(kata)) tolak("ledger-unknown", id, "a standing the reader does not know"); continue; }
    const sebut = new RegExp(`(?<![A-Za-z0-9-])${id}(?![0-9])`);
    const pembawa = [id, ...(tanpaCoret(oleh).match(/[A-Za-z0-9]+-[A-Za-z0-9]+/g) ?? []), ...[...M].filter(([, x]) => sebut.test(tanpaCoret(x.teks))).map(([k]) => k)];
    if (!pembawa.some((n) => isu.has(n))) tolak("ledger-uncarried", id, "an open or deferred ledger finding that no register row carries");
  }
}

/** the identified issues: every row under «What a person misses today», every DC row, every row that says FAIL or accepted */
export function daftarPerlu(matriks, M, S = new Map()) {
  const perlu = new Set(matriks.filter((t) => t.head.includes("What a person misses today")).flatMap((t) => t.rows.map((r) => r.sel[0])));
  for (const m of [M, S]) for (const [id, x] of m) if ((id.startsWith("DC-") && !x.statuses.has("NOT APPLICABLE")) || x.statuses.has("FAIL") || x.statuses.has("EXCEPTION ACCEPTED")) perlu.add(id);
  return perlu;
}

/** a quotation given as the owner's; a semicolon between them ends the attribution */
const UCAPAN = /(?<![-\w/])owner(?![-\w])([^«»|\n]{0,80}?)«([^»]+)»/gi;
/** an approved document's words, named by file and line; the approval is the owner's, the words are not */
const DOKUMEN = /approved document: `([^`]+?):(\d+)`, «([^»]+)»; approved by the owner on \d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g;
/** the date and words of every line of the one file of the owner's words */
export const bacaKata = (teks, tolak = () => {}, garis = { dilihat: 0, dibaca: 0, dikenali: 0 }) =>
  baca("OWNER-WORDS.md", teks ?? "", tolak, garis).flatMap((t) => t.rows.map((r) => `${r.sel[0]}|${tanpaCoret(r.sel[1]).trim()}`));
function periksaKata(berkas, kata, dokumen, tolak, garis) {
  const ada = new Set(bacaKata(kata, tolak, garis));  // as the agreed commit holds it, never as the working tree does
  for (const [nama, teks] of berkas) for (const [k, baris] of (teks ?? "").split("\n").entries()) {
    const hidup = tanpaCoret(baris), id = /^\| *([^|]+?) *\|/.exec(hidup)?.[1];
    const siapa = id && ID.test(id) ? id : `${nama}:${k + 1}`;
    for (const [, antara, ucapan] of hidup.matchAll(UCAPAN)) {
      const tgl = /\b(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))\b/.exec(antara)?.[1];
      if (!ada.has(`${tgl}|${ucapan.trim()}`)) tolak("owner-words", siapa, "a quotation given as the owner’s that is not, with its date, in the one file of the owner’s words");
    }
    for (const [, berkasDok, n, ucapan] of hidup.matchAll(DOKUMEN))
      if (!dokumen?.(berkasDok)?.split("\n")[Number(n) - 1]?.includes(ucapan)) tolak("document-words", siapa, "words given as an approved document’s that are not on that line of it");
  }
}

/** how a row says that its matter is held off the public record */
export const DITAHAN = /held item|correction, held|held,? with the reviewer|proof incomplete; under review|held in the restricted repository|details with the reviewer/i;
/** what a fix touches, by the owner's seven headings, then who searched again and what was seen downstream */
export const DAMPAK = ["shared rules", "dependencies", "roles", "features", "database functions", "existing records", "verification safeguards"];
const POLA_DAMPAK = new RegExp(`^${[...DAMPAK, "repeated by", "downstream"].map((j) => `${j}:(.*?)`).join(";\\s*")}$`);
/** the headings of an «Affected» cell, or null when it is not in that form */
export const bacaDampak = (sel) => {
  const x = POLA_DAMPAK.exec(tanpaCoret(sel ?? "").trim());
  return x && { judul: DAMPAK.map((j, i) => [j, x[i + 1].trim()]), diulang: x[DAMPAK.length + 1].trim(), hilir: x[DAMPAK.length + 2].trim() };
};
/** a heading says what was found and how another repeats the search; «not looked at», or a bare word, is no answer */
function judulSah(isi) {
  const [, temuan = "", cara = ""] = /^(.*?)\s*found by:(.*)$/.exec(isi) ?? [];
  const t = temuan.trim().replace(/[.,;:]+$/, "").toLowerCase();
  if (kosong(temuan) || kosong(cara) || /not looked at/i.test(isi) || ["none", "ok", "n/a", "yes", "done", "not affected"].includes(t)) return false;
  return !t.startsWith("not affected") || /\bbecause\s+\S/.test(t);
}
const bukanPembangun = (sel, dibuat) => { const n = namaDalam(sel); return Boolean(n && dibuat && BERTANGGAL.test(sel) && !n.some((x) => dibuat.includes(x))); };
/** whether a full «Affected» entry stands: seven headings, another person's repeat of the search, a downstream proof */
export function dampakSah(sel, pembangun, { tes, adaBerkas, sha }) {
  const x = bacaDampak(sel), dibuat = namaDalam(pembangun);
  return Boolean(x && x.judul.every(([, isi]) => judulSah(isi)) && bukanPembangun(x.diulang, dibuat) && adaBukti(x.hilir, tes, adaBerkas, sha));
}
/** what a held row shows in public: who searched and who saw, neither its builder, and nothing of what was found */
function tertahanSah(sel, pembangun) {
  const [, ulang, lihat] = /^entry held; repeated by: (.+?); downstream: seen by (.+)$/.exec(tanpaCoret(sel ?? "").trim()) ?? [];
  const dibuat = namaDalam(pembangun);
  return Boolean(ulang && bukanPembangun(ulang, dibuat) && bukanPembangun(lihat, dibuat));
}
/** a MATERIAL row is met only when what it affects is traced, searched again by somebody else, and seen downstream */
function periksaDampak(baris, derajat, { tes, adaBerkas, sha, tolak }) {
  for (const { id, statuses, teks, pembangun, dampak } of baris) {
    if (!statuses.has("VERIFIED PASS") || derajat.get(id) !== "MATERIAL") continue;
    if (!(DITAHAN.test(teks) ? tertahanSah(dampak, pembangun) : dampakSah(dampak, pembangun, { tes, adaBerkas, sha })))
      tolak("affected-missing", id, "a MATERIAL row said to be met with no full «Affected» entry searched again by another person");
  }
}

/** past statements that were untrue and are since corrected: who had made each, by its prefix */
export const PERNYATAAN = ["BB-02", "BB-03", "BB-05", "BB-07", "BB-10", "DY-05", "SE-01", "SE-03", "SE-05", "SE-06", "SE-07", "PT-08"];
const PEMBUAT = { BB: "Bob", DY: "Daisy", SE: "Second Eye", PT: "Pete" };
const BENTUK_RALAT = /^statement corrected \((?<oleh>[^,]+), [^;]+; where: [^;]+; told: (?<kabar>[^;]+); read by: (?<baca>.+)\)$/;
/** why such a row may not stand as closed, or "" when it may: the correction arrived, somebody else read it, and the
 *  row says what carries the thing itself */
export function ralatSah(id, disposisi, teks, ada) {
  const x = BENTUK_RALAT.exec(tanpaCoret(disposisi ?? "").trim())?.groups;
  if (!x) return "no «statement corrected» disposition";
  const pembaca = namaDalam(x.baca);
  if (kosong(x.kabar)) return "nobody is said to have been told";
  if (!pembaca || pembaca.some((n) => n === x.oleh || n === PEMBUAT[id.split("-")[0]])) return "no reader who neither made nor corrected the statement";
  const dibawa = /carried by: ((?:[A-Z][A-Za-z0-9]*-\d+[a-z]?(?:, )?)+)/.exec(teks)?.[1].split(", ").filter(Boolean);
  if (!/nothing left to do/i.test(teks) && !(dibawa?.length && dibawa.every(ada))) return "it names no row that carries the thing, and does not say nothing is left";
  return "";
}

/** rows whose public cell carries no builder, as the reviewer cleared it; the builder is kept off this record */
const TANPA_NAMA = new Set(["C-103", "C-117", "C-123"]);

function periksaDisposisi(tables, { matriks, M, S, tolak }) {
  const baris = Map.groupBy(tables.filter((t) => t.jenis === "disposisi").flatMap((t) => t.rows), (r) => r.sel[0]);
  if (!tables.some((t) => t.jenis === "disposisi")) tolak("disposition-table", "dispositions", "the table of dispositions is missing");
  const perlu = daftarPerlu(matriks, M);
  for (const id of baris.keys()) if (!M.has(id) && !S.has(id)) tolak("disposition-unknown", id, "a disposition for no row in the matrix or the sheet");
  const jumlah = Object.fromEntries([...DISPOSISI.map(([n]) => n), "none that can be read"].map((n) => [n, 0]));
  // a row said to be with another's fault closes no sooner than that one
  const tutup = (id) => ["VERIFIED PASS", "EXCEPTION ACCEPTED", "NOT APPLICABLE"].some((x) => (M.get(id) ?? S.get(id))?.statuses.has(x));
  for (const [id, rs] of baris) for (const r of rs) {
    const isi = tanpaCoret(r.sel[1] ?? "").trim();
    if (!isi.startsWith("correct in 4.1")) continue;
    for (const kawan of /\bwith ((?:[A-Z][A-Za-z0-9]*-[A-Za-z0-9-]+(?:, )?)+)/.exec(isi)?.[1].split(", ").filter(Boolean) ?? []) {
      if (!M.has(kawan) && !S.has(kawan)) tolak("with-unknown", id, "said to be with a row that is not in the register");
      else if (tutup(id) && !tutup(kawan)) tolak("with-open", id, "closed before the row it is with");
    }
  }
  for (const id of perlu) {
    const isi = (baris.get(id) ?? []).map((r) => tanpaCoret(r.sel[1] ?? "").trim()).filter((x) => x && x !== "—");
    const jenis = isi.length === 1 ? (TANPA_NAMA.has(id) && isi[0] === "correct in 4.1" ? "correct in 4.1" : DISPOSISI.find(([, re]) => re.test(isi[0]))?.[0]) : undefined;
    jumlah[jenis ?? "none that can be read"]++;
    if (jenis) continue;
    if (!isi.length) tolak("disposition-none", id, "an identified issue has no disposition");
    else if (isi.length > 1) tolak("disposition-two", id, "an identified issue has two dispositions");
    else if (/^(after 4\.1|exception accepted)\b/.test(isi[0])) tolak("disposition-no-owner", id, "«after 4.1» or an exception without the owner’s dated words");
    else tolak("disposition-unread", id, "a disposition that is not one of the eight, or lacks who or what it needs");
  }
  return { issues: perlu.size, jumlah };
}

/** every id the register's files have held, from their history; null when it cannot be read */
export function riwayatId(dir) {
  try {
    const teks = execFileSync("git", ["-C", dir, "log", "-p", "--no-color", "--format=", "--", "MATRIX.md", "VERIFICATION-SHEET.md"], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
    return [...new Set([...teks.matchAll(/^\+\| *(?:~~)?([^~|\n]+?)(?:~~)? *\|/gm)].map((m) => m[1]).filter((id) => ID.test(id)))];
  } catch { return null; }
}
const BOBOT = { MATERIAL: 3, SHOULD: 2, CONVENIENCE: 1 };
export const CABANG_PENELAAH = "refs/remotes/origin/claude/gracious-lamport-0m1qjr";
/** the reviewer’s file at the commit GRADES.md names; null unless that commit is on the reviewer’s own branch */
export function bacaNilaiAsli(dir, nilai) {
  const [, sha, jalur] = /Reviewer’s own file: `([0-9a-f]{7,40}):([^`]+)`/.exec(nilai ?? "") ?? [];
  if (!sha) return null;
  const g = (...a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  try { g("merge-base", "--is-ancestor", sha, CABANG_PENELAAH); return g("show", `${sha}:${jalur}`); } catch { return null; }
}
/** every grade is the reviewer’s: one the record lacks, one it has and their file lacks, or another word, refuses */
function periksaNilai(nilai, asli, tolak) {
  if (typeof asli !== "string") return tolak("grades-unconfirmed", "GRADES.md", "the reviewer’s own grade file cannot be read at a commit of their branch");
  const peta = (teks) => new Map((teks ?? "").split("\n").map((l) => /^\| *([A-Za-z0-9-]+) *\|([^|]*)\|/.exec(l)).filter((m) => m && ID.test(m[1])).map((m) => [m[1], tanpaCoret(m[2]).trim()]));
  const a = peta(nilai), b = peta(asli);
  for (const id of new Set([...a.keys(), ...b.keys()])) if (a.get(id) !== b.get(id)) tolak("grades-differ", id, `the record says ${a.get(id) ?? "nothing"}, the reviewer’s file ${b.get(id) ?? "nothing"}`);
}

/** what a register says about each row: status, the reviewer's grade, and the disposition */
function keadaan({ sheet, matrix, nilai, disposisi }) {
  const g = () => ({ dilihat: 0, dibaca: 0, dikenali: 0 }), diam = () => {};
  const sel2 = (berkas, teks) => new Map(baca(berkas, teks ?? "", diam, g()).flatMap((t) => t.rows.map((r) => [r.sel[0], tanpaCoret(r.sel[1] ?? "").trim()])));
  return {
    status: statusId(kumpul(baca("VERIFICATION-SHEET.md", sheet ?? "", diam, g())), kumpul(baca("MATRIX.md", matrix ?? "", diam, g())), ""),
    nilai: sel2("GRADES.md", nilai), disposisi: sel2("DISPOSITIONS.md", disposisi),
  };
}
/** how far a disposition puts a row from being corrected now; a row with none left is at the far end */
const TANGGA = { "correct in 4.1": 0, "proof owed in 4.1": 1, "owner’s decision awaited": 2, "before the first real school": 3, "before AI is switched on": 3, "before sign-in links are switched on": 3, "after 4.1": 4, "no fault found": 5, "statement corrected": 5, "exception accepted": 5 };
const langkah = (d) => (d.startsWith("correct in 4.1") ? "correct in 4.1" : DISPOSISI.find(([, re]) => re.test(d))?.[0] ?? Object.keys(TANGGA).find((k) => d.startsWith(k)));
/** every row that is lighter than it was: it left FAIL, its grade went down, or its disposition moved down the ladder */
export function diringankan(dulu, kini) {
  const a = keadaan(dulu), b = keadaan(kini), out = [];
  // open to less open: anything out of FAIL, and UNVERIFIED into «not applicable» or an exception
  const tutup = (x) => /^(NOT APPLICABLE|EXCEPTION)/.test(x ?? "");
  for (const [id, s] of a.status) {
    const k = b.status.get(id);
    if (b.status.has(id) && k !== s && (s === "FAIL" || (s === "UNVERIFIED" && tutup(k)))) out.push({ id, from: s, to: k });
  }
  for (const [id, x] of a.nilai) {
    const y = b.nilai.get(id);
    if ((BOBOT[x] ?? 0) > (BOBOT[y] ?? 0)) out.push({ id, from: x, to: y || "no grade" });
  }
  for (const [id, x] of a.disposisi) {
    const y = b.disposisi.get(id) ?? "", dari = langkah(x), ke = langkah(y);
    // a row closed as met or not applicable is shown by its status, with that move’s own line
    if (/^(VERIFIED PASS|NOT APPLICABLE)/.test(b.status.get(id) ?? "")) continue;
    if (dari && (TANGGA[ke] ?? 6) > TANGGA[dari]) out.push({ id, from: dari, to: ke ?? (kosong(y) ? "none" : y), tangga: true });
  }
  return out;
}
/** each lightening needs its line: «id · from · to · who decided · date · why», so that the owner sees it */
function periksaRingan(ringan, sepakat, kini, tolak, garis) {
  const kata = new Set(bacaKata(sepakat?.kata));
  if (ringan === undefined || !sepakat) { tolak("agreed-unreadable", "LIGHTER.md", "the last agreed reading cannot be read, so a row made lighter would not be seen"); return []; }
  const ada = baca("LIGHTER.md", ringan, tolak, garis).flatMap((t) => t.rows.map((r) => r.sel.map((x) => tanpaCoret(x).trim())));
  return diringankan(sepakat, kini).flatMap((u) => {
    const r = ada.find(([id, from, to, oleh, tgl, sebab]) => id === u.id && from === u.from && to === u.to
      && (oleh === "owner" || namaDalam(oleh)) && BERTANGGAL.test(tgl) && !kosong(sebab)
      // a disposition moves down only on the owner’s own ruling, quoted from the one file as agreed
      && (!u.tangga || (oleh === "owner" && [...(sebab ?? "").matchAll(/«([^»]+)»/g)].some((q) => kata.has(`${/\d{1,2} [A-Z][a-z]{2}/.exec(tgl)?.[0]}|${q[1].trim()}`)))));
    if (r) return [{ ...u, oleh: r[3], tanggal: r[4], sebab: r[5] }];
    tolak("made-lighter", u.id, `${u.from} became ${u.to} with no line saying who decided, when and why`);
    return [];
  });
}

/** ids the list of ids has ever held as FAIL, where its history is there; a second guard beside the list's own trail */
export function riwayatGagal(dir) {
  try {
    const teks = execFileSync("git", ["-C", dir, "log", "-p", "--no-color", "--format=", "--", "IDS.txt"], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
    return new Set([...teks.matchAll(/^\+([^·\n]+?) · FAIL(?= ·|$)/gm)].map((m) => m[1].trim()));
  } catch { return new Set(); }
}
/** ids the history held and the files no longer do, live or struck */
export function hilang(dahulu, ada, teks) {
  const tercoret = new Set([...teks.matchAll(/^\| *~~([^~|]+)~~ *\|/gm)].map((m) => m[1].trim()));
  return (dahulu ?? []).filter((id) => !ada.has(id) && !tercoret.has(id));
}

export function periksa({ sheet, record, matrix, ledger, garis, sha, reuse, rulings, tes, adaBerkas, unit, disposisi, desain, dahulu, daftarId, pernahGagal, ringan, sepakat, nilai, asli, dokumen }) {
  const refusals = [];
  const tolak = (kind, id, why) => refusals.push({ kind, id, why, utang: UTANG.has(kind) });
  const lines = { dilihat: 0, dibaca: 0, dikenali: 0 };
  const lembar = baca("VERIFICATION-SHEET.md", sheet, tolak, lines), matriks = baca("MATRIX.md", matrix, tolak, lines), rekaman = baca("RECORD.md", record, tolak, lines);
  const daftarDisposisi = baca("DISPOSITIONS.md", disposisi ?? "", tolak, lines);
  const lebihRingan = periksaRingan(ringan, sepakat, { sheet, matrix, nilai, disposisi }, tolak, lines);
  periksaKata([["VERIFICATION-SHEET.md", sheet], ["MATRIX.md", matrix], ["RECORD.md", record], ["DISPOSITIONS.md", disposisi], ["DESIGN-CHECK.md", desain]], sepakat?.kata, dokumen, tolak, lines);
  periksaNilai(nilai, asli, tolak);
  if (lines.dilihat !== lines.dibaca + lines.dikenali) tolak("lines-differ", "lines", "lines seen are not the rows read plus the lines recognised");
  const S = kumpul(lembar), M = kumpul(matriks);
  kumpul([...lembar, ...matriks], tolak);
  const R = new Map();
  for (const t of rekaman) {
    const k = (n) => t.head.indexOf(n);
    for (const r of t.rows) {
      const id = r.sel[0], lama = R.get(id);
      if (lama) tolak("record-twice", id, "a second record line for one id");
      // a second line is refused above, and its statuses are kept beside the first's so that neither hides the other
      R.set(id, {
        evidence: r.sel[k("Evidence")], sha: r.sel[k("Candidate SHA")], reviewer: r.sel[k("Independent reviewer")],
        statuses: new Set([...(lama?.statuses ?? []), ...statusDalam(r.sel[k("Disposition")] ?? "")]), teks: `${lama?.teks ?? ""}${r.teks}`,
        builder: r.sel[k("Built by")], notLooked: r.sel[k("Not looked at")], affected: r.sel[k("Affected")],
      });
    }
  }
  for (const id of BUTIR) if (!S.has(id)) tolak("sheet-missing", id, "a directive item is not in the sheet");

  // an approved source nobody has read in full may hold a requirement the matrix does not: no final GO while one is open
  const sumber = matriks.find((t) => t.jenis === "sumber");
  if (!sumber) tolak("source-table", "sources", "the matrix lists no approved sources");
  for (const r of sumber?.rows ?? []) {
    const k = (n) => r.sel[sumber.head.indexOf(n)];
    // a record that states no requirement (the Chief Architect, 22 Dec) is listed, and need not be read
    if (tanpaCoret(k("Read in full by") ?? "").trim() === "«not a requirement source»") continue;
    if (kosong(k("Read in full by")) || kosong(k("Date"))) tolak("source-open", r.sel[0], "not read in full by a named reader on a date");
  }

  // every finding of the audit ledger has one line saying where it stands and what holds it, or what took it out
  const temuan = temuanLedger(ledger ?? "");
  const daftar = tabel(tampak(garis ?? "")).find((t) => t.head[0] === "Finding");
  for (const [id, xs] of Map.groupBy(daftar?.rows ?? [], (r) => r.sel[0])) if (xs.length > 1) tolak("ledger-twice", id, "a second line for one finding");
  if (!temuan.length || !daftar) tolak("ledger-table", "ledger", "the ledger or the table of its findings is missing");
  else {
    const ada = new Map(daftar.rows.map((r) => [r.sel[0], r.sel]));
    for (const id of temuan) {
      const r = ada.get(id);
      if (!r) tolak("ledger-missing", id, "a ledger finding has no line in the table");
      else if (kosong(r[1]) || kosong(r[2])) tolak("ledger-empty", id, "its line does not say where it stands and what holds it");
    }
  }

  // every ruling and every listed approval leads to a requirement row, or says why it has none
  const nomor = [...(rulings ?? "").matchAll(/^\|[ *]*(\d+[a-z]?)[ *]*\|/gm)].map((m) => m[1]);
  bacaPutusan(rulings ?? "", tolak);
  const t4 = matriks.find((t) => t.jenis === "putusan"), t3 = matriks.find((t) => t.jenis === "persetujuan");
  if (!nomor.length || !t4) tolak("ruling-table", "rulings", "the rulings or the matrix's table of them is missing");
  if (!t3) tolak("ruling-table", "approvals", "the matrix's table of approvals is missing");
  const baris4 = Map.groupBy(t4?.rows ?? [], (r) => r.sel[0].replace(/\*/g, "").trim());
  for (const n of t4 ? nomor : []) {
    const garis4 = baris4.get(n);
    if (!garis4) { tolak("ruling-no-line", `ruling ${n}`, "a ruling has no line in the matrix's table"); continue; }
    if (garis4.length > 1) tolak("ruling-twice", `ruling ${n}`, "a ruling has more than one line in the matrix's table");
    for (const r of garis4) {
      const sebab = tanpaTuju(r.sel.at(-1), M, S);
      if (sebab) tolak("ruling-no-row", `ruling ${n}`, `a ruling leads to no requirement row (${sebab})`);
    }
  }
  for (const r of t3?.rows ?? []) {
    const sebab = tanpaTuju(r.sel.at(-1), M, S);
    if (sebab) tolak("approval-no-row", `approval ${r.sel[0]}, ${r.sel[1]}`, `an approval leads to no requirement row (${sebab})`);
  }
  for (const id of new Set([...S.keys(), ...M.keys()])) {
    const teks = [S.get(id), M.get(id), R.get(id)].map((x) => tanpaCoret(x?.teks ?? "")).join(" ");
    if ([S.get(id), M.get(id)].some((x) => x?.statuses.has("VERIFIED PASS")) && !adaBukti(teks, tes, adaBerkas, sha))
      tolak("met-no-proof", id, "a row says met and names no test or capture (a capture is a PNG; JPG is not accepted as proof)");
  }

  const perlu = new Set([...S.keys(), ...M.keys(), ...BUTIR]);
  for (const id of perlu) {
    const s = S.get(id), m = M.get(id), r = R.get(id);
    for (const [nama, x] of [["sheet", s], ["matrix", m], ["record", r]]) {
      if (!x) continue;
      if (!x.statuses.size) tolak("no-status", id, `${nama}: no status from the allowed list`);
      const belum = [...x.statuses].filter((w) => BELUM_SELESAI.includes(w));
      if (belum.length) tolak("not-final", id, `${nama}: ${belum.join(", ")}`);
    }
    if (!r) { tolak("no-record", id, "no record, so no verdict, evidence or sha"); continue; }
    if (kosong(r.reviewer)) tolak("no-verdict", id, "no reviewer");
    if (kosong(r.evidence)) tolak("no-evidence", id, "no evidence");
    const tulis = tanpaCoret(r.sha ?? "").replace(/[`\s]/g, "");
    if (kosong(tulis)) tolak("no-sha", id, "no candidate sha");
    else if (!(tulis.length >= 7 && sha.startsWith(tulis))) {
      const id2 = (r.evidence ?? "").match(/\bE\d\b/g) ?? [];
      const lulus = [s, m, r].some((x) => x?.statuses.has("VERIFIED PASS"));
      if (!id2.some((e) => PAKAI_ULANG.includes(e) && reuse(e))) tolak(lulus ? "stale-met" : "stale-evidence", id, `evidence at ${tulis}, and no reuse id covers it`);
    }
    const sama = (x) => [...x.statuses].sort().join() === [...r.statuses].sort().join();
    if ((s && !sama(s)) || (m && !sama(m))) tolak("disagree", id, "the sheet or the matrix and the record give different statuses");
  }

  periksaDaftarId(daftarId, statusId(S, M, garis), tolak, pernahGagal);
  const tertutupBaris = [...new Set([...S.keys(), ...M.keys()])].map((id) => {
    const x = [S.get(id), M.get(id), R.get(id)].filter(Boolean);
    return { id, statuses: new Set(x.flatMap((y) => [...y.statuses])), teks: tanpaCoret(x.map((y) => y.teks).join(" ")), pembangun: R.get(id)?.builder, pembaca: R.get(id)?.reviewer, dampak: R.get(id)?.affected };
  });
  // a corrected statement closes on its reading alone, and on nothing else
  const disposisiRalat = new Map(daftarDisposisi.flatMap((t) => t.rows.map((r) => [r.sel[0], tanpaCoret(r.sel[1] ?? "").trim()])));
  const ralat = (id) => PERNYATAAN.includes(id) || disposisiRalat.get(id)?.startsWith("statement corrected");
  for (const x of tertutupBaris) if (ralat(x.id) && TUTUP.some((w) => x.statuses.has(w))) {
    const sebab = x.statuses.has("NOT APPLICABLE") && x.statuses.size === 1 ? ralatSah(x.id, disposisiRalat.get(x.id), x.teks, (n) => S.has(n) || M.has(n)) : "a corrected statement is never «met» nor an exception";
    if (sebab) tolak("statement-unread", x.id, sebab);
  }
  const derajat = new Map(baca("GRADES.md", nilai ?? "", () => {}, { dilihat: 0, dibaca: 0, dikenali: 0 }).flatMap((t) => t.rows.map((r) => [r.sel[0], tanpaCoret(r.sel[1] ?? "").trim()])));
  periksaDasar(tertutupBaris, { dibawa: dibawaOleh(matriks), tes, adaBerkas, sha, tolak, ralat, dokumen, derajat });
  periksaDampak(tertutupBaris, derajat, { tes, adaBerkas, sha, tolak });
  for (const x of tertutupBaris) if (x.statuses.has("VERIFIED PASS"))
    for (const t of tangkapan(x.teks, adaBerkas, sha)) if (!t.sah) tolak("capture-refused", x.id, "a cited capture that is empty, not an image, not there, or of another version");

  const hitung = () => Object.fromEntries([...STATUS, "NO STATUS"].map((w) => [w, 0]));
  const terburuk = (x) => STATUS.find((w) => x.statuses.has(w)) ?? "NO STATUS";
  const counts = Object.fromEntries(Object.keys(PER_BAGIAN).map((p) => [p, hitung()]));
  for (const id of BUTIR) if (S.has(id)) counts[id[0]][terburuk(S.get(id))]++;
  counts.matrix = hitung();
  for (const x of M.values()) counts.matrix[terburuk(x)]++;
  // such a line leads nowhere the checker can follow, so each is named for a person to read
  const tertutup = (r) => tanpaCoret(r.sel.at(-1) ?? "").trim().startsWith(TERTUTUP);
  const dibacaOrang = [...(t4?.rows ?? []).filter(tertutup).map((r) => `ruling ${r.sel[0].replace(/\*/g, "")}`), ...(t3?.rows ?? []).filter(tertutup).map((r) => `approval ${r.sel[0]}, ${r.sel[1]}`)];
  periksaAsal({ matriks, M, S, desain, ledgerTabel: garis, tolak });
  if (dahulu === null) tolak("history", "register", "the history of the register cannot be read, so a removed row would not be seen");
  for (const id of hilang(dahulu, new Set([...M.keys(), ...S.keys()]), `${matrix}\n${sheet}`)) tolak("removed", id, "a row the register held is gone");
  const dispositions = periksaDisposisi(daftarDisposisi, { matriks, M, S, tolak });

  // the unit's own report: its rows, and only those faults of reading that would let a row go unread
  let laporan = null;
  if (unit !== undefined) {
    const milik = refusals.filter((r) => ["line", "lines-differ", "record-twice"].includes(r.kind));
    const hasil = periksaUnit(unit, { matriks, S, M, R, tes, adaBerkas, sha, tolak: (kind, id, why) => milik.push({ kind, id, why }) });
    laporan = { ...hasil, refusals: milik };
  }
  return { refusals, counts, ukuran: { sheet: S.size, matrix: M.size, record: R.size }, garis: lines, dibacaOrang, unit: laporan, dispositions, lebihRingan };
}

const git = (...a) => execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
/** E2 to E4 of the sheet, checked against the candidate; anything git cannot answer does not hold */
function masihBerlaku(sha) {
  const halaman = (c) => git("ls-tree", "-r", "--name-only", c, "src/app").split("\n").filter((f) => f.endsWith("page.tsx")).join();
  const uji = {
    E2: () => halaman("9f94313109167ff363a22b11c22da50a6d8213c5") === halaman(sha),
    E3: () => git("diff", "--name-only", "c332d8f8f", sha, "--", "scripts/dev/periksa-awal.mjs") === "",
    E4: () => git("diff", "--name-only", "b6a7f2a90", sha, "--", "src", "supabase") === "",
  };
  const ingat = {};
  return (e) => { try { return (ingat[e] ??= uji[e]()); } catch { return false; } };
}

/** the files of the commit LIGHTER.md names as last agreed; null when that reading cannot be had */
function bacaSepakat(dir, ringan) {
  const sha = /Last agreed commit: `([0-9a-f]{7,40})`/.exec(ringan ?? "")?.[1];
  if (!sha) return null;
  const f = (n) => execFileSync("git", ["-C", dir, "show", `${sha}:./${n}`], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  try {
    let nilai = "";
    try { nilai = f("GRADES.md"); } catch { /* an agreed reading from before there were grades */ }
    let kata = "";
    try { kata = f("OWNER-WORDS.md"); } catch { /* an agreed reading from before the file of the owner's words */ }
    return { sheet: f("VERIFICATION-SHEET.md"), matrix: f("MATRIX.md"), disposisi: f("DISPOSITIONS.md"), nilai, kata };
  } catch { return null; }
}

/** the first argument a program does not know, or a value that is missing; an option is never ignored */
export function opsiAsing(argv, bernilai, bendera = []) {
  for (let i = 0; i < argv.length; i++) {
    if (bendera.includes(argv[i])) continue;
    if (bernilai.includes(argv[i]) && i + 1 < argv.length && !argv[i + 1].startsWith("--")) { i++; continue; }
    return argv[i];
  }
}
export const OPSI_REKAM = ["--sha", "--dir", "--captures", "--ledger", "--rulings", "--manifest", "--history"];

/** the register and what it is held against, as both programs read it */
export function muat(argv, akarRekam = ".") {
  const arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
  const sha = arg("--sha", ""), dir = arg("--dir", "docs/closure-4.1");
  const f = (n) => readFileSync(join(dir, n), "utf8");
  const akar = arg("--captures", akarRekam);
  const ada = (n) => { try { return f(n); } catch { return undefined; } };
  const ringan = ada("LIGHTER.md");
  return {
    sheet: f("VERIFICATION-SHEET.md"), record: f("RECORD.md"), matrix: f("MATRIX.md"), garis: f("LEDGER-TABLE.md"), disposisi: f("DISPOSITIONS.md"), desain: f("DESIGN-CHECK.md"), daftarId: f("IDS.txt"),
    ledger: readFileSync(arg("--ledger", "docs/post-4.1/AUDIT-79-LEDGER.md"), "utf8"), rulings: readFileSync(arg("--rulings", "docs/completion-4.1/OWNER-RULINGS-4.1.md"), "utf8"),
    tes: new Set(JSON.parse(readFileSync(arg("--manifest", "selftest/manifest.json"), "utf8")).tests.map((t) => t.id)),
    dahulu: riwayatId(arg("--history", dir)), pernahGagal: riwayatGagal(arg("--history", dir)),
    sha, adaBerkas: (p) => gambar(join(akar, p)), reuse: masihBerlaku(sha),
    ringan, sepakat: bacaSepakat(dir, ringan), nilai: f("GRADES.md"), asli: bacaNilaiAsli(dir, f("GRADES.md")),
    dokumen: (p) => { try { return p.includes("..") ? null : readFileSync(join(akar, p), "utf8"); } catch { return null; } },
  };
}

function utama(argv) {
  const arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
  const sha = arg("--sha", "");
  const asing = opsiAsing(argv, [...OPSI_REKAM, "--unit"], ["--all", "--claims", "--closure"]);
  if (asing !== undefined) { console.error(`COULD NOT READ: an option it does not know, or without its value: ${asing}`); return 2; }
  let masuk;
  try {
    if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("--sha needs the candidate's full 40 characters");
    masuk = muat(argv);
  } catch (e) { console.error(`COULD NOT READ: ${e.message}`); return 2; }
  const berkasUnit = arg("--unit", "");
  let daftar;
  if (argv.includes("--unit")) {
    try { daftar = readFileSync(berkasUnit, "utf8"); } catch (e) { console.error(`COULD NOT READ: ${e.message}`); return 2; }
  }
  const { refusals, counts, ukuran, garis, dibacaOrang, unit, dispositions } = periksa({ ...masuk, unit: daftar });
  if (!ukuran.sheet || !ukuran.matrix || !ukuran.record) { console.error(`COULD NOT READ: a file holds no table it knows (${JSON.stringify(ukuran)})`); return 2; }

  if (unit) {
    console.log(`UNIT ${berkasUnit} at ${sha}: ${unit.ids} rows taken, ${unit.leftOut.length} left out by name`);
    for (const [id, why] of unit.leftOut) console.log(`  left out: ${id} · ${why}`);
    tampilkan(unit.refusals, argv.includes("--all"));
    console.log(`NOT LOOKED AT (${unit.belumDilihat.length} of ${unit.ids} rows say)`);
    for (const x of unit.belumDilihat) console.log(`  ${x}`);
    console.log(unit.refusals.length ? `\nREFUSED: this unit is not to be reported as read (${unit.refusals.length} refusals)` : "\nEVERY ROW HAS its proof, its reader and its «not looked at». Whether they are true a person judges.");
    return unit.refusals.length ? 1 : 0;
  }

  const kolom = ["VERIFIED PASS", "FAIL", "UNVERIFIED", "EXCEPTION PROPOSED", "EXCEPTION ACCEPTED", "NOT APPLICABLE", "NO STATUS"];
  console.log(`DASHBOARD for ${sha}\n| Area | ${kolom.join(" | ")} |\n|---|${kolom.map(() => "---").join("|")}|`);
  const nama = { A: "Requirements reconciliation", B: "Educational correctness", C: "Assessment continuity", D: "Security and privacy", E: "Human journeys", F: "Design Grammar", G: "Test integrity", H: "Engineering infrastructure", I: "Environment and release state", J: "Knowledge base", K: "Retrospective", L: "Acceptance and handover", matrix: "Matrix requirement rows" };
  for (const [p, c] of Object.entries(counts)) console.log(`| ${nama[p]} | ${kolom.map((k) => c[k]).join(" | ")} |`);

  console.log(`\nIDENTIFIED ISSUES: ${dispositions.issues} · ${Object.entries(dispositions.jumlah).map(([n, x]) => `${n} ${x}`).join(" · ")}`);
  console.log(`\nTABLE LINES: ${garis.dilihat} seen ${garis.dilihat === garis.dibaca + garis.dikenali ? "=" : "≠"} ${garis.dibaca} rows read + ${garis.dikenali} lines recognised`);
  console.log("\nSTILL TO BE READ BY A PERSON: rulings led to an unrelated row; «after 4.1, but …» and «replaced by nothing …»; rows that say no test covers them but name other tests; lines that say only «Status is held in the restricted repository»; what a quoted decision says (a refusal or a proposal quoted beside a date passes).");
  console.log(`  those lines: ${dibacaOrang.join("; ") || "none"}`);
  console.log("A capture is checked for being an image of this version; whether it shows the right screen stays a reader’s work.");
  const klaim = argv.includes("--claims"), kena = klaim ? refusals.filter((r) => !r.utang) : refusals;
  if (!kena.length) { console.log(klaim ? "\nCLAIMS: nothing claimed falsely or without support. This says nothing about what is still owed." : "\nCOMPLETE: nothing refused."); return 0; }
  console.log(klaim ? `\nREFUSED: claimed falsely or without support (${kena.length})` : `\nREFUSED: the record is not complete (${kena.length} refusals)`);
  tampilkan(kena, klaim || argv.includes("--all"));
  return 1;
}
function tampilkan(refusals, semua) {
  for (const [kind, xs] of Map.groupBy(refusals, (r) => r.kind)) {
    console.log(`  ${kind}: ${xs.length} · ${xs[0].why}`);
    console.log(`    ${(semua ? xs : xs.slice(0, 12)).map((x) => x.id).join(", ")}${!semua && xs.length > 12 ? ", …" : ""}`);
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exitCode = utama(process.argv.slice(2));
