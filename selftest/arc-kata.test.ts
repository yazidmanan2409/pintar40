/**
 * AR-79 · AR-C, THE WORDS ENFORCED BY CI (Daisy's proposal USUL-KATA-TERJAGA.md eedc1a3a; Bob's yes; her rule file
 * kata-terlarang.json v1, ux-1/daisy-experience 20050901, moved here verbatim as selftest/kata-terlarang.json).
 *
 *   ARC-K01  every copy key in src/lib/hle.ts, in each language it is written in (the raw row: default and each persona
 *            for ID, en and en_* for EN; and every rendered telling, so a learner's stage override is read too), is
 *            checked against every rule of kata-terlarang.json whose key-prefix scope covers it, unless the key is on
 *            that rule's allowlist with Daisy's reason. A rule FAILS the build once its batch is enforced (AR-A, AR-B
 *            and AR-C here: merged, or this branch); a later batch's rule reports its hits without failing, so AR-G's
 *            rules never block AR-C. Plant: «penilaian satu soal» put back into hasil.dikoreksi must be found. Every
 *            allowlisted key still exists and still matches its rule (a stale exception is a finding).
 *   ARC-K02  ONE VERDICT WORD PER bersertifikasi (ARC-KATA §1, L-33/L-48/L-61/L-74) and L-14 (§2). putusan() in
 *            src/lib/siklus.ts reads the sitting's own outcome: certifying → LULUS / BELUM / TIDAK_TENTU, otherwise
 *            CAPAI / BELUM_CAPAI, none for a Pemetaan Awal or a non-certifying result with no mark. Rendered: the chapter
 *            card says «Selesai · Lulus», «… · Belum lulus», «… · Belum dapat ditentukan», «… · Mencapai target», «… ·
 *            Belum mencapai target», «Selesai» alone; Hasil Belajar says «Semua bab yang selesai sudah lulus atau mencapai
 *            target.» only when every finished chapter has a verdict, otherwise «{n} dari {m} bab yang selesai …» with
 *            «{k} bab yang selesai belum dapat ditentukan.» beside it. Read in the source: the home and «Apa berikutnya»
 *            derive the word with putusan(), and «Apa berikutnya» says «belum lulus» on a certifying chapter.
 *
 * The file is Daisy's (the words, each rule's scope and each exception's reason); this check and its plant are Second
 * Eye's; Bob decides where it runs (the static set: no new job).
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { allKeys, renderAll, telling, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

/** The batches whose rules fail the build: merged to main, or this branch's own. */
const DITEGAKKAN = new Set(["AR-A", "AR-B", "AR-C", "AR-G"]);

type Izin = { kunci: string; alasan: string };
type Aturan = {
  id: string; pola: string; flags?: string; bahasa: "id" | "en" | "both"; lingkup: string[];
  ganti: string; alasan: string; berlaku_sejak: string; izin: Izin[];
};
type Berkas = { versi: number; aturan: Aturan[] };
type Teks = Map<string, { id: string[]; en: string[] }>;

/** Every string a key can show, by language. */
export function bacaTeks(): Teks {
  const m: Teks = new Map();
  const tambah = (k: string, lang: "id" | "en", s: string | undefined) => {
    if (typeof s !== "string" || !s) return;
    if (!m.has(k)) m.set(k, { id: [], en: [] });
    const e = m.get(k)!;
    if (!e[lang].includes(s)) e[lang].push(s);
  };
  for (const k of allKeys()) {
    const row = telling(k) as Record<string, string | undefined>;
    for (const [f, v] of Object.entries(row)) tambah(k, f === "en" || f.startsWith("en_") ? "en" : "id", v);
  }
  for (const r of renderAll()) tambah(r.event, r.locale, r.text);
  return m;
}

export type Temuan = { aturan: string; kunci: string; bahasa: "id" | "en"; teks: string };

/** The rule engine: what each rule finds in the given text, allowlist applied. */
export function periksa(atur: Aturan[], teks: Teks): Temuan[] {
  const out: Temuan[] = [];
  for (const a of atur) {
    const re = new RegExp(a.pola, (a.flags ?? "").replace(/g/g, ""));
    const izin = new Set(a.izin.map((i) => i.kunci));
    const langs: ("id" | "en")[] = a.bahasa === "both" ? ["id", "en"] : [a.bahasa];
    for (const [k, v] of teks) {
      if (izin.has(k)) continue;
      if (!a.lingkup.some((p) => p === "*" || k.startsWith(p))) continue;
      for (const l of langs) for (const s of v[l]) if (re.test(s)) { out.push({ aturan: a.id, kunci: k, bahasa: l, teks: s }); break; }
    }
  }
  return out;
}

