// The record of one E journey (closure directive, section E): start, role, each action with its expected and observed
// result, captures, script and SHA. Every step says who made it: the product, the operator or a fixture.
// A run on a SHA that is not the final candidate is preparation and carries no verdict.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { OUT, BAHASA, PERAMBAN } from "./bantu.mjs";
import { ukur } from "./ukur.mjs";

export function rekam(id, { judul, mulai, peran, akhir, skrip }, lebar) {
  const dir = join(OUT, id, `${BAHASA}-${lebar}`);
  mkdirSync(dir, { recursive: true });
  const langkah = [];
  let n = 0;
  async function langkahnya({ oleh = "product", aksi, harap, teramati, cocok = null, p = null }) {
    let tangkapan = "";
    if (p) {
      tangkapan = `${String(++n).padStart(2, "0")}.png`;
      await p.screenshot({ path: join(dir, tangkapan), fullPage: true });
    }
    const halaman = p ? new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>") : "";
    const b = { oleh, aksi, harap, teramati: String(teramati), cocok, tangkapan, halaman };
    // AUDIT_UKUR=1 (E20): every captured screen is also measured; a finding is printed and kept with the step
    if (p && process.env.AUDIT_UKUR) { const u = await ukur(p).catch((e) => ({ gagal: String(e.message).slice(0, 120) })); console.log(u.gagal ? `NOT MEASURED ${lebar} [${halaman}] step ${n}: ${u.gagal}` : `MEASURED ${lebar} [${halaman}] step ${n}`); if (u.gagal) { b.teramati = `[NOT MEASURED: ${u.gagal}] ${b.teramati}`; } else if ((u.lebih > 1 || u.jumlah || u.terpotong.length)) { b.ukur = `sideways ${u.lebih}px; text over text ${u.jumlah}: ${u.tumpuk.join(" / ")}; cut: ${u.terpotong.join(" / ")}`; b.teramati = `[LAYOUT ${b.ukur}] ${b.teramati}`; console.log(`LAYOUT ${lebar} [${halaman}] step ${n}: ${b.ukur}`); } }
    langkah.push(b);
    console.log(`${cocok === false ? "DIFFERS" : cocok === true ? "matches" : "NOT JUDGED"} [${oleh}] ${aksi} :: ${b.teramati.slice(0, 500)}`);
    tulis();
  }
  function tulis(berhenti = "") {
    const sel = (s) => String(s).replace(/\|/g, "\\|").replace(/\s+/g, " ");
    const beda = langkah.filter((l) => l.cocok === false).length;
    const belum = langkah.filter((l) => l.cocok !== true && l.cocok !== false).length;
    // a step is judged only when its expected result was written before the run and compared
    const boleh = !beda && !belum && !berhenti;
    const isi = [
      `# ${id}: ${judul} (${BAHASA}, ${lebar} px)`,
      "",
      `- Start: ${mulai}`,
      `- Roles: ${peran}`,
      `- Expected end: ${akhir}`,
      `- Script: audit/perjalanan/${skrip}`,
      `- Browser: ${PERAMBAN === "chromium" ? "Chromium" : PERAMBAN}`,
      `- SHA: ${process.env.AUDIT_SHA ?? "not given"}`,
      `- Verdict: none. Preparation run; the SHA is not the final candidate.`,
      `- Steps that differ from what was expected: ${beda}`,
      `- Steps NOT JUDGED: ${belum}`,
      `- Can this run be a pass: ${boleh ? "every step compared and matching" : "no"}`,
      berhenti ? `- The walk stopped: ${sel(berhenti)}` : "",
      "",
      "| # | By | Action | Expected | Observed | Same? | Capture |",
      "|---|---|---|---|---|---|---|",
      ...langkah.map((l, i) => `| ${i + 1} | ${l.oleh} | ${sel(l.aksi)} | ${sel(l.harap)} | ${sel(l.teramati).slice(0, 600)} | ${l.cocok === true ? "yes" : l.cocok === false ? "**no**" : "NOT JUDGED"} | ${l.tangkapan} |`),
      "",
    ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
    writeFileSync(join(dir, "record.md"), isi);
  }
  return { langkah: langkahnya, tulis, dir };
}
