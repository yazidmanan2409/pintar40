/**
 * AR-79 · S3b · THE LEADER-SURFACE CHECK BY CALL AND BY IMPORT, AND THE DAY-ONE INVENTORY (spec docs/post-4.1/S3B-SPEC.md section 0, 0a and S3B-U10; the owner's process change of 18 Dec).
 * S2B-U12's method over S3b's pages WITH THE LEARNER ALLOWLIST SWITCHED OFF, so the pages under /belajar are judged as a leader's page would be. The day-one result on main 0f70da9d2
 * (Second Eye): ZERO hits, and every component the learner pages draw is imported only by learner pages (or by another of those components). The test holds both:
 *   - the sweep result is exactly empty, and stays empty when the pages are judged as a leader's;
 *   - the inventory: the page files under src/app/belajar are exactly the thirteen of 0a (a fourteenth fails), and each named component has exactly the importers measured on day one
 *     (a leader or educator page that starts to import one fails: «a shared component changed for the learner changes the other readers' pages too»).
 * Committed test-only first: it describes today's behaviour; each plant shows it can fail.
 *
 *   S3B-U10  the sweep, its empty result, the page inventory and the importers of the learner components
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { periksaSapuanImpor } from "./s2b-blok.test";

const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** the thirteen learner pages of 0a (the administrator page and the public check are pages 14 and 15, outside src/app/belajar) */
export const HALAMAN_BELAJAR = [
  "src/app/belajar/page.tsx",
  "src/app/belajar/hasil/page.tsx",
  "src/app/belajar/sertifikat/page.tsx",
  "src/app/belajar/asesmen/[penugasan]/page.tsx",
  "src/app/belajar/umpan-balik/[siklus]/page.tsx",
  "src/app/belajar/[tugas]/page.tsx",
  "src/app/belajar/[tugas]/hasil/page.tsx",
  "src/app/belajar/[tugas]/lanjut/page.tsx",
  "src/app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx",
  "src/app/belajar/[tugas]/pemetaan/page.tsx",
  "src/app/belajar/[tugas]/penguasaan/page.tsx",
  "src/app/belajar/[tugas]/peta/page.tsx",
  "src/app/belajar/[tugas]/sertifikat/page.tsx",
];
/** every component the learner pages draw, with the exact files that import it (day-one, by import) */
export const PEMAKAI: Record<string, string[]> = {
  KomposisiMurid: ["src/app/belajar/hasil/page.tsx"],
  HasilBersertifikasi: ["src/app/belajar/[tugas]/hasil/page.tsx"],
  HasilTanpaPutusan: ["src/app/belajar/[tugas]/hasil/page.tsx"],
  PerTujuan: ["src/app/belajar/[tugas]/hasil/page.tsx", "src/lib/hasil-belajar.ts"],
  SudahLulus: ["src/app/belajar/[tugas]/penguasaan/page.tsx"],
  KartuTugas: ["src/app/belajar/page.tsx"],
  PanelLanjut: ["src/app/belajar/page.tsx"],
  JejakSiklus: ["src/app/belajar/[tugas]/page.tsx", "src/components/siklus/KartuTugas.tsx", "src/components/siklus/PanelLanjut.tsx"],
  BlokSaran: ["src/app/belajar/[tugas]/page.tsx", "src/app/belajar/[tugas]/peta/page.tsx"],
  KartuSertifikat: ["src/app/belajar/[tugas]/sertifikat/page.tsx"],
  LembarA4: ["src/app/belajar/[tugas]/sertifikat/page.tsx"],
  CetakKeadaan: ["src/app/belajar/[tugas]/sertifikat/page.tsx"],
  KodeVerifikasi: ["src/components/sertifikat/CetakKeadaan.tsx", "src/components/sertifikat/KartuSertifikat.tsx"],
  LembarUmpanBalik: ["src/app/belajar/umpan-balik/[siklus]/page.tsx"],
};

