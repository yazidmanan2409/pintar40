// Planted faults for periksa-sha.mjs: a sha with every check and both journeys parts green passes; each fault is named.
// Run: node --test scripts/closure/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { nilai } from "./periksa-sha.mjs";

const SHA = "a".repeat(40), LAIN = "b".repeat(40);
const log = (sha, extra, plant = "none") => [`Z   RELEASE_SHA: ${sha}`, `Z   AUDIT_PLANT: ${plant}`, ...extra].join("\n");
const A = (o = {}) => ({ name: "A · every role's screens", status: "completed", conclusion: "success", log: log(SHA, ["Z 13/13 PASS", "Z 8/8 PASS"]), ...o });
const B = (o = {}) => ({ name: "B · from an empty database", status: "completed", conclusion: "success", log: log(SHA, ['Z ##[notice]{"PASS":88}']), ...o });
const jalan = (jobs, o = {}) => ({ id: 1, status: "completed", conclusion: "success", jobs, ...o });
const cek = (o = {}) => ({ name: "verdict", status: "completed", conclusion: "success", ...o });
const tolak = ({ checks = [cek()], runs = [jalan([A(), B()])] } = {}) => nilai({ sha: SHA, checks, runs }).join("\n");

test("control: every check and both parts green on the sha", () => assert.equal(tolak(), ""));
test("no check at all", () => assert.match(tolak({ checks: [] }), /no check/));
test("a check still going", () => assert.match(tolak({ checks: [cek(), cek({ name: "suite", status: "in_progress", conclusion: null })] }), /suite.*in_progress/));
test("a red check", () => assert.match(tolak({ checks: [cek({ name: "suite", conclusion: "failure" })] }), /suite.*failure/));
test("a skipped check is not a successful one", () => assert.match(tolak({ checks: [cek(), cek({ name: "watch", conclusion: "skipped" })] }), /watch.*skipped/));
test("no journeys run for the sha", () => assert.match(tolak({ runs: [] }), /no journeys run/));
test("a part is missing", () => assert.match(tolak({ runs: [jalan([A()])] }), /part B is missing/));
test("a part on another sha", () => assert.match(tolak({ runs: [jalan([A(), B({ log: log(LAIN, ['Z ##[notice]{"PASS":88}']) })])] }), /part B audited/));
test("a run that audited only another sha is not this sha's run", () =>
  assert.match(tolak({ runs: [jalan([A({ log: log(LAIN, ["Z 1/1 PASS"]) }), B({ log: log(LAIN, ['Z ##[notice]{"PASS":1}']) })])] }), /no journeys run/));
test("the run is still going", () =>
  assert.match(tolak({ runs: [jalan([A(), B({ status: "in_progress", conclusion: null, log: null })], { status: "in_progress", conclusion: null })] }), /still going|not concluded/));
test("a newer run that cannot be read is not stepped over", () =>
  assert.match(tolak({ runs: [jalan([B({ status: "in_progress", log: null })], { id: 2, status: "in_progress", conclusion: null }), jalan([A(), B()])] }), /newer journeys run 2/));
test("a newer run of another sha is stepped over", () =>
  assert.equal(tolak({ runs: [jalan([A({ log: log(LAIN, []) })], { id: 2 }), jalan([A(), B()])] }), ""));
test("the newest run of the sha is red, an older one green", () =>
  assert.match(tolak({ runs: [jalan([A(), B({ conclusion: "failure" })], { id: 2, conclusion: "failure" }), jalan([A(), B()])] }), /failure/));
test("a FAIL in the tally", () => assert.match(tolak({ runs: [jalan([A(), B({ log: log(SHA, ['Z ##[notice]{"PASS":87,"FAIL":1}']) })])] }), /FAIL 1/));
test("a BLOCKED in the tally", () => assert.match(tolak({ runs: [jalan([A(), B({ log: log(SHA, ['Z ##[notice]{"PASS":87,"BLOCKED":2}']) })])] }), /BLOCKED 2/));
test("part B with no tally", () => assert.match(tolak({ runs: [jalan([A(), B({ log: log(SHA, []) })])] }), /part B shows no tally/));
test("part A short of a count", () => assert.match(tolak({ runs: [jalan([A({ log: log(SHA, ["Z 12/13 PASS"]) }), B()])] }), /12\/13/));
test("part A with no count", () => assert.match(tolak({ runs: [jalan([A({ log: log(SHA, []) }), B()])] }), /part A shows no count/));
test("a planted run is not evidence", () => assert.match(tolak({ runs: [jalan([A({ log: log(SHA, ["Z 1/1 PASS"], "crawl") }), B()])] }), /planted/));

// each of these isolates one refusal: everything else in the case is green
test("parts green but the run itself not concluded", () =>
  assert.match(tolak({ runs: [jalan([A(), B()], { status: "in_progress", conclusion: null })] }), /run 1: not concluded/));
test("parts green but the run itself not successful", () =>
  assert.match(tolak({ runs: [jalan([A(), B()], { conclusion: "cancelled" })] }), /run 1: cancelled/));
test("one part not concluded", () => assert.match(tolak({ runs: [jalan([A(), B({ status: "queued", conclusion: null })])] }), /part B: not concluded, queued/));
test("one part red with a clean log", () => assert.match(tolak({ runs: [jalan([A({ conclusion: "failure" }), B()])] }), /part A: failure/));
test("an error line in a green part", () => assert.match(tolak({ runs: [jalan([A({ log: log(SHA, ["Z 1/1 PASS", "Z ##[error]x"]) }), B()])] }), /part A logged an error/));

// the one named exception (the Chief Architect, 22 Dec): the production watch, skipped by its own condition
const WATCH = { name: "production, from outside, read only", workflow: ".github/workflows/production-watch.yml", conclusion: "skipped" };
const dengan = (c) => { const catatan = []; const salah = nilai({ sha: SHA, checks: [cek(), cek(c)], runs: [jalan([A(), B()])], catatan }); return { salah: salah.join("\n"), catatan: catatan.join("\n") }; };

test("the skipped production watch passes, and is printed", () => {
  const r = dengan(WATCH);
  assert.equal(r.salah, "");
  assert.match(r.catatan, /not run: production watch is off/);
});
test("another skipped name still refuses", () => assert.match(dengan({ ...WATCH, name: "watch" }).salah, /watch.*skipped/));
test("the watch name with a failure still refuses", () => assert.match(dengan({ ...WATCH, conclusion: "failure" }).salah, /read only.*failure/));
test("the watch name from another workflow still refuses", () => assert.match(dengan({ ...WATCH, workflow: ".github/workflows/ci.yml" }).salah, /skipped/));
test("the watch name still going still refuses", () => assert.match(dengan({ ...WATCH, status: "in_progress", conclusion: null }).salah, /in_progress/));
