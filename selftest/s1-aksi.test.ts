/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * AR-79 · S1 · EVERY CONVERTED ACTION, EXECUTED (Sharon's 06:43Z conditions 1 to 3; Bob's relay).
 *
 *   S1-A02  loads the REAL action modules (src/app/studio/actions.ts, soal-actions.ts, laporan-kunci-aksi.ts) with only the framework and the client
 *           stubbed (next/navigation's redirect throws the address, the Supabase client answers each refusal a form can see, the context checks
 *           pass), puts a canary in every typed field AND in the database's own message, and runs each converted action once per refusal
 *           step-panel actions, the returned object) is free of the canary, carries only the code and, where it names one, a field NAME from the form's
 *           closed list; and each code that names a field (Sharon's condition 1) really does, the others do not. Plants: a typed value put in the
 *           address, the database's message put in the address, a field name outside the list.
 *   (the static no-logging read is S1-N01, selftest/s1-nolog.test.ts)
 */
import { createRequire } from "node:module";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { NAMA_DITERIMA } from "./s1-bentuk.test";

const CANARY = "KANARI-aksi-5c1d";
const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
class Alihkan extends Error { constructor(public url: string) { super("redirect"); } }

type Err = { code?: string; details?: string; message?: string };
type Peta = { jawab: (fn: string) => { data: unknown; error: Err | null } };

/** one stubbed client: every rpc answers `peta`; courses read gives a school */
function klien(peta: Peta) {
  const dari = () => { const q: Record<string, unknown> = {}; q.select = () => q; q.eq = () => q; q.maybeSingle = async () => ({ data: { institution_id: U(9) }, error: null }); return q; };
  return { rpc: async (fn: string) => peta.jawab(fn), from: dari };
}

function muat(root: string, peta: { aktif: Peta }) {
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  const stub: Record<string, unknown> = {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); } },
    "next/cache": { revalidatePath: () => undefined },
    "@/lib/supabase/server": { supabaseServer: async () => klien(peta.aktif) },
    "@/lib/konteks-server": { sekolahDari: async () => U(9), wajibDalamKonteks: async () => undefined },
    "@/lib/sertifikat-sekolah": { sekolahSertifikat: async () => U(9) },
    "@/lib/auth": { isSystemAdmin: async () => false },
  };
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  const sumber = {
    a: req(join(root, "src/app/studio/actions.ts")) as Record<string, (fd: FormData) => Promise<unknown>>,
    s: req(join(root, "src/app/studio/soal-actions.ts")) as Record<string, (fd: FormData) => Promise<unknown>>,
    l: req(join(root, "src/app/studio/laporan-kunci-aksi.ts")) as Record<string, (fd: FormData) => Promise<unknown>>,
  };
  return { sumber, pulihkan: () => { Module._load = asli; } };
}

const bentuk = (isi: Record<string, string>) => { const fd = new FormData(); for (const [k, v] of Object.entries(isi)) fd.set(k, v); return fd; };

/** the inputs of each action: ids valid, every typed field the canary */
const MASUKAN: Record<string, Record<string, string>> = {
  moveReleaseAction: { course: U(1), assignment: U(2), release: U(3), alasan: CANARY, dari: "" },
  grantDistributionAction: { release: U(3), institution: U(4), alasan: CANARY },
  withdrawDistributionAction: { distribusi: U(5), alasan: CANARY },
  recordIntegrityReviewAction: { sinyal: U(6), keputusan: "NO_CONCERN", catatan: CANARY },
  recordQuestionHealthReviewAction: { soal: U(7), keputusan: "UNDER_REVIEW", catatan: CANARY },
  tolakKoreksiAksi: { koreksi: U(8), course: U(1), alasan: CANARY },
  tutupLaporanKunciAksi: { item: U(7), sebab: "OTHER" },
  saveDefinitionAction: { course: U(1), judul: CANARY, jumlah: "5", keselamatan: "9", mode: "POST_TEST", bank: "PRACTICE", acak: "ITEMS_AND_OPTIONS", komposisi_MUDAH: "1", ragu: "3", percobaan: "2", tenggang_menit: "1", definisi: "" },
  tulisCatatanAksi: { course: U(1), item: U(7), opsi: "B", isi: CANARY },
};
const MODUL: Record<string, "a" | "s" | "l"> = {
  moveReleaseAction: "a", grantDistributionAction: "a", withdrawDistributionAction: "a", recordIntegrityReviewAction: "a", recordQuestionHealthReviewAction: "a",
  saveDefinitionAction: "a", tolakKoreksiAksi: "s", tulisCatatanAksi: "s", tutupLaporanKunciAksi: "l",
};
/** every code each form can say, as the database raises it (the codes whose field the form names are marked) */
const KODE: Record<string, string[]> = {
  moveReleaseAction: ["RELEASE_MOVE_TARGET_UNAVAILABLE", "RELEASE_MOVE_NO_CYCLE_DEFINITION", "RELEASE_MOVE_STARTED", "ACTION_INPUT_INVALID", "ACTION_NOT_ALLOWED"],
  grantDistributionAction: ["ACTION_ALREADY_EXISTS", "ACTION_NOT_ALLOWED", "ACTION_INPUT_INVALID"],
  withdrawDistributionAction: ["ACTION_UNCHANGED", "ACTION_NOT_ALLOWED", "ACTION_INPUT_INVALID"],
  recordIntegrityReviewAction: ["ACTION_NOT_ALLOWED", "ACTION_INPUT_INVALID"],
  recordQuestionHealthReviewAction: ["ACTION_NOT_ALLOWED", "ACTION_INPUT_INVALID"],
  tolakKoreksiAksi: ["CORRECTION_REASON_REQUIRED", "CORRECTION_NOT_ALLOWED", "CORRECTION_FAILED"],
  tutupLaporanKunciAksi: ["ACTION_NOT_ALLOWED"],
  saveDefinitionAction: ["DEFINITION_MIX_TOTAL", "DEFINITION_SAFETY_OVER", "ACTION_NOT_ALLOWED", "ACTION_INPUT_INVALID"],
  tulisCatatanAksi: ["NOTE_TEXT_INVALID", "NOTE_NOT_ALLOWED", "NOTE_FAILED"],
};
/** the code → field mapping each form owes (Sharon's condition 1) */
const MENAMAI: Record<string, Record<string, string>> = {
  moveReleaseAction: { RELEASE_MOVE_TARGET_UNAVAILABLE: "release", RELEASE_MOVE_NO_CYCLE_DEFINITION: "release" },
  grantDistributionAction: { ACTION_ALREADY_EXISTS: "institution" },
  withdrawDistributionAction: { ACTION_UNCHANGED: "distribusi" },
  tolakKoreksiAksi: { CORRECTION_REASON_REQUIRED: "alasan" },
  saveDefinitionAction: { DEFINITION_MIX_TOTAL: "jumlah", DEFINITION_SAFETY_OVER: "keselamatan" },
  tulisCatatanAksi: { NOTE_TEXT_INVALID: "isi" },
};

