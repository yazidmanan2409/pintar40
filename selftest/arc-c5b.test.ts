/**
 * AR-79 · AR-C row 5b (C-R5-1, Medium; Sharon APPROVED with D5B-1 and D5B-2; Daisy's words): A UJI PENGUASAAN THE
 * RECORD DOES NOT COUNT SAYS SO, AND NOTHING ELSE. Found by the row 5 probe: a sitting set aside by an integrity review
 * (L-134) still read «Belum lulus.» with a «Baca lagi» list on the learner's result page.
 *
 *   ARC-C5B1  the learner's session_outcome on a Uji Penguasaan, executed against the migrations as the learner, each
 *             case rolled back: an official sitting reads as before plus keadaan 'RESMI'; the same sitting set aside
 *             (an integrity review's override, sesi_disisihkan_bagi_saya) reads EXACTLY {diagnostik:false,
 *             keadaan:'TIDAK_DIHITUNG', percobaan_ke}; a sitting outside official_sessions (its own class SYNTHETIC in
 *             a real tenant) reads EXACTLY {diagnostik:false, keadaan:'TANPA_HASIL_RESMI', percobaan_ke} (D5B-2: no
 *             verdict, mark, figure or list rides on either). The set-aside is asked FIRST. Sharon's ruling (a) (21:13Z):
 *             the same SYNTHETIC sitting in a school declared is_synthetic (read from institutions, for the sitting's own
 *             school) keeps its verdict (RESMI). The branch sits after the
 *             Pemetaan Awal's own return (Q1: the Pemetaan Awal is not in 5b). Three plants on the function body,
 *             each caught: the set-aside question removed, a verdict key added to a new state, the is_synthetic clause
 *             dropped.
 *   ARC-C5B2  the words and D5B-1, read and executed: Daisy's four hasil.* keys and the two siklus.putusan.* words
 *             (the heading reused), in ID and EN, clear of kata-terlarang v3.3; ketuntasan() null and putusan() the
 *             state for both new states, whatever else the object carries; bacaLagiHasil empty for both; the «beside a
 *             certifying result» flag on the chapter page and /peta is `bersertifikasi === true && keadaan === "RESMI"`
 *             (Daisy); a sweep of src finds no `lulus === false` or `!x.lulus` without the state asked beside it, and
 *             its plant is caught.
 *   ARC-C5B3  the pages, read and rendered: the result page answers a new state before it asks for a review or draws
 *             a verdict (HasilTanpaPutusan: the heading, its meaning, «Kesempatan ke-{n}» alone, no count, no retake
 *             line); Hasil Belajar answers it before its review read and its row says the heading with no figure;
 *             the home and «Apa berikutnya» say it through putusan() (siklus.putusan.<state>).
 *   (ARC-C506 (b) and (c), RESTATED, see the same states on the running app: selftest/arc-c5-app.test.ts.)
 */
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { t, type HleEvent } from "../src/lib/hle";

const SISWA = "peraga-siswa@evaluasi.pintar.test";
const BAB = "src/app/belajar/[tugas]/page.tsx";
const PETA = "src/app/belajar/[tugas]/peta/page.tsx";
const HASIL = "src/app/belajar/[tugas]/hasil/page.tsx";
const HB = "src/lib/hasil-belajar.ts";