/** the sweep with the learner allowlist off: the pages under /belajar are renamed so that no allowlist rule matches them */
export function sapuTanpaDaftarPutih(berkas: Record<string, string>): string[] {
  const lain: Record<string, string> = {};
  for (const [f, src] of Object.entries(berkas)) lain[f.replace(/^src\/app\/belajar\//, "src/app/belajarX/")] = src;
  return periksaSapuanImpor(lain).map((x) => x.replace("src/app/belajarX/", "src/app/belajar/"));
}
const kode = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
/** the result that is held: no sweep hit; the page files are the thirteen; each component is imported by exactly its day-one files */
export function periksaInventaris(berkas: Record<string, string>): string[] {
  const m: string[] = [];
  for (const x of sapuTanpaDaftarPutih(berkas)) m.push(`source: S3B-U10: a sweep hit (the learner pages judged as a leader's): ${x}`);
  const halaman = Object.keys(berkas).filter((f) => /^src\/app\/belajar\/(.*\/)?page\.tsx$/.test(f)).sort();
  for (const f of halaman) if (!HALAMAN_BELAJAR.includes(f)) m.push(`source: S3B-U10: a learner page the inventory of 0a lacks: ${f}`);
  for (const f of HALAMAN_BELAJAR) if (!halaman.includes(f)) m.push(`source: S3B-U10: a page of the inventory is gone: ${f}`);
  for (const [k, boleh] of Object.entries(PEMAKAI)) {
    const impor = new RegExp(`import[^;]*(?<!type\\s)\\b${k}\\b`);
    const ada = Object.keys(berkas).filter((f) => /^src\/(app|components|lib)\//.test(f) && !new RegExp(`/${k}\\.tsx?$`).test(f) && impor.test(kode(berkas[f]!))).sort();
    for (const f of ada) if (!boleh.includes(f)) m.push(`source: S3B-U10: ${k} is imported by ${f}, which the day-one inventory does not hold (a shared component changed for the learner changes this reader's page too)`);
    for (const f of boleh) if (!ada.includes(f)) m.push(`source: S3B-U10: ${k} is no longer imported by ${f} (the inventory must be restated with the change)`);
  }
  return m;
}

export const s3bSapuTests: SelfTest[] = [
  {
    id: "S3B-U10", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const semua: Record<string, string> = {};
      const jalan = (d: string) => { for (const e of readdirSync(join(repoRoot, d), { withFileTypes: true })) { const r = `${d}/${e.name}`; if (e.isDirectory()) jalan(r); else if (/\.(tsx|ts)$/.test(e.name)) semua[r] = readFileSync(join(repoRoot, r), "utf8"); } };
      jalan("src/app"); jalan("src/components"); jalan("src/lib");
      c.expect(Object.keys(semua).filter((f) => f.startsWith("src/app/belajar/")).length >= 13, "the sweep read fewer than thirteen files under src/app/belajar");
      const salah = periksaInventaris(semua);
      c.expect(salah.length === 0, salah.join(" | "));
      // plants
      tolak(c, "a leader page imports the learner's KomposisiMurid", periksaInventaris({ ...semua, "src/app/pimpinan/baru/page.tsx": 'import { KomposisiMurid } from "@/components/hasil/KomposisiMurid";\nexport default function P() { return null; }' }), /KomposisiMurid is imported by src\/app\/pimpinan\/baru/);
      tolak(c, "a fourteenth page under /belajar", periksaInventaris({ ...semua, "src/app/belajar/baru/page.tsx": "export default function P() { return null; }" }), /a learner page the inventory of 0a lacks/);
      tolak(c, "a page of the inventory removed", periksaInventaris(Object.fromEntries(Object.entries(semua).filter(([f]) => f !== "src/app/belajar/[tugas]/lanjut/page.tsx"))), /a page of the inventory is gone/);
      tolak(c, "a learner page draws a withheld count key a leader would be shown", periksaInventaris({ ...semua, "src/app/belajar/[tugas]/lanjut/page.tsx": 'import { KartuKetiadaan } from "@/components/bukti";\nconst x = s("ketiadaan.jumlah.murid");\n' + semua["src/app/belajar/[tugas]/lanjut/page.tsx"] }), /a sweep hit/);
      tolak(c, "a component's importer lost", periksaInventaris({ ...semua, "src/app/belajar/hasil/page.tsx": semua["src/app/belajar/hasil/page.tsx"]!.replace(/import[^;]*KomposisiMurid[^;]*;/, "") }), /no longer imported/);
      return c.verdict("runs S2B-U12's sweep by import and by call over every file under src/app, src/components and src/lib with the learner-only allowlist switched OFF: no hit (the learner's pages judged as a leader's); the page files under src/app/belajar are exactly the thirteen of the inventory 0a; each of the fourteen learner components has exactly its day-one importers in the source files (no leader or educator page imports one); plants: a leader page importing a learner component, a fourteenth page, a page gone, a withheld count key on a learner page, and an importer lost are each red");
    },
  },
];