/** the shapes the database raises a coded refusal in (code in DETAIL), plus its plain message forms */
const bentukGalat = (k: string): Err[] => [
  ...["PR040", "PR060", "PR190", "PR210", "PR230", "P0001"].map((c) => ({ code: c, details: k, message: `db says ${CANARY}` })),
  ...(k === "DEFINITION_MIX_TOTAL" ? [{ code: "P0001", message: `the difficulty mix totals 4 but item_count is 5 ${CANARY}` }] : []),
  ...(k === "DEFINITION_SAFETY_OVER" ? [{ code: "P0001", message: `the safety-critical minimum 9 exceeds item_count ${CANARY}` }] : []),
  ...(k === "ACTION_UNCHANGED" ? [{ code: "P0001", message: `this distribution is already withdrawn ${CANARY}` }] : []),
  ...(k === "ACTION_ALREADY_EXISTS" ? [{ code: "23505", message: `duplicate ${CANARY}` }] : []),
  ...(k === "ACTION_INPUT_INVALID" ? [{ code: "23514", message: `check ${CANARY}` }] : []),
  ...(k === "ACTION_NOT_ALLOWED" ? [{ code: "42501", message: `denied ${CANARY}` }] : []),
];

/** the problems of one captured address, as text */
export function periksaAlamat(aksi: string, alamat: string, kode: string | null, daftar: readonly string[], disetujui?: string): string[] {
  const salah: string[] = [];
  if (alamat.includes(CANARY) || decodeURIComponent(alamat).includes(CANARY)) salah.push(`${aksi}: the canary is in the address ${alamat.slice(0, 90)}`);
  const bidang = new URL(alamat, "http://x").searchParams.get("bidang");
  if (bidang !== null && !daftar.includes(bidang)) salah.push(`${aksi}: the address names the field «${bidang}», outside the closed list`);
  // a shape of the refusal may not name the field (it is not that shape's code); it may never name another
  if (disetujui !== undefined && kode !== null && bidang !== null && bidang !== (disetujui || null)) salah.push(`${aksi}: ${kode} names «${bidang}», not «${disetujui || "no field"}»`);
  return salah;
}