/** The source without comments, so a word in a comment proves nothing. */
const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** Runs a script in a child (tsx), from the repository root; its stdout is JSON. */
function anak(repoRoot: string, skrip: string): { ok: boolean; out: unknown; err: string } {
  const r = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `(async () => { ${skrip} })().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
    { cwd: repoRoot, encoding: "utf8" });
  let out: unknown = null;
  try { out = JSON.parse(r.stdout); } catch { /* reported by ok */ }
  return { ok: r.status === 0 && out !== null, out, err: (r.stderr || "").split("\n").slice(0, 3).join(" ") };
}

/**
 * D5B-1: every `lulus === false` or `!x.lulus` in a source must have the state asked beside it (keadaan or
 * hasilTanpaPutusan on the same line or one of the four before it). Returns the lines that do not.
 */
export function lulusTanpaKeadaan(src: string): string[] {
  const baris = kode(src).split("\n");
  const salah: string[] = [];
  baris.forEach((b, i) => {
    if (!/\blulus\s*===\s*false\b|!\s*[\w?.]*\.lulus\b/.test(b)) return;
    const sekitar = baris.slice(Math.max(0, i - 4), i + 1).join("\n");
    if (!/\bkeadaan\b|hasilTanpaPutusan/.test(sekitar)) salah.push(b.trim().slice(0, 140));
  });
  return salah;
}

function berkasSrc(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) berkasSrc(p, out);
    else if (/\.(ts|tsx)$/.test(n)) out.push(p);
  }
  return out;
}

const KUNCI_STATE = ["diagnostik", "keadaan", "percobaan_ke"];

export const arcC5bTests: SelfTest[] = [
  {
    id: "ARC-C5B1",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const sesi = `(select s.id from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
        join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST'
        order by s.finalized_at desc limit 1)`;
      const ke = psql(`select coalesce(percobaan_ke::text, 'null') from public.assessment_sessions where id = ${sesi}`);
      const ubah: Record<string, string> = {
        resmi: "",
        disisihkan: `insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
          select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C5B1 disisihkan (uji)', s.person_id from public.assessment_sessions s where s.id = ${sesi};`,
        tidak_resmi: `update public.assessment_sessions set evidence_class = 'SYNTHETIC' where id = ${sesi};`,
        // Sharon's ruling (a), 21:13Z: a school synthetic by declaration keeps its verdicts (non-official by declaration,
        // never issues): the same sitting, SYNTHETIC, in its school declared is_synthetic
        sekolah_sintetis: `update public.assessment_sessions set evidence_class = 'SYNTHETIC' where id = ${sesi};
          update public.institutions set is_synthetic = true, is_official_bootstrap = false, official_evidence_purpose = null where id = (select institution_id from public.assessment_sessions where id = ${sesi});`,
      };
      /** session_outcome as the learner, after `ubah` (and an optional planted body), all rolled back */
      const baca = (kasus: string, tanam = ""): Record<string, unknown> | string => {
        try {
          const out = psql(`begin;
${tanam}
set local session_replication_role = replica;
${ubah[kasus]}
set local session_replication_role = origin;
create temp table t_s on commit drop as select ${sesi} as id;
grant select on t_s to authenticated;
select selftest.as_user(${lit(SISWA)});
select 'OUT|' || public.session_outcome((select id from t_s))::text;
rollback;`);
          const m = /^OUT\|(.*)$/m.exec(out);
          return m ? JSON.parse(m[1]) as Record<string, unknown> : `no outcome: ${out.slice(0, 160)}`;
        } catch (e) { return `!! ${String((e as Error).message).slice(0, 200)}`; }
      };
      const tepat = (o: Record<string, unknown> | string, keadaan: string): string[] => {
        if (typeof o === "string") return [o];
        const salah: string[] = [];
        const kunci = Object.keys(o).sort();
        if (JSON.stringify(kunci) !== JSON.stringify(KUNCI_STATE)) salah.push(`keys ${JSON.stringify(kunci)} (D5B-2: exactly ${JSON.stringify(KUNCI_STATE)})`);
        if (o.diagnostik !== false) salah.push(`diagnostik ${JSON.stringify(o.diagnostik)}`);
        if (o.keadaan !== keadaan) salah.push(`keadaan ${JSON.stringify(o.keadaan)} (expected ${keadaan})`);
        if (String(o.percobaan_ke ?? "null") !== ke) salah.push(`percobaan_ke ${JSON.stringify(o.percobaan_ke)} (the sitting's ${ke})`);
        return salah;
      };
      const lihat: string[] = [];

      const resmi = baca("resmi");
      lihat.push(`official: ${typeof resmi === "string" ? resmi : `keadaan ${JSON.stringify(resmi.keadaan)}, lulus ${JSON.stringify(resmi.lulus)}`}`);
      c.expect(typeof resmi !== "string" && resmi.keadaan === "RESMI" && "lulus" in resmi && "ambang" in resmi && resmi.diagnostik === false,
        `an official Uji Penguasaan does not read as before plus keadaan 'RESMI': ${JSON.stringify(resmi).slice(0, 240)}`);

      const sisih = baca("disisihkan");
      lihat.push(`set aside: ${JSON.stringify(sisih).slice(0, 120)}`);
      const sSalah = tepat(sisih, "TIDAK_DIHITUNG");
      c.expect(sSalah.length === 0, `L-134: the sitting set aside by an integrity review does not read TIDAK_DIHITUNG alone: ${sSalah.join("; ")}`);

      const tr = baca("tidak_resmi");
      lihat.push(`not official: ${JSON.stringify(tr).slice(0, 120)}`);
      const tSalah = tepat(tr, "TANPA_HASIL_RESMI");
      c.expect(tSalah.length === 0, `a sitting outside official_sessions does not read TANPA_HASIL_RESMI alone: ${tSalah.join("; ")}`);

      const sint = baca("sekolah_sintetis");
      lihat.push(`synthetic school: ${typeof sint === "string" ? sint : `keadaan ${JSON.stringify(sint.keadaan)}, lulus ${JSON.stringify(sint.lulus)}`}`);
      const sintBenar = (o: Record<string, unknown> | string) => typeof o !== "string" && o.keadaan === "RESMI" && "lulus" in o && "ambang" in o && o.diagnostik === false;
      c.expect(sintBenar(sint), `ruling (a): a sitting in a school synthetic by declaration does not keep its verdict (RESMI): ${JSON.stringify(sint).slice(0, 240)}`);

      // the body: the set-aside asked before the official boundary, both after the Pemetaan Awal's own return (Q1)
      const def = psql(`select pg_get_functiondef('public.session_outcome(uuid)'::regprocedure)`);
      const iPra = def.indexOf("v_s.mode = 'PRE_TEST'");
      const iSisih = def.indexOf("sesi_disisihkan_bagi_saya(p_session)");
      const iResmi = def.indexOf("official_sessions");
      c.expect(iPra > 0 && iSisih > iPra && iResmi > iSisih,
        `the body does not ask, in order, the Pemetaan Awal's return (${iPra}), the set-aside (${iSisih}), then official_sessions (${iResmi})`);

      // plant 1: the set-aside question removed; the set-aside case must then fail the same check
      const tanpaSisih = def.replace("public.sesi_disisihkan_bagi_saya(p_session)", "false");
      if (c.expect(tanpaSisih !== def, "plant 1 could not be made (no set-aside question in the body)")) {
        const p = tepat(baca("disisihkan", `${tanpaSisih};`), "TIDAK_DIHITUNG");
        c.expect(p.length > 0, "plant 1: with the set-aside question removed the check still passes (it proves nothing)");
        lihat.push(`plant 1 caught: ${p.join("; ").slice(0, 80)}`);
      }
      // plant 2: a verdict added to a new state; the exact key set must catch it
      const denganLulus = def.replace("'keadaan', 'TIDAK_DIHITUNG',", "'keadaan', 'TIDAK_DIHITUNG', 'lulus', false,");
      if (c.expect(denganLulus !== def, "plant 2 could not be made (no TIDAK_DIHITUNG state in the body)")) {
        const p = tepat(baca("disisihkan", `${denganLulus};`), "TIDAK_DIHITUNG");
        c.expect(p.length > 0, "plant 2: a verdict key on TIDAK_DIHITUNG passes the exact key set");
        lihat.push(`plant 2 caught: ${p.join("; ").slice(0, 80)}`);
      }
      // plant 3 (Sharon's condition 2): the is_synthetic clause dropped; the synthetic school must then lose its verdict
      const tanpaSintetis = def.replace(/\s*and not \(select i\.is_synthetic from public\.institutions i where i\.id = v_s\.institution_id\)/, "");
      if (c.expect(tanpaSintetis !== def, "plant 3 could not be made (no is_synthetic clause read from institutions for the sitting's own school)")) {
        const p = baca("sekolah_sintetis", `${tanpaSintetis};`);
        c.expect(!sintBenar(p), "plant 3: with the is_synthetic clause dropped the synthetic school still reads RESMI (the check proves nothing)");
        lihat.push(`plant 3 caught: ${typeof p === "string" ? p.slice(0, 60) : `keadaan ${JSON.stringify(p.keadaan)}`}`);
      }
      return c.verdict(`session_outcome as the learner on her own Uji Penguasaan, each case rolled back (${lihat.join("; ")})`);
    },
  },
  {
    id: "ARC-C5B2",
    run: async (ctx) => {
      const c = new Checks();
      const kata = (k: string, l: "id" | "en") => t(k as HleEvent, "learner", { locale: l });
      const daisy: Array<[string, string, string]> = [
        ["hasil.tidak_dihitung", "Tidak dapat dihitung", "Can't be counted"],
        ["hasil.tidak_dihitung_arti", "Kesempatan ini tidak dihitung sebagai hasil. Tanyakan langkah berikutnya kepada guru Anda.", "This attempt isn't counted as a result. Ask your teacher what comes next."],
        ["hasil.tanpa_hasil_resmi", "Tidak ada hasil resmi", "No official result"],
        ["hasil.tanpa_hasil_resmi_arti", "Kesempatan ini bukan pengerjaan resmi, jadi tidak ada hasil yang dicatat untuk bab ini.", "This was not an official sitting, so no result is recorded for this chapter."],
        ["siklus.putusan.TIDAK_DIHITUNG", "Tidak dapat dihitung", "Can't be counted"],
        ["siklus.putusan.TANPA_HASIL_RESMI", "Tidak ada hasil resmi", "No official result"],
      ];
      for (const [k, id, en] of daisy) {
        c.expect(kata(k, "id") === id && kata(k, "en") === en, `${k} is not in Daisy's words: «${kata(k, "id")}» / «${kata(k, "en")}»`);
      }
      const kt = JSON.parse(readFileSync(join(ctx.repoRoot, "selftest/kata-terlarang.json"), "utf8")) as { versi: string };
      c.expect(kt.versi === "3.3", `selftest/kata-terlarang.json is v${kt.versi}, not Daisy's v3.3 (which allows the two new headings)`);

      // ketuntasan, putusan and bacaLagiHasil, executed on both new states (with a stray verdict too: the state wins)
      const r = anak(ctx.repoRoot, `const s = await import("file://" + process.cwd() + "/src/lib/siklus.ts");
        const sb = await import("file://" + process.cwd() + "/src/lib/saran-bab.ts");
        const out = {};
        for (const k of ["TIDAK_DIHITUNG", "TANPA_HASIL_RESMI"]) {
          const o = { diagnostik: false, keadaan: k, percobaan_ke: 1 };
          const liar = { ...o, lulus: false, bersertifikasi: true, tujuan_ulang: ["X1"], per_domain: { X1: {} }, ambang: 0.6, penguasaan: 0.2, ringkasan: {} };
          out[k] = [s.ketuntasan(o), s.ketuntasan(liar), s.putusan(o), s.putusan(liar), sb.bacaLagiHasil(liar, [{ kode: "X1", pernyataan: "x", pelajaran: "p" }], []).length,
                    typeof s.hasilTanpaPutusan === "function" ? s.hasilTanpaPutusan(o) : "no hasilTanpaPutusan"];
        }
        out.RESMI = typeof s.hasilTanpaPutusan === "function" ? s.hasilTanpaPutusan({ diagnostik: false, keadaan: "RESMI", lulus: false }) : "no hasilTanpaPutusan";
        process.stdout.write(JSON.stringify(out));`);
      if (c.expect(r.ok, `siklus.ts / saran-bab.ts could not be executed: ${r.err}`)) {
        const o = r.out as Record<string, unknown[]>;
        for (const k of ["TIDAK_DIHITUNG", "TANPA_HASIL_RESMI"]) {
          c.expect(JSON.stringify(o[k]) === JSON.stringify([null, null, k, k, 0, true]),
            `${k}: [ketuntasan, ketuntasan with a stray verdict, putusan, putusan with a stray verdict, bacaLagiHasil length, hasilTanpaPutusan] = ${JSON.stringify(o[k])} (expected [null,null,"${k}","${k}",0,true])`);
        }
        c.expect(JSON.stringify(o.RESMI) === "false", `hasilTanpaPutusan on an official result is ${JSON.stringify(o.RESMI)}, not false`);
      }

      // Daisy: the «beside a certifying result» flag asks the state explicitly, on both pages
      for (const f of [BAB, PETA]) {
        const k = kode(readFileSync(join(ctx.repoRoot, f), "utf8"));
        c.expect(/disampingSertifikasi=\{hasilUji\?\.bersertifikasi === true && hasilUji\?\.keadaan === "RESMI"\}/.test(k),
          `${f}: the Pemetaan Awal block's «beside» flag is not hasilUji?.bersertifikasi === true && hasilUji?.keadaan === "RESMI"`);
      }

      // D5B-1: no verdict read as «not passed» without the state asked beside it, anywhere in src; and its plant
      const salah: string[] = [];
      for (const f of berkasSrc(join(ctx.repoRoot, "src"))) {
        for (const b of lulusTanpaKeadaan(readFileSync(f, "utf8"))) salah.push(`${f.slice(ctx.repoRoot.length + 1)}: ${b}`);
      }
      c.expect(salah.length === 0, `D5B-1: a «not passed» read without the state beside it: ${salah.join(" | ")}`);
      const tanam = lulusTanpaKeadaan(`export function x(o) {\n  const a = 1;\n  if (o.lulus === false) return "BELUM";\n  return !o.lulus;\n}\n`);
      c.expect(tanam.length === 2, `D5B-1 plant: the sweep finds ${tanam.length} of 2 planted reads`);
      return c.verdict(`Daisy's six words, kata-terlarang v3.3, both states executed through ketuntasan, putusan and bacaLagiHasil, the «beside» flag on both pages, and the D5B-1 sweep over src (plant caught)`);
    },
  },
  {
    id: "ARC-C5B3",
    run: async (ctx) => {
      const c = new Checks();
      const kata = (k: string) => t(k as HleEvent, "learner", { locale: "id" });
      // the result page: the state answered before the review is asked for or a verdict drawn
      const hasil = kode(readFileSync(join(ctx.repoRoot, HASIL), "utf8"));
      const iOut = hasil.indexOf("const outcome = await engine.outcome(db, state.post_in_force)");
      const iTanpa = hasil.indexOf("if (hasilTanpaPutusan(outcome))");
      const iReview = hasil.indexOf("engine.review(");
      c.expect(iOut > 0 && iTanpa > iOut && iReview > iTanpa,
        `the result page does not answer a state without a verdict between its outcome read (${iOut}) and its review read (${iReview}): at ${iTanpa}`);
      const cabang = iTanpa > 0 ? hasil.slice(iTanpa, hasil.indexOf("\n  }\n", iTanpa)) : "";
      c.expect(/<HasilTanpaPutusan\b/.test(cabang) && !/HasilBersertifikasi|hasil\.target|ulang_disetujui|ulang_berjalan|siklus\.tepat_dari/.test(cabang),
        "the result page's early branch does not draw HasilTanpaPutusan alone (no verdict, count or retake line)");

      // HasilTanpaPutusan, rendered: the heading, its meaning, «Kesempatan ke-{n}» alone
      const r = anak(ctx.repoRoot, `const H = await import("file://" + process.cwd() + "/src/components/siklus/HasilTanpaPutusan.tsx");
        const { createElement: h } = await import("react");
        const { renderToStaticMarkup: r } = await import("react-dom/server");
        const C = H.default?.default ?? H.default;
        process.stdout.write(JSON.stringify({
          td: r(h(C, { keadaan: "TIDAK_DIHITUNG", percobaanKe: 2, locale: "id" })),
          tr: r(h(C, { keadaan: "TANPA_HASIL_RESMI", percobaanKe: 1, locale: "id" })),
          tanpaKe: r(h(C, { keadaan: "TIDAK_DIHITUNG", percobaanKe: null, locale: "id" })),
        }));`);
      if (c.expect(r.ok, `HasilTanpaPutusan could not be rendered: ${r.err}`)) {
        const o = r.out as Record<string, string>;
        const teks = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        const tolak = [kata("siklus.putusan.BELUM"), kata("siklus.putusan.LULUS"), kata("hasil.baca_lagi"), kata("siklus.tepat_dari")];
        for (const [nama, html, judul, arti, ke] of [["TIDAK_DIHITUNG", o.td, "hasil.tidak_dihitung", "hasil.tidak_dihitung_arti", "2"], ["TANPA_HASIL_RESMI", o.tr, "hasil.tanpa_hasil_resmi", "hasil.tanpa_hasil_resmi_arti", "1"]] as const) {
          const tx = teks(html);
          c.expect(tx.includes(kata(judul)) && tx.includes(kata(arti)), `${nama}: the result says no «${kata(judul)}» with its meaning: «${tx}»`);
          c.expect(tx.includes(kata("hasil.percobaan_ke").replace("{n}", ke)), `${nama}: no «${kata("hasil.percobaan_ke").replace("{n}", ke)}»: «${tx}»`);
          c.expect(tolak.every((w) => !tx.includes(w)) && new RegExp(`data-keadaan="${nama}"`).test(html), `${nama}: a verdict, a list or a count is drawn, or data-keadaan is missing: «${tx}»`);
        }
        c.expect(!teks(o.tanpaKe).includes("Kesempatan ke-") && !o.tanpaKe.includes("{n}"), `without an ordinal «Kesempatan ke-» is still said: «${teks(o.tanpaKe)}»`);
      }

      // Hasil Belajar: the state answered before its review read; the row says the heading with no figure
      const hb = kode(readFileSync(join(ctx.repoRoot, HB), "utf8"));
      const jOut = hb.indexOf("const outcome = await engine.outcome(db, t.post_session)");
      const jTanpa = hb.indexOf("hasilTanpaPutusan(outcome)");
      const jReview = hb.indexOf("engine.review(");
      c.expect(jOut > 0 && jTanpa > jOut && jReview > jTanpa, `Hasil Belajar does not answer a state without a verdict before its review read (outcome ${jOut}, state ${jTanpa}, review ${jReview})`);
      const rk = anak(ctx.repoRoot, `const K = await import("file://" + process.cwd() + "/src/components/laporan/KomposisiMurid.tsx");
        const { createElement: h } = await import("react");
        const { renderToStaticMarkup: r } = await import("react-dom/server");
        const b = { tugas: "t1", judul: "Bab Satu", keadaan: "SELESAI", awal: null, akhir: null, ambang: null, tercapai: null, benar: 0, total: 0, bagian: [], ulang: [], tanpaPutusan: "TIDAK_DIHITUNG" };
        process.stdout.write(JSON.stringify(r(h(K.default?.default ?? K.default, { bab: [b], locale: "id" }))));`);
      if (c.expect(rk.ok, `KomposisiMurid could not be rendered: ${rk.err}`)) {
        const html = String(rk.out);
        const baris = /<li[^>]*>(?:(?!<\/li>)[\s\S])*Bab Satu[\s\S]*?<\/li>/.exec(html)?.[0] ?? "";
        const tx = baris.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
        c.expect(tx.includes(kata("siklus.putusan.TIDAK_DIHITUNG")) && !/\d+ dari \d+/.test(tx) && !tx.includes(kata("siklus.putusan.BELUM")),
          `Hasil Belajar's row for a sitting not counted does not say «${kata("siklus.putusan.TIDAK_DIHITUNG")}» alone, with no count: «${tx.trim()}»`);
      }

      // the home and «Apa berikutnya» say it through putusan() into siklus.putusan.<state>
      for (const f of ["src/app/belajar/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx"]) {
        c.expect(/putusan\b/.test(kode(readFileSync(join(ctx.repoRoot, f), "utf8"))), `${f} no longer reads its word through putusan()`);
      }
      const kartu = kode(readFileSync(join(ctx.repoRoot, "src/components/siklus/KartuTugas.tsx"), "utf8"));
      c.expect(/siklus\.putusan\.\$\{target\}/.test(kartu), "the chapter card does not draw siklus.putusan.<putusan()>");
      return c.verdict("the result page and Hasil Belajar answer a state without a verdict before any review read, HasilTanpaPutusan and the Hasil Belajar row say the heading with no figure, and the home and «Apa berikutnya» go through putusan()");
    },
  },
];