export const arcKataTests: SelfTest[] = [
  {
    id: "ARC-K01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas = JSON.parse(readFileSync(join(repoRoot, "selftest/kata-terlarang.json"), "utf8")) as Berkas;
      c.expect(berkas.versi >= 1 && Array.isArray(berkas.aturan) && berkas.aturan.length > 0, "kata-terlarang.json has its rules");
      for (const a of berkas.aturan) {
        c.expect(!!a.id && !!a.pola && ["id", "en", "both"].includes(a.bahasa) && a.lingkup.length > 0 && !!a.berlaku_sejak,
          `rule ${a.id ?? "?"} names its pattern, language, scope and batch`);
        c.expect(a.izin.every((i) => !!i.kunci && (i.alasan ?? "").length > 5), `rule ${a.id}: every allowlisted key carries Daisy's reason`);
      }
      const teks = bacaTeks();
      c.expect(teks.size > 1000, `the copy table was read (${teks.size} keys)`);

      // the rules of enforced batches find nothing
      const tegak = berkas.aturan.filter((a) => DITEGAKKAN.has(a.berlaku_sejak));
      const kena = periksa(tegak, teks);
      c.expect(kena.length === 0, `${kena.length} retired word(s) still on screen: ${kena.slice(0, 12).map((h) => `${h.aturan} ${h.kunci} (${h.bahasa}) «${h.teks.slice(0, 70)}»`).join("; ")}`);

      // a later batch's rules report, without failing
      const nanti = periksa(berkas.aturan.filter((a) => !DITEGAKKAN.has(a.berlaku_sejak)), teks);
      const perAturan = new Map<string, number>();
      for (const h of nanti) perAturan.set(h.aturan, (perAturan.get(h.aturan) ?? 0) + 1);

      // every allowlisted key exists and still needs its exception
      for (const a of berkas.aturan) {
        const re = new RegExp(a.pola, (a.flags ?? "").replace(/g/g, ""));
        const langs: ("id" | "en")[] = a.bahasa === "both" ? ["id", "en"] : [a.bahasa];
        for (const i of a.izin) {
          const v = teks.get(i.kunci);
          c.expect(!!v, `rule ${a.id}: allowlisted key ${i.kunci} is not in hle.ts (remove the exception)`);
          if (v && DITEGAKKAN.has(a.berlaku_sejak))
            c.expect(langs.some((l) => v[l].some((s) => re.test(s))), `rule ${a.id}: allowlisted key ${i.kunci} no longer matches (the exception is stale)`);
        }
      }

      // the plant (Daisy): «penilaian satu soal» put back into hasil.dikoreksi
      const tanam: Teks = new Map(teks);
      const asal = teks.get("hasil.dikoreksi" as HleEvent);
      c.expect(!!asal, "hasil.dikoreksi is in the copy table (the plant's key)");
      tanam.set("hasil.dikoreksi", { id: ["Penilaian satu soal di asesmen ini kemudian diperbaiki; penilaian satu soal dihitung ulang."], en: asal?.en ?? [] });
      const tangkap = periksa(tegak, tanam).filter((h) => h.kunci === "hasil.dikoreksi" && h.aturan === "satu-soal-koreksi");
      c.expect(tangkap.length === 1, "planted: «penilaian satu soal» put back into hasil.dikoreksi is refused by satu-soal-koreksi");

      // v3 (Daisy, dcc9d6e8; the owner via Bob 03:21Z: the three outcomes stay apart): her plant, hasil.belum_lulus set to
      // «Belum lulus · belum dapat ditentukan», names two outcomes and hedges a known one: refused by tiga-hasil-satu-teks
      // and by belum-lulus-pasti
      const tanam3: Teks = new Map(teks);
      const asal3 = teks.get("hasil.belum_lulus" as HleEvent);
      c.expect(!!asal3, "hasil.belum_lulus is in the copy table (the v3 plant's key)");
      tanam3.set("hasil.belum_lulus", { id: ["Belum lulus · belum dapat ditentukan"], en: asal3?.en ?? [] });
      const tangkap3 = new Set(periksa(tegak, tanam3).filter((h) => h.kunci === "hasil.belum_lulus").map((h) => h.aturan));
      c.expect(tangkap3.has("tiga-hasil-satu-teks") && tangkap3.has("belum-lulus-pasti"),
        `planted: «Belum lulus · belum dapat ditentukan» in hasil.belum_lulus is not refused by both tiga-hasil-satu-teks and belum-lulus-pasti (caught by: ${[...tangkap3].join(", ") || "none"})`);
      c.expect(berkas.versi >= 3, `kata-terlarang.json is v${berkas.versi}, not Daisy's v3 (the three outcomes apart)`);

      // W1 G2b: one plant per AR-G rule, the retired word put back into one key (Daisy's 29 texts are in; the rules are on)
      const tanamG: Array<[string, "id" | "en", string, string]> = [
        ["lupa.pin.lede", "id", "Ketik PINTAR ID yang ada di kartu PINTAR Anda dan PIN pribadi Anda.", "kartu-pintar-huruf-kecil"],
        ["metrik.peserta.label", "id", "Peserta", "peserta-di-halaman-pimpinan"],
        ["studio.definisi.f.percobaan", "id", "Batas percobaan", "percobaan-untuk-kesempatan"],
        ["galat.ai_data_pribadi", "en", "This source seems to contain a learner's name or data, so it was not sent.", "learner-en"],
        ["orang.email.ok.aktif", "id", "Alamat surel dikoreksi. Orangnya masuk dengan alamat baru.", "surel"],
        ["config.label.period_from", "en", "From academic year", "academic-year"],
        ["mengajar.instrumen.PUBLIC_DEMO", "id", "Demonstrasi", "demonstrasi"],
      ];
      for (const [kunci, bhs, isi, aturanId] of tanamG) {
        const asalG = teks.get(kunci as HleEvent);
        if (!c.expect(!!asalG, `${kunci} is in the copy table (the ${aturanId} plant's key)`)) continue;
        const salinan: Teks = new Map(teks);
        salinan.set(kunci, { id: bhs === "id" ? [isi] : asalG!.id, en: bhs === "en" ? [isi] : asalG!.en });
        const kenaG = periksa(tegak, salinan).filter((h) => h.kunci === kunci && h.aturan === aturanId);
        c.expect(kenaG.length >= 1, `PLANT_MISSED: the retired word put back into ${kunci} is not refused by ${aturanId}`);
      }

      const lapor = [...perAturan].map(([k, n]) => `${k} ${n}`).join(", ") || "none";
      return c.verdict(`${berkas.aturan.length} rules (${tegak.length} enforced: ${[...DITEGAKKAN].join(", ")}) over ${teks.size} keys; the plant refused; later batches report: ${lapor}`);
    },
  },
  {
    id: "ARC-K02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const sik = await import("file://" + process.cwd() + "/src/lib/siklus.ts");' +
        '  const putusan = sik.putusan ?? sik.default?.putusan;' +
        '  const m = await import("file://" + process.cwd() + "/src/components/siklus/KartuTugas.tsx");' +
        "  const K = m.default?.default ?? m.default;" +
        '  const km = await import("file://" + process.cwd() + "/src/components/laporan/KomposisiMurid.tsx");' +
        "  const KM = km.default?.default ?? km.default;" +
        "  const tugas = { learning_assignment_id: 't', course_id: 'c', plp_release_id: 'r', subject: 'Matematika', stage: 'SD', grade_label: 'Kelas 5', title: 'Bab 1' };" +
        "  const posisi = { langkah: 'HASIL', pelajaranSelesai: 3, pelajaranTotal: 3, selesai: true };" +
        "  const o = (bersertifikasi, lulus) => ({ diagnostik: false, bersertifikasi, lulus });" +
        "  const kasus = [o(true, true), o(true, false), o(true, null), o(false, true), o(false, false), o(false, null), { diagnostik: true, bersertifikasi: false, lulus: null }, null];" +
        "  const p = typeof putusan === 'function' ? kasus.map((x) => putusan(x)) : null;" +
        "  const kartu = (p ?? []).map((target) => renderToStaticMarkup(h(K, { tugas, posisi, locale: 'id', aksi: null, target })));" +
        "  const bab = (tugas, bersertifikasi, tercapai) => ({ tugas, judul: tugas, keadaan: 'SELESAI', bersertifikasi, tercapai, benar: 5, total: 6, nilai: 0.83, awal: null, ambang: 0.6, bagian: [], ulang: [], gerbang: false, ditarik: false, sertifikat: false, ulang_berjalan: false, dikoreksi: false });" +
        "  const hb = (bs) => { try { return renderToStaticMarkup(h(KM, { bab: bs, locale: 'id' })); } catch (e) { return 'ERR ' + String(e && e.message || e); } };" +
        "  const semua = hb([bab('A', true, 'TERCAPAI'), bab('B', false, 'TERCAPAI')]);" +
        "  const satuTakTentu = hb([bab('A', true, 'TERCAPAI'), bab('B', true, null)]);" +
        "  process.stdout.write(JSON.stringify({ p, kartu, semua, satuTakTentu }));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      let r: { p: (string | null)[] | null; kartu: string[]; semua: string; satuTakTentu: string } | null = null;
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0 && !!r, `could not render: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`) && r) {
        c.expect(JSON.stringify(r.p) === JSON.stringify(["LULUS", "BELUM", "TIDAK_TENTU", "CAPAI", "BELUM_CAPAI", null, null, null]),
          `putusan() reads ${JSON.stringify(r.p)}; expected certifying LULUS/BELUM/TIDAK_TENTU, otherwise CAPAI/BELUM_CAPAI, none without a verdict`);
        const status = (x: string) => (/<span class="pin-tstatus">([\s\S]*?)<\/span>/.exec(x)?.[1] ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
        const harap = ["Selesai · Lulus", "Selesai · Belum lulus", "Selesai · Belum dapat ditentukan", "Selesai · Mencapai target", "Selesai · Belum mencapai target", "Selesai", "Selesai", "Selesai"];
        const nyata = r.kartu.map(status);
        c.expect(JSON.stringify(nyata) === JSON.stringify(harap), `the chapter card reads ${JSON.stringify(nyata)}; expected ${JSON.stringify(harap)}`);
        const teks = (x: string) => x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
        c.expect(teks(r.semua).includes("Semua bab yang selesai sudah lulus atau mencapai target."),
          `Hasil Belajar with every finished chapter decided does not say «Semua bab yang selesai sudah lulus atau mencapai target.»: ${teks(r.semua).slice(0, 200)}`);
        c.expect(!teks(r.satuTakTentu).includes("Semua bab yang selesai") && teks(r.satuTakTentu).includes("1 dari 2 bab yang selesai sudah lulus atau mencapai target.")
          && teks(r.satuTakTentu).includes("1 bab yang selesai belum dapat ditentukan."),
          `L-14: with one finished chapter undecided, Hasil Belajar must count it, not say «semua»: ${teks(r.satuTakTentu).slice(0, 240)}`);
      }
      const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
      const rumah = buang(readFileSync(join(repoRoot, "src/app/belajar/page.tsx"), "utf8"));
      c.expect(/putusan\(await engine\.outcome\(db, /.test(rumah), "the home derives a finished chapter's word with putusan(), from the sitting's own outcome");
      const lanjut = buang(readFileSync(join(repoRoot, "src/app/belajar/[tugas]/lanjut/page.tsx"), "utf8"));
      c.expect(/\.then\(putusan\)/.test(lanjut) && /hasil\.belum_lulus/.test(lanjut),
        "«Apa berikutnya» derives the word with putusan() and says «belum lulus» on a certifying chapter");
      // Daisy's row 6 verdict (6109798e): the sentence after the verdict word only says the chapter is finished, in one key
      // for both kinds; the verdict word in front of it says the rest. lanjut_belum_lulus is retired.
      c.expect(!/lanjut_belum_lulus/.test(lanjut) && (lanjut.match(/siklus\.target\.lanjut_belum\b/g) ?? []).length === 1,
        "«Apa berikutnya» uses siklus.target.lanjut_belum once, for both kinds, and never lanjut_belum_lulus");
      c.expect(!(allKeys() as string[]).includes("siklus.target.lanjut_belum_lulus"),
        "siklus.target.lanjut_belum_lulus is still in the copy table");
      const lb = telling("siklus.target.lanjut_belum" as HleEvent) as Record<string, string | undefined>;
      for (const [locale, kunci, harap] of [["id", "default", "Bab ini sudah selesai dikerjakan."], ["en", "en", "This chapter is finished."]] as const) {
        const kal = lb[kunci];
        c.expect(kal === harap, `(${locale}) siklus.target.lanjut_belum reads «${kal}»; Daisy's text is «${harap}»`);
      }
      return c.verdict("one verdict word per bersertifikasi on the chapter card, Hasil Belajar and «Apa berikutnya»; «semua» only when every finished chapter is decided (L-14)");
    },
  },
];
