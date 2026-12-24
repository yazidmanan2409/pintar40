/**
 * AR-79 · S3a · THE LEADER-SURFACE CHECK BY CALL AND BY IMPORT (spec docs/post-4.1/S3A-SPEC.md section 0 and S3A-U10; the owner's process change of 18 Dec).
 * S2B-U12's method over S3a's pages WITH THE EDUCATOR-ONLY ALLOWLIST SWITCHED OFF, so that the pages under /mengajar are judged as a leader's page would be. The day-one result on
 * main c55a937a8 (Second Eye, ruled by Bob not a breach because the educator guard is the door): four hits, all in mengajar/[kelas]/bukti/page.tsx, none anywhere else.
 * The test holds that result: a NEW hit anywhere (a withheld count or cause key, a count sentence, an ungated class population line, a managed-figures page that leaves the class
 * participants figure in) fails; so does a hit that moves out of the bukti page.
 *
 *   S3A-U10  the sweep, its exact result, and the door: every page under /mengajar opens with the educator guard (S3A-U05s)
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { periksaSapuanImpor } from "./s2b-blok.test";
import { periksaPintu } from "./s3a-rute.test";

const BUKTI = "src/app/mengajar/[kelas]/bukti/page.tsx";
const HIT_BUKTI = 4;
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** the sweep with the educator allowlist off: the pages under /mengajar are renamed so that no allowlist rule matches them */
export function sapuTanpaDaftarPutih(berkas: Record<string, string>): string[] {
  const lain: Record<string, string> = {};
  for (const [f, src] of Object.entries(berkas)) lain[f.replace(/^src\/app\/mengajar\//, "src/app/mengajarX/")] = src;
  return periksaSapuanImpor(lain).map((x) => x.replace("src/app/mengajarX/", "src/app/mengajar/"));
}
/** the one result that is held: the hits are the bukti page's, four of them; nothing else under /mengajar, no component, no leader page */
export function periksaHasilSapuan(hits: string[]): string[] {
  const m: string[] = [];
  const diBukti = hits.filter((x) => x.includes(BUKTI));
  const lain = hits.filter((x) => !x.includes(BUKTI));
  if (diBukti.length !== HIT_BUKTI) m.push(`source: S3A-U10: the bukti page has ${diBukti.length} hits, the held result is ${HIT_BUKTI} (the educator's own withheld lines and class population line)`);
  for (const x of lain) m.push(`source: S3A-U10: a hit outside the bukti page: ${x}`);
  return m;
}

export const s3aSapuTests: SelfTest[] = [
  {
    id: "S3A-U10", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const semua: Record<string, string> = {};
      const jalan = (d: string) => { for (const e of readdirSync(join(repoRoot, d), { withFileTypes: true })) { const r = `${d}/${e.name}`; if (e.isDirectory()) jalan(r); else if (/\.(tsx|ts)$/.test(e.name)) semua[r] = readFileSync(join(repoRoot, r), "utf8"); } };
      jalan("src/app"); jalan("src/components");
      for (const f of ["src/lib/pimpinan.ts", "src/lib/peserta-kelas.ts"]) semua[f] = readFileSync(join(repoRoot, f), "utf8");
      c.expect(Object.keys(semua).filter((f) => f.startsWith("src/app/mengajar/")).length >= 15, "the sweep read fewer than fifteen files under src/app/mengajar");
      const hits = sapuTanpaDaftarPutih(semua);
      const salah = periksaHasilSapuan(hits);
      c.expect(salah.length === 0, salah.join(" | "));
      // plants: a new withheld key in another educator page; a count sentence in a component a leader draws; one hit fewer in the bukti page
      const lain = { ...semua, "src/app/mengajar/[kelas]/langkah/page.tsx": semua["src/app/mengajar/[kelas]/langkah/page.tsx"]! + '\nconst x = s("ketiadaan.jumlah.murid");\n' };
      tolak(c, "a withheld count key drawn on another educator page", periksaHasilSapuan(sapuTanpaDaftarPutih({ ...lain, "src/app/mengajar/[kelas]/langkah/page.tsx": 'import { KartuKetiadaan } from "@/components/bukti";\n' + lain["src/app/mengajar/[kelas]/langkah/page.tsx"] })), /outside the bukti page/);
      tolak(c, "a count sentence in a leader page", periksaHasilSapuan(sapuTanpaDaftarPutih({ ...semua, "src/app/pimpinan/baru/page.tsx": 'import { KartuKetiadaan } from "@/components/bukti";\nconst x = kalimatJumlah(e, locale, "staff");' })), /outside the bukti page/);
      tolak(c, "the bukti page's class population line gated by accident (a hit lost: the held result changed)", periksaHasilSapuan(sapuTanpaDaftarPutih({ ...semua, [BUKTI]: semua[BUKTI]!.replaceAll("<PopulasiKelas", "<div data-x") })), /bukti page has/);
      // the door of every page under /mengajar is the educator guard (the sweep above holds only because of it)
      for (const f of Object.keys(semua).filter((x) => /^src\/app\/mengajar\/\[kelas\]\/(.*\/)?page\.tsx$/.test(x))) { const g = periksaPintu(f, semua[f]!); c.expect(g.length === 0, g.join(" | ")); }
      return c.verdict(`runs S2B-U12's sweep by import and by call over every file under src/app and src/components with the educator-only allowlist switched OFF: the held result is exactly ${HIT_BUKTI} hits, all in the source file src/app/mengajar/[kelas]/bukti/page.tsx (the educator's own withheld lines and class population line, behind the educator guard), nothing under the other pages of /mengajar, nothing in a component or a leader page; every class page under /mengajar opens with the educator guard; plants: a withheld count key on another educator page, a count sentence in a leader page, and a hit lost from the bukti page are each red`);
    },
  },
];