async function jalankan(root: string, perubahan: (u: string) => string = (u) => u): Promise<string[]> {
  const salah: string[] = [];
  const holder = { aktif: { jawab: () => ({ data: null, error: null }) } as Peta };
  const m = muat(root, holder);
  // Sharon 08:52Z: a spy on every console method for the whole run: the canary (it is in the database's message) is in no console output
  const konsol: string[] = [];
  const asliKonsol = { error: console.error, warn: console.warn, log: console.log, info: console.info };
  for (const k of ["error", "warn", "log", "info"] as const) console[k] = (...a: unknown[]) => { konsol.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")); };
  try {
    for (const [aksi, masuk] of Object.entries(MASUKAN)) {
      const fn = m.sumber[MODUL[aksi]!]![aksi]!;
      const daftar = NAMA_DITERIMA[aksi]!;
      const jalan = async (err: Err | null, kode: string | null) => {
        holder.aktif = { jawab: (f) => (f === "distribusi_tempat" ? { data: { pemilik: U(9) }, error: null } : { data: err ? null : [{ created_new_version: false }], error: err }) };
        let alamat = "";
        try { await fn(bentuk(masuk)); alamat = "/tanpa-alihan"; } catch (e) { alamat = e instanceof Alihkan ? e.url : `THROW:${(e as Error).message}`; }
        if (alamat.startsWith("THROW:")) { salah.push(`${aksi}: ${alamat}`); return; }
        salah.push(...periksaAlamat(aksi, perubahan(alamat), kode, daftar, kode ? (MENAMAI[aksi]?.[kode] ?? "") : undefined));
      };
      await jalan(null, null);
      for (const k of KODE[aksi]!) {
        const harap = MENAMAI[aksi]?.[k];
        let namai = false;
        for (const e of bentukGalat(k)) {
          holder.aktif = { jawab: (f) => (f === "distribusi_tempat" ? { data: { pemilik: U(9) }, error: null } : { data: null, error: e }) };
          let alamat = ""; try { await fn(bentuk(masuk)); } catch (x) { alamat = x instanceof Alihkan ? x.url : ""; }
          if (harap && new URL(alamat || "/", "http://x").searchParams.get("bidang") === harap) namai = true;
          await jalan(e, k);
        }
        if (harap && !namai) { salah.push(`${aksi}: no shape of ${k} is drawn by its field «${harap}»`); }
      }
    }
    // the two step-panel actions answer with an object, not an address: nothing typed in it, whatever the database says
    for (const [fn, masuk, kodes] of [
      [m.sumber.a!.kembalikanPaketAksi!, { course: U(1), alasan: CANARY }, ["SENDBACK_REASON_MISSING", "SENDBACK_NOT_REVIEWER", "ACTION_NOT_ALLOWED"]],
      [m.sumber.a!.tarikTerbitanAksi!, { release: U(3), alasan: CANARY }, ["RELEASE_REASON_REQUIRED", "RELEASE_NOT_ALLOWED", "ACTION_NOT_ALLOWED"]],
    ] as const) {
      for (const k of [null, ...kodes]) for (const e of k ? bentukGalat(k) : [null]) {
        holder.aktif = { jawab: () => ({ data: e ? null : [{}], error: e }) };
        const hasil = JSON.stringify(await (fn as unknown as (p: null, f: FormData) => Promise<unknown>)(null, bentuk(masuk)).catch((x: Error) => ({ galat: x.message })));
        if (perubahan(hasil).includes(CANARY)) salah.push(`${fn.name}: the answer carries the canary: ${hasil.slice(0, 90)}`);
      }
    }
    // a value the form does not offer for a closed choice (only a hand-made post): named by its field, never echoed
    for (const nama of ["mode", "bank", "acak"]) {
      holder.aktif = { jawab: () => ({ data: null, error: { code: "23514", message: `check ${CANARY}` } }) };
      let alamat = ""; try { await m.sumber.a!.saveDefinitionAction!(bentuk({ ...MASUKAN.saveDefinitionAction!, [nama]: CANARY })); } catch (e) { alamat = e instanceof Alihkan ? e.url : `THROW:${(e as Error).message}`; }
      const q = new URL(alamat || "/", "http://x").searchParams;
      if (q.get("bidang") !== nama) salah.push(`saveDefinitionAction: a value the form does not offer for «${nama}» names «${q.get("bidang")}»`);
      salah.push(...periksaAlamat("saveDefinitionAction", perubahan(alamat), null, NAMA_DITERIMA.saveDefinitionAction!));
    }
  } finally {
    m.pulihkan();
    Object.assign(console, asliKonsol);
  }
  if (konsol.length === 0) salah.push("the console spy saw no output at all: the run never reached a failure log, so it proves nothing");
  for (const l of konsol) if (perubahan(l).includes(CANARY)) salah.push(`the console carries the canary: ${l.slice(0, 80)}`);
  return salah;
}

export const s1AksiTests: SelfTest[] = [
  {
    id: "S1-A02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const nyata = await jalankan(repoRoot);
      c.expect(nyata.length === 0, [...new Set(nyata)].slice(0, 8).join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, (u: string) => string]> = [
        ["a typed value put in the address", (u) => `${u}&x=${CANARY}`],
        ["the database's message put in the address", (u) => `${u}&pesan=${encodeURIComponent(`db says ${CANARY}`)}`],
        ["a field name outside the list", (u) => `${u}&bidang=lain`],
      ];
      for (const [kata, f] of tanam) c.expect((await jalankan(repoRoot, f)).length > 0, `plant not caught: ${kata}`);
      return c.verdict("loads the real action modules with only the framework and the client stubbed, puts a canary in every typed field and in the database's own message, and runs each of the nine converted actions once without a refusal and once per refusal code its form can say in every shape the database raises it: no address carries the canary, a field name is on the form's closed list, and each code that names a field names exactly that one; three plants are each red; a spy on the console for the whole run finds the canary in no output, and a value the form does not offer for a closed choice (mode, bank, acak) is named by its field and never echoed");
    },
  },
];
