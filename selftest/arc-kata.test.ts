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
 *
 * The file is Daisy's (the words, each rule's scope and each exception's reason); this check and its plant are Second
 * Eye's; Bob decides where it runs (the static set: no new job).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { allKeys, renderAll, telling, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

/** The batches whose rules fail the build: merged to main, or this branch's own. */
const DITEGAKKAN = new Set(["AR-A", "AR-B", "AR-C"]);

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

      const lapor = [...perAturan].map(([k, n]) => `${k} ${n}`).join(", ") || "none";
      return c.verdict(`${berkas.aturan.length} rules (${tegak.length} enforced: ${[...DITEGAKKAN].join(", ")}) over ${teks.size} keys; the plant refused; later batches report: ${lapor}`);
    },
  },
];
